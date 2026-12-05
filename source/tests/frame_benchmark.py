#!/usr/bin/env python3
"""Compare headless frame timing on the same imported park and crowd."""
import asyncio
import json
import subprocess
import sys
from pathlib import Path

from playwright.async_api import async_playwright

SOURCE = Path(__file__).resolve().parents[1]
FIXTURE = SOURCE / 'tests' / 'fixtures' / 'v2-late.json'
SETUP = """data => {
    App.demo=false;Save.restore(data);App.enterPark(false);App.paused=true;
    _rng=mulberry32(95316);
    while(park.guests.length<650)spawnGuest();
    while(park.staff.length<60)hireStaffQuiet('janitor');
    const spots=[];
    for(let y=41;y<65;y++)for(let x=41;x<65;x++)if(park.path[idx(x,y)])spots.push([x,y]);
    for(const [i,g] of [...park.guests,...park.staff].entries()){
        const [x,y]=spots[i%spots.length];
        g.ix=g.nx=x;g.iy=g.ny=y;g.x=x+.5;g.y=y+.5;g.state='idle';g.timer=5;
    }
    park.minute=830;Cam.fly=null;Cam.follow=null;Cam.z=.8;Cam.centerTile(54,55);
    return {guests:park.guests.length,staff:park.staff.length,courses:park.courses.size,holes:[...park.courses.values()].reduce((n,c)=>n+c.holes.length,0)};
}"""
SAMPLE = """async zoom => {
    Cam.z=zoom;Cam.centerTile(zoom>.4?54:MAP/2,zoom>.4?55:MAP/2);
    const frames=[],start=performance.now();let prev=0;
    await new Promise(resolve=>{
        const tick=time=>{
            if(prev&&time-start>1000)frames.push(time-prev);
            prev=time;
            if(frames.length>=65)resolve();else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    });
    const sorted=frames.sort((a,b)=>a-b),point=p=>+sorted[Math.floor((sorted.length-1)*p)].toFixed(1);
    return {samples:frames.length,p50_ms:point(.5),p95_ms:point(.95),render_dpr:Render.dpr};
}"""


async def main():
    paths = [Path(path).resolve() for path in sys.argv[1:]]
    if not paths:
        subprocess.run([sys.executable,'build.py'],cwd=SOURCE,check=True)
        paths=[SOURCE/'dist'/'standalone.html']
    async with async_playwright() as p:
        browser=await p.chromium.launch()
        for path in paths:
            context=await browser.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
            page=await context.new_page()
            await page.goto(path.as_uri())
            await page.wait_for_function("typeof App!=='undefined'&&App.mode==='title'")
            scenario=await page.evaluate(SETUP,json.loads(FIXTURE.read_bytes()))
            assert scenario['guests']==650 and scenario['staff']==60,scenario
            near=await page.evaluate(SAMPLE,1.25)
            overview=await page.evaluate(SAMPLE,.22)
            print(json.dumps({'build':str(path),'chromium':browser.version,'scenario':scenario,
                              'near':near,'overview':overview}),flush=True)
            await context.close()
        await browser.close()


if __name__=='__main__':
    asyncio.run(main())
