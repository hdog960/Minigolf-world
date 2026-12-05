/* ============================== PARK STATE ============================== */
let park=null;
const idx=(x,y)=>y*MAP+x, inMap=(x,y)=>x>=0&&y>=0&&x<MAP&&y<MAP;
const inLanding=(x,y)=>x>=LANDING.x0&&x<=LANDING.x1&&y>=LANDING.y0&&y<=LANDING.y1;
function zoneCodeAt(x,y){if(inLanding(x,y))return 0;if(x<OFF||y<OFF||x>ISL1||y>ISL1)return OCEAN;return ZONE_GRID[Math.min(2,Math.floor((y-OFF)/BLK))][Math.min(2,Math.floor((x-OFF)/BLK))];}
function zoneAt(x,y){if(!inMap(x,y))return null;const z=park.zone[idx(x,y)];return z===OCEAN?null:ZONE_IDS[z];}
function isLand(x,y){return inMap(x,y)&&park.zone[idx(x,y)]!==OCEAN;}
function tileUnlocked(x,y){const z=zoneAt(x,y);return!!z&&park.unlocked.has(z);}
const isLine=a=>a>=OFF&&a<=ISL1&&(a-OFF)%LOTP===0;
function zoneBlock(z){const zi=ZONE_IDS.indexOf(z);for(let by=0;by<3;by++)for(let bx=0;bx<3;bx++)if(ZONE_GRID[by][bx]===zi)return{x:OFF+bx*BLK,y:OFF+by*BLK,bx,by};return{x:OFF+2*BLK,y:OFF+2*BLK,bx:2,by:2};}
function zoneRect(z){const b=zoneBlock(z);return{x0:b.x,y0:b.y,x1:b.bx===2?ISL1:b.x+BLK-1,y1:b.by===2?ISL1:b.y+BLK-1};}
function zoneCenter(z){const b=zoneBlock(z);return{x:b.x+BLK/2,y:b.y+BLK/2};}
function zoneLots(z){const b=zoneBlock(z),a=[];for(let j=0;j<3;j++)for(let i=0;i<3;i++){const x=b.x+1+i*LOTP,y=b.y+1+j*LOTP;a.push({x,y,cx:x+2,cy:y+2,z,i,j});}return a;}
function lotAt(x,y){if(x<=OFF||y<=OFF||x>=ISL1||y>=ISL1)return null;const lx=(x-OFF)%LOTP,ly=(y-OFF)%LOTP;if(!lx||!ly)return null;if(!inMap(x,y))return null;const zc=park.zone[idx(x,y)];if(zc===OCEAN)return null;const ox=x-lx+1,oy=y-ly+1;return{x:ox,y:oy,cx:ox+2,cy:oy+2,z:ZONE_IDS[zc]};}
function lotFree(l){return canPlace('course',l.cx,l.cy).ok;}
function newFinDay(){return{inc:{entry:0,course:0,food:0,drink:0,treat:0,gift:0,golf:0,quest:0,refund:0},exp:{build:0,wages:0,upkeep:0,marketing:0},guests:0};}
function blankPark(o){
 const pet=o.pet||{};
 return{v:2,name:o.name||'Minigolf World',player:o.player||'Hunter',avatar:o.avatar||'av_7',owner:Owner.new(o.avatar||'av_7',o.owner),diff:o.diff??1,money:[60000,40000,28000][o.diff??1],day:1,minute:540,weather:'sunny',
  zone:new Uint8Array(MAP*MAP),tvar:new Uint8Array(MAP*MAP),path:new Uint8Array(MAP*MAP),litter:new Uint8Array(MAP*MAP),traffic:new Uint8Array(MAP*MAP),occ:new Int32Array(MAP*MAP).fill(-1),appeal:new Float32Array(MAP*MAP),binNear:new Uint8Array(MAP*MAP),
  objects:new Map(),courses:new Map(),architect:Architect.blank(),round:null,guests:[],staff:[],nextId:1,unlocked:new Set(['classic','pirate']),entryFee:10,xp:0,level:1,rating:{sum:0,n:0},
  stats:{totalGuests:0,reviews:0,maxGuests:0,bestDayIncome:0,holesDesigned:0,golfPar:{},golfBirdie:{},hio:0,turnedAway:0,thoughts:{}},
  fin:{today:newFinDay(),hist:[],last:null},quest:{chapter:'pirate',idx:0,done:{},victory:false},marketing:null,
  pet:{kind:pet.kind==='cat'?'cat':'dog',breed:pet.breed||'golden',name:pet.name||'Buddy',collar:pet.collar||COLLARS[0],x:57.5,y:60.6,tx:57.5,ty:60.6,hearts:0,lv:1,cd:0,t:0,sit:0,fr:0,flip:false,hop:0},
  guide:null,tutorial:{step:0,done:false},settings:{sound:true,music:true,guide:true},feed:[],spawnAcc:0,hourMark:9,playMs:0,savedAt:0};
}
function newPark(o){park=blankPark(o);genMap(park);placeStarters(park);Nav.dirty=true;return park;}
function genMap(p){for(let y=0;y<MAP;y++)for(let x=0;x<MAP;x++){const i=idx(x,y);p.zone[i]=zoneCodeAt(x,y);p.tvar[i]=(hashStr(x+','+y)>>>3)%4;}layEntry(p);}
function layEntry(p){for(let y=GATE.y;y<=PIER_END.y;y++)p.path[idx(GATE.x,y)]=1;}
// lays the full path grid of a world (free), clearing wild plants in the way
function layZonePaths(z){const r=zoneRect(z),zi=ZONE_IDS.indexOf(z);let n=0;
 for(let y=r.y0;y<=r.y1;y++)for(let x=r.x0;x<=r.x1;x++){if(!(isLine(x)||isLine(y)))continue;const i=idx(x,y);if(park.zone[i]!==zi||park.path[i])continue;
  const o=park.occ[i];if(o>=0){const ob=park.objects.get(o);if(ob&&ob.nat)removeObject(ob,false);else continue;}park.path[i]=1;n++;}
 Nav.dirty=true;if(typeof Terrain!=='undefined')Terrain.invalidateAll();return n;}
