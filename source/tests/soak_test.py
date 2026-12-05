#!/usr/bin/env python3
"""Long-run soak test: a simple bot runs a park for many in-game days.

    python3 tests/soak_test.py [DAYS] [path/to/page.html]     (default: 40 days, dist/standalone.html)

Every morning the bot does what a steady player would, paying normal prices on
Classic difficulty and going through the same placement code as a tap on the
Place button: build courses on free lots, add holes, hire staff to match the
crowd, put up shops, bins and benches, build each world's landmark, and open
the next world when the quest line asks for it. Then it fast-forwards the whole
day. It prints a line per day and fails on any page error, on a save that does
not round-trip, or if the park stops making progress.
"""
import asyncio, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SOURCE = os.path.dirname(HERE)
DEFAULT_PAGE = os.path.join(SOURCE, 'dist', 'standalone.html')

BOT_JS = r"""
()=>{
 const place=(type,x,y)=>{Input.tool={type};Input.ghost={x,y,v:0,ok:true};const before=park.objects.size;Input.commit();Input.setTool(null);return park.objects.size>before;};
 const can=(type,x,y)=>{const it=ITEMS[type];return canPlace(type,x,y).ok&&(it.cat==='decor'||hasPathAccess(x,y,it.w,it.h));};
 const buy=(type,x,y,reserve)=>park.money>ITEMS[type].cost+reserve&&can(type,x,y)&&place(type,x,y);
 const open=ZONE_IDS.filter(z=>park.unlocked.has(z));
 let acts=0;
 // 1. open the next world when the quest line is waiting on it
 const cur=Quests.current();if(cur.kind==='expand'&&park.money>=cur.cost+4000){Quests.expand();UI.closeSheet&&UI.closeSheet();acts++;}
 // 2. one or two new courses a day, newest world first
 let built=0;for(const z of[...open].reverse())for(const l of zoneLots(z)){if(built>=2)break;
  if(lotFree(l)&&park.money>itemCost('course',z)+6000&&can('course',l.cx,l.cy)&&place('course',l.cx,l.cy)){built++;acts++;}}
 // 3. grow courses toward nine holes, and charge a fair price for them
 for(const c of park.courses.values()){c.fee=Math.max(c.fee,Math.round(courseValue(c)*DIFF.price[park.diff]*.8));
  if(c.holes.length>=9)continue;const hc=holeCost(c);if(park.money<hc+15000)continue;
  if(spend(hc,'build')){c.holes.push(genHole(c.theme,(c.id*7919+c.holes.length*104729)>>>0,3));recalcCourse(c);acts++;}}
 // 4. staff to match the crowd
 const n=r=>park.staff.filter(s=>s.role===r).length,g=park.guests.length,cn=park.courses.size;
 const want={janitor:Math.max(1,Math.ceil(g/40)),mechanic:Math.max(1,Math.ceil(cn/4)),entertainer:Math.floor(cn/4)};
 for(const r of['janitor','mechanic','entertainer'])while(n(r)<want[r]&&park.staff.length<60&&park.money>4000){if(!hireStaff(r))break;acts++;}
 // 5. fill each built lot's back margin: food or toilets, drinks, a bench, a bin, a lamp and a row of decorations
 for(const z of open)for(const l of zoneLots(z)){if(lotFree(l))continue;const odd=(l.i+l.j)%2;
  const plan=[['drinks',l.x+2,l.y],['bin',l.x+4,l.y],['bench',l.x+3,l.y],[odd?'icecream':'snack',l.x,l.y],[odd?'gift':'restroom',l.x,l.y+2],['lamp',l.x+5,l.y],['bench',l.x,l.y+4]];
  for(const[t,x,y]of plan)if(buy(t,x,y,9000))acts++;
  const d=DECOR_BY_THEME[z].filter(t=>ITEMS[t].w===1&&ITEMS[t].h===1);
  for(let k=0;k<4;k++){const t=d[(l.i*3+l.j+k)%d.length];if(buy(t,l.x+2+k,l.y+1,12000))acts++;}}
 // 6. each world's landmark, once
 const marks={pirate:'ship',volcano:'volcano',space:'ufo',west:'tower',arctic:'igloo',fantasy:'castle',dino:'trex'};
 for(const z of open){const t=marks[z];if(!t||[...park.objects.values()].some(o=>o.type===t))continue;if(park.money<ITEMS[t].cost+8000)continue;
  for(const l of zoneLots(z))if(lotFree(l)&&can(t,l.cx,l.cy)){if(place(t,l.cx,l.cy)){acts++;break;}}}
 // 7. the quests that ask you to putt: play a hole of that world at par (or a birdie), as a player would
 const golf={'pirate.m4':['any',0],'volcano.m4':['volcano',-1],'west.m4':['west',0],'fantasy.m4':['fantasy',-1]}[Quests.current().id];
 if(golf){const c=[...park.courses.values()].find(c=>golf[0]==='any'||c.theme===golf[0]);
  if(c){CourseRound.start(c);
   for(let i=0;i<c.holes.length;i++){
    Golf.strokes=Math.max(2,c.holes[i].par+golf[1]);Golf.finish(false);
    if(i<c.holes.length-1)CourseRound.next();
   }
   CourseRound.leaveScorecard();acts++;}}
 return acts;}
"""

