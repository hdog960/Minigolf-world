#!/usr/bin/env python3
"""Export the game's drawn art, sounds and data tables as ordinary files.

    python3 tools/export_assets.py [OUT_DIR]       (default: ../exports)

Almost everything in Minigolf World is drawn or synthesized in code, so this
opens the built game (dist/standalone.html) in headless Chromium, calls the
game's own drawing and audio functions, and saves what they make:

  sprites/objects/<category>/   every building, shop, decoration and course, 3x
  sprites/people/               walk/idle/putt/sit/sweep strips for every look
  sprites/pets/                 every dog and cat breed: side strip + face
  sprites/portraits/            Lion Oaks, the drawn player icons, title logo
  sprites/holes/                the hole templates, plus one hole per world (JPEG)
  sprites/ui-icons/             the interface icons as SVG
  sprites/manifest.json         anchor points, footprints and frame layouts for reuse
  sounds/                       every sound effect + the music loop (WAV, with
                                in-game-volume.json for the original mix levels)
  data/game-data.json           items, worlds, quests, staff, pets, prices...

Needs: pip install playwright pillow && python3 -m playwright install chromium
"""
import asyncio, base64, json, os, struct, subprocess, sys, wave
from array import array

HERE = os.path.dirname(os.path.abspath(__file__))
SOURCE = os.path.dirname(HERE)
GAME = os.path.join(SOURCE, 'dist', 'standalone.html')
OUT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(os.path.dirname(SOURCE), 'exports')

