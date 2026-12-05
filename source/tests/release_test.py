#!/usr/bin/env python3
"""Run deterministic golf checks and a project-path PWA upgrade/recovery test."""
import asyncio
import functools
import http.server
import json
import re
import shutil
import subprocess
import sys
import tempfile
import threading
from pathlib import Path

from playwright.async_api import async_playwright

SOURCE = Path(__file__).resolve().parents[1]
WEB = SOURCE / 'dist' / 'web'
FIXTURE = SOURCE / 'tests' / 'fixtures' / 'v2-custom.json'
PHYSICS = r"""() => {
    const outcomes=[];
    const assert=(ok,name)=>{if(!ok)throw Error(name);outcomes.push(name);};
    const flat='g'.repeat(GW*GH);
    const tile=(x,y,k)=>flat.substring(0,y*GW+x)+k+flat.substring(y*GW+x+1);
    const b=(x,y,vx=0,vy=0)=>({x,y,vx,vy,sink:0,lip:false,pcd:0});
    const hole=(t=flat,o=[],theme='classic')=>({t,o,theme,tee:[1,1],cup:[10,10]});
    const step=(w,ball,dt=.016)=>{
        const effects=[];
        w.t+=dt;
        return {event:subStep(w,ball,dt,k=>effects.push(k)),effects};
    };
    const speed=k=>{const ball=b(4.5,4.5,4);step(makeWorld(hole(tile(4,4,k))),ball);return ball.vx;};
    assert(speed('s')<speed('g')&&speed('g')<speed('i'),'green, ice and sand friction');
    for(const [arrow,[dx,dy]] of Object.entries(SLOPE_DIR)){
        const ball=b(4.5,4.5);step(makeWorld(hole(tile(4,4,arrow))),ball);
        assert(ball.vx*dx+ball.vy*dy>0,'slope '+arrow);
    }
    const wall=b(.18,4.5,-4),wallHit=step(makeWorld(hole()),wall);
    assert(wall.vx>0&&wall.x>=BR-.00001&&wallHit.effects.includes('wall'),'rail reflects an inbound shot');
    assert(step(makeWorld(hole(tile(4,4,'h'))),b(4.5,4.5)).event==='haz','hazard detection');
    assert(step(makeWorld(hole()),b(-2,4.5)).event==='oob','out of bounds');
    assert(step(makeWorld(hole()),b(10.4,10.5,1)).event==='cup','slow cup sink');
    const fast=b(10.25,10.5,7);
    assert(step(makeWorld(hole()),fast).event===null&&fast.lip,'fast lip-out');
    const contact=(kind,offset,dt=.016)=>{
      const hit=makeWorld(hole(flat,[{k:kind,x:4,y:4,d:'x'}]));
      const ball=b(...offset);
      return {ball,...step(hit,ball,dt)};
    };
    const bumper=contact('bump',[4.05,4.5,3]);
    assert(bumper.ball.vx< -3&&bumper.effects.includes('bump'),'bumper kick');
    const post=contact('post',[4.08,4.5,3]);
    assert(post.ball.vx<0&&post.effects.includes('wall'),'post collision');
    const mill=makeWorld(hole(flat,[{k:'mill',x:4,y:4}]));
    const ball=b(4.5,4.26,0,3);
    assert(step(mill,ball).effects.includes('wall'),'windmill collision');
    const moving=makeWorld(hole(flat,[{k:'move',x:4,y:4,d:'x'}]));
    const [mx,my]=moverPos(moving.movers[0],.016);
    assert(step(moving,b(mx-.58,my,5)).effects.includes('wall'),'moving block collision');
    const boost=b(4.5,4.5);
    const bo=step(makeWorld(hole(flat,[{k:'boost',x:4,y:4,d:1}])),boost);
    assert(Math.hypot(boost.vx,boost.vy)>.1&&bo.effects.includes('boost'),'booster impulse');
    const well=b(3.5,4.5);
    step(makeWorld(hole(flat,[{k:'well',x:4,y:4}])),well);
    assert(well.vx>0,'gravity well attraction');
    const portal=b(3.49,4.5,2);
    const pair=makeWorld(hole(flat,[{k:'port',x:3,y:4,id:0},{k:'port',x:8,y:6,id:1}]));
    assert(step(pair,portal).effects.includes('portal')&&portal.x>8&&portal.y>6&&portal.pcd>0,'portal transfer and cooldown');
    const fixture=genHole('space',94540,4);
    const copy=unpackHole(packHole(fixture));
    assert(copy.t===fixture.t&&JSON.stringify(copy.o)===JSON.stringify(fixture.o),'generated tile/obstacle serialization');
    for(const value of [false,true]){
        park.settings.golfOverhead=value;
        Golf.open({mode:'practice',hole:fixture});
        const p=Golf.screenOf(3.25,5.75);
        const a=Golf.toCell({clientX:p[0],clientY:p[1]});
        assert(Math.abs(a[0]-3.25)<1e-9&&Math.abs(a[1]-5.75)<1e-9,'projection round trip '+value);
        const o=Golf.screenOf(5,4),q=Golf.screenOf(4,3);
        Golf.aim={x0:o[0],y0:o[1],x:q[0],y:q[1]};
        const direction=Golf.shotVec();
        assert(Math.abs(direction.dx-direction.dy)<1e-9,'display-to-physics aim '+value);
        Golf.close();
    }
    return outcomes;
}"""


