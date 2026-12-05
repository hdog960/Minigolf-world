#!/usr/bin/env python3
"""Exercise the Architect from hole construction to park bookings and saved rounds."""
import argparse
import asyncio
import functools
import http.server
import json
import threading
from pathlib import Path

from playwright.async_api import async_playwright

SOURCE = Path(__file__).resolve().parents[1]
FIXTURE = SOURCE / 'tests' / 'fixtures' / 'v2-late.json'


async def press(page, action):
    await page.locator(f'[data-act={action}]:visible').first.click()


async def gallery(page, folder, name):
    if folder:
        await page.locator('#toasts').evaluate('(element)=>element.replaceChildren()')
        await page.wait_for_timeout(330)
        await page.screenshot(path=folder / f'{name}.jpg',quality=88)


async def workshop(page, url, folder):
    await page.goto(url)
    await page.wait_for_function("typeof App!=='undefined' && App.mode==='title'")
    collection=await page.evaluate("""() => {
        App.startNew({name:'Architect Links',player:'Tess Architect',diff:0,pet:{name:'Scout'}});
        Tutor.finish();App.paused=true;
        const a=createCourse(TUTOR_LOT.cx,TUTOR_LOT.cy,'classic');
        const lot=zoneLots('pirate').find(lotFree);
        const b=createCourse(lot.cx,lot.cy,'pirate');
        Nav.rebuild();Save.now(false);
        return {classic:a.holes.map(h=>h.id),pirate:b.holes.map(h=>h.id),host:a.id};
    }""")
    await page.locator('#tb_openCourses').tap()
    await press(page,'openArchitect')
    await press(page,'archLibrary')
    assert await page.locator('.arch-hole-card').count()==6
    await page.locator('#archWorld').select_option('pirate')
    assert await page.locator('.arch-hole-card').count()==3
    await page.locator('#archSearch').fill('no such hole')
    await page.get_by_text('No matching holes',exact=True).wait_for()
    await page.locator('#archSearch').fill('')
    await page.locator('.arch-hole-card [data-act=archPreview]').first.tap()
    await page.wait_for_function("Golf.on&&Golf.mode==='practice'&&!park.round")
    await press(page,'golfExit')
    await page.locator('#archSearch').wait_for()
    await press(page,'archNewHole')
    await page.locator('[data-act=archCreateHole][data-theme=classic]').click()
    await page.wait_for_function("Editor.on")
    await press(page,'archSaveHoleDraft')
    await page.wait_for_function("!Golf.on")
    await page.locator('#archStatus').select_option('draft')
    assert await page.locator('.arch-hole-card').count()==1
    await press(page,'archInspect')
    await press(page,'archEditHole')
    await press(page,'edSave')
    await page.locator('#archStatus').select_option('')
    assert await page.locator('.arch-hole-card').count()==7
    await gallery(page,folder,'01-library')
    await press(page,'archHome')
    await press(page,'archNew')
    await page.locator('#askInput').fill('Two Shores')
    await page.locator('#askForm button[type=submit]').click()
    course_id=await page.evaluate('[...park.architect.courses.keys()][0]')
    bridge=[collection['classic'][0],collection['pirate'][0],collection['classic'][1]]
    await press(page,'archChoose')
    for hole in bridge:
        await page.locator(f'[data-act=archAdd][data-hole="{hole}"]').click()
    assert await page.locator('.arch-slot').count()==3
    await page.get_by_role('button',name='Move hole 2 up').click()
    await page.get_by_role('button',name='Move hole 1 down').click()
    await page.locator('[data-act=archChoose][data-i="2"]').click()
    await page.locator(f'[data-act=archAdd][data-hole="{collection["pirate"][1]}"]').click()
    used=await page.evaluate('id=>Architect.get(id).slots',course_id)
    assert used==bridge[:2]+collection['pirate'][1:2],used
    await page.locator('#archHost').select_option(str(collection['host']))
    await gallery(page,folder,'02-route')
    await press(page,'archTest')
    await page.evaluate("""() => {
        const before={cash:park.money,xp:park.xp,best:Golf.hole.best};
        for(let i=0;i<3;i++){
            Golf.strokes=2;Golf.finish(false);if(i<2)CourseRound.next();
        }
        if(park.money!==before.cash||park.xp!==before.xp||Architect.get(park.round.courseId).revisions.length)
            throw Error('Test round changed park progression');
        UI.scorecard();
    }""")
    await press(page,'scoreOk')
    await page.locator('#tb_openCourses').click()
    await press(page,'openArchitect')
    await page.locator(f'[data-act=archCourse][data-id="{course_id}"]').click()
    await press(page,'archPublish')
    await press(page,'archFeature')
    await press(page,'archPlay')
    await page.wait_for_function("Golf.on&&Golf.idx===0")
    await page.evaluate("Golf.strokes=2;Golf.finish(false)")
    await press(page,'nextHole')
    await gallery(page,folder,'03-pirate-arrival')
    await page.evaluate("Golf.strokes=3;Golf.finish(false);CourseRound.next();CourseRound.pause()")
    offline=page.context.browser.browser_type.name=='chromium'
    if offline:
        await page.wait_for_function("navigator.serviceWorker.controller")
        await page.context.set_offline(True)
    await page.reload()
    await press(page,'continueGame')
    await page.locator('#tb_openCourses').click()
    await press(page,'roundResume')
    assert await page.evaluate("Golf.idx===2&&Golf.hole.theme==='pirate'&&CourseRound.totals().strokes===5")
    await page.evaluate("Golf.strokes=1;Golf.finish(false);UI.scorecard()")
    await page.get_by_role('heading',name='Two Shores scorecard').wait_for()
    await gallery(page,folder,'04-scorecard')
    assert await page.evaluate("CourseRound.course.record.strokes===6&&CourseRound.current.tour==='classic/pirate'")
    await press(page,'scoreOk')
    if offline:
        await page.context.set_offline(False)
    print('PASS workshop, drafts, search, replace, reorder, host, feature, isolated test round, cross-world '+
          ('offline ' if offline else '')+'reload and scorecard',flush=True)
    return course_id


