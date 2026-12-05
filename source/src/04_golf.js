/* ============================== GOLF: HOLES ============================== */
const GW=12,GH=12,DIRS=[[0,-1],[1,0],[0,1],[-1,0]],DIR_ARROW=['↑','→','↓','←'];
const SLOPE_DIR={'^':[0,-1],'>':[1,0],'v':[0,1],'<':[-1,0]},SLOPES='^>v<';
const BR=.17,CUPR=.27,VMAX=12.5,SLOPE_A=3.3,BOOST_A=26,WELL_A=10,WELL_R=1.9;
const FRIC={g:[1.9,.45],s:[7.5,2.4],i:[.28,.06]};
const TPL=[
 {n:'Opening Drive',r:["............","....gggg....","...gggCgg...","...gggggg...","....gggg....","...sgOggs...","...sggggs...","....gggg....","....gggg....","....gTgg....","....gggg....","............"]},
 {n:'Dogleg',r:["............",".gggg<<gggg.",".gggg<<gCgg.",".gggg<<gggg.",".ggg........",".ggg........",".gsg........",".ggg........",".ggg........",".gTg........",".ggg........","............"]},
 {n:'Windmill Walk',r:["............","...gggggg...","...ggggCg...","...gggggg...","....ggg.....","....ggg.....","....gWg.....","....ggg.....","....ggg.....","...gggggg...","...ggTsgg...","............"]},
 {n:'S-Bend',r:["............",".ggggg......",".gCggg......",".ggggg......","...gggggg...","...gggOgg...","...gggggg...","......ggggg.","......gsggg.","......ggggg.","......gggTg.","............"]},
 {n:'Island Hop',r:["............","..gggggggg..","..ggggCggg..","..gggggggg..","..hhhhgghh..","..hhhhgghh..","..gggggggg..","..gggggggg..","..ghhggggg..","..ghhggggg..","..ggggTggg..","............"]},
 {n:'Bumper Alley',r:["............","..gggggggg..","..ggggggCg..","..gOggOggg..","..gggggggg..","..ggOggOgg..","..gggggggg..","..gOggOggg..","..gggggggg..","..ggggs#gg..","..gTgggggg..","............"]},
 {n:'Hairpin',r:["............",".gggggggggg.",".gggggggggg.",".ggg....ggg.",".ggg....ggg.",".ggg....ggg.",".g^g....gsg.",".g^g....ggg.",".ggg....ggg.",".ggg....gCg.",".gTg....ggg.","............"]},
 {n:'Twin Lanes',r:["............","...gggggg...","..gggCgggg..","..gggggggg..","..gghhhhgg..","..gghhhhgg..","..gghhhhgg..","..gghhhhgg..","..gggggggg..","..gggggggg..","...ggTggg...","............"]},
];
const TPL_MAP={T:'tee',C:'cup',O:'bump',X:'post',W:'mill',M:'move',N:'movey',P:'p0',Q:'p1',G:'well','8':'b0','6':'b1','2':'b2','4':'b3'};
function holeFromRows(rows,name,theme){
 const t=[],o=[];let tee=[5,10],cup=[5,2];
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){let ch=rows[y][x];const k=TPL_MAP[ch];
  if(k){if(k==='tee')tee=[x,y];else if(k==='cup')cup=[x,y];else if(k==='move'||k==='movey')o.push({k:'move',x,y,d:k==='move'?'x':'y'});else if(k[0]==='p'&&k.length===2)o.push({k:'port',x,y,id:+k[1]});else if(k[0]==='b'&&k.length===2)o.push({k:'boost',x,y,d:+k[1]});else o.push({k,x,y});ch='g';}
  t.push(ch);}
 return finishHole({name,t:t.join(''),o,tee,cup,theme});
}
function finishHole(h){h.id=h.id||('h'+Math.floor(Math.random()*1e9).toString(36));h.best=h.best??null;h.ach=h.ach||{};const a=analyzeHole(h);h.par=a.par;h.q=a.q;h.ok=a.ok;h.len=a.len;return h;}
function cloneHole(h){return{name:h.name,t:h.t,o:h.o.map(x=>({...x})),tee:[...h.tee],cup:[...h.cup],theme:h.theme,id:h.id,best:h.best,ach:{...(h.ach||{})},custom:h.custom,par:h.par,q:h.q,ok:h.ok};}
const tAt=(h,x,y)=>(x<0||y<0||x>=GW||y>=GH)?'.':h.t[y*GW+x];
const playable=ch=>ch!=='.'&&ch!=='#';
function objAt(h,x,y){return h.o.find(o=>o.x===x&&o.y===y);}
function analyzeHole(h){
 const N=GW*GH,dist=new Int16Array(N).fill(-1),par=new Int16Array(N).fill(-1),q=[];
 const pass=i=>{const ch=h.t[i];return ch!=='.'&&ch!=='#'&&ch!=='h';};
 const s=h.tee[1]*GW+h.tee[0],e=h.cup[1]*GW+h.cup[0];
 const ports=h.o.filter(o=>o.k==='port');
 if(!pass(s)||!pass(e))return{ok:false,len:0,par:3,q:0,turns:0};
 dist[s]=0;q.push(s);
 while(q.length){const i=q.shift(),x=i%GW,y=(i/GW)|0;
  const nb=[];for(const[dx,dy]of DIRS){const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<GW&&ny<GH)nb.push(ny*GW+nx);}
  if(ports.length===2)for(let k=0;k<2;k++)if(ports[k].x===x&&ports[k].y===y)nb.push(ports[1-k].y*GW+ports[1-k].x);
  for(const j of nb)if(dist[j]<0&&pass(j)){dist[j]=dist[i]+1;par[j]=i;q.push(j);}}
 if(dist[e]<0)return{ok:false,len:0,par:3,q:0,turns:0};
 const pathArr=[];for(let i=e;i>=0;i=par[i]){pathArr.push(i);if(i===s)break;}pathArr.reverse();
 let turns=0,ld=null,run=0;for(let k=1;k<pathArr.length;k++){const d=pathArr[k]-pathArr[k-1];if(d!==ld){if(run>=2&&ld!==null)turns++;ld=d;run=1;}else run++;}
 const len=dist[e];const kinds=new Set();let objs=0;
 for(const ch of h.t){if(ch==='s')kinds.add('sand');if(ch==='h')kinds.add('haz');if(ch==='i')kinds.add('ice');if(SLOPES.includes(ch))kinds.add('slope');if(ch==='#')kinds.add('block');}
 for(const o of h.o){kinds.add(o.k);objs++;}
 let p=2;if(len>6)p++;if(len>13)p++;if(len>20)p++;if(turns>=3)p++;const hard=['haz','mill','move','well'].filter(k=>kinds.has(k)).length;if(hard>=2&&len>9)p++;
 const qq=Math.round(clamp(16+Math.min(28,len*1.4)+Math.min(15,turns*5)+Math.min(30,kinds.size*6)+Math.min(9,objs)+(kinds.has('haz')&&h.theme!=='classic'?5:0),0,100));
 return{ok:true,len,par:clamp(p,2,5),q:qq,turns,path:pathArr};
}
function holeHas(h,f){if(f.length===1)return h.t.includes(f);return h.o.some(o=>o.k===f);}
const HOLE_WORDS={classic:['Lucky Bounce','The Long Putt','Corner Pocket','Garden Run','Breezy Bend','Sunny Side'],pirate:["Plank Walk","Crow's Nest","Barnacle Bay","Rum Runner","Cutlass Curve","Davy's Locker"],volcano:['Lava Lane','Ember Edge','Ash Alley','Magma Run','Caldera Curl','Hot Foot'],space:['Gravity Hop','Orbit Loop','Moon Crater','Star Drift','Warp Lane','Comet Tail'],west:['Dusty Trail','Gold Nugget','Saloon Door','Rattler Run','Mesa Bend','Spur Lane'],arctic:['Ice Slide','Snow Drift','Frosty Bend','Polar Run','Glacier Gap','Blizzard Bowl'],fantasy:['Royal Road','Wizard Bend','Fairy Ring','Dragon Gate','Moat Run','Crown Jewel'],dino:['Raptor Run','Fossil Pit','Tar Trap','Fern Gully','Egg Hunt','Rex Bend']};
function genHole(theme,seed,diff=2){
 const r=mulberry32(seed>>>0);
 for(let att=0;att<40;att++){
  const t=new Array(GW*GH).fill('.'),o=[];let cx=Math.floor(r()*4),cy=3;const path=[[cx,cy]],vis=new Set([cx+','+cy]);
  const L=3+diff+Math.floor(r()*2);let dir=[0,-1];
  while(path.length<L){const opts=DIRS.filter(([dx,dy])=>{const nx=cx+dx,ny=cy+dy;return nx>=0&&nx<4&&ny>=0&&ny<4&&!vis.has(nx+','+ny);});if(!opts.length)break;
   const straight=opts.find(d=>d[0]===dir[0]&&d[1]===dir[1]);const nd=(straight&&r()<.42)?straight:opts[Math.floor(r()*opts.length)];dir=nd;cx+=nd[0];cy+=nd[1];path.push([cx,cy]);vis.add(cx+','+cy);}
  if(path.length<3)continue;
  const set=(x,y,ch)=>{if(x>=0&&y>=0&&x<GW&&y<GH)t[y*GW+x]=ch;},get=(x,y)=>(x<0||y<0||x>=GW||y>=GH)?'.':t[y*GW+x];
  for(const[mx,my]of path)for(let j=0;j<3;j++)for(let i=0;i<3;i++)set(mx*3+i,my*3+j,'g');
  for(let k=1;k<path.length-1;k++){const[a,b,c2]=[path[k-1],path[k],path[k+1]];const d1=[b[0]-a[0],b[1]-a[1]],d2=[c2[0]-b[0],c2[1]-b[1]];
   if((d1[0]!==d2[0]||d1[1]!==d2[1])&&r()<.6){const ox=b[0]*3+1+d1[0]-d2[0],oy=b[1]*3+1+d1[1]-d2[1];if(get(ox,oy)==='g')set(ox,oy,'.');}}
  const first=path[0],last=path[path.length-1];const tee=[first[0]*3+1,first[1]*3+1];const cup=[last[0]*3+1+Math.floor(r()*3)-1,last[1]*3+1+Math.floor(r()*3)-1];
  if(get(cup[0],cup[1])!=='g'){cup[0]=last[0]*3+1;cup[1]=last[1]*3+1;}
  const busy=(x,y)=>(x===tee[0]&&y===tee[1])||(x===cup[0]&&y===cup[1])||o.some(q=>q.x===x&&q.y===y);
  const addObj=q=>{if(get(q.x,q.y)==='g'&&!busy(q.x,q.y))o.push(q);};
  let budget=1+diff+Math.floor(r()*2);
  const special={volcano:'boost',space:'well',west:'move',arctic:'ice',fantasy:'port',dino:'move',pirate:'mill',classic:'mill'}[theme];
  const segs=[];for(let k=1;k<path.length-1;k++){const a=path[k-1],b=path[k],c2=path[k+1];const d1=[b[0]-a[0],b[1]-a[1]],d2=[c2[0]-b[0],c2[1]-b[1]];segs.push({k,b,straight:d1[0]===d2[0]&&d1[1]===d2[1],d:d1,d2});}
  for(let i=segs.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[segs[i],segs[j]]=[segs[j],segs[i]];}
  let specialDone=false;
  for(const sg of segs){if(budget<=0)break;const bx=sg.b[0]*3,by=sg.b[1]*3,mx=bx+1,my=by+1;
   if(sg.straight){
    const want=!specialDone?special:['slope','haz','mill','haz','slope','post'][Math.floor(r()*6)];
    if(want==='slope'){const sd=r()<.6?sg.d:[-sg.d[0],-sg.d[1]];const ch=SLOPES[DIRS.findIndex(d=>d[0]===sd[0]&&d[1]===sd[1])];for(let j=0;j<3;j++)for(let i=0;i<3;i++)if(get(bx+i,by+j)==='g')set(bx+i,by+j,ch);}
    else if(want==='haz'){const side=r()<.5?0:2;for(let j=0;j<3;j++)for(let i=0;i<3;i++){const along=sg.d[0]!==0?j:i;if(along===side)set(bx+i,by+j,'h');}}
    else if(want==='mill'){addObj({k:'mill',x:mx,y:my});}
    else if(want==='move'){addObj({k:'move',x:mx,y:my,d:sg.d[0]!==0?'y':'x'});}
    else if(want==='boost'){addObj({k:'boost',x:mx,y:my,d:DIRS.findIndex(d=>d[0]===sg.d[0]&&d[1]===sg.d[1])});const side=r()<.5?0:2;for(let j=0;j<3;j++)for(let i=0;i<3;i++){const along=sg.d[0]!==0?j:i;if(along===side)set(bx+i,by+j,'h');}}
    else if(want==='well'){addObj({k:'well',x:mx,y:my});}
    else if(want==='ice'){for(let j=0;j<3;j++)for(let i=0;i<3;i++)if(get(bx+i,by+j)==='g')set(bx+i,by+j,'i');}
    else if(want==='port'){const tgt=path[Math.min(path.length-2,sg.k+2)];addObj({k:'port',x:mx,y:by+(sg.d[1]>0?0:2),id:0});addObj({k:'port',x:tgt[0]*3+1,y:tgt[1]*3+1,id:1});if(o.filter(q=>q.k==='port').length!==2){for(let i=o.length-1;i>=0;i--)if(o[i].k==='port')o.splice(i,1);}}
    else if(want==='post'){addObj({k:'post',x:mx,y:my});}
    if(want===special)specialDone=true;budget--;
   }else{const ox=sg.b[0]*3+1+sg.d[0]-sg.d2[0],oy=sg.b[1]*3+1+sg.d[1]-sg.d2[1];
    if(r()<.5){for(const[dx,dy]of[[0,0],[-sg.d2[0],-sg.d2[1]],[sg.d[0],sg.d[1]]])if(get(ox+dx,oy+dy)==='g')set(ox+dx,oy+dy,'s');}else addObj({k:r()<.6?'bump':'post',x:mx,y:my});budget--;}
  }
  if(r()<.4&&path.length>2){const b=path[path.length-1];addObj({k:'post',x:b[0]*3+(r()<.5?0:2),y:b[1]*3+(r()<.5?0:2)});}
  set(tee[0],tee[1],'g');set(cup[0],cup[1],'g');
  const h={name:'',t:t.join(''),o:o.filter(q=>get(q.x,q.y)==='g'),tee,cup,theme};const a=analyzeHole(h);
  if(!a.ok||a.len<5)continue;
  h.name=rpickSeed(r,HOLE_WORDS[theme]||HOLE_WORDS.classic);return finishHole(h);
 }
 return holeFromRows(TPL[0].r,'Opening Drive',theme);
}

