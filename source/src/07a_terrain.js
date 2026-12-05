/* ============================== TERRAIN ==============================
 The ground is painted into cached 8x8-tile chunks: soft blended colour
 variation, grass and detail strokes, textured paths with curbs, beaches
 and cliffs. A blurry low-res copy of every chunk is always kept so panning
 never shows holes; sharp copies are built on demand and recycled. */
const CLIFF_H=22;
const Terrain={CH:8,low:new Map(),hi:new Map(),lowQ:[],stamp:0,maxHi:34,PADX:6,PADT:4,PADB:CLIFF_H+14,blobs:new Map(),gen:0,
 n(){return Math.ceil(MAP/this.CH);},
 key(cx,cy){return cy*64+cx;},
 bbox(cx,cy){const C=this.CH,u0=cx*C,v0=cy*C;return{x:(u0-v0-C)*HW-this.PADX,y:(u0+v0)*HH-this.PADT,w:2*C*HW+2*this.PADX,h:2*C*HH+this.PADT+this.PADB};},
 hasLand(cx,cy){const C=this.CH;for(let v=cy*C;v<cy*C+C;v++)for(let u=cx*C;u<cx*C+C;u++){if(!inMap(u,v))continue;const i=idx(u,v);if(park.zone[i]!==OCEAN||park.path[i])return true;}return false;},
 reset(){this.low.clear();this.hi.clear();this.gen++;this.lowQ.length=0;const n=this.n();for(let cy=0;cy<n;cy++)for(let cx=0;cx<n;cx++)if(this.hasLand(cx,cy))this.lowQ.push([cx,cy]);},
 invalidateAll(){if(!park)return;this.reset();},
 invalidateTile(x,y){const C=this.CH;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const u=x+dx,v=y+dy;if(!inMap(u,v))continue;const cx=Math.floor(u/C),cy=Math.floor(v/C),k=this.key(cx,cy);
   for(const kk of[...this.hi.keys()])if((kk>>4)===k)this.hi.delete(kk);if(this.low.has(k)){this.low.delete(k);this.lowQ.unshift([cx,cy]);}}},
 build(cx,cy,sc){const b=this.bbox(cx,cy);const cv=makeCanvas(b.w*sc,b.h*sc),c=cv.getContext('2d');c.scale(sc,sc);c.translate(-b.x,-b.y);
  try{this.paint(c,cx,cy);}catch(e){console.error('chunk',e);}return{cv,b,sc,used:0};},
 // pumps the low-res queue; returns true while work remains
 pump(ms){const t0=nowMs();while(this.lowQ.length&&nowMs()-t0<ms){const[cx,cy]=this.lowQ.shift();const k=this.key(cx,cy);if(!this.low.has(k))this.low.set(k,this.build(cx,cy,.5));}return this.lowQ.length>0;},
 draw(c,x0,x1,y0,y1,k){
  this.stamp++;const n=this.n(),sc=k<=.62?0:k<=1.26?1:2;let built=0;const t0=nowMs();
  const list=[];for(let cy=0;cy<n;cy++)for(let cx=0;cx<n;cx++){const b=this.bbox(cx,cy);if(b.x>x1||b.x+b.w<x0||b.y>y1||b.y+b.h<y0)continue;list.push([cx,cy,b]);}
  list.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1]));
  for(const[cx,cy,b]of list){const k0=this.key(cx,cy);let lo=this.low.get(k0);
   if(!lo){if(!this.hasLand(cx,cy))continue;if(built<2||nowMs()-t0<6){lo=this.build(cx,cy,.5);this.low.set(k0,lo);built++;}else continue;}
   let e=lo;if(sc){const hk=(k0<<4)|sc;let h=this.hi.get(hk);if(!h&&(built<1||nowMs()-t0<7)){h=this.build(cx,cy,sc);this.hi.set(hk,h);built++;}if(h){h.used=this.stamp;e=h;}}
   c.drawImage(e.cv,b.x,b.y,b.w,b.h);}
  if(this.hi.size>this.maxHi){const arr=[...this.hi.entries()].sort((a,b)=>a[1].used-b[1].used);for(let i=0;i<arr.length-this.maxHi;i++)this.hi.delete(arr[i][0]);}},
 blob(col){let s=this.blobs.get(col);if(s)return s;s=makeCanvas(64,64);const c=s.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,rgba(col,1));g.addColorStop(.45,rgba(col,.55));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(0,0,64,64);this.blobs.set(col,s);return s;},
 diamond(c,u,v,e=.7){const[x,y]=P(u,v);c.moveTo(x,y-e);c.lineTo(x+HW+e*2,y+HH);c.lineTo(x,y+TH+e);c.lineTo(x-HW-e*2,y+HH);c.closePath();},
 zoneOf(u,v){if(!inMap(u,v))return null;const z=park.zone[idx(u,v)];return z===OCEAN?null:ZONE_IDS[z];},
 isPath(u,v){return inMap(u,v)&&park.path[idx(u,v)]===1;},
 groundCol(z,u,v){const g=THEMES[z].ground,n=fbm(u*.13,v*.13,ZONE_IDS.indexOf(z)*31+5);
  const base=n<.42?mix(g[3],g[0],n/.42):mix(g[0],g[2],Math.min(1,(n-.42)/.5));
  return mix(base,TOYBOX[z].floor,z==='classic'||z==='pirate'?.30:.23);},
 paint(c,cx,cy){
  const C=this.CH,u0=cx*C,v0=cy*C,u1=u0+C,v1=v0+C;
  // land tiles in this chunk
  const land=[],pier=[];for(let v=v0;v<v1;v++)for(let u=u0;u<u1;u++){if(!inMap(u,v))continue;const z=this.zoneOf(u,v);if(z)land.push([u,v,z]);else if(this.isPath(u,v))pier.push([u,v]);}
  if(land.length){
   c.save();c.beginPath();for(const[u,v]of land)this.diamond(c,u,v);c.clip();
   // base colour, gently varying across the island
   for(const[u,v,z]of land){c.beginPath();this.diamond(c,u,v,1);c.fillStyle=this.groundCol(z,u,v);c.fill();}
   // soft mottling, drawn from a margin so it flows across chunk edges
   for(let v=v0-2;v<v1+2;v++)for(let u=u0-2;u<u1+2;u++){const z=this.zoneOf(u,v);if(!z)continue;const g=THEMES[z].ground;
    for(let k=0;k<2;k++){const h1=hash2(u,v,17+k),h2=hash2(u,v,29+k),h3=hash2(u,v,41+k);const[x,y]=P(u+h1,v+h2);const r=26+h3*30;
     c.globalAlpha=.12+h3*.09;c.drawImage(this.blob(h1>.5?shade(g[2],.08):shade(g[3],-.08)),x-r,y-r*.5,r*2,r);}
    if(hash2(u,v,53)<.18){const[x,y]=P(u+.5,v+.5);const r=60+hash2(u,v,59)*40;c.globalAlpha=.09;c.drawImage(this.blob(shade(g[0],hash2(u,v,61)<.5?-.16:.12)),x-r,y-r*.5,r*2,r);}}
   c.globalAlpha=1;
   for(const[u,v,z]of land){
    if(this.isPath(u,v))continue;
    this.lotMark(c,u,v,z);this.detail(c,u,v,z);
    if(DIRS.some(([dx,dy])=>this.isPath(u+dx,v+dy)))this.plantingEdge(c,u,v,z);
   }
   for(const[u,v,z]of land){if(this.isPath(u,v))continue;this.pathAO(c,u,v);}
   for(const[u,v,z]of land)if(this.isPath(u,v))this.path(c,u,v,z);
   for(const[u,v,z]of land)this.beach(c,u,v,z);
   for(const[u,v,z]of land){
    if(!this.isPath(u,v)||!isLine(u)||!isLine(v))continue;
    const [x,y]=P(u+.5,v+.5);
    ell(c,x,y,9,4,TOYBOX[z].deep,rgba(TOYBOX[z].light,.77),1);
    sparkle(c,x,y,3.8,TOYBOX[z].light);
   }
   c.restore();
   for(const[u,v,z]of land)this.cliff(c,u,v,z);
  }
  for(const[u,v]of pier)this.pierTile(c,u,v);
 },
 // mowing stripes on the front 4x4 of every lot: where courses go
 lotMark(c,u,v,z){const lx=(u-OFF)%LOTP,ly=(v-OFF)%LOTP;if(u<=OFF||v<=OFF||u>=ISL1||v>=ISL1||lx<3||ly<3)return;const gs=THEMES[z].gs;
  if(gs==='lawn'||gs==='tropic'||gs==='meadow'||gs==='jungle'){c.fillStyle=ly%2?'rgba(255,255,255,.075)':'rgba(0,40,0,.045)';c.beginPath();c.moveTo(...P(u,v));c.lineTo(...P(u+1,v));c.lineTo(...P(u+1,v+1));c.lineTo(...P(u,v+1));c.closePath();c.fill();
   c.fillStyle='rgba(255,255,255,.05)';c.beginPath();c.moveTo(...P(u,v+.5));c.lineTo(...P(u+1,v+.5));c.lineTo(...P(u+1,v+1));c.lineTo(...P(u,v+1));c.closePath();c.fill();}
  else if(gs==='desert'||gs==='snow'){c.strokeStyle=gs==='snow'?'rgba(150,185,220,.22)':'rgba(150,100,40,.16)';c.lineWidth=.9;c.beginPath();for(let k=1;k<4;k++){const a=P(u,v+k/4),b=P(u+1,v+k/4);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);}c.stroke();}
  if(lx===3&&ly===3){const[x,y]=P(u,v);c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(x,y+2,1.6,0,TAU);c.fill();}},
 detail(c,u,v,z){const t=THEMES[z],gs=t.gs,base=t.ground[0],seed=(u*7919+v*104729)>>>0,r=mulberry32(seed);const rp=()=>P(u+.08+r()*.84,v+.08+r()*.84);
  const tuft=(x,y,col,n=3,h=3.2)=>{c.strokeStyle=col;c.lineWidth=.9;c.lineCap='round';c.beginPath();for(let k=0;k<n;k++){const dx=(k-(n-1)/2)*1.3;c.moveTo(x+dx*.6,y);c.lineTo(x+dx,y-h+Math.abs(dx)*.4);}c.stroke();};
  const flower=(x,y,col,s=1.2)=>{c.fillStyle=col;for(let k=0;k<5;k++){const a=k/5*TAU;c.beginPath();c.arc(x+Math.cos(a)*s,y+Math.sin(a)*s*.7,s*.75,0,TAU);c.fill();}c.fillStyle='#ffe066';c.beginPath();c.arc(x,y,s*.55,0,TAU);c.fill();};
  switch(gs){
   case'lawn':case'tropic':case'meadow':{const dk=shade(base,-.3),lt=shade(base,.28);for(let i=0;i<6;i++){const[x,y]=rp();tuft(x,y,i<4?dk:lt,3,2.6+r()*1.6);}
    const nf=gs==='meadow'?3+Math.floor(r()*4):gs==='lawn'?(r()<.28?2:0):(r()<.35?2:0);const fc=gs==='meadow'?['#ff7eb6','#ffe066','#ffffff','#b98cff','#ff9e5e']:gs==='tropic'?['#ffffff','#ff5f7a','#ffd84a']:['#ffffff','#fff3a6'];
    for(let i=0;i<nf;i++){const[x,y]=rp();flower(x,y,fc[Math.floor(r()*fc.length)],gs==='meadow'?1.3:1);}
    if(gs==='tropic'&&r()<.12){const[x,y]=rp();ell(c,x,y,5,2.4,'rgba(255,240,170,.35)',null);}break;}
   case'jungle':{const dk=shade(base,-.32),lt=shade(base,.3);for(let i=0;i<5;i++){const[x,y]=rp();tuft(x,y,i<3?dk:lt,4,3.4);}
    for(let i=0;i<3;i++){const[x,y]=rp();c.save();c.translate(x,y);c.rotate(r()*TAU);c.fillStyle=r()<.5?'rgba(20,60,20,.4)':'rgba(120,90,30,.35)';c.beginPath();c.ellipse(0,0,2.6,1.1,0,0,TAU);c.fill();c.restore();}
    if(r()<.3){const[x,y]=rp();ell(c,x,y,6,2.6,'rgba(170,220,90,.22)',null);}break;}
   case'basalt':{c.strokeStyle='rgba(18,12,15,.5)';c.lineWidth=.9;c.beginPath();for(let i=0;i<3;i++){const[x,y]=rp();c.moveTo(x,y);c.lineTo(x+(r()-.5)*16,y+(r()-.5)*7);c.lineTo(x+(r()-.5)*20,y+(r()-.5)*9);}c.stroke();
    if(r()<.16){const[x,y]=rp();c.save();c.shadowColor='#ff6a00';c.shadowBlur=6;c.strokeStyle='#ff8a2a';c.lineWidth=1.3;c.beginPath();c.moveTo(x-7,y);c.lineTo(x-2,y+2);c.lineTo(x+4,y-1);c.lineTo(x+8,y+1.5);c.stroke();c.restore();}
    c.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<5;i++){const[x,y]=rp();c.fillRect(x,y,1.8,1);}
    if(r()<.25){const[x,y]=rp();ell(c,x,y,7,3,'rgba(150,140,140,.14)',null);}break;}
   case'moon':{if(r()<.5){const[x,y]=rp();const s=2.4+r()*4;ell(c,x,y,s*1.5,s*.72,'rgba(18,10,48,.38)',null);c.strokeStyle='rgba(190,170,255,.32)';c.lineWidth=.9;c.beginPath();c.ellipse(x,y+.6,s*1.5,s*.72,0,.15,Math.PI-.15);c.stroke();}
    for(let i=0;i<3;i++){const[x,y]=rp();c.fillStyle=i?'rgba(255,255,255,.45)':(r()<.5?'rgba(120,240,255,.9)':'rgba(255,140,255,.8)');c.fillRect(x,y,1.2,1.2);}
    if(r()<.1){const[x,y]=rp();c.save();c.shadowColor='#5fe0ff';c.shadowBlur=5;c.fillStyle='#bff6ff';c.beginPath();c.moveTo(x,y-4);c.lineTo(x+1.6,y);c.lineTo(x,y+1);c.lineTo(x-1.6,y);c.closePath();c.fill();c.restore();}break;}
   case'desert':{c.strokeStyle='rgba(255,240,200,.28)';c.lineWidth=1;c.beginPath();for(let i=0;i<2;i++){const[x,y]=rp();c.moveTo(x-8,y);c.quadraticCurveTo(x-3,y-2.2,x+2,y);c.quadraticCurveTo(x+6,y+2,x+10,y);}c.stroke();
    c.fillStyle='rgba(140,90,40,.3)';for(let i=0;i<6;i++){const[x,y]=rp();c.fillRect(x,y,1.3,.9);}
    if(r()<.3){const[x,y]=rp();ell(c,x,y,1.8,1.1,'#b09a7c','rgba(80,60,40,.4)',.6);}
    if(r()<.2){const[x,y]=rp();tuft(x,y,'#b8963c',4,3.4);}break;}
   case'snow':{if(r()<.55){const[x,y]=rp();ell(c,x,y,7+r()*5,2.6+r()*1.5,'rgba(160,195,235,.22)',null);}
    for(let i=0;i<3;i++){const[x,y]=rp();c.fillStyle='rgba(255,255,255,.95)';c.fillRect(x-1.2,y,2.4,.6);c.fillRect(x-.3,y-.9,.6,2.4);}
    if(r()<.1){const[x,y]=rp();ell(c,x,y,8,3,'rgba(214,240,255,.8)','rgba(150,200,240,.6)',.8);c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=.8;c.beginPath();c.moveTo(x-4,y+.5);c.lineTo(x+1,y-1.5);c.stroke();}break;}
  }},
 plantingEdge(c,u,v,z){
  const seed=hash2(u,v,177);
  if(seed>.36)return;
  const p=RESORT[z],t=THEMES[z];
  const dir=DIRS.find(([x,y])=>this.isPath(u+x,v+y));
  const [x,y]=P(u+.5+dir[0]*.23,v+.5+dir[1]*.23);
  const bed=c.createRadialGradient(x-4,y-3,1,x,y,18);
  bed.addColorStop(0,rgba(p.cap,.59));bed.addColorStop(.71,rgba(t.path.curb,.41));bed.addColorStop(1,rgba(p.ink,.1));
  ell(c,x,y,15,6.5,bed,rgba(p.ink,.25),.6);
  for(let i=0;i<3;i++){
   const sx=x+(i-1)*7,sy=y-Math.sin(seed*13+i)*2.2;
   ell(c,sx,sy,3.2,2.0,rgba(p.ink,.54),null);
   ell(c,sx-1,sy-1,2.2,1.4,i%2?p.stone:p.cap,null);
  }
 },
 pathAO(c,u,v){for(let k=0;k<4;k++){const[dx,dy]=DIRS[k];if(!this.isPath(u+dx,v+dy))continue;const[a,b]=TILE_EDGES[k];const pa=P(u+a[0],v+a[1]),pb=P(u+b[0],v+b[1]);const m=P(u+.5,v+.5);
   const g=c.createLinearGradient((pa[0]+pb[0])/2,(pa[1]+pb[1])/2,lerp((pa[0]+pb[0])/2,m[0],.32),lerp((pa[1]+pb[1])/2,m[1],.32));g.addColorStop(0,'rgba(0,0,0,.2)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;
   c.beginPath();c.moveTo(pa[0],pa[1]);c.lineTo(pb[0],pb[1]);c.lineTo(lerp(pb[0],m[0],.4),lerp(pb[1],m[1],.4));c.lineTo(lerp(pa[0],m[0],.4),lerp(pa[1],m[1],.4));c.closePath();c.fill();}},
 path(c,u,v,z){const t=THEMES[z],p=t.path,r=mulberry32((u*2654435761^v*40503)>>>0);
  c.save();c.beginPath();this.diamond(c,u,v,.9);c.clip();c.fillStyle=p.a;c.fill();
  const [sx,sy]=P(u,v),soft=c.createLinearGradient(sx-16,sy,sx+16,sy+32);
  soft.addColorStop(0,rgba('#fff8dd',.22));soft.addColorStop(1,rgba('#1d3045',.16));
  c.fillStyle=soft;c.fill();
  const Q=(a,b)=>P(u+a,v+b),poly4=(a0,b0,a1,b1,col,st,lw=.7)=>{const q=[Q(a0,b0),Q(a1,b0),Q(a1,b1),Q(a0,b1)];c.beginPath();c.moveTo(q[0][0],q[0][1]);for(let i=1;i<4;i++)c.lineTo(q[i][0],q[i][1]);c.closePath();if(col){c.fillStyle=col;c.fill();}if(st){c.strokeStyle=st;c.lineWidth=lw;c.stroke();}};
  switch(p.style){
   case'brick':{for(let i=0;i<3;i++)for(let j=-1;j<3;j++){
    const off=(i%2)*.25,a0=j*.5+off,a1=a0+.5;
    if(a1<=0||a0>=1)continue;
    poly4(a0,i/3,Math.min(a1,1.15),(i+1)/3,shade(p.a,(r()-.5)*.15),'rgba(100,56,46,.36)',.72);
   }break;}
   case'planks':{for(let i=0;i<5;i++){poly4(i/5,0,(i+1)/5,1,shade(p.a,(r()-.5)*.16),'rgba(70,40,15,.7)',.8);const q=Q(i/5+.1,.15+r()*.1),q2=Q(i/5+.1,.85);c.fillStyle='rgba(50,25,10,.6)';c.fillRect(q[0]-.6,q[1]-.6,1.2,1.2);c.fillRect(q2[0]-.6,q2[1]-.6,1.2,1.2);
     c.strokeStyle='rgba(90,55,25,.25)';c.lineWidth=.6;const g1=Q(i/5+.06,.3+r()*.2),g2=Q(i/5+.06,.7+r()*.2);c.beginPath();c.moveTo(g1[0],g1[1]);c.lineTo(g2[0],g2[1]);c.stroke();}break;}
   case'basalt':{const cells=[[.25,.25],[.75,.25],[.25,.75],[.75,.75],[.5,.5],[0,.5],[1,.5],[.5,0],[.5,1]];c.save();c.shadowColor='#ff5a00';c.shadowBlur=3;
    for(const[a,b]of cells){const pts=ngon(u+a,v+b,.2,6,r()*.5).map(q=>P(q[0],q[1]));poly(c,pts,shade(p.a,(r()-.5)*.18),'rgba(255,110,20,.45)',.9);}c.restore();break;}
   case'metal':{for(const[a,b]of[[0,0],[.5,0],[0,.5],[.5,.5]]){poly4(a+.03,b+.03,a+.47,b+.47,(a+b)%1?p.b:p.a,'rgba(40,50,70,.55)',.8);const hl=Q(a+.06,b+.08),hl2=Q(a+.44,b+.08);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=.8;c.beginPath();c.moveTo(hl[0],hl[1]);c.lineTo(hl2[0],hl2[1]);c.stroke();
     for(const[x2,y2]of[[.08,.08],[.42,.08],[.42,.42],[.08,.42]]){const q=Q(a+x2,b+y2);c.fillStyle='rgba(30,40,60,.6)';c.fillRect(q[0]-.7,q[1]-.7,1.4,1.4);}}break;}
   case'dirt':{c.fillStyle='rgba(90,55,25,.3)';for(let i=0;i<14;i++){const q=Q(r(),r());c.fillRect(q[0],q[1],1.5,1);}c.fillStyle='rgba(255,230,190,.18)';for(let i=0;i<5;i++){const q=Q(r(),r());c.fillRect(q[0],q[1],2,1);}
    for(let i=0;i<3;i++){const q=Q(r(),r());ell(c,q[0],q[1],1.7,1.1,'#9a8a76','rgba(60,40,20,.4)',.5);}break;}
   case'snowstone':{for(const[a,b]of[[.25,.25],[.75,.28],[.28,.74],[.74,.74]]){const pts=ngon(u+a,v+b,.22,7,r()).map(q=>P(q[0],q[1]));poly(c,pts,shade(p.a,(r()-.5)*.12),'rgba(255,255,255,.85)',1.1);}break;}
   case'pinkbrick':{for(let i=0;i<4;i++)for(let j=0;j<4;j++){const a=i/4,b=j/4;poly4(a+.025,b+.025,a+.225,b+.225,(i+j)%2?p.a:p.b,'rgba(110,60,130,.4)',.7);const h=Q(a+.06,b+.06);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(h[0]-1,h[1]-.4,2,.8);}break;}
   case'stepping':{c.fillStyle='rgba(90,60,30,.28)';for(let i=0;i<10;i++){const q=Q(r(),r());c.fillRect(q[0],q[1],1.5,1);}
    for(const[a,b]of[[.3,.3],[.72,.36],[.36,.72],[.74,.74]]){const q=Q(a,b);ell(c,q[0],q[1]+.8,7.4,3.8,'rgba(60,45,30,.35)',null);ell(c,q[0],q[1],7,3.6,'#aaa398','rgba(60,50,40,.55)',.8);ell(c,q[0]-1.2,q[1]-1,4,1.7,'rgba(255,255,255,.28)',null);}break;}
  }
  c.restore();
  // curbs on open edges
  for(let k=0;k<4;k++){const[dx,dy]=DIRS[k];if(this.isPath(u+dx,v+dy))continue;if(k===2&&u===GATE.x&&v>=GATE.y-1)continue;
   const[a,b]=TILE_EDGES[k],ins=[[0,1.3],[-2.2,0],[0,-1.3],[2.2,0]][k],pa=P(u+a[0],v+a[1]),pb=P(u+b[0],v+b[1]);
   c.lineCap='round';c.beginPath();c.moveTo(pa[0]+ins[0],pa[1]+ins[1]);c.lineTo(pb[0]+ins[0],pb[1]+ins[1]);
   if(p.style==='metal'||p.style==='basalt'){c.save();c.shadowColor=p.edge;c.shadowBlur=5;c.strokeStyle=p.edge;c.lineWidth=1.8;c.stroke();c.restore();}
   else{c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=3.6;c.stroke();c.strokeStyle=p.curb||p.edge;c.lineWidth=2.4;c.stroke();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=.8;c.beginPath();c.moveTo(pa[0]+ins[0],pa[1]+ins[1]-.7);c.lineTo(pb[0]+ins[0],pb[1]+ins[1]-.7);c.stroke();}}},
 beach(c,u,v,z){const t=THEMES[z];let any=false;
  for(let k=0;k<4;k++){const[dx,dy]=DIRS[k];if(this.zoneOf(u+dx,v+dy))continue;any=true;if(k===1||k===2)continue;
   const[a,b]=TILE_EDGES[k];const pts=[],inn=[];const N=6;for(let i=0;i<=N;i++){const f=i/N,au=u+lerp(a[0],b[0],f),av=v+lerp(a[1],b[1],f);
    const w=.22+.16*vnoise(au*1.7+av*.9,av*1.7-au*.9,9);pts.push(P(au,av));inn.push(P(au-dx*w,av-dy*w));}
   c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(const q of pts)c.lineTo(q[0],q[1]);for(let i=inn.length-1;i>=0;i--)c.lineTo(inn[i][0],inn[i][1]);c.closePath();c.fillStyle=t.shore;c.fill();
   c.strokeStyle=rgba(shade(t.shore,-.22),.4);c.lineWidth=1;c.beginPath();c.moveTo(inn[0][0],inn[0][1]);for(const q of inn)c.lineTo(q[0],q[1]);c.stroke();
   c.strokeStyle=t.wet;c.lineWidth=2.4;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);c.lineTo(pts[N][0],pts[N][1]);c.stroke();}
  if(!any)for(const[dx,dy]of[[1,1],[-1,1],[1,-1],[-1,-1]]){if(dx>0&&dy>0)continue;if(this.zoneOf(u+dx,v+dy)||!this.zoneOf(u+dx,v)||!this.zoneOf(u,v+dy))continue;const[x,y]=P(u+(dx>0?1:0),v+(dy>0?1:0));c.fillStyle=t.shore;c.beginPath();c.ellipse(x,y,10,5,0,0,TAU);c.fill();}},
 cliff(c,u,v,z){const t=THEMES[z],H=CLIFF_H,sandy=t.gs==='lawn'||t.gs==='tropic'||t.gs==='meadow'||t.gs==='jungle'||t.gs==='desert';
  for(const k of[1,2]){const[dx,dy]=DIRS[k];if(this.zoneOf(u+dx,v+dy))continue;const[a,b]=TILE_EDGES[k];const pa=P(u+a[0],v+a[1]),pb=P(u+b[0],v+b[1]);
   const dark=k===1?-.2:0;const top=Math.min(pa[1],pb[1]),bot=Math.max(pa[1],pb[1])+H;const g=c.createLinearGradient(0,top,0,bot);
   if(sandy){g.addColorStop(0,shade(t.shore,dark+.04));g.addColorStop(.55,shade(t.shore,dark-.06));g.addColorStop(1,shade(t.wet,dark-.05));}
   else{g.addColorStop(0,shade(t.cliff[0],dark));g.addColorStop(.45,shade(t.cliff[1],dark));g.addColorStop(1,shade(t.cliff[2],dark));}
   c.beginPath();c.moveTo(pa[0],pa[1]);c.lineTo(pb[0],pb[1]);c.lineTo(pb[0],pb[1]+H);c.lineTo(pa[0],pa[1]+H);c.closePath();c.fillStyle=g;c.fill();
   const r=mulberry32((u*31+v*17+k)>>>0);
   if(sandy){c.strokeStyle=rgba(shade(t.shore,.3),.5);c.lineWidth=1;for(const dd of[9,15]){const w1=(vnoise(u*2+dd,v*2,3)-.5)*2.4;c.beginPath();c.moveTo(pa[0],pa[1]+dd+w1);c.quadraticCurveTo((pa[0]+pb[0])/2,(pa[1]+pb[1])/2+dd-1.5,pb[0],pb[1]+dd-w1);c.stroke();}
    c.fillStyle=rgba(shade(t.wet,-.25),.5);for(let i=0;i<3;i++){const f=r(),x=lerp(pa[0],pb[0],f),y=lerp(pa[1],pb[1],f)+6+r()*12;c.beginPath();c.arc(x,y,.8,0,TAU);c.fill();}}
   else{c.strokeStyle=rgba(shade(t.cliff[2],-.3),.5);c.lineWidth=.9;for(const dd of[7,13,18]){const w1=(vnoise(u*2+dd,v*2,3)-.5)*3,w2=(vnoise((u+1)*2+dd,v*2,3)-.5)*3;c.beginPath();c.moveTo(pa[0],pa[1]+dd+w1);c.lineTo(pb[0],pb[1]+dd+w2);c.stroke();}
    c.fillStyle=rgba(shade(t.cliff[0],.3),.55);for(let i=0;i<3;i++){const f=r(),x=lerp(pa[0],pb[0],f),y=lerp(pa[1],pb[1],f)+4+r()*12;c.fillRect(x-1.5,y,3,1.2);}
    if(t.gs==='basalt'&&r()<.4){const f=r(),x=lerp(pa[0],pb[0],f),y=lerp(pa[1],pb[1],f)+6;c.save();c.shadowColor='#ff5a00';c.shadowBlur=5;c.strokeStyle='#ff8a2a';c.lineWidth=1.1;c.beginPath();c.moveTo(x,y);c.lineTo(x+2,y+6);c.lineTo(x,y+12);c.stroke();c.restore();}
    if(t.gs==='moon'&&r()<.5){const f=r(),x=lerp(pa[0],pb[0],f),y=lerp(pa[1],pb[1],f)+9;c.save();c.shadowColor='#5fe0ff';c.shadowBlur=5;crystalShard(c,x,y,1.8,6,'#9ff0ff',(r()-.5)*.6);c.restore();}
    if(t.gs==='snow'){c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.moveTo(pa[0],pa[1]);c.lineTo(pb[0],pb[1]);for(let i=6;i>=0;i--){const f=i/6;c.lineTo(lerp(pa[0],pb[0],f),lerp(pa[1],pb[1],f)+4+5*vnoise((u+f)*4,v*4+k,8));}c.closePath();c.fill();}}
   // grass lip hanging over the edge
   if(t.gs!=='snow'){c.fillStyle=shade(this.groundCol(z,u,v),-.22);c.beginPath();c.moveTo(pa[0],pa[1]);c.lineTo(pb[0],pb[1]);for(let i=6;i>=0;i--){const f=i/6;c.lineTo(lerp(pa[0],pb[0],f),lerp(pa[1],pb[1],f)+1.6+1.8*vnoise((u+f)*3,v*3+k,5));}c.closePath();c.fill();}
   c.fillStyle='rgba(8,28,48,.32)';c.beginPath();c.moveTo(pa[0],pa[1]+H-3.5);c.lineTo(pb[0],pb[1]+H-3.5);c.lineTo(pb[0],pb[1]+H);c.lineTo(pa[0],pa[1]+H);c.closePath();c.fill();}
  if(!this.zoneOf(u+1,v)&&!this.zoneOf(u,v+1)){const[x,y]=P(u+1,v+1);c.strokeStyle='rgba(0,0,0,.22)';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+H);c.stroke();}},
 pierTile(c,u,v){c.save();c.beginPath();this.diamond(c,u,v,.4);c.clip();
  for(let i=0;i<5;i++){const q=[P(u,v+i/5),P(u+1,v+i/5),P(u+1,v+(i+1)/5),P(u,v+(i+1)/5)];c.beginPath();c.moveTo(q[0][0],q[0][1]);for(let j=1;j<4;j++)c.lineTo(q[j][0],q[j][1]);c.closePath();c.fillStyle=i%2?'#c08b56':'#b07a47';c.fill();c.strokeStyle='rgba(70,40,15,.65)';c.lineWidth=.8;c.stroke();}
  c.restore();
  for(const[a,b]of[[1,0],[1,1],[0,1]]){const[x,y]=P(u+a,v+b);c.fillStyle='#5a3a1a';c.fillRect(x-1.8,y-1,3.6,CLIFF_H+2);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(x-1.8,y-1,1.2,CLIFF_H+2);}
  // rope rail
  for(const side of[0,1]){const a=P(u+side,v),b=P(u+side,v+1);c.strokeStyle='#e8d6a8';c.lineWidth=.9;c.beginPath();c.moveTo(a[0],a[1]-7);c.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2-4,b[0],b[1]-7);c.stroke();c.fillStyle='#6b4423';c.fillRect(a[0]-1,a[1]-9,2,9);}},
};
const TILE_EDGES=[[[0,0],[1,0]],[[1,0],[1,1]],[[1,1],[0,1]],[[0,1],[0,0]]];
