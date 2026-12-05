#!/usr/bin/env python3
"""Exercise real owner controls and migrate saves from the original game."""
import asyncio
import json
import subprocess
import sys
from pathlib import Path

from playwright.async_api import async_playwright

SOURCE = Path(__file__).resolve().parents[1]
PAGE = SOURCE / 'dist' / 'standalone.html'


async def click(page, action):
    await page.locator(f'[data-act="{action}"]:visible').last.click()


async def check_migration(page):
    for path in sorted((SOURCE / 'tests' / 'fixtures').glob('v2-*.json')):
        old = json.loads(path.read_bytes())
        receipt = await page.evaluate("""(old) => {
            Save.restore(old);
            const a=park.owner,save=Save.serialize();
            return {name:park.name,player:park.player,avatar:park.avatar,money:park.money,
                day:park.day,quests:park.quest,pet:park.pet.name,holes:save.courses.map(c=>c.holes.length),
                worldCount:park.unlocked.size,custom:save.courses.some(c=>c.holes.some(h=>h.c&&h.b===1)),
                appearance:a.appearance,physical:Owner.free(Owner.tile(a.x,a.y)),
                single:!park.guests.includes(a)&&!park.staff.includes(a)};
        }""", old)
        for key in ('name','player','avatar','money','day'):
            assert receipt[key] == old[key], (path.name,key)
        assert receipt['quests'] == old['quest']
        assert receipt['pet'] == old['pet']['name']
        assert receipt['holes'] == [len(course['holes']) for course in old['courses']]
        assert receipt['worldCount'] == len(old['unlocked'])
        assert receipt['physical'] and receipt['single'] and len(receipt['appearance']) == 6
        if path.stem == 'v2-custom':
            assert receipt['custom']
        print(f'PASS {path.stem} migration preserves the park and maps the original avatar')