/* ============================== GOLF: PHYSICS ============================== */
function buildSegs(h){
 const segs=[];const H=new Map(),V=new Map();
 const add=(m,k,v)=>{let a=m.get(k);if(!a){a=[];m.set(k,a);}a.push(v);};
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){if(!playable(tAt(h,x,y)))continue;
  if(!playable(tAt(h,x,y-1)))add(H,y+':t',x);
  if(!playable(tAt(h,x,y+1)))add(H,(y+1)+':b',x);
  if(!playable(tAt(h,x-1,y)))add(V,x+':l',y);
  if(!playable(tAt(h,x+1,y)))add(V,(x+1)+':r',y);}
 const runs=arr=>{arr.sort((a,b)=>a-b);const out=[];let s=arr[0],p=arr[0];for(let i=1;i<=arr.length;i++){if(i<arr.length&&arr[i]===p+1){p=arr[i];continue;}out.push([s,p+1]);if(i<arr.length){s=p=arr[i];}}return out;};
 for(const[k,arr]of H){const y=+k.split(':')[0];for(const[a,b]of runs(arr))segs.push([a,y,b,y]);}
 for(const[k,arr]of V){const x=+k.split(':')[0];for(const[a,b]of runs(arr))segs.push([x,a,x,b]);}
 return segs;
}
function cSeg(b,x1,y1,x2,y2,e,mvx=0,mvy=0){
 const dx=x2-x1,dy=y2-y1,l2=dx*dx+dy*dy;let t=((b.x-x1)*dx+(b.y-y1)*dy)/l2;t=t<0?0:t>1?1:t;
 const cx=x1+dx*t,cy=y1+dy*t;let nx=b.x-cx,ny=b.y-cy;const d2=nx*nx+ny*ny;if(d2>=BR*BR)return 0;
 const d=Math.sqrt(d2)||1e-6;nx/=d;ny/=d;b.x=cx+nx*BR;b.y=cy+ny*BR;const rvx=b.vx-mvx,rvy=b.vy-mvy,vn=rvx*nx+rvy*ny;
 if(vn<0){b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny;const tx=-ny,ty=nx,vt=(b.vx-mvx)*tx+(b.vy-mvy)*ty;b.vx-=vt*.04*tx;b.vy-=vt*.04*ty;return-vn;}return 0;
}
function cCirc(b,cx,cy,r,e,kick=0){let nx=b.x-cx,ny=b.y-cy;const d=Math.hypot(nx,ny),R=r+BR;if(d>=R)return 0;nx/=(d||1e-6);ny/=(d||1e-6);b.x=cx+nx*R;b.y=cy+ny*R;const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny;if(kick){b.vx+=nx*kick;b.vy+=ny*kick;}return-vn;}return 0;}
function cBox(b,cx,cy,hw,hh,mvx,mvy,e){const qx=clamp(b.x,cx-hw,cx+hw),qy=clamp(b.y,cy-hh,cy+hh);let nx=b.x-qx,ny=b.y-qy;let d=Math.hypot(nx,ny);
 if(d===0){const px=hw-Math.abs(b.x-cx),py=hh-Math.abs(b.y-cy);if(px<py){nx=Math.sign(b.x-cx)||1;ny=0;b.x=cx+nx*(hw+BR);}else{ny=Math.sign(b.y-cy)||1;nx=0;b.y=cy+ny*(hh+BR);}d=BR;}
 else{if(d>=BR)return 0;nx/=d;ny/=d;b.x=qx+nx*BR;b.y=qy+ny*BR;}
 const rvx=b.vx-mvx,rvy=b.vy-mvy,vn=rvx*nx+rvy*ny;if(vn<0){b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny;return-vn;}return 0;}
const MILL_L=1.2,MILL_W=1.5;
function millAng(o,t){return t*MILL_W+(o.x*1.7+o.y*.9);}
function moverPos(o,t){const s=Math.sin(t*1.4+(o.x+o.y)*.7),c=Math.cos(t*1.4+(o.x+o.y)*.7)*1.4;return o.d==='x'?[o.x+.5+s,o.y+.5,c,0]:[o.x+.5,o.y+.5+s,0,c];}
function makeWorld(h){const th=THEMES[h.theme]||THEMES.classic;return{hole:h,th,segs:buildSegs(h),t:0,rest:th.golf.railStyle==='metal'?.82:th.golf.railStyle==='ice'?.8:.74,
 bumps:h.o.filter(o=>o.k==='bump'),posts:h.o.filter(o=>o.k==='post'),mills:h.o.filter(o=>o.k==='mill'),movers:h.o.filter(o=>o.k==='move'),ports:h.o.filter(o=>o.k==='port'),boosts:h.o.filter(o=>o.k==='boost'),wells:h.o.filter(o=>o.k==='well')};}
// one physics sub-step; returns 'cup' | 'haz' | 'oob' | null
function subStep(W,b,h,fx,sim){
 const hole=W.hole,cx=Math.floor(b.x),cy=Math.floor(b.y),ch=tAt(hole,cx,cy);let ax=0,ay=0;
 const sd=SLOPE_DIR[ch];if(sd){ax+=sd[0]*SLOPE_A;ay+=sd[1]*SLOPE_A;}
 for(const o of W.boosts)if(o.x===cx&&o.y===cy){const d=DIRS[o.d];ax+=d[0]*BOOST_A;ay+=d[1]*BOOST_A;if(fx)fx('boost');}
 for(const o of W.wells){const dx=o.x+.5-b.x,dy=o.y+.5-b.y,d=Math.hypot(dx,dy);if(d<WELL_R&&d>.2){const f=WELL_A*(1-d/WELL_R);ax+=dx/d*f;ay+=dy/d*f;}}
 b.vx+=ax*h;b.vy+=ay*h;const fr=ch==='s'?FRIC.s:ch==='i'?FRIC.i:FRIC.g;let sp=Math.hypot(b.vx,b.vy);
 if(sp>0){const ns=Math.max(0,sp-(fr[0]+fr[1]*sp)*h);b.vx*=ns/sp;b.vy*=ns/sp;}
 sp=Math.hypot(b.vx,b.vy);if(sp>16){b.vx*=16/sp;b.vy*=16/sp;}
 b.x+=b.vx*h;b.y+=b.vy*h;const t=W.t;let hit=0,hk=null;
 for(const s of W.segs){const im=cSeg(b,s[0],s[1],s[2],s[3],W.rest);if(im>hit){hit=im;hk='wall';}}
 for(const o of W.bumps){const im=cCirc(b,o.x+.5,o.y+.5,.3,.95,3.2);if(im>0){hit=Math.max(hit,im);hk='bump';if(!sim)o.hitT=.35;}}
 for(const o of W.posts){const im=cCirc(b,o.x+.5,o.y+.5,.28,.6);if(im>hit){hit=im;hk='wall';}}
 for(const o of W.mills){const a=millAng(o,t),mx=o.x+.5,my=o.y+.5;const im0=cCirc(b,mx,my,.16,.6);if(im0>hit){hit=im0;hk='wall';}
  for(let k=0;k<2;k++){const aa=a+k*Math.PI/2,dx=Math.cos(aa)*MILL_L,dy=Math.sin(aa)*MILL_L;const qx=clamp(b.x,mx-Math.abs(dx),mx+Math.abs(dx)),qy=clamp(b.y,my-Math.abs(dy),my+Math.abs(dy));
   const vx=-MILL_W*(qy-my),vy=MILL_W*(qx-mx);const im=cSeg(b,mx-dx,my-dy,mx+dx,my+dy,.55,vx,vy);if(im>hit){hit=im;hk='wall';}}}
 for(const o of W.movers){const[px,py,vx,vy]=moverPos(o,t);const hw=o.d==='x'?.46:.17,hh=o.d==='x'?.17:.46;const im=cBox(b,px,py,hw,hh,vx,vy,.6);if(im>hit){hit=im;hk='wall';}}
 if(hit>.5&&fx)fx(hk,hit);
 if(W.ports.length===2&&(b.pcd||0)<=0){for(let k=0;k<2;k++){const p=W.ports[k];if(Math.hypot(b.x-p.x-.5,b.y-p.y-.5)<.3){const q=W.ports[1-k];const s2=Math.hypot(b.vx,b.vy)||1;b.x=q.x+.5+b.vx/s2*.42;b.y=q.y+.5+b.vy/s2*.42;b.pcd=.5;if(fx)fx('portal');break;}}}
 if(b.pcd>0)b.pcd-=h;
 const ccx=hole.cup[0]+.5,ccy=hole.cup[1]+.5,dc=Math.hypot(b.x-ccx,b.y-ccy);sp=Math.hypot(b.vx,b.vy);
 if(dc<CUPR+.14&&sp<2.6&&dc>.02){b.vx+=(ccx-b.x)/dc*7*h;b.vy+=(ccy-b.y)/dc*7*h;}
 if(dc<CUPR){if(sp<6.4)return'cup';if(sp<9&&!b.lip){b.lip=true;const a=hash2(Math.round(b.x*1000),Math.round(b.y*1000),Math.round((b.vx-b.vy)*1000))-.5;const c=Math.cos(a),s=Math.sin(a);const nvx=(b.vx*c-b.vy*s)*.72,nvy=(b.vx*s+b.vy*c)*.72;b.vx=nvx;b.vy=nvy;if(fx)fx('lip');}}else if(dc>CUPR+.2)b.lip=false;
 const c2=tAt(hole,Math.floor(b.x),Math.floor(b.y));if(c2==='h')return'haz';if(!playable(c2))return'oob';
 return null;
}