DAY_JS = r"""
()=>{const d0=park.day;let i=0;while(park.day===d0&&i<20000){Sim.step(.1);i++;}UI.closeModal&&UI.closeModal();
 const q=Quests.current();
 return{day:park.day,money:Math.round(park.money),guests:park.stats.totalGuests,inPark:park.guests.length,rating:+ratingVal().toFixed(2),
  clean:+cleanliness().toFixed(2),courses:park.courses.size,holes:[...park.courses.values()].reduce((a,c)=>a+c.holes.length,0),
  staff:park.staff.length,worlds:park.unlocked.size,quest:q.kind==='quest'?q.id:q.kind};}
"""


async def main():
    from playwright.async_api import async_playwright
    DAYS = int(sys.argv[1]) if len(sys.argv) > 1 else 40
    PAGE = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else DEFAULT_PAGE
    if not os.path.exists(PAGE):
        subprocess.check_call([sys.executable, os.path.join(SOURCE, 'build.py')])
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={'width': 390, 'height': 844})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'ERR_' not in m.text
                and 'fonts.g' not in m.text else None)
        await page.goto('file://' + PAGE)
        await page.wait_for_function("typeof App!=='undefined'&&App.mode==='title'", timeout=30000)
        await page.evaluate("""App.startNew({name:'Soak Park',player:'Bot',avatar:'av_0',diff:1,
                               pet:{kind:'dog',breed:'beagle',name:'Scout',collar:COLLARS[1]}});
                               park.tutorial.done=true;Tutor.hide&&Tutor.hide();""")
        await page.wait_for_timeout(500)
        print(f'{"day":>4} {"money":>10} {"guests":>7} {"rating":>6} {"clean":>5} {"crs":>4} {"holes":>5} {"staff":>5} {"worlds":>6}  quest')
        stats = None
        for _ in range(DAYS):
            await page.evaluate(BOT_JS)
            stats = await page.evaluate(DAY_JS)
            print(f'{stats["day"]:>4} {stats["money"]:>10,} {stats["guests"]:>7,} {stats["rating"]:>6} {stats["clean"]:>5} '
                  f'{stats["courses"]:>4} {stats["holes"]:>5} {stats["staff"]:>5} {stats["worlds"]:>6}  {stats["quest"]}')
            await page.wait_for_timeout(30)
            if errors:
                break
        same = await page.evaluate("""(()=>{const a=Save.serialize();Save.restore(a);const b=Save.serialize();
            const pick=d=>JSON.stringify([d.money,d.day,d.path,d.objects,d.courses,d.unlocked,d.quest,d.staff]);return pick(a)===pick(b);})()""")
        size = await page.evaluate("JSON.stringify(Save.serialize()).length")
        await browser.close()

    ok = True
    print()
    for name, good, detail in [
        ('no page errors', not errors, '; '.join(errors[:3])),
        ('save round-trips after a long game', same, f'{size:,} chars'),
        ('save stays under the 240 KB cloud limit', size < 240000, f'{size:,} chars'),
        ('the park kept growing (3+ worlds open)', stats and stats['worlds'] >= 3, f'{stats["worlds"] if stats else 0} worlds'),
    ]:
        ok &= bool(good)
        print(('  PASS  ' if good else '  FAIL  ') + name + (f'  ({detail})' if detail else ''))
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(asyncio.run(main()))