class PagesHandler(http.server.SimpleHTTPRequestHandler):
    directory_path = None
    fail_icon = False

    def do_GET(self):
        if self.fail_icon and self.path.endswith('/icons/icon-512-maskable.png'):
            self.send_error(503)
            return
        super().do_GET()

    def log_message(self,*args):
        pass


async def press(page,action):
    await page.locator(f'[data-act="{action}"]:visible').last.click()


async def check_pwa(browser,url,served):
    context = await browser.new_context(viewport={'width':390,'height':844})
    page = await context.new_page()
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    await page.goto(url)
    await page.wait_for_function("navigator.serviceWorker.controller!==null")
    first = await page.evaluate("""async () => {
        await caches.open('unrelated-test-cache');
        return (await caches.keys()).find(key=>key.startsWith('minigolf-world-pwa:'));
    }""")
    assert first
    locally = await page.evaluate(PHYSICS)
    print(f'PASS {len(locally)} deterministic checks: '+', '.join(locally))

    fixture=json.loads(FIXTURE.read_bytes())
    await page.evaluate("(d)=>localStorage.setItem(SAVE_KEY,JSON.stringify(d))",fixture)
    await page.reload()
    await press(page,'continueGame')
    await page.evaluate("""() => {
        CourseRound.start([...park.courses.values()][0]);
        Golf.strokes=2;Golf.finish(false);CourseRound.next();
    }""")
    await context.set_offline(True)
    await page.reload()
    await press(page,'continueGame')
    await press(page,'openCourses')
    await press(page,'roundResume')
    assert await page.evaluate("Golf.idx===1&&Golf.mode==='round'&&park.round.results[0].strokes===2")

    # An incomplete candidate cannot evict the usable shell or lose the player's round.
    await context.set_offline(False)
    worker=served/'sw.js'
    original=worker.read_text()
    candidate=re.sub(r"(const CACHE = PREFIX \+ ')[a-f0-9]+",r'\g<1>test-successor',original)
    assert candidate!=original
    worker.write_text(candidate)
    PagesHandler.fail_icon=True
    state=await page.evaluate("""async () => {
        const r=await navigator.serviceWorker.getRegistration();
        const changed=new Promise(resolve=>r.addEventListener('updatefound',()=> {
            const w=r.installing;
            w.addEventListener('statechange',()=> {
                if(['redundant','activated'].includes(w.state))resolve(w.state);
            });
        },{once:true}));
        await r.update();
        return await changed;
    }""")
    assert state=='redundant',state
    assert first in await page.evaluate("caches.keys()")
    await context.set_offline(True)
    await page.reload()
    await press(page,'continueGame')
    assert await page.evaluate("park.round.index===1 && park.round.results[0].strokes===2")
    await context.set_offline(False)
    PagesHandler.fail_icon=False
    await page.evaluate("(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();})()")
    await page.wait_for_function("""async key => {
        const names=await caches.keys();
        return names.includes('unrelated-test-cache')&&!names.includes(key)&&
            names.some(k=>k.endsWith('test-successor'));
    }""",arg=first)
    assert not errors,errors
    print('PASS offline reload, failed worker update preserves the old shell, successful upgrade retains save and unrelated cache')
    await context.close()


async def check_recovery(browser,url):
    context=await browser.new_context(accept_downloads=True)
    page=await context.new_page()
    broken='{"v":2,"path":"a99999999999999","private-fixture":"preserve exactly"}'
    await page.add_init_script(f"""if(!sessionStorage.recoveryFixture){{
        sessionStorage.recoveryFixture='1';
        localStorage.setItem('minigolf-world-v2',{json.dumps(broken)});
    }}""")
    await page.goto(url)
    await press(page,'saveTools')
    assert await page.get_by_text('The saved park could not be read.',exact=False).is_visible()
    async with page.expect_download() as result:
        await press(page,'exportRejected')
    download=await result.value
    assert Path(await download.path()).read_text()==broken
    await page.locator('#saveFile').set_input_files(
        {'name':'corrupt.json','mimeType':'application/json','buffer':b'{broken'})
    await press(page,'importSave')
    assert await page.locator('#saveError').is_visible()
    assert await page.evaluate('localStorage.getItem(SAVE_KEY)')==broken
    await page.locator('#saveFile').set_input_files(FIXTURE)
    await press(page,'importSave')
    await page.wait_for_function("App.mode==='park'&&park.name==='Fixture Links'")
    assert await page.evaluate('localStorage.getItem(SAVE_RECOVERY_KEY)')==broken
    assert await page.evaluate("[...park.courses.values()][0].holes[0].best") == 1
    print('PASS corrupt-save raw export, rejected import and valid restore with exact recovery copy')
    await context.close()


async def main():
    if not WEB.is_dir():
        subprocess.run([sys.executable,'build.py'],cwd=SOURCE,check=True)
    with tempfile.TemporaryDirectory() as root:
        served=Path(root)/'Minigolf-world'
        shutil.copytree(WEB,served)
        server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(PagesHandler,directory=root))
        threading.Thread(target=server.serve_forever,daemon=True).start()
        try:
            async with async_playwright() as p:
                browser=await p.chromium.launch()
                url=f'http://127.0.0.1:{server.server_port}/Minigolf-world/'
                await check_pwa(browser,url,served)
                await check_recovery(browser,url)
                await browser.close()
        finally:
            server.shutdown()


if __name__=='__main__':
    asyncio.run(main())