SPRITES_JS = r"""
async (scale)=>{
 App.mode='export';                       // stop the title-screen demo from drawing
 const png=cv=>cv.toDataURL('image/png');
 const out=[];
 const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 // ---- buildings, shops and decorations: same frame the park renderer uses
 for(const type of Object.keys(ITEMS)){const it=ITEMS[type];if(type!=='course'&&typeof ART[type]!=='function')continue;   // paths are terrain, not sprites
  const themes=type==='course'?ZONE_IDS:THEMED.has(type)?ZONE_IDS:[it.theme||'classic'];
  const vs=USES_V.has(type)?[0,1,2,3]:[0];
  for(const th of themes)for(const v of vs){
   const padX=34,top=it.hgt+40,bot=12,w=(it.w+it.h)*HW+padX*2,h=(it.w+it.h)*HH+top+bot;
   const cv=makeCanvas(Math.ceil(w*scale),Math.ceil(h*scale)),c=cv.getContext('2d');c.scale(scale,scale);c.translate(it.h*HW+padX,top);
   try{if(type==='course')drawCourseArt(c,{id:1,theme:th,holes:[holeFromRows(TPL[0].r,'',th)]});
       else ART[type](c,{w:it.w,h:it.h,v,t:THEMES[th]||THEMES.classic});}catch(e){console.error(type,e);continue;}
   const name=slug(type==='course'?'course':it.name||type)+(themes.length>1?'-'+th:'')+(vs.length>1?'-'+(v+1):'');
   out.push({dir:'objects/'+(type==='course'?'courses':slug(it.cat||'misc')),name,url:png(cv),trim:true,
    meta:{kind:'object',type,world:th,footprint:[it.w,it.h],anchor:[(it.h*HW+padX)*scale,top*scale]}});}}
 // ---- people: 9 frames x 2 facings
 const strip=(L)=>{const cv=makeCanvas(CW*NFR*scale,CH*2*scale),c=cv.getContext('2d');c.scale(scale,scale);
  for(let d=0;d<2;d++)for(let f=0;f<NFR;f++){c.save();c.translate(f*CW+CAX,d*CH+CAY);drawPerson(c,L,f,d);c.restore();}return png(cv);};
 const pm={kind:'strip',frames:NFR,rows:['facing camera','facing away'],frame_size:[CW*scale,CH*scale],anchor:[CAX*scale,CAY*scale],frame_meaning:['walk 1','walk 2','walk 3','walk 4','stand','putt back','putt through','sit','sweep']};
 LOOKS.forEach((L,i)=>out.push({dir:'people/guests',name:'guest-'+String(i+1).padStart(2,'0')+(L.kid?'-kid':''),url:strip(L),meta:pm}));
 for(const role of Object.keys(STAFF_LOOKS))out.push({dir:'people/staff',name:slug(STAFF[role]?STAFF[role].name:role),url:strip(STAFF_LOOKS[role]),meta:pm});
 out.push({dir:'people',name:'lion-oaks',url:strip(LION_LOOK),meta:pm});
 // ---- pets: 5-frame side strip + face, every breed
 for(const kind of['dog','cat'])for(const B of PET_BREEDS[kind]){
  const cv=makeCanvas(PW*5*scale,PH*scale),c=cv.getContext('2d');c.scale(scale,scale);
  for(let f=0;f<5;f++){c.save();c.translate(f*PW+PAX,PAY);drawPetSide(c,kind,B,f,COLLARS[0]);c.restore();}
  out.push({dir:'pets/'+kind+'s',name:slug(B.name)+'-side',url:png(cv),meta:{kind:'strip',frames:5,frame_size:[PW*scale,PH*scale],anchor:[PAX*scale,PAY*scale],frame_meaning:['walk 1','walk 2','walk 3','walk 4','sit']}});
  const fv=makeCanvas(100*scale,100*scale),fc=fv.getContext('2d');fc.scale(scale,scale);fc.translate(0,4);drawPetFace(fc,kind,B,COLLARS[0]);
  out.push({dir:'pets/'+kind+'s',name:slug(B.name)+'-face',url:png(fv)});}
 // ---- portraits, icons and logo
 {const cv=makeCanvas(100*scale,100*scale),c=cv.getContext('2d');c.scale(scale,scale);drawLionFace(c);out.push({dir:'portraits',name:'lion-oaks-face',url:png(cv)});}
 out.push({dir:'portraits',name:'lion-oaks-badge',url:portraitURL('x-lion',drawLionFace,['#ffe7a6','#f2a93b'])});
 for(const id of['ball','flag'])out.push({dir:'portraits',name:'player-icon-'+id,url:portraitURL('x-'+id,c=>drawIcon(c,id),['#b8f0a8','#3fae50'])});
 {const cv=makeCanvas(600*scale,440*scale),c=cv.getContext('2d');c.scale(scale,scale);drawTitleLogo(c);out.push({dir:'portraits',name:'title-logo',url:png(cv),trim:true});}
 // ---- holes: drawn by the real golf renderer (felt, rails, obstacles, flag, ball on the tee)
 const holeImg=(h,cs)=>{const m=Math.round(cs*.8),S=2,Wd=GW*cs+m*2,Hd=GH*cs+m*2,cv=makeCanvas(Wd*S,Hd*S);
  const keep={cv:Golf.cv,ctx:Golf.ctx,on:Golf.on,mode:Golf.mode,course:Golf.course};
  try{Golf.on=false;Golf.loadHole(h);Golf.mode='practice';Golf.course=null;Golf.cv=cv;Golf.ctx=cv.getContext('2d');Golf.dpr=S;Golf.cs=cs;Golf.ox=m;Golf.oy=m;Golf.stat=null;Golf.amb=[];Golf.draw();}
  catch(e){console.error('hole',h.name,e);const c=cv.getContext('2d');c.setTransform(S,0,0,S,S*m,S*m);drawHoleStatic(c,h,cs,false,m);}
  finally{Object.assign(Golf,keep);Golf.stat=null;}
  return png(cv);};
 TPL.forEach((t,i)=>out.push({dir:'holes/templates',name:String(i+1).padStart(2,'0')+'-'+slug(t.n),url:holeImg(holeFromRows(t.r,t.n,'classic'),40),jpg:true}));
 ZONE_IDS.forEach((z,i)=>{const h=genHole(z,7919*(i+3),3);out.push({dir:'holes/by-world',name:String(i+1).padStart(2,'0')+'-'+slug(THEMES[z].name)+'-'+slug(h.name||'hole'),url:holeImg(h,40),jpg:true});});
 return out;}
"""

ICONS_JS = r"""
()=>{const out={};for(const[k,v]of Object.entries(ICON)){const inner=v.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
 out[k]='<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><style>.f{fill:currentColor}</style>'+inner+'</svg>\n';}return out;}
"""

SOUND_NAMES_JS = r"""()=>{const src=Snd.play.toString();return [...src.matchAll(/case'([a-z]+)'/g)].map(m=>m[1]);}"""