const TUTOR_LOT={x:53,y:53,cx:55,cy:55};
function placeStarters(p){
 placeObject('gate',GATE.x-1,GATE.y,{theme:'classic',free:true});
 layZonePaths('classic');layZonePaths('pirate');
 const st=[['palm',56,67],['flowers',57,67],['flowers',61,67],['palm',62,67],['hedge',56,68],['lamp',57,68],['bench',58,68],['bench',60,68],['lamp',61,68],['hedge',62,68],
  ['fountain',60,60],['bench',60,62],['flowers',61,62],['lamp',60,64],['bin',60,65],['trophy',60,53],['flowers',61,53],['lamp',60,56],['bush',60,58],
  ['lamp',58,61],['flowers',57,60],['bush',56,60],['lamp',58,54],['bin',58,47],['flowers',55,46],['tree',53,46],['tree',53,60],['pine',46,46],['bush',47,46],['flowers',62,46],['tree',64,46],['bush',65,53],['tree',65,60],['pine',46,53],['bush',46,60],['flowers',47,62],['tree',46,64]];
 for(const[t,x,y]of st)if(canPlaceRaw(t,x,y))placeObject(t,x,y,{free:true,theme:'classic'});
 const r=mulberry32(4242);
 const dens={classic:.035,pirate:.12,volcano:.13,space:.08,west:.09,arctic:.11,fantasy:.11,dino:.16};
 for(let y=OFF;y<=ISL1;y++)for(let x=OFF;x<=ISL1;x++){const z=zoneAt(x,y);if(!z||isLine(x)||isLine(y))continue;const i=idx(x,y);if(p.path[i]||p.occ[i]>=0)continue;
  if(x>=TUTOR_LOT.cx&&x<TUTOR_LOT.cx+4&&y>=TUTOR_LOT.cy&&y<TUTOR_LOT.cy+4)continue;
  const grove=fbm(x*.21,y*.21,hashStr(z)&1023),d=dens[z]*(grove>.52?2.4:grove>.42?1:.25);
  if(r()<d)placeObject(rpickSeed(r,NATURAL[z]),x,y,{nat:true,free:true,v:Math.floor(r()*4)});}
}
function canPlaceRaw(type,x,y){const it=ITEMS[type];for(let j=0;j<it.h;j++)for(let i=0;i<it.w;i++){const tx=x+i,ty=y+j;if(!isLand(tx,ty)||park.path[idx(tx,ty)]||park.occ[idx(tx,ty)]>=0)return false;}return true;}
function itemCost(type,theme){const it=ITEMS[type];if(type==='course')return Math.round((it.cost+3*it.perHole)*(THEMES[theme]||THEMES.classic).mult);return it.cost;}
function holeCost(c){return Math.round(ITEMS.course.perHole*THEMES[c.theme].mult*(1+(c.holes.length-3)*.15));}
function canPlace(type,x,y){
 const it=ITEMS[type];
 for(let j=0;j<it.h;j++)for(let i=0;i<it.w;i++){const tx=x+i,ty=y+j;if(!inMap(tx,ty))return{ok:false,why:'That spot is off the island'};if(!isLand(tx,ty))return{ok:false,why:"You can't build on water"};
  if(!tileUnlocked(tx,ty)){const z=zoneAt(tx,ty);return{ok:false,why:z?THEMES[z].name+' is still locked':'Locked'};}const k=idx(tx,ty);if(park.path[k])return{ok:false,why:'A path is in the way'};
  const o=park.occ[k];if(o>=0){const ob=park.objects.get(o);if(!ob||!ob.nat||ob.w>1)return{ok:false,why:'Something is already there'};}}
 return{ok:true};
}
function hasPathAccess(x,y,w,h){for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++){if((i<0||i>=w)===(j<0||j>=h))continue;const tx=x+i,ty=y+j;if(inMap(tx,ty)&&park.path[idx(tx,ty)])return true;}return false;}
function clearNatural(x,y,w,h){for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=idx(x+i,y+j),o=park.occ[k];if(o>=0){const ob=park.objects.get(o);if(ob&&ob.nat)removeObject(ob,false);}}}
function placeObject(type,x,y,o={}){
 const it=ITEMS[type];if(!o.free&&!o.nat)clearNatural(x,y,it.w,it.h);
 const obj={id:o.id||park.nextId++,type,x,y,w:it.w,h:it.h,theme:o.theme||it.theme||zoneAt(x,y)||'classic',v:o.v??rint(0,3),nat:!!o.nat,data:o.data||{},born:o.free?0:nowMs()};
 if(type==='lamp'||type==='bench'||type==='bin'||it.cat==='shops')obj.theme=o.theme||zoneAt(x,y)||'classic';
 if(o.id&&o.id>=park.nextId)park.nextId=o.id+1;
 if(it.svc&&it.price!==undefined&&obj.data.price===undefined)obj.data.price=it.price;obj.data.sales=obj.data.sales||0;obj.data.rev=obj.data.rev||0;
 park.objects.set(obj.id,obj);
 for(let j=0;j<obj.h;j++)for(let i=0;i<obj.w;i++){if(type==='gate'&&i===1)continue;park.occ[idx(x+i,y+j)]=obj.id;}
 Nav.dirty=true;return obj;
}
function removeObject(obj,refund=true){
 const site=obj.type==='course'?courseOf(obj):null;
 if(obj.type==='gate'||site&&!Architect.canRemoveSite(site))return false;
 for(let j=0;j<obj.h;j++)for(let i=0;i<obj.w;i++){const k=idx(obj.x+i,obj.y+j);if(park.occ[k]===obj.id)park.occ[k]=-1;}
 park.objects.delete(obj.id);Nav.fields.delete(obj.id);
 if(site){Architect.removeSite(site);for(const g of park.guests)if(g.course===site.id){Architect.release(g);g.course=null;if(g.state==='play'||g.state==='queue'){g.state='idle';g.timer=.3;}}for(const s of park.staff)if(s.target===site.id)s.target=0;park.courses.delete(site.id);}
 for(const g of park.guests)if(g.target===obj.id&&g.state!=='leave'&&g.state!=='arrive'){g.target=0;if(g.bench===obj.id)g.bench=null;g.state='idle';g.timer=.2;}
 let val=0;if(refund&&!obj.nat){val=obj.type==='course'?Math.round(itemCost('course',obj.theme)*.5):Math.round((ITEMS[obj.type].cost||0)*.5);if(val>0)earn(val,'refund');}
 Nav.dirty=true;return val;
}
function courseOf(obj){return obj&&obj.data.course?park.courses.get(obj.data.course)||null:null;}
function objOfCourse(c){return park.objects.get(c.objId);}
/* ---- courses ---- */
function nextCourseName(theme){const used=new Set([...park.courses.values()].map(c=>c.name));const n=THEMES[theme].names.find(x=>!used.has(x));return n||THEMES[theme].names[0]+' '+(park.courses.size+1);}
function createCourse(x,y,theme){
 const obj=placeObject('course',x,y,{theme});const first=park.courses.size===0;const seed=(Date.now()^(x*131+y*977))>>>0;let holes;
 if(first)holes=[holeFromRows(TPL[0].r,TPL[0].n,theme),holeFromRows(TPL[3].r,TPL[3].n,theme),holeFromRows(TPL[2].r,TPL[2].n,theme)];
 else{const r=mulberry32(seed);const t=TPL[1+Math.floor(r()*(TPL.length-1))];holes=[holeFromRows(t.r,t.n,theme),genHole(theme,seed+1,2),genHole(theme,seed+2,3)];}
 const c={id:park.nextId++,objId:obj.id,name:nextCourseName(theme),theme,holes,fee:5,open:true,cond:100,broken:false,ver:1,plays:0,playsToday:0,revToday:0,revTotal:0,playingN:0,mech:null,q:50};
 obj.data.course=c.id;park.courses.set(c.id,c);holes.forEach(h=>Architect.register(h,c.id));recalcCourse(c);c.fee=Math.max(4,Math.round(courseValue(c)*.75));return c;
}
function restoreCourse(d){
 const holes=d.holes.map(h=>finishHole({...h,name:h.n,theme:d.theme}));
 const c={id:d.id,objId:d.objId,name:d.name,theme:d.theme,holes,fee:d.fee,open:d.open,cond:d.cond,broken:d.broken,record:Number.isInteger(d.record?.strokes)&&d.record.strokes>0?d.record:null,ver:1,plays:d.plays||0,playsToday:d.playsToday||0,revToday:d.revToday||0,revTotal:d.revTotal||0,playingN:0,mech:null,q:50};
 if(c.id>=park.nextId)park.nextId=c.id+1;const o=park.objects.get(c.objId);if(o)o.data.course=c.id;park.courses.set(c.id,c);holes.forEach(h=>Architect.register(h,c.id));recalcCourse(c);return c;}
