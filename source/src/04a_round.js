/* ============================== COURSE ROUNDS ============================== */
const CourseRound={
 get current(){return park?.round||null;},
 get course(){const r=this.current;return r?(Architect.get(r.courseId)||park.courses.get(r.courseId)):null;},
 ownsGolf(){return Golf.on&&Golf.mode==='round'&&Golf.round===this.current;},
 locked(course){return !!course&&this.current?.courseId===course.id;},
 checkEdit(course){
  if(!this.locked(course))return true;
  UI.toast('Finish or abandon the round before changing its course.','warn');
  return false;
 },
 start(course,kind='play'){
  if(!course?.holes.length||Golf.on||course.architect&&!Architect.playable(course))return;
  if(this.current){
   if(this.locked(course))this.resume();
   else this.choose(true);
   return;
  }
  this.begin(course,kind);
 },
 begin(course,kind='play'){
  if(course.architect&&!Architect.canBegin(course,kind))return;
  park.round={v:1,courseId:course.id,holeIds:course.holes.map(h=>h.id),index:0,phase:'playing',results:[],checkpoint:null};
  if(course.architect)Object.assign(park.round,{kind,key:course.key,eventDay:kind==='tournament'?park.day:undefined,
   tourKey:kind==='test'?'':Architect.tour(course)});
  this.resume();
  Tutor.event('golf');
  Save.now(false);
 },
 resume(){
  const r=this.current,c=this.course;
  if(!r||!c||Golf.on)return;
  UI.closeModal();
  Input.setTool(null);
  Golf.open({course:c,idx:r.index,mode:'round',round:r,checkpoint:r.checkpoint});
  if(r.phase!=='playing')Golf.showRoundResult(r.results[r.index]);
 },
 choose(fromPark=false){
  if(!this.current)return;
  if(this.current.phase==='complete'){
   if(fromPark)this.resume();
   else UI.scorecard();
   return;
  }
  const heading=fromPark?'Round paused':'Pause this round?';
  const primary=fromPark?'Resume round':'Keep playing';
  UI.modal('<h2>'+heading+'</h2><p>Your score and ball position are saved. You can resume from Courses.</p>'+
   '<div class="mbtns"><button class="btn ghost" data-act="roundAskAbandon">Abandon round</button>'+
   (fromPark?'<button class="btn ghost" data-act="modalCancel">Cancel</button>':
    '<button class="btn ghost" data-act="roundPauseNow">Pause and return to park</button>')+
   '<button class="btn green" data-act="'+(fromPark?'roundResume':'modalCancel')+'">'+primary+'</button></div>');
 },
 pause(){
  if(!this.ownsGolf())return;
  this.capture();
  UI.closeModal();
  Golf.close();
  Save.now(false);
 },
 abandon(){
  if(!this.current||this.current.phase==='complete')return;
  const inGolf=this.ownsGolf();
  park.round=null;
  if(inGolf)Golf.close();
  UI.refresh(true);
  Save.now(false);
 },
 leaveScorecard(){
  if(!this.ownsGolf()||this.current.phase!=='complete')return;
  if(this.current.kind!=='test'&&!this.totals().pickups){park.owner.state='celebrate';park.owner.pose=.8;}
  park.round=null;
  UI.closeModal();
  Golf.close();
  Save.now(false);
 },
 replay(){
  if(!this.ownsGolf()||this.current.phase!=='complete')return;
  const course=this.course;
  const kind=this.current.kind==='test'?'test':'play';
  UI.closeModal();
  Golf.close();
  this.begin(course,kind);
 },
 capture(){
  const r=this.current;
  if(!this.ownsGolf()||r.phase!=='playing'||r.index!==Golf.idx)return;
  r.checkpoint={
   state:Golf.state,ball:{...Golf.ball},shotFrom:[...Golf.shotFrom],
   strokes:Golf.strokes,penalties:Golf.penalties,worldTime:Golf.W.t,
   still:Golf.still,hazT:Golf.hazT
  };
 },
 saveCheckpoint(){
  if(this.ownsGolf())Save.local(Save.serialize());
 },
 next(){
  const r=this.current;
  if(!this.ownsGolf()||r.phase!=='between')return;
  r.index++;
  r.phase='playing';
  Golf.idx=r.index;
  const previous=Golf.hole.theme;
  Golf.loadHole(this.course.holes[r.index]);
  if(Golf.hole.theme!==previous)Golf.worldArrival();
  Golf.hud();
  Snd.play('pop');
  Save.now(false);
 },
 finish(picked,strokes,penalties){
  const r=this.current,c=this.course,h=Golf.hole;
  if(!this.ownsGolf()||r.phase!=='playing'||r.index!==Golf.idx||r.holeIds[r.index]!==h.id)return null;
  const rel=strokes-h.par,ach=h.ach,stats=park.stats;
  const test=r.kind==='test';
  let cash=0,xp=test?0:5;
  if(!picked&&!test){
   const bonus=h.independent?.23:1;
   if(!h.best||strokes<h.best)h.best=strokes;
   if(rel<=0)stats.golfPar[h.theme]=true;
   if(rel<=-1)stats.golfBirdie[h.theme]=true;
   if(strokes===1)stats.hio=(stats.hio||0)+1;
   if(rel<=0&&!ach.par){ach.par=1;cash+=Math.round(300*bonus);xp+=Math.round(20*bonus);}
   if(rel<=-1&&!ach.bird){ach.bird=1;cash+=Math.round(700*bonus);xp+=Math.round(30*bonus);}
   if(strokes===1&&!ach.hio){ach.hio=1;cash+=Math.round(2500*bonus);xp+=Math.round(80*bonus);}
   h.rounds=(h.rounds||0)+1;h.strokes=(h.strokes||0)+strokes;if(strokes===1)h.aces=(h.aces||0)+1;
  }
  const result={strokes,penalties,picked,cash,xp};
  r.results.push(result);
  r.checkpoint=null;
  r.phase=r.results.length===r.holeIds.length?'complete':'between';
  if(cash)earn(cash,'golf');
  addXP(xp);
  if(r.phase==='complete'&&!test){
   r.completionXP=c.architect?Math.min(50,10+c.holes.length*2):25;
   addXP(r.completionXP);
   const total=this.totals(r);
   if(c.architect)Architect.completed(c,r,total);
   else if(!total.pickups&&(!c.record||total.strokes<c.record.strokes)){
    c.record={strokes:total.strokes,penalties:total.penalties,playedAt:Date.now()};
    r.personalBest=true;
   }
  }
  if(!test)Quests.check();
  Save.now(false);
  return result;
 },
 totals(r=this.current){
  return r.results.reduce((t,h)=>({
   strokes:t.strokes+h.strokes,penalties:t.penalties+h.penalties,
   pickups:t.pickups+Number(h.picked),cash:t.cash+h.cash,xp:t.xp+h.xp
  }),{strokes:0,penalties:0,pickups:0,cash:0,xp:r.completionXP||0});
 },
 signed(score){return score===0?'Even par':Math.abs(score)+(score<0?' under par':' over par');},
 restore(r){
  const c=Architect.get(r?.courseId)||park.courses.get(r?.courseId);
  if(!c||r.v!==1||!Array.isArray(r.holeIds)||!Array.isArray(r.results)||
   r.holeIds.length!==c.holes.length||r.holeIds.some((id,i)=>id!==c.holes[i].id)||
   !Number.isInteger(r.index)||r.index<0||r.index>=c.holes.length)return null;
  if(c.architect&&(!Architect.playable(c)||r.key!==c.key||!['play','test','tournament'].includes(r.kind)||
   r.kind==='tournament'&&(!Number.isInteger(r.eventDay)||r.eventDay<1||r.eventDay>park.day)))return null;
  if(c.architect&&r.tourKey&&!String(r.tourKey).split('/').every(z=>c.worlds.includes(z)))r.tourKey='';
  const length=r.results.length,complete=r.index===c.holes.length-1;
  if(!(r.phase==='playing'&&length===r.index||
   r.phase===(complete?'complete':'between')&&length===r.index+1))return null;
  const count=n=>Number.isInteger(n)&&n>=0;
  if(r.results.some(h=>!h||!count(h.strokes)||h.strokes<1||!count(h.penalties)||
   h.penalties>h.strokes||typeof h.picked!=='boolean'||!count(h.cash)||!count(h.xp)))return null;
  const s=r.checkpoint;
  const pair=a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite);
  if(s&&(!['aim','roll','sink','haz'].includes(s.state)||!s.ball||
   ![s.ball.x,s.ball.y,s.ball.vx,s.ball.vy,s.ball.sink,s.ball.pcd,s.worldTime,s.still,s.hazT].every(Number.isFinite)||
   !pair(s.shotFrom)||typeof s.ball.lip!=='boolean'||!count(s.strokes)||!count(s.penalties)||s.penalties>s.strokes))r.checkpoint=null;
  return r;
 }
};
