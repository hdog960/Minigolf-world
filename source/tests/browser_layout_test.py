#!/usr/bin/env python3
"""Check main controls at compact, portrait, landscape and desktop sizes."""
import argparse
import asyncio
import subprocess
import sys
from pathlib import Path

from playwright.async_api import async_playwright

SOURCE = Path(__file__).resolve().parents[1]
PAGE = SOURCE / 'dist' / 'standalone.html'


async def check(page, selectors):
    misses = await page.evaluate("""selectors=>selectors.flatMap(selector=>{
        const el=document.querySelector(selector),r=el?.getBoundingClientRect();
        if(!r||r.width===0||r.height===0||r.left<-.5||r.top<-.5||
         r.right>innerWidth+.5||r.bottom>innerHeight+.5)return [selector+' outside the viewport'];
        const at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        return el.contains(at)?[]:[selector+' is covered by '+at?.tagName+'.'+at?.className];
    })""",selectors)
    assert not misses, misses


async def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--browser',choices=('chromium','webkit'),default='chromium')
    parser.add_argument('--executable',type=Path)
    parser.add_argument('--url',default=None)
    args=parser.parse_args()
    if not args.url and not PAGE.is_file():
        subprocess.run([sys.executable,'build.py'],cwd=SOURCE,check=True)
    async with async_playwright() as p:
        engine=getattr(p,args.browser)
        browser=await engine.launch(**({'executable_path':str(args.executable)} if args.executable else {}))
        for width,height in [(320,568),(390,844),(667,375),(844,390),(1200,800)]:
            context=await browser.new_context(viewport={'width':width,'height':height},
                                                is_mobile=width<1000,has_touch=width<1000)
            page=await context.new_page()
            errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            await page.goto(args.url or PAGE.as_uri())
            await page.wait_for_function("typeof App!=='undefined'&&App.mode==='title'")
            await page.locator('[data-act=newPark]').wait_for()
            await page.wait_for_function("document.querySelector('.t-main').getAnimations().every(a=>a.playState==='finished')")
            await check(page,['[data-act=newPark]','[data-act=titlePractice]','[data-act=saveTools]'])
            await page.evaluate("""() => {
                App.startNew({name:'Layout Links',player:'Tester',diff:1,pet:{name:'Scout'}});
                App.paused=true;Tutor.finish();
                document.querySelector('#toasts').replaceChildren();
                createCourse(TUTOR_LOT.cx,TUTOR_LOT.cy,'classic');
            }""")
            await check(page,['#ownerMode','#tb_openBuild','#tb_openCourses','#tb_openPark'])
            await page.locator('#ownerMode').click()
            await check(page,['#ownerMode','#ownerTools [data-act=ownerOverview]','#ownerTools [data-act=focusOwner]'])
            await page.evaluate("CourseRound.start([...park.courses.values()][0])")
            await check(page,['#gTop [data-act=roundMenu]','#gBot [data-act=toggleGuide]','#gBot [data-act=toggleGolfView]'])
            await page.locator('#gBot [data-act=toggleGolfView]').click()
            assert await page.evaluate("Golf.ys===1")
            await page.wait_for_function("""ZONE_IDS.every(theme=>[resortAsset(theme),
                resortDetail(theme),resortGround(theme)].every(asset=>asset?.naturalWidth))""")
            await page.evaluate("""() => {
                const short=innerWidth>innerHeight&&innerHeight<=540;
                for(const overhead of [false,true]){
                    park.settings.golfOverhead=overhead;
                    for(const theme of ZONE_IDS){
                        // A full custom green is each viewport's hardest framing case.
                        const hole=finishHole({name:'Full green',t:'g'.repeat(GW*GH),
                            theme,tee:[0,11],cup:[11,0],o:[{k:'bump',x:3,y:4},{k:'mill',x:7,y:8}]});
                        Golf.open({mode:'practice',hole});
                        const top=document.querySelector('#gTop').getBoundingClientRect();
                        const bottom=document.querySelector('#gBot').getBoundingClientRect();
                        const frame=Golf.courseFrame;
                        const fits=short?frame.left>=top.right&&frame.right<=bottom.left:
                            frame.top>=top.bottom&&frame.bottom<=bottom.top;
                        if(!fits)throw Error('Course overlaps controls: '+theme+' '+overhead);
                        for(const [x,y] of [hole.tee,hole.cup]){
                            const [sx,sy]=Golf.screenOf(x+.5,y+.5);
                            const [u,v]=Golf.cellAt(sx,sy);
                            if(Math.abs(u-x-.5)>1e-8||Math.abs(v-y-.5)>1e-8)
                                throw Error('Wrong projected tile: '+theme+' '+overhead);
                        }
                        Golf.draw();
                    }
                }
                Golf.close();
            }""")
            assert not errors, errors
            print(f'PASS {args.browser} {browser.version} {width} × {height}',flush=True)
            await context.close()
        await browser.close()


if __name__=='__main__':
    asyncio.run(main())
