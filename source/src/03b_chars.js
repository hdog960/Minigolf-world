/* ============================== PEOPLE ============================== */
const SKINS=['#f7d4b6','#efc19d','#dca276','#c08454','#9a6440','#7a4a2c','#5c3520','#fde4cf'];
const HAIRS=['#2a1a10','#4a2e1a','#7a4a24','#c98a3a','#e9c477','#151313','#8a3a1a','#d2d2d2','#f3e1ac'];
const SHIRTS=['#e5483e','#2f8df2','#39c25a','#ffcf3a','#8b52f2','#ff9d1c','#ff6fae','#20b2aa','#ffffff','#3a4a6a','#f05a8a','#6bd0ff','#ffe08a','#9be26a'];
const PANTS=['#2f4a7a','#3a3a44','#6b4a2a','#2a5a3a','#c9b48a','#1f2a44','#5a6f9a','#e9e1cf'];
const HAIRSTYLES=['short','long','pony','bun','curly','spiky','buzz','short','long','curly','bald','afro'];
const HATTYPES=['cap','sunhat','visor','beanie','bucket','cap'];
const LOOKS=[];(function(){const r=mulberry32(98321);const pk=a=>a[Math.floor(r()*a.length)];
 for(let i=0;i<48;i++){const kid=i%5===0,hs=pk(HAIRSTYLES);const hatOn=r()<.36;
  LOOKS.push({skin:pk(SKINS),hair:pk(HAIRS),hs:kid&&hs==='bald'?'short':hs,shirt:pk(SHIRTS),st:pk(['plain','plain','stripe','polo','hawaii','tank','logo']),pants:pk(PANTS),shorts:r()<.45,shoes:pk(['#f4f4f4','#2a2a30','#e5483e','#2f8df2','#f4f4f4']),
   hat:hatOn?{t:pk(HATTYPES),c:pk(SHIRTS)}:null,kid,glasses:r()<.12?'glasses':r()<.14?'shades':null,beard:!kid&&r()<.14,acc:kid?(r()<.4?'balloon':r()<.3?'icecream':null):(r()<.16?'backpack':r()<.12?'camera':r()<.1?'bag':null),bal:pk(['#ff5b4f','#ffcf3a','#2f8df2','#39c25a','#ff6fae','#8b52f2'])});}})();
const STAFF_LOOKS={
 janitor:{skin:'#efc19d',hair:'#2a1a10',hs:'short',shirt:'#3aa35a',st:'polo',pants:'#2a5a3a',shoes:'#2a2a30',hat:{t:'cap',c:'#2a8a4a'},tool:'broom'},
 mechanic:{skin:'#c08454',hair:'#151313',hs:'short',shirt:'#ff8c1a',st:'overall',pants:'#3a4a6a',shoes:'#2a2a30',hat:{t:'cap',c:'#ff8c1a'},tool:'wrench'},
 entertainer:{mascot:true,shirt:'#2f8df2',skin:'#fff'}};
