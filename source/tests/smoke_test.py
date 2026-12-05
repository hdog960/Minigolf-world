#!/usr/bin/env python3
"""End-to-end smoke test for Minigolf World, run in a phone-sized headless browser.

    python3 tests/smoke_test.py [path/to/page.html]     (default: dist/standalone.html)

It plays the opening the way a person would: title screen, the three-step
new-park wizard (icon, a cat this time, park name), the Build sheet, placing
the first course on the tutorial lot, then a putt on that course's first hole.
After that it fast-forwards a full day of guests, checks the money and the
guest counts moved, and round-trips the save file. Any page error fails it.

Needs: pip install playwright && python3 -m playwright install chromium
"""
import asyncio, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SOURCE = os.path.dirname(HERE)
PAGE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(SOURCE, 'dist', 'standalone.html')
IPHONE_UA = ('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 '
             '(KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1')

results = []


def check(name, ok, detail=''):
    results.append((name, bool(ok)))
    print(('  PASS  ' if ok else '  FAIL  ') + name + (f'  ({detail})' if detail else ''))


async def main():
    from playwright.async_api import async_playwright
    if not os.path.exists(PAGE):
        subprocess.check_call([sys.executable, os.path.join(SOURCE, 'build.py')])
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        ctx = await browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                                        is_mobile=True, has_touch=True, user_agent=IPHONE_UA)
        page = await ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        # font requests fail when offline; that is fine, the game falls back to system fonts
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'ERR_' not in m.text
                and 'fonts.g' not in m.text else None)
        ev = page.evaluate

        print('Minigolf World smoke test:', PAGE)
        await page.goto('file://' + PAGE)
        await page.wait_for_function("typeof App!=='undefined'&&App.mode==='title'", timeout=30000)
        await page.wait_for_timeout(1200)
        check('boots to the title screen with the live demo island', await ev('App.mode==="title"&&App.demo&&park.courses.size>20'))

        # ---- wizard
        await page.click('[data-act="newPark"]')
        await page.wait_for_selector('#wzPlayer')
        await page.fill('#wzPlayer', 'Tester')
        await page.click('[data-act="pickIcon"][data-id="ball"]')
        await page.click('[data-act="wizNext"]')
        await page.wait_for_selector('[data-act="pickKind"][data-v="cat"]')
        await page.click('[data-act="pickKind"][data-v="cat"]')
        await page.click('[data-act="pickBreed"][data-id="siamese"]')
        await page.click('[data-act="pickCollar"]:nth-of-type(3)')
        await page.fill('#wzPet', 'Mochi')
        await page.click('[data-act="wizNext"]')
        await page.wait_for_selector('#wzPark')
        await page.fill('#wzPark', 'Test Links')
        await page.click('[data-act="pickDiff"][data-v="0"]')
        await page.click('[data-act="wizNext"]')
        await page.wait_for_function("App.mode==='park'", timeout=10000)
        info = await ev("({name:park.name,player:park.player,avatar:park.avatar,pet:park.pet.kind+':'+park.pet.breed+':'+park.pet.name,money:park.money,guide:GUIDE.name})")
        check('wizard opens the park with the chosen name, icon and cat',
              info['name'] == 'Test Links' and info['player'] == 'Tester' and info['avatar'] == 'ball'
              and info['pet'] == 'cat:siamese:Mochi' and info['money'] == 60000, str(info))
        check('the guide is Lion Oaks', info['guide'] == 'Lion Oaks')
        await page.wait_for_timeout(600)
        check('starter tips are showing', await ev("!document.querySelector('#tutor').hidden"))

        # ---- build the first course through the real UI
        await page.click('#tb_openBuild')
        await page.wait_for_selector('[data-act="pickItem"][data-type="course"]')
        await page.click('[data-act="pickItem"][data-type="course"]')
        await page.wait_for_selector('[data-act="stripPlace"]')
        await page.wait_for_timeout(400)
        await page.click('[data-act="stripPlace"]')
        await page.wait_for_timeout(500)
        built = await ev("({n:park.courses.size,money:park.money,lots:ZONE_IDS.map(z=>zoneLots(z).length)})")
        check('placing a course on the tutorial lot works', built['n'] == 1 and built['money'] < 60000, str(built))
        check('every world has nine lots', all(n == 9 for n in built['lots']), str(built['lots']))

        # ---- putt on the course's first hole by dragging back on the green
        await ev("Golf.open({course:[...park.courses.values()][0],idx:0})")
        await page.wait_for_timeout(2600)       # let the hole intro card fade
        box = await page.locator('#gcv').bounding_box()
        tee = await ev("(()=>{const b=Golf.ball;return[(b.x*Golf.cs+Golf.ox),(b.y*Golf.cs+Golf.oy)];})()")
        cup = await ev("[Golf.hole.cup[0]+.5,Golf.hole.cup[1]+.5,Golf.ball.x,Golf.ball.y]")
        dx, dy = cup[0] - cup[2], cup[1] - cup[3]
        n = max(1e-6, (dx * dx + dy * dy) ** .5)
        sx, sy = box['x'] + tee[0], box['y'] + tee[1]
        await page.mouse.move(sx, sy)
        await page.mouse.down()
        for k in range(1, 9):                   # pull back away from the cup
            await page.mouse.move(sx - dx / n * 14 * k, sy - dy / n * 14 * k)
        await page.mouse.up()
        await page.wait_for_timeout(5000)
        g = await ev("({strokes:Golf.strokes,state:Golf.state,mode:App.mode})")
        check('a drag-and-release putt is taken', g['strokes'] >= 1 and g['mode'] == 'golf', str(g))
        await ev("Golf.close()")
        await page.wait_for_timeout(400)
        check('closing the hole returns to the park', await ev("App.mode==='park'"))

        # ---- fast-forward one full day
        before = await ev("({day:park.day,guests:park.stats.totalGuests})")
        await ev("(()=>{UI.closeModal&&UI.closeModal();for(let i=0;i<3200;i++)Sim.step(.1);})()")
        after = await ev("({day:park.day,guests:park.stats.totalGuests,rating:ratingVal()})")
        check('a simulated day brings guests and rolls the calendar',
              after['day'] > before['day'] and after['guests'] > before['guests'], f'{before} -> {after}')

        # ---- save round trip
        same = await ev("""(()=>{const a=Save.serialize();Save.restore(a);const b=Save.serialize();
            const pick=d=>JSON.stringify([d.name,d.player,d.avatar,d.pet.kind,d.pet.breed,d.pet.name,d.money,d.day,d.path,d.objects,d.courses,d.unlocked,d.quest]);
            return pick(a)===pick(b);})()""")
        check('save file round-trips exactly', same)
        size = await ev("JSON.stringify(Save.serialize()).length")
        check('save stays well under the 240 KB cloud limit', size < 240000, f'{size:,} chars')

        check('no page errors', not errors, '; '.join(errors[:3]))
        await browser.close()

    failed = [n for n, ok in results if not ok]
    print(f'\n{len(results) - len(failed)}/{len(results)} checks passed')
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(asyncio.run(main()))