MATRIX = r"""courseId=>{
 const require=(ok,message)=>{if(!ok)throw Error(message);};
 const c=Architect.get(courseId),oldHoles=c.holes.slice(),oldKey=c.key;
 const pack=JSON.parse(JSON.stringify(Save.serialize()));
 require(!Architect.createHole('space'),'locked-world construction guard');
 require(pack.courses.length===2&&pack.architect.courses[0].slots.length===3,'one saved geometry per hole');
 require(!Object.hasOwn(pack.architect.courses[0],'holes'),'custom routes store references');
 require(park.courses.get(c.id)===c&&c.holes[0]===Architect.hole(c.slots[0]),'canonical hole reference');
 const sign=cloneHole(c.holes[0]);sign.name='A new sign';
 require(Architect.writeHole(c.holes[0],sign,true)&&c.key===oldKey&&c.record.strokes===6,'cosmetic edit preserved record');
 const geom=cloneHole(c.holes[0]);geom.o.push({k:'post',x:4,y:3});
 require(Architect.writeHole(c.holes[0],geom,true)&&c.key!==oldKey&&!c.record,'geometry revision updated');
 require(c.revisions[0].best.strokes===6,'original record retained');

 const copy=Architect.duplicate(c);
 require(copy.holes[0]===oldHoles[0]&&copy.status==='draft'&&!copy.record,'duplicate shares construction');
 CourseRound.start(copy);
 require(!park.round&&!Golf.on,'draft cannot launch a scored round');
 const demand=parkDraw(),upkeep=Architect.upkeep();
 require(Architect.publish(copy),'duplicate publication');
 require(parkDraw()===demand&&Architect.upkeep()===upkeep,'shared work does not double demand or upkeep');
 const ledger=park.fin.today.inc.course;
 for(let i=0;i<5;i++)spawnGuest();
 const golfers=park.guests.slice(-5);
 for(const golfer of golfers)golfer.money=120;
 c.fee=1;copy.fee=1;Nav.rebuild();
 const host=objOfCourse(c),f=Nav.fields.get(host.id),entry=f.findIndex(distance=>distance===0);
 const g=golfers[0];g.ix=g.nx=entry%MAP;g.iy=g.ny=(entry/MAP)|0;
 goTo(g,host,c.id);
 require(g.state==='play'&&g.course===c.id,'guest booked custom route at its host');
 for(let i=1;i<4;i++)require(startPlay(golfers[i],i%2?copy:c),'reserve guest');
 require(!startPlay(golfers[4],copy)&&!startPlay(golfers[0],copy),'shared capacity and double admission guard');
 require(park.fin.today.inc.course===ledger+2*c.fee+2*copy.fee,'one fee on admission');
 require(park.architect.occupancy.get(c.holes[0].id)===4,'canonical shared capacity');
 require(!Architect.setSlots(c,c.slots.slice().reverse()),'live guest edit protected');
 for(let step=0;step<20;step++)for(const g of golfers)if(g.state==='play')nextGuestHole(g,park.courses.get(g.course));
 require(!park.architect.occupancy.size&&c.visitors.finished===2&&copy.visitors.finished===2,'guest completion and released slots');
 require(c.visitors.rating>0&&c.visitors.favorite,'visitor feedback');
 park.architect.returns.push([park.day,c.id,0,3,'Returning golfer']);
 let returning=null;
 for(let n=0;n<100&&!returning;n++){
    spawnGuest();const next=park.guests.at(-1);if(next.returnCourse===c.id)returning=next;
 }
 require(returning?.name==='Returning golfer'&&startPlay(returning,c)&&c.visitors.returned===1,'return visit booked favorite route');
 while(returning.state==='play')nextGuestHole(returning,c);

 for(const z of ZONE_IDS)if(!park.unlocked.has(z)){
    park.unlocked.add(z);layZonePaths(z);const lot=zoneLots(z).find(lotFree);createCourse(lot.cx,lot.cy,z);
 }
 require(!Architect.tour(c)&&park.architect.awards['tour:classic/pirate'],'previous World Tour preserved');
 const worlds=ZONE_IDS.map(z=>Architect.hosts().find(s=>s.theme===z));
 const first=worlds.map(s=>s.holes[0]),pool=worlds.flatMap(s=>s.holes);
 const run=(route,kind,score)=>{
    require(Architect.begin(route,kind),'begin '+route.size);
    for(let i=0;i<route.size;i++){
      require(Golf.idx===i&&Golf.hole===route.holes[i]&&Golf.W.th===THEMES[route.holes[i].theme],'round order and world');
      Golf.strokes=score;Golf.finish(false);
      if(i<route.size-1)CourseRound.next();
    }
    require(CourseRound.totals().strokes===score*route.size,'cumulative strokes');
    const event=CourseRound.current.event;
    CourseRound.leaveScorecard();
    return event;
 };
 for(const size of [3,6,9,18]){
   const route=Architect.makeCourse('Tour '+size,size);
   const holes=[...first,...pool.filter(h=>!first.includes(h))].slice(0,size);
   Architect.setSlots(route,holes.map(h=>h.id));
   Architect.setHost(route,worlds[0].id);
   require(Architect.publish(route),'publish '+size);
   run(route,'play',2);
   require(route.record.strokes===size*2,'record '+size);
   require(route.revisions.at(-1).perHole.every(row=>row[0]===1&&row[1]===2&&row[2]===2),'individual hole records');
   if(size===18){
    const event=run(route,'tournament',1);
    require(event.rank===1&&event.standings.length===7&&!Architect.tournamentReady(route),'tournament standings and replay guard');
    require(park.architect.awards['winner:18']&&park.architect.awards['tour:'+ZONE_IDS.join('/')],'championship and new World Tour');
   }
 }
 CourseRound.start(c);
 require(!Architect.writeHole(c.holes[0],geom,true)&&!Architect.archive(c),'active round edit protections');
 CourseRound.abandon();
 require(Architect.archive(copy)&&!park.courses.has(copy.id),'archive route');
 require(Architect.delete(copy)&&!Architect.get(copy.id)&&Architect.hole(c.slots[0]),'delete routing only');

 const gone=Architect.createHole('pirate'),slots=c.slots.slice();
 const incomplete=cloneHole(gone);incomplete.t='.'.repeat(GW*GH);
 require(Architect.writeHole(gone,incomplete,false)&&!gone.ok&&!Architect.eligible(gone),'incomplete design stays unavailable');
 require(!Architect.writeHole(gone,incomplete,true),'incomplete design could not be built');
 const valid=holeFromRows(TPL[0].r,'Saved pirate design','pirate');
 require(Architect.writeHole(gone,valid,true),'independent hole construction');
 slots[1]=gone.id;
 Architect.setSlots(c,slots);
 require(Architect.retire(gone)&&!c.ready&&!park.courses.has(c.id)&&c.slots[1]===gone.id,'repair after retiring dependency');
 require(Architect.setSlots(c,oldHoles.map(h=>h.id))&&c.ready,'replace retired hole and reopen');
 const removedHost=Architect.host(c);
 require(removeObject(objOfCourse(removedHost),false)!==false&&!park.courses.has(c.id)&&c.ready&&!Architect.host(c),'removed host remains repairable');
 require(Architect.setHost(c,worlds[1].id)&&park.courses.has(c.id),'replace missing entrance');
 const payload=JSON.parse(JSON.stringify(Save.serialize()));
 payload.architect.courses.find(course=>course.id===c.id).slots[1]='unavailable-from-backup';
 Save.restore(payload);
 require(Architect.get(c.id).slots[1]==='unavailable-from-backup'&&!Architect.get(c.id).ready,'corrupt reference recoverable');
 Save.restore(pack);
 require(Architect.get(courseId).record.strokes===6&&park.architect.featured===courseId,'save round trip and featured route');
}"""


