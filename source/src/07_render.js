/* ============================== SPRITE CACHE ============================== */
// Sprites are pre-rendered at a few scale buckets so the iPhone GPU only blits.
const Spr={map:new Map(),cur:2,prev:2,budget:0,SCALES:[.5,.75,1,1.5,2,3,4],
 bucket(s){for(const b of this.SCALES)if(b>=s*.92)return b;return this.SCALES[this.SCALES.length-1];},
 setScale(s){const b=this.bucket(s);if(b===this.cur)return;this.prev=this.cur;this.cur=b;
  for(const k of[...this.map.keys()]){const sc=+k.slice(k.lastIndexOf('@')+1);if(sc!==this.cur&&sc!==this.prev&&sc!==Math.min(this.cur,3)&&sc!==Math.min(this.prev,3))this.map.delete(k);}},
 get(key,w,h,ax,ay,draw,cap=4){const sc=Math.min(this.cur,cap),k=key+'@'+sc;let e=this.map.get(k);if(e)return e;
  if(this.budget<=0){const pe=this.map.get(key+'@'+Math.min(this.prev,cap));if(pe)return pe;}
  this.budget--;const cv=makeCanvas(w*sc,h*sc),c=cv.getContext('2d');c.scale(sc,sc);c.translate(ax,ay);
  try{draw(c);}catch(err){console.error('sprite '+key,err);}
  e={cv,ax,ay,w,h,sc};this.map.set(k,e);return e;},
 clear(prefix){for(const k of[...this.map.keys()])if(!prefix||k.startsWith(prefix))this.map.delete(k);},
};
const SWAY=new Set(['tree','pine','palm','spine','cycad','fern','topiary','shroom','pflag','banner','bush']);
const USES_V=new Set(['tree','pine','palm','fern','spine','flowers','hedge','lavarock','bush']);
const THEMED=new Set(['bench','bin','lamp','snack','drinks','icecream','restroom','gift']);
function objSprite(o,locked){const it=ITEMS[o.type];const key=`o:${o.type}:${THEMED.has(o.type)?o.theme:''}:${USES_V.has(o.type)?o.v%4:0}${locked?':L':''}`;
 const padX=34,top=it.hgt+40,bot=12,w=(o.w+o.h)*HW+padX*2,h=(o.w+o.h)*HH+top+bot;
 return Spr.get(key,w,h,o.h*HW+padX,top,c=>{ART[o.type](c,{w:o.w,h:o.h,v:o.v,t:THEMES[o.theme]||THEMES.classic});if(locked){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(18,34,70,.5)';c.fillRect(-1e3,-1e3,2e3,2e3);c.globalCompositeOperation='source-over';}});}
// soft cast-shadow silhouettes, same frame as the object sprite
const NO_SHADOW=new Set(['flowers','hedge','fumarole','nest','sled','hay','chest','bones','lavarock','bush','fern']);
function shadowSprite(o){const it=ITEMS[o.type];const key=`sh:${o.type}:${USES_V.has(o.type)?o.v%4:0}`;
 const padX=34,top=it.hgt+40,bot=12,w=(o.w+o.h)*HW+padX*2,h=(o.w+o.h)*HH+top+bot;
 return Spr.get(key,w,h,o.h*HW+padX,top,c=>{ART[o.type](c,{w:o.w,h:o.h,v:o.v,t:THEMES[o.theme]||THEMES.classic});c.globalCompositeOperation='source-in';c.fillStyle='#000';c.fillRect(-1e3,-1e3,2e3,2e3);c.globalCompositeOperation='source-over';},2);}
const CW=26,CH=54,CAX=13,CAY=48,NFR=9;
function peopleAtlas(key,L){return Spr.get('ppl:'+key,CW*NFR*2,CH,0,0,c=>{for(let d=0;d<2;d++)for(let f=0;f<NFR;f++){c.save();c.translate((d*NFR+f)*CW+CAX,CAY);drawPerson(c,L,f,d);c.restore();}},3);}
function blitPerson(ctx,key,L,wx,wy,frame,dir,flip){const e=peopleAtlas(key,L),sc=e.sc,cell=dir*NFR+frame;
 if(flip){const T=Render.T;ctx.setTransform(-T[0],0,0,T[0],T[0]*wx+T[1],T[0]*wy+T[2]);ctx.drawImage(e.cv,cell*CW*sc,0,CW*sc,CH*sc,-CAX,-CAY,CW,CH);ctx.setTransform(T[0],0,0,T[0],T[1],T[2]);}
 else ctx.drawImage(e.cv,cell*CW*sc,0,CW*sc,CH*sc,wx-CAX,wy-CAY,CW,CH);}
const PW=48,PH=42,PAX=24,PAY=36;
function petAtlas(p){const B=petBreed(p);return Spr.get('pet:'+p.kind+':'+B.id+':'+p.collar,PW*5,PH,0,0,c=>{for(let f=0;f<5;f++){c.save();c.translate(f*PW+PAX,PAY);drawPetSide(c,p.kind,B,f,p.collar);c.restore();}},3);}

/* ---- the course as seen in the park ---- */
const PLINTH={classic:['#c9714a','#e8a07c','brick'],pirate:['#8b5a2e','#c08a50','plank'],volcano:['#2e2629','#4a4044','basalt'],space:['#5d667c','#aab4c8','metal'],west:['#9a6232','#c8935a','plank'],arctic:['#a9d4ee','#e6f6ff','ice'],fantasy:['#b6aac4','#e9dff2','stone'],dino:['#6e5434','#9c7a4c','log']};
const entranceSpots=new WeakMap();
function courseEntrance(h){
 const cached=entranceSpots.get(h);
 if(cached)return cached;
 const spots=[[.98,.96],[1.06,1.45],[1.48,.83],[.66,.96]];
 const entrance=spots.find(([u,v])=>{
  const x=Math.floor(u*3),y=Math.floor(v*3);
  return [[0,0],[1,0],[0,1],[-1,0],[0,-1]].every(([dx,dy])=>tAt(h,x+dx,y+dy)==='.');
 })||spots[0];
 entranceSpots.set(h,entrance);
 return entrance;
}
function courseFacade(theme){
 return Spr.get('resort:'+theme,128,129,64,117,ctx=>{
  const material=RESORT[theme];
  ell(ctx,5,0,35,9,rgba(material.ink,.28),null);
  if(!resortSprite(ctx,theme,0,2,76,87)){
   ctx.save();ctx.scale(1.45,1.45);attractionLandmark(ctx,theme,TOYBOX[theme]);ctx.restore();
  }
 },2);
}
function drawCourseArt(c,crs){
 const th=THEMES[crs.theme],g=th.golf,h=crs.holes[0],Z=7,cs=1/3,r=mulberry32(hashStr(h.t)+(crs.id|0)),pl=PLINTH[crs.theme]||PLINTH.classic;
 // soft ground shadow + plinth
 c.fillStyle='rgba(10,30,20,.22)';tracePts(c,[P(.05,.25),P(4.15,.25),P(4.25,4.3),P(.2,4.2)]);c.fill();
 const stone=RESORT[crs.theme];
 box(c,.065,.065,3.87,3.87,-3,Z+3,pl[0],{top:mix(g.bg,stone.land,.54),left:stone.stone,right:shade(stone.stone,-.29)});
 quad(c,.14,.14,3.72,3.72,Z,rgba(stone.cap,.11),rgba(stone.mark,.36));
 // plinth trim
 const L1=P(.06,3.94,0),L2=P(3.94,3.94,0),L3=P(3.94,.06,0),T1=P(.06,3.94,Z),T2=P(3.94,3.94,Z),T3=P(3.94,.06,Z);
 c.save();tracePts(c,[L1,L2,T2,T1]);c.clip();c.strokeStyle='rgba(0,0,0,.22)';c.lineWidth=.8;
 if(pl[2]==='brick'||pl[2]==='stone'||pl[2]==='ice'){c.beginPath();c.moveTo(L1[0],(L1[1]+T1[1])/2);c.lineTo(L2[0],(L2[1]+T2[1])/2);c.stroke();for(let k=0;k<12;k++){const f=(k+.5)/12,x=lerp(L1[0],L2[0],f),y=lerp(L1[1],L2[1],f);c.beginPath();c.moveTo(x,y-(k%2?0:Z/2));c.lineTo(x,y-(k%2?Z/2:Z));c.stroke();}}
 else if(pl[2]==='plank'||pl[2]==='log'){for(let k=1;k<3;k++){c.beginPath();c.moveTo(L1[0],lerp(L1[1],T1[1],k/3));c.lineTo(L2[0],lerp(L2[1],T2[1],k/3));c.stroke();}}
 else if(pl[2]==='metal'){c.save();c.shadowColor='#38e8ff';c.shadowBlur=4;c.strokeStyle='#38e8ff';c.lineWidth=1.2;c.beginPath();c.moveTo(L1[0],(L1[1]+T1[1])/2);c.lineTo(L2[0],(L2[1]+T2[1])/2);c.stroke();c.restore();}
 else if(pl[2]==='basalt'){c.save();c.shadowColor='#ff6a00';c.shadowBlur=4;c.strokeStyle='#ff7a1a';c.lineWidth=1;c.beginPath();c.moveTo(L1[0],L1[1]-3);c.lineTo(lerp(L1[0],L2[0],.3),L1[1]-4);c.lineTo(lerp(L1[0],L2[0],.6),lerp(L1[1],L2[1],.6)-2);c.stroke();c.restore();}
 c.restore();
 c.strokeStyle=stone.cap;c.lineWidth=2.6;c.beginPath();c.moveTo(T1[0],T1[1]);c.lineTo(T2[0],T2[1]);c.lineTo(T3[0],T3[1]);c.stroke();
 // ground texture on the plinth top
 c.save();tracePts(c,[P(.06,.06,Z),P(3.94,.06,Z),P(3.94,3.94,Z),P(.06,3.94,Z)]);c.clip();
 c.fillStyle=g.bg2;for(let i=0;i<26;i++){const[x,y]=P(.2+r()*3.6,.2+r()*3.6,Z);c.beginPath();c.ellipse(x,y,3+r()*5,1.6+r()*2,0,0,TAU);c.fill();}
 const [gateU,gateV]=courseEntrance(h);
 for(let k=0;k<6;k++){
  const u=gateU+(k-2.5)*.17,v=gateV+.28+Math.abs(k-2.5)*.09;
  quad(c,u,v,.15,.55,Z+.2,shade(stone.cap,-.10-k%2*.12),rgba(stone.trim,.45));
 }
 c.restore();
 const hc=HAZ_COL[g.haz];
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const ch=tAt(h,x,y);if(!playable(ch))continue;let col=(y%2)?g.felt2:g.felt;
  if(ch==='s')col=SAND_COL[crs.theme];else if(ch==='h')col=hc[0];else if(ch==='i')col='#cdeefc';else if(SLOPE_DIR[ch])col=shade(g.felt,.1);
  quad(c,x*cs-.006,y*cs-.006,cs+.012,cs+.012,Z,col,null);
  if(ch==='h'){const[px,py]=P((x+.5)*cs,(y+.5)*cs,Z);c.strokeStyle=rgba(hc[2],.7);c.lineWidth=.8;c.beginPath();c.moveTo(px-3,py);c.quadraticCurveTo(px,py-1.4,px+3,py);c.stroke();}}
 // rails
 c.lineCap='round';const RH=3;
 const edges=[];for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){if(!playable(tAt(h,x,y)))continue;
  if(!playable(tAt(h,x,y-1)))edges.push([x,y,x+1,y,0]);if(!playable(tAt(h,x+1,y)))edges.push([x+1,y,x+1,y+1,1]);if(!playable(tAt(h,x,y+1)))edges.push([x,y+1,x+1,y+1,2]);if(!playable(tAt(h,x-1,y)))edges.push([x,y,x,y+1,3]);}
 edges.sort((a,b)=>(a[0]+a[1]+a[2]+a[3])-(b[0]+b[1]+b[2]+b[3]));
 for(const[a,b,cc,d,k]of edges){const p1=P(a*cs,b*cs,Z),p2=P(cc*cs,d*cs,Z),q1=P(a*cs,b*cs,Z+RH),q2=P(cc*cs,d*cs,Z+RH);poly(c,[q1,q2,p2,p1],shade(g.rail,k===1||k===0?-.28:-.08),null);}
 c.strokeStyle=g.railTop;c.lineWidth=1.9;c.beginPath();for(const[a,b,cc,d]of edges){const q1=P(a*cs,b*cs,Z+RH),q2=P(cc*cs,d*cs,Z+RH);c.moveTo(q1[0],q1[1]);c.lineTo(q2[0],q2[1]);}c.stroke();
 c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=.6;c.stroke();
 if(g.railStyle==='metal'||g.railStyle==='obsidian'){c.save();c.shadowColor=g.rail2;c.shadowBlur=3;c.strokeStyle=g.rail2;c.lineWidth=.6;c.beginPath();for(const[a,b,cc,d]of edges){const q1=P(a*cs,b*cs,Z+RH*.5),q2=P(cc*cs,d*cs,Z+RH*.5);c.moveTo(q1[0],q1[1]);c.lineTo(q2[0],q2[1]);}c.stroke();c.restore();}
 // scenery around the playing area
 for(let y=-1;y<=GH;y++)for(let x=-1;x<=GW;x++){if(playable(tAt(h,x,y))||r()>.24)continue;if(x<0||y<0||x>=GW||y>=GH){if(r()>.4)continue;}const u=clamp((x+.5)*cs,.25,3.75),v=clamp((y+.5)*cs,.25,3.75);const[px,py]=P(u,v,Z);drawDeco(c,g.deco,px,py,9+r()*3,r());}
 const items=[...h.o].sort((a,b)=>(a.x+a.y)-(b.x+b.y));
 for(const o of items){const u=(o.x+.5)*cs,v=(o.y+.5)*cs;const[px,py]=P(u,v,Z);
  switch(o.k){case'bump':cyl(c,u,v,.075,Z,4,'#e5483e',{top:'#ffffff'});break;
   case'post':cyl(c,u,v,.07,Z,7,g.post==='cactus'?'#4caf50':g.post==='snowman'?'#ffffff':g.post==='crystal'?'#a77bff':g.post==='mushroom'?'#e2333c':g.post==='egg'?'#f3ead6':g.post==='lavarock'?'#3a3134':'#9a6234');break;
   case'mill':box(c,u-.12,v-.12,.24,.24,Z,16,g.mill[0]);roofPyr(c,u-.15,v-.15,.3,.3,Z+16,9,g.mill[1]);{const[dx,dy]=P(u+.12,v,Z+5);rr(c,dx-1.6,dy-4,3.2,4,1);c.fillStyle='#4a2c1a';c.fill();}break;
   case'move':box(c,u-.14,v-.05,.28,.1,Z,3,'#ffd23a');break;
   case'boost':c.strokeStyle='#ffcf3a';c.lineWidth=1.6;c.beginPath();c.moveTo(px-4,py-1);c.lineTo(px,py-3);c.lineTo(px+4,py-1);c.stroke();break;
   case'well':ell(c,px,py,7,3.5,'#2a1a5a','#a77bff',1.2);break;
   case'port':ell(c,px,py,5,2.6,'rgba(0,0,0,.3)',o.id?'#ff9a3a':'#3ae8ff',1.6);break;}}
 const[tx,ty]=h.tee;quad(c,tx*cs+.05,ty*cs+.05,cs-.1,cs-.1,Z,'#2c6e3a',null);
 const[ux,uy]=h.cup,[cx,cy]=P((ux+.5)*cs,(uy+.5)*cs,Z);ell(c,cx,cy,3.8,2,'#ffffff',null);ell(c,cx,cy+.2,3,1.5,'#141414',null);
 // corner lanterns
 for(const[u,v]of[[3.78,.22],[.22,3.78]]){const[x,y]=P(u,v,Z);pole(c,x,y,14,'#3a3a44',1.6);rr(c,x-2.4,y-19,4.8,5.6,1.2);fillStroke(c,'#ffe28a',OUT,.7);c.fillStyle='#3a3a44';c.fillRect(x-2.8,y-20,5.6,1.4);}
}
function courseSprite(c){const key=`c:${c.id}:${c.ver}`;if(c._sk!==key){Spr.clear(`c:${c.id}:`);c._sk=key;}return Spr.get(key,8*HW+40,8*HH+70,4*HW+20,54,ctx=>drawCourseArt(ctx,c));}
function drawCourseSign(c,crs){
 const th=THEMES[crs.theme],stars=courseStars(crs);c.font=`10px ${FONT_D}`;const tw=Math.min(118,c.measureText(crs.name).width);const bw=Math.max(66,tw+20);
 for(const dx of[-bw/2+8,bw/2-8]){pole(c,dx,0,24,'#5a3a1e',2.6);}
 rr(c,-bw/2,-44,bw,24,6);const g=c.createLinearGradient(0,-44,0,-20);g.addColorStop(0,shade(th.bld.sign,.18));g.addColorStop(1,shade(th.bld.sign,-.12));fillStroke(c,g);
 rr(c,-bw/2+2.2,-41.8,bw-4.4,19.6,4.5);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;c.stroke();
 txt(c,crs.name.length>18?crs.name.slice(0,17)+'…':crs.name,0,-32.5,10,'#fff','rgba(0,0,0,.5)');
 rr(c,-22,-22,44,10,5);c.fillStyle='rgba(10,20,40,.55)';c.fill();c.font=`8px ${FONT_D}`;c.textAlign='center';c.textBaseline='middle';for(let i=0;i<5;i++){c.fillStyle=i<stars?'#ffd23a':'rgba(255,255,255,.3)';c.fillText('★',-16+i*8,-16.6);}
 if(crs.broken){rr(c,-28,-9,56,12,4);fillStroke(c,'#ff8c1a');txt(c,'Under repair',0,-3,7.5,'#fff','rgba(0,0,0,.4)');}
 else if(!crs.open){rr(c,-20,-9,40,12,4);fillStroke(c,'#e5483e');txt(c,'Closed',0,-3,8,'#fff','rgba(0,0,0,.4)');}
}
function signSprite(c){const key=`cs:${c.id}:${c.name}:${courseStars(c)}:${c.broken?1:0}:${c.open?1:0}`;if(c._ss!==key){Spr.clear(`cs:${c.id}:`);c._ss=key;}return Spr.get(key,150,66,75,54,ctx=>drawCourseSign(ctx,c));}
function boatArt(c){ell(c,0,4,32,10,'rgba(0,30,60,.25)',null);
 c.beginPath();c.moveTo(-32,-6);c.lineTo(30,-10);c.quadraticCurveTo(37,-6,28,4);c.lineTo(-26,8);c.quadraticCurveTo(-34,2,-32,-6);c.closePath();fillStroke(c,'#f6f4ee');
 c.beginPath();c.moveTo(-30,0);c.lineTo(32,-4);c.lineTo(29,1);c.lineTo(-27,5);c.closePath();c.fillStyle='#2f6fd8';c.fill();
 c.fillStyle='#e5483e';c.fillRect(-28,-5,58,1.6);
 rr(c,-15,-23,28,14,3);fillStroke(c,'#ffffff');for(const dx of[-11,-4,3]){rr(c,dx,-20,5,5,1);fillStroke(c,'#8fd3ff',OUT,.6);}
 rr(c,-13,-27,24,5,2);fillStroke(c,'#e5483e');pole(c,10,-27,13,'#3a3a44',1.4);c.beginPath();c.moveTo(10.7,-40);c.lineTo(20,-37);c.lineTo(10.7,-34);c.closePath();fillStroke(c,'#ffcf3a',OUT,.6);
 txt(c,'FERRY',-1,-3.5,5.5,'#ffffff');}
function glowSprite(col){return Spr.get('glow:'+col,128,128,64,64,c=>{const g=c.createRadialGradient(0,0,0,0,0,64);g.addColorStop(0,rgba(col,.9));g.addColorStop(.35,rgba(col,.35));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(-64,-64,128,128);},1);}

/* ============================== CAMERA ============================== */
const Cam={x:0,y:1800,z:.85,vx:0,vy:0,fly:null,follow:null,W:390,H:844,
 zMin(){return clamp(Math.min(this.W/4300,this.H/2300),.1,.5);},zMax:2.2,
 toWorld(sx,sy){return[(sx-this.W/2)/this.z+this.x,(sy-this.H/2)/this.z+this.y];},
 toScreen(wx,wy){return[(wx-this.x)*this.z+this.W/2,(wy-this.y)*this.z+this.H/2];},
 tileAt(sx,sy){const[wx,wy]=this.toWorld(sx,sy);return[(wx/HW+wy/HH)/2,(wy/HH-wx/HW)/2];},
 clamp(){this.z=clamp(this.z,this.zMin(),this.zMax);this.x=clamp(this.x,-2150,2150);this.y=clamp(this.y,40,2280);},
 centerTile(u,v){const[wx,wy]=P(u,v);this.x=wx;this.y=wy;this.clamp();},
 flyTo(u,v,z,d=.9){const[wx,wy]=P(u,v);this.fly={x0:this.x,y0:this.y,z0:this.z,x1:wx,y1:wy,z1:clamp(z??this.z,this.zMin(),this.zMax),t:0,d};this.follow=null;},
 zoomAt(sx,sy,f){const[wx,wy]=this.toWorld(sx,sy);this.z=clamp(this.z*f,this.zMin(),this.zMax);this.x=wx-(sx-this.W/2)/this.z;this.y=wy-(sy-this.H/2)/this.z;this.clamp();},
 update(dt){
  if(this.fly){const f=this.fly;f.t+=dt/f.d;const k=easeInOut(Math.min(1,f.t));this.x=lerp(f.x0,f.x1,k);this.y=lerp(f.y0,f.y1,k);this.z=lerp(f.z0,f.z1,k);if(f.t>=1)this.fly=null;this.clamp();return;}
  if(this.follow){const g=this.follow;if(g!==park.pet&&g!==park.guide&&g!==park.owner&&(g.gone||!park.guests.includes(g)&&!park.staff.includes(g))){this.follow=null;}else{const[wx,wy]=P(g.x,g.y);this.x=lerp(this.x,wx,Math.min(1,dt*4));this.y=lerp(this.y,wy-10,Math.min(1,dt*4));this.clamp();}}
  if(!Input.dragging&&(Math.abs(this.vx)>2||Math.abs(this.vy)>2)){this.x-=this.vx*dt/this.z;this.y-=this.vy*dt/this.z;const k=Math.pow(.004,dt);this.vx*=k;this.vy*=k;this.clamp();}
 },
};

/* ============================== EFFECTS ============================== */
const Fx={list:[],
 float(u,v,text,col='#ffd84a'){if(this.list.length>80)return;this.list.push({k:'t',u,v,text,col,t:1.5,z:24});},
 hearts(u,v){for(let i=0;i<6;i++)this.list.push({k:'h',u:u+rrange(-.25,.25),v:v+rrange(-.25,.25),t:1+rnd()*.6,z:rrange(8,18),vz:rrange(16,30)});},
 sparks(u,v,col){for(let i=0;i<6;i++)this.list.push({k:'s',u:u+rrange(-.3,.3),v:v+rrange(-.3,.3),t:.5+rnd()*.4,z:rrange(4,16),vz:rrange(10,30),col});},
 poof(u,v,w=1,h=1){for(let i=0;i<10;i++)this.list.push({k:'p',u:u+rrange(0,w),v:v+rrange(0,h),t:.7+rnd()*.4,t0:1.1,z:rrange(0,8),vz:rrange(6,16),r:rrange(4,8)});},
 ring(u,v,w=1,h=1){this.list.push({k:'r',u:u+w/2,v:v+h/2,w,h,t:.6,t0:.6,z:0});},
 confetti(u,v,n=40){const cols=['#ffcf3a','#ff5b4f','#39c25a','#2f8df2','#8b52f2','#ff6fae'];for(let i=0;i<n;i++)this.list.push({k:'c',u:u+rrange(-1.5,1.5),v:v+rrange(-1.5,1.5),t:1.4+rnd(),z:rrange(40,110),vz:rrange(-20,25),col:cols[i%6],rot:rnd()*6});},
 update(dt){for(const f of this.list){f.t-=dt;if(f.k==='t')f.z+=dt*22;else if(f.k==='c'){f.z+=f.vz*dt;f.vz-=60*dt;f.rot+=dt*8;if(f.z<0)f.z=0;}else if(f.k!=='r'){f.z+=f.vz*dt;}}this.list=this.list.filter(f=>f.t>0);},
 draw(c,z){for(const f of this.list){const[x,y]=P(f.u,f.v,f.z);c.globalAlpha=clamp(f.t*1.6,0,1);
  if(f.k==='t'){txt(c,f.text,x,y,13/Math.max(.55,z),f.col,'rgba(30,20,10,.7)');}
  else if(f.k==='h'){const s=6/Math.max(.6,z);c.fillStyle='#ff4f7b';c.beginPath();c.moveTo(x,y+s*.9);c.bezierCurveTo(x-s*1.4,y-s*.1,x-s*.6,y-s*1.2,x,y-s*.4);c.bezierCurveTo(x+s*.6,y-s*1.2,x+s*1.4,y-s*.1,x,y+s*.9);c.fill();}
  else if(f.k==='s'){c.fillStyle=f.col||'#ffe066';sparkle(c,x,y,3);}
  else if(f.k==='p'){const k=1-f.t/f.t0;c.globalAlpha=clamp(f.t*1.4,0,.75);c.fillStyle='#ffffff';c.beginPath();c.arc(x,y,f.r*(.6+k*.9),0,TAU);c.fill();}
  else if(f.k==='r'){const k=1-f.t/f.t0;const e=1+k*.6;c.globalAlpha=(1-k)*.9;c.strokeStyle='#fff6c0';c.lineWidth=2.5;tracePts(c,[P(f.u-f.w/2*e,f.v-f.h/2*e),P(f.u+f.w/2*e,f.v-f.h/2*e),P(f.u+f.w/2*e,f.v+f.h/2*e),P(f.u-f.w/2*e,f.v+f.h/2*e)]);c.stroke();}
  else if(f.k==='c'){c.save();c.translate(x,y);c.rotate(f.rot);c.fillStyle=f.col;c.fillRect(-3,-1.5,6,3);c.restore();}}
  c.globalAlpha=1;},
};

/* ============================== OCEAN ============================== */
const Ocean={halo:null,wave1:null,wave2:null,segs:null,
 prepare(){
  // the visible waterline: back edges meet the sea at ground level, front edges at the foot of the cliffs
  const segs=[];const n=ISLAND.length;for(let i=0;i<n;i++){const a=ISLAND[i],b=ISLAND[(i+1)%n];let front;
   if(a[0]===b[0]){const v=(a[1]+b[1])/2;front=isLand(a[0]-1,Math.floor(v));}else{const u=(a[0]+b[0])/2;front=isLand(Math.floor(u),a[1]-1);}
   const pa=P(a[0],a[1]),pb=P(b[0],b[1]);const off=front?CLIFF_H:0;segs.push({a:[pa[0],pa[1]+off],b:[pb[0],pb[1]+off],front});}
  this.segs=segs;
  // shallow-water halo, painted once at quarter resolution
  const S=.25,X0=-2500,Y0=-300,W=5000,H=2900,cv=makeCanvas(W*S,H*S),c=cv.getContext('2d');c.scale(S,S);c.translate(-X0,-Y0);
  const path=()=>{c.beginPath();segs.forEach((s,i)=>{if(i===0)c.moveTo(s.a[0],s.a[1]);else c.lineTo(s.a[0],s.a[1]);c.lineTo(s.b[0],s.b[1]);});c.closePath();};
  c.lineJoin='round';
  for(const[w,a,col]of[[420,.06,'#3fd0e8'],[320,.07,'#3fd0e8'],[230,.08,'#56dbe8'],[160,.1,'#6ae4ea'],[105,.12,'#86ece9'],[64,.14,'#a4f2ea'],[34,.2,'#c8f8ee']]){path();c.strokeStyle=rgba(col,a);c.lineWidth=w;c.stroke();}
  path();c.fillStyle='#9eeee8';c.fill();
  this.halo={cv,x:X0,y:Y0,w:W,h:H};
  const mk=(seed,crest,dots)=>{const pc=makeCanvas(256,128),g=pc.getContext('2d'),r=mulberry32(seed);g.lineCap='round';
   for(let i=0;i<crest;i++){const x=r()*256,y=r()*128,w=8+r()*18;for(const ox of[-256,0,256])for(const oy of[-128,0,128]){g.strokeStyle='rgba(255,255,255,.26)';g.lineWidth=1.6;g.beginPath();g.moveTo(x+ox-w,y+oy);g.quadraticCurveTo(x+ox-w/2,y+oy-3.6,x+ox,y+oy);g.quadraticCurveTo(x+ox+w/2,y+oy+3.6,x+ox+w,y+oy);g.stroke();
     g.strokeStyle='rgba(0,40,90,.12)';g.lineWidth=2.2;g.beginPath();g.moveTo(x+ox-w*.8,y+oy+3);g.quadraticCurveTo(x+ox,y+oy+5,x+ox+w*.8,y+oy+3);g.stroke();}}
   g.fillStyle='rgba(255,255,255,.3)';for(let i=0;i<dots;i++)g.fillRect(r()*256,r()*128,1.4,1.4);return pc;};
  this.wave1=mk(77,10,12);this.wave2=mk(91,7,6);this.p1=null;this.p2=null;},
 draw(c,x0,x1,y0,y1,t){
  const h=this.halo;c.drawImage(h.cv,h.x,h.y,h.w,h.h);
  if(!this.p1){this.p1=c.createPattern(this.wave1,'repeat');this.p2=c.createPattern(this.wave2,'repeat');}
  for(const[p,sx,sy,a]of[[this.p1,9,3.2,.9],[this.p2,-6,4.4,.6]]){const ox=((t*sx)%256+256)%256,oy=((t*sy)%128+128)%128;c.save();c.globalAlpha=a;c.translate(ox,oy);c.fillStyle=p;c.fillRect(x0-ox-4,y0-oy-4,x1-x0+8,y1-y0+8);c.restore();}
  // foam
  c.lineCap='round';c.lineJoin='round';
  const pulse=.5+.5*Math.sin(t*1.6);
  for(const s of this.segs){
   if(Math.max(s.a[0],s.b[0])<x0-60||Math.min(s.a[0],s.b[0])>x1+60||Math.max(s.a[1],s.b[1])<y0-60||Math.min(s.a[1],s.b[1])>y1+60)continue;
   const o=(s.front?3:-1)+pulse*3;
   c.strokeStyle=`rgba(255,255,255,${.22+pulse*.18})`;c.lineWidth=9+pulse*4;c.beginPath();c.moveTo(s.a[0],s.a[1]+o*.6);c.lineTo(s.b[0],s.b[1]+o*.6);c.stroke();
   c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2.4;c.setLineDash([14,10,5,9]);c.lineDashOffset=-t*7;c.beginPath();c.moveTo(s.a[0],s.a[1]+1);c.lineTo(s.b[0],s.b[1]+1);c.stroke();
   c.strokeStyle=`rgba(255,255,255,${.35*(1-pulse)})`;c.lineWidth=1.6;c.setLineDash([20,16]);c.lineDashOffset=t*5;c.beginPath();c.moveTo(s.a[0],s.a[1]+(s.front?10:7)+pulse*5);c.lineTo(s.b[0],s.b[1]+(s.front?10:7)+pulse*5);c.stroke();c.setLineDash([]);}
  // sun glints
  const gs=110,gx0=Math.floor(x0/gs),gx1=Math.ceil(x1/gs),gy0=Math.floor(y0/gs),gy1=Math.ceil(y1/gs);let n=0;
  for(let gy=gy0;gy<=gy1&&n<70;gy++)for(let gx=gx0;gx<=gx1&&n<70;gx++){const h1=hash2(gx,gy,3);if(h1>.5)continue;const x=(gx+hash2(gx,gy,5))*gs,y=(gy+hash2(gx,gy,7))*gs;const a=Math.sin(t*(1.4+h1*2)+h1*40);if(a<.55)continue;
   const tu=(x/HW+y/HH)/2,tv=(y/HH-x/HW)/2;if(isLand(Math.floor(tu),Math.floor(tv)))continue;n++;c.globalAlpha=(a-.55)*2;c.fillStyle='#ffffff';sparkle(c,x,y,2.6+h1*2);}
  c.globalAlpha=1;},
};

/* ============================== WORLD RENDERER ============================== */
const Render={cv:null,ctx:null,W:390,H:844,dpr:2,dprCap:2,t:0,T:[1,0,0],hot:[],list:[],bubbles:[],lights:[],vign:null,mist:null,
 init(){this.cv=$('#cv');this.ctx=this.cv.getContext('2d');this.resize();},
 resize(){const W=window.innerWidth,H=window.innerHeight;this.W=W;this.H=H;this.dpr=Math.min(window.devicePixelRatio||1,this.dprCap);
  this.cv.width=Math.round(W*this.dpr);this.cv.height=Math.round(H*this.dpr);this.cv.style.width=W+'px';this.cv.style.height=H+'px';Cam.W=W;Cam.H=H;Cam.clamp();
  if(!this.oceanStrip){const s=makeCanvas(2,128),sc=s.getContext('2d'),g=sc.createLinearGradient(0,0,0,128);g.addColorStop(0,'#72d6da');g.addColorStop(.6,'#249cba');g.addColorStop(1,'#16658d');sc.fillStyle=g;sc.fillRect(0,0,2,128);this.oceanStrip=s;}
  const v=makeCanvas(256,256),vc=v.getContext('2d'),g=vc.createRadialGradient(128,118,60,128,128,190);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.7,'rgba(0,10,30,.08)');g.addColorStop(1,'rgba(0,10,30,.34)');vc.fillStyle=g;vc.fillRect(0,0,256,256);this.vign=v;},
 prepare(){Ocean.prepare();Terrain.reset();
  if(!this.mist){const m=makeCanvas(256,256),c=m.getContext('2d'),r=mulberry32(5);const puff=Terrain.blob('#dcebff');for(let i=0;i<34;i++){const x=r()*256,y=r()*256,s=24+r()*46,a=.18+r()*.3;for(const ox of[-256,0,256])for(const oy of[-256,0,256]){c.globalAlpha=a;c.drawImage(puff,x+ox-s,y+oy-s*.45,s*2,s*.9);}}c.globalAlpha=1;this.mist=m;this.mistPat=null;}},
 tod(){const m=park.minute;
  const K=[[0,[255,255,255]],[600,[255,255,247]],[1000,[255,251,232]],[1100,[255,226,181]],[1165,[238,183,185]],[1215,[139,153,199]],[1260,[105,131,182]],[1440,[92,113,157]]];
  let a=K[0],b=K[K.length-1];for(let i=0;i<K.length-1;i++)if(m>=K[i][0]&&m<=K[i+1][0]){a=K[i];b=K[i+1];break;}
  const k=b[0]===a[0]?0:clamp((m-a[0])/(b[0]-a[0]),0,1);const col=[0,1,2].map(i=>Math.round(lerp(a[1][i],b[1][i],k)));
  if(park.weather==='rain'){col[0]=Math.round(col[0]*.8);col[1]=Math.round(col[1]*.85);col[2]=Math.round(col[2]*.95);}else if(park.weather==='cloudy'){col[0]=Math.round(col[0]*.93);col[1]=Math.round(col[1]*.95);}
  return{col,light:clamp((m-1140)/90,0,1),gold:clamp(1-Math.abs(m-1110)/90,0,1)};},
 frame(dt){
  if(!park)return;this.t+=dt;const c=this.ctx,z=Cam.z,dpr=this.dpr,k=z*dpr,W=this.W,H=this.H,t=this.t;
  Spr.setScale(k);Spr.budget=Spr.map.size<40?400:24;Fx.update(dt);
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.imageSmoothingEnabled=true;c.drawImage(this.oceanStrip,0,0,this.cv.width,this.cv.height);
  this.T=[k,(W/2-Cam.x*z)*dpr,(H/2-Cam.y*z)*dpr];c.setTransform(k,0,0,k,this.T[1],this.T[2]);
  const x0=Cam.x-W/2/z,x1=Cam.x+W/2/z,y0=Cam.y-H/2/z,y1=Cam.y+H/2/z;
  Ocean.draw(c,x0,x1,y0,y1,motionEnabled()?t:0);Ambient.drawSea(c,x0,x1,y0,y1,motionEnabled()?t:0,motionEnabled()?dt:0);
  Terrain.draw(c,x0-20,x1+20,y0-20,y1+40,k);
  // litter
  this.litter(c,x0,x1,y0,y1);
  // locked worlds: a cool tint over the ground
  for(const zid of UNLOCK_ORDER){if(park.unlocked.has(zid))continue;const r=zoneRect(zid);tracePts(c,[P(r.x0,r.y0),P(r.x1+1,r.y0),P(r.x1+1,r.y1+1),P(r.x0,r.y1+1)]);c.fillStyle='rgba(18,34,70,.46)';c.fill();}
  if(Input.tool)this.grid(c,x0,x1,y0,y1);
  if(Input.tool&&Input.tool.kind==='place'&&Input.tool.type==='course')this.lots(c,t);
  this.selection(c,t);
  const compact=this.dprCap<=1.25&&park.guests.length+park.staff.length>300;
  if(z>=.38&&!compact)this.shadows(c,x0,x1,y0,y1);
  // depth-sorted things
  const L=this.list;L.length=0;this.bubbles.length=0;this.lights.length=0;const tod=this.tod();const night=tod.light>0;
  for(const o of park.objects.values()){const wx=(o.x-o.y)*HW,wy=(o.x+o.y)*HH,it=ITEMS[o.type];
   if(wx+o.w*HW+40<x0||wx-o.h*HW-40>x1||wy-it.hgt-60>y1||wy+(o.w+o.h)*HH+12<y0)continue;
   if(o.type==='course'){
    L.push({d:o.x+o.y-.5,k:0,o});if(z>=.43||UI.sel?.o===o)L.push({d:o.x+o.y+7.4,k:4,o});
    const crs=courseOf(o);if(crs){const h0=crs.holes[0],[u,v]=courseEntrance(h0);
     L.push({d:o.x+o.y+u+v+.12,k:11,o,u,v});for(const m of h0.o)if(m.k==='mill')L.push({d:o.x+o.y+(m.x+m.y+1)/3+.01,k:5,o,m,crs});L.push({d:o.x+o.y+(h0.cup[0]+h0.cup[1]+1)/3+.02,k:8,o,crs});
     if(night){this.lights.push({u:o.x+3.78,v:o.y+.22,z:22,s:.55,col:'#ffd27a'});this.lights.push({u:o.x+.22,v:o.y+3.78,z:22,s:.55,col:'#ffd27a'});}}}
   else L.push({d:o.x+o.w/2+o.y+o.h/2,k:1,o});
   if(night&&(it.light||it.cat==='shops'||o.type==='gate'))this.lights.push({u:o.x+o.w/2,v:o.y+o.h/2,z:Math.min(56,it.hgt*.75),s:o.w>1?1.7:1.05,col:(o.theme==='space'||o.theme==='arctic')&&o.type!=='torch'?'#7fe9ff':'#ffc46b',id:o.id});}
  for(const g of park.guests){if(g.state==='play'){const pos=this.onCourse(g);if(pos){L.push({d:pos[0]+pos[1],k:2,g,pos});continue;}}
   if(g.state==='sit'&&g.bench){const b=park.objects.get(g.bench);if(b){L.push({d:b.x+b.y+1.02,k:2,g,pos:[b.x+.5,b.y+.45]});continue;}}
   const wx=(g.x-g.y)*HW,wy=(g.x+g.y)*HH;if(wx<x0-20||wx>x1+20||wy<y0-10||wy>y1+60)continue;L.push({d:g.x+g.y,k:2,g});}
  for(const s of park.staff){const wx=(s.x-s.y)*HW,wy=(s.x+s.y)*HH;if(wx<x0-20||wx>x1+20||wy<y0-10||wy>y1+60)continue;L.push({d:s.x+s.y,k:3,s});}
  L.push({d:park.pet.x+park.pet.y,k:6});if(park.guide)L.push({d:park.guide.x+park.guide.y,k:9});L.push({d:PIER_END.x+.5+PIER_END.y+1.4,k:7});
  if(!App.demo){
   const a=park.owner,[wx,wy]=P(a.x,a.y);
   if(wx>=x0-40&&wx<=x1+40&&wy>=y0-20&&wy<=y1+65)L.push({d:a.x+a.y,k:10});
  }
  L.sort((a,b)=>a.d-b.d);
  const lowLOD=z<.42;
  const far=(x,y)=>Math.abs((x-y)*HW-Cam.x)>112/z||Math.abs((x+y)*HH-Cam.y)>150/z;
  for(const e of L){switch(e.k){
   case 0:{const crs=courseOf(e.o);if(!crs)break;const sp=courseSprite(crs);const[wx,wy]=P(e.o.x,e.o.y);this.pop(c,e.o,wx,wy,sp,P(e.o.x+2,e.o.y+2));break;}
   case 11:{
    const sp=courseFacade(e.o.theme),[wx,wy]=P(e.o.x+e.u,e.o.y+e.v,7);
    c.drawImage(sp.cv,wx-sp.ax,wy-sp.ay,sp.w,sp.h);break;
   }
   case 4:{const crs=courseOf(e.o);if(!crs)break;const sp=signSprite(crs);const[wx,wy]=P(e.o.x+3.85,e.o.y+3.85);c.drawImage(sp.cv,wx-sp.ax,wy-sp.ay,sp.w,sp.h);
    const featured=Architect.get(park.architect.featured);
    if(featured?.objId===e.o.id){sphere(c,wx+sp.w*.33,wy-29,9,'#efc463',{stroke:'#6f4a21'});sparkle(c,wx+sp.w*.33,wy-29,5,'#fff1b4');}
    if(crs.broken){const[bx,by]=P(e.o.x+2,e.o.y+2,62+Math.sin(t*4)*4);ell(c,bx,by,11,11,'#ff8c1a','rgba(0,0,0,.5)',1.5);txt(c,'!',bx,by+1,15,'#fff');}break;}
   case 5:{const g=THEMES[e.crs.theme].golf;const[bx,by]=P(e.o.x+(e.m.x+.5)/3,e.o.y+(e.m.y+.5)/3,7+13);const a=t*2.2+e.m.x;c.fillStyle=g.mill[0];c.strokeStyle=OUT;c.lineWidth=.8;
    for(let q=0;q<4;q++){const aa=a+q*Math.PI/2;c.save();c.translate(bx,by);c.rotate(aa);c.fillRect(1,-1.7,11.5,3.4);c.strokeRect(1,-1.7,11.5,3.4);c.restore();}ell(c,bx,by,2.3,2.3,g.mill[1]);break;}
   case 8:{const h0=e.crs.holes[0];const[px,py]=P(e.o.x+(h0.cup[0]+.5)/3,e.o.y+(h0.cup[1]+.5)/3,7);this.flag(c,px,py,THEMES[e.crs.theme].accent,t+e.o.id);break;}
   case 1:{const o=e.o,locked=!park.unlocked.has(zoneAt(o.x,o.y)||'classic'),sp=objSprite(o,locked);const[wx,wy]=P(o.x,o.y);
    if(motionEnabled()&&z>.5&&SWAY.has(o.type)&&(!o.born||nowMs()-o.born>520)){const[bx,by]=P(o.x+.5,o.y+.5),T=this.T,sk=Math.sin(t*1.25+o.id*1.7)*.022+Math.sin(t*2.9+o.id)*.008;c.setTransform(T[0],0,T[0]*sk,T[0],T[1]-T[0]*sk*by,T[2]);c.drawImage(sp.cv,wx-sp.ax,wy-sp.ay,sp.w,sp.h);c.setTransform(T[0],0,0,T[0],T[1],T[2]);}
    else this.pop(c,o,wx,wy,sp,P(o.x+o.w/2,o.y+o.h/2));
    if(!locked)this.anim(c,o,t);break;}
   case 2:this.guest(c,e.g,e.pos,lowLOD||(compact&&far(e.pos?.[0]??e.g.x,e.pos?.[1]??e.g.y)),t,z);break;
   case 3:this.staff(c,e.s,lowLOD||(compact&&far(e.s.x,e.s.y)),t);break;
   case 6:this.pet(c,t);break;
   case 9:this.guideNPC(c,t,lowLOD);break;
   case 10:this.owner(c,z);break;
   case 7:{const sp=Spr.get('boat',84,64,42,46,boatArt);const[wx,wy]=P(PIER_END.x+.55,PIER_END.y+1.55);const cyc=t%46;let ox=0,oy=0,a=1;
    if(cyc<7){const k=easeOut(cyc/7);ox=lerp(-560,0,k);oy=lerp(280,0,k);}else if(cyc>33&&cyc<40){const k=easeInOut((cyc-33)/7);ox=lerp(0,600,k);oy=lerp(0,300,k);}else if(cyc>=40)a=0;
    if(a){if(ox){c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=2.4;c.beginPath();c.moveTo(wx+ox-30,wy+CLIFF_H+oy+6);c.lineTo(wx+ox-90,wy+CLIFF_H+oy+34);c.stroke();}c.drawImage(sp.cv,wx+ox-sp.ax,wy+oy+CLIFF_H-sp.ay+Math.sin(t*1.6)*1.5,sp.w,sp.h);}break;}
  }}
  Fx.draw(c,z);
  Ambient.update(motionEnabled()?dt:0,x0,x1,y0,y1,z,tod);Ambient.drawShadows(c,x0,x1,y0,y1,z);Ambient.draw(c,x0,x1,y0,y1,z,tod);
  if(!lowLOD&&z>=.5)for(const b of this.bubbles)this.bubble(c,b,z);
  // mist drifting over locked worlds
  this.lockedMist(c,t);
  // lighting
  const tc=tod.col;if(tc[0]<255||tc[1]<255||tc[2]<255){c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='multiply';c.fillStyle=`rgb(${tc[0]},${tc[1]},${tc[2]})`;c.fillRect(0,0,this.cv.width,this.cv.height);c.restore();}
  if(tod.light>0){c.globalCompositeOperation='lighter';
   for(const l of this.lights){const sp=glowSprite(l.col);const fl=.75+.12*Math.sin(t*6+(l.id||l.u*7));const[gx,gy]=P(l.u,l.v,0);c.globalAlpha=tod.light*fl*.5;c.drawImage(sp.cv,gx-78*l.s,gy-38*l.s,156*l.s,76*l.s);
    const[wx,wy]=P(l.u,l.v,l.z);c.globalAlpha=tod.light*fl;c.drawImage(sp.cv,wx-58*l.s,wy-58*l.s,116*l.s,116*l.s);}
   c.globalAlpha=1;c.globalCompositeOperation='source-over';Ambient.drawGlow(c);}
  if(tod.gold>0)this.golden(c,tod.gold);
  this.zoneSigns(c,t,z);
  if(Input.tool&&Input.tool.kind==='place'&&Input.ghost)this.ghost(c,t);
  if(park.weather==='rain')this.rain(c,t);
  if(!compact){c.setTransform(1,0,0,1,0,0);c.drawImage(this.vign,0,0,this.cv.width,this.cv.height);}
 },
 golden(c,k){if(this.softOK===undefined){c.save();c.globalCompositeOperation='soft-light';this.softOK=c.globalCompositeOperation==='soft-light';c.restore();}
  c.save();c.setTransform(1,0,0,1,0,0);const W=this.cv.width,H=this.cv.height;
  if(this.softOK){c.globalCompositeOperation='soft-light';const g=c.createLinearGradient(0,0,W*.8,H);g.addColorStop(0,'#ffe0a0');g.addColorStop(1,'#ffb37a');c.globalAlpha=k*.38;c.fillStyle=g;c.fillRect(0,0,W,H);}
  c.globalCompositeOperation='lighter';const r=c.createRadialGradient(W*.08,H*.04,0,W*.08,H*.04,Math.max(W,H)*.7);r.addColorStop(0,'rgba(255,190,110,.32)');r.addColorStop(.5,'rgba(255,150,80,.08)');r.addColorStop(1,'rgba(255,150,80,0)');c.globalAlpha=k;c.fillStyle=r;c.fillRect(0,0,W,H);c.restore();},
 shadows(c,x0,x1,y0,y1){const m=park.minute,day=clamp((m-OPEN)/(1200-OPEN),0,1),fade=clamp((1210-m)/60,0,1)*clamp((m-500)/60,0,1);if(fade<=0)return;
  const s=lerp(-.55,1.05,day),k=.28+Math.abs(day-.45)*.5,T=this.T;c.globalAlpha=.17*fade;
  for(const o of park.objects.values()){const it=ITEMS[o.type];if(it.hgt<34||o.type==='course'||NO_SHADOW.has(o.type))continue;const wx=(o.x-o.y)*HW,wy=(o.x+o.y)*HH;
   if(wx+o.w*HW+120<x0||wx-o.h*HW-120>x1||wy-40>y1||wy+(o.w+o.h)*HH+it.hgt*.6<y0)continue;
   const sp=shadowSprite(o),by=(o.x+o.w/2+o.y+o.h/2)*HH+(o.w>1?HH*.4:2),bx=(o.x+o.w/2-o.y-o.h/2)*HW;
   c.setTransform(T[0],0,-s*T[0],-k*T[0],T[0]*(s*by)+T[1],T[0]*((1+k)*by)+T[2]);c.drawImage(sp.cv,wx-sp.ax,wy-sp.ay,sp.w,sp.h);}
  c.setTransform(T[0],0,0,T[0],T[1],T[2]);c.globalAlpha=1;},
 pop(c,o,wx,wy,sp,base){const age=o.born?nowMs()-o.born:1e9;if(age<520){const k=age/520,s=k<.6?lerp(.35,1.12,easeOut(k/.6)):lerp(1.12,1,(k-.6)/.4);c.save();c.translate(base[0],base[1]);c.scale(s,s);c.translate(-base[0],-base[1]);c.drawImage(sp.cv,wx-sp.ax,wy-sp.ay,sp.w,sp.h);c.restore();}else c.drawImage(sp.cv,wx-sp.ax,wy-sp.ay,sp.w,sp.h);},
 anim(c,o,t){
  if(o.type==='volcano')this.smoke(c,o.x+1.5,o.y+1.5,98,t,3);else if(o.type==='fumarole')this.smoke(c,o.x+.5,o.y+.5,4,t,1);
  else if(o.type==='fountain'){const[x,y]=P(o.x+1,o.y+1,30);for(let i=0;i<6;i++){const ph=(t*1.3+i/6)%1,a=i/6*TAU;c.fillStyle=`rgba(230,250,255,${.8*(1-ph)})`;c.beginPath();c.arc(x+Math.cos(a)*ph*20,y-8+ph*ph*30-ph*14+Math.sin(a)*ph*6,1.4,0,TAU);c.fill();}}
  else if(o.type==='torch'||o.type==='btorch'||o.type==='lamp'&&(o.theme==='volcano'||o.theme==='dino')){const[x,y]=P(o.x+.5,o.y+.5,48+Math.sin(t*9+o.id)*1.2);c.fillStyle=`rgba(255,${200+Math.sin(t*13+o.id)*40|0},80,.55)`;c.beginPath();c.arc(x,y,2.4+Math.sin(t*11+o.id)*.8,0,TAU);c.fill();}},
 flag(c,x,y,col,t){c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=1;c.beginPath();c.moveTo(x+1,y);c.lineTo(x+9,y+3);c.stroke();
  c.strokeStyle='#f4f4f4';c.lineWidth=1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-24);c.stroke();const w1=Math.sin(t*4)*1.6,w2=Math.sin(t*4+1.2)*1.6;
  c.beginPath();c.moveTo(x+.6,y-24);c.quadraticCurveTo(x+6,y-24+w1,x+12,y-21.5+w2);c.quadraticCurveTo(x+6,y-18.5+w1,x+.6,y-17);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=.6;c.stroke();},
 litter(c,x0,x1,y0,y1){const LT=park.litter,P_=park.path;const u0=Math.max(0,Math.floor((x0/HW+y0/HH)/2)-2),u1=Math.min(MAP-1,Math.ceil((x1/HW+y1/HH)/2)+2),v0=Math.max(0,Math.floor((y0/HH-x1/HW)/2)-2),v1=Math.min(MAP-1,Math.ceil((y1/HH-x0/HW)/2)+2);
  const cols=['#ffffff','#ff5b4f','#ffd84a','#5fb4f0'];for(let v=v0;v<=v1;v++)for(let u=u0;u<=u1;u++){const i=v*MAP+u;if(!LT[i]||!P_[i])continue;const wx=(u-v)*HW,wy=(u+v)*HH;const r=(i*2654435761)>>>0;
   for(let q=0;q<LT[i]*2;q++){const ox=((r>>(q*4))&15)-7.5,oy=((r>>(q*4+2))&7)-3.5;c.fillStyle=cols[(r>>q)&3];c.fillRect(wx+ox*2.6,wy+16+oy*1.8,3,2);}}},
 lockedMist(c,t){if(!this.mistPat&&this.mist)this.mistPat=c.createPattern(this.mist,'repeat');if(!this.mistPat)return;
  for(const zid of UNLOCK_ORDER){if(park.unlocked.has(zid))continue;const r=zoneRect(zid);c.save();tracePts(c,[P(r.x0,r.y0),P(r.x1+1,r.y0),P(r.x1+1,r.y1+1),P(r.x0,r.y1+1)]);c.clip();
   const ox=(t*6)%256,oy=(t*2.5)%256;c.translate(ox,oy);c.globalAlpha=.55;c.fillStyle=this.mistPat;const a=P(r.x0,r.y0),b=P(r.x1+1,r.y1+1);c.fillRect(P(r.x0,r.y1+1)[0]-ox-10,a[1]-oy-160,P(r.x1+1,r.y0)[0]-P(r.x0,r.y1+1)[0]+20,b[1]-a[1]+180);c.restore();}
  c.globalAlpha=1;},
 onCourse(g){const c=park.courses.get(g.course);if(!c||!g.golfHole){g._mv=false;g._bf=0;g._o=null;return null;}
  const h=Architect.hole(g.golfHole),site=Architect.physical(h?.site)||Architect.host(c)||c,o=objOfCourse(site);
  if(!o)return null;
  const R=h?.site===site.id?Architect.guestRoute(h):site.route,n=R.length;const p=clamp(1-g.timer/(g.dur||1),0,.999);
  const f=p*(n-1),i=Math.floor(f),fr=f-i;const a=R[i],b=R[Math.min(n-1,i+1)];const mv=clamp((fr-.62)/.38,0,1),e=easeInOut(mv);
  const off=(g.slot-.5)*.45;const x=o.x+lerp(a[0],b[0],e)+off*.5,y=o.y+lerp(a[1],b[1],e)-off*.5;g._mv=mv>0&&mv<1;g._bf=clamp(fr/.62,0,1);g._nb=b;g._o=o;return[x,y];},
 guest(c,g,pos,low,t,z){const x=pos?pos[0]:g.x,y=pos?pos[1]:g.y;const[wx,wy0]=P(x,y);const wy=wy0-(g.state==='play'?7:0);const L=LOOKS[g.look];
  if(low){c.fillStyle=L.shirt;c.fillRect(wx-2.5,wy-9,5,7);c.fillStyle=L.skin;c.fillRect(wx-2,wy-12,4,3);return;}
  let fr=4,dir=g.dir,flip=g.flip;
  if(g.state==='play'){if(g._mv){fr=Math.floor(t*8+g.id)%4;}else{fr=g._bf<.25?5:6;}dir=0;
   if(!g._mv&&g._bf>.25&&g._o){const bx=lerp(x,g._o.x+g._nb[0],easeOut((g._bf-.25)/.75)),by=lerp(y,g._o.y+g._nb[1],easeOut((g._bf-.25)/.75));const[px,py]=P(bx,by,7);c.fillStyle='#fff';c.beginPath();c.arc(px,py,1.6,0,TAU);c.fill();}}
  else if(g.state==='sit')fr=7;else if(g.state==='walk'||g.state==='arrive'||g.state==='leave'||g.state==='wander')fr=Math.floor(g.fr)%4;
  if(UI.sel&&UI.sel.g===g){ell(c,wx,wy,9,4.5,'rgba(255,215,60,.35)','#ffd23a',1.5);}
  blitPerson(c,g.look,L,wx,wy,fr,dir,flip);
  if(g.tht>0&&g.th)this.bubbles.push({wx,wy,th:g.th,a:Math.min(1,g.tht)});},
 staff(c,s,low,t){const[wx,wy]=P(s.x,s.y);const L=STAFF_LOOKS[s.role];if(low){c.fillStyle=L.shirt;c.fillRect(wx-2.5,wy-9,5,7);return;}
  let fr=s.state==='work'?(s.role==='janitor'?(Math.floor(t*6)%2?8:4):4):Math.floor(s.fr)%4;if(s.state==='idle')fr=4;
  if(UI.sel&&UI.sel.s===s)ell(c,wx,wy,9,4.5,'rgba(255,215,60,.35)','#ffd23a',1.5);
  blitPerson(c,s.role,L,wx,wy,fr,s.dir,s.flip);
  if(s.state==='work'&&s.role==='mechanic'&&Math.random()<.3)Fx.sparks(s.x,s.y,'#ffe066');},
 owner(c,z){
  const a=park.owner,L=Owner.look(a.appearance),[wx,wy]=P(a.x,a.y);
  const scale=a.mode==='walk'?1.42:1.12;
  const frame=a.state==='walk'?Math.floor(a.fr)%4:a.state==='sit'?7:a.state==='interact'?9:a.state==='celebrate'?10:4;
  const jump=a.state==='celebrate'&&motionEnabled()?Math.sin(a.pose/.8*Math.PI)*8:0;
  if(z>=.35){
   ell(c,wx,wy,11,5,'rgba(82,224,187,.26)','#73ead1',.9);
   c.save();c.translate(wx,wy-jump);c.scale(a.flip?-scale:scale,scale);drawPerson(c,L,frame,a.dir);c.restore();
  }
  if(park.settings.ownerMarker===false)return;
  const size=1/Math.max(.38,Math.min(1.15,z)),y=wy-(z>=.35?43*scale:22);
  ell(c,wx,y,6.5*size,6.5*size,'#017e69','#d6fff4',1.25*size);
  if(a.mode==='walk'&&z>=.72)txt(c,park.player,wx,y-11*size,11*size,'#fff','#194139');
 },
 guideNPC(c,t,low){const s=park.guide;const[wx,wy]=P(s.x,s.y);if(low){c.fillStyle=LION_LOOK.shirt;c.fillRect(wx-3,wy-10,6,8);return;}
  if(UI.sel&&UI.sel.guide)ell(c,wx,wy,10,5,'rgba(255,215,60,.35)','#ffd23a',1.5);
  blitPerson(c,'lion',LION_LOOK,wx,wy,s.state==='walk'?Math.floor(s.fr)%4:4,s.dir,s.flip);
  // a gentle marker so players can find him
  const by=wy-46+Math.sin(t*2.4)*2;c.globalAlpha=.95;rr(c,wx-7,by-7,14,12,5);fillStroke(c,'#ffd23a','rgba(90,50,0,.7)',1);c.beginPath();c.moveTo(wx-2,by+5);c.lineTo(wx,by+8);c.lineTo(wx+2,by+5);c.fillStyle='#ffd23a';c.fill();
  txt(c,s.wave>0?'!':'?',wx,by-.6,9,'#5a3600');c.globalAlpha=1;},
 pet(c,t){const a=park.pet,[wx,wy]=P(a.x,a.y),e=petAtlas(a),sc=e.sc,f=a.sit>0?4:Math.floor(a.fr)%4;const hop=a.hop>0?Math.sin((1-a.hop/.5)*Math.PI)*9:0;
  if(UI.sel&&UI.sel.pet)ell(c,wx,wy,13,5.5,'rgba(255,215,60,.35)','#ffd23a',1.5);
  if(hop)ell(c,wx,wy,9,3,'rgba(0,0,0,.18)',null);
  c.save();c.translate(wx,wy-hop);if(a.flip)c.scale(-1,1);c.drawImage(e.cv,f*PW*sc,0,PW*sc,PH*sc,-PAX,-PAY,PW,PH);c.restore();},
 bubble(c,b,z){const s=1/Math.max(.6,z)*.9,x=b.wx,y=b.wy-44;c.globalAlpha=b.a;rr(c,x-11*s,y-11*s,22*s,19*s,8*s);fillStroke(c,'#ffffff','rgba(0,0,0,.35)',1);
  c.beginPath();c.moveTo(x-3*s,y+7.5*s);c.lineTo(x,y+12*s);c.lineTo(x+3*s,y+7.5*s);c.fillStyle='#fff';c.fill();
  c.font=`${12*s}px system-ui, "Apple Color Emoji", sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText((THOUGHTS[b.th]||['…'])[0],x,y-1*s);c.globalAlpha=1;},
 smoke(c,u,v,h,t,n){for(let i=0;i<n;i++){const ph=((t*.35+i/n)%1);const[x,y]=P(u,v,h+ph*44);c.fillStyle=`rgba(225,220,220,${(1-ph)*.45})`;c.beginPath();c.arc(x+Math.sin(t+i)*5*ph,y,4+ph*12,0,TAU);c.fill();}},
 grid(c,x0,x1,y0,y1){c.strokeStyle='rgba(255,255,255,.1)';c.lineWidth=1;c.beginPath();
  const u0=Math.max(0,Math.floor((x0/HW+y0/HH)/2)-1),u1=Math.min(MAP,Math.ceil((x1/HW+y1/HH)/2)+1),v0=Math.max(0,Math.floor((y0/HH-x1/HW)/2)-1),v1=Math.min(MAP,Math.ceil((y1/HH-x0/HW)/2)+1);
  for(let u=u0;u<=u1;u++){const a=P(u,v0),b=P(u,v1);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);}for(let v=v0;v<=v1;v++){const a=P(u0,v),b=P(u1,v);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);}c.stroke();},
 lots(c,t){const pul=.5+.5*Math.sin(t*3.2),g=Input.ghost;
  for(const zid of park.unlocked)for(const l of zoneLots(zid)){if(!lotFree(l))continue;const on=g&&g.x===l.cx&&g.y===l.cy;
   tracePts(c,[P(l.cx,l.cy),P(l.cx+4,l.cy),P(l.cx+4,l.cy+4),P(l.cx,l.cy+4)]);c.fillStyle=on?'rgba(120,255,160,.0)':`rgba(140,255,170,${.1+pul*.12})`;c.fill();
   c.setLineDash([9,6]);c.lineDashOffset=-t*18;c.strokeStyle=on?'rgba(255,255,255,0)':'rgba(190,255,205,.9)';c.lineWidth=2.4;c.stroke();c.setLineDash([]);
   if(!on){const[x,y]=P(l.cx+2,l.cy+2);c.globalAlpha=.85;ell(c,x,y-2,9,9,'rgba(20,90,40,.55)',null);c.strokeStyle='#ffffff';c.lineWidth=2;c.beginPath();c.moveTo(x-4,y-2);c.lineTo(x+4,y-2);c.moveTo(x,y-6);c.lineTo(x,y+2);c.stroke();c.globalAlpha=1;}}},
 selection(c,t){const sp=Tutor.spot;if(sp){const pul=.5+.5*Math.sin(t*4);tracePts(c,[P(sp.x,sp.y),P(sp.x+sp.w,sp.y),P(sp.x+sp.w,sp.y+sp.h),P(sp.x,sp.y+sp.h)]);c.fillStyle=`rgba(120,255,160,${.12+pul*.16})`;c.fill();c.setLineDash([8,6]);c.lineDashOffset=-t*20;c.strokeStyle='#8dffb0';c.lineWidth=2.8;c.stroke();c.setLineDash([]);}
  const s=UI.sel;if(!s||!s.o)return;const o=s.o;if(!park.objects.has(o.id))return;const pul=.5+.5*Math.sin(t*5);
  tracePts(c,[P(o.x,o.y),P(o.x+o.w,o.y),P(o.x+o.w,o.y+o.h),P(o.x,o.y+o.h)]);c.fillStyle=`rgba(255,215,60,${.12+pul*.12})`;c.fill();c.strokeStyle='#ffd23a';c.lineWidth=2.4;c.stroke();},
 ghost(c,t){const gh=Input.ghost,it=ITEMS[Input.tool.type],ok=gh.ok;
  tracePts(c,[P(gh.x,gh.y),P(gh.x+it.w,gh.y),P(gh.x+it.w,gh.y+it.h),P(gh.x,gh.y+it.h)]);c.fillStyle=ok?'rgba(80,255,120,.3)':'rgba(255,70,60,.36)';c.fill();c.strokeStyle=ok?'#5dff8a':'#ff5b4f';c.lineWidth=2.4;c.stroke();
  c.globalAlpha=.74+.12*Math.sin(t*5);const theme=Input.tool.type==='course'?(zoneAt(gh.x,gh.y)||'classic'):it.theme||zoneAt(gh.x,gh.y)||'classic';
  if(Input.tool.type==='course'){const sp=Spr.get('ghostcourse:'+theme,8*HW+40,8*HH+70,4*HW+20,54,ctx=>drawCourseArt(ctx,{id:0,theme,holes:[holeFromRows(TPL[0].r,'',theme)]}));const[wx,wy]=P(gh.x,gh.y);c.drawImage(sp.cv,wx-sp.ax,wy-sp.ay,sp.w,sp.h);}
  else{const sp=objSprite({type:Input.tool.type,w:it.w,h:it.h,v:gh.v||0,theme});const[wx,wy]=P(gh.x,gh.y);c.drawImage(sp.cv,wx-sp.ax,wy-sp.ay,sp.w,sp.h);}
  c.globalAlpha=1;},
 zoneSigns(c,t,z){this.hot.length=0;const next=Quests.current();
  UNLOCK_ORDER.forEach((zid,i)=>{if(park.unlocked.has(zid))return;const img=IMG['logo_'+zid];const cc=zoneCenter(zid);const[wx,wy0]=P(cc.x,cc.y);const wy=wy0-70+Math.sin(t*1.4+i)*6;
   const sw=clamp(z*520,62,215)/z;let sh=sw*.85;if(img&&img.naturalWidth){sh=sw*img.naturalHeight/img.naturalWidth;c.drawImage(img,wx-sw/2,wy-sh,sw,sh);}
   const isNext=next.kind==='expand'&&next.zone===zid,label=isNext?fmt$(THEMES[zid].unlock):'Locked',fs=clamp(z*38,8,12.5)/z;c.font=`${fs}px ${FONT_D}`;const tw=c.measureText(label).width+fs*2.4,th=fs*1.9;
   rr(c,wx-tw/2,wy+fs*.3,tw,th,th/2);fillStroke(c,isNext?'#ffcf3a':'rgba(10,25,50,.85)',isNext?'#7a4a00':'rgba(120,200,255,.6)',1.6/z);
   this.lock(c,wx-tw/2+fs*1.05,wy+fs*.3+th/2,fs*.62,isNext?'#5a3600':'#cfe6ff');txt(c,label,wx+fs*.5,wy+fs*.3+th/2+fs*.05,fs,isNext?'#4a2c00':'#ffffff');
   const[s0x,s0y]=Cam.toScreen(wx-sw/2,wy-sh),[s1x,s1y]=Cam.toScreen(wx+sw/2,wy+fs*.3+th);this.hot.push({x0:s0x,y0:s0y,x1:s1x,y1:s1y,zone:zid});});
  if(z<.45){for(const zid of ZONE_IDS){if(!park.unlocked.has(zid))continue;const cc=zoneCenter(zid);const[wx,wy]=P(cc.x,cc.y);txt(c,THEMES[zid].name,wx,wy,16/z,'#ffffff','rgba(10,25,50,.75)');}}},
 lock(c,x,y,s,col){c.strokeStyle=col;c.lineWidth=s*.28;c.beginPath();c.arc(x,y-s*.35,s*.42,Math.PI,0);c.stroke();c.fillStyle=col;rr(c,x-s*.62,y-s*.35,s*1.24,s*.95,s*.2);c.fill();},
 rain(c,t){c.setTransform(this.dpr,0,0,this.dpr,0,0);c.strokeStyle='rgba(200,220,255,.45)';c.lineWidth=1.2;c.beginPath();const W=this.W,H=this.H;
  for(let i=0;i<90;i++){const sx=((i*97.3+t*60)%(W+80))-40,sy=((i*53.7+t*(520+i%7*30))%(H+60))-30;c.moveTo(sx,sy);c.lineTo(sx-4,sy+14);}c.stroke();},
 pickEntity(sx,sy){let best=null,bd=26;const tryP=(x,y,ref,lift=12)=>{const[wx,wy]=P(x,y);const[px,py]=Cam.toScreen(wx,wy-lift);const d=Math.hypot(px-sx,py-sy)/Math.max(.7,Cam.z);if(d<bd){bd=d;best=ref;}};
  const a=park.pet;tryP(a.x,a.y,{pet:true},8);if(!App.demo)tryP(park.owner.x,park.owner.y,{owner:true},19);if(park.guide)tryP(park.guide.x,park.guide.y,{guide:true},16);for(const s of park.staff)tryP(s.x,s.y,{s});
  if(Cam.z>=.45)for(const g of park.guests){if(g.state==='play'||g.state==='sit')continue;tryP(g.x,g.y,{g});}return best;},
 pickObject(sx,sy){const[u,v]=Cam.tileAt(sx,sy);const tx=Math.floor(u),ty=Math.floor(v);let best=null,bd=-1e9;
  if(inMap(tx,ty)){const o=park.occ[idx(tx,ty)];if(o>=0){const ob=park.objects.get(o);if(ob){best=ob;bd=ob.x+ob.w/2+ob.y+ob.h/2-.5;}}}
  for(const o of park.objects.values()){const it=ITEMS[o.type];if(it.hgt<30)continue;
   if(o.type==='course'){
    const course=courseOf(o);
    if(!course)continue;
    const [u,v]=courseEntrance(course.holes[0]),[px,py]=Cam.toScreen(...P(o.x+u,o.y+v,7));
    const silhouette=Math.abs(sx-px)<27*Cam.z&&sy>py-74*Cam.z&&sy<py-5*Cam.z;
    const depth=o.x+o.y+u+v+.12;
    if(silhouette&&depth>bd){best=o;bd=depth;}
    continue;
   }
   const[wx,wy]=P(o.x+o.w/2,o.y+o.h/2);const[px,py]=Cam.toScreen(wx,wy);const hw=(o.w+o.h)*HW*.42*Cam.z,ht=it.hgt*.95*Cam.z;
   if(sx>px-hw&&sx<px+hw&&sy<py+6*Cam.z&&sy>py-ht){const d=o.x+o.w/2+o.y+o.h/2;if(d>bd){bd=d;best=o;}}}
  return best;},
};
