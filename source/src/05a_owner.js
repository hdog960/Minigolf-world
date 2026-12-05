/* ============================== PARK OWNER ============================== */
const OWNER_OPTIONS={
 skin:{label:'Skin tone',values:SKINS,names:['Porcelain','Peach','Tan','Copper','Amber','Brown','Deep brown','Ivory']},
 hair:{label:'Hair color',values:HAIRS,names:['Espresso','Chestnut','Brown','Caramel','Golden','Black','Auburn','Silver','Blonde']},
 cut:{label:'Hairstyle',values:['short','long','pony','bun','curly','spiky','buzz','bald','afro'],
  names:['Short','Long','Ponytail','Bun','Curly','Spiky','Buzz cut','Shaved','Afro']},
 shirt:{label:'Shirt',values:SHIRTS.slice(0,9),names:['Coral','Blue','Green','Yellow','Violet','Orange','Pink','Teal','White']},
 pants:{label:'Trousers',values:PANTS,names:['Blue','Charcoal','Brown','Forest','Sand','Navy','Slate','Cream']},
 accessory:{label:'Accessory',values:['none','cap','visor','glasses','backpack','beanie'],
  names:['None','Cap','Visor','Glasses','Backpack','Beanie']}
};
const OWNER_PRESETS=[
 [2,3,0,1,0,1],[3,5,2,4,1,0],[0,4,1,2,3,3],[5,5,4,3,5,0],
 [1,1,3,6,1,4],[4,0,6,7,2,2],[6,5,8,5,5,0],[1,2,0,0,5,1]
];
function ownerAppearance(avatar,value){
 const preset=OWNER_PRESETS[/^av_[0-7]$/.test(avatar)?+avatar.slice(3):7];
 return Object.fromEntries(Object.entries(OWNER_OPTIONS).map(([key,option],i)=>{
  const v=value?.[key];
  return [key,Number.isInteger(v)&&v>=0&&v<option.values.length?v:preset[i]];
 }));
}
const OWNER_KEY={
 ArrowUp:'up',KeyW:'up',ArrowLeft:'left',KeyA:'left',
 ArrowDown:'down',KeyS:'down',ArrowRight:'right',KeyD:'right',
 ShiftLeft:'run',ShiftRight:'run'
};
const Owner={
 keys:new Set(),route:[],pending:null,petTrail:[],petRetry:0,golfPose:null,
 new(avatar,data){
  return {id:'owner',appearance:ownerAppearance(avatar,data?.appearance),
   x:Number.isFinite(data?.x)?data.x:GATE.x+.5,y:Number.isFinite(data?.y)?data.y:GATE.y-.5,
   mode:data?.mode==='walk'?'walk':'manage',dir:data?.dir===1?1:0,flip:data?.flip===true,
   petFollow:data?.petFollow!==false,state:'idle',fr:0,pose:0};
 },
 init(){
  window.addEventListener('keydown',e=>{
   const key=OWNER_KEY[e.code];
   if(!key||!this.walking()||App.modalOpen||e.altKey||e.ctrlKey||e.metaKey||
    e.target.closest?.('input,select,textarea,[contenteditable]'))return;
   e.preventDefault();
   if(!this.keys.has(key)&&key!=='run')this.cancelWalk();
   this.keys.add(key);
  });
  window.addEventListener('keyup',e=>this.keys.delete(OWNER_KEY[e.code]));
  window.addEventListener('blur',()=>this.keys.clear());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)this.keys.clear();});
 },
 walking(){return App.mode==='park'&&App.hasPark()&&park.owner.mode==='walk';},
 look(a){
  const acc=OWNER_OPTIONS.accessory.values[a.accessory];
  return {skin:SKINS[a.skin],hair:HAIRS[a.hair],hs:OWNER_OPTIONS.cut.values[a.cut],
   shirt:SHIRTS[a.shirt],pants:PANTS[a.pants],shoes:'#f7f5e7',st:'polo',badge:true,
   hat:['cap','visor','beanie'].includes(acc)?{t:acc,c:'#176960'}:null,
   glasses:acc==='glasses'?'glasses':null,acc:acc==='backpack'?acc:null,bal:'#e5af50'};
 },
 lookKey(a){return Object.values(a).join('.');},
 portrait(a){return personThumb('owner:'+this.lookKey(a),this.look(a));},
 reset(){
  this.keys.clear();this.cancelWalk();this.petTrail=[];this.petRetry=0;this.golfPose=null;
 },
 cancelWalk(){this.route=[];this.pending=null;},
 tile(x,y){return inMap(Math.floor(x),Math.floor(y))?idx(Math.floor(x),Math.floor(y)):-1;},
 free(i){
  return i>=0&&i<MAP*MAP&&park.occ[i]<0&&tileUnlocked(i%MAP,(i/MAP)|0);
 },
 center(i){return[i%MAP+.5,((i/MAP)|0)+.5];},
 recover(){
  const a=park.owner;
  if(this.free(this.tile(a.x,a.y)))return;
  const ox=clamp(Math.floor(a.x),0,MAP-1),oy=clamp(Math.floor(a.y),0,MAP-1);
  for(let r=1;r<=MAP;r++){
   for(let y=Math.max(0,oy-r);y<=Math.min(MAP-1,oy+r);y++)for(let x=Math.max(0,ox-r);x<=Math.min(MAP-1,ox+r);x++){
    if(Math.max(Math.abs(x-ox),Math.abs(y-oy))!==r||!this.free(idx(x,y)))continue;
    [a.x,a.y]=this.center(idx(x,y));a.state='idle';this.cancelWalk();return;
   }
  }
 },
 path(origin,goals){
  if(!this.free(origin)||!goals.length)return null;
  const targets=new Set(goals),parent=new Int16Array(MAP*MAP).fill(-1),queue=new Int16Array(MAP*MAP);
  let head=0,tail=1;
  queue[0]=origin;parent[origin]=origin;
  while(head<tail){
   const i=queue[head++];
   if(targets.has(i)){
    const path=[];
    for(let at=i;at!==origin;at=parent[at])path.push(at);
    return path.reverse();
   }
   const x=i%MAP,y=(i/MAP)|0;
   for(const [dx,dy] of DIRS){
    const nx=x+dx,ny=y+dy,n=idx(nx,ny);
    if(inMap(nx,ny)&&parent[n]<0&&this.free(n)){queue[tail++]=n;parent[n]=i;}
   }
  }
  return null;
 },
 focus(zoom){
  this.recover();const a=park.owner;
  Cam.follow=park.owner.mode==='walk'?a:null;Cam.fly=null;Cam.vx=Cam.vy=0;Cam.z=zoom??1.48;Cam.centerTile(a.x,a.y);
 },
 overview(){
  this.keys.clear();
  Cam.flyTo(MAP/2,MAP/2,Math.max(Cam.zMin(),.22),.65);
 },
 toggle(){
  if(!App.hasPark()||App.mode!=='park')return;
  UI.closeSheet();Input.setTool(null);this.reset();
  const a=park.owner;
  a.mode=a.mode==='walk'?'manage':'walk';a.state='idle';
  if(a.mode==='walk')this.focus();
  else{Cam.follow=null;Cam.fly=null;Cam.z=Math.min(Cam.z,1);Cam.clamp();}
  UI.refresh(true);Save.now(false);
 },
 go(x,y,pending=null,goals=[this.tile(x,y)]){
  this.recover();
  const a=park.owner,origin=this.tile(a.x,a.y),path=this.path(origin,goals.filter(i=>this.free(i)));
  if(!path){this.cancelWalk();UI.toast('There is no walkable route to that spot.','warn');return false;}
  this.route=path;this.pending=pending;Cam.follow=a;Cam.fly=null;Cam.vx=Cam.vy=0;
  if(Cam.z<.7)Cam.z=1.25;
  if(!path.length)this.arrive();
  return true;
 },
 target(ref){
  if(ref.o&&park.objects.get(ref.o.id)===ref.o)return ref.o;
  if(ref.g&&park.guests.includes(ref.g))return ref.g;
  if(ref.s&&park.staff.includes(ref.s))return ref.s;
  if(ref.guide)return park.guide;
  if(ref.pet)return park.pet;
  return null;
 },
 approach(ref,playCourse=false,attempts=0){
  const t=this.target(ref);
  if(!t)return;
  const a=park.owner,goals=[];
  if(ref.o){
   if(this.nearObject(t)){this.interact(ref,playCourse);return;}
   for(let x=t.x;x<t.x+t.w;x++)goals.push(this.tile(x,t.y-1),this.tile(x,t.y+t.h));
   for(let y=t.y;y<t.y+t.h;y++)goals.push(this.tile(t.x-1,y),this.tile(t.x+t.w,y));
  }else{
   if(Math.hypot(a.x-t.x,a.y-t.y)<=1.6){this.interact(ref);return;}
   const x=Math.floor(t.x),y=Math.floor(t.y);
   for(const [dx,dy] of [[0,0],...DIRS])goals.push(this.tile(x+dx,y+dy));
  }
  this.go(t.x,t.y,{ref,playCourse,attempts},goals);
 },
 nearObject(o){
  const a=park.owner,x=clamp(a.x,o.x,o.x+o.w),y=clamp(a.y,o.y,o.y+o.h);
  return Math.hypot(x-a.x,y-a.y)<=.8;
 },
 arrive(){
  const p=this.pending;this.pending=null;
  if(!p)return;
  const t=this.target(p.ref);
  if(!t){UI.toast('They’ve moved on.','info');return;}
  if(p.ref.o?this.nearObject(t):Math.hypot(park.owner.x-t.x,park.owner.y-t.y)<=1.6)this.interact(p.ref,p.playCourse);
  else if(p.attempts<2)this.approach(p.ref,p.playCourse,p.attempts+1);
  else UI.toast('Try approaching again when they stop.','info');
 },
 interact(ref,playCourse=false){
  const a=park.owner,o=ref.o;
  a.state=o?.type==='bench'?'sit':'interact';a.pose=.75;
  if(o?.type==='course'&&playCourse){
   const course=typeof playCourse==='object'?Architect.get(playCourse.id):courseOf(o);
   if(course?.architect&&playCourse.resume&&CourseRound.locked(course))CourseRound.resume();
   else if(course?.architect)Architect.begin(course,playCourse.kind);
   else if(course)CourseRound.start(course);
   return;
  }
  if(ref.pet)patPet();
  if(ref.guide&&park.guide)park.guide.wave=2.5;
  UI.select(ref);Snd.play('pop');
 },
 tap(x,y){
  const e=Render.pickEntity(x,y);
  if(e?.owner){this.focus();UI.openSheet('profile');return;}
  const o=Render.pickObject(x,y);
  if(e||o){this.approach(e||{o});return;}
  this.go(...Cam.tileAt(x,y));UI.closeSheet();
 },
 update(dt){
  this.recover();
  const a=park.owner;
  if(a.pose>0){a.pose=Math.max(0,a.pose-dt);if(!a.pose&&['interact','celebrate'].includes(a.state))a.state='idle';}
  if(!this.walking())return;
  if(!App.modalOpen){
   const hor=Number(this.keys.has('right'))-Number(this.keys.has('left'));
   const ver=Number(this.keys.has('down'))-Number(this.keys.has('up'));
   if(hor||ver){
    const dx=hor+ver,dy=ver-hor,m=Math.hypot(dx,dy),step=(this.keys.has('run')?4.8:3)*dt;
    const x=a.x+dx/m*step,y=a.y+dy/m*step;
    if(this.free(this.tile(x,a.y))&&this.free(this.tile(a.x,y))&&this.free(this.tile(x,y)))this.move(a,x,y,dt);
    else if(this.free(this.tile(a.x,y)))this.move(a,a.x,y,dt);
    else if(this.free(this.tile(x,a.y)))this.move(a,x,a.y,dt);
    else a.state='idle';
    Cam.follow=a;Cam.fly=null;Cam.vx=Cam.vy=0;
   }else if(this.route.length){
    const target=this.route[0];
    if(!this.free(target)){this.cancelWalk();a.state='idle';UI.toast('That path is blocked. Tap another spot.','info');}
    else{
     const [x,y]=this.center(target),d=Math.hypot(x-a.x,y-a.y),step=3.4*dt;
     if(d<=step){this.move(a,x,y,dt);this.route.shift();this.petTrail.push(this.tile(x,y));if(this.petTrail.length>16)this.petTrail.shift();if(!this.route.length)this.arrive();}
     else this.move(a,lerp(a.x,x,step/d),lerp(a.y,y,step/d),dt);
    }
   }else if(a.state==='walk')a.state='idle';
  }
  if(a.petFollow)this.updatePet(dt);
 },
 move(a,x,y,dt){
  const dx=x-a.x,dy=y-a.y;
  if(Math.abs(dx)+Math.abs(dy)>1e-5){a.dir=dx+dy<0?1:0;a.flip=dx-dy<0;}
  a.x=x;a.y=y;a.fr+=dt*(this.keys.has('run')?13:9);a.state='walk';
 },
 updatePet(dt){
  const p=park.pet,a=park.owner,d=Math.hypot(a.x-p.x,a.y-p.y);this.petRetry=Math.max(0,this.petRetry-dt);
  if(p.cd>0)p.cd=Math.max(0,p.cd-dt);
  if(p.hop>0)p.hop=Math.max(0,p.hop-dt);
  if(p.sit>0)p.sit=Math.max(0,p.sit-dt);
  if(d<.95||p.sit>0)return;
  const origin=this.tile(p.x,p.y),target=this.tile(a.x,a.y);
  if(d>19||!this.free(origin)){p.x=a.x;p.y=a.y;p.tx=p.x;p.ty=p.y;this.petTrail=[];return;}
  const [x,y]=this.petTrail.length?this.center(this.petTrail[0]):[a.x,a.y];
  const dist=Math.hypot(x-p.x,y-p.y);
  if(dist<.14){this.petTrail.shift();return;}
  const f=Math.min(1,dt*4.4/dist),nx=lerp(p.x,x,f),ny=lerp(p.y,y,f);
  if(!this.free(this.tile(nx,ny))){
   if(!this.petRetry){this.petTrail=this.path(origin,[target])||[];this.petRetry=.35;}
   return;
  }
  p.flip=(nx-p.x)-(ny-p.y)<0;p.x=nx;p.y=ny;p.tx=nx;p.ty=ny;p.fr+=dt*9;
 },
 drawGolf(c,golf){
  if(!App.hasPark()||golf.mode!=='round')return;
  const h=golf.hole,cs=golf.cs,[x,y]=golf.shotFrom;
  const key=h.id+':'+x+':'+y+':'+cs+':'+golf.ox+':'+golf.oy+':'+golf.sa;
  const scale=clamp(cs*.034,.81,2.15);
  if(this.golfPose?.key!==key){
   const [bx,by]=golf.screenOf(x,y);
   const points=[[-.84,.41],[.84,.41],[-1.26,.31],[1.26,.31],[-1.65,.3],[1.65,.3],
    [-1.42,.83],[1.42,.83],[-2.01,.67],[2.01,.67],[0,1.21],[-2.6,.65],[2.6,.65],
    [-3.2,.50],[3.2,.50],[-.56,1.85],[.56,1.85],[0,2.28]];
   const spot=points.find(([dx,dy])=>{
    const sx=bx+dx*cs,sy=by+dy*cs;
    if(sx<16||sx>innerWidth-16||sy<scale*36+48||sy>innerHeight-53)return false;
    return [-10,0,10].every(px=>[-31,-20,-9,2].every(py=>{
     const [u,v]=golf.cellAt(sx+px*scale,sy+py*scale);
     return tAt(h,Math.floor(u),Math.floor(v))==='.';
    }));
   });
   this.golfPose={key,at:spot?[bx+spot[0]*cs,by+spot[1]*cs,spot[0]>0]:null};
  }
  const at=this.golfPose.at;
  if(!at)return;
  const frame=golf.aim?5:performance.now()<golf.swingUntil?6:golf.state==='done'&&!golf.round.results[golf.idx]?.picked?10:4;
  c.setTransform(golf.dpr,0,0,golf.dpr,0,0);
  const [sx,sy,flip]=at;
  ell(c,sx,sy,scale*8,scale*3,'rgba(24,40,51,.32)',null);
  c.save();c.translate(sx,sy);c.scale(flip?-scale:scale,scale);drawPerson(c,this.look(park.owner.appearance),frame,0);c.restore();
  golf.worldTransform(c);
 },

};
