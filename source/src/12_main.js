/* ============================== LION OAKS'S STARTER TIPS ============================== */
const Tutor={i:-1,spot:null,
 steps:[
  {text:()=>`Hey there, I'm ${GUIDE.name}! Welcome to your island. Let's open with a mini golf course. Tap Build to start.`,target:'#tb_openBuild',until:(e,a)=>e==='open'&&a==='build'},
  {text:()=>'Pick the mini golf course.',target:'[data-act="pickItem"][data-type="course"]',until:(e,a)=>e==='tool'&&a==='course'},
  {text:()=>'See the glowing lots? Every world has nine of them. I saved you a sunny one right by the entrance. Tap the price button to build it.',spot:{x:TUTOR_LOT.cx,y:TUTOR_LOT.cy,w:4,h:4},fly:[TUTOR_LOT.cx+2,TUTOR_LOT.cy+3.4],target:'[data-act="stripPlace"]',until:(e,a)=>e==='placed'&&a==='course'},
  {text:()=>'The ferry is bringing guests! Tap your new course, then Play course to putt every hole in order.',target:'[data-act="courseRound"]',until:e=>e==='golf'},
  {text:()=>'Guests get hungry and need restrooms. Build a snack shack and restrooms in the back corner of a lot, right beside a path.',target:'#tb_openBuild',until:(e,a)=>e==='placed'&&(a==='snack'||a==='restroom')},
  {text:()=>`That's the basics! Follow the quest card up top to grow the park. Find me on the plaza for tips, and give ${park.pet.name} a pat now and then.`,done:true},
 ],
 start(){if(!park||park.tutorial.done){this.hide();return;}this.i=park.tutorial.step||0;this.show();},
 show(){const s=this.steps[this.i];if(!s){this.finish();return;}const el=$('#tutor');
  el.innerHTML=`<img alt="" src="${lionURL()}"><div class="tt"><b>${GUIDE.name}</b><p>${esc(s.text())}</p>${s.done?`<div class="tb"><button class="btn green sm" data-act="tutorSkip">Got it</button></div>`:''}</div>${s.done?'':`<button class="tx" data-act="tutorSkip" aria-label="Skip the starter tips">${ICON.close}</button>`}`;
  el.hidden=false;this.spot=s.spot||null;if(s.fly)Cam.flyTo(s.fly[0],s.fly[1],Math.max(Cam.z,.8));this.mark();this.place();},
 hide(){$('#tutor').hidden=true;this.spot=null;$$('.pulse').forEach(e=>e.classList.remove('pulse'));},
 event(e,a){if(!park||park.tutorial.done||this.i<0)return;const s=this.steps[this.i];if(s&&s.until&&s.until(e,a)){Snd.play('chime');this.next();}},
 next(){this.i++;park.tutorial.step=this.i;this.show();},
 skip(){this.finish();Snd.play('click');},
 finish(){if(park)park.tutorial.done=true;this.i=-1;this.hide();},
 mark(){$$('.pulse').forEach(e=>e.classList.remove('pulse'));const s=this.i>=0&&this.steps[this.i];if(!s||!s.target)return;$$(s.target).forEach(e=>e.classList.add('pulse'));},
 place(){const el=$('#tutor');if(el.hidden)return;const top=UI.sheetOpen;el.classList.toggle('top',top);
  if(!top){const strip=$('#strip'),tb=$('#toolbar');const r=(!strip.hidden?strip:tb).getBoundingClientRect();el.style.bottom=(window.innerHeight-r.top+10)+'px';el.style.top='';}
  else{const r=$('#hud').getBoundingClientRect();el.style.top=(r.bottom+8)+'px';el.style.bottom='';}this.mark();},
 onQuest(){},
};