function courseLayoutChanged(c){c.ver++;c.record=null;recalcCourse(c);}
function recalcCourse(c){
 const avg=c.holes.reduce((s,h)=>s+(h.q||0),0)/Math.max(1,c.holes.length);const o=objOfCourse(c);let bonus=0;
 if(o){for(let y=o.y-3;y<o.y+o.h+3;y++)for(let x=o.x-3;x<o.x+o.w+3;x++){if(!inMap(x,y))continue;const id=park.occ[idx(x,y)];if(id<0||id===o.id)continue;const d=park.objects.get(id);if(!d||d.x!==x||d.y!==y)continue;const it=ITEMS[d.type];if(!it.appeal)continue;bonus+=it.appeal*(it.theme===c.theme?1:.4)*(d.nat?.5:1);}}
 c.decor=Math.min(18,bonus*.5);c.q=Math.round(clamp(avg+c.decor,0,100));c.par=c.holes.reduce((s,h)=>s+h.par,0);
 const a=analyzeHole(c.holes[0]);c.route=(a.path||[]).filter((_,i,arr)=>i%2===0||i===arr.length-1).map(i=>[((i%GW)+.5)/GW*4,(((i/GW)|0)+.5)/GH*4]);
 if(c.route.length<2)c.route=[[1,3],[3,1]];
}
function courseCap(c){return c.holes.length*2;}
function courseValue(c){return c.holes.length*(1.1+c.q/45)*(c.architect?c.mult:THEMES[c.theme].mult);}
function courseStars(c){return clamp(Math.round(c.q/20),1,5);}
/* ---- paths ---- */
function setPath(x,y,on){if(!inMap(x,y))return false;const k=idx(x,y);
 if(on){if(park.path[k]||!isLand(x,y)||!tileUnlocked(x,y))return false;const o=park.occ[k];if(o>=0){const ob=park.objects.get(o);if(ob&&ob.nat&&ob.w===1)removeObject(ob,false);else return false;}park.path[k]=1;}
 else{if(!park.path[k]||(x===GATE.x&&y>=GATE.y))return false;park.path[k]=0;park.litter[k]=0;}
 Nav.dirty=true;if(typeof Terrain!=='undefined')Terrain.invalidateTile(x,y);return true;}