/* ============================== GOLF: RENDER ============================== */
const HAZ_COL={water:['#2c90e4','#1c6ec0','#9fdcff'],lava:['#ff5c1a','#c42a0a','#ffd23a'],void:['#0a0618','#000000','#b9a8ff'],quicksand:['#c99d55','#a87a3a','#ecd09a'],icewater:['#2a72bf','#1a4f8f','#d8f2ff'],moat:['#2a9db8','#1d7894','#aef0ff'],tar:['#2c2233','#160f1a','#6a5a7a']};
const SAND_COL={classic:'#ecd59c',pirate:'#f3dd9d',volcano:'#8d8086',space:'#aaa3c6',west:'#ebc47f',arctic:'#ffffff',fantasy:'#f3e0ab',dino:'#d9c48b'};
function drawPostTop(c,kind,x,y,r){
 ell(c,x+r*.25,y+r*.35,r,r*.9,'rgba(0,0,0,.25)',null);
 switch(kind){
  case'barrel':ell(c,x,y,r,r,'#9a6234');c.strokeStyle='#5a3a1a';c.lineWidth=r*.12;c.beginPath();c.arc(x,y,r*.68,0,TAU);c.stroke();c.beginPath();c.arc(x,y,r*.35,0,TAU);c.stroke();break;
  case'lavarock':rockBlob(c,x,y+r*.3,r*1.05,r*.65,'#3a3134',x*7+y);c.strokeStyle='#ff8a2a';c.lineWidth=r*.12;c.beginPath();c.moveTo(x-r*.5,y-r*.2);c.lineTo(x,y+r*.1);c.lineTo(x+r*.4,y-r*.3);c.stroke();break;
  case'crystal':poly(c,ngon(0,0,1,6,.5).map(([u,v])=>[x+u*r,y+v*r]),'#a77bff');poly(c,[[x,y],[x+r,y],[x+r*.5,y-r*.87],[x-r*.5,y-r*.87]],'#cfb3ff',null);break;
  case'cactus':ell(c,x,y,r,r,'#3c9a46');c.strokeStyle='rgba(18,70,32,.6)';c.lineWidth=Math.max(1,r*.07);c.beginPath();for(let k=0;k<10;k++){const a=k/10*TAU;c.moveTo(x+Math.cos(a)*r*.22,y+Math.sin(a)*r*.22);c.lineTo(x+Math.cos(a)*r*.94,y+Math.sin(a)*r*.94);}c.stroke();
   ell(c,x-r*.28,y-r*.32,r*.38,r*.26,'rgba(170,235,150,.5)',null);c.fillStyle='#fff6d6';for(let k=0;k<20;k++){const a=k/20*TAU;c.fillRect(x+Math.cos(a)*r*.66-.6,y+Math.sin(a)*r*.66-.6,1.2,1.2);}blobFill(c,[[x-r*.12,y-r*.1,r*.16],[x+r*.12,y-r*.06,r*.15],[x,y+r*.12,r*.15]],'#ff6fa8');break;
  case'snowman':ell(c,x,y+r*.2,r,r,'#ffffff');ell(c,x,y-r*.45,r*.62,r*.62,'#f4fbff');c.fillStyle='#ff8c1a';c.beginPath();c.moveTo(x,y-r*.45);c.lineTo(x+r*.6,y-r*.35);c.lineTo(x,y-r*.3);c.fill();break;
  case'mushroom':ell(c,x,y,r,r,'#e2333c');c.fillStyle='#fff';for(const[dx,dy]of[[-.4,-.3],[.35,-.2],[0,.35],[-.1,-.6]]){c.beginPath();c.arc(x+dx*r,y+dy*r,r*.18,0,TAU);c.fill();}break;
  case'egg':ell(c,x,y,r*.8,r,'#f3ead6');c.fillStyle='#7aa86a';c.beginPath();c.arc(x-r*.3,y-r*.2,r*.15,0,TAU);c.arc(x+r*.25,y+r*.3,r*.12,0,TAU);c.fill();break;
  default:ell(c,x,y,r,r,'#c4673a');ell(c,x,y,r*.7,r*.7,'#5d3c24',null);blobFill(c,[[x-r*.25,y-r*.15,r*.35],[x+r*.25,y-r*.1,r*.32],[x,y+r*.2,r*.3]],'#4fb043');c.fillStyle='#ff6fae';c.beginPath();c.arc(x,y-r*.1,r*.14,0,TAU);c.fill();
 }}
