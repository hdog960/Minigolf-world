#!/usr/bin/env python3
"""Play the round UI and verify checkpoints, scores and all theme/size combinations."""
import asyncio
import json
import subprocess
import sys
from pathlib import Path

from playwright.async_api import async_playwright

SOURCE = Path(__file__).resolve().parents[1]
PAGE = SOURCE / 'dist' / 'standalone.html'
SEEDED_PARK = """() => {
    App.startNew({name:'Test Links',player:'Tester',avatar:'av_0',diff:1,pet:{name:'Scout'}});
    Tutor.finish();
    App.paused=true;
    const course=createCourse(TUTOR_LOT.cx,TUTOR_LOT.cy,'classic');
    Save.now(false);
    return course.id;
}"""
SCORE = """({strokes,picked}) => {
    Golf.strokes=strokes;
    Golf.finish(picked);
}"""


async def action(page, name):
    await page.locator(f'[data-act="{name}"]:visible').last.click()


async def open_course(page):
    await action(page, 'openCourses')
    await action(page, 'courseOpen')


async def check_round_ui(page):
    await page.evaluate(SEEDED_PARK)
    await open_course(page)
    await page.get_by_role('button', name='Practice hole 1', exact=True).click()
    before = await page.evaluate("JSON.stringify([park.xp,park.level,park.money,park.stats])")
    await page.evaluate(SCORE, {'strokes': 1, 'picked': False})
    assert await page.locator('#gBanner h2').text_content() == 'Hole in one!'
    assert await page.evaluate("!park.round&&![...park.courses.values()][0].holes[0].best")
    assert await page.evaluate("JSON.stringify([park.xp,park.level,park.money,park.stats])") == before
    await action(page, 'golfExit')

    await open_course(page)
    await page.get_by_role('button', name='Edit hole 1', exact=True).click()
    await action(page, 'edTest')
    assert await page.evaluate("Golf.mode==='test'")
    await page.evaluate(SCORE, {'strokes': 1, 'picked': False})
    assert await page.evaluate("JSON.stringify([park.xp,park.level,park.money,park.stats])") == before
    await action(page, 'editBack')
    await action(page, 'edCancel')

    await open_course(page)
    await page.get_by_role('button', name='Play course', exact=True).click()
    assert 'Hole 1 of 3' in await page.locator('#gTop small').first.text_content()
    await page.evaluate(SCORE, {'strokes': 1, 'picked': False})
    first = await page.evaluate("JSON.stringify([park.round.results,park.xp,park.level,park.money,park.stats.hio])")
    await page.evaluate(SCORE, {'strokes': 1, 'picked': False})
    assert await page.evaluate("JSON.stringify([park.round.results,park.xp,park.level,park.money,park.stats.hio])") == first
    assert await page.locator('#gBot [data-act=retryHole]').count() == 0

    # Both a parked round and refresh after a result must preserve the ledger.
    await action(page, 'roundMenu')
    await action(page, 'roundPauseNow')
    await open_course(page)
    assert await page.get_by_role('button', name='Edit hole 1', exact=True).get_attribute('aria-disabled') == 'true'
    assert await page.evaluate("""() => {
        const c=[...park.courses.values()][0];
        return removeObject(objOfCourse(c))===false && park.courses.has(c.id);
    }""")
    await page.reload()
    await action(page, 'continueGame')
    await action(page, 'openCourses')
    await action(page, 'roundResume')
    assert await page.evaluate("JSON.stringify([park.round.results,park.xp,park.level,park.money,park.stats.hio])") == first
    await action(page, 'nextHole')
    await page.evaluate("Actions.nextHole()")
    assert await page.evaluate("Golf.idx===1&&park.round.results.length===1")
    await page.set_viewport_size({'width': 844, 'height': 390})
    assert 'Hole 2 of 3' in await page.locator('#gTop small').first.text_content()

    # Commit an in-motion checkpoint and pause before another animation frame.
    checkpoint = await page.evaluate("""() => {
        Golf.shoot(.2,.2,.1);
        App.modalOpen=true;
        return JSON.stringify(Save.serialize().round.checkpoint);
    }""")
    assert json.loads(checkpoint)['state'] == 'roll'
    await page.reload()
    await action(page, 'continueGame')
    await action(page, 'openCourses')
    await page.evaluate("""() => {
        CourseRound.resume();
        App.modalOpen=true;
    }""")
    assert await page.evaluate("JSON.stringify(Save.serialize().round.checkpoint)") == checkpoint
    await page.evaluate("""() => {
        App.modalOpen=false;
        Golf.strokes=11;
        Golf.hazard();
        Golf.resetAfterShot(true);
    }""")
    assert await page.locator('#gBanner h2').text_content() == 'Picked up'
    assert await page.evaluate("park.round.results[1].picked && park.round.results[1].penalties===1")
    await action(page, 'nextHole')
    await page.evaluate(SCORE, {'strokes': 2, 'picked': False})
    await action(page, 'scorecard')
    assert await page.locator('.round-score tbody tr').count() == 3
    assert await page.get_by_text('Picked up', exact=True).is_visible()
    assert await page.get_by_text('Sink every hole to set a course record').is_visible()
    last = await page.evaluate("JSON.stringify([park.round.results,park.xp,park.level,park.money])")
    await page.evaluate('UI.scorecard(); UI.scorecard();')
    assert await page.evaluate("JSON.stringify([park.round.results,park.xp,park.level,park.money])") == last

    await action(page, 'scoreAgain')
    assert await page.evaluate("Golf.idx===0&&park.round.results.length===0")
    for i in range(3):
        await page.evaluate(SCORE, {'strokes': 2, 'picked': False})
        if i < 2:
            await action(page, 'nextHole')
    await action(page, 'scorecard')
    assert await page.get_by_text('New personal best · 6 strokes', exact=True).is_visible()
    await action(page, 'scoreOk')
    assert await page.evaluate("App.mode==='park'&&!park.round")
    await open_course(page)
    await action(page, 'courseRound')
    await action(page, 'roundMenu')
    await action(page, 'roundAskAbandon')
    await action(page, 'modalOk')
    assert await page.evaluate("App.mode==='park'&&!park.round&&[...park.courses.values()][0].record.strokes===6")
    print('PASS round UI, practice and editor isolation, saved motion, penalty and pickup, record, replay and abandon')


