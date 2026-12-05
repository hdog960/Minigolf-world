/* ============================== COURSE ARCHITECT ============================== */
const ARCHITECT_LENGTHS={3:'Mini',6:'Short',9:'Standard',18:'Championship'};
const ARCHITECT_HOLE_CAP=4;
const architectGuestRoutes=new WeakMap();
const architectName=(value,fallback,limit=36)=>typeof value==='string'&&value.trim()?value.trim().slice(0,limit):fallback;
const architectCount=(n,max=1e9)=>Number.isFinite(n)?clamp(Math.floor(n),0,max):0;
const architectReference=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(id)&&id!=='__proto__';
const architectStats=()=>({starts:0,finished:0,repeat:0,returned:0,rating:0,price:0,difficulty:0,variety:0,favorite:null,days:[]});
const Architect={
 blank(){return{holes:new Map(),courses:new Map(),featured:null,awards:{},returns:[],occupancy:new Map()};},
 get(id){return park.architect.courses.get(id);},
 hole(id){return park.architect.holes.get(id);},
 register(h,site=null){
  while(this.hole(h.id)&&this.hole(h.id)!==h)h.id='hole-'+park.nextId++;
  h.site=site;h.rev=h.rev||1;h.ok=!this.issue(h);park.architect.holes.set(h.id,h);return h;
 },
 eligible(h){return !!h&&h.ok&&!h.draft&&!h.retired&&park.unlocked.has(h.theme);},
 problem(h){
  if(!h||h.retired)return 'Hole unavailable';
  if(!park.unlocked.has(h.theme))return 'World locked';
  if(!h.ok)return 'Connect the tee and cup';
  return h.draft?'Construction pending':'';
 },
 issue(h){
  const analysis=analyzeHole(h);
  if(!analysis.ok||h.tee.every((n,i)=>n===h.cup[i]))return 'Connect the tee and cup';
  const portals=h.o.filter(o=>o.k==='port');
  if(portals.length&&!(portals.length===2&&new Set(portals.map(o=>o.id)).size===2))return 'Place both portals';
  return '';
 },
 physical(id){const c=park.courses.get(id);return c&&!c.architect?c:null;},
 host(c){return this.physical(c.host);},
 hosts(){return [...park.courses.values()].filter(c=>!c.architect&&objOfCourse(c)&&park.unlocked.has(c.theme));},
 hosted(site){return [...park.architect.courses.values()].filter(c=>c.host===site.id&&c.status==='published');},
 referenceCount(id){return [...park.architect.courses.values()].filter(c=>c.slots.includes(id)).length;},
 dependencies(id){return [...park.architect.courses.values()].filter(c=>c.slots.includes(id));},
 lockedHole(h){
  if(CourseRound.current?.holeIds.includes(h.id)){UI.toast('Finish or abandon the round using this hole first.','warn');return true;}
  if(park.architect.occupancy.has(h.id)||this.dependencies(h.id).some(c=>c.playingN>0)||
   (this.physical(h.site)?.playingN||0)>0){
   UI.toast('Guests are playing this hole. Let their rounds finish first.','warn');return true;
  }
  return false;
 },
 detach(h,c){
  if(h.site===c.id)h.site=null;
 },
 canRemoveSite(c){
  if(CourseRound.locked(c))return false;
  const r=CourseRound.course;
  if(r?.architect&&(r.host===c.id||r.holes.some(h=>h.site===c.id)))return false;
  if(c.holes.some(h=>this.dependencies(h.id).some(course=>course.playingN>0)))return false;
  return !this.hosted(c).some(x=>x.playingN>0);
 },
 removeSite(c){
  c.holes.forEach(h=>this.detach(h,c));
  for(const x of this.hosted(c)){
   this.clearQueues(x);x.host=null;this.sync(x);
  }
 },
 createHole(theme){
  if(!park.unlocked.has(theme)||!Object.hasOwn(THEMES,theme))return null;
  const h=holeFromRows(TPL[0].r,THEMES[theme].short+' design',theme);
  h.draft=true;h.custom=true;h.independent=true;h.updated=Date.now();
  this.register(h);Save.now(false);return h;
 },
 writeHole(old,draft,build){
  if(!old||old.retired||!park.unlocked.has(old.theme)||this.lockedHole(old))return null;
  const error=this.issue(draft);
  if(build&&error){UI.toast(error,'warn');return null;}
  const changed=this.holeKey(old)!==this.holeKey(draft);
  const cost=build&&old.draft?Math.round(ITEMS.course.perHole*THEMES[old.theme].mult):0;
  if(cost&&!spend(cost,'build'))return null;
  if(!build&&!old.draft){
   const copy=finishHole({...draft,id:undefined,best:null,ach:{},draft:true,custom:true,independent:true,updated:Date.now()});
   this.register(copy);Save.now(false);return copy;
  }
  const wasDraft=old.draft;
  Object.assign(old,{name:architectName(draft.name,'Custom hole',28),t:draft.t,o:draft.o,tee:draft.tee,cup:draft.cup,
   draft:!build,updated:Date.now(),custom:true});
  if(changed){old.rev++;old.best=null;}
  finishHole(old);old.ok=!error;
  if(changed&&old.site!==null){const c=this.physical(old.site);if(c)courseLayoutChanged(c);}
  for(const c of this.dependencies(old.id))this.sync(c);
  if(build&&(wasDraft||changed)){park.stats.holesDesigned++;addXP(15);}
  Save.now(false);
  return old;
 },
 holeKey(h){return JSON.stringify([h.t,h.tee,h.cup,h.o.map(o=>[o.k,o.x,o.y,o.d??o.id??null]).sort((a,b)=>a[2]-b[2]||a[1]-b[1])]);},
 retire(h){
  if(!h||h.site!==null||h.retired||this.lockedHole(h))return false;
  h.retired=true;
  for(const c of this.dependencies(h.id))this.sync(c);
  Save.now(false);return true;
 },
 makeCourse(name='Custom course',size=3){
  const c={id:park.nextId++,architect:true,name:architectName(name,'Custom course'),size:Object.hasOwn(ARCHITECT_LENGTHS,size)?Number(size):3,
   status:'draft',slots:[],host:null,open:false,fee:10,plays:0,playsToday:0,revToday:0,revTotal:0,playingN:0,
   lastEventDay:0,revisions:[],visitors:architectStats(),cond:100,broken:false};
  park.architect.courses.set(c.id,c);this.sync(c);return c;
 },
 duplicate(c){
  const copy=this.makeCourse(c.name.slice(0,30)+' copy',c.size);
  copy.slots=c.slots.slice();copy.fee=c.fee;copy.host=c.host;this.sync(copy);
  Save.now(false);return copy;
 },
 editable(c){
  if(!c||!CourseRound.checkEdit(c))return false;
  if(c.playingN){UI.toast('Wait for guests to finish their rounds.','warn');return false;}
  return true;
 },
 setSlots(c,slots,size=c.size){
  if(!this.editable(c)||!Object.hasOwn(ARCHITECT_LENGTHS,size)||slots.length>size||
   slots.some(id=>!architectReference(id))||new Set(slots).size!==slots.length)return false;
  c.slots=slots;c.size=size;this.sync(c);Save.now(false);return true;
 },
 sync(c){
  c.holes=c.slots.map(id=>this.hole(id)).filter(h=>this.eligible(h));
  c.ready=c.slots.length===c.size&&c.holes.length===c.size&&new Set(c.slots).size===c.size;
  c.worlds=[...new Set(c.holes.map(h=>h.theme))];
  c.sites=[...new Set(c.holes.map(h=>h.site).filter(id=>id!==null))];
  c.par=c.holes.reduce((total,h)=>total+h.par,0);
  c.variety=new Set(c.holes.flatMap(h=>[...h.t,...h.o.map(o=>o.k)])).size;
  c.q=Math.round(c.holes.reduce((total,h)=>total+h.q,0)/Math.max(1,c.holes.length));
  c.mult=c.holes.reduce((total,h)=>total+THEMES[h.theme].mult,0)/Math.max(1,c.holes.length);
  c.minutes=Math.max(1,Math.ceil((c.par*.45+c.holes.length*.7)));
  c.theme=c.holes[0]?.theme||'classic';
  c.key=c.ready?c.holes.map(h=>h.id+'@'+h.rev).join('|'):null;
  c.record=c.revisions.find(r=>r.key===c.key)?.best||null;
  c.objId=this.host(c)?.objId??null;
  if(c.status==='published'&&c.ready&&c.objId!==null){park.courses.set(c.id,c);}
  else{
   this.clearQueues(c);park.courses.delete(c.id);
   if(park.architect.featured===c.id)park.architect.featured=null;
  }
 },
 playable(c){return c?.ready&&c.status!=='archived';},
 available(c){
  if(!c.open||c.broken)return false;
  if(!c.architect)return true;
  const site=this.host(c);
  return c.status==='published'&&!!site&&!site.broken&&c.ready&&c.sites.every(id=>!this.physical(id)?.broken);
 },
 clearQueues(c){
  for(const g of park.guests)if(g.course===c.id&&g.state==='queue'){g.course=null;g.state='idle';g.timer=.2;}
 },
 publish(c){
  if(!this.editable(c)||!c.ready){UI.toast('Fill every slot with a playable hole first.','warn');return false;}
  const site=this.host(c);
  if(!site||!objOfCourse(site)||!hasPathAccess(objOfCourse(site).x,objOfCourse(site).y,4,4)){
   UI.toast('Choose a course entrance beside a path.','warn');return false;
  }
  c.status='published';c.open=true;this.sync(c);this.revision(c);
  this.award('published','Course Architect');if(c.size===18)this.award('championship','Championship designer');
  if(c.worlds.length>=4)this.award('diverse','World explorer');
  const o=objOfCourse(c);park.owner.state='celebrate';park.owner.pose=1.4;
  if(o)Fx.sparks(o.x+2,o.y+2,'#ffdf91');
  feed('🎉',park.player+' opened '+c.name+' at '+site.name);
  Snd.play('fanfare');Save.now(false);return true;
 },
 setHost(c,id){
  if(!this.editable(c)||!this.physical(id))return false;
  c.host=id;this.sync(c);Save.now(false);return true;
 },
 archive(c){
  if(!this.editable(c))return false;
  c.status='archived';c.open=false;this.sync(c);Save.now(false);return true;
 },
 delete(c){
  if(!this.editable(c))return false;
  this.archive(c);park.architect.courses.delete(c.id);Save.now(false);return true;
 },
 award(id,name){
  const awards=park.architect.awards;
  if(Object.hasOwn(awards,id))return false;
  awards[id]={day:park.day,name};UI.toast(name,'gold');return true;
 },
 tour(c){
  const worlds=ZONE_IDS.filter(theme=>park.unlocked.has(theme));
  return worlds.length&&worlds.every(theme=>c.worlds.includes(theme))?worlds.join('/'):'';
 },
 revision(c){
  let rec=c.revisions.find(r=>r.key===c.key);
  if(!rec){
   rec={key:c.key,n:(c.revisions.at(-1)?.n||0)+1,par:c.par,holes:c.holes.map(h=>[h.name,h.theme,h.par]),
    played:0,ranked:0,strokes:0,aces:0,best:null,last:0,recent:[],events:[],tournaments:0,lastEventDay:0,
    perHole:c.holes.map(()=>[0,0,0,0])};
   c.revisions.push(rec);
  }
  return rec;
 },
 completed(c,r,total){
  const rec=this.revision(c),ranked=!total.pickups,now=Date.now();
  rec.played++;rec.last=now;
  rec.recent.push([now,...r.results.map(h=>h.picked?-h.strokes:h.strokes)]);if(rec.recent.length>10)rec.recent.shift();
  r.results.forEach((h,i)=>{
   if(h.picked)return;
   const row=rec.perHole[i];row[0]++;row[1]+=h.strokes;row[2]=row[2]?Math.min(row[2],h.strokes):h.strokes;
   if(h.strokes===1)row[3]++;
  });
  if(ranked){
   rec.ranked++;rec.strokes+=total.strokes;
   rec.aces+=r.results.filter(h=>h.strokes===1).length;
   if(!rec.best||total.strokes<rec.best.strokes){rec.best={strokes:total.strokes,penalties:total.penalties,playedAt:now};r.personalBest=true;}
   if(total.strokes<=c.par)this.award('under-par','Architect at par');
   const tour=r.tourKey;
   if(tour){r.tour=tour;this.award('tour:'+tour,'World Tour · '+tour.split('/').length+' worlds');}
  }
  c.record=rec.best;
  if(r.kind==='tournament')this.finishTournament(c,r,rec,total);
 },
 tournamentReady(c){
  return c.status==='published'&&c.ready&&!!this.host(c)&&c.lastEventDay!==park.day;
 },
 finishTournament(c,r,rec,total){
  const day=r.eventDay;
  if(rec.lastEventDay===day)return;
  const seed=mulberry32(hashStr(c.key+'|'+c.id+'|'+day));
  const names=['Nora Reed','Kai Brooks','Maya Green','Avery Banks','Sam Woods','Riley Shaw'];
  const standings=names.map((name,i)=>({name,strokes:Math.max(c.size,c.par+Math.round((seed()-.36)*c.size+i*.34))}));
  if(!total.pickups)standings.push({name:park.player,strokes:total.strokes,owner:true});
  standings.sort((a,b)=>a.strokes-b.strokes);
  const rank=total.pickups?null:1+standings.filter(row=>row.strokes<total.strokes).length;
  const event={day,rank,standings};rec.lastEventDay=day;c.lastEventDay=day;rec.tournaments++;
  rec.events.push(event);if(rec.events.length>5)rec.events.shift();
  r.event=event;
  if(rank===1&&this.award('winner:'+c.size,ARCHITECT_LENGTHS[c.size]+' champion')){
   r.completionXP+=35;addXP(35);
  }
 },
 begin(c,kind='play'){
  if(!this.canBegin(c,kind))return false;
  const site=objOfCourse(c);
  if(kind!=='test'&&Owner.walking()&&site&&!Owner.nearObject(site)){
   UI.closeSheet();Owner.approach({o:site},{id:c.id,kind});return true;
  }
  CourseRound.start(c,kind);return true;
 },
 canBegin(c,kind){
  return this.playable(c)&&(kind==='test'||c.status==='published'&&!!this.host(c)&&
   (kind==='play'||kind==='tournament'&&this.tournamentReady(c)));
 },
 reserve(g,h){
  const counts=park.architect.occupancy,count=counts.get(h.id)||0;
  if(g.golfHole||count>=ARCHITECT_HOLE_CAP)return false;
  counts.set(h.id,count+1);g.golfHole=h.id;return true;
 },
 release(g){
  if(!g.golfHole)return;
  const counts=park.architect.occupancy,n=counts.get(g.golfHole)||0;
  if(n>1)counts.set(g.golfHole,n-1);else counts.delete(g.golfHole);
  g.golfHole=null;
 },
 usable(h){return !this.physical(h.site)?.broken;},
 guestRoute(h){
  const cached=architectGuestRoutes.get(h);
  if(cached?.rev===h.rev)return cached.points;
  const a=analyzeHole(h);
  const points=(a.path||[]).filter((_,i,list)=>i%2===0||i===list.length-1)
   .map(i=>[((i%GW)+.5)/3,((i/GW|0)+.5)/3]);
  const route=points.length>1?points:[[1,3],[3,1]];
  architectGuestRoutes.set(h,{rev:h.rev,points:route});return route;
 },
 canAdmit(c,g){
  const h=c.holes[0];
  return this.available(c)&&h&&g.money>=c.fee&&c.playingN<courseCap(c)&&this.usable(h)&&
   (park.architect.occupancy.get(h.id)||0)<ARCHITECT_HOLE_CAP;
 },
 upkeep(){
  let holes=0;const detached=new Set();
  for(const c of park.courses.values()){
   if(!c.architect)holes+=c.holes.length;
   else if(c.open)for(const h of c.holes)if(h.site===null)detached.add(h.id);
  }
  return (holes+detached.size)*30/12;
 },
 inviteReturn(g){
  const backlog=park.architect.returns,c=this.get(g.archFavorite);
  if(!c||c.status!=='published'||g.hap<52||backlog.length>=40||rnd()>.27)return;
  backlog.push([park.day+rint(1,3),c.id,g.look,g.pref,g.name]);
 },
 takeReturn(){
  const backlog=park.architect.returns;
  if(!backlog.length||rnd()>.15)return null;
  const i=backlog.findIndex(([day])=>day<=park.day);
  return i<0?null:backlog.splice(i,1)[0];
 },
 guestFeedback(c,g,enjoy){
  if(!c.architect)return;
  const s=c.visitors;
  const rating=clamp(Math.round(enjoy/20),1,5);
  s.finished++;s.rating+=rating;s.price+=c.fee>courseValue(c)?1:0;
  if(enjoy>=56)g.archFavorite=c.id;
  s.difficulty+=c.par/c.size>g.pref+.5?1:0;s.variety+=c.worlds.length>1?1:0;
  const favorite=c.holes.reduce((a,h)=>Math.abs(h.par-g.pref)<Math.abs(a.par-g.pref)?h:a);
  const votes=c.favorites||(c.favorites=Object.create(null));
  votes[favorite.id]=(Object.hasOwn(votes,favorite.id)?votes[favorite.id]:0)+1;
  if(!s.favorite||(votes[s.favorite]||0)<votes[favorite.id])s.favorite=favorite.id;
  let day=s.days.at(-1);
  if(!day||day[0]!==park.day){day=[park.day,0,0];s.days.push(day);if(s.days.length>14)s.days.shift();}
  day[1]++;day[2]+=rating;
  if(s.finished>=100)this.award('popular','A hundred guest rounds');
  if(s.finished>=20&&s.rating/s.finished>=4)this.award('rated','Guest favorite');
 }
};