function starFill(c,x,y,R,ri,n,rot,col,line){c.beginPath();for(let k=0;k<n*2;k++){const a=rot+k*Math.PI/n,q=k%2?ri:R,px=x+Math.cos(a)*q,py=y+Math.sin(a)*q;k?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();c.fillStyle=col;c.fill();if(line){c.strokeStyle=line;c.lineWidth=1;c.lineJoin='round';c.stroke();}}
function drawDeco(c,kind,x,y,s,r){
 switch(kind){
  case'palm':ell(c,x+s*.15,y+s*.2,s*.6,s*.5,'rgba(0,0,0,.18)',null);for(let k=0;k<7;k++){const a=k/7*TAU+r;leaf(c,x,y,a,s*.9,k%2?'#3fae3a':'#4fbd47',0,s*.18);}ell(c,x,y,s*.14,s*.14,'#7a4b2b');break;
  case'shrub':ell(c,x+s*.1,y+s*.16,s*.62,s*.46,'rgba(0,40,0,.2)',null);blobUnion(c,[[x-s*.25,y,s*.35],[x+s*.25,y,s*.33],[x,y-s*.25,s*.36]],'#3a9334',1.2);
   blobFill(c,[[x-s*.22,y-s*.06,s*.24],[x+s*.18,y-s*.04,s*.22],[x-s*.03,y-s*.3,s*.25]],'#4caa42');blobFill(c,[[x-s*.2,y-s*.32,s*.12],[x+s*.13,y-s*.13,s*.09]],'#79cf68');
   if(r>.55){c.fillStyle=r>.8?'#ff8ac0':'#fff2a0';for(let k=0;k<4;k++){const a=k*1.9+r*9;c.beginPath();c.arc(x+Math.cos(a)*s*.27,y-s*.1+Math.sin(a)*s*.2,s*.045,0,TAU);c.fill();}}break;
  case'lavarock':rockBlob(c,x,y,s*.5,s*.32,'#2e2629',r*999);c.strokeStyle='#ff7a1a';c.lineWidth=1.2;c.beginPath();c.moveTo(x-s*.25,y-s*.05);c.lineTo(x+s*.15,y+s*.05);c.stroke();break;
  case'stars':sparkle(c,x,y,s*.25,r>.5?'#fff':'#bfe9ff');if(r>.7){ell(c,x+s*.3,y+s*.3,s*.16,s*.16,'#ff9d5a');}break;
  case'cactus':{const R=s*(.24+r*.1);ell(c,x+s*.08,y+s*.12,R*1.12,R,'rgba(110,60,10,.22)',null);ell(c,x,y,R,R,'#3c9a46');
   c.strokeStyle='rgba(18,70,32,.6)';c.lineWidth=Math.max(1,s*.022);c.beginPath();for(let k=0;k<10;k++){const a=k/10*TAU+r*3;c.moveTo(x+Math.cos(a)*R*.22,y+Math.sin(a)*R*.22);c.lineTo(x+Math.cos(a)*R*.94,y+Math.sin(a)*R*.94);}c.stroke();
   ell(c,x-R*.28,y-R*.32,R*.38,R*.26,'rgba(170,235,150,.5)',null);c.fillStyle='#fff6d6';for(let k=0;k<20;k++){const a=k/20*TAU+r;c.fillRect(x+Math.cos(a)*R*.66-.6,y+Math.sin(a)*R*.66-.6,1.2,1.2);}
   if(r>.55)blobFill(c,[[x-R*.12,y-R*.1,R*.16],[x+R*.12,y-R*.06,R*.15],[x,y+R*.12,R*.15]],r>.8?'#ff6fa8':'#ffcf3a');
   if(r<.35)rockBlob(c,x+s*.48,y-s*.18,s*.14,s*.09,'#b0906a',r*999);break;}
  case'snowpine':{const rot=r*TAU;ell(c,x+s*.12,y+s*.17,s*.5,s*.44,'rgba(50,80,130,.2)',null);
   [[.58,.37,'#1a573d'],[.45,.28,'#226e4a'],[.31,.19,'#2c875a']].forEach(([R,ri,col],i)=>{const ro=rot+i*.35;starFill(c,x,y,s*R,s*ri,9,ro,col,i?null:'rgba(10,40,30,.5)');
    c.fillStyle='rgba(250,253,255,.96)';for(let k=0;k<9;k++){const a=ro+k*TAU/9;if(Math.cos(a+2.36)<.15)continue;c.beginPath();c.ellipse(x+Math.cos(a)*s*R*.74,y+Math.sin(a)*s*R*.74,s*.075,s*.05,a,0,TAU);c.fill();}});
   ell(c,x-s*.03,y-s*.03,s*.1,s*.09,'#f8fcff',null);break;}
  case'flowers':{const cols=['#ff7eb6','#ffe066','#ffffff','#b98cff'];for(let k=0;k<4;k++){const fx=x+Math.cos(k*1.7+r*6)*s*.3,fy=y+Math.sin(k*1.7+r*6)*s*.3;c.fillStyle=cols[(k+Math.floor(r*4))%4];c.beginPath();c.arc(fx,fy,s*.1,0,TAU);c.fill();}break;}
  case'fern':for(let k=0;k<6;k++){const a=k/6*TAU+r;leaf(c,x,y,a,s*.6,k%2?'#3ea83a':'#2f8f30',0,s*.15);}break;
 }}
function drawRail(c,x0,y0,x1,y1,g,cs,horiz){
 const st=g.railStyle,hgt=cs*.08,w=x1-x0,h=y1-y0;
 const side=c.createLinearGradient(0,y0,0,y1+1);side.addColorStop(0,shade(g.rail,-.12));side.addColorStop(1,shade(g.rail,-.38));c.fillStyle=side;c.fillRect(x0,y0,w,h);
 const top=horiz?c.createLinearGradient(0,y0-hgt,0,y1-hgt):c.createLinearGradient(x0,0,x1,0);top.addColorStop(0,shade(g.railTop,.18));top.addColorStop(1,shade(g.railTop,-.08));c.fillStyle=top;c.fillRect(x0,y0-hgt,w,h);
 c.fillStyle='rgba(255,255,255,.32)';if(horiz)c.fillRect(x0,y0-hgt,w,Math.max(1,h*.2));else c.fillRect(x0,y0-hgt,Math.max(1,w*.2),h);
 c.strokeStyle='rgba(0,0,0,.24)';c.lineWidth=Math.max(.6,cs*.025);
 if(st==='wood'||st==='log'){c.beginPath();if(horiz){c.moveTo(x0,(y0+y1)/2-hgt);c.lineTo(x1,(y0+y1)/2-hgt);}else{c.moveTo((x0+x1)/2,y0-hgt);c.lineTo((x0+x1)/2,y1-hgt);}c.stroke();
  if(st==='log'){c.fillStyle='rgba(60,35,15,.35)';for(let k=0;k<3;k++){const t=(k+.5)/3;c.beginPath();c.arc(horiz?lerp(x0,x1,t):(x0+x1)/2,horiz?(y0+y1)/2-hgt:lerp(y0,y1,t)-hgt,cs*.03,0,TAU);c.fill();}}}
 if(st==='brick'||st==='stone'){const step=cs*(st==='brick'?.34:.5);c.beginPath();if(horiz){for(let x=x0+step;x<x1;x+=step){c.moveTo(x,y0-hgt);c.lineTo(x,y1-hgt);}}else{for(let y=y0+step;y<y1;y+=step){c.moveTo(x0,y-hgt);c.lineTo(x1,y-hgt);}}c.stroke();}
 if(st==='metal'||st==='obsidian'){c.save();c.shadowColor=g.rail2;c.shadowBlur=cs*.18;c.strokeStyle=g.rail2;c.lineWidth=Math.max(1,cs*.05);c.beginPath();if(horiz){c.moveTo(x0,(y0+y1)/2-hgt);c.lineTo(x1,(y0+y1)/2-hgt);}else{c.moveTo((x0+x1)/2,y0-hgt);c.lineTo((x0+x1)/2,y1-hgt);}c.stroke();c.restore();}
 if(st==='ice'){c.fillStyle='rgba(255,255,255,.6)';if(horiz)c.fillRect(x0,y0-hgt,w,h*.35);else c.fillRect(x0,y0-hgt,w*.35,h);}
}
function drawHoleStatic(c,h,cs,mini=false,margin=0,resort=null){
 const th=THEMES[h.theme]||THEMES.classic,g=th.golf,r=mulberry32(hashStr(h.t)+7);
 const W=GW*cs,H=GH*cs,edges=resort?holeScenicEdges(h):null;
 if(resort)paintScenicBase(c,h,cs,edges);
 else{c.fillStyle=g.bg;c.fillRect(-margin,-margin,W+margin*2,H+margin*2);}
 if(!mini&&!resort){
  drawAttraction(c,h,cs,margin);
  const gs=th.gs,dk=shade(g.bg,-.28),lt=shade(g.bg,.25);
  for(let i=0;i<120;i++){const x=-margin+r()*(W+margin*2),y=-margin+r()*(H+margin*2);const cx=Math.floor(x/cs),cy=Math.floor(y/cs);if(playable(tAt(h,cx,cy)))continue;
   if(gs==='lawn'||gs==='tropic'||gs==='meadow'||gs==='jungle'){c.strokeStyle=r()<.7?dk:lt;c.lineWidth=Math.max(1,cs*.03);c.lineCap='round';c.beginPath();for(let k=-1;k<=1;k++){c.moveTo(x+k*cs*.04,y);c.lineTo(x+k*cs*.08,y-cs*(.1+r()*.06));}c.stroke();
    if((gs==='meadow'||gs==='tropic')&&r()<.25){const fc=['#ff7eb6','#ffe066','#ffffff','#b98cff'][Math.floor(r()*4)];c.fillStyle=fc;for(let k=0;k<5;k++){const a=k/5*TAU;c.beginPath();c.arc(x+Math.cos(a)*cs*.035,y+Math.sin(a)*cs*.035,cs*.03,0,TAU);c.fill();}}}
   else if(gs==='desert'){c.fillStyle=r()<.5?'rgba(140,90,40,.35)':'rgba(255,240,200,.35)';c.beginPath();c.ellipse(x,y,cs*.05,cs*.03,0,0,TAU);c.fill();}
   else if(gs==='snow'){c.fillStyle='rgba(255,255,255,.95)';c.fillRect(x-cs*.03,y,cs*.06,1);c.fillRect(x,y-cs*.03,1,cs*.06);if(r()<.2){c.fillStyle='rgba(150,190,235,.25)';c.beginPath();c.ellipse(x,y,cs*.4,cs*.15,0,0,TAU);c.fill();}}
   else if(gs==='basalt'){if(r()<.2){c.save();c.shadowColor='#ff6a00';c.shadowBlur=cs*.15;c.strokeStyle='#ff8a2a';c.lineWidth=Math.max(1,cs*.03);c.beginPath();c.moveTo(x,y);c.lineTo(x+cs*.2,y+cs*.06);c.lineTo(x+cs*.35,y-cs*.03);c.stroke();c.restore();}else{c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x,y,cs*.05,cs*.03);}}
   else if(gs==='moon'){if(r()<.15){c.fillStyle='rgba(10,5,30,.4)';c.beginPath();c.ellipse(x,y,cs*.18,cs*.12,0,0,TAU);c.fill();c.strokeStyle='rgba(190,170,255,.35)';c.lineWidth=1;c.beginPath();c.ellipse(x,y+1,cs*.18,cs*.12,0,.2,Math.PI-.2);c.stroke();}}}
  for(let y=-3;y<GH+3;y++)for(let x=-3;x<GW+3;x++){if(playable(tAt(h,x,y)))continue;let near=false;for(const[dx,dy]of DIRS)if(playable(tAt(h,x+dx,y+dy)))near=true;if(near)continue;if(r()<.16)drawDeco(c,g.deco,(x+.5)*cs+(r()-.5)*cs*.4,(y+.5)*cs+(r()-.5)*cs*.4,cs*(.75+r()*.45),r());}
  // the playing surface sits on a raised table that casts a soft shadow
  c.save();c.shadowColor='rgba(0,0,0,.4)';c.shadowBlur=cs*.42;c.shadowOffsetX=cs*.09;c.shadowOffsetY=cs*.29;c.beginPath();
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(playable(tAt(h,x,y)))c.rect(x*cs-cs*.24,y*cs-cs*.24,cs*1.48,cs*1.48);c.fillStyle=shade(g.rail,-.3);c.fill();c.restore();
 }
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const ch=tAt(h,x,y);if(!playable(ch))continue;const X=x*cs,Y=y*cs;
  c.fillStyle=resort?shade(RESORT_TURF[h.theme],.018*Math.sin(y*1.4+x*.53)+(y%2?.026:-.016)):g.felt;c.fillRect(X,Y,cs+.5,cs+.5);
  if(!mini&&!resort){c.fillStyle=y%2?'rgba(9,52,36,.08)':'rgba(238,255,195,.095)';c.fillRect(X,Y,cs+.5,cs+.5);}else if(mini&&y%2){c.fillStyle=g.felt2;c.fillRect(X,Y,cs+.5,cs+.5);}
  if(!mini&&ch!=='h'){const grain=resort?28:6;c.fillStyle='rgba(241,248,194,.17)';for(let k=0;k<grain;k++)c.fillRect(X+r()*cs,Y+r()*cs,.7+r(),.7);c.fillStyle='rgba(24,40,17,.12)';for(let k=0;k<grain;k++)c.fillRect(X+r()*cs,Y+r()*cs,1.15,.9);}
  if(ch==='s'){c.fillStyle=SAND_COL[h.theme]||'#ecd59c';c.fillRect(X,Y,cs+.5,cs+.5);if(!mini){c.fillStyle='rgba(120,90,40,.22)';for(let k=0;k<18;k++)c.fillRect(X+r()*cs,Y+r()*cs,1.2,1.2);if(!resort){c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=1;c.beginPath();c.arc(X+cs*.5,Y+cs*.5,cs*.32,0,TAU);c.stroke();}}}
  else if(ch==='i'){const ig=c.createLinearGradient(X,Y,X+cs,Y+cs);ig.addColorStop(0,'#e6f8ff');ig.addColorStop(1,'#bfe6fa');c.fillStyle=ig;c.fillRect(X,Y,cs+.5,cs+.5);c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1;c.beginPath();c.moveTo(X+cs*.2,Y+cs*.8);c.lineTo(X+cs*.55,Y+cs*.3);c.moveTo(X+cs*.5,Y+cs*.9);c.lineTo(X+cs*.85,Y+cs*.45);c.stroke();}
  else if(ch==='h'){const hc=HAZ_COL[g.haz];const hg=c.createRadialGradient(X+cs*.5,Y+cs*.5,cs*.1,X+cs*.5,Y+cs*.5,cs*.8);hg.addColorStop(0,hc[1]);hg.addColorStop(1,hc[0]);c.fillStyle=hg;c.fillRect(X,Y,cs+.5,cs+.5);
   for(const[dx,dy]of DIRS){if(tAt(h,x+dx,y+dy)!=='h'&&playable(tAt(h,x+dx,y+dy))){c.fillStyle=g.haz==='lava'?'#3a2a2a':g.haz==='void'?'#5a3aa8':'rgba(255,255,255,.6)';const w=cs*.09;if(dx===0)c.fillRect(X,dy<0?Y:Y+cs-w,cs,w);else c.fillRect(dx<0?X:X+cs-w,Y,w,cs);}}
   if(g.haz==='void'&&!mini){for(let k=0;k<4;k++){c.fillStyle='rgba(255,255,255,.7)';c.fillRect(X+r()*cs,Y+r()*cs,1,1);}}}
  else if(SLOPE_DIR[ch]){const d=SLOPE_DIR[ch];const gr=c.createLinearGradient(X+cs/2-d[0]*cs/2,Y+cs/2-d[1]*cs/2,X+cs/2+d[0]*cs/2,Y+cs/2+d[1]*cs/2);gr.addColorStop(0,'rgba(255,255,255,.18)');gr.addColorStop(1,'rgba(0,0,0,.16)');c.fillStyle=gr;c.fillRect(X,Y,cs+.5,cs+.5);}
 }
 if(resort)paintResortSurfaces(c,h,cs);
 const rt=cs*(mini?.16:.22);
 if(!mini){c.save();c.beginPath();for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(playable(tAt(h,x,y)))c.rect(x*cs,y*cs,cs+.5,cs+.5);c.clip();const lg=c.createLinearGradient(0,0,W,H);lg.addColorStop(0,'rgba(255,255,230,.13)');lg.addColorStop(.55,'rgba(255,255,255,0)');lg.addColorStop(1,'rgba(0,20,10,.1)');c.fillStyle=lg;c.fillRect(0,0,W,H);c.restore();}
 // soft inner shadow under the rails
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){if(!playable(tAt(h,x,y)))continue;const X=x*cs,Y=y*cs;
  if(!playable(tAt(h,x,y-1))){const gg=c.createLinearGradient(0,Y,0,Y+cs*.24);gg.addColorStop(0,'rgba(0,0,0,.26)');gg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gg;c.fillRect(X,Y,cs,cs*.24);}
  if(!playable(tAt(h,x-1,y))){const gg=c.createLinearGradient(X,0,X+cs*.18,0);gg.addColorStop(0,'rgba(0,0,0,.18)');gg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gg;c.fillRect(X,Y,cs*.18,cs);}}
 if(!mini&&!resort)for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){if(!playable(tAt(h,x,y))||playable(tAt(h,x,y+1)))continue;const X=x*cs,Y=y*cs,ext=(dx)=>playable(tAt(h,x+dx,y))?0:rt;const tg=c.createLinearGradient(0,Y+cs+rt,0,Y+cs+rt+cs*.24);tg.addColorStop(0,shade(g.rail,-.42));tg.addColorStop(1,shade(g.rail,-.6));c.fillStyle=tg;c.fillRect(X-ext(-1),Y+cs+rt-1,cs+ext(-1)+ext(1),cs*.24);}
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){if(tAt(h,x,y)!=='#')continue;const X=x*cs,Y=y*cs;c.fillStyle=shade(g.rail,-.3);c.fillRect(X,Y,cs,cs);c.fillStyle=g.railTop;c.fillRect(X+1,Y+1-cs*.12,cs-2,cs-2);c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=1;c.strokeRect(X+cs*.2,Y+cs*.1,cs*.6,cs*.5);}
 if(resort)paintScenicCurb(c,h,cs,edges);
 else for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){if(!playable(tAt(h,x,y)))continue;const X=x*cs,Y=y*cs,p=(dx,dy)=>playable(tAt(h,x+dx,y+dy));
  if(!p(0,-1))drawRail(c,X-(p(-1,0)?0:rt),Y-rt,X+cs+(p(1,0)?0:rt),Y,g,cs,true);
  if(!p(-1,0))drawRail(c,X-rt,Y-(p(0,-1)?0:rt),X,Y+cs+(p(0,1)?0:rt),g,cs,false);
  if(!p(1,0))drawRail(c,X+cs,Y-(p(0,-1)?0:rt),X+cs+rt,Y+cs+(p(0,1)?0:rt),g,cs,false);
  if(!p(0,1))drawRail(c,X-(p(-1,0)?0:rt),Y+cs,X+cs+(p(1,0)?0:rt),Y+cs+rt,g,cs,true);}
 for(const o of h.o)if(o.k==='post')drawPostTop(c,g.post,(o.x+.5)*cs,(o.y+.5)*cs,cs*.28);
 const[tx,ty]=h.tee;
 if(resort)ell(c,(tx+.5)*cs,(ty+.5)*cs,cs*.35,cs*.35,rgba('#233c23',.29),rgba('#fff7db',.74),Math.max(1,cs*.029));
 else{rr(c,(tx+.16)*cs,(ty+.16)*cs,cs*.68,cs*.68,cs*.14);fillStroke(c,shade(g.felt,-.28),'#eaf8c9',Math.max(1,cs*.03));c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=1;for(let k=1;k<4;k++){c.beginPath();c.moveTo((tx+.2)*cs,(ty+.16+k*.17)*cs);c.lineTo((tx+.8)*cs,(ty+.16+k*.17)*cs);c.stroke();}}
 c.fillStyle='#fff';c.beginPath();c.arc((tx+.5)*cs,(ty+.5)*cs,cs*.07,0,TAU);c.fill();
 const[ux,uy]=h.cup;const gx=(ux+.5)*cs,gy=(uy+.5)*cs;c.beginPath();c.arc(gx,gy,CUPR*cs*1.12,0,TAU);c.fillStyle='rgba(255,255,255,.85)';c.fill();
 const cg=c.createRadialGradient(gx-cs*.04,gy-cs*.09,0,gx,gy,CUPR*cs);cg.addColorStop(0,'#000');cg.addColorStop(.75,'#141414');cg.addColorStop(1,'#3a3a3a');c.beginPath();c.arc(gx,gy,CUPR*cs*.94,0,TAU);c.fillStyle=cg;c.fill();
 c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.beginPath();c.arc(gx,gy,CUPR*cs*.94,Math.PI*1.1,Math.PI*1.9);c.stroke();
 if(mini){for(const o of h.o){if(o.k==='post')continue;const X=(o.x+.5)*cs,Y=(o.y+.5)*cs;const col={bump:'#e5483e',mill:g.mill[1],move:'#ffd23a',port:o.id?'#ff9a3a':'#3ae8ff',boost:'#ffd23a',well:'#a77bff'}[o.k]||'#fff';ell(c,X,Y,cs*.3,cs*.3,col,null);}}
}
const _thumbCache=new Map();
function holeThumb(h,size=72){const key=h.t+JSON.stringify(h.o)+h.tee+h.cup+h.theme+size;let u=_thumbCache.get(key);if(u)return u;const cs=size/GW;const cv=makeCanvas(size*2,size*2);const c=cv.getContext('2d');c.scale(2,2);drawHoleStatic(c,h,cs,true);u=cv.toDataURL();if(_thumbCache.size>300)_thumbCache.clear();_thumbCache.set(key,u);return u;}