/* ============================== APP ============================== */
const App={mode:'title',speed:1,speedIdx:1,paused:false,modalOpen:false,last:0,tick:0,slow:0,demo:false,demoDir:1,demoLeg:0,demoT:0,
 boot(hot){
  for(const k in ASSETS){const im=new Image();im.decoding='async';im.src=ASSETS[k];IMG[k]=im;}
  for(const theme of ZONE_IDS){
   const art=resortAsset(theme);
   if(art)art.onload=()=>{Spr.clear('resort:'+theme);Golf.stat=null;};
   const detail=resortDetail(theme),[kind]=RESORT_PROPS[theme];
   if(detail)detail.onload=()=>{Spr.clear('o:'+kind+':');Spr.clear('sh:'+kind+':');_thumbs.clear();Golf.stat=null;};
   const ground=resortGround(theme);
   if(ground)ground.onload=()=>{if(Golf.hole?.theme===theme)Golf.stat=null;};
  }
  IMG.logo_classic.onload=()=>Spr.clear('o:gate');
  Render.init();Input.init();UI.init();Golf.init();Owner.init();
  const setLogo=f=>{const u=titleLogoURL(f);$('#tLogo').src=u;$('#tSheen').style.setProperty('--logo',`url(${u})`);};setLogo();
  $('#tWorlds').innerHTML=UNLOCK_ORDER.map(z=>`<img alt="${esc(THEMES[z].name)}" src="${imgUrl('logo_'+z)}">`).join('');
  const onResize=()=>{Render.resize();if(Golf.on)Golf.resize();Tutor.place();};window.addEventListener('resize',onResize);if(window.visualViewport)window.visualViewport.addEventListener('resize',onResize);
  window.addEventListener('orientationchange',()=>setTimeout(onResize,250));
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&park&&!this.demo&&this.mode!=='title')Save.now(false);});
  window.addEventListener('pagehide',()=>{if(park&&!this.demo&&this.mode!=='title')Save.auto(true);});
  for(const ev of['pointerup','touchend','keydown'])window.addEventListener(ev,()=>Snd.unlock(),{passive:true});
  if(document.fonts){const ref=()=>{Spr.clear();_thumbs.clear();UI.questHTML='';setLogo(true);};document.fonts.load('16px "Lilita One"').then(ref).catch(()=>{});document.fonts.ready.then(ref).catch(()=>{});}
  Save.localData=Save.readLocal();this.titleState();Save.initCloud();
  let entered=false;
  try{if(hot&&hot.save){Save.restore(hot.save);this.enterPark(false);entered=true;if(hot.cam){Cam.x=hot.cam.x;Cam.y=hot.cam.y;Cam.z=hot.cam.z;Cam.clamp();}}}catch(e){console.error(e);}
  if(!entered){this.makeDemo();this.setMode('title');}
  requestAnimationFrame(t=>{this.last=t;this.loop(t);});
 },
 loop(t){const elapsed=Math.max(0,(t-this.last)/1000),dt=Math.min(.05,elapsed);this.last=t;
  try{
   if(this.mode==='park'&&park){
    if(!document.hidden&&elapsed<.3){
     this.slow=elapsed>1/28?this.slow+elapsed:Math.max(0,this.slow-elapsed*2);
     if(this.slow>.78&&Render.dpr>1){
      Render.dprCap=Math.max(1,Math.min(Render.dprCap,Render.dpr)-.25);
      Render.resize();this.slow=0;
     }
    }
   if(!this.paused&&!this.modalOpen){Sim.update(dt);park.playMs+=dt*1000;}Owner.update(dt);Cam.update(dt);Render.frame(dt);Terrain.pump(2);UI.refresh();UI.tickMoney(dt);this.tick+=dt;if(this.tick>20){this.tick=0;Save.auto();}}
   else if(this.mode==='title'&&park&&this.demo){this.demoStep(dt);Cam.update(dt);Render.frame(dt);Terrain.pump(3);}
   else if(this.mode==='golf'&&!this.modalOpen)Golf.frame(dt);
  }catch(e){console.error(e);}
  requestAnimationFrame(n=>this.loop(n));},
 /* ---- the live island behind the title ---- */
 DEMO_ROUTE:[[56,57,.72],[50,36,.6],[30,52,.56],[31,31,.52],[50,14,.56],[14,33,.56],[33,13,.56],[13,52,.56]],
 makeDemo(){const keep=_rng;_rng=mulberry32(4711);const r=mulberry32(20260);
  newPark({name:'Minigolf World',player:'Guest',pet:{kind:'dog',breed:'golden',name:'Buddy'}});park.money=1e8;park.tutorial.done=true;
  for(const z of UNLOCK_ORDER){park.unlocked.add(z);layZonePaths(z);}
  const tryObj=(t,x,y)=>{if(canPlaceRaw(t,x,y)||canPlace(t,x,y).ok){placeObject(t,x,y,{free:true});return true;}return false;};
  for(const z of ZONE_IDS)for(const l of zoneLots(z)){
   if(r()<.66&&lotFree(l)){const c=createCourse(l.cx,l.cy,z);c.fee=8;if(r()<.4)c.holes.push(genHole(z,(r()*1e9)>>>0,3));recalcCourse(c);}
   const q=r();if(q<.22)tryObj('snack',l.x,l.y);else if(q<.34)tryObj('gift',l.x,l.y);else if(q<.44)tryObj('restroom',l.x,l.y);
   const d=DECOR_BY_THEME[z].filter(t=>ITEMS[t].w===1);for(let k=0;k<3;k++){const t=d[Math.floor(r()*d.length)];const mx=l.x+(r()<.5?0:1),my=l.y+2+Math.floor(r()*4);tryObj(t,r()<.5?mx:l.x+2+Math.floor(r()*4),r()<.5?my:l.y+(r()<.5?0:1));}
   if(r()<.5)tryObj(r()<.5?'drinks':'icecream',l.x,l.y+3);if(r()<.6)tryObj('lamp',l.x+2,l.y);if(r()<.5)tryObj('bench',l.x+4,l.y);}
  for(const[t,z]of[['ship','pirate'],['volcano','volcano'],['ufo','space'],['tower','west'],['igloo','arctic'],['castle','fantasy'],['trex','dino']]){for(const l of zoneLots(z)){if(lotFree(l)){clearNatural(l.cx,l.cy,4,4);if(canPlace(t,l.cx,l.cy).ok){placeObject(t,l.cx,l.cy,{});break;}}}}
  for(const role of['janitor','janitor','mechanic','mechanic','entertainer','entertainer'])hireStaffQuiet(role);
  park.minute=990;park.hourMark=16;Nav.rebuild();Render.prepare();this.demo=true;Save.warmStart(220);
  for(let i=0;i<40;i++)Sim.step(.1);
  _rng=keep;this.demoLeg=0;this.demoT=0;const w=this.DEMO_ROUTE[0];Cam.z=w[2];Cam.centerTile(w[0],w[1]);},
 demoStep(dt){const p=park;p.minute+=dt*MIN_PER_SEC*.25*this.demoDir;if(p.minute>1175)this.demoDir=-1;if(p.minute<960)this.demoDir=1;
  const m=p.minute;Sim.step(Math.min(dt,.05));p.minute=m;p.hourMark=Math.floor(m/60);
  this.demoT+=dt;if(motionEnabled()&&!Cam.fly&&this.demoT>4){this.demoT=0;this.demoLeg=(this.demoLeg+1)%this.DEMO_ROUTE.length;const w=this.DEMO_ROUTE[this.demoLeg];Cam.flyTo(w[0],w[1],w[2]*Math.max(.8,Math.min(1.2,Cam.W/430)),11);}},
 hasPark(){return!!park&&!this.demo;},
 setMode(m){this.mode=m;$('#title').hidden=m!=='title';UI.show(m==='park');
  if(m==='park'){Render.resize();UI.refresh(true);UI.questCard();UI.toolStrip();Tutor.place();}else{$('#strip').hidden=true;$('#tutor').hidden=true;Owner.keys.clear();Owner.cancelWalk();}
  if(m==='park'&&park&&!park.tutorial.done&&Tutor.i>=0)$('#tutor').hidden=false;
  if(m==='title')this.titleState();},
 titleState(){const d=Save.localData||Save.cloudData?Save.best():null;const b=$('#tContinue');if(!b)return;
  if(d){b.hidden=false;$('#tCont').textContent=`${d.name}, day ${d.day}, ${fmt$(d.money)}`;}else b.hidden=true;},
 enterPark(fresh){this.demo=false;Snd.setOn(park.settings.sound!==false);Snd.setMusic(park.settings.music!==false);Spr.clear('c:');Spr.clear('cs:');Spr.clear('pet:');
  document.documentElement.classList.toggle('reduced-motion',park.settings.motion===false);
  if(fresh){Cam.z=.84;Cam.centerTile(TUTOR_LOT.cx+2.5,TUTOR_LOT.cy+5);}else{Cam.z=.72;Cam.centerTile(57,58);}Cam.fly=null;Cam.follow=null;
  this.paused=false;this.speedIdx=1;this.speed=1;Owner.reset();this.setMode('park');if(Owner.walking())Owner.focus();Quests.check();Tutor.start();},
 startNew(o){this.demo=false;newPark(o);Render.prepare();this.enterPark(true);Save.now(false);Snd.play('fanfare');setTimeout(()=>UI.toast(`Welcome to ${park.name}, ${park.player}! ${park.pet.name} already loves it here.`,'lion'),900);},
 continueGame(){const d=Save.best();if(!d)return;try{this.demo=false;Save.restore(d);}catch(e){console.error(e);UI.toast('That save could not be opened. Start a new park instead.','warn');this.makeDemo();return;}this.enterPark(false);Snd.play('pop');UI.toast(`Welcome back to ${park.name}!`,'lion');},
 toTitle(){if(park&&!this.demo)Save.now(false);Owner.reset();Input.setTool(null);UI.closeSheet();this.makeDemo();this.setMode('title');},
};

/* ============================== BOOT ============================== */
(function(){
 const hot=window.claude&&window.claude.hot;
 try{if(hot&&typeof hot.snapshot==='function')hot.snapshot(()=>park&&!App.demo&&App.mode!=='title'?{save:Save.serialize(),cam:{x:Cam.x,y:Cam.y,z:Cam.z}}:{});}catch(e){}
 const start=data=>{try{App.boot(data||{});}catch(e){console.error(e);}};
 if(hot&&typeof hot.ready==='function'){try{hot.ready(start);}catch(e){start(hot.data||{});}}else start(hot&&hot.data||{});
})();