const LION_LOOK={skin:'#6e4429',hair:'#17110f',hs:'buzz',shirt:'#d93a36',st:'polo',collar:'#ffffff',pants:'#c8b083',shoes:'#5a3a22',beard:true,badge:true,big:true};
const OUTP='rgba(48,42,54,.67)';
function personShape(c,fill,stroke=OUTP,lw=.8){if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.lineJoin='round';c.stroke();}}
function limb(c,x0,y0,x1,y1,w,col){c.lineCap='round';c.strokeStyle=OUTP;c.lineWidth=w+1.3;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke();}
// feet at (0,0). dir: 0 facing the viewer, 1 facing away. frames 0..3 walk, 4 idle, 5/6 putt, 7 sit, 8 sweep
function drawPerson(c,L,frame,dir){
 const s=L.kid?.74:L.big?1.07:1;c.save();c.scale(s,s);
 ell(c,1.2,.5,7.7,3.3,'rgba(19,33,29,.19)',null);
 if(L.mascot){drawMascot(c,L,frame,dir);c.restore();return;}
 const walk=frame<4,ph=walk?[0,1,0,-1][frame]:0,sit=frame===7,putt=frame===5||frame===6,sweep=frame===8;
 const bob=walk?(ph===0?-.55:0):0;c.translate(0,bob);
 const hipY=sit?-7.5:-11,shY=sit?-16:-19.6,hy=(sit?-21.8:-25.8)-(L.kid?.4:0),hr=L.kid?6.1:5.74;
 // legs
 const legW=2.9;
 if(sit){const pc=L.pants;limb(c,-1.8,hipY+1,-2,-3.2,legW,pc);limb(c,1.8,hipY+1,2.1,-3.2,legW,pc);limb(c,-2,-3.2,-2.2,-.8,legW-.4,L.shorts?L.skin:pc);limb(c,2.1,-3.2,2.3,-.8,legW-.4,L.shorts?L.skin:pc);
  ell(c,-2.3,-.4,1.9,1.1,L.shoes,OUTP,.7);ell(c,2.4,-.4,1.9,1.1,L.shoes,OUTP,.7);}
 else{for(const side of[-1,1]){const sw=walk?side*ph:0,fx=side*1.75+sw*.9,lift=walk?Math.max(0,sw)*1.3:0,fy=-.9-lift;
   const knee=-6;if(L.shorts){limb(c,side*1.75,hipY+.6,fx*.92,knee,legW,L.pants);limb(c,fx*.92,knee,fx,fy,legW-.5,L.skin);}else limb(c,side*1.75,hipY+.6,fx,fy,legW,L.pants);
   ell(c,fx+(dir?0:.25*side),fy+.55,2,1.15,L.shoes,OUTP,.7);}}
 // back accessories
 if(dir===1&&L.acc==='backpack'){rr(c,-3.6,shY+1.4,7.2,7.4,2);personShape(c,shade(L.bal,-.15));rr(c,-2.6,shY+5,5.2,3,1);personShape(c,shade(L.bal,.15),null);}
 // torso
 const top=shY,bot=hipY+1.2;c.beginPath();c.moveTo(-4.3,top+.6);c.quadraticCurveTo(-4.6,top-.3,-3,top-.6);c.lineTo(3,top-.6);c.quadraticCurveTo(4.6,top-.3,4.3,top+.6);c.lineTo(3.9,bot-1.2);c.quadraticCurveTo(3.8,bot,2.5,bot);c.lineTo(-2.5,bot);c.quadraticCurveTo(-3.8,bot,-3.9,bot-1.2);c.closePath();
 const g=c.createLinearGradient(-4.5,0,4.5,0);g.addColorStop(0,shade(L.shirt,.14));g.addColorStop(.5,L.shirt);g.addColorStop(1,shade(L.shirt,-.2));personShape(c,g);
 c.save();c.clip();
 if(L.st==='stripe'){c.fillStyle=shade(L.shirt,-.28);for(let y=top+1.4;y<bot;y+=2.4)c.fillRect(-5,y,10,1.05);}
 else if(L.st==='hawaii'){const fl=['#ffffff','#ffe066','#ff8fb8'];for(let k=0;k<7;k++){c.fillStyle=fl[k%3];c.beginPath();c.arc(-3.2+((k*2.9)%6.8),top+1.6+((k*3.7)%7.2),.75,0,TAU);c.fill();}}
 else if(L.st==='overall'){c.fillStyle=L.pants;c.fillRect(-3,top+3.2,6,9);c.fillStyle=shade(L.pants,.2);c.fillRect(-1.4,top+4.4,2.8,1.8);}
 else if(L.st==='logo'&&dir===0){c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.arc(0,top+3.6,1.35,0,TAU);c.fill();}
 c.fillStyle='rgba(0,0,0,.12)';c.fillRect(-5,bot-1.4,10,1.4);
 c.restore();
 if(L.st==='tank'){c.fillStyle=L.skin;c.fillRect(-4.1,top-.4,1.6,2.2);c.fillRect(2.5,top-.4,1.6,2.2);}
 if(dir===0){if(L.st==='polo'||L.badge){c.fillStyle=L.collar||shade(L.shirt,.35);c.beginPath();c.moveTo(-2.3,top-.5);c.lineTo(0,top+1.6);c.lineTo(2.3,top-.5);c.lineTo(1.2,top+1.4);c.lineTo(0,top+2.4);c.lineTo(-1.2,top+1.4);c.closePath();c.fill();}
  if(L.badge){c.fillStyle='#ffd23a';rr(c,-3,top+3.1,2.4,1.6,.5);c.fill();}
  if(L.acc==='backpack'){c.strokeStyle=shade(L.bal,-.25);c.lineWidth=1;c.beginPath();c.moveTo(-2.7,top-.2);c.lineTo(-2.4,top+5);c.moveTo(2.7,top-.2);c.lineTo(2.4,top+5);c.stroke();}
  if(L.acc==='camera'){c.strokeStyle='#2a2a30';c.lineWidth=.7;c.beginPath();c.moveTo(-3,top);c.lineTo(1.5,top+5.2);c.stroke();rr(c,.2,top+4.4,3.6,2.6,.6);personShape(c,'#2e2e36',OUTP,.6);c.fillStyle='#8fc8ff';c.beginPath();c.arc(2,top+5.7,.75,0,TAU);c.fill();}}
 // arms
 const sk=L.skin,sleeve=L.st==='tank'?L.skin:L.shirt;
 const arm=(side,hx,hy,item)=>{const sx=side*4,sy=top+1;limb(c,sx,sy,hx,hy,2.3,sk);limb(c,sx,sy,lerp(sx,hx,.36),lerp(sy,hy,.36),2.55,sleeve);c.fillStyle=sk;c.beginPath();c.arc(hx,hy,1.25,0,TAU);c.fill();};
 if(putt){const f=frame===6;arm(-1,-.4,hipY+.4);arm(1,.6,hipY+.6);const hx=.2,hy=hipY+.6,ex=f?5.4:-2.2,ey=-.6;c.strokeStyle='#c9d0dc';c.lineWidth=.9;c.lineCap='round';c.beginPath();c.moveTo(hx,hy);c.lineTo(ex,ey);c.stroke();c.strokeStyle='#5a6070';c.lineWidth=1.6;c.beginPath();c.moveTo(ex-1.2,ey+.2);c.lineTo(ex+1.2,ey+.2);c.stroke();}
 else if(sweep||L.tool==='broom'&&!walk&&!sit){arm(-1,1.6,hipY-1);arm(1,3.2,hipY+1.2);const sw=sweep?Math.sin(frame)*1.2:0;c.strokeStyle='#8a5a2a';c.lineWidth=1.2;c.beginPath();c.moveTo(1,top+1);c.lineTo(6+sw,-1);c.stroke();rr(c,4+sw,-2.2,5.2,2.4,.8);personShape(c,'#e3bd55',OUTP,.6);}
 else if(frame===9){arm(-1,-5.1,hipY);arm(1,6.6,top-4.5);}
 else if(frame===10){arm(-1,-7.3,top-6);arm(1,7.3,top-6);}
 else if(sit){arm(-1,-2.6,hipY+.4);arm(1,2.6,hipY+.4);}
 else{const sw=walk?ph*1.25:0;arm(-1,-5.1-sw*.6,hipY-.2+(walk?Math.abs(sw)*.2:0));
  if(L.acc==='balloon'){arm(1,4.6,top-2.4);c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=.45;c.beginPath();c.moveTo(4.6,top-2.6);c.quadraticCurveTo(7.4,top-9,6.6,top-15.2);c.stroke();c.fillStyle=L.bal;c.beginPath();c.ellipse(6.6,top-19.4,3.6,4.3,0,0,TAU);personShape(c,L.bal,OUTP,.6);c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(5.4,top-20.8,.9,1.4,-.4,0,TAU);c.fill();}
  else if(L.acc==='icecream'){arm(1,4.4,top+3.2);c.fillStyle='#e8a54a';c.beginPath();c.moveTo(3.2,top+2.6);c.lineTo(5.6,top+2.6);c.lineTo(4.4,top+6);c.closePath();c.fill();c.fillStyle=L.bal==='#2f8df2'?'#ff9ad0':'#fff1c4';c.beginPath();c.arc(4.4,top+1.9,1.55,0,TAU);c.fill();}
  else if(L.tool==='wrench'){arm(1,5+sw*.6,hipY-.2);c.strokeStyle='#9aa3b0';c.lineWidth=1.3;c.beginPath();c.moveTo(5+sw*.6,hipY-.5);c.lineTo(6.6+sw*.6,hipY+3);c.stroke();}
  else if(L.tool==='broom'){arm(1,4.6+sw*.6,hipY-.6);c.strokeStyle='#8a5a2a';c.lineWidth=1.1;c.beginPath();c.moveTo(4.8,top-3);c.lineTo(6.4,-1.5);c.stroke();rr(c,4.4,-2.6,4.4,2.2,.8);personShape(c,'#e3bd55',OUTP,.5);}
  else arm(1,5.1+sw*.6,hipY-.2+(walk?Math.abs(sw)*.2:0));
  if(L.acc==='bag'&&dir===0){rr(c,3.4,hipY-2.6,3.4,3.4,.8);personShape(c,shade(L.bal,-.1),OUTP,.6);}}
 // neck and head
 c.fillStyle=shade(sk,-.12);c.fillRect(-1.25,top-2.4,2.5,2.6);
 drawHead(c,L,0,hy,hr,dir);
 c.restore();
}
function drawHead(c,L,x,y,r,dir){
 const sk=L.skin,hc=L.hair,hs=L.hs;
 // hair behind the head
 if(hs==='long'||hs==='pony'&&dir===1){c.fillStyle=hc;rr(c,x-r-.6,y-1,r*2+1.2,r+5.4,2.5);c.fill();}
 if(hs==='curly'||hs==='afro'){const R=hs==='afro'?r*1.42:r*1.22;blobUnion(c,[[x,y-.9,R],[x-r*.85,y+.6,R*.62],[x+r*.85,y+.6,R*.62]],hc,.8,OUTP);}
 if(hs==='pony'&&dir===0){c.fillStyle=hc;c.beginPath();c.ellipse(x+r+.9,y+1.5,1.9,3.8,-.25,0,TAU);c.fill();c.fillStyle=shade(L.shirt,.2);c.fillRect(x+r-.1,y-1.4,1.6,1.1);}
 if(hs==='bun'){ell(c,x,y-r-.9,2.6,2.2,hc,OUTP,.7);}
 // ears
 if(dir===0){ell(c,x-r+.2,y+.4,1.3,1.55,shade(sk,-.06),OUTP,.6);ell(c,x+r-.2,y+.4,1.3,1.55,shade(sk,-.06),OUTP,.6);}
 // head
 c.beginPath();c.arc(x,y,r,0,TAU);const g=c.createRadialGradient(x-r*.35,y-r*.45,r*.1,x,y,r*1.05);g.addColorStop(0,shade(sk,.16));g.addColorStop(.7,sk);g.addColorStop(1,shade(sk,-.12));personShape(c,g);
 if(dir===0){
  // face
  if(L.beard){c.fillStyle=hc;c.beginPath();c.moveTo(x-r+.4,y-.2);c.quadraticCurveTo(x-r+.6,y+r*.95,x,y+r+.5);c.quadraticCurveTo(x+r-.6,y+r*.95,x+r-.4,y-.2);c.lineTo(x+r-1.4,y+.4);c.quadraticCurveTo(x,y+r*.55,x-r+1.4,y+.4);c.closePath();c.fill();c.fillRect(x-1.6,y+1.25,3.2,.85);}
  c.fillStyle='#292538';const ey=y-.19;c.beginPath();c.ellipse(x-1.85,ey,.72,.98,0,0,TAU);c.ellipse(x+1.85,ey,.72,.98,0,0,TAU);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(x-2.05,ey-.35,.28,0,TAU);c.arc(x+1.65,ey-.35,.28,0,TAU);c.fill();
  c.fillStyle='rgba(255,110,120,.28)';c.beginPath();c.arc(x-3.1,y+1.5,1,0,TAU);c.arc(x+3.1,y+1.5,1,0,TAU);c.fill();
  c.strokeStyle=L.beard?'#fff':'rgba(90,40,30,.85)';c.lineWidth=.6;c.beginPath();c.arc(x,y+1.45,1.25,.25,Math.PI-.25);c.stroke();
  if(L.glasses==='glasses'){c.strokeStyle='#2a2a30';c.lineWidth=.5;c.strokeRect(x-3,ey-1,2.3,1.9);c.strokeRect(x+.7,ey-1,2.3,1.9);}
  else if(L.glasses==='shades'){c.fillStyle='#1a1d26';rr(c,x-3.2,ey-1.05,2.6,2,.7);c.fill();rr(c,x+.6,ey-1.05,2.6,2,.7);c.fill();c.fillRect(x-.7,ey-.6,1.4,.5);}
 }
 // hair on top
 const H=hc;c.fillStyle=H;
 if(dir===1&&hs!=='bald'&&hs!=='buzz'){c.beginPath();c.arc(x,y,r+.35,Math.PI*.92,Math.PI*2.08);c.lineTo(x+r,y+r*.7);c.quadraticCurveTo(x,y+r*1.1,x-r,y+r*.7);c.closePath();c.fill();}
 switch(hs){
  case'short':case'long':case'pony':case'bun':c.beginPath();c.arc(x,y-.3,r+.35,Math.PI*1.03,Math.PI*1.97);c.quadraticCurveTo(x+r*.2,y-r*.35,x-r*.4,y-r*.15);c.quadraticCurveTo(x-r*.85,y-r*.2,x-r-.3,y+.2);c.closePath();c.fill();
   if(hs==='long'&&dir===0){rr(c,x-r-.7,y-1.6,2.3,r+3.6,1.1);c.fill();rr(c,x+r-1.6,y-1.6,2.3,r+3.6,1.1);c.fill();}break;
  case'spiky':c.beginPath();c.moveTo(x-r-.3,y);for(let k=0;k<=6;k++){const a=Math.PI+k/6*Math.PI,rr2=k%2?r+2.2:r+.3;c.lineTo(x+Math.cos(a)*rr2,y-.6+Math.sin(a)*rr2);}c.lineTo(x+r+.3,y);c.quadraticCurveTo(x,y-r*.5,x-r-.3,y);c.fill();break;
  case'curly':case'afro':c.beginPath();c.arc(x,y-.6,r+.5,Math.PI*1.04,Math.PI*1.96);c.quadraticCurveTo(x,y-r*.42,x-r-.3,y-.1);c.fill();break;
  case'buzz':c.globalAlpha=.88;c.beginPath();c.arc(x,y-.2,r+.15,Math.PI*1.06,Math.PI*1.94);c.quadraticCurveTo(x,y-r*.62,x-r,y-.6);c.fill();c.globalAlpha=1;break;
 }
 // hats
 if(L.hat){const hc2=L.hat.c,t=L.hat.t;
  if(t==='cap'){c.beginPath();c.arc(x,y-.9,r+.45,Math.PI,TAU);c.closePath();personShape(c,hc2,OUTP,.7);if(dir===0){c.beginPath();c.ellipse(x+.6,y-1.1,r*.95,1.5,0,0,Math.PI);personShape(c,shade(hc2,-.18),OUTP,.6);}else{c.fillStyle=shade(hc2,-.2);c.fillRect(x-1.6,y-1.3,3.2,1);}c.fillStyle=shade(hc2,.3);c.beginPath();c.arc(x,y-r-1.1,.6,0,TAU);c.fill();}
  else if(t==='sunhat'){ell(c,x,y-1.6,r+3.6,2.4,shade(hc2,.1),OUTP,.6);c.beginPath();c.arc(x,y-1.8,r*.82,Math.PI,TAU);c.closePath();personShape(c,hc2,OUTP,.6);c.fillStyle=shade(hc2,-.3);c.fillRect(x-r*.82,y-2.6,r*1.64,.9);}
  else if(t==='visor'){c.fillStyle=hc2;c.fillRect(x-r,y-2.4,r*2,1.4);if(dir===0){c.beginPath();c.ellipse(x,y-1.2,r*.9,1.4,0,0,Math.PI);personShape(c,shade(hc2,-.15),OUTP,.6);}}
  else if(t==='beanie'){c.beginPath();c.arc(x,y-1,r+.4,Math.PI,TAU);c.closePath();personShape(c,hc2,OUTP,.6);c.fillStyle=shade(hc2,-.2);c.fillRect(x-r-.4,y-1.8,r*2+.8,1.6);ell(c,x,y-r-1.6,1.4,1.4,'#ffffff',OUTP,.5);}
  else if(t==='bucket'){c.beginPath();c.moveTo(x-r-1.8,y-.6);c.lineTo(x-r*.7,y-r-.6);c.lineTo(x+r*.7,y-r-.6);c.lineTo(x+r+1.8,y-.6);c.closePath();personShape(c,hc2,OUTP,.6);}
 }
}
function drawMascot(c,L,frame,dir){
 const walk=frame<4,ph=walk?[0,1,0,-1][frame]:0;
 for(const side of[-1,1]){const sw=side*ph;limb(c,side*2,-10,side*2+sw*.9,-1.2,3.2,'#1f6fd0');ell(c,side*2+sw*.9+.3*side,-.6,2.3,1.3,'#ffffff',OUTP,.7);}
 rr(c,-5.4,-19,10.8,10.5,4);const g=c.createLinearGradient(-5,0,5,0);g.addColorStop(0,'#4aa6ff');g.addColorStop(1,'#1f6fd0');personShape(c,g);
 c.fillStyle='#ffd23a';c.beginPath();c.arc(0,-14,1.6,0,TAU);c.fill();
 for(const side of[-1,1]){const sw=walk?side*ph:0;limb(c,side*5,-17,side*7.2,-11-sw,2.6,'#2f8df2');ell(c,side*7.2,-11-sw,1.7,1.7,'#ffffff',OUTP,.6);}
 c.beginPath();c.arc(0,-27,8.3,0,TAU);const gg=c.createRadialGradient(-3,-31,1,0,-27,8.6);gg.addColorStop(0,'#ffffff');gg.addColorStop(.75,'#eef1f6');gg.addColorStop(1,'#c3cad6');personShape(c,gg);
 c.fillStyle='rgba(140,150,170,.45)';for(const[dx,dy]of[[-4,-30],[0,-32.5],[4,-30],[-5.5,-26],[5.5,-26],[-2,-23],[2.4,-23.2],[0,-28]]){if(dir===0&&dy>-29&&Math.abs(dx)<4)continue;c.beginPath();c.arc(dx,dy,.85,0,TAU);c.fill();}
 if(dir===0){c.fillStyle='#1a1a2a';c.beginPath();c.ellipse(-2.6,-27.5,1.05,1.4,0,0,TAU);c.ellipse(2.6,-27.5,1.05,1.4,0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-2.9,-28,.4,0,TAU);c.arc(2.3,-28,.4,0,TAU);c.fill();
  c.strokeStyle='#1a1a2a';c.lineWidth=.9;c.beginPath();c.arc(0,-25,2.6,.25,Math.PI-.25);c.stroke();c.fillStyle='rgba(255,110,130,.35)';c.beginPath();c.arc(-4.6,-24.8,1.2,0,TAU);c.arc(4.6,-24.8,1.2,0,TAU);c.fill();}
 c.beginPath();c.arc(0,-34.6,3.6,Math.PI,TAU);c.closePath();personShape(c,'#e5483e',OUTP,.6);c.fillStyle='#b92e26';c.fillRect(-3.6,-35,7.2,.9);
}