/* ============================== GOLF: CONTROLLER ============================== */
const Golf={on:false,mode:'practice',W:null,ball:null,hole:null,course:null,idx:0,strokes:0,penalties:0,hazT:0,state:'aim',cs:30,ys:1,ca:1,sa:0,courseFrame:null,ox:0,oy:0,cv:null,ctx:null,stat:null,dpr:1,
 aim:null,parts:[],floats:[],trail:[],still:0,round:null,shotFrom:null,sunk:false,_bt:0,amb:[],rings:[],works:[],
 init(){this.cv=$('#gcv');this.ctx=this.cv.getContext('2d');
  this.cv.addEventListener('pointerdown',e=>this.down(e));this.cv.addEventListener('pointermove',e=>this.move(e));this.cv.addEventListener('pointerup',e=>this.up(e));this.cv.addEventListener('pointercancel',()=>{this.aim=null;Editor.painting=false;});},
 open(o){
  this.course=o.course||null;this.idx=o.idx||0;this.mode=o.mode||'practice';this.round=o.round||null;
  const h=o.hole||(this.course?this.course.holes[this.idx]:genHole('classic',Date.now(),2));this.loadHole(h);if(o.checkpoint)this.restoreShot(o.checkpoint);
  UI.closeSheet();App.setMode('golf');this.on=true;$('#golf').hidden=false;this.resize();
  this.returnSheet=o.returnSheet||null;
  if(this.mode==='edit')Editor.start(h,this.course,this.idx,o.library);else{Editor.stop();this.hud();this.resize();this.intro();}
  Snd.play('pop');
 },
 loadHole(h){this.hole=h;this.W=makeWorld(h);this.amb=[];this.rings=[];this.works=[];this.ball={x:h.tee[0]+.5,y:h.tee[1]+.5,vx:0,vy:0,sink:0,lip:false,pcd:0};this.shotFrom=[this.ball.x,this.ball.y];this.strokes=0;this.penalties=0;this.still=0;this.hazT=0;this.swingUntil=0;this.state='aim';this.sunk=false;this.parts=[];this.floats=[];this.trail=[];this.stat=null;this.aim=null;this.hideBanner();if(this.on){this.resize();this.intro();}},
 restoreShot(s){
  this.state=s.state;this.ball={...s.ball};this.shotFrom=[...s.shotFrom];this.strokes=s.strokes;
  this.penalties=s.penalties;this.W.t=s.worldTime;this.still=s.still;this.hazT=s.hazT;
 },
 intro(){if(Editor.on)return;const el=$('#gIntro');if(!el)return;const h=this.hole,c=this.mode==='round';
  el.classList.remove('world-arrival');
  el.innerHTML=`<small>${c?`Hole ${this.idx+1} of ${this.course.holes.length}`:this.mode==='practice'?'Practice green':'Test play'}</small><b>${esc(h.name||'Custom hole')}</b><span>Par ${h.par}</span>`;
  el.hidden=false;el.classList.remove('go');void el.offsetWidth;el.classList.add('go');clearTimeout(this._it);this._it=setTimeout(()=>{el.hidden=true;},2300);},
 worldArrival(){
  const h=this.hole,el=$('#gIntro'),theme=THEMES[h.theme];
  if(!motionEnabled()){el.hidden=true;return;}
  el.classList.add('world-arrival');
  el.innerHTML=`<img alt="" src="${imgUrl('logo_'+h.theme)}"><small>${esc(theme.name)} · Hole ${this.idx+1}</small><b>${esc(h.name)}</b><button class="btn ghost xs" data-act="skipWorld">Skip</button>`;
  clearTimeout(this._it);this._it=setTimeout(()=>{el.hidden=true;},1550);
  Snd.worldArrival(h.theme);
 },
 close(){const back=this.returnSheet;this.returnSheet=null;this.on=false;$('#golf').hidden=true;Editor.stop();this.hideBanner();App.setMode(App.hasPark()?'park':'title');if(App.hasPark()){UI.refresh(true);Save.auto();if(back)UI.openSheet('architect',back);}Snd.play('close');},
 resize(){
  if(!this.on)return;
  const width=innerWidth,height=innerHeight;
  this.dpr=Math.min(devicePixelRatio||1,2);
  this.cv.width=Math.round(width*this.dpr);this.cv.height=Math.round(height*this.dpr);
  this.cv.style.width=width+'px';this.cv.style.height=height+'px';
  const editor=Editor.on,portrait=height>=width;
  const sideControls=!portrait&&height<=540;
  const topBar=$('#gTop').getBoundingClientRect(),bottomBar=(editor?$('#gPal'):$('#gBot')).getBoundingClientRect();
  const area={
   left:sideControls?topBar.right+6:11,right:sideControls?bottomBar.left-6:width-11,
   top:sideControls?11:topBar.bottom+9,bottom:sideControls?height-11:bottomBar.top-8,
  };
  const angled=!editor&&!park?.settings.golfOverhead;
  const yaw=angled?(portrait?.24:.46):0;
  this.ca=Math.cos(yaw);this.sa=Math.sin(yaw);this.ys=angled?(portrait?.81:.76):1;
  const bounds=this.projectedBounds(editor);
  const spanX=bounds.right-bounds.left,spanY=bounds.bottom-bounds.top;
  const vertical=editor?.66:sideControls?1.4:3.25;
  const horizontal=editor?.8:sideControls?.9:1.24;
  this.cs=Math.max(9,Math.floor(Math.min((area.right-area.left)/(spanX+horizontal),
   (area.bottom-area.top)/(spanY+vertical),editor?999:88)));
  this.ox=(area.left+area.right-(bounds.left+bounds.right)*this.cs)*.5;
  const bias=editor||sideControls?0:this.cs*.25;
  this.oy=(area.top+area.bottom-(bounds.top+bounds.bottom)*this.cs)*.5+bias;
  this.courseFrame={left:this.ox+bounds.left*this.cs,right:this.ox+bounds.right*this.cs,
   top:this.oy+bounds.top*this.cs,bottom:this.oy+bounds.bottom*this.cs};
  this.stat=null;
 },
 projectedBounds(editor){
  const points=[];
  if(!editor&&this.hole){
   for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(tAt(this.hole,x,y)!=='.')
    points.push([x,y],[x+1,y],[x,y+1],[x+1,y+1]);
  }
  if(!points.length)points.push([0,0],[GW,0],[0,GH],[GW,GH]);
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const [x,y] of points){
   const u=this.ca*x-this.sa*y,v=this.ys*(this.sa*x+this.ca*y);
   left=Math.min(left,u);right=Math.max(right,u);top=Math.min(top,v);bottom=Math.max(bottom,v);
  }
  return {left,right,top,bottom};
 },
 worldTransform(c){
  const d=this.dpr;
  c.setTransform(d*this.ca,d*this.ys*this.sa,-d*this.sa,d*this.ys*this.ca,d*this.ox,d*this.oy);
 },
 screenOf(x,y){
  return [this.ox+this.cs*(this.ca*x-this.sa*y),this.oy+this.cs*this.ys*(this.sa*x+this.ca*y)];
 },
 worldDelta(dx,dy){return [this.ca*dx+this.sa*dy/this.ys,-this.sa*dx+this.ca*dy/this.ys];},
 cellAt(sx,sy){
  const [x,y]=this.worldDelta(sx-this.ox,sy-this.oy);
  return [x/this.cs,y/this.cs];
 },
 toCell(e){
  const rect=this.cv.getBoundingClientRect();
  return this.cellAt(e.clientX-rect.left,e.clientY-rect.top);
 },
 buildStatic(){
  const W=this.cv.width,H=this.cv.height,s=makeCanvas(W,H),c=s.getContext('2d');
  c.setTransform(this.dpr,0,0,this.dpr,0,0);
  if(!Editor.on)drawScenicBackdrop(c,this);
  this.worldTransform(c);
  const margin=Math.max(W,H)/this.dpr;
  drawHoleStatic(c,this.hole,this.cs,false,margin,Editor.on?null:this);
  c.setTransform(1,0,0,1,0,0);
  const gradient=c.createRadialGradient(W*.45,H*.38,Math.min(W,H)*.37,W*.53,H*.57,Math.max(W,H)*.77);
  gradient.addColorStop(0,'rgba(15,31,53,0)');gradient.addColorStop(1,'rgba(15,31,53,.28)');
  c.fillStyle=gradient;c.fillRect(0,0,W,H);this.stat=s;
 },
 down(e){e.preventDefault();if(Editor.on)return Editor.down(e);if(this.state!=='aim')return;try{this.cv.setPointerCapture(e.pointerId);}catch(_){}this.aim={x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,id:e.pointerId};},
 move(e){if(Editor.on)return Editor.move(e);if(!this.aim||e.pointerId!==this.aim.id)return;this.aim.x=e.clientX;this.aim.y=e.clientY;},
 up(e){Snd.unlock();if(Editor.on)return Editor.up(e);if(!this.aim||e.pointerId!==this.aim.id)return;const a=this.shotVec();this.aim=null;if(a&&a.p>.04)this.shoot(a.dx*a.p*VMAX,a.dy*a.p*VMAX,a.p);},
 shotVec(){const a=this.aim;if(!a)return null;const dx=a.x0-a.x,dy=a.y0-a.y,d=Math.hypot(dx,dy);if(d<6)return null;const maxD=Math.min(window.innerWidth,window.innerHeight)*.36;const [wx,wy]=this.worldDelta(dx,dy),len=Math.hypot(wx,wy);return{dx:wx/len,dy:wy/len,p:clamp(d/maxD,0,1)};},
 shoot(vx,vy,p){const b=this.ball;b.vx=vx;b.vy=vy;this.shotFrom=[b.x,b.y];this.strokes++;this.swingUntil=performance.now()+420;this.state='roll';this.still=0;Snd.play('putt',p);this.hud();CourseRound.saveCheckpoint();},
 fx(k,v){const G=Golf;if(k==='wall')Snd.play('bounce',v);else if(k==='bump'){Snd.play('bumper');G.burst(G.ball.x,G.ball.y,'#ff6a5a',8);}else if(k==='portal'){Snd.play('portal');G.burst(G.ball.x,G.ball.y,'#7af0ff',14);}else if(k==='boost'){if(G.W.t-G._bt>.4){Snd.play('boost');G._bt=G.W.t;}}else if(k==='lip')Snd.play('bounce',3);},
 frame(dt){if(!this.on)return;const b=this.ball,W=this.W;
  if(this.state==='roll'){const sp=Math.hypot(b.vx,b.vy);const n=Math.min(48,Math.max(1,Math.ceil(sp*dt/.04)));const h=dt/n;let ev=null;
   for(let i=0;i<n;i++){W.t+=h;ev=subStep(W,b,h,this.fx);if(ev)break;}
   if(motionEnabled()&&sp>3&&Math.random()<.5)this.trail.push({x:b.x,y:b.y,t:.3});
   if(ev==='cup')this.sink();else if(ev==='haz')this.hazard();else if(ev==='oob')this.resetAfterShot(true);
   else{const ch=tAt(this.hole,Math.floor(b.x),Math.floor(b.y));if(ch==='s'&&sp>2&&Math.random()<.3)this.burst(b.x,b.y,SAND_COL[this.hole.theme],2,.6);
    const s2=Math.hypot(b.vx,b.vy);if(s2<.12){this.still+=dt;const need=SLOPE_DIR[ch]?.55:.2;if(this.still>need)this.resetAfterShot(false);}else this.still=0;}}
  else W.t+=dt;
  if(this.state==='sink'){b.sink+=dt*3;const cx=this.hole.cup[0]+.5,cy=this.hole.cup[1]+.5;b.x=lerp(b.x,cx,.25);b.y=lerp(b.y,cy,.25);if(b.sink>=1){this.sunk=true;this.finish(false);}}
  if(this.state==='haz'){this.hazT-=dt;if(this.hazT<=0)this.resetAfterShot(true);}
  for(const o of W.bumps)if(o.hitT>0)o.hitT-=dt;
  for(const p of this.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;p.t-=dt;}this.parts=this.parts.filter(p=>p.t>0);
  for(const f of this.floats){f.t-=dt;f.y-=dt*.8;}this.floats=this.floats.filter(f=>f.t>0);for(const t of this.trail)t.t-=dt;this.trail=this.trail.filter(t=>t.t>0);
  this.draw();},
 resetAfterShot(returnToStart){
  const b=this.ball;
  if(returnToStart){[b.x,b.y]=this.shotFrom;b.sink=0;}
  b.vx=b.vy=0;
  this.state='aim';
  if(this.strokes>=12)this.finish(true);
  else CourseRound.saveCheckpoint();
 },
 burst(x,y,col,n=10,sp=2.5){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=Math.random()*sp;this.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,g:3,t:.4+Math.random()*.5,col,r:.05+Math.random()*.05});}},
 confetti(){if(!motionEnabled())return;const cols=['#ffcf3a','#ff5b4f','#39c25a','#2f8df2','#8b52f2','#ff6fae'];for(let i=0;i<70;i++){const a=-Math.PI/2+(Math.random()-.5)*2.2,s=4+Math.random()*6;this.parts.push({x:this.hole.cup[0]+.5,y:this.hole.cup[1]+.5,vx:Math.cos(a)*s,vy:Math.sin(a)*s,g:7,t:1.2+Math.random(),col:cols[i%6],r:.07,conf:true});}},
 sink(){const b=this.ball;b.vx=b.vy=0;this.state='sink';Snd.play('cup');this.burst(this.hole.cup[0]+.5,this.hole.cup[1]+.5,'#ffffff',14,2.2);this.rings.push({x:this.hole.cup[0]+.5,y:this.hole.cup[1]+.5,t:0},{x:this.hole.cup[0]+.5,y:this.hole.cup[1]+.5,t:-.18});CourseRound.saveCheckpoint();},
 hazard(){const b=this.ball;this.state='haz';this.hazT=.9;const hz=this.W.th.golf.haz;this.strokes++;this.penalties++;
  if(hz==='lava'||hz==='tar'){Snd.play('sizzle');this.burst(b.x,b.y,hz==='lava'?'#ff8a2a':'#6a5a7a',16,3);}else if(hz==='void'){Snd.play('portal');this.burst(b.x,b.y,'#b9a8ff',16,2);}else if(hz==='quicksand'){Snd.play('sink');this.burst(b.x,b.y,'#c99d55',10,1.5);}else{Snd.play('splash');this.burst(b.x,b.y,'#bfe8ff',18,3.5);}
  this.floats.push({x:b.x,y:b.y-.3,t:1.3,txt:'+1 penalty',col:'#ff6a5a'});this.hud();CourseRound.saveCheckpoint();},
 finish(picked){
  if(this.state==='done'||this.mode==='edit')return;
  this.state='done';
  const strokes=this.strokes+Number(picked);
  if(this.mode==='round'){
   const result=CourseRound.finish(picked,strokes,this.penalties);
   if(result)this.showRoundResult(result,true);
   return;
  }
  const btns=this.mode==='test'?[['editBack','Back to editor','green']]:
   [['practiceNew','New hole','green'],['golfExit',App.hasPark()?'Back to park':'Back to title','ghost']];
  btns.splice(1,0,['retryHole',this.mode==='test'?'Test again':'Practice again','blue']);
  this.showHoleResult({strokes,picked,penalties:this.penalties,cash:0},btns,true);
 },
 showRoundResult(result,celebrate=false){
  this.state='done';
  this.strokes=result.strokes;
  this.penalties=result.penalties;
  if(!result.picked){this.sunk=true;this.ball.x=this.hole.cup[0]+.5;this.ball.y=this.hole.cup[1]+.5;this.ball.sink=1;}
  this.hud();
  const final=this.round.phase==='complete';
  const buttons=final?[['scorecard','See scorecard','green']]:
   [['nextHole','Next hole','green'],['roundMenu','Pause round','ghost']];
  this.showHoleResult(result,buttons,celebrate);
 },
 showHoleResult(result,buttons,celebrate){
  const {strokes,picked,penalties,cash}=result,rel=strokes-this.hole.par;
  const title=picked?'Picked up':strokes===1?'Hole in one!':rel<=-3?'Albatross!':rel===-2?'Eagle!':
   rel===-1?'Birdie!':rel===0?'Par':rel===1?'Bogey':rel===2?'Double bogey':'+'+rel+' over par';
  if(celebrate&&!picked){
   if(strokes===1){Snd.play('hio');this.confetti();this.fireworks(7);}
   else if(rel<0){Snd.play('birdie');this.confetti();this.fireworks(3);}
   else if(rel===0)Snd.play('chime');
  }
  const sub=strokes+' '+(strokes===1?'stroke':'strokes')+' on a par '+this.hole.par+
   (penalties?' · '+penalties+' '+(penalties===1?'penalty':'penalties'):'');
  this.showBanner(title,sub,cash?'Bonus '+fmt$(cash):'',buttons,!picked&&rel<0);
 },
 showBanner(title,sub,reward,btns,gold){const el=$('#gBanner');el.innerHTML=`<div class="gb-card ${gold?'gold':''}"><h2>${esc(title)}</h2><p>${esc(sub)}</p>${reward?`<p class="gb-reward">${esc(reward)}</p>`:''}<div class="gb-btns">${btns.map(([a,l,c])=>`<button class="btn ${c}" data-act="${a}">${esc(l)}</button>`).join('')}</div></div>`;el.hidden=false;},
 hideBanner(){const el=$('#gBanner');if(el)el.hidden=true;},
 hud(){
  if(Editor.on)return;const h=this.hole,top=$('#gTop'),bot=$('#gBot');
  const round=this.mode==='round',test=this.mode==='test';
  const name=esc(h.name||'Custom hole');
  const title=round?esc(this.course.name):name;
  const sub=round?'Hole '+(this.idx+1)+' of '+this.course.holes.length+' · '+name:test?'Test hole':'Practice';
  const action=round?'roundMenu':test?'editBack':'golfExit';
  const label=round?(this.round.phase==='complete'?'See scorecard':'Pause round'):test?'Back to editor':'Close practice';
  top.innerHTML='<button class="ibtn" data-act="'+action+'" aria-label="'+label+'">'+(round?ICON.pause:ICON.close)+
   '</button>'+(round?'<img class="g-owner" alt="'+esc(park.player)+'" src="'+Owner.portrait(park.owner.appearance)+'">':'')+
   '<div class="gt-mid"><b>'+title+'</b><small>'+sub+'</small></div><div class="gt-score"><span>Par '+h.par+
   '</span><b>'+this.strokes+'</b><small>strokes'+(this.penalties?' · '+this.penalties+' penalty':'')+'</small></div>';
  const guide=!park||park.settings.guide!==false;
  const total=round?'<p class="g-hint">Round '+CourseRound.totals().strokes+' strokes · Course par '+this.course.par+'</p>':'';
  const retry=round?'':'<button class="btn ghost" data-act="retryHole">'+ICON.retry+'<span>Retry</span></button>';
  bot.innerHTML='<div class="gb-row">'+retry+'<button class="btn ghost '+(guide?'on':'')+
   '" data-act="toggleGuide" aria-pressed="'+guide+'">Aim guide</button>'+'<button class="btn ghost" data-act="toggleGolfView">'+(park?.settings.golfOverhead?'Scenic view':'Overhead view')+'</button></div>'+total+
   '<p class="g-hint">Drag back from anywhere on the screen, then let go to putt.</p>';
 },
 predict(vx,vy){const W=this.W,b={x:this.ball.x,y:this.ball.y,vx,vy,lip:false,pcd:0};const pts=[];const saveT=W.t;let hits=0;
  for(let s=0;s<90;s++){const n=6,h=.016/n*2;for(let i=0;i<n;i++){const ev=subStep(W,b,h,k=>{if(k==='wall'||k==='bump')hits++;},true);if(ev){W.t=saveT;pts.push([b.x,b.y]);return pts;}}if(s%2===0)pts.push([b.x,b.y]);if(hits>=2||Math.hypot(b.vx,b.vy)<.3)break;}
  W.t=saveT;return pts;},
 draw(){
  const c=this.ctx,cs=this.cs,h=this.hole,W=this.W,g=W.th.golf,t=W.t;if(!this.stat)this.buildStatic();
  c.setTransform(1,0,0,1,0,0);c.drawImage(this.stat,0,0);this.worldTransform(c);
  const now=performance.now()/1000;const hc=HAZ_COL[g.haz];
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const ch=tAt(h,x,y),X=x*cs,Y=y*cs;
   if(ch==='h'){c.save();c.beginPath();c.rect(X,Y,cs,cs);c.clip();
    if(g.haz==='lava'||g.haz==='tar'){const p=.5+.5*Math.sin(now*2+x+y*1.3);c.fillStyle=g.haz==='lava'?`rgba(255,210,60,${.15+p*.2})`:`rgba(120,100,140,${.1+p*.1})`;c.beginPath();c.arc(X+cs*(.3+.4*((x*7+y*3)%5)/5),Y+cs*(.4+.2*Math.sin(now+x)),cs*(.12+p*.08),0,TAU);c.fill();}
    else if(g.haz==='void'){c.fillStyle='rgba(185,168,255,'+(.3+.3*Math.sin(now*3+x*2))+')';c.fillRect(X+cs*((x*13+y*7)%10)/10,Y+cs*((x*5+y*11)%10)/10,1.5,1.5);}
    else{c.strokeStyle=rgba(hc[2],.5);c.lineWidth=Math.max(1,cs*.05);for(let k=0;k<2;k++){const yy=Y+cs*(.3+.4*k)+Math.sin(now*1.6+x+k)*cs*.06;c.beginPath();c.moveTo(X+cs*.1,yy);c.quadraticCurveTo(X+cs*.35,yy-cs*.08,X+cs*.6,yy);c.stroke();}}
    c.restore();}
   else if(SLOPE_DIR[ch]){const d=SLOPE_DIR[ch];c.save();c.beginPath();c.rect(X,Y,cs,cs);c.clip();c.strokeStyle='rgba(255,255,255,.32)';c.lineWidth=Math.max(1.2,cs*.07);const off=((now*.9)%1)*cs;
    for(let k=-1;k<2;k++){const m=k*cs*.5+off;const cx=X+cs/2+d[0]*(m-cs/2),cy=Y+cs/2+d[1]*(m-cs/2);const px=-d[1]*cs*.22,py=d[0]*cs*.22;c.beginPath();c.moveTo(cx-d[0]*cs*.14+px,cy-d[1]*cs*.14+py);c.lineTo(cx,cy);c.lineTo(cx-d[0]*cs*.14-px,cy-d[1]*cs*.14-py);c.stroke();}c.restore();}}
  for(const o of W.boosts){const d=DIRS[o.d],X=(o.x+.5)*cs,Y=(o.y+.5)*cs;rr(c,X-cs*.4,Y-cs*.4,cs*.8,cs*.8,cs*.15);fillStroke(c,'#3a2a1a','rgba(0,0,0,.3)');
   for(let k=0;k<3;k++){const ph=((now*2.5-k*.33)%1+1)%1;c.strokeStyle=`rgba(255,${180+ph*70|0},40,${.35+ph*.65})`;c.lineWidth=cs*.09;const m=(k-1)*cs*.22;const cx=X+d[0]*m,cy=Y+d[1]*m,px=-d[1]*cs*.2,py=d[0]*cs*.2;c.beginPath();c.moveTo(cx-d[0]*cs*.12+px,cy-d[1]*cs*.12+py);c.lineTo(cx+d[0]*cs*.06,cy+d[1]*cs*.06);c.lineTo(cx-d[0]*cs*.12-px,cy-d[1]*cs*.12-py);c.stroke();}}
  for(const o of W.wells){const X=(o.x+.5)*cs,Y=(o.y+.5)*cs;for(let k=0;k<4;k++){const ph=((now*.6+k/4)%1);c.strokeStyle=`rgba(180,140,255,${ph*.6})`;c.lineWidth=cs*.05;c.beginPath();c.arc(X,Y,(1-ph)*WELL_R*cs*.8,0,TAU);c.stroke();}
   const gr=c.createRadialGradient(X,Y,0,X,Y,cs*.45);gr.addColorStop(0,'#1a0a3a');gr.addColorStop(1,'rgba(120,80,255,0)');c.fillStyle=gr;c.beginPath();c.arc(X,Y,cs*.45,0,TAU);c.fill();}
  for(const o of W.ports){const X=(o.x+.5)*cs,Y=(o.y+.5)*cs,col=o.id?'#ff9a3a':'#3ae8ff';c.save();c.translate(X,Y);c.rotate(now*(o.id?-2:2));c.strokeStyle=col;c.lineWidth=cs*.07;c.setLineDash([cs*.18,cs*.1]);c.beginPath();c.arc(0,0,cs*.36,0,TAU);c.stroke();c.setLineDash([]);
   const gr=c.createRadialGradient(0,0,0,0,0,cs*.3);gr.addColorStop(0,'#fff');gr.addColorStop(1,rgba(col,.15));c.fillStyle=gr;c.beginPath();c.arc(0,0,cs*.3,0,TAU);c.fill();c.restore();}
  for(const o of W.bumps){
   const X=(o.x+.5)*cs,Y=(o.y+.5)*cs,size=cs*(1+Math.max(0,o.hitT||0)*.45),p=RESORT[h.theme];
   ell(c,X+size*.1,Y+size*.11,size*.36,size*.32,rgba(p.ink,.45),null);
   ell(c,X,Y,size*.33,size*.33,p.ink,rgba(p.cap,.72),Math.max(.8,cs*.022));
   ell(c,X,Y,size*.275,size*.275,mix(p.trim,'#a74033',.43),null);
   sphere(c,X-size*.018,Y-size*.055,size*.188,mix(p.stone,p.cap,.54),{stroke:rgba(p.ink,.7)});
   for(let k=0;k<3;k++)ell(c,X+Math.cos(k*TAU/3)*size*.238,Y+Math.sin(k*TAU/3)*size*.238,
    Math.max(.7,cs*.022),Math.max(.65,cs*.019),p.mark,null);
  }
  for(const o of W.movers){const[px,py]=moverPos(o,t);const hw=o.d==='x'?.46:.17,hh=o.d==='x'?.17:.46;const X=px*cs,Y=py*cs;c.fillStyle='rgba(0,0,0,.25)';c.fillRect(X-hw*cs+cs*.05,Y-hh*cs+cs*.07,hw*2*cs,hh*2*cs);rr(c,X-hw*cs,Y-hh*cs,hw*2*cs,hh*2*cs,cs*.08);fillStroke(c,g.railTop);
   c.save();c.clip();c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=cs*.08;for(let k=-4;k<5;k++){c.beginPath();c.moveTo(X+k*cs*.2,Y-cs);c.lineTo(X+k*cs*.2+cs*.5,Y+cs);c.stroke();}c.restore();}
  for(const o of W.mills){const X=(o.x+.5)*cs,Y=(o.y+.5)*cs,a=millAng(o,t);
   c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.arc(X+cs*.07,Y+cs*.11,cs*.27,0,TAU);c.fill();c.beginPath();c.arc(X,Y,cs*.25,0,TAU);fillStroke(c,g.mill[0],'rgba(0,0,0,.35)');
   for(let q=0;q<8;q++){const a0=q/8*TAU;c.beginPath();c.moveTo(X,Y);c.arc(X,Y,cs*.21,a0,a0+TAU/8);c.closePath();c.fillStyle=q%2?g.mill[1]:shade(g.mill[1],.18);c.fill();}
   for(const sh of[1,0]){for(let k=0;k<4;k++){const aa=a+k*Math.PI/2;c.save();c.translate(X+(sh?cs*.08:0),Y+(sh?cs*.12:0));c.rotate(aa);
     if(sh){c.fillStyle='rgba(0,0,0,.27)';c.fillRect(0,-cs*.09,MILL_L*cs,cs*.18);}
     else{
      rr(c,cs*.12,-cs*.11,MILL_L*cs-cs*.1,cs*.22,cs*.05);
      fillStroke(c,toyboxFace(c,[0,-cs*.11],[0,cs*.11],g.mill[0],.29),rgba(RESORT[h.theme].ink,.87));
      c.strokeStyle=rgba(RESORT[h.theme].mark,.52);c.lineWidth=Math.max(.6,cs*.018);
      c.beginPath();c.moveTo(cs*.18,-cs*.063);c.lineTo(cs*(MILL_L-.05),-cs*.063);c.stroke();
      for(const q of [.29,.66,.88])ell(c,q*MILL_L*cs,0,Math.max(.65,cs*.022),Math.max(.65,cs*.023),g.mill[1],null);
     }c.restore();}}
   sphere(c,X,Y,cs*.18,g.mill[1]);}
  const b=this.ball,near=Math.hypot(b.x-h.cup[0]-.5,b.y-h.cup[1]-.5)<1.24;
  if(!near&&this.state!=='sink'&&!this.sunk)this.drawPin(c,now);
  for(const tr of this.trail){c.fillStyle=`rgba(255,255,255,${tr.t*.9})`;c.beginPath();c.arc(tr.x*cs,tr.y*cs,BR*cs*tr.t*2.2,0,TAU);c.fill();}
  if(this.aim&&this.state==='aim'){const a=this.shotVec();if(a){const col=a.p<.5?mix('#39c25a','#ffcf3a',a.p*2):mix('#ffcf3a','#ff4b3e',(a.p-.5)*2);
    if(!park||park.settings.guide!==false){const saved=W.bumps.map(o=>o.hitT);const pts=this.predict(a.dx*a.p*VMAX,a.dy*a.p*VMAX);W.bumps.forEach((o,i)=>o.hitT=saved[i]);c.fillStyle='rgba(255,255,255,.85)';pts.forEach((p,i)=>{c.globalAlpha=1-i/pts.length;c.beginPath();c.arc(p[0]*cs,p[1]*cs,Math.max(1.2,cs*.05),0,TAU);c.fill();});c.globalAlpha=1;}
    const L=(1.2+a.p*3.2)*cs,bx=b.x*cs,by=b.y*cs,ex=bx+a.dx*L,ey=by+a.dy*L;c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=cs*.2;c.lineCap='round';c.beginPath();c.moveTo(bx,by);c.lineTo(ex,ey);c.stroke();c.strokeStyle=col;c.lineWidth=cs*.13;c.stroke();
    const px=-a.dy,py=a.dx;c.beginPath();c.moveTo(ex+a.dx*cs*.35,ey+a.dy*cs*.35);c.lineTo(ex+px*cs*.25,ey+py*cs*.25);c.lineTo(ex-px*cs*.25,ey-py*cs*.25);c.closePath();fillStroke(c,col,'rgba(0,0,0,.35)');
    c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=cs*.12;c.beginPath();c.arc(bx,by,cs*.5,-Math.PI/2,-Math.PI/2+a.p*TAU);c.stroke();c.strokeStyle=col;c.lineWidth=cs*.07;c.stroke();}}
  Owner.drawGolf(c,this);
  if(this.state==='aim'&&!this.aim){const pul=.5+.5*Math.sin(now*4);c.strokeStyle=`rgba(255,255,255,${.25+pul*.35})`;c.lineWidth=cs*.04;c.beginPath();c.arc(b.x*cs,b.y*cs,cs*(.32+pul*.08),0,TAU);c.stroke();}
  const s=this.sunk?0:this.state==='sink'?Math.max(0,1-b.sink):this.state==='haz'?clamp((this.hazT-.6)/.3,0,1):1;
  if(s>0){
   const [x,y]=this.screenOf(b.x,b.y),radius=BR*cs*s;
   c.setTransform(this.dpr,0,0,this.dpr,0,0);
   ell(c,x+radius*.3,y+radius*.45,radius*1.2,radius*.68,'rgba(18,35,43,.45)',null);
   sphere(c,x,y-radius*.19,radius,'#f9fbf3',{stroke:'#455f6b'});
   ell(c,x-radius*.24,y-radius*.54,radius*.31,radius*.17,'rgba(255,255,255,.86)',null);
   this.worldTransform(c);
  }
  for(const p of this.parts){c.fillStyle=p.col;c.globalAlpha=Math.min(1,p.t*2);if(p.conf){c.save();c.translate(p.x*cs,p.y*cs);c.rotate(p.t*9);c.fillRect(-cs*.08,-cs*.04,cs*.16,cs*.08);c.restore();}else{c.beginPath();c.arc(p.x*cs,p.y*cs,p.r*cs,0,TAU);c.fill();}}c.globalAlpha=1;
  for(const f of this.floats){c.globalAlpha=Math.min(1,f.t);txt(c,f.txt,f.x*cs,f.y*cs,Math.max(12,cs*.45),f.col,'rgba(0,0,0,.6)');}c.globalAlpha=1;
  if(Editor.on)Editor.overlay(c,cs);
  this.ambient(c,now);
 },
 drawPin(c,now){
  const [x,y]=this.screenOf(this.hole.cup[0]+.5,this.hole.cup[1]+.5),cs=this.cs;
  const color=RESORT[this.hole.theme].trim,light=RESORT[this.hole.theme].mark;
  const height=cs*.85,wind=motionEnabled()?Math.sin(now*4)*cs*.069:0;
  c.setTransform(this.dpr,0,0,this.dpr,0,0);
  ell(c,x+cs*.085,y+cs*.035,cs*.34,cs*.1,'rgba(28,44,47,.23)',null);
  pole(c,x,y,height,'#f3f3da',Math.max(1.6,cs*.04));
  sphere(c,x,y-height,cs*.055,light,{stroke:null});
  c.beginPath();c.moveTo(x+cs*.028,y-height+cs*.045);
  c.bezierCurveTo(x+cs*.23,y-height-cs*.04+wind,x+cs*.51,y-height+cs*.1-wind,x+cs*.65,y-height+cs*.06);
  c.lineTo(x+cs*.028,y-height+cs*.34);c.closePath();fillStroke(c,color,light,Math.max(.75,cs*.024));
  this.worldTransform(c);
 },
 ambient(c,now){const W=this.cv.width/this.dpr,H=this.cv.height/this.dpr,th=this.hole.theme,dt=1/60;c.setTransform(this.dpr,0,0,this.dpr,0,0);
  const kind={classic:'petal',pirate:'petal',volcano:'ember',space:'star',west:'dust',arctic:'snow',fantasy:'spark',dino:'leaf'}[th]||'petal';
  if(motionEnabled()&&this.amb.length<18&&Math.random()<.35){const p={k:kind,x:Math.random()*W,y:kind==='ember'?H+10:kind==='snow'||kind==='petal'||kind==='leaf'?-10:Math.random()*H,t:0,life:5+Math.random()*5,ph:Math.random()*TAU,s:.6+Math.random()*.8};
   p.vx=kind==='dust'?20+Math.random()*30:(Math.random()-.5)*14;p.vy=kind==='ember'?-(20+Math.random()*30):kind==='snow'?16+Math.random()*20:kind==='petal'||kind==='leaf'?18+Math.random()*16:-(2+Math.random()*4);this.amb.push(p);}
  for(const p of this.amb){p.t+=dt;p.ph+=dt*2;p.x+=(p.vx+Math.sin(p.ph)*10)*dt;p.y+=p.vy*dt;const a=clamp(Math.min(p.t,p.life-p.t),0,1);if(a<=0)continue;c.globalAlpha=a*.85;
   switch(p.k){case'snow':c.fillStyle='#fff';c.beginPath();c.arc(p.x,p.y,2*p.s,0,TAU);c.fill();break;
    case'ember':c.globalCompositeOperation='lighter';c.fillStyle='#ff9a3a';c.beginPath();c.arc(p.x,p.y,1.8*p.s,0,TAU);c.fill();c.globalAlpha=a*.3;c.beginPath();c.arc(p.x,p.y,5*p.s,0,TAU);c.fill();c.globalCompositeOperation='source-over';break;
    case'star':case'spark':c.fillStyle=p.k==='star'?'#cfefff':(p.ph%2<1?'#ffd84a':'#ff9ad5');c.globalAlpha=a*(.5+.5*Math.sin(p.ph*3));sparkle(c,p.x,p.y,3.2*p.s);break;
    case'dust':c.globalAlpha=a*.3;c.fillStyle='#f6dfb0';c.beginPath();c.arc(p.x,p.y,4*p.s+p.t,0,TAU);c.fill();break;
    case'petal':case'leaf':c.save();c.translate(p.x,p.y);c.rotate(p.ph);c.fillStyle=p.k==='leaf'?'#5fae3a':(p.s>1?'#ffb3c9':'#ffffff');c.beginPath();c.ellipse(0,0,4*p.s,2*p.s,0,0,TAU);c.fill();c.restore();break;}}
  c.globalAlpha=1;this.amb=this.amb.filter(p=>p.t<p.life&&p.x>-30&&p.x<W+30&&p.y>-30&&p.y<H+30);
  // rings and fireworks
  this.worldTransform(c);const cs=this.cs;
  for(const r of this.rings){r.t+=dt;if(r.t<0)continue;const k=r.t/.8;if(k>1)continue;c.strokeStyle=`rgba(255,255,255,${1-k})`;c.lineWidth=cs*.08*(1-k)+1;c.beginPath();c.arc(r.x*cs,r.y*cs,cs*(.3+k*1.6),0,TAU);c.stroke();}
  this.rings=this.rings.filter(r=>r.t<.8);
  c.setTransform(this.dpr,0,0,this.dpr,0,0);
  for(const w of this.works){w.t+=dt;if(w.t<0)continue;if(!w.boom&&w.t>.55){w.boom=true;Snd.play('pop');for(let i=0;i<46;i++){const a=i/46*TAU,sp=90+Math.random()*90;w.sp.push({x:w.x,y:w.y-w.h,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0});}}
   if(!w.boom){const k=w.t/.55;c.fillStyle='#fff6c0';c.beginPath();c.arc(w.x,w.y-w.h*easeOut(k),2.4,0,TAU);c.fill();}
   for(const q of w.sp){q.t+=dt;q.vy+=120*dt;q.vx*=.985;q.x+=q.vx*dt;q.y+=q.vy*dt;c.globalAlpha=clamp(1.4-q.t,0,1);c.fillStyle=w.col;c.beginPath();c.arc(q.x,q.y,2.2,0,TAU);c.fill();}c.globalAlpha=1;}
  this.works=this.works.filter(w=>w.t<2.4);
 },
 fireworks(n=5){if(!motionEnabled())return;const W=this.cv.width/this.dpr,H=this.cv.height/this.dpr;const cols=['#ffcf3a','#ff5b4f','#39c25a','#5fb0ff','#c86bff','#ff6fae'];for(let i=0;i<n;i++)this.works.push({x:W*(.2+Math.random()*.6),y:H*.85,h:H*(.35+Math.random()*.3),t:-i*.35,col:cols[i%6],sp:[],boom:false});}
};