async def large_library(page, folder):
    counts=await page.evaluate("""d=>{
        Save.restore(d);App.demo=false;App.enterPark(false);Tutor.finish();App.paused=true;
        const library=park.architect.holes.size, ids=[...park.architect.holes.keys()];
        for(let n=0;n<40;n++){
            const c=Architect.makeCourse('Park tour '+n,18);
            c.slots=ids.slice(n,n+18);c.host=Architect.hosts()[0].id;Architect.sync(c);
        }
        return {library,bytes:JSON.stringify(Save.serialize()).length};
    }""",json.loads(FIXTURE.read_bytes()))
    assert counts['library']>=400 and counts['bytes']<240000,counts
    await page.locator('#tb_openCourses').click()
    await press(page,'openArchitect')
    await press(page,'archLibrary')
    assert await page.locator('.arch-hole-card').count()==18
    first=await page.locator('.arch-count').text_content()
    await page.get_by_role('button',name='Next',exact=True).click()
    assert await page.locator('.arch-hole-card').count()==18
    assert await page.locator('.arch-count').text_content()!=first
    session=None
    if page.context.browser.browser_type.name=='chromium':
        session=await page.context.new_cdp_session(page)
        await session.send('Performance.enable')
        before={row['name']:row['value'] for row in (await session.send('Performance.getMetrics'))['metrics']}
    stats=await page.evaluate("""() => {
        const opts=ArchitectUI.opts(),at=performance.now();
        for(let i=0;i<12;i++){opts.page=i;ArchitectUI.setList(opts);}
        const ms=Math.round(performance.now()-at);
        return {ms,thumbs:_thumbCache.size,cards:document.querySelectorAll('.arch-hole-card').length};
    }""")
    assert stats['thumbs']<=301 and stats['cards']==18,stats
    if session:
        after={row['name']:row['value'] for row in (await session.send('Performance.getMetrics'))['metrics']}
        print(f"Chromium JS heap during library paging was {before['JSHeapUsedSize']/1_048_576:.1f} → "
              f"{after['JSHeapUsedSize']/1_048_576:.1f} MiB before garbage collection",flush=True)
        await session.detach()
    await gallery(page,folder,'05-large-library')
    print(f"PASS {counts['library']}-hole library, forty routes, {counts['bytes']:,}-character save, "
          f"12 list renders in {stats['ms']} ms with {stats['thumbs']} cached previews",flush=True)


