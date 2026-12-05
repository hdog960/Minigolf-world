/* ============================== SAVING ============================== */
const SAVE_KEY='minigolf-world-v2',SAVE_VER=2;
const SAVE_BACKUP_KEY=SAVE_KEY+'-previous',SAVE_RECOVERY_KEY=SAVE_KEY+'-recovery';
const MAX_SAVE_BYTES=2_000_000;
// compact encodings: run-length text for grids and hole layouts (hole tiles never use digits)
const RLE={enc(str){let o='',i=0;while(i<str.length){const ch=str[i];let j=i+1;while(j<str.length&&str[j]===ch)j++;const n=j-i;o+=ch+(n>1?n:'');i=j;}return o;},
 dec(str,max=MAP*MAP){
  let o='',i=0;
  while(i<str.length){
   const ch=str[i++];let n='';while(i<str.length&&str[i]>='0'&&str[i]<='9')n+=str[i++];
   const count=n?+n:1;
   if(count<1||count>max-o.length)throw new Error('Save grid exceeds its supported size');
   o+=ch.repeat(count);
  }
  return o;
 },
 grid(a,max){let s='';for(let i=0;i<a.length;i++)s+=String.fromCharCode(97+Math.min(max,a[i]));return this.enc(s);},
 ungrid(str,a){const s=this.dec(str);for(let i=0;i<a.length;i++)a[i]=i<s.length?Math.max(0,s.charCodeAt(i)-97):0;}};
const packHole=h=>{const o={i:h.id,n:h.name,t:RLE.enc(h.t),o:h.o.map(q=>q.d!==undefined?[q.k,q.x,q.y,q.d]:q.id!==undefined?[q.k,q.x,q.y,'#'+q.id]:[q.k,q.x,q.y]),tee:h.tee,cup:h.cup};if(h.best)o.b=h.best;if(h.ach&&Object.keys(h.ach).length)o.a=h.ach;if(h.custom)o.c=1;
 if(h.rev>1||h.updated||h.draft||h.retired||h.rounds||h.independent)o.m=[h.rev||1,h.updated||0,+!!h.draft,+!!h.retired,h.rounds||0,h.strokes||0,h.aces||0,+!!h.independent];return o;};
const unpackHole=h=>({id:architectReference(h.i)?h.i:undefined,n:h.n,t:/[0-9]/.test(h.t)?RLE.dec(h.t,GW*GH):h.t,o:(h.o||[]).map(q=>Array.isArray(q)?(q.length<4?{k:q[0],x:q[1],y:q[2]}:typeof q[3]==='string'&&q[3][0]==='#'?{k:q[0],x:q[1],y:q[2],id:+q[3].slice(1)}:{k:q[0],x:q[1],y:q[2],d:q[3]}):q),tee:h.tee,cup:h.cup,best:h.b??h.best??null,ach:h.a||h.ach||{},custom:!!(h.c||h.custom),
 rev:architectCount(h.m?.[0])||1,updated:architectCount(h.m?.[1],Number.MAX_SAFE_INTEGER),draft:h.m?.[2]===1,retired:h.m?.[3]===1,
 rounds:architectCount(h.m?.[4]),strokes:architectCount(h.m?.[5]),aces:architectCount(h.m?.[6]),independent:h.m?.[7]===1});