SOUND_JS = r"""
async ([name,music])=>{
 const sr=44100,dur=music?41:4,ctx=new OfflineAudioContext(1,Math.ceil(sr*dur),sr);
 const saved={ctx:Snd.ctx,master:Snd.master,sfx:Snd.sfx,mus:Snd.mus,noiseBuf:Snd.noiseBuf,ok:Snd.ok,last:Snd.last,on:Snd.on,musicOn:Snd.musicOn};
 Snd.ctx=ctx;Snd.master=ctx.createGain();Snd.master.gain.value=.9;Snd.master.connect(ctx.destination);
 Snd.sfx=ctx.createGain();Snd.sfx.gain.value=.75;Snd.sfx.connect(Snd.master);
 Snd.mus=ctx.createGain();Snd.mus.gain.value=.3;Snd.mus.connect(Snd.master);
 const len=sr*1.2,b=ctx.createBuffer(1,len,sr),d=b.getChannelData(0);let s=12345;for(let i=0;i<len;i++){s=(Math.imul(s,1103515245)+12345)>>>0;d[i]=(s/4294967296)*2-1;}
 Snd.noiseBuf=b;Snd.ok=()=>true;Snd.last={};Snd.on=true;Snd.musicOn=true;
 try{if(music){for(let st=0;st<128;st++)Music.note(st,st*0.3);}else Snd.play(name);}finally{}
 const buf=await ctx.startRendering();Object.assign(Snd,saved);
 const f=buf.getChannelData(0),u8=new Uint8Array(f.buffer.slice(0));let bin='';for(let i=0;i<u8.length;i+=32768)bin+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(bin);}
"""

DATA_JS = r"""
()=>{const q=x=>({title:x.t,description:x.d,goal:x.goal});
 return {
  game:'Minigolf World', world_ids:ZONE_IDS, unlock_order:UNLOCK_ORDER,
  constants:{map_tiles:MAP,world_block_tiles:BLK,lot_pitch:LOTP,park_opens_minute:OPEN,gates_close_minute:GATES_CLOSE,park_closes_minute:CLOSE,
   game_minutes_per_real_second:MIN_PER_SEC,max_guests:MAX_GUESTS,hole_grid:[GW,GH],tile_px:[TW,TH]},
  worlds:THEMES, items:ITEMS, decorations_by_world:DECOR_BY_THEME, natural_scenery:NATURAL,
  staff:STAFF, marketing_campaigns:CAMPAIGNS, difficulty:{levels:['Relaxed','Classic','Tycoon'],starting_cash:[60000,40000,28000],course_wear_multiplier:DIFF.wear,fair_price_multiplier:DIFF.price},
  golf_features_by_world:FEATURE_UNLOCK, hazards:HAZ_NAMES,
  quests:Object.fromEntries(Object.entries(QUESTS).map(([k,v])=>[k,{main:(v.main||[]).map(q),side:(v.side||[]).map(q)}])),
  hole_templates:TPL, hole_name_words:HOLE_WORDS,
  guide:GUIDE, pet_breeds:PET_BREEDS, pet_names:PET_NAMES, collar_colors:COLLARS, player_icons:AVATARS,
  guest_looks:LOOKS, staff_looks:STAFF_LOOKS, lion_oaks_look:LION_LOOK,
  guest_first_names:FIRST_NAMES, staff_names:STAFF_NAMES, guest_thoughts:THOUGHTS};}
"""


def save_png(path, data_url, trim=False, jpg=False):
    """Save a canvas data URL. Returns the (left, top) pixels trimmed off, so anchors can be corrected."""
    from PIL import Image
    import io
    raw = base64.b64decode(data_url.split(',', 1)[1])
    if jpg:                          # full-frame pictures (holes) are far smaller as JPEG
        os.makedirs(os.path.dirname(path), exist_ok=True)
        Image.open(io.BytesIO(raw)).convert('RGB').save(path[:-4] + '.jpg', quality=90, optimize=True)
        return (0, 0)
    if trim:
        im = Image.open(io.BytesIO(raw)).convert('RGBA')
        bb = im.getchannel('A').point(lambda a: 255 if a > 4 else 0).getbbox()
        if bb:
            pad = 6
            bb = (max(0, bb[0] - pad), max(0, bb[1] - pad), min(im.width, bb[2] + pad), min(im.height, bb[3] + pad))
            im = im.crop(bb)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        im.save(path, optimize=True)
        return (bb[0], bb[1]) if bb else (0, 0)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'wb') as f:
        f.write(raw)
    return (0, 0)