/* ============================== PETS ============================== */
// Side view, facing right, feet at y=0. frame 0..3 walk, 4 sit.
function petLegs(c,B,cat,frame,bodyY,len,w,dark){
 const p=frame*Math.PI/2,A=.42;const legs=[[cat?-5.4:-6.2,-Math.sin(p)*A,true],[cat?5.2:5.6,Math.sin(p)*A,true],[cat?-6.6:-7.4,Math.sin(p)*A,false],[cat?4:4.4,-Math.sin(p)*A,false]];
 return legs.map(([x,a,far])=>({x,a,far}));}
function pawCol(B,cat){return B.points?B.points:B.bib||B.blaze&&!cat||B.collarWhite?'#ffffff':B.coat2||B.coat;}
function drawPetSide(c,kind,B,frame,collar){
 const cat=kind==='cat',sit=frame===4,s=(B.size||1)*(cat?.92:1);c.save();c.scale(s,s);
 const legLen=(cat?8.6:8)*(B.legs||1),bodyY=-(legLen+(cat?4.2:4.8)),coat=B.coat,dk=shade(coat,-.22),out='rgba(30,18,16,.65)';
 ell(c,0,0,cat?8:10,2.8,'rgba(10,24,14,.26)',null);
 const tailBase=[cat?-8:-9.2,bodyY-1.6];
 const drawTail=()=>{const[tx,ty]=tailBase;const wag=Math.sin(frame*1.9)*1.6;c.lineCap='round';c.lineJoin='round';
  const stroke=(w,col,path)=>{c.strokeStyle=out;c.lineWidth=w+1.4;c.beginPath();path();c.stroke();c.strokeStyle=col;c.lineWidth=w;c.beginPath();path();c.stroke();};
  const t=cat?'cat':B.tail;const tc=B.points||coat;
  if(t==='cat'){const w=B.fluffy?4.2:2.5;stroke(w,tc,()=>{c.moveTo(tx,ty);c.bezierCurveTo(tx-6,ty+1,tx-8+wag*.4,ty-8,tx-5+wag,ty-13);});if(B.stripe){c.strokeStyle=B.stripe;c.lineWidth=1.1;for(const k of[.35,.6,.85]){const px=tx-6*k-1,py=ty-11*k;c.beginPath();c.moveTo(px-1.4,py+.6);c.lineTo(px+1.4,py-.4);c.stroke();}}}
  else if(t==='plume'){stroke(3.2,coat,()=>{c.moveTo(tx,ty);c.quadraticCurveTo(tx-6,ty-2,tx-9+wag*.5,ty-7+wag*.3);});c.strokeStyle=B.coat2||shade(coat,.2);c.lineWidth=1.6;c.beginPath();c.moveTo(tx-1,ty+1);c.quadraticCurveTo(tx-6,ty+.5,tx-9.5+wag*.5,ty-5+wag*.3);c.stroke();}
  else if(t==='otter'){stroke(3,coat,()=>{c.moveTo(tx,ty);c.quadraticCurveTo(tx-5,ty+.5,tx-9+wag*.4,ty-3+wag*.4);});}
  else if(t==='whip'){stroke(2,coat,()=>{c.moveTo(tx,ty);c.quadraticCurveTo(tx-5,ty-1,tx-8+wag*.5,ty-6+wag*.3);});}
  else if(t==='flag'){stroke(2.2,coat,()=>{c.moveTo(tx,ty);c.quadraticCurveTo(tx-3,ty-3,tx-3.6+wag*.6,ty-9);});ell(c,tx-3.6+wag*.6,ty-9.4,1.3,1.6,'#ffffff',null);}
  else if(t==='stub'){ell(c,tx-.6,ty-.6,1.8,1.5,coat,out,.8);}
  else if(t==='curl'){stroke(B.id==='husky'?3.4:2.6,coat,()=>{c.moveTo(tx,ty);c.bezierCurveTo(tx-4,ty-2,tx-4.5,ty-7,tx-1+wag*.3,ty-6.4);});if(B.id==='husky'){c.strokeStyle='#f4f6fa';c.lineWidth=1.2;c.beginPath();c.moveTo(tx-2.2,ty-5.6);c.quadraticCurveTo(tx-3.6,ty-6.8,tx-1+wag*.3,ty-6.6);c.stroke();}}
  else if(t==='brush'){stroke(3.4,coat,()=>{c.moveTo(tx,ty);c.quadraticCurveTo(tx-6,ty+1,tx-8+wag*.4,ty+3.6);});c.strokeStyle=B.saddle||dk;c.lineWidth=1.5;c.beginPath();c.moveTo(tx-1,ty-.5);c.quadraticCurveTo(tx-6,ty,tx-8+wag*.4,ty+2.6);c.stroke();}
  else if(t==='pom'){stroke(1.4,coat,()=>{c.moveTo(tx,ty);c.lineTo(tx-3,ty-4+wag*.3);});blobUnion(c,[[tx-3.6,ty-5.4+wag*.3,2.4]],coat,.8,out);}};
 const bodyPath=()=>{c.beginPath();if(sit){c.ellipse(-1.5,bodyY-1.8,cat?5:6.4,cat?5.8:6.2,-.9,0,TAU);}else c.ellipse(0,bodyY,cat?8.4:B.legs<.7?10.6:9.4,cat?4.3:5.1,0,0,TAU);};
 // far legs
 const legs=petLegs(c,B,cat,frame,bodyY,legLen);
 const leg=(x,a,far,len,w)=>{c.save();c.translate(x,bodyY+(cat?2:2.4));c.rotate(a);const col=far?shade(coat,-.18):coat;rr(c,-w/2,-1,w,len+1,w/2);c.fillStyle=col;c.fill();c.strokeStyle=out;c.lineWidth=.8;c.stroke();
  c.fillStyle=far?shade(pawCol(B,cat),-.15):pawCol(B,cat);if(pawCol(B,cat)!==coat||B.points){rr(c,-w/2,len-2.4,w,3,w/2);c.fill();}c.restore();};
 if(sit){
  drawTail();
  // haunch, chest and straight front legs
  c.save();bodyPath();const gb=c.createLinearGradient(0,bodyY-8,0,bodyY+5);gb.addColorStop(0,B.coat2||shade(coat,.1));gb.addColorStop(1,coat);c.fillStyle=gb;c.fill();c.strokeStyle=out;c.lineWidth=.9;c.stroke();c.clip();petCoat(c,B,cat,-1.5,bodyY-1.8,7);c.restore();
  ell(c,-3.6,-3,cat?3.6:4.4,3,shade(coat,-.05),out,.8);ell(c,-.6,-.7,2.6,1.2,pawCol(B,cat),out,.6);
  for(const x of[2.6,4.6]){rr(c,x-1.2,bodyY+1,2.4,-bodyY-1,1.2);c.fillStyle=x>3?coat:shade(coat,-.15);c.fill();c.strokeStyle=out;c.lineWidth=.8;c.stroke();ell(c,x+.3,-.6,1.6,1,pawCol(B,cat),out,.6);}
  if(cat&&!B.fluffy){c.strokeStyle=coat;c.lineWidth=2.2;c.lineCap='round';}
 }else{
  for(const l of legs)if(l.far)leg(l.x,l.a,true,legLen,cat?2.1:2.6);
  drawTail();
  c.save();bodyPath();const gb=c.createLinearGradient(0,bodyY-5,0,bodyY+5);gb.addColorStop(0,B.coat2||shade(coat,.12));gb.addColorStop(.55,coat);gb.addColorStop(1,shade(coat,-.1));c.fillStyle=gb;c.fill();c.strokeStyle=out;c.lineWidth=.9;c.stroke();c.clip();
  c.fillStyle=B.belly;c.beginPath();c.ellipse(1,bodyY+4.2,8,3,0,0,TAU);c.fill();petCoat(c,B,cat,0,bodyY,9);c.restore();
  for(const l of legs)if(!l.far)leg(l.x,l.a,false,legLen,cat?2.2:2.8);
 }
 // neck + head
 const hx=sit?(cat?4.2:5):(cat?8.2:9.2),hy=sit?bodyY-(cat?8.6:8.4):bodyY-(cat?5.2:5.6),hr=cat?4.5:(B.muzzle==='flat'?5:4.9);
 c.beginPath();c.ellipse(lerp(hx,sit?1:6,.45),lerp(hy,bodyY,.5),3.4,4.6,-.6,0,TAU);c.fillStyle=coat;c.fill();
 if(B.belly&&(B.blaze||B.bib||B.collarWhite||B.id==='husky')){c.fillStyle=B.belly;c.beginPath();c.ellipse(lerp(hx,6,.3)+1,lerp(hy,bodyY,.55)+1.4,2.2,3.4,-.5,0,TAU);c.fill();}
 drawPetHeadSide(c,kind,B,hx,hy,hr,frame,out);
 // collar: a short band across the neck with a tag hanging at the throat
 const nbx=sit?1:6,nby=bodyY-1,ncx=lerp(hx,nbx,.4),ncy=lerp(hy,nby,.4)+.4,ang=Math.atan2(hy-nby,hx-nbx),qx=-Math.sin(ang),qy=Math.cos(ang),NL=cat?2.5:2.9;
 const ax=ncx-qx*NL,ay=ncy-qy*NL,bx=ncx+qx*NL,by=ncy+qy*NL;c.lineCap='round';c.strokeStyle=out;c.lineWidth=2.5;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();c.strokeStyle=collar;c.lineWidth=1.45;c.stroke();
 const[tx2,ty2]=ay>by?[ax,ay]:[bx,by];ell(c,tx2+.3,ty2+1.1,.95,1.05,'#ffd23a','rgba(120,80,0,.6)',.45);
 c.restore();
}
function petCoat(c,B,cat,cx,cy,R){
 if(B.spots){const r=mulberry32(7);c.fillStyle=B.spots;for(let i=0;i<11;i++){c.beginPath();c.arc(cx-R+r()*R*2,cy-4+r()*7,.7+r()*.9,0,TAU);c.fill();}}
 if(B.saddle){c.fillStyle=B.saddle;c.beginPath();c.ellipse(cx-1,cy-4.2,R*.75,3.6,0,0,TAU);c.fill();}
 if(B.stripe){c.strokeStyle=B.stripe;c.lineWidth=1.1;c.lineCap='round';for(let k=-3;k<=3;k++){const x=cx+k*2.3;c.beginPath();c.moveTo(x-.8,cy-5);c.quadraticCurveTo(x+.6,cy-2,x-.2,cy+.4);c.stroke();}}
 if(B.patch1){c.fillStyle=B.patch1;c.beginPath();c.ellipse(cx-3,cy-2.4,3.6,2.6,.3,0,TAU);c.fill();c.fillStyle=B.patch2;c.beginPath();c.ellipse(cx+3,cy-3,2.6,2.2,-.2,0,TAU);c.fill();c.beginPath();c.ellipse(cx-6.4,cy-.4,1.6,1.4,0,0,TAU);c.fill();}
 if(B.points){const g=c.createLinearGradient(cx-R,0,cx-R*.3,0);g.addColorStop(0,rgba(B.points,.8));g.addColorStop(1,rgba(B.points,0));c.fillStyle=g;c.fillRect(cx-R,cy-6,R,12);}
 if(B.fluffy){c.fillStyle=B.coat2||'#fff';for(let i=0;i<8;i++){c.beginPath();c.arc(cx-R+1+i*R/3.6,cy-3.6+(i%2)*1.2,1.6,0,TAU);c.fill();}}
}
function drawPetHeadSide(c,kind,B,hx,hy,hr,frame,out){
 const cat=kind==='cat',coat=B.coat,dk=shade(coat,-.25);
 // ears behind the head
 const earCol=B.points||(B.mask==='pug'?'#2c2426':B.ear==='flop'||B.ear==='long'?shade(coat,-.12):coat);
 if(cat||B.ear==='prick'||B.ear==='tall'||B.ear==='semi'){const H=cat?5.4:B.ear==='tall'?7.2:6.2;c.beginPath();c.moveTo(hx-2.6,hy-hr*.55);c.lineTo(hx-1.4,hy-hr-H*.82);c.lineTo(hx+1.2,hy-hr*.75);c.closePath();c.fillStyle=earCol;c.fill();c.strokeStyle=out;c.lineWidth=.8;c.stroke();
  c.fillStyle=cat?'#ffb3c0':shade(earCol,.25);c.beginPath();c.moveTo(hx-1.9,hy-hr*.7);c.lineTo(hx-1.3,hy-hr-H*.55);c.lineTo(hx+.3,hy-hr*.8);c.closePath();c.fill();
  if(B.ear==='semi'){c.fillStyle=earCol;c.beginPath();c.moveTo(hx-1.6,hy-hr-H*.55);c.lineTo(hx+1.4,hy-hr-H*.25);c.lineTo(hx-.6,hy-hr-H*.2);c.closePath();c.fill();}}
 // head
 c.beginPath();c.arc(hx,hy,hr,0,TAU);const g=c.createRadialGradient(hx-hr*.3,hy-hr*.4,hr*.1,hx,hy,hr*1.1);g.addColorStop(0,B.coat2||shade(coat,.15));g.addColorStop(1,coat);c.fillStyle=g;c.fill();c.strokeStyle=out;c.lineWidth=.9;c.stroke();
 if(B.points){c.save();c.beginPath();c.arc(hx,hy,hr,0,TAU);c.clip();const pg=c.createRadialGradient(hx+hr*.6,hy+hr*.2,0,hx+hr*.6,hy+hr*.2,hr*1.1);pg.addColorStop(0,B.points);pg.addColorStop(1,rgba(B.points,0));c.fillStyle=pg;c.fillRect(hx-hr,hy-hr,hr*2,hr*2);c.restore();}
 if(B.mask==='husky'){c.fillStyle='#f4f6fa';c.beginPath();c.ellipse(hx+1.4,hy+1.4,hr*.72,hr*.6,0,0,TAU);c.fill();}
 if(B.patch2&&cat){c.fillStyle=B.patch1;c.beginPath();c.arc(hx-1.6,hy-1.6,2.2,0,TAU);c.fill();}
 if(B.stripe){c.strokeStyle=B.stripe;c.lineWidth=.9;for(const k of[-1.6,0,1.6]){c.beginPath();c.moveTo(hx+k-.4,hy-hr+.4);c.lineTo(hx+k+.2,hy-hr+2.4);c.stroke();}}
 // muzzle
 const ml=B.muzzle==='long'?3.9:B.muzzle==='mid'?3:B.muzzle==='flat'?1.6:2,mx=hx+hr*.62+ml*.45,my=hy+(cat?1.3:1.6);
 const mcol=B.mask==='pug'||B.mask==='shepherd'?'#2c2426':B.points?B.points:B.blaze||B.bib||B.collarWhite||B.mask==='husky'?'#ffffff':cat?shade(coat,.12):B.coat2||shade(coat,.15);
 c.beginPath();c.ellipse(mx,my,cat?2.2:ml*.8+1.4,cat?1.9:2.5,0,0,TAU);c.fillStyle=mcol;c.fill();c.strokeStyle=out;c.lineWidth=.7;c.stroke();
 if(B.blaze){c.fillStyle='#ffffff';c.beginPath();c.moveTo(hx+.6,hy-hr+.6);c.quadraticCurveTo(hx+2.6,hy-.5,mx-1,my-1.6);c.lineTo(mx-2.4,my-.6);c.quadraticCurveTo(hx+1,hy-.4,hx-.6,hy-hr+.8);c.closePath();c.fill();}
 const nx=mx+(cat?1.8:ml*.8+1),ny=my-(cat?.5:.9);ell(c,nx,ny,cat?.9:1.35,cat?.7:1.05,cat?'#ff8fa3':B.nose||'#241a18',null);
 c.strokeStyle='rgba(40,20,20,.7)';c.lineWidth=.55;c.beginPath();c.moveTo(nx-.4,ny+.9);c.quadraticCurveTo(nx-1.2,my+2,mx-.6,my+1.6);c.stroke();
 if(!cat&&frame!==4&&B.muzzle!=='flat'){c.fillStyle='#ff7f95';c.beginPath();c.ellipse(mx+.6,my+2.3,1,1.4,.3,0,Math.PI);c.fill();}
 if(cat){c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=.35;for(const dy of[-.4,.5]){c.beginPath();c.moveTo(mx+1,my+dy);c.lineTo(mx+4.2,my+dy-.6+dy*.6);c.stroke();}}
 // eye
 const ex=hx+hr*.3,ey=hy-hr*.22;ell(c,ex,ey,cat?1.15:1,cat?1.25:1.1,cat?(B.eye||'#86c64a'):'#1e1612',null);if(cat){c.fillStyle='#111';c.beginPath();c.ellipse(ex+.1,ey,.35,1,0,0,TAU);c.fill();}
 c.fillStyle='#fff';c.beginPath();c.arc(ex-.3,ey-.45,.32,0,TAU);c.fill();
 if(B.mask==='husky'){c.fillStyle='#4fb3ff';c.beginPath();c.arc(ex,ey,.55,0,TAU);c.fill();}
 // ears in front
 if(!cat&&(B.ear==='flop'||B.ear==='long')){const L=B.ear==='long'?6.2:4.6;c.save();c.translate(hx-1.6,hy-hr*.55);c.rotate(.18);c.beginPath();c.ellipse(0,L*.5,2.3,L*.62,0,0,TAU);c.fillStyle=earCol;c.fill();c.strokeStyle=out;c.lineWidth=.8;c.stroke();c.restore();}
 if(!cat&&B.ear==='button'){c.beginPath();c.moveTo(hx-2.6,hy-hr*.6);c.lineTo(hx-.4,hy-hr-1.2);c.lineTo(hx+.6,hy-hr*.4);c.closePath();c.fillStyle=earCol;c.fill();c.strokeStyle=out;c.lineWidth=.7;c.stroke();}
 if(!cat&&B.ear==='poodle'){blobUnion(c,[[hx-1.8,hy+.6,2.4],[hx-2.2,hy+3,2.2],[hx-1.6,hy-1.6,2]],B.coat2||coat,.8,out);blobUnion(c,[[hx-.4,hy-hr-.6,2.6],[hx+1.8,hy-hr,2]],B.coat2||coat,.8,out);}
 if(B.fluffy&&cat){c.fillStyle=B.belly;for(let k=0;k<5;k++){c.beginPath();c.arc(hx-hr*.6+k*.6,hy+hr*.8+(k%2)*.6,1.3,0,TAU);c.fill();}}
}
// Front-facing portrait into a 100x100 box (center ~50,56)
function drawPetFace(c,kind,B,collar){
 const cat=kind==='cat',coat=B.coat,out='rgba(40,22,20,.75)',lw=1.6;
 const fill=(col,st=out,w=lw)=>{c.fillStyle=col;c.fill();if(st){c.strokeStyle=st;c.lineWidth=w;c.lineJoin='round';c.stroke();}};
 // body / chest
 c.beginPath();c.ellipse(50,104,34,26,0,Math.PI,TAU);c.closePath();fill(B.bib||B.collarWhite||B.blaze&&!cat?'#ffffff':B.belly||coat);
 c.beginPath();c.ellipse(50,104,34,26,0,Math.PI,TAU);c.closePath();c.save();c.clip();c.fillStyle=coat;c.beginPath();c.ellipse(21,98,11,30,.2,0,TAU);c.ellipse(79,98,11,30,-.2,0,TAU);c.fill();c.restore();
 // collar
 c.beginPath();c.ellipse(50,80,24,7,0,0,Math.PI);c.lineTo(26,76);c.ellipse(50,76,24,6,0,Math.PI,0,true);c.closePath();fill(collar,out,1.2);
 c.beginPath();c.arc(50,88,cat?4.2:4.8,0,TAU);fill(cat?'#ffd23a':'#ffd23a','rgba(120,80,0,.7)',1);if(cat){c.fillStyle='rgba(120,80,0,.7)';c.fillRect(49.3,88,1.4,3);}
 const earC=B.points||(B.mask==='pug'?'#2c2426':shade(coat,B.ear==='flop'||B.ear==='long'?-.14:0));
 // ears (behind head)
 const tri=(pts,col,inner)=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]);c.quadraticCurveTo(pts[1][0],pts[1][1],pts[2][0],pts[2][1]);c.lineTo(pts[3][0],pts[3][1]);c.closePath();fill(col);if(inner){c.beginPath();c.moveTo(lerp(pts[0][0],pts[3][0],.2),lerp(pts[0][1],pts[3][1],.2)+2);c.quadraticCurveTo(pts[1][0],pts[1][1]+6,lerp(pts[2][0],pts[3][0],.1),pts[2][1]+8);c.lineTo(lerp(pts[3][0],pts[0][0],.25),pts[3][1]);c.closePath();c.fillStyle=inner;c.fill();}};
 if(cat){for(const sd of[-1,1]){tri([[50+sd*12,22],[50+sd*22,6],[50+sd*30,5],[50+sd*34,36]],earC,'#ffb8c6');if(B.fluffy){c.strokeStyle=coat;c.lineWidth=1.4;c.beginPath();c.moveTo(50+sd*29,6);c.lineTo(50+sd*31,0);c.stroke();}}}
 else if(B.ear==='prick'||B.ear==='tall'||B.ear==='semi'){const T=B.ear==='tall'?-6:2;for(const sd of[-1,1]){tri([[50+sd*10,24],[50+sd*18,T],[50+sd*28,T-2],[50+sd*34,36]],earC,shade(earC,.35));if(B.ear==='semi'){c.beginPath();c.moveTo(50+sd*20,T+8);c.lineTo(50+sd*30,T+4);c.lineTo(50+sd*26,T+16);c.closePath();fill(earC);}}}
 // head
 const HW=cat?36:B.muzzle==='flat'?37:35,HH=cat?32:34,hy=48;
 c.beginPath();c.ellipse(50,hy,HW,HH,0,0,TAU);const hg=c.createRadialGradient(40,32,4,50,hy,HW*1.1);hg.addColorStop(0,B.coat2||shade(coat,.14));hg.addColorStop(1,coat);fill(hg);
 c.save();c.beginPath();c.ellipse(50,hy,HW,HH,0,0,TAU);c.clip();
 if(B.points){const pg=c.createRadialGradient(50,62,2,50,58,30);pg.addColorStop(0,B.points);pg.addColorStop(.7,rgba(B.points,.55));pg.addColorStop(1,rgba(B.points,0));c.fillStyle=pg;c.fillRect(0,0,100,100);}
 if(B.mask==='husky'){c.fillStyle='#f4f6fa';c.beginPath();c.moveTo(14,60);c.quadraticCurveTo(22,36,36,40);c.quadraticCurveTo(44,30,50,42);c.quadraticCurveTo(56,30,64,40);c.quadraticCurveTo(78,36,86,60);c.lineTo(86,90);c.lineTo(14,90);c.closePath();c.fill();}
 if(B.saddle&&B.id==='beagle'){c.fillStyle=shade(coat,-.05);}
 if(B.spots){const r=mulberry32(11);c.fillStyle=B.spots;let n=0;for(let i=0;i<60&&n<10;i++){const x=50+(r()-.5)*66,y=hy-30+r()*52,rad=1.6+r()*2.2;if(Math.hypot(x-36,y-44)<11||Math.hypot(x-64,y-44)<11||(Math.abs(x-50)<19&&y>50))continue;n++;c.beginPath();c.arc(x,y,rad,0,TAU);c.fill();}}
 if(B.patch1){c.fillStyle=B.patch1;c.beginPath();c.ellipse(30,34,16,13,.4,0,TAU);c.fill();c.fillStyle=B.patch2;c.beginPath();c.ellipse(70,30,13,11,-.3,0,TAU);c.fill();}
 if(B.stripe){c.strokeStyle=B.stripe;c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(42,18);c.lineTo(44,30);c.moveTo(50,15);c.lineTo(50,29);c.moveTo(58,18);c.lineTo(56,30);c.moveTo(15,46);c.lineTo(26,48);c.moveTo(16,54);c.lineTo(26,54);c.moveTo(85,46);c.lineTo(74,48);c.moveTo(84,54);c.lineTo(74,54);c.stroke();}
 if(B.blaze){c.fillStyle='#ffffff';c.beginPath();c.moveTo(46,14);c.quadraticCurveTo(50,12,54,14);c.lineTo(56,42);c.quadraticCurveTo(50,46,44,42);c.closePath();c.fill();}
 if(B.mask==='shepherd'){const sg=c.createLinearGradient(0,12,0,40);sg.addColorStop(0,'rgba(42,33,31,.92)');sg.addColorStop(1,'rgba(42,33,31,0)');c.fillStyle=sg;c.fillRect(0,0,100,40);c.fillStyle='rgba(42,33,31,.55)';c.beginPath();c.ellipse(36,46,9,8,0,0,TAU);c.ellipse(64,46,9,8,0,0,TAU);c.fill();}
 c.restore();
 if(B.fluffy&&!cat){blobUnion(c,[[50,14,13],[37,19,10],[63,19,10],[44,9,8],[56,9,8]],B.coat2||coat,lw,out);}
 if(B.fluffy&&cat){c.fillStyle=B.belly;for(let k=0;k<7;k++){const a=Math.PI*.15+k/6*Math.PI*.7;c.beginPath();c.moveTo(50+Math.cos(a)*30,hy+Math.sin(a)*24);c.lineTo(50+Math.cos(a+.13)*40,hy+Math.sin(a+.13)*31);c.lineTo(50+Math.cos(a+.26)*30,hy+Math.sin(a+.26)*24);c.closePath();c.fill();}}
 // floppy ears in front
 if(!cat&&(B.ear==='flop'||B.ear==='long')){const L=B.ear==='long'?34:26;for(const sd of[-1,1]){c.save();c.translate(50+sd*30,30);c.rotate(sd*-.18);c.beginPath();c.moveTo(0,-4);c.bezierCurveTo(sd*12,-2,sd*14,L*.7,sd*6,L);c.bezierCurveTo(sd*-2,L+3,sd*-6,L*.5,sd*-4,4);c.closePath();fill(earC);c.restore();}}
 if(!cat&&B.ear==='button'){for(const sd of[-1,1]){c.beginPath();c.moveTo(50+sd*14,20);c.quadraticCurveTo(50+sd*30,8,50+sd*36,22);c.quadraticCurveTo(50+sd*35,32,50+sd*27,30);c.quadraticCurveTo(50+sd*22,24,50+sd*14,26);c.closePath();fill(earC);}}
 if(!cat&&B.ear==='poodle'){for(const sd of[-1,1])blobUnion(c,[[50+sd*33,44,9],[50+sd*35,56,9],[50+sd*32,67,8]],B.coat2||coat,lw,out);}
 // muzzle
 const mcol=B.mask==='pug'||B.mask==='shepherd'?'#2c2426':B.points?B.points:cat?(B.bib||B.id==='white'?'#ffffff':shade(coat,.18)):B.blaze||B.collarWhite||B.mask==='husky'?'#ffffff':B.coat2||shade(coat,.16);
 if(cat){c.beginPath();c.ellipse(44,62,8,6.5,0,0,TAU);c.ellipse(56,62,8,6.5,0,0,TAU);fill(mcol,null);}
 else{c.beginPath();c.ellipse(50,63,B.muzzle==='flat'?14:17,B.muzzle==='flat'?11:13,0,0,TAU);fill(mcol,'rgba(40,22,20,.35)',1.2);}
 if(B.mask==='pug'){c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=1.2;c.beginPath();c.moveTo(40,36);c.quadraticCurveTo(50,32,60,36);c.moveTo(43,41);c.quadraticCurveTo(50,38,57,41);c.stroke();}
 // nose and mouth
 if(cat){c.beginPath();c.moveTo(46,56);c.lineTo(54,56);c.lineTo(50,60.5);c.closePath();fill('#ff8fa3','rgba(120,40,50,.6)',1);
  c.strokeStyle='rgba(60,30,30,.8)';c.lineWidth=1.3;c.beginPath();c.moveTo(50,60.5);c.lineTo(50,63);c.quadraticCurveTo(47,66.5,43.5,64.5);c.moveTo(50,63);c.quadraticCurveTo(53,66.5,56.5,64.5);c.stroke();
  c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=.9;for(const sd of[-1,1])for(const k of[-3,1,5]){c.beginPath();c.moveTo(50+sd*12,61+k*.6);c.lineTo(50+sd*30,57+k*1.6);c.stroke();}}
 else{c.beginPath();c.moveTo(42,55);c.quadraticCurveTo(50,51,58,55);c.quadraticCurveTo(58,61,50,63);c.quadraticCurveTo(42,61,42,55);c.closePath();fill(B.nose||'#241a18',null);c.fillStyle='rgba(255,255,255,.45)';c.beginPath();c.ellipse(46.5,55.4,3,1.5,-.2,0,TAU);c.fill();
  c.strokeStyle='rgba(40,20,20,.85)';c.lineWidth=1.5;c.beginPath();c.moveTo(50,63);c.lineTo(50,66);c.quadraticCurveTo(45,71,39,67);c.moveTo(50,66);c.quadraticCurveTo(55,71,61,67);c.stroke();
  c.beginPath();c.moveTo(45,68.5);c.quadraticCurveTo(50,80,55,68.5);c.closePath();fill('#ff7f95','rgba(150,40,60,.6)',1);c.strokeStyle='rgba(150,40,60,.5)';c.lineWidth=.9;c.beginPath();c.moveTo(50,70);c.lineTo(50,75);c.stroke();}
 // eyes
 const eye=(x,col)=>{c.beginPath();c.ellipse(x,44,cat?6.4:5.8,cat?7:6.4,0,0,TAU);fill(cat?col:'#2a1c16','rgba(30,16,14,.8)',1.2);
  if(cat||col!=='#2a1c16'&&!cat){if(!cat){c.beginPath();c.arc(x,44,3.6,0,TAU);c.fillStyle=col;c.fill();}c.fillStyle='#141012';c.beginPath();if(cat)c.ellipse(x,44,1.7,5.2,0,0,TAU);else c.arc(x,44,2,0,TAU);c.fill();}
  c.fillStyle='#fff';c.beginPath();c.arc(x-2,41,2,0,TAU);c.fill();c.beginPath();c.arc(x+2.2,46.6,.9,0,TAU);c.fill();};
 eye(36,cat?(B.eye||'#86c64a'):(B.eye||'#2a1c16'));eye(64,cat?(B.eye2||B.eye||'#86c64a'):(B.eye||'#2a1c16'));
 if(!cat){c.fillStyle='rgba(255,140,150,.3)';c.beginPath();c.arc(28,56,4.5,0,TAU);c.arc(72,56,4.5,0,TAU);c.fill();}
}