const savePoint=p=>Array.isArray(p)&&p.length===2&&p.every((n,i)=>Number.isInteger(n)&&n>=0&&n<(i?GH:GW));
function validSavedHole(h){
 if(!h||typeof h.t!=='string'||h.t.length>GW*GH*3||!savePoint(h.tee)||!savePoint(h.cup)||h.o!=null&&!Array.isArray(h.o))return false;
 const tiles=RLE.dec(h.t,GW*GH);
 return tiles.length===GW*GH&&!/[^.gsh#^<>vi]/.test(tiles);
}
function packArchitect(p){
 const a=p.architect,holes=[...a.holes.values()].filter(h=>h.site===null);
 const courses=[...a.courses.values()];
 if(!holes.length&&!courses.length&&!Object.keys(a.awards).length)return undefined;
 return{v:1,holes:holes.map(h=>({z:h.theme,...packHole(h)})),courses:courses.map(c=>({
  id:c.id,name:c.name,size:c.size,status:c.status,slots:c.slots,host:c.host,open:c.open,fee:c.fee,
  plays:c.plays,playsToday:c.playsToday,revToday:c.revToday,revTotal:c.revTotal,lastEventDay:c.lastEventDay,
  visitors:c.visitors,favorites:c.favorites&&Object.keys(c.favorites).length?c.favorites:undefined,revisions:c.revisions
 })),featured:a.featured,awards:a.awards,returns:a.returns.length?a.returns:undefined};
}
function restoreArchitect(data){
 if(!data||data.v!==1)return;
 for(const row of Array.isArray(data.holes)?data.holes:[]){
  if(!validSavedHole(row)||!Object.hasOwn(THEMES,row.z)||!architectReference(row.i)||Architect.hole(row.i)||
   (row.o?.length||0)>GW*GH)continue;
  const raw=unpackHole(row);
  raw.o=raw.o.filter(o=>o&&savePoint([o.x,o.y])&&['bump','post','mill','move','boost','well','port'].includes(o.k)&&
   (o.k!=='boost'||Number.isInteger(o.d)&&o.d>=0&&o.d<4)&&
   (o.k!=='move'||o.d==='x'||o.d==='y')&&(o.k!=='port'||o.id===0||o.id===1));
  const h=finishHole({...raw,name:architectName(row.n,'Custom hole',28),theme:row.z});
  h.ok=!Architect.issue(h);Architect.register(h);
 }
 for(const raw of Array.isArray(data.courses)?data.courses:[]){
  if(!raw||!Number.isSafeInteger(raw.id)||raw.id<1||raw.id>1e9||park.courses.has(raw.id)||Architect.get(raw.id))continue;
  const size=Object.hasOwn(ARCHITECT_LENGTHS,raw.size)?Number(raw.size):3;
  const c={id:raw.id,architect:true,name:architectName(raw.name,'Custom course'),size,
   status:['draft','published','archived'].includes(raw.status)?raw.status:'draft',
   slots:(Array.isArray(raw.slots)?raw.slots:[]).slice(0,size).map((id,i)=>architectReference(id)?id:'unavailable-'+i),
   host:Number.isSafeInteger(raw.host)?raw.host:null,open:raw.open===true,fee:architectCount(raw.fee,60),
   plays:architectCount(raw.plays),playsToday:architectCount(raw.playsToday),revToday:architectCount(raw.revToday),
   revTotal:architectCount(raw.revTotal),lastEventDay:architectCount(raw.lastEventDay),playingN:0,revisions:[],visitors:architectStats(),cond:100,broken:false};
  for(const key of ['starts','finished','repeat','returned','rating','price','difficulty','variety'])c.visitors[key]=architectCount(raw.visitors?.[key]);
  c.visitors.favorite=architectReference(raw.visitors?.favorite)?raw.visitors.favorite:null;
  c.visitors.days=(Array.isArray(raw.visitors?.days)?raw.visitors.days:[]).filter(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)).slice(-14);
  c.favorites=Object.fromEntries(Object.entries(raw.favorites||{}).filter(([id,n])=>architectReference(id)&&Number.isFinite(n)).map(([id,n])=>[id,architectCount(n)]));
  for(const record of Array.isArray(raw.revisions)?raw.revisions:[]){
   if(!record||typeof record.key!=='string'||record.key.length>1400||!Array.isArray(record.holes)||
    record.holes.length>18||record.holes.some(h=>!Array.isArray(h)||!Object.hasOwn(THEMES,h[1])||!Number.isFinite(h[2])))continue;
   const r={...record,holes:record.holes.map(h=>[architectName(h[0],'Hole',28),h[1],architectCount(h[2],12)]),
    recent:(Array.isArray(record.recent)?record.recent:[]).filter(a=>Array.isArray(a)&&a.length===record.holes.length+1&&a.every(Number.isFinite)).slice(-10),
    events:(Array.isArray(record.events)?record.events:[]).filter(a=>a&&Number.isFinite(a.day)&&Array.isArray(a.standings)&&a.standings.length<=7&&
     a.standings.every(s=>s&&typeof s.name==='string'&&Number.isFinite(s.strokes))).slice(-5)};
   for(const key of ['n','par','played','ranked','strokes','aces','tournaments','lastEventDay'])r[key]=architectCount(record[key]);
   r.last=architectCount(record.last,Number.MAX_SAFE_INTEGER);
   r.perHole=r.holes.map((_,i)=>[0,1,2,3].map(j=>architectCount(record.perHole?.[i]?.[j])));
   if(!Number.isFinite(r.best?.strokes)||r.best.strokes<1)r.best=null;
   c.revisions.push(r);
  }
  park.nextId=Math.max(park.nextId,c.id+1);park.architect.courses.set(c.id,c);Architect.sync(c);
 }
 if(park.courses.get(data.featured)?.architect)park.architect.featured=data.featured;
 park.architect.returns=(Array.isArray(data.returns)?data.returns:[]).filter(entry=>
  Array.isArray(entry)&&entry.length===5&&Number.isInteger(entry[0])&&Number.isSafeInteger(entry[1])&&
  Number.isInteger(entry[2])&&!!LOOKS[entry[2]]&&[2,3,4].includes(entry[3])&&typeof entry[4]==='string'
 ).slice(0,40).map(([day,id,look,pref,name])=>[day,id,look,pref,name.slice(0,30)]);
 for(const [key,value] of Object.entries(data.awards||{})){
  if(/^[\w:/-]{1,160}$/.test(key)&&value&&typeof value.name==='string')
   Object.defineProperty(park.architect.awards,key,{value:{name:value.name.slice(0,72),day:architectCount(value.day)},enumerable:true});
 }
}
const Save={lastLocal:0,lastCloud:0,doc:null,cloudState:'checking',busy:false,again:null,cloudData:null,localData:null,invalidLocal:null,
 validate(d){
  if(!d||d.v!==SAVE_VER||typeof d.name!=='string'||typeof d.player!=='string'||typeof d.path!=='string'||
   /[^a-b0-9]/.test(d.path)||RLE.dec(d.path).length!==MAP*MAP||
   !Number.isFinite(d.money)||!Number.isFinite(d.day)||!Number.isFinite(d.minute)||
   !Number.isInteger(d.diff)||d.diff<0||d.diff>2||
   !Array.isArray(d.objects)||!Array.isArray(d.courses)||!Array.isArray(d.staff))throw new Error('Save file is not readable');
  if(d.litter!==undefined&&(typeof d.litter!=='string'||/[^a-j0-9]/.test(d.litter)||RLE.dec(d.litter).length!==MAP*MAP))
   throw new Error('Save has an invalid litter grid');
  for(const c of d.courses){
   if(!c||!Object.hasOwn(THEMES,c.theme)||!Array.isArray(c.holes)||c.holes.length<1||c.holes.length>9)throw new Error('Save has an invalid course');
   for(const h of c.holes){
    if(!validSavedHole(h))throw new Error('Save has an invalid hole');
    const tiles=RLE.dec(h.t,GW*GH);
    if(tiles.length!==GW*GH||/[^.gsh#^<>vi]/.test(tiles)||
     !playable(tiles[h.tee[1]*GW+h.tee[0]])||!playable(tiles[h.cup[1]*GW+h.cup[0]]))throw new Error('Save has an invalid hole layout');
   }
  }
  return d;
 },
 parse(raw){
  if(typeof raw!=='string'||raw.length>MAX_SAVE_BYTES)throw new Error('Save file is too large');
  return this.validate(JSON.parse(raw));
 },
 serialize(){CourseRound.capture();const p=park;const objs=[];
  for(const o of p.objects.values()){if(o.type==='gate')continue;const ti=ZONE_IDS.indexOf(o.theme);const e=[o.id,o.type,o.x,o.y,ti<0?o.theme:ti,o.v|0,o.nat?1:0];const it=ITEMS[o.type];if(it.price!==undefined&&o.data.price!==it.price)e.push(o.data.price);objs.push(e);}
  const path=RLE.grid(p.path,1),lit=RLE.grid(p.litter,9);
  return{v:SAVE_VER,savedAt:Date.now(),name:p.name,player:p.player,avatar:p.avatar,owner:{appearance:{...p.owner.appearance},x:+p.owner.x.toFixed(3),y:+p.owner.y.toFixed(3),
   mode:p.owner.mode,dir:p.owner.dir,flip:p.owner.flip,petFollow:p.owner.petFollow},diff:p.diff,money:Math.round(p.money),day:p.day,minute:Math.round(p.minute),weather:p.weather,entryFee:p.entryFee,xp:Math.round(p.xp),level:p.level,
   rating:{sum:+p.rating.sum.toFixed(2),n:+p.rating.n.toFixed(2)},stats:p.stats,fin:p.fin,quest:p.quest,marketing:p.marketing,pet:{kind:p.pet.kind,breed:p.pet.breed,name:p.pet.name,collar:p.pet.collar,x:+p.pet.x.toFixed(2),y:+p.pet.y.toFixed(2),hearts:p.pet.hearts,lv:p.pet.lv||1},
   tutorial:p.tutorial,settings:p.settings,nextId:p.nextId,unlocked:[...p.unlocked],feed:p.feed.slice(0,20),round:p.round,guestsN:p.guests.length,playMs:Math.round(p.playMs),path,litter:lit,objects:objs,
   architect:packArchitect(p),courses:[...p.courses.values()].filter(c=>!c.architect).map(c=>({id:c.id,objId:c.objId,name:c.name,theme:c.theme,fee:c.fee,open:c.open,cond:Math.round(c.cond),broken:c.broken,plays:c.plays,revTotal:c.revTotal,playsToday:c.playsToday,revToday:c.revToday,record:c.record||undefined,
    holes:c.holes.map(packHole)})),
   staff:p.staff.map(s=>[s.id,s.role,s.name])};},
 restore(d){
  this.validate(d);
  const previous=park;
  try{return this.restorePark(d);}
  catch(error){park=previous;Nav.dirty=true;if(park)Render.prepare();throw error;}
 },
 restorePark(d){
  park=blankPark({name:d.name,player:d.player,avatar:d.avatar,owner:d.owner,diff:d.diff,pet:d.pet});const p=park;genMap(p);
  for(const k of['money','day','minute','weather','entryFee','xp','level','nextId','playMs'])if(d[k]!==undefined)p[k]=d[k];
  p.rating={sum:d.rating?.sum||0,n:d.rating?.n||0};Object.assign(p.stats,d.stats||{});p.stats.thoughts=p.stats.thoughts||{};p.stats.golfPar=p.stats.golfPar||{};p.stats.golfBirdie=p.stats.golfBirdie||{};
  p.fin=d.fin&&d.fin.today?d.fin:{today:newFinDay(),hist:[],last:null};for(const k in newFinDay().inc)if(p.fin.today.inc[k]===undefined)p.fin.today.inc[k]=0;
  p.quest=Object.assign({chapter:'pirate',idx:0,done:{},victory:false},d.quest||{});p.marketing=d.marketing||null;if(d.pet){for(const k of['x','y','hearts','lv'])if(d.pet[k]!==undefined)p.pet[k]=d.pet[k];}p.pet.tx=p.pet.x;p.pet.ty=p.pet.y;if(!AVATARS.includes(p.avatar))p.avatar='av_7';
  p.tutorial=d.tutorial||{step:0,done:true};Object.assign(p.settings,d.settings||{});p.unlocked=new Set(d.unlocked||['classic','pirate']);p.feed=d.feed||[];
  RLE.ungrid(d.path,p.path);if(d.litter)RLE.ungrid(d.litter,p.litter);
  layEntry(p);
  placeObject('gate',GATE.x-1,GATE.y,{theme:'classic',free:true});
  for(const e of d.objects||[]){const[id,type,x,y,th,v,nat,price]=e;const theme=typeof th==='number'?ZONE_IDS[th]:th;if(!Object.hasOwn(ITEMS,type)||type==='gate')continue;let clash=false;const it=ITEMS[type];for(let j=0;j<it.h;j++)for(let i=0;i<it.w;i++)if(!inMap(x+i,y+j)||p.occ[idx(x+i,y+j)]>=0)clash=true;if(clash)continue;
   placeObject(type,x,y,{id,theme,v,nat:!!nat,free:true,data:price!==undefined?{price}:{}});}
  for(const c of d.courses||[]){if(p.objects.has(c.objId)&&c.holes&&c.holes.length)restoreCourse(Object.assign({},c,{holes:c.holes.map(unpackHole)}));}
  restoreArchitect(d.architect);
  p.round=CourseRound.restore(d.round);
  for(const o of[...p.objects.values()])if(o.type==='course'&&!courseOf(o))removeObject(o,false);
  for(const[id,role,name]of d.staff||[]){if(!STAFF[role])continue;const s=hireStaffQuiet(role,name,id);}
  if(p.minute>=CLOSE){p.minute=CLOSE-1;}p.hourMark=Math.floor(p.minute/60);
  Owner.reset();Owner.recover();Nav.rebuild();Render.prepare();this.warmStart(Math.min(d.guestsN||0,140));
  return p;},
 warmStart(n){if(n<=0||park.minute>=GATES_CLOSE)return;const tiles=[];const f=Nav.gateF;for(let i=0;i<MAP*MAP;i++)if(park.path[i]&&f&&f[i]>2&&zoneAt(i%MAP,(i/MAP)|0))tiles.push(i);if(!tiles.length)return;
  for(let k=0;k<n;k++){spawnGuest(false);const g=park.guests[park.guests.length-1];const t=rpick(tiles);g.ix=g.nx=t%MAP;g.iy=g.ny=(t/MAP)|0;g.x=g.ix+.5+g.ox;g.y=g.iy+.5+g.oy;g.state='idle';g.timer=rrange(.1,2);g.enter=park.minute-rint(10,120);g.money=rint(15,90);}},
 local(data){
  try{
   const blob=JSON.stringify(data);
   if(this.invalidLocal!==null)localStorage.setItem(SAVE_RECOVERY_KEY,this.invalidLocal);
   localStorage.setItem(SAVE_KEY,blob);
   this.invalidLocal=null;this.lastLocal=Date.now();this.localData=JSON.parse(blob);
   return true;
  }catch(error){return false;}
 },
 readLocal(){
  const raw=lsGet(SAVE_KEY);
  if(raw===null)return null;
  try{const d=this.parse(raw);this.invalidLocal=null;return d;}
  catch(error){this.invalidLocal=raw;return null;}
 },
 recover(raw){
  const data=this.parse(raw),previous=park,old=lsGet(SAVE_KEY);
  this.restore(data);
  try{
   if(old&&old!==raw&&!this.invalidLocal)localStorage.setItem(SAVE_BACKUP_KEY,old);
   if(!this.local(this.serialize()))throw new Error('This browser could not store the restored save');
  }catch(error){park=previous;Nav.dirty=true;if(park)Render.prepare();throw error;}
  return park;
 },
 download(raw,name){
  if(!raw)return;
  const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download=name;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
 },
 auto(force){if(!park||App.mode==='title'||App.demo)return;const t=Date.now();if(!force&&t-this.lastLocal<4000)return;const d=this.serialize();this.local(d);if(force)this.cloud(true,d);},
 now(manual){if(!park||App.demo)return;const d=this.serialize();const okL=this.local(d);this.cloud(true,d,manual);if(manual){UI.toast(okL||this.doc?'Game saved':'This browser blocks saving','good');Snd.play('chime');if(UI.sheet&&UI.sheet.kind==='park')UI.renderSheet(true);}},
 async cloud(force,data,manual){if(!this.doc||this.cloudState==='readonly')return;const t=Date.now();if(!force&&t-this.lastCloud<60000)return;
  const d=data||this.serialize();const blob=JSON.stringify(d);if(blob.length>240000){this.cloudState='full';return;}
  if(this.busy){this.again=JSON.parse(blob);return;}this.busy=true;
  try{await this.doc.set({v:SAVE_VER,savedAt:d.savedAt,park:d.name,day:d.day,money:d.money,blob});this.lastCloud=Date.now();this.cloudState='on';this.cloudData=JSON.parse(blob);}
  catch(e){const code=e&&e.code;if(code==='invalid_argument'||code==='not_granted'||code==='revoked')this.cloudState='readonly';else if(code==='quota_exceeded')this.cloudState='full';else this.cloudState='error';}
  finally{this.busy=false;if(this.again){const n=this.again;this.again=null;setTimeout(()=>this.cloud(true,n),1500);}}},
 async initCloud(){try{const cl=window.claude;if(!cl||typeof cl.use!=='function'){this.cloudState='off';return;}
   const[db,user]=await Promise.all([cl.use('db'),cl.use('user')]);if(!db||!user){this.cloudState='off';return;}
   const id=await user.id();if(!id){this.cloudState='off';return;}
   this.doc=db.doc('data/users/'+id+'/save');const snap=await this.doc.get();
   if(snap.exists){const b=snap.data();try{this.cloudData=b?.blob?this.parse(b.blob):null;}catch(e){this.cloudData=null;}}
   this.cloudState='on';}
  catch(e){this.cloudState='off';}
  App.titleState();},
 best(){const a=this.localData||this.readLocal(),b=this.cloudData;if(a&&b)return(b.savedAt||0)>(a.savedAt||0)?b:a;return a||b||null;},
 status(){const ago=t=>{if(!t)return'not yet';const s=(Date.now()-t)/1000;return s<45?'just now':s<3600?Math.round(s/60)+' min ago':Math.round(s/3600)+' h ago';};
  const c={on:'Cloud backup is on.',off:'Cloud backup is off here, so progress stays on this device.',readonly:'You can view this park but not back it up.',full:'Cloud backup is full.',error:'Cloud backup will retry soon.',checking:'Checking cloud backup.'}[this.cloudState]||'';
  return`Saved on this device ${ago(this.lastLocal)}. ${c}`;},
};
function hireStaffQuiet(role,name,id){const s={id:id||park.nextId++,role,name:name||rpick(STAFF_NAMES),x:GATE.x+.5,y:GATE.y-.5,ix:GATE.x,iy:GATE.y-1,nx:GATE.x,ny:GATE.y-1,ox:rrange(-.15,.15),oy:rrange(-.15,.15),state:'idle',timer:.5,fr:0,dir:0,flip:false,prev:-1,target:0,spd:role==='entertainer'?1.1:1.7};
 if(s.id>=park.nextId)park.nextId=s.id+1;park.staff.push(s);return s;}
