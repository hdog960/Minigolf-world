/* ============================== AMBIENT LIFE ==============================
 Drifting clouds and their shadows, seagulls, sailboats, jumping fish,
 butterflies, fireflies, snow, embers and sparkles. Everything is cheap
 fills or tiny cached sprites and is spawned only near the camera. */
const Ambient={clouds:[],birds:[],boats:[],fish:[],parts:[],cloudSpr:[],t:0,ready:false,shoot:null,
 init(){if(this.ready)return;this.ready=true;const r=mulberry32(808);
  for(let i=0;i<3;i++){const W=420,H=170,cv=makeCanvas(W,H),c=cv.getContext('2d'),puff=Terrain.blob('#ffffff');
   for(let k=0;k<16;k++){const x=90+r()*240,y=70+r()*44-Math.sin((x-90)/240*Math.PI)*30,s=30+r()*34;c.globalAlpha=.55+r()*.35;c.drawImage(puff,x-s,y-s*.62,s*2,s*1.24);}
   c.globalAlpha=1;c.globalCompositeOperation='source-atop';const g=c.createLinearGradient(0,20,0,H);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(150,175,215,.45)');c.fillStyle=g;c.fillRect(0,0,W,H);this.cloudSpr.push(cv);}
  for(let i=0;i<9;i++)this.clouds.push({x:-2600+r()*5200,y:-100+r()*2500,s:1.4+r()*1.6,k:i%3,v:10+r()*8});
  for(let f=0;f<3;f++){const n=3+Math.floor(r()*3),x=-2400+r()*4800,y=200+r()*1900,a=r()*TAU;for(let i=0;i<n;i++)this.birds.push({x:x+(r()-.5)*90,y:y+(r()-.5)*60,a,v:55+r()*18,ph:r()*TAU,f});}
  for(let i=0;i<3;i++)this.boats.push({th:r()*TAU,sp:(.012+r()*.01)*(i%2?1:-1),rx:2650+i*260,ry:1420+i*140,col:['#e5483e','#2f8df2','#ffcf3a'][i],bob:r()*TAU});},
 sail(c,x,y,dir,col,t){c.save();c.translate(x,y);if(dir<0)c.scale(-1,1);ell(c,0,3,18,5,'rgba(0,20,50,.22)',null);
  c.beginPath();c.moveTo(-17,-3);c.lineTo(16,-3);c.quadraticCurveTo(13,4,6,5);c.lineTo(-12,5);c.closePath();fillStroke(c,'#fbf7ee',OUT,.8);c.fillStyle=col;c.fillRect(-15,-2,29,1.6);
  c.strokeStyle='#5a4030';c.lineWidth=1.3;c.beginPath();c.moveTo(0,-3);c.lineTo(0,-34);c.stroke();
  c.beginPath();c.moveTo(1,-33);c.quadraticCurveTo(13,-18,14,-5);c.lineTo(1,-5);c.closePath();fillStroke(c,'#ffffff',OUT,.7);c.beginPath();c.moveTo(-1,-30);c.quadraticCurveTo(-9,-16,-12,-6);c.lineTo(-1,-6);c.closePath();fillStroke(c,col,OUT,.7);c.restore();},
 // ocean layer: boats and fish, drawn before the land
 drawSea(c,x0,x1,y0,y1,t,dt){if(!this.ready)this.init();
  for(const b of this.boats){b.th+=b.sp*dt;const x=Math.cos(b.th)*b.rx,y=1150+Math.sin(b.th)*b.ry,bob=Math.sin(t*1.5+b.bob)*1.6;if(x<x0-60||x>x1+60||y<y0-60||y>y1+40)continue;
   const dx=-Math.sin(b.th)*b.sp;c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=2;c.beginPath();c.moveTo(x-(dx>0?18:-18),y+4);c.lineTo(x-(dx>0?60:-60),y+10);c.moveTo(x-(dx>0?18:-18),y+6);c.lineTo(x-(dx>0?50:-50),y+16);c.stroke();this.sail(c,x,y+bob,dx>0?1:-1,b.col,t);}
  // a fish leaps now and then near the shore
  if(Math.random()<dt*.35){const tu=(x0+x1)/2/HW,tv=(y0+y1)/2/HH;for(let k=0;k<8;k++){const u=Math.floor((tu+tv)/2+rrange(-14,14)),v=Math.floor((tv-tu)/2+rrange(-14,14));if(inMap(u,v)&&!isLand(u,v)&&!park.path[idx(u,v)]&&(isLand(u+2,v)||isLand(u,v+2)||isLand(u-2,v)||isLand(u,v-2))){const[wx,wy]=P(u+.5,v+.5);this.fish.push({x:wx,y:wy+CLIFF_H,t:0,d:rnd()<.5?1:-1});break;}}}
  for(const f of this.fish){f.t+=dt;const k=f.t/1.1;if(k>1)continue;const fx=f.x+f.d*k*30,fy=f.y-Math.sin(k*Math.PI)*22;
   if(k<.15||k>.85){c.strokeStyle=`rgba(255,255,255,${.8*(1-Math.abs(k-.5)*2+.3)})`;c.lineWidth=1.4;c.beginPath();c.ellipse(k<.5?f.x:f.x+f.d*30,f.y,6+k*6,2.5+k*2,0,0,TAU);c.stroke();}
   c.save();c.translate(fx,fy);c.rotate(f.d*(k-.5)*2.2);c.scale(f.d,1);ell(c,0,0,5,2.2,'#7fb6d8',OUT,.6);c.beginPath();c.moveTo(-4.5,0);c.lineTo(-8,-2.4);c.lineTo(-8,2.4);c.closePath();c.fillStyle='#6aa0c4';c.fill();c.restore();}
  this.fish=this.fish.filter(f=>f.t<1.4);},
 // after the objects: particles, birds and clouds
 update(dt,x0,x1,y0,y1,z,tod){this.t+=dt;const t=this.t,day=tod.light<.5&&park.minute<1150,night=tod.light>.3;
  for(const cl of this.clouds){cl.x+=cl.v*dt;if(cl.x>2900)cl.x=-2900;}
  for(const b of this.birds){b.x+=Math.cos(b.a)*b.v*dt;b.y+=Math.sin(b.a)*b.v*dt*.5;b.ph+=dt*7;if(b.x>2900)b.x=-2900;if(b.x<-2900)b.x=2900;if(b.y>2600)b.y=-200;if(b.y<-300)b.y=2500;}
  if(Math.random()<dt*.15)for(const b of this.birds)if(b.f===Math.floor(t)%3)b.a+=rrange(-.15,.15);
  // spawn local particles for the worlds in view
  const cu=(Cam.x/HW+Cam.y/HH)/2,cv=(Cam.y/HH-Cam.x/HW)/2,span=Math.min(26,(x1-x0)/HW*.6+4);
  const want=Math.min(76,Math.round(48/Math.max(.42,z)));
  if(dt>0&&this.parts.length<want&&z>.34){for(let k=0;k<3;k++){const u=cu+rrange(-span,span),v=cv+rrange(-span,span);const zid=zoneAt(Math.floor(u),Math.floor(v));if(!zid)continue;const th=THEMES[zid].amb;const[wx,wy]=P(u,v);
    if(wx<x0||wx>x1||wy<y0||wy>y1+40)continue;let p=null;
    if(th==='snow')p={k:'snow',x:wx,y:wy-rrange(40,160),vy:rrange(14,26),vx:rrange(-6,6),life:rrange(5,9),gy:wy};
    else if(th==='ember')p={k:'ember',x:wx,y:wy,vy:-rrange(14,30),vx:rrange(-5,5),life:rrange(2.5,4.5)};
    else if(th==='sparkle'||th==='star')p={k:'spark',x:wx,y:wy-rrange(4,40),life:rrange(1.2,2.6),col:th==='star'?(rnd()<.5?'#bff6ff':'#ffffff'):(rnd()<.5?'#ffd84a':'#ff9ad5'),vy:-rrange(2,6)};
    else if(th==='dust')p={k:'dust',x:wx,y:wy,vx:rrange(10,24),vy:-rrange(1,4),life:rrange(2,4),r:rrange(2,4)};
    else if((th==='butterfly'||th==='firefly')&&night)p={k:'fly',x:wx,y:wy-rrange(6,26),life:rrange(3,6),ph:rnd()*TAU};
    else if(th==='butterfly'&&day&&rnd()<.5)p={k:'bfly',x:wx,y:wy-rrange(8,22),life:rrange(4,8),ph:rnd()*TAU,col:rpick(['#ff7eb6','#ffd84a','#8fd3ff','#ffffff','#ff9e5e']),vx:rrange(-12,12),vy:rrange(-5,5)};
    else if(th==='firefly'&&day&&rnd()<.3)p={k:'leaf',x:wx,y:wy-rrange(30,70),vy:rrange(8,14),vx:rrange(-6,6),life:rrange(3,6),gy:wy,rot:rnd()*6};
    if(p){p.t=0;this.parts.push(p);}}}
  for(const p of this.parts){p.t+=dt;switch(p.k){
   case'snow':p.x+=p.vx*dt+Math.sin(t*2+p.life*7)*6*dt;p.y+=p.vy*dt;if(p.y>p.gy)p.t=p.life;break;
   case'ember':p.x+=p.vx*dt+Math.sin(t*3+p.life*9)*4*dt;p.y+=p.vy*dt;break;
   case'spark':p.y+=p.vy*dt;break;case'dust':p.x+=p.vx*dt;p.y+=p.vy*dt;break;
   case'fly':p.ph+=dt;p.x+=Math.cos(p.ph*1.3)*10*dt;p.y+=Math.sin(p.ph*1.7)*6*dt;break;
   case'bfly':p.ph+=dt*9;p.vx+=rrange(-30,30)*dt;p.vy+=rrange(-20,20)*dt;p.vx=clamp(p.vx,-16,16);p.vy=clamp(p.vy,-8,8);p.x+=p.vx*dt;p.y+=p.vy*dt+Math.sin(p.ph*.5)*3*dt;break;
   case'leaf':p.x+=p.vx*dt+Math.sin(t*2+p.life)*8*dt;p.y+=p.vy*dt;p.rot+=dt*3;if(p.y>p.gy)p.t=p.life;break;}}
  this.parts=this.parts.filter(p=>p.t<p.life&&p.x>x0-80&&p.x<x1+80&&p.y>y0-120&&p.y<y1+120);
  if(night&&!this.shoot&&Math.random()<dt*.05)this.shoot={x:x0+rnd()*(x1-x0),y:y0+rnd()*(y1-y0)*.4,t:0,vx:rrange(240,360),vy:rrange(90,150)};
  if(this.shoot){this.shoot.t+=dt;if(this.shoot.t>.9)this.shoot=null;}},
 drawGlow(c){const g=glowSprite('#d8ff6a');c.globalCompositeOperation='lighter';for(const p of this.parts){if(p.k!=='fly')continue;const a=clamp(Math.min(p.t*2,(p.life-p.t)*1.5),0,1)*(.55+.45*Math.sin(p.t*5+p.ph*3));c.globalAlpha=a;c.drawImage(g.cv,p.x-10,p.y-10,20,20);c.fillStyle='#f6ffb0';c.fillRect(p.x-.9,p.y-.9,1.8,1.8);}c.globalAlpha=1;c.globalCompositeOperation='source-over';},
 drawShadows(c,x0,x1,y0,y1,z){const spr=Terrain.blob('#0a1a10');c.globalAlpha=.09;
  for(const cl of this.clouds){const sx=cl.x+70,sy=cl.y+180,w=300*cl.s,h=110*cl.s;if(sx+w<x0||sx-w>x1||sy+h<y0||sy-h>y1)continue;c.drawImage(spr,sx-w*.6,sy-h*.45,w*1.2,h*.9);c.drawImage(spr,sx-w*.15,sy-h*.55,w*.9,h*.8);}
  c.globalAlpha=1;},
 draw(c,x0,x1,y0,y1,z,tod){const t=this.t;
  for(const p of this.parts){const a=clamp(Math.min(p.t*2,(p.life-p.t)*1.5),0,1);if(a<=0)continue;c.globalAlpha=a;
   switch(p.k){
    case'snow':c.fillStyle='#ffffff';c.beginPath();c.arc(p.x,p.y,1.5,0,TAU);c.fill();break;
    case'ember':{c.globalCompositeOperation='lighter';c.fillStyle='#ff9a3a';c.beginPath();c.arc(p.x,p.y,1.6,0,TAU);c.fill();c.globalAlpha=a*.35;c.beginPath();c.arc(p.x,p.y,4,0,TAU);c.fill();c.globalCompositeOperation='source-over';break;}
    case'spark':c.fillStyle=p.col;sparkle(c,p.x,p.y,2.4+Math.sin(p.t*8)*1);break;
    case'dust':c.globalAlpha=a*.35;c.fillStyle='#f4dcae';c.beginPath();c.arc(p.x,p.y,p.r+p.t*2,0,TAU);c.fill();break;
    case'fly':break;
    case'bfly':{const w=Math.abs(Math.sin(p.ph))*3.4+.6;c.fillStyle=p.col;c.beginPath();c.ellipse(p.x-w*.6,p.y,w,2.3,-.4,0,TAU);c.ellipse(p.x+w*.6,p.y,w,2.3,.4,0,TAU);c.fill();c.fillStyle='#3a2a2a';c.fillRect(p.x-.4,p.y-1.6,.8,3.2);break;}
    case'leaf':c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.fillStyle='#5fae3a';c.beginPath();c.ellipse(0,0,3,1.3,0,0,TAU);c.fill();c.restore();break;}}
  c.globalAlpha=1;
  // seagulls with tiny ground shadows
  for(const b of this.birds){if(b.x<x0-40||b.x>x1+40||b.y<y0-60||b.y>y1+80)continue;const fl=Math.sin(b.ph)*3.2,s=1.25;
   c.fillStyle='rgba(0,0,0,.12)';c.fillRect(b.x+30,b.y+70,3,1.5);
   c.strokeStyle='#ffffff';c.lineWidth=1.5;c.lineCap='round';c.beginPath();c.moveTo(b.x-7*s,b.y-fl);c.quadraticCurveTo(b.x-3*s,b.y-2-fl*.3,b.x,b.y);c.quadraticCurveTo(b.x+3*s,b.y-2-fl*.3,b.x+7*s,b.y-fl);c.stroke();}
  if(this.shoot){const s=this.shoot,k=s.t/.9,x=s.x+s.vx*s.t,y=s.y+s.vy*s.t;c.strokeStyle=`rgba(255,255,255,${1-k})`;c.lineWidth=1.6/Math.max(.4,z);c.beginPath();c.moveTo(x,y);c.lineTo(x-s.vx*.18,y-s.vy*.18);c.stroke();}
  // high clouds fade in as you zoom out
  const ca=clamp((.8-z)/.45,0,1)*.85;if(ca>0){for(const cl of this.clouds){const w=420*cl.s,h=170*cl.s;if(cl.x+w<x0||cl.x-w>x1||cl.y+h<y0||cl.y-h>y1)continue;c.globalAlpha=ca;c.drawImage(this.cloudSpr[cl.k],cl.x-w/2,cl.y-h/2,w,h);}c.globalAlpha=1;}},
};