/* ============================== GOLF: EDITOR ============================== */
const EDIT_TOOLS=[{id:'g',n:'Green'},{id:'.',n:'Erase'},{id:'s',n:'Sand'},{id:'h',n:'Hazard'},{id:'#',n:'Wall'},{id:'slope',n:'Slope'},{id:'i',n:'Ice',f:'ice'},{id:'tee',n:'Tee'},{id:'cup',n:'Cup'},{id:'bump',n:'Bumper'},{id:'post',n:'Post'},{id:'mill',n:'Windmill'},{id:'move',n:'Mover',f:'move'},{id:'boost',n:'Booster',f:'boost'},{id:'well',n:'Gravity well',f:'well'},{id:'port',n:'Portal',f:'port'}];
const Editor={on:false,h:null,course:null,idx:0,tool:'g',dir:1,undo:[],painting:false,lastCell:-1,dirty:false,
 start(h,course,idx,library){this.on=true;this.h=cloneHole(h);this.course=course;this.idx=idx;this.source=library||course?.holes[idx];this.undo=[];this.dirty=false;Golf.loadHole(this.h);this.palette();this.top();Golf.resize();},
 stop(){if(!this.on)return;this.on=false;$('#gPal').hidden=true;},
 avail(t){return!t.f||park.unlocked.has(FEATURE_UNLOCK[t.f]);},
 palette(){const pal=$('#gPal');const th=THEMES[this.h.theme];pal.hidden=false;const oldPT=$('.pal-tools',pal),sl=oldPT?oldPT.scrollLeft:0;
  pal.innerHTML=`<div class="pal-tools">${EDIT_TOOLS.map(t=>{const ok=this.avail(t);const name=t.id==='h'?HAZ_NAMES[th.golf.haz]:t.id==='slope'?'Slope '+DIR_ARROW[this.dir]:t.id==='boost'?'Booster '+DIR_ARROW[this.dir]:t.n;
   return`<button class="tool ${this.tool===t.id?'sel':''} ${ok?'':'locked'}" data-act="edTool" data-id="${t.id}" ${ok?'':'aria-disabled="true"'}><canvas width="56" height="56" data-sw="${t.id}"></canvas><span>${esc(name)}</span>${ok?'':`<i>${esc(THEMES[FEATURE_UNLOCK[t.f]].name)}</i>`}</button>`;}).join('')}</div>
  <div class="pal-actions"><button class="btn ghost" data-act="edUndo">${ICON.undo}<span>Undo</span></button><button class="btn ghost" data-act="edRandom">${ICON.dice}<span>Random</span></button><button class="btn blue" data-act="edTest">${ICON.play}<span>Test hole</span></button><button class="btn green" data-act="edSave">${ICON.check}<span>${this.source?.draft?'Build':'Save'}</span></button></div>
  ${Golf.returnSheet?'<button class="link editor-draft" data-act="archSaveHoleDraft">Save as draft</button>':''}`;
  $$('canvas[data-sw]',pal).forEach(cv=>this.swatch(cv,cv.dataset.sw));const pt=$('.pal-tools',pal),sel=$('.tool.sel',pal);if(pt){pt.scrollLeft=sl;if(sel){const l=sel.offsetLeft-pt.offsetLeft,r=l+sel.offsetWidth;if(l<pt.scrollLeft)pt.scrollLeft=l-8;else if(r>pt.scrollLeft+pt.clientWidth)pt.scrollLeft=r-pt.clientWidth+8;}}},
 pick(id){const t=EDIT_TOOLS.find(x=>x.id===id);if(!t)return;if(!this.avail(t)){UI.toast(`Unlock ${THEMES[FEATURE_UNLOCK[t.f]].name} to use the ${t.n.toLowerCase()}`,'warn');return Snd.play('error');}
  if(this.tool===id&&(id==='slope'||id==='boost'))this.dir=(this.dir+1)%4;this.tool=id;Snd.play('click');this.palette();},
 swatch(cv,id){const c=cv.getContext('2d'),s=56,g=THEMES[this.h.theme].golf;c.clearRect(0,0,s,s);c.save();rr(c,4,4,48,48,10);c.clip();c.fillStyle=g.felt;c.fillRect(0,0,s,s);
  const cx=28,cy=28;
  switch(id){case'.':c.fillStyle=g.bg;c.fillRect(0,0,s,s);c.strokeStyle='#ff5b4f';c.lineWidth=4;c.beginPath();c.moveTo(16,16);c.lineTo(40,40);c.moveTo(40,16);c.lineTo(16,40);c.stroke();break;
   case's':c.fillStyle=SAND_COL[this.h.theme];c.fillRect(0,0,s,s);break;case'h':c.fillStyle=HAZ_COL[g.haz][0];c.fillRect(0,0,s,s);c.strokeStyle=rgba(HAZ_COL[g.haz][2],.7);c.lineWidth=3;c.beginPath();c.moveTo(12,24);c.quadraticCurveTo(20,18,28,24);c.quadraticCurveTo(36,30,44,24);c.stroke();break;
   case'#':c.fillStyle=shade(g.rail,-.3);c.fillRect(8,8,40,40);c.fillStyle=g.railTop;c.fillRect(8,5,40,38);break;case'i':c.fillStyle='#cdeefc';c.fillRect(0,0,s,s);c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(14,42);c.lineTo(30,18);c.moveTo(28,46);c.lineTo(44,24);c.stroke();break;
   case'slope':case'boost':{const d=DIRS[this.dir];c.strokeStyle=id==='boost'?'#ffcf3a':'#ffffff';c.lineWidth=5;c.lineCap='round';if(id==='boost'){c.fillStyle='#3a2a1a';c.fillRect(0,0,s,s);}for(const k of[-8,6]){const x=cx+d[0]*k,y=cy+d[1]*k,px=-d[1]*10,py=d[0]*10;c.beginPath();c.moveTo(x-d[0]*7+px,y-d[1]*7+py);c.lineTo(x,y);c.lineTo(x-d[0]*7-px,y-d[1]*7-py);c.stroke();}break;}
   case'tee':rr(c,14,14,28,28,6);c.fillStyle='#2c6e3a';c.fill();c.fillStyle='#fff';c.beginPath();c.arc(cx,cy,5,0,TAU);c.fill();break;
   case'cup':c.fillStyle='#111';c.beginPath();c.arc(cx,cy+6,9,0,TAU);c.fill();c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.moveTo(cx,cy+6);c.lineTo(cx,10);c.stroke();c.fillStyle=THEMES[this.h.theme].accent;c.beginPath();c.moveTo(cx,10);c.lineTo(cx+16,15);c.lineTo(cx,20);c.fill();break;
   case'bump':ell(c,cx,cy,14,14,'#e5483e');ell(c,cx,cy,8,8,'#fff',null);break;case'post':drawPostTop(c,g.post,cx,cy,13);break;
   case'mill':c.fillStyle=g.mill[0];for(let k=0;k<4;k++){c.save();c.translate(cx,cy);c.rotate(k*Math.PI/2+.4);c.fillRect(4,-4,20,8);c.restore();}sphere(c,cx,cy,6,g.mill[1]);break;
   case'move':rr(c,10,22,36,12,4);fillStroke(c,g.railTop);break;case'well':c.fillStyle='#1a1240';c.fillRect(0,0,s,s);for(let k=1;k<4;k++){c.strokeStyle=`rgba(180,140,255,${k/4})`;c.lineWidth=3;c.beginPath();c.arc(cx,cy,k*6,0,TAU);c.stroke();}break;
   case'port':c.strokeStyle='#3ae8ff';c.lineWidth=4;c.beginPath();c.arc(cx-6,cy,10,0,TAU);c.stroke();c.strokeStyle='#ff9a3a';c.beginPath();c.arc(cx+8,cy,10,0,TAU);c.stroke();break;}
  c.restore();},
 top(){const a=analyzeHole(this.h);this.h.par=a.par;this.h.q=a.q;this.h.ok=a.ok;const stars=Math.max(1,Math.round(a.q/20));
  $('#gTop').innerHTML=`<button class="ibtn" data-act="edCancel" aria-label="Close editor">${ICON.close}</button><button class="gt-mid as-btn" data-act="edRename"><b>${esc(this.h.name||'Untitled hole')}</b><small>Tap to rename</small></button><div class="gt-score"><span>${a.ok?'Par '+a.par:'Not playable'}</span><b class="stars" aria-label="${stars} of 5 stars">${'★'.repeat(stars)}<em>${'★'.repeat(5-stars)}</em></b><small>quality ${a.q}</small></div>`;
  $('#gBot').innerHTML=`<p class="g-hint">${a.ok?'Paint tiles and place obstacles, then test your hole.':'Connect the tee to the cup with green tiles.'}</p>`;},
 cellOf(e){const[x,y]=Golf.toCell(e);return[Math.floor(x),Math.floor(y)];},
 snap(){this.undo.push({t:this.h.t,o:this.h.o.map(o=>({...o})),tee:[...this.h.tee],cup:[...this.h.cup]});if(this.undo.length>40)this.undo.shift();},
 down(e){const[x,y]=this.cellOf(e);if(x<0||y<0||x>=GW||y>=GH)return;try{Golf.cv.setPointerCapture(e.pointerId);}catch(_){}this.snap();this.painting=true;this.lastCell=-1;this.apply(x,y,true);},
 move(e){if(!this.painting)return;const[x,y]=this.cellOf(e);if(x<0||y<0||x>=GW||y>=GH)return;this.apply(x,y,false);},
 up(){if(this.painting){this.painting=false;this.top();}},
 setT(x,y,ch){const i=y*GW+x;this.h.t=this.h.t.slice(0,i)+ch+this.h.t.slice(i+1);},
 refreshWorld(){this.dirty=true;Golf.stat=null;Golf.W=makeWorld(this.h);},
 apply(x,y,first){const i=y*GW+x;if(i===this.lastCell)return;this.lastCell=i;const h=this.h,tool=this.tool;
  const isTee=h.tee[0]===x&&h.tee[1]===y,isCup=h.cup[0]===x&&h.cup[1]===y;
  if(tool.length===1||tool==='slope'){if(isTee||isCup)return;const ch=tool==='slope'?SLOPES[this.dir]:tool;const o=objAt(h,x,y);if(o&&ch!=='g')h.o.splice(h.o.indexOf(o),1);
   if(tAt(h,x,y)!==ch){this.setT(x,y,ch);Snd.play('path');this.refreshWorld();}return;}
  if(!first)return;const ch=tAt(h,x,y);
  if(tool==='tee'||tool==='cup'){if(ch!=='g'||objAt(h,x,y)||(tool==='tee'?isCup:isTee))return Snd.play('error');h[tool]=[x,y];if(tool==='tee'){Golf.ball.x=x+.5;Golf.ball.y=y+.5;}}
  else{if(ch!=='g'||isTee||isCup)return Snd.play('error');const ex=objAt(h,x,y);
   if(ex&&ex.k===tool){if(tool==='boost')ex.d=(ex.d+1)%4;else if(tool==='move')ex.d=ex.d==='x'?'y':'x';else h.o.splice(h.o.indexOf(ex),1);}
   else{if(ex)h.o.splice(h.o.indexOf(ex),1);const o={k:tool,x,y};if(tool==='boost')o.d=this.dir;if(tool==='move')o.d='x';
    if(tool==='port'){const ps=h.o.filter(q=>q.k==='port');if(ps.length>=2)h.o.splice(h.o.indexOf(ps[0]),1);const rest=h.o.filter(q=>q.k==='port');o.id=rest.length?1-rest[0].id:0;}h.o.push(o);}}
  Snd.play('place');this.refreshWorld();},
 overlay(c,cs){c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1;c.beginPath();for(let i=0;i<=GW;i++){c.moveTo(i*cs,0);c.lineTo(i*cs,GH*cs);c.moveTo(0,i*cs);c.lineTo(GW*cs,i*cs);}c.stroke();
  for(const o of this.h.o){if(o.k==='port')txt(c,o.id?'B':'A',(o.x+.5)*cs,(o.y+.5)*cs,cs*.4,'#fff','rgba(0,0,0,.6)');if(o.k==='move')txt(c,o.d==='x'?'↔':'↕',(o.x+.5)*cs,(o.y-.1)*cs,cs*.4,'#fff','rgba(0,0,0,.6)');}},
 doUndo(){const s=this.undo.pop();if(!s)return Snd.play('error');Object.assign(this.h,{t:s.t,o:s.o,tee:s.tee,cup:s.cup});Golf.loadHole(this.h);this.top();Snd.play('click');},
 random(){this.snap();const g=genHole(this.h.theme,(Date.now()&0xffffff)^rint(0,1e6),rint(2,4));this.h.t=g.t;this.h.o=g.o;this.h.tee=g.tee;this.h.cup=g.cup;this.dirty=true;Golf.loadHole(this.h);this.top();Snd.play('whoosh');},
 test(){const issue=Architect.issue(this.h);if(issue){UI.toast(issue,'warn');return Snd.play('error');}$('#gPal').hidden=true;Golf.mode='test';this.on=false;Golf.loadHole(cloneHole(this.h));Golf.hud();Golf.resize();},
 back(){this.on=true;Golf.mode='edit';Golf.loadHole(this.h);this.palette();this.top();Golf.resize();},
 rename(){UI.ask('Name this hole',this.h.name||'',v=>{this.h.name=v.slice(0,28);this.dirty=true;this.top();});},
 cancel(){if(this.dirty)UI.confirm('Leave without saving?','Your changes to this hole will be lost.','Discard changes',()=>Golf.close());else Golf.close();},
 save(build=true){
  if(this.course&&!CourseRound.checkEdit(this.course))return;
  const h=Architect.writeHole(this.source,cloneHole(this.h),build);
  if(!h)return Snd.play('error');
  Snd.play('fanfare');UI.toast(build?`Saved ${h.name}, par ${h.par}`:`Saved ${h.name} as a draft`,'good');
  this.dirty=false;Golf.close();Quests.check();
 },
};