async def visitor_soak(page):
    outcome=await page.evaluate("""() => {
        const host=Architect.hosts().find(c=>c.theme==='classic');
        const sites=ZONE_IDS.map(z=>Architect.hosts().find(c=>c.theme===z));
        const holes=sites.flatMap(c=>c.holes.slice(0,3)).slice(0,18);
        const progress=park.stats.totalGuests;
        const courses=[3,6,18].map(size=>{
            const c=Architect.makeCourse('Shared resort '+size,size);
            c.slots=holes.slice(0,size).map(h=>h.id);c.host=host.id;c.fee=1;Architect.sync(c);Architect.publish(c);
            return c;
        });
        park.architect.featured=courses[1].id;
        const first=park.day;
        let cap=0,peak=0;
        for(let i=0;i<30000&&park.day<first+5;i++){
            Sim.step(.1);
            if(park.day>first&&i%120===0)UI.closeModal();
            peak=Math.max(peak,park.guests.length);
            for(const count of park.architect.occupancy.values())cap=Math.max(cap,count);
        }
        const before=JSON.parse(JSON.stringify(Save.serialize()));
        Save.restore(before);
        const after=JSON.parse(JSON.stringify(Save.serialize()));
        const diffs=[];
        function compare(a,b,path){
            if(JSON.stringify(a)===JSON.stringify(b)||diffs.length>=6)return;
            if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b)){diffs.push([path,a,b]);return;}
            for(const key of new Set([...Object.keys(a),...Object.keys(b)]))compare(a[key],b[key],path+'.'+key);
        }
        compare(before.architect,after.architect,'architect');
        return {
            days:park.day-first,guests:park.stats.totalGuests-progress,peak,cap,
            routes:courses.map(c=>[c.size,c.visitors.starts,c.visitors.finished,c.revTotal,c.visitors.returned]),
            identical:diffs.length===0,diffs
        };
    }""")
    assert outcome['days']==5 and outcome['guests']>1000 and outcome['peak']>50 and outcome['cap']<=4,outcome
    assert all(row[1]>=row[2]>0 and row[3]>0 for row in outcome['routes']),outcome
    assert sum(row[4] for row in outcome['routes'])>0,outcome
    assert outcome['identical'],outcome
    print('PASS extended guest simulation and persisted attraction history',outcome,flush=True)


