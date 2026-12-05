#!/usr/bin/env python3
"""Take a tour of Minigolf World and save iPhone-sized screenshots.

    python3 tests/screenshots.py [OUT_DIR]     (default: ../screenshots/playtest)

It walks through the opening (title, the three wizard steps, day one, the
Build sheet, a hole of golf), then loads a mature park from the original six-week soak
so every world is open, and photographs the island:
the overview, each world up close, golden hour, night, Lion Oaks' tips, the
pet sheet and a landscape view. Saves JPEGs at 2x (780 x 1688).
"""
import asyncio, json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SOURCE = os.path.dirname(HERE)
sys.path.insert(0, HERE)

PAGE = os.path.join(SOURCE, 'dist', 'standalone.html')
OUT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(os.path.dirname(SOURCE), 'screenshots', 'playtest')
UA = ('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 '
      '(KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1')

QUIET = "document.querySelectorAll('#toasts > *').forEach(e=>e.remove());"


async def shot(page, name, wait=1800, quiet=True):
    await page.wait_for_timeout(wait)
    if quiet:
        await page.evaluate(QUIET)
        await page.wait_for_timeout(120)
    path = os.path.join(OUT, name + '.jpg')
    await page.screenshot(path=path, type='jpeg', quality=86)
    print('  ', os.path.relpath(path, os.path.dirname(OUT)))


async def view(page, u, v, z, minute=None):
    js = f"Cam.fly=null;Cam.follow=null;Cam.z={z};Cam.centerTile({u},{v});"
    if minute is not None:
        js += f"park.minute={minute};"
    await page.evaluate(js)


async def main():
    from playwright.async_api import async_playwright
    if not os.path.exists(PAGE):
        subprocess.check_call([sys.executable, os.path.join(SOURCE, 'build.py')])
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        ctx = await browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                                        is_mobile=True, has_touch=True, user_agent=UA)
        page = await ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        await page.goto('file://' + PAGE)
        await page.wait_for_function("typeof App!=='undefined'&&App.mode==='title'", timeout=30000)
        print('Screenshots ->', OUT)
        await shot(page, '01-title', 3500, quiet=False)

        # ---- the new-park wizard
        await page.click('[data-act="newPark"]')
        await page.wait_for_selector('#wzPlayer')
        await shot(page, '02-wizard-you', 900, quiet=False)
        await page.click('[data-act="wizNext"]')
        await page.wait_for_selector('[data-act="pickBreed"]')
        await shot(page, '03-wizard-dogs', 900, quiet=False)
        await page.click('[data-act="pickKind"][data-v="cat"]')
        await page.click('[data-act="pickBreed"][data-id="calico"]')
        await shot(page, '04-wizard-cats', 900, quiet=False)
        await page.click('[data-act="pickKind"][data-v="dog"]')
        await page.click('[data-act="wizNext"]')
        await page.wait_for_selector('#wzPark')
        await shot(page, '05-wizard-park', 900, quiet=False)
        await page.click('[data-act="wizNext"]')
        await page.wait_for_function("App.mode==='park'")
        await shot(page, '06-day-one', 2600, quiet=False)

        # ---- build the first course, then putt
        await page.click('#tb_openBuild')
        await page.wait_for_selector('[data-act="pickItem"][data-type="course"]')
        await shot(page, '07-build-sheet', 900)
        await page.click('[data-act="pickItem"][data-type="course"]')
        await page.wait_for_selector('[data-act="stripPlace"]')
        await page.wait_for_timeout(500)
        await page.click('[data-act="stripPlace"]')
        await shot(page, '08-first-course', 2200, quiet=False)
        await page.evaluate("CourseRound.start([...park.courses.values()][0])")
        await shot(page, '09-golf', 2600)
        await page.evaluate("Golf.strokes=2;Golf.finish(false)")
        await shot(page, '25-first-hole-result', 550)
        await page.evaluate("CourseRound.next();Golf.strokes=3;Golf.finish(false);CourseRound.next();Golf.strokes=3;Golf.finish(false);UI.scorecard()")
        await shot(page, '26-scorecard', 550)
        await page.evaluate("CourseRound.leaveScorecard()")

        # ---- switch to a bustling park captured from the original 45-day soak
        fixture = os.path.join(HERE, 'fixtures', 'v2-late.json')
        with open(fixture, encoding='utf-8') as stream:
            late = json.load(stream)
        await page.evaluate("d=>{Save.restore(d);App.enterPark(false);Tutor.finish();park.weather='sunny';}", late)

        await page.evaluate("Cam.fly=null;Cam.z=Math.max(Cam.zMin(),.11);Cam.centerTile(MAP/2,MAP/2);park.minute=840;")
        await shot(page, '10-island-overview', 3500)
        worlds = await page.evaluate("ZONE_IDS.map(z=>[z,THEMES[z].name,zoneCenter(z)])")
        for i, (z, name, c) in enumerate(worlds):
            await view(page, c['x'], c['y'], .78, 800 + i * 25)
            slug = name.lower().replace(' ', '-')
            await shot(page, f'{11 + i:02d}-{slug}', 3000)
        for i, (z, name, _) in enumerate(worlds):
            await page.evaluate('z=>Golf.open({mode:"practice",hole:genHole(z,1400,3)})',z)
            await shot(page, f'{27+i:02d}-golf-{name.lower().replace(" ","-")}', 2450)
            await page.evaluate('Golf.close()')
        await page.evaluate("Owner.toggle();Owner.focus();park.minute=800;App.paused=true;")
        await shot(page, '35-owner-at-the-gate', 900)
        await page.evaluate("Owner.approach({pet:true})")
        await page.wait_for_function("UI.sheet?.kind==='pet'",timeout=18000)
        await shot(page, '36-owner-pet-interaction', 700)
        await page.evaluate("UI.closeSheet();Owner.toggle();App.paused=false")
        await view(page, 52, 60, .9, 1150)
        await shot(page, '19-golden-hour', 3200)
        await view(page, 52, 60, .9, 1235)
        await shot(page, '20-night', 3200)
        await page.evaluate("park.minute=840;UI.openSheet('guide')")
        await shot(page, '21-lion-oaks-tips', 1500)
        await page.evaluate("UI.closeSheet();UI.openSheet('pet')")
        await shot(page, '22-pet', 1500)
        await page.evaluate("UI.closeSheet();UI.openSheet('quests')")
        await shot(page, '23-quests', 1500)
        await page.evaluate("UI.closeSheet()")

        # ---- landscape
        await page.set_viewport_size({'width': 844, 'height': 390})
        await page.wait_for_timeout(600)
        await view(page, 50, 52, .7, 900)
        await shot(page, '24-landscape', 1600)
        await page.set_viewport_size({'width':1200,'height':800})
        await view(page, 50, 56, .84, 790)
        await shot(page, '37-desktop', 1600)
        await browser.close()
    if errors:
        print('page errors:', *errors[:5], sep='\n  ')
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(asyncio.run(main()))