def save_wav(path, b64, sr=44100, loop_at=None):
    f = array('f')
    f.frombytes(base64.b64decode(b64))
    x = list(f)
    if loop_at:                      # fold the ringing tail back onto the start so the loop is seamless
        n = int(loop_at * sr)
        for i, v in enumerate(x[n:]):
            x[i] += v
        x = x[:n]
    else:                            # trim trailing silence, keep a short tail
        end = len(x)
        while end > 0 and abs(x[end - 1]) < 2e-4:
            end -= 1
        x = x[:min(len(x), end + int(.05 * sr))]
    peak = max((abs(v) for v in x), default=0)
    k = .89 / peak if peak > 1e-6 else 1.0     # normalise to about -1 dBFS so the files are usable on their own
    pcm = array('h', (int(max(-1, min(1, v * k)) * 32767) for v in x))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())
    return round(min(1.0, peak / .89), 3)      # the volume that matches the in-game mix


async def main():
    from playwright.async_api import async_playwright
    if not os.path.exists(GAME):
        subprocess.check_call([sys.executable, os.path.join(SOURCE, 'build.py')])
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 900, 'height': 900})
        errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'fonts.g' not in m.text and 'ERR_' not in m.text else None)
        await pg.goto('file://' + GAME)
        await pg.wait_for_function("typeof App!=='undefined'&&App.mode==='title'&&IMG.logo_classic&&IMG.logo_classic.complete", timeout=30000)
        await pg.wait_for_timeout(800)

        sprites = await pg.evaluate(SPRITES_JS, 3)
        manifest = {'scale': 3, 'tile_size_px': [64 * 3, 32 * 3],
                    'notes': ['Objects: anchor is the top (north) corner of the footprint diamond, in pixels from the '
                              'sprite\'s top-left. Place that point on the top corner of the object\'s top-left tile.',
                              'Strips: frames run left to right; anchor is the feet point inside each frame.'],
                    'sprites': {}}
        for s in sprites:
            rel = os.path.join(s['dir'], s['name'] + ('.jpg' if s.get('jpg') else '.png'))
            dx, dy = save_png(os.path.join(OUT, 'sprites', s['dir'], s['name'] + '.png'), s['url'], s.get('trim', False), s.get('jpg', False))
            if s.get('meta'):
                m = dict(s['meta'])
                if m.get('kind') == 'object':
                    m['anchor'] = [round(m['anchor'][0] - dx), round(m['anchor'][1] - dy)]
                manifest['sprites'][rel.replace(os.sep, '/')] = m
        with open(os.path.join(OUT, 'sprites', 'manifest.json'), 'w', encoding='utf-8') as f:
            json.dump(manifest, f, indent=1)
        print('sprites', len(sprites))

        icons = await pg.evaluate(ICONS_JS)
        for k, v in icons.items():
            os.makedirs(os.path.join(OUT, 'sprites', 'ui-icons'), exist_ok=True)
            with open(os.path.join(OUT, 'sprites', 'ui-icons', k + '.svg'), 'w', encoding='utf-8') as f:
                f.write(v)
        print('ui icons', len(icons))

        names = await pg.evaluate(SOUND_NAMES_JS)
        levels = {}
        for n in names:
            levels[n + '.wav'] = save_wav(os.path.join(OUT, 'sounds', n + '.wav'), await pg.evaluate(SOUND_JS, [n, False]))
        levels['music-loop.wav'] = save_wav(os.path.join(OUT, 'sounds', 'music-loop.wav'), await pg.evaluate(SOUND_JS, ['', True]), loop_at=38.4)
        with open(os.path.join(OUT, 'sounds', 'in-game-volume.json'), 'w', encoding='utf-8') as f:
            json.dump({'note': 'Each file is normalised to about -1 dBFS. Play it at this volume (0-1) to match the in-game mix.',
                       'volume': levels}, f, indent=1)
        print('sounds', len(names) + 1)

        data = await pg.evaluate(DATA_JS)
        os.makedirs(os.path.join(OUT, 'data'), exist_ok=True)
        with open(os.path.join(OUT, 'data', 'game-data.json'), 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=1, ensure_ascii=False)
        print('data tables', len(data))
        await b.close()
        if errors:
            print('page errors:', *errors[:10], sep='\n  ')
            return 1


if __name__ == '__main__':
    sys.exit(asyncio.run(main()))