/* ---- navigation ---- */
const Nav={fields:new Map(),gateF:null,exitF:null,litterF:null,dirty:true,litterDirty:true,lastLitter:0,lastBuild:0,
 bfs(srcs){const N=MAP*MAP,d=new Int16Array(N).fill(-1),q=new Int32Array(N);let h=0,t=0;for(const s of srcs){if(d[s]<0){d[s]=0;q[t++]=s;}}
  const P=park.path;while(h<t){const i=q[h++],x=i%MAP,nd=d[i]+1;
   if(x>0){const j=i-1;if(P[j]&&d[j]<0){d[j]=nd;q[t++]=j;}}if(x<MAP-1){const j=i+1;if(P[j]&&d[j]<0){d[j]=nd;q[t++]=j;}}
   if(i>=MAP){const j=i-MAP;if(P[j]&&d[j]<0){d[j]=nd;q[t++]=j;}}if(i<N-MAP){const j=i+MAP;if(P[j]&&d[j]<0){d[j]=nd;q[t++]=j;}}}return d;},
 access(o){const a=[];for(let j=-1;j<=o.h;j++)for(let i=-1;i<=o.w;i++){if((i<0||i>=o.w)===(j<0||j>=o.h))continue;const tx=o.x+i,ty=o.y+j;if(inMap(tx,ty)&&park.path[idx(tx,ty)])a.push(idx(tx,ty));}return a;},
 rebuild(){
  this.fields.clear();for(const o of park.objects.values()){const it=ITEMS[o.type];if(it.svc||o.type==='course'){o.acc=this.access(o);this.fields.set(o.id,o.acc.length?this.bfs(o.acc):null);}}
  this.gateF=this.bfs([idx(GATE.x,GATE.y)]);this.exitF=this.bfs([idx(PIER_END.x,PIER_END.y)]);
  park.appeal.fill(0);park.binNear.fill(0);
  for(const o of park.objects.values()){const it=ITEMS[o.type];if(it.appeal){const a=it.appeal*(o.nat?.4:1);for(let y=o.y-2;y<o.y+o.h+2;y++)for(let x=o.x-2;x<o.x+o.w+2;x++)if(inMap(x,y))park.appeal[idx(x,y)]+=a*.08;}
   if(o.type==='bin')for(let y=o.y-3;y<=o.y+3;y++)for(let x=o.x-3;x<=o.x+3;x++)if(inMap(x,y))park.binNear[idx(x,y)]=1;}
  for(const c of park.courses.values())recalcCourse(c);
  this.dirty=false;this.litterDirty=true;this.lastBuild=nowMs();Sim.spawnT=0;},
 litter(){const s=[];for(let i=0;i<MAP*MAP;i++)if(park.litter[i]&&park.path[i])s.push(i);this.litterF=s.length?this.bfs(s):null;this.litterDirty=false;},
};
function nearestWalkable(x,y){let best=-1,bd=1e9;for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){const tx=x+i,ty=y+j;if(inMap(tx,ty)&&park.path[idx(tx,ty)]){const d=i*i+j*j;if(d<bd){bd=d;best=idx(tx,ty);}}}return best;}