async def check_owner_ui(page):
    await click(page,'newPark')
    await page.locator('#wzPlayer').fill('Jamie')
    await page.locator('[data-owner-style=skin]').select_option('6')
    await page.locator('[data-owner-style=cut]').select_option('4')
    await page.locator('[data-owner-style=shirt]').select_option('7')
    await page.locator('[data-owner-style=accessory]').select_option('3')
    await page.get_by_role('button',name='Next',exact=True).click()
    await page.get_by_role('button',name='Next',exact=True).click()
    await page.get_by_role('button',name='Open the park').click()
    assert await page.evaluate("""park.player==='Jamie'&&park.owner.appearance.skin===6&&
        park.owner.appearance.cut===4&&park.owner.appearance.shirt===7&&park.owner.appearance.accessory===3""")
    await page.evaluate("Tutor.finish();App.paused=true")
    await page.get_by_role('button',name='Walk park',exact=True).click()
    assert await page.evaluate("Owner.walking()&&Cam.follow===park.owner&&!Input.tool")
    start = await page.evaluate("[park.owner.x,park.owner.y]")
    await page.keyboard.down('ArrowUp')
    await page.wait_for_function("([x,y])=>Math.hypot(park.owner.x-x,park.owner.y-y)>.7", arg=start)
    await page.keyboard.up('ArrowUp')
    await page.get_by_role('button',name='Overview',exact=True).click()
    await page.wait_for_function("!Cam.fly&&Cam.z<.5")
    await page.get_by_role('button',name='Find me',exact=True).click()
    assert await page.evaluate("Cam.follow===park.owner&&Cam.z>1")

    target = await page.evaluate("""() => {
        const a=park.owner;
        for(const [dx,dy] of [2,3,4].flatMap(d=>[[d,0],[-d,0],[0,d],[0,-d]])){
            const i=Owner.tile(a.x+dx,a.y+dy);
            if(!Owner.free(i)||!Owner.path(Owner.tile(a.x,a.y),[i]))continue;
            const [x,y]=Cam.toScreen(...P(...Owner.center(i)));
            if(x>25&&x<innerWidth-25&&y>200&&y<innerHeight-140&&
             document.elementFromPoint(x,y)===$('#cv')&&!Render.pickEntity(x,y)&&!Render.pickObject(x,y))return [i,x,y];
        }
        return null;
    }""")
    assert target, 'No visible walk destination'
    await page.touchscreen.tap(target[1],target[2])
    await page.wait_for_function("i=>Owner.tile(park.owner.x,park.owner.y)===i&&!Owner.route.length",arg=target[0])
    assert await page.evaluate("App.paused&&!Input.tool")
    await page.wait_for_function("Math.hypot(park.pet.x-park.owner.x,park.pet.y-park.owner.y)<3")
    print('PASS customization, keyboard and touch movement, pet follow and camera while simulation is paused')

    receipts = await page.evaluate("""() => {
        const a=park.owner;
        const totals=Object.fromEntries(Object.entries(OWNER_OPTIONS).map(([key,set])=>{
            const images=set.values.map((_,i)=>Owner.portrait({...a.appearance,[key]:i}));
            return [key,new Set(images).size];
        }));
        const check=(ref,kind)=>{
            Owner.approach(ref);
            if(UI.sheet?.kind!==kind)throw Error('Owner did not open '+kind);
            UI.closeSheet();
        };
        spawnGuest();const g=park.guests.at(-1);g.x=a.x;g.y=a.y;check({g},'guest');
        const staff=hireStaffQuiet('mechanic');staff.x=a.x;staff.y=a.y;check({s:staff},'staffer');
        park.guide=makeGuide();park.guide.x=a.x;park.guide.y=a.y;check({guide:true},'guide');
        park.pet.x=a.x;park.pet.y=a.y;const hearts=park.pet.hearts;check({pet:true},'pet');
        if(park.pet.hearts!==hearts+1)throw Error('Pet interaction did not register');
        const [x,y]=[Math.floor(a.x),Math.floor(a.y)];
        const block=placeObject('bench',x,y,{free:true});
        Owner.recover();
        if(!Owner.free(Owner.tile(a.x,a.y)))throw Error('Owner recovery failed');
        check({o:block},'item');
        if(a.state!=='sit')throw Error('Owner did not sit on the bench');
        return totals;
    }""")
    assert receipts == {'skin':8,'hair':9,'cut':9,'shirt':9,'pants':8,'accessory':6}, receipts
    print('PASS every appearance value, guest, employee, guide, pet and bench interactions, and blocked-tile recovery')

    # A course selected in the list has to be reached before the scorecard path opens.
    course_id = await page.evaluate("createCourse(TUTOR_LOT.cx,TUTOR_LOT.cy,'classic').id")
    await click(page,'openCourses')
    await click(page,'courseOpen')
    await page.get_by_role('button',name='Play course',exact=True).wait_for(timeout=15000)
    assert await page.evaluate("id=>Owner.nearObject(objOfCourse(park.courses.get(id)))",course_id)
    entrance = await page.evaluate("[park.owner.x,park.owner.y]")
    await page.get_by_role('button',name='Play course',exact=True).click()
    assert await page.evaluate("Golf.mode==='round'&&Golf.idx===0")
    await page.locator('#gTop .g-owner').wait_for()
    for index in range(3):
        await page.evaluate("Golf.strokes=2; Golf.finish(false)")
        if index<2:
            await click(page,'nextHole')
    await click(page,'scorecard')
    await click(page,'scoreOk')
    assert await page.evaluate("([x,y])=>App.mode==='park'&&park.owner.x===x&&park.owner.y===y&&Cam.follow===park.owner",entrance)
    await page.reload()
    await click(page,'continueGame')
    assert await page.evaluate("Owner.walking()&&park.owner.appearance.skin===6&&park.owner.appearance.accessory===3")
    await page.get_by_role('button',name='Manage',exact=True).click()
    assert await page.evaluate("!Owner.walking()&&Cam.follow===null&&!Input.tool")
    print('PASS owner walks to a course, plays all three holes, returns to the entrance and survives reload')


async def main():
    if not PAGE.is_file():
        subprocess.run([sys.executable,'build.py'],cwd=SOURCE,check=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={'width':390,'height':844},has_touch=True)
        errors = []
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.on('console',lambda message: errors.append(message.text)
                if message.type=='error' and 'ERR_' not in message.text else None)
        await page.goto(PAGE.as_uri())
        await page.wait_for_function("typeof App!=='undefined'&&App.mode==='title'")
        await check_migration(page)
        await check_owner_ui(page)
        assert not errors, errors
        await browser.close()


if __name__=='__main__':
    asyncio.run(main())