async def check_all_courses(page):
    result = await page.evaluate("""() => {
        let courses=0,holes=0;
        const c=[...park.courses.values()][0];
        for(const theme of ZONE_IDS){
            for(let size=1;size<=9;size++){
                c.theme=theme;
                c.holes=Array.from({length:size},(_,i)=>{
                    const h=i%2?holeFromRows(TPL[i%TPL.length].r,'Custom fixture '+i,theme):genHole(theme,1000+i,3);
                    h.custom=!!(i%2);
                    return h;
                });
                courseLayoutChanged(c);
                CourseRound.start(c);
                const ids=c.holes.map(h=>h.id);
                if(park.round.holeIds.join()!==ids.join())throw Error('Round order mismatch');
                for(let i=0;i<size;i++){
                    if(Golf.idx!==i||Golf.hole!==c.holes[i])throw Error('Wrong generated or custom hole');
                    Golf.strokes=2;Golf.finish(false);
                    if(i<size-1)CourseRound.next();
                    holes++;
                }
                if(park.round.phase!=='complete'||c.record.strokes!==2*size)throw Error('Course score mismatch');
                CourseRound.leaveScorecard();
                courses++;
            }
        }
        return {courses,holes};
    }""")
    assert result == {'courses': 72, 'holes': 360}
    print(f"PASS {result['courses']} courses and {result['holes']} holes across eight themes and sizes 1–9")


async def main():
    if not PAGE.is_file():
        subprocess.run([sys.executable, 'build.py'], cwd=SOURCE, check=True)
    async with async_playwright() as runner:
        browser = await runner.chromium.launch()
        page = await browser.new_page(viewport={'width':390,'height':844})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('console', lambda message: errors.append(message.text)
                if message.type == 'error' and 'ERR_' not in message.text else None)
        await page.goto(PAGE.as_uri())
        await page.wait_for_function("typeof App!=='undefined'&&App.mode==='title'")
        await check_round_ui(page)
        await check_all_courses(page)
        assert not errors, errors
        await browser.close()


if __name__ == '__main__':
    asyncio.run(main())