async def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--browser',choices=('chromium','webkit'),default='chromium')
    parser.add_argument('--executable')
    parser.add_argument('--screenshots',type=Path)
    args=parser.parse_args()
    if args.screenshots:
        args.screenshots.mkdir(parents=True,exist_ok=True)
    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*args):
            pass
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(QuietHandler,directory=SOURCE/'dist'/'web'))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        async with async_playwright() as p:
            browser=await getattr(p,args.browser).launch(**({'executable_path':args.executable} if args.executable else {}))
            context=await browser.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
            page=await context.new_page()
            errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            course_id=await workshop(page,f'http://127.0.0.1:{server.server_port}/',args.screenshots)
            await page.evaluate(MATRIX,course_id)
            print('PASS all lengths, mixed worlds, revisions, visitors, repair, World Tours and tournament',flush=True)
            await large_library(page,args.screenshots)
            await page.set_viewport_size({'width':844,'height':390})
            for selector in ['#archSearch','.arch-filters select','.arch-hole-card']:
                assert await page.locator(selector).first.is_visible(),selector
            await gallery(page,args.screenshots,'06-landscape-workshop')
            await page.set_viewport_size({'width':320,'height':568})
            assert await page.locator('#archSearch').evaluate("el=>el.getBoundingClientRect().right<=innerWidth")
            if args.browser=='chromium':
                await visitor_soak(page)
            assert not errors,errors
            print(f'PASS {args.browser} {browser.version} workshop portrait and landscape',flush=True)
            await browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__=='__main__':
    asyncio.run(main())