/* ============================== LION OAKS ============================== */
// Portrait into a 100x100 box: a friendly park founder with a short fade, neat beard and a red park polo.
function drawLionFace(c){
 const SK='#7a4a2b',SK2='#93603a',SKD='#4d2b18',HAIR='#141010',out='rgba(30,14,8,.85)',lw=1.5;
 const fill=(col,st=out,w=lw)=>{c.fillStyle=col;c.fill();if(st){c.strokeStyle=st;c.lineWidth=w;c.lineJoin='round';c.stroke();}};
 // shoulders: red polo with white collar
 c.beginPath();c.moveTo(6,100);c.quadraticCurveTo(8,80,26,74);c.quadraticCurveTo(50,68,74,74);c.quadraticCurveTo(92,80,94,100);c.closePath();
 const sg=c.createLinearGradient(0,70,0,100);sg.addColorStop(0,'#e5483e');sg.addColorStop(1,'#b8282a');fill(sg);
 c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.ellipse(26,82,12,5,-.3,0,TAU);c.fill();
 // neck
 c.beginPath();c.moveTo(39,62);c.lineTo(39,75);c.quadraticCurveTo(50,80,61,75);c.lineTo(61,62);c.closePath();fill(SKD,out,1.2);
 // collar
 c.beginPath();c.moveTo(34,70);c.lineTo(50,82);c.lineTo(42,90);c.lineTo(30,76);c.closePath();fill('#ffffff');c.beginPath();c.moveTo(66,70);c.lineTo(50,82);c.lineTo(58,90);c.lineTo(70,76);c.closePath();fill('#f1f1f1');
 c.fillStyle='#b8282a';c.fillRect(48.6,82,2.8,14);c.fillStyle='#fff';c.beginPath();c.arc(50,88,1.1,0,TAU);c.arc(50,93.5,1.1,0,TAU);c.fill();
 // name badge
 rr(c,62,86,20,9,2);fill('#ffd23a','rgba(110,70,0,.8)',1);c.font=`7px ${FONT_D}`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#6a3f00';c.fillText('LION',72,90.8);
 // ears
 for(const sd of[-1,1]){c.beginPath();c.ellipse(50+sd*27,44,5.5,8,sd*.15,0,TAU);fill(SK);c.fillStyle=SKD;c.beginPath();c.ellipse(50+sd*27.5,44.5,2.6,4.6,sd*.15,0,TAU);c.fill();}
 // head
 c.beginPath();c.moveTo(24,30);c.quadraticCurveTo(25,8,50,7);c.quadraticCurveTo(75,8,76,30);c.quadraticCurveTo(78,50,72,60);c.quadraticCurveTo(62,74,50,74);c.quadraticCurveTo(38,74,28,60);c.quadraticCurveTo(22,50,24,30);c.closePath();
 const hg=c.createRadialGradient(40,30,4,50,42,40);hg.addColorStop(0,SK2);hg.addColorStop(.6,SK);hg.addColorStop(1,'#62391f');fill(hg);
 // hair: short fade
 c.save();c.beginPath();c.moveTo(24,30);c.quadraticCurveTo(25,8,50,7);c.quadraticCurveTo(75,8,76,30);c.quadraticCurveTo(78,50,72,60);c.quadraticCurveTo(62,74,50,74);c.quadraticCurveTo(38,74,28,60);c.quadraticCurveTo(22,50,24,30);c.closePath();c.clip();
 c.beginPath();c.moveTo(20,36);c.quadraticCurveTo(22,4,50,3);c.quadraticCurveTo(78,4,80,36);c.lineTo(75,34);c.quadraticCurveTo(70,22,62,21);c.quadraticCurveTo(50,18,38,21);c.quadraticCurveTo(30,22,25,34);c.closePath();c.fillStyle=HAIR;c.fill();
 const fg=c.createLinearGradient(0,26,0,44);fg.addColorStop(0,'rgba(20,16,16,.85)');fg.addColorStop(1,'rgba(20,16,16,0)');c.fillStyle=fg;c.fillRect(18,26,10,20);c.fillRect(72,26,10,20);
 c.fillStyle='rgba(255,255,255,.08)';c.beginPath();c.ellipse(42,11,12,4,-.15,0,TAU);c.fill();
 // beard
 c.beginPath();c.moveTo(26,46);c.quadraticCurveTo(27,62,36,69);c.quadraticCurveTo(50,78,64,69);c.quadraticCurveTo(73,62,74,46);c.lineTo(70,47);c.quadraticCurveTo(68,58,60,60);c.quadraticCurveTo(50,57,40,60);c.quadraticCurveTo(32,58,30,47);c.closePath();c.fillStyle=HAIR;c.fill();
 c.restore();
 // eyebrows
 c.fillStyle=HAIR;for(const sd of[-1,1]){c.beginPath();c.moveTo(50+sd*6,30.5);c.quadraticCurveTo(50+sd*13,26,50+sd*20,29);c.lineTo(50+sd*20,31.4);c.quadraticCurveTo(50+sd*13,29,50+sd*6.4,33);c.closePath();c.fill();}
 // eyes (happy)
 for(const sd of[-1,1]){const x=50+sd*13;c.beginPath();c.ellipse(x,38.6,5.4,4.4,0,0,TAU);c.fillStyle='#fffaf2';c.fill();c.beginPath();c.arc(x+sd*.3,38.8,3.2,0,TAU);c.fillStyle='#3a1f12';c.fill();c.beginPath();c.arc(x+sd*.3,38.8,1.6,0,TAU);c.fillStyle='#120806';c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(x-1,37.4,1.1,0,TAU);c.fill();c.strokeStyle=out;c.lineWidth=1.6;c.beginPath();c.ellipse(x,38.6,5.4,4.4,0,Math.PI*1.05,Math.PI*1.95);c.stroke();
  c.strokeStyle='rgba(40,18,10,.5)';c.lineWidth=1;c.beginPath();c.arc(x,40.5,5,Math.PI*.2,Math.PI*.8);c.stroke();}
 // nose
 c.beginPath();c.moveTo(48,42);c.quadraticCurveTo(46.6,49,43.6,51.2);c.quadraticCurveTo(45,54.6,50,54.4);c.quadraticCurveTo(55,54.6,56.4,51.2);c.quadraticCurveTo(53.4,49,52,42);c.fillStyle=SK2;c.fill();
 c.strokeStyle='rgba(40,18,10,.55)';c.lineWidth=1.2;c.beginPath();c.moveTo(43.6,51.2);c.quadraticCurveTo(45,54.6,50,54.4);c.quadraticCurveTo(55,54.6,56.4,51.2);c.stroke();
 c.fillStyle='#3a1d10';c.beginPath();c.ellipse(46.6,52.6,1.4,.9,.3,0,TAU);c.ellipse(53.4,52.6,1.4,.9,-.3,0,TAU);c.fill();
 // mustache and big smile
 c.fillStyle=HAIR;c.beginPath();c.moveTo(38,58.6);c.quadraticCurveTo(44,54.6,50,56.4);c.quadraticCurveTo(56,54.6,62,58.6);c.quadraticCurveTo(56,58,50,59);c.quadraticCurveTo(44,58,38,58.6);c.fill();
 c.beginPath();c.moveTo(39.4,59.4);c.quadraticCurveTo(50,72,60.6,59.4);c.quadraticCurveTo(50,61.6,39.4,59.4);c.closePath();fill('#5a1e18','rgba(30,10,8,.9)',1.2);
 c.save();c.clip();c.fillStyle='#ffffff';c.beginPath();c.moveTo(39,59);c.quadraticCurveTo(50,62.4,61,59);c.lineTo(60,63);c.quadraticCurveTo(50,65.4,40,63);c.closePath();c.fill();c.fillStyle='#e8606a';c.beginPath();c.ellipse(50,69,6,3,0,0,TAU);c.fill();c.restore();
 // cheeks
 c.fillStyle='rgba(255,120,90,.16)';c.beginPath();c.arc(32,51,5,0,TAU);c.arc(68,51,5,0,TAU);c.fill();
}
const _portraits=new Map();
function portraitURL(key,draw,bg){let u=_portraits.get(key);if(u)return u;const S=200,cv=makeCanvas(S,S),c=cv.getContext('2d');
 if(bg){const g=c.createRadialGradient(S*.4,S*.32,S*.05,S/2,S/2,S*.72);g.addColorStop(0,bg[0]);g.addColorStop(1,bg[1]);c.fillStyle=g;c.fillRect(0,0,S,S);}
 c.save();c.scale(S/100,S/100);try{draw(c);}catch(e){console.error(e);}c.restore();u=cv.toDataURL();_portraits.set(key,u);return u;}
const lionURL=()=>portraitURL('lion',drawLionFace,['#ffe7a6','#f2a93b']);
function petURL(p){const B=petBreed(p);return portraitURL('pet:'+p.kind+':'+B.id+':'+p.collar,c=>{c.translate(0,4);drawPetFace(c,p.kind,B,p.collar);},['#d9f3ff','#7cc4f0']);}
function iconURL(id,p){if(id==='pet')return petURL(p||park.pet);if(id==='ball'||id==='flag')return portraitURL('icon:'+id,c=>drawIcon(c,id),['#b8f0a8','#3fae50']);return imgUrl(id)||imgUrl('av_7');}
function drawIcon(c,id){
 if(id==='ball'){c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(52,86,22,6,0,0,TAU);c.fill();c.fillStyle='#ffffff';c.beginPath();c.moveTo(44,86);c.lineTo(56,86);c.lineTo(52,70);c.lineTo(48,70);c.closePath();c.fill();
  const g=c.createRadialGradient(42,34,4,50,46,30);g.addColorStop(0,'#ffffff');g.addColorStop(.7,'#eef1f6');g.addColorStop(1,'#b9c2d0');c.beginPath();c.arc(50,46,26,0,TAU);c.fillStyle=g;c.fill();c.strokeStyle='rgba(40,50,70,.5)';c.lineWidth=1.5;c.stroke();
  c.fillStyle='rgba(120,135,160,.4)';for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const px=50+x*9+(y%2?4.5:0),py=46+y*8.5;if(Math.hypot(px-50,py-46)<22){c.beginPath();c.arc(px,py,2.2,0,TAU);c.fill();}}}
 else{c.strokeStyle='#f4f4f4';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(42,88);c.lineTo(42,14);c.stroke();c.fillStyle='#e5483e';c.beginPath();c.moveTo(44,14);c.quadraticCurveTo(62,10,80,20);c.quadraticCurveTo(64,26,78,38);c.quadraticCurveTo(60,32,44,40);c.closePath();c.fill();
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(46,90,18,5,0,0,TAU);c.fill();c.fillStyle='#1d1d1d';c.beginPath();c.ellipse(42,88,8,3,0,0,TAU);c.fill();}
}
