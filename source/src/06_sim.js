/* ============================== ECONOMY ============================== */
const DIFF={wear:[.75,1,1.35],price:[1.15,1,.88]};
const MIN_PER_SEC=3,OPEN=540,CLOSE=1260,GATES_CLOSE=1200,MAX_GUESTS=650;
function earn(a,cat){park.money+=a;const t=park.fin.today;if(t.inc[cat]!==undefined)t.inc[cat]+=a;}
function spend(a,cat){if(park.money<a){UI.toast(`You need ${fmt$(a)} for that`,'warn');Snd.play('error');return false;}park.money-=a;const t=park.fin.today;if(t.exp[cat]!==undefined)t.exp[cat]+=a;return true;}
function charge(a,cat){park.money-=a;const t=park.fin.today;if(t.exp[cat]!==undefined)t.exp[cat]+=a;}
const xpNeed=l=>Math.round(120*Math.pow(l,1.45));
function addXP(n){park.xp+=n;while(park.xp>=xpNeed(park.level)){park.xp-=xpNeed(park.level);park.level++;const b=500*park.level;earn(b,'quest');UI.toast(`Level ${park.level} reached`,'gold','+'+fmt$(b));Snd.play('levelup');}}
function feed(icon,text){park.feed.unshift({icon,text,day:park.day,m:park.minute});if(park.feed.length>40)park.feed.pop();}
function ratingVal(){return(3*12+park.rating.sum)/(12+park.rating.n);}
// measured on the paths guests actually walk, so a big island with quiet corners is not penalised
function cleanliness(){let pt=0,l=0;const T=park.traffic;for(let i=0;i<MAP*MAP;i++)if(park.path[i]){l+=park.litter[i];if(T[i]>1)pt++;}return clamp(1-l/(Math.max(30,pt)*.5),0,1);}
function todayIncome(){const i=park.fin.today.inc;return i.entry+i.course+i.food+i.drink+i.treat+i.gift;}
const bestDay=()=>Math.max(park.stats.bestDayIncome,todayIncome());
function todayExpense(){const e=park.fin.today.exp;return e.build+e.wages+e.upkeep+e.marketing;}
const THOUGHTS={food:['🍔','I’m hungry'],drink:['🥤','I’m so thirsty'],toilet:['🚻','I need a restroom'],rest:['🪑','My feet hurt'],litter:['🗑️','Yuck, litter everywhere'],pricey:['💸','That course costs too much'],entry:['💸','The entry fee is too high'],closed:['🚧','That course is closed'],queue:['⏳','The line was too long'],love:['😍','I loved that course'],fun:['😊','Having a great time'],lost:['❓','I can’t find a path there'],bored:['😐','There’s not much to do'],broke:['😠','The course broke down'],pretty:['🌸','This park is so pretty'],night:['🌙','It’s dark around here']};
function think(g,k){g.th=k;g.tht=3.2;const s=park.stats.thoughts;s[k]=(s[k]||0)+1;}

/* ============================== QUESTS ============================== */
const physicalCourses=()=>[...park.courses.values()].filter(c=>!c.architect);
const cIn=z=>physicalCourses().filter(c=>c.theme===z).length;
const nObj=t=>{let n=0;for(const o of park.objects.values())if(o.type===t&&!o.nat)n++;return n;};
const nDecor=z=>{let n=0;for(const o of park.objects.values()){const it=ITEMS[o.type];if(it.cat==='decor'&&it.theme===z&&!o.nat)n++;}return n;};
const nStaff=r=>park.staff.filter(s=>!r||s.role===r).length;
const hasFeat=(z,f)=>physicalCourses().some(c=>c.theme===z&&c.holes.some(h=>holeHas(h,f)))?1:0;
const maxHoles=()=>Math.max(0,...physicalCourses().map(c=>c.holes.length));
const ST=()=>park.stats;
const Q=(t,d,goal,val,money)=>({t,d,goal,val,money});
const nineLots=z=>Q('Nine lots',`Build a course on all nine ${THEMES[z].name} lots.`,9,()=>cIn(z));
const QUESTS={
 pirate:{main:[Q('Build your first course','Open Build, choose Mini golf course, and place it on the glowing lot.',1,()=>park.courses.size),
  Q('Welcome 25 guests','Guests arrive by ferry at the pier. Keep the entry fee fair.',25,()=>ST().totalGuests),
  Q('Snacks and restrooms','Build a Snack shack and Restrooms in the back corner of a lot, next to a path.',2,()=>Math.min(1,nObj('snack'))+Math.min(1,nObj('restroom'))),
  Q('Hire a janitor and a mechanic','Open Staff and hire one of each.',2,()=>Math.min(1,nStaff('janitor'))+Math.min(1,nStaff('mechanic'))),
  Q('Putt at par or better','Tap a course and play one of its holes yourself.',1,()=>Object.keys(ST().golfPar).length?1:0),
  Q('Build a Pirate World course','Pirate World is just past the plaza. Pick any glowing lot there.',1,()=>cIn('pirate')),
  Q('Reach a 3.5★ rating','Happy guests leave good reviews. Needs 20 reviews.',1,()=>ratingVal()>=3.5&&ST().reviews>=20?1:0)],
  side:[Q('Deck the docks','Place 8 Pirate World decorations.',8,()=>nDecor('pirate')),Q('Busy harbor','Have 60 guests in the park at once.',60,()=>ST().maxGuests),Q('Course designer','Save a hole in the course editor.',1,()=>ST().holesDesigned),Q('Treasure day','Earn $4,000 in one day.',4000,()=>bestDay(),1),Q('Full plaza','Build a course on all nine Main Plaza lots.',9,()=>cIn('classic')),nineLots('pirate')]},
 volcano:{main:[Q('Build 2 Volcano courses','Volcano courses come with lava hazards and boosters.',2,()=>cIn('volcano')),
  Q('Feature lava in a hole','Any Volcano hole with a lava hazard counts.',1,()=>hasFeat('volcano','h')),
  Q('Earn $9,000 in one day','Raise prices carefully and keep guests happy.',9000,()=>bestDay(),1),
  Q('Have 100 guests at once','More courses and good reviews draw crowds.',100,()=>ST().maxGuests),
  Q('Birdie in Volcano World','Sink a Volcano hole one under par.',1,()=>ST().golfBirdie.volcano?1:0)],
  side:[Q('Island fever','Place 10 Volcano decorations.',10,()=>nDecor('volcano')),Q('Make it erupt','Build the Volcano centerpiece.',1,()=>nObj('volcano')),Q('Pit crew','Hire 3 mechanics.',3,()=>nStaff('mechanic')),Q('Spotless','Keep paths 90% clean with 80+ guests.',1,()=>cleanliness()>=.9&&park.guests.length>=80?1:0),nineLots('volcano')]},
 space:{main:[Q('Build 2 Space courses','Space holes bend shots with gravity wells.',2,()=>cIn('space')),
  Q('Add a gravity well','Any Space hole with a gravity well counts.',1,()=>hasFeat('space','well')),
  Q('Reach a 4.0★ rating','Needs 60 reviews.',1,()=>ratingVal()>=4&&ST().reviews>=60?1:0),
  Q('Hire 8 staff','Big parks need a big crew.',8,()=>nStaff()),
  Q('Earn $15,000 in one day','',15000,()=>bestDay(),1)],
  side:[Q('Star gazer','Place 10 Space decorations.',10,()=>nDecor('space')),Q('Ace!','Get a hole in one on any hole.',1,()=>ST().hio||0),Q('Big course','Give one course 6 holes.',6,()=>maxHoles()),Q('Close encounter','Build the Flying saucer.',1,()=>nObj('ufo')),nineLots('space')]},
 west:{main:[Q('Build 3 Wild West courses','',3,()=>cIn('west')),
  Q('Add a mover','Any Wild West hole with a moving block counts.',1,()=>hasFeat('west','move')),
  Q('Earn $22,000 in one day','',22000,()=>bestDay(),1),
  Q('Have 160 guests at once','',160,()=>ST().maxGuests),
  Q('Par in the Wild West','Play a Wild West hole at par or better.',1,()=>ST().golfPar.west?1:0)],
  side:[Q('Frontier town','Place 10 Wild West decorations.',10,()=>nDecor('west')),Q('Tall order','Build the Water tower.',1,()=>nObj('tower')),Q('Souvenir row','Build 3 Gift shops.',3,()=>nObj('gift')),Q('Showtime','Hire 3 mascots.',3,()=>nStaff('entertainer')),nineLots('west')]},
 arctic:{main:[Q('Build 3 Arctic courses','',3,()=>cIn('arctic')),
  Q('Add ice to a hole','Any Arctic hole with ice counts.',1,()=>hasFeat('arctic','i')),
  Q('Stay 90% clean with 150 guests','Hire janitors and place trash cans.',1,()=>cleanliness()>=.9&&park.guests.length>=150?1:0),
  Q('Reach a 4.3★ rating','Needs 150 reviews.',1,()=>ratingVal()>=4.3&&ST().reviews>=150?1:0),
  Q('Earn $30,000 in one day','',30000,()=>bestDay(),1)],
  side:[Q('Winter wonderland','Place 10 Arctic decorations.',10,()=>nDecor('arctic')),Q('Home sweet igloo','Build the Igloo.',1,()=>nObj('igloo')),Q('Cool shot','Birdie an Arctic hole.',1,()=>ST().golfBirdie.arctic?1:0),Q('Full nine','Give one course 9 holes.',9,()=>maxHoles()),nineLots('arctic')]},
 fantasy:{main:[Q('Build 3 Fairy Tale courses','',3,()=>cIn('fantasy')),
  Q('Add portals to a hole','Any Fairy Tale hole with a portal pair counts.',1,()=>hasFeat('fantasy','port')),
  Q('Have 220 guests at once','',220,()=>ST().maxGuests),
  Q('Earn $40,000 in one day','',40000,()=>bestDay(),1),
  Q('Birdie in the fairy tale','Birdie a Fairy Tale hole.',1,()=>ST().golfBirdie.fantasy?1:0)],
  side:[Q('Royal gardens','Place 10 Fairy Tale decorations.',10,()=>nDecor('fantasy')),Q('A castle of your own','Build the Castle.',1,()=>nObj('castle')),Q('Royal rating','Reach 4.5★ with 200 reviews.',1,()=>ratingVal()>=4.5&&ST().reviews>=200?1:0),Q('Hat trick','Get 3 holes in one.',3,()=>ST().hio||0),nineLots('fantasy')]},
 dino:{main:[Q('Build 3 Dinosaur courses','',3,()=>cIn('dino')),
  Q('Build the T-Rex statue','Find it in Decor. It needs an open 3×3 patch inside a lot.',1,()=>nObj('trex')),
  Q('Have 260 guests at once','',260,()=>ST().maxGuests),
  Q('Earn $55,000 in one day','',55000,()=>bestDay(),1),
  Q('Own 24 courses','Fill the island with mini golf.',24,()=>physicalCourses().length)],
  side:[Q('Lost world','Place 10 Dinosaur decorations.',10,()=>nDecor('dino')),Q('Jurassic par','Play a Dinosaur hole at par or better.',1,()=>ST().golfPar.dino?1:0),Q('Millionaire','Have $1,000,000 in the bank.',1e6,()=>park.money,1),Q('Master designer','Save 10 holes in the editor.',10,()=>ST().holesDesigned),nineLots('dino')]},
};
const Quests={
 chapIdx(){return UNLOCK_ORDER.indexOf(park.quest.chapter);},
 current(){const q=park.quest,ch=QUESTS[q.chapter];if(!ch)return{kind:'victory'};if(q.idx<ch.main.length){const m=ch.main[q.idx];return{kind:'quest',q:m,v:Math.min(m.goal,m.val()),id:q.chapter+'.m'+q.idx};}
  const ci=this.chapIdx();if(ci>=UNLOCK_ORDER.length-1)return{kind:'victory'};const z=UNLOCK_ORDER[ci+1];return{kind:'expand',zone:z,cost:THEMES[z].unlock};},
 reward(main){const ci=Math.max(0,this.chapIdx());return main?{cash:Math.round(1500*(1+ci*.9)/100)*100,xp:60+ci*20}:{cash:Math.round(2000*(1+ci*.8)/100)*100,xp:80};},
 check(){if(!park)return;const q=park.quest;let guard=0;
  while(guard++<10){const cur=this.current();if(cur.kind!=='quest')break;if(cur.v>=cur.q.goal){const r=this.reward(true);earn(r.cash,'quest');addXP(r.xp);q.idx++;Snd.play('quest');UI.toast(`Quest complete: ${cur.q.t}`,'gold','+'+fmt$(r.cash));feed('🏅','Quest complete: '+cur.q.t);Tutor.onQuest();
    if(this.current().kind==='victory'&&!q.victory){q.victory=true;UI.victory();}}else break;}
  if(this.current().kind==='victory'&&!q.victory){q.victory=true;UI.victory();}
  for(const z of UNLOCK_ORDER){if(!park.unlocked.has(z))continue;QUESTS[z].side.forEach((s,i)=>{const id=z+'.s'+i;if(q.done[id])return;if(s.val()>=s.goal){q.done[id]=1;const r=this.reward(false);earn(r.cash,'quest');addXP(r.xp);Snd.play('quest');UI.toast(`Side quest complete: ${s.t}`,'gold','+'+fmt$(r.cash));feed('⭐','Side quest: '+s.t);}});}
  UI.questCard();},
 expand(){const cur=this.current();if(cur.kind!=='expand')return;if(!spend(cur.cost,'build'))return;park.unlocked.add(cur.zone);park.quest.chapter=cur.zone;park.quest.idx=0;layZonePaths(cur.zone);Nav.dirty=true;UI.afterCelebrate=()=>UI.toast(`My crew paved ${THEMES[cur.zone].name} for you. Nine fresh lots are ready!`,'lion');
  Snd.play('unlock');addXP(150);feed('🗺️','Expanded to '+THEMES[cur.zone].name);UI.celebrate(cur.zone);const zc=zoneCenter(cur.zone);Cam.flyTo(zc.x,zc.y,.85);this.check();Save.now(false);},
};

/* ============================== SIMULATION ============================== */
const Sim={acc:0,qt:0,spawnT:0,rate:0,ents:[],
 update(rdt){if(!park||App.paused)return;let dt=rdt*App.speed;if(park.minute>=CLOSE)dt*=5;
  while(dt>0){const h=Math.min(dt,.1);dt-=h;this.step(h);}},
 step(dt){
  const p=park;if(Nav.dirty&&(nowMs()-Nav.lastBuild>180||!Nav.gateF))Nav.rebuild();
  this.spawnT-=dt;if(this.spawnT<=0){this.spawnT=1;this.rate=spawnPerHour();this.ents=p.staff.filter(s=>s.role==='entertainer');}
  const m0=p.minute;p.minute+=dt*MIN_PER_SEC;const hr=Math.floor(p.minute/60);
  if(hr!==p.hourMark){p.hourMark=hr;this.hourly();}
  if(p.minute<GATES_CLOSE){p.spawnAcc+=this.rate/20*dt;while(p.spawnAcc>=1){p.spawnAcc--;if(p.guests.length<MAX_GUESTS)spawnGuest();else p.stats.turnedAway++;}}
  for(const g of p.guests)updateGuest(g,dt);
  if(p.guests.some(g=>g.gone))p.guests=p.guests.filter(g=>!g.gone);
  if(p.guests.length>p.stats.maxGuests)p.stats.maxGuests=p.guests.length;
  for(const s of p.staff)updateStaff(s,dt);
  updatePet(dt);updateGuide(dt);
  if(Nav.litterDirty&&nowMs()-Nav.lastLitter>1200){Nav.litter();Nav.lastLitter=nowMs();}
  this.qt+=dt;if(this.qt>.6){this.qt=0;Quests.check();}
  if(p.minute>=CLOSE&&(p.guests.length===0||p.minute>=1350))endDay();
 },
 hourly(){const p=park;if(p.minute>CLOSE+30)return;if(Math.floor(p.minute/60)===12&&p.day>1)advise();
  let w=0;for(const s of p.staff)w+=STAFF[s.role].wage;if(w)charge(w,'wages');
  let up=Architect.upkeep();for(const o of p.objects.values()){const it=ITEMS[o.type];if(it.upkeep)up+=it.upkeep/12;}if(up)charge(Math.round(up),'upkeep');
  const inc=todayIncome();if(inc>p.stats.bestDayIncome)p.stats.bestDayIncome=inc;
  Save.auto();
 },
};
function spawnPerHour(){
 let D=parkDraw(true);
 let shops=0;for(const o of park.objects.values())if(ITEMS[o.type].cat==='shops')shops++;D+=Math.min(shops*.25,D*.5);
 const rf=.45+.22*(ratingVal()-1),wf={sunny:1,cloudy:.85,rain:.55}[park.weather]||1,mf=park.marketing?park.marketing.mult:1,gr=Math.min(1.2,.72+park.day*.06);
 return D*4.6*rf*wf*mf*gr;
}
function parkDraw(reachable=false){
 let draw=0;
 const courses=[...park.courses.values()].filter(c=>Architect.available(c)&&(!reachable||objOfCourse(c)?.acc?.length));
 const routes=courses.filter(c=>c.architect);
 const counted=routes.length?new Set():null;
 for(const c of courses)if(!c.architect){
  draw+=c.holes.length*(.45+c.q/110)*THEMES[c.theme].mult;
  if(counted)c.holes.forEach(h=>counted.add(h.id));
 }
 for(const c of routes)for(const h of c.holes)if(!counted.has(h.id)&&Architect.usable(h)){
  counted.add(h.id);draw+=(.45+h.q/110)*THEMES[h.theme].mult;
 }
 return draw;
}
function spawnGuest(allowReturn=true){
 const returning=allowReturn?Architect.takeReturn():null,li=returning?.[2]??rint(0,LOOKS.length-1),L=LOOKS[li];
 const g={id:park.nextId++,x:PIER_END.x+.5+rrange(-.2,.2),y:PIER_END.y+.92,ix:PIER_END.x,iy:PIER_END.y,nx:PIER_END.x,ny:PIER_END.y,ox:rrange(-.22,.22),oy:rrange(-.22,.22),look:li,
  spd:(L.kid?1.75:1.5)*rrange(.9,1.1),state:'arrive',target:0,course:null,timer:0,money:Math.round((L.kid?rint(25,60):rint(45,130))*(1+.22*Math.max(0,park.unlocked.size-2))),hap:rint(62,80),
  hunger:rint(55,100),thirst:rint(50,100),bladder:rint(60,100),energy:rint(70,100),fun:rint(10,40),pref:returning?.[3]??rint(2,4),patience:rint(8,18),played:[],enter:park.minute,stay:rint(130,300),
  name:returning?.[4]??rpick(FIRST_NAMES),returnCourse:returning?.[1]??null,trash:0,th:null,tht:0,fr:rnd()*4,dir:0,flip:false,wander:0,prev:-1,portrait:rint(0,6),slot:rnd()};
 park.guests.push(g);
}
const fieldOf=g=>g.tmode==='gate'?Nav.gateF:g.tmode==='exit'?Nav.exitF:g.tmode==='obj'?Nav.fields.get(g.target):null;
function stepToward(g,f){const i=idx(g.ix,g.iy);if(!f)return false;const cur=f[i];if(cur<=0)return false;const opts=[];
 for(const[dx,dy]of DIRS){const x=g.ix+dx,y=g.iy+dy;if(!inMap(x,y))continue;const j=idx(x,y);if(park.path[j]&&f[j]>=0&&f[j]<cur)opts.push([x,y]);}
 if(!opts.length)return false;const o=opts[Math.floor(rnd()*opts.length)];g.nx=o[0];g.ny=o[1];return true;}
function nextWander(g){const opts=[];for(const[dx,dy]of DIRS){const x=g.ix+dx,y=g.iy+dy;if(inMap(x,y)&&park.path[idx(x,y)]&&idx(x,y)!==g.prev&&!(y>=GATE.y&&x===GATE.x))opts.push([x,y]);}
 if(!opts.length){for(const[dx,dy]of DIRS){const x=g.ix+dx,y=g.iy+dy;if(inMap(x,y)&&park.path[idx(x,y)]&&!(y>=GATE.y&&x===GATE.x))opts.push([x,y]);}}
 if(!opts.length)return false;const o=opts[Math.floor(rnd()*opts.length)];g.nx=o[0];g.ny=o[1];return true;}
function leave(g){g.state='leave';g.tmode='exit';g.target=0;if(!stepToward(g,Nav.exitF)){const f=Nav.exitF;if(!f||f[idx(g.ix,g.iy)]!==0){g.gone=true;review(g);}}}
function review(g){if(g.reviewed)return;g.reviewed=true;const s=clamp(Math.round(g.hap/20+rrange(-.6,.6)),1,5);park.rating.sum+=s;park.rating.n++;park.stats.reviews=(park.stats.reviews||0)+1;
 if(g.archFavorite)Architect.inviteReturn(g);
 if(rnd()<.06){const lines={5:['Best mini golf ever!','Amazing park!','We’ll be back!'],4:['Great courses','Really fun day'],3:['Pretty good','Not bad'],2:['Could be cleaner','Too pricey'],1:['Disappointing','Not fun at all']}[s];feed('★'.repeat(s),`${g.name}: “${rpick(lines)}”`);}}
function goTo(g,o,course=null){g.target=o.id;g.targetCourse=course;g.tmode='obj';g.state='walk';const f=Nav.fields.get(o.id);if(f&&f[idx(g.ix,g.iy)]===0){act(g);return;}if(!stepToward(g,f)){think(g,'lost');g.state='idle';g.timer=1;}}
function nearestSvc(g,svc){let best=null,bd=1e9;const i=idx(g.ix,g.iy);
 for(const o of park.objects.values()){const it=ITEMS[o.type];if(it.svc!==svc)continue;if(o.data.price>g.money)continue;if(svc==='rest'&&(o.data.occ||0)>=2)continue;const f=Nav.fields.get(o.id);if(!f||f[i]<0)continue;if(f[i]<bd){bd=f[i];best=o;}}
 return bd<70?best:null;}
function pickCourse(g){let best=null,bs=.06;const i=idx(g.ix,g.iy);
 for(const c of park.courses.values()){if(!Architect.available(c))continue;const o=objOfCourse(c);if(!o)continue;const f=Nav.fields.get(o.id);if(!f||f[i]<0)continue;
  if(c.fee>g.money)continue;const val=courseValue(c)*DIFF.price[park.diff];if(c.fee>val*1.7){continue;}
  const avgPar=c.par/c.holes.length,dm=1-Math.abs(avgPar-g.pref)*.12;
  const nov=g.played.includes(c.id)?(g.favorites?.has(c.id)?.48:.25):g.returnCourse===c.id?1.5:1;
  const qp=Architect.canAdmit(c,g)?1:.33;
  const ideal=LOOKS[g.look].kid?3:g.pref>=4?12:6;
  const length=c.architect?1/(1+Math.abs(c.size-ideal)*.048):1;
  const appeal=c.architect?1+c.worlds.length*.065+(park.architect.featured===c.id?.18:0)+(c.worlds.length===park.unlocked.size?.10:0):1;
  const price=c.architect?clamp(1.3-c.fee/(Math.max(1,val)*2),.55,1.15):1;
  const s=(c.q/100)*nov*dm*qp*length*appeal*price*(1/(1+f[i]/30))*rrange(.8,1.2);if(s>bs){bs=s;best=c;}}
 return best;}
function decide(g){
 if(park.minute>=CLOSE||(park.minute-g.enter)>g.stay||g.money<3||g.hap<18||g.energy<5)return leave(g);
 const needs=[['toilet',100-g.bladder,60],['food',100-g.hunger,56],['drink',100-g.thirst,56],['rest',100-g.energy,62]].sort((a,b)=>(b[1]-b[2])-(a[1]-a[2]));
 for(const[svc,v,thr]of needs){if(v<thr)continue;const o=nearestSvc(g,svc);if(o){goTo(g,o);return;}if(rnd()<.4){think(g,svc);g.hap-=2;}}
 const c=pickCourse(g);if(c){goTo(g,objOfCourse(c),c.id);return;}
 if(g.money>18&&g.hap>55&&rnd()<.35){const o=nearestSvc(g,rnd()<.55?'treat':'gift');if(o){goTo(g,o);return;}}
 if(park.courses.size===0&&rnd()<.3)think(g,'bored');
 g.state='wander';g.tmode='wander';g.wander=rint(3,9);if(!nextWander(g)){g.state='idle';g.timer=1.5;}
}
function act(g){const o=park.objects.get(g.target);if(!o){g.state='idle';g.timer=.3;return;}const it=ITEMS[o.type];
 if(o.type==='course'){const c=g.targetCourse?park.courses.get(g.targetCourse):courseOf(o);
  if(!c||c.objId!==o.id||!Architect.available(c)){think(g,'closed');g.hap-=3;return decide(g);}
  const val=courseValue(c)*DIFF.price[park.diff];if(c.fee>g.money||c.fee>val*rrange(.9,1.5)){think(g,'pricey');g.hap-=4;g.played.push(c.id);return decide(g);}
  if(!startPlay(g,c)){g.state='queue';g.timer=g.patience;g.course=c.id;}return;}
 if(it.svc==='rest'){o.data.occ=(o.data.occ||0)+1;g.state='sit';g.timer=rrange(4,8);g.bench=o.id;return;}
 const price=o.data.price||0;if(price>g.money)return decide(g);
 if(price>0){g.money-=price;earn(price,it.svc==='toilet'?'food':it.svc);o.data.sales++;o.data.rev+=price;}
 g.state='use';g.timer=it.svc==='toilet'?2.5:it.svc==='gift'?2.2:1.6;g.svc=it.svc;}
function finishUse(g){const s=g.svc;
 if(s==='food'){g.hunger=100;g.hap+=4;g.trash=6;}else if(s==='drink'){g.thirst=100;g.hap+=3;g.trash=5;}else if(s==='treat'){g.hap+=10;g.thirst=Math.min(100,g.thirst+25);g.trash=4;}
 else if(s==='toilet'){g.bladder=100;g.hap+=2;}else if(s==='gift'){g.hap+=6;}
 g.svc=null;decide(g);}
function startPlay(g,c){
 if(g.state==='play'||!Architect.canAdmit(c,g)||!Architect.reserve(g,c.holes[0]))return false;
 g.state='play';g.course=c.id;g.holeIndex=0;g.dur=g.timer=2.2*rrange(.85,1.2);g.golfWait=0;
 c.playingN++;g.money-=c.fee;earn(c.fee,'course');c.revToday+=c.fee;c.revTotal+=c.fee;c.playsToday++;c.plays++;
 if(c.architect){
  c.visitors.starts++;
  if(g.played.includes(c.id))c.visitors.repeat++;
  else if(g.returnCourse===c.id)c.visitors.returned++;
 }
 const o=objOfCourse(c);if(o&&rnd()<.5)Fx.float(o.x+2,o.y+2,'+$'+c.fee,'#ffd84a');Snd.play('coin');return true;
}
function nextGuestHole(g,c){
 if(g.golfHole){
  const h=c.holes[g.holeIndex];
  Architect.release(g);
  if(c.architect){
   const site=Architect.physical(h.site);
   if(site&&!site.broken){site.cond-=.3*rrange(.7,1.3)*DIFF.wear[park.diff];if(site.cond<55&&rnd()<(55-site.cond)/110)breakCourse(site);}
  }
  g.holeIndex++;
 }
 const next=c.holes[g.holeIndex];
 if(!next){finishPlay(g,c,false);return;}
 if(!Architect.usable(next)||c.architect&&!Architect.host(c)||g.golfWait>g.patience){finishPlay(g,c,true);return;}
 if(Architect.reserve(g,next)){g.dur=g.timer=2.2*rrange(.85,1.2);g.golfWait=0;}
 else{g.timer=.25;g.golfWait+=.25;}
}
function finishPlay(g,c,broke){Architect.release(g);c.playingN=Math.max(0,c.playingN-1);g.state='idle';g.timer=.2;g.course=null;g.played.push(c.id);
 if(broke){g.hap-=12;think(g,'broke');return;}
 if(!c.architect)c.cond-=.9*(c.holes.length/3)*rrange(.7,1.3)*DIFF.wear[park.diff];
 const dm=1-Math.abs(c.par/c.holes.length-g.pref)*.12;
 const variety=c.architect?Math.min(8,(c.worlds.length-1)*2):0;
 const enjoy=c.q*(.55+c.cond/220)*dm+variety;
 Architect.guestFeedback(c,g,enjoy);
 if(enjoy>66){g.favorites??=new Set();g.favorites.add(c.id);}
 g.hap+=(enjoy-42)/2.4;g.fun=Math.min(100,g.fun+40);if(enjoy>66&&rnd()<.5)think(g,'love');
 if(!c.architect&&c.cond<55&&rnd()<(55-c.cond)/110)breakCourse(c);}
function breakCourse(c){if(c.broken)return;c.broken=true;Snd.play('break');const t=nowMs();if(!breakCourse.t||t-breakCourse.t>25000){breakCourse.t=t;UI.toast(`${c.name} broke down. ${park.staff.some(s=>s.role==='mechanic')?'Mechanics will fix it.':'Hire a mechanic to fix it.'}`,'warn');}feed('⚠️',c.name+' broke down');
 for(const g of park.guests)if((g.state==='play'||g.state==='queue')&&g.course===c.id){if(g.state==='play')finishPlay(g,c,true);else{g.state='idle';g.timer=.2;g.course=null;}}c.playingN=0;}
function updateGuest(g,dt){
 g.hunger=Math.max(0,g.hunger-.5*dt);g.thirst=Math.max(0,g.thirst-.68*dt);g.bladder=Math.max(0,g.bladder-.55*dt);if(g.state!=='sit')g.energy=Math.max(0,g.energy-.3*dt);
 const low=Math.min(g.hunger,g.thirst,g.bladder,g.energy);if(low<15)g.hap-=1.2*dt;if(park.weather==='rain')g.hap-=.15*dt;
 for(const s of Sim.ents)if(Math.abs(s.x-g.x)<2.5&&Math.abs(s.y-g.y)<2.5)g.hap+=1.4*dt;
 if(park.minute>1170&&g.state==='walk'&&rnd()<.002)think(g,'night');
 g.hap=clamp(g.hap,0,100);if(g.tht>0)g.tht-=dt;
 switch(g.state){
  case'arrive':case'walk':case'leave':case'wander':moveGuest(g,dt);break;
  case'idle':g.timer-=dt;if(g.timer<=0)decide(g);break;
  case'queue':{g.timer-=dt;const c=park.courses.get(g.course);if(!c||!Architect.available(c)){g.state='idle';g.timer=.2;g.course=null;break;}if(!startPlay(g,c)&&g.timer<=0){think(g,'queue');g.hap-=8;g.played.push(c.id);g.course=null;decide(g);}break;}
  case'play':{g.timer-=dt;if(g.timer<=0){const c=park.courses.get(g.course);if(c)nextGuestHole(g,c);else{Architect.release(g);g.state='idle';g.timer=.2;g.course=null;}}break;}
  case'use':g.timer-=dt;if(g.timer<=0)finishUse(g);break;
  case'sit':g.timer-=dt;g.energy=Math.min(100,g.energy+9*dt);if(g.timer<=0){const o=park.objects.get(g.bench);if(o)o.data.occ=Math.max(0,(o.data.occ||1)-1);g.bench=null;decide(g);}break;
 }
}
function moveGuest(g,dt){
 const tx=g.nx+.5+g.ox,ty=g.ny+.5+g.oy,dx=tx-g.x,dy=ty-g.y,d=Math.hypot(dx,dy),st=g.spd*dt;g.fr+=dt*g.spd*3.4;
 if(d>.01){g.flip=(dx-dy)<0;g.dir=(dx+dy)>=0?0:1;}
 if(d<=st){g.x=tx;g.y=ty;g.prev=idx(g.ix,g.iy);g.ix=g.nx;g.iy=g.ny;arriveTile(g);}else{g.x+=dx/d*st;g.y+=dy/d*st;}
}
function arriveTile(g){
 const i=idx(g.ix,g.iy);if(park.traffic[i]<250)park.traffic[i]++;
 if(!park.path[i]){const w=nearestWalkable(g.ix,g.iy);if(w<0){g.gone=true;review(g);return;}g.nx=w%MAP;g.ny=(w/MAP)|0;return;}
 if(g.trash>0){if(park.binNear[i])g.trash=0;else{g.trash--;if(g.trash===0&&rnd()<.45&&park.litter[i]<3){park.litter[i]++;Nav.litterDirty=true;}}}
 if(park.litter[i]>=2&&rnd()<.5){g.hap-=1.5;if(rnd()<.3)think(g,'litter');}
 if(park.appeal[i]>0){g.hap=Math.min(100,g.hap+park.appeal[i]*.15);if(park.appeal[i]>1.2&&rnd()<.03)think(g,'pretty');}
 if(g.state==='arrive'){if(g.ix===GATE.x&&g.iy===GATE.y){const D=parkDraw(),val=6+3.2*Math.sqrt(D)+(ratingVal()-3)*3;
   if(park.entryFee>val*DIFF.price[park.diff]*rrange(.85,1.5)||park.entryFee>g.money){think(g,'entry');park.stats.turnedAway++;g.hap=30;g.gone=false;g.state='leave';g.tmode='exit';g.reviewed=true;stepToward(g,Nav.exitF);return;}
   g.money-=park.entryFee;earn(park.entryFee,'entry');park.stats.totalGuests++;park.fin.today.guests++;g.state='idle';g.timer=.1;return;}
  if(!stepToward(g,Nav.gateF)){g.gone=true;}return;}
 if(g.state==='leave'){if(g.ix===PIER_END.x&&g.iy===PIER_END.y){g.gone=true;review(g);return;}if(!stepToward(g,Nav.exitF)){g.gone=true;review(g);}return;}
 if(g.state==='wander'){g.wander--;if(g.wander<=0||!nextWander(g)){g.state='idle';g.timer=rrange(.2,1);}return;}
 const f=fieldOf(g);if(!f){g.state='idle';g.timer=.3;return;}if(f[i]===0){act(g);return;}if(!stepToward(g,f)){think(g,'lost');g.state='idle';g.timer=.6;}
}
/* ---- staff ---- */
function hireStaff(role){if(park.staff.length>=60){UI.toast('Your crew is full (60 staff)','warn');return;}
 const s={id:park.nextId++,role,name:rpick(STAFF_NAMES),x:GATE.x+.5,y:GATE.y-.5,ix:GATE.x,iy:GATE.y-1,nx:GATE.x,ny:GATE.y-1,ox:rrange(-.15,.15),oy:rrange(-.15,.15),state:'idle',timer:.5,fr:0,dir:0,flip:false,prev:-1,target:0,spd:role==='entertainer'?1.1:1.7};
 park.staff.push(s);feed('👷',`Hired ${s.name} the ${STAFF[role].name.toLowerCase()}`);Snd.play('place');Quests.check();return s;}
function fireStaff(id){const i=park.staff.findIndex(s=>s.id===id);if(i<0)return;const s=park.staff[i];if(s.role==='mechanic')for(const c of park.courses.values())if(c.mech===s.id)c.mech=null;park.staff.splice(i,1);Snd.play('remove');}
function updateStaff(s,dt){
 if(s.state==='work'){s.timer-=dt;s.fr+=dt*6;if(s.timer<=0){if(s.role==='janitor'){const i=idx(s.ix,s.iy);if(park.litter[i]){park.litter[i]=0;Nav.litterDirty=true;}}
   if(s.role==='mechanic'){const c=park.courses.get(s.target);if(c){if(c.broken)feed('🔧',`${s.name} repaired ${c.name}`);c.cond=100;c.broken=false;c.mech=null;Snd.play('repair');}s.target=0;}s.state='idle';}return;}
 const tx=s.nx+.5+s.ox,ty=s.ny+.5+s.oy,dx=tx-s.x,dy=ty-s.y,d=Math.hypot(dx,dy),st=s.spd*dt;s.fr+=dt*s.spd*3.4;if(d>.01){s.flip=(dx-dy)<0;s.dir=(dx+dy)>=0?0:1;}
 if(d>st){s.x+=dx/d*st;s.y+=dy/d*st;return;}
 s.x=tx;s.y=ty;s.prev=idx(s.ix,s.iy);s.ix=s.nx;s.iy=s.ny;const i=idx(s.ix,s.iy);
 if(!park.path[i]){const w=nearestWalkable(s.ix,s.iy);if(w>=0){s.nx=w%MAP;s.ny=(w/MAP)|0;}return;}
 if(s.role==='janitor'){if(park.litter[i]){s.state='work';s.timer=1.2;Snd.play('sweep');return;}const f=Nav.litterF;if(f&&f[i]>0&&stepToward(s,f))return;}
 if(s.role==='mechanic'){let c=park.courses.get(s.target);
  if(!c||(!c.broken&&c.cond>=72)){if(c&&c.mech===s.id)c.mech=null;c=null;s.target=0;let best=null,bs=-1;for(const cc of park.courses.values()){if(cc.mech&&cc.mech!==s.id)continue;const need=cc.broken?200:72-cc.cond;if(need>0&&need>bs){const f=Nav.fields.get(cc.objId);if(f&&f[i]>=0){bs=need;best=cc;}}}if(best){best.mech=s.id;s.target=best.id;c=best;}}
  if(c){const f=Nav.fields.get(c.objId);if(f&&f[i]===0){s.state='work';s.timer=c.broken?3:2;return;}if(f&&stepToward(s,f))return;c.mech=null;s.target=0;}}
 if(!nextWander(s)){s.state='idle';}
}
/* ---- the park pet ---- */
const PET_HOME={x:58,y:61};
function petOk(x,y){if(!isLand(x,y)||!tileUnlocked(x,y))return false;const o=park.occ[idx(x,y)];if(o<0)return true;const ob=park.objects.get(o);return!!ob&&ob.w===1&&ITEMS[ob.type].hgt<40;}
function petTarget(a){const far=Math.hypot(a.x-PET_HOME.x,a.y-PET_HOME.y)>11;for(let tries=0;tries<14;tries++){let nx=a.x+rrange(-4,4),ny=a.y+rrange(-4,4);
  if(far){nx=lerp(a.x,PET_HOME.x,.35)+rrange(-1.5,1.5);ny=lerp(a.y,PET_HOME.y,.35)+rrange(-1.5,1.5);}
  const ix=Math.floor(nx),iy=Math.floor(ny);if(isLand(ix,iy)&&tileUnlocked(ix,iy)&&park.occ[idx(ix,iy)]<0){a.tx=nx;a.ty=ny;return;}}}
function updatePet(dt){if(Owner.walking()&&park.owner.petFollow)return;const a=park.pet;a.t+=dt;if(a.cd>0)a.cd-=dt;if(a.hop>0)a.hop=Math.max(0,a.hop-dt);
 if(a.sit>0){a.sit-=dt;return;}
 const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy);
 if(d<.05){if(rnd()<.35){a.sit=rrange(2,5);}petTarget(a);return;}
 const st=Math.min(d,(a.kind==='cat'?1.55:1.9)*dt);a.x+=dx/d*st;a.y+=dy/d*st;a.fr+=dt*(a.kind==='cat'?7:8);a.flip=(dx-dy)<0;
 if(!petOk(Math.floor(a.x),Math.floor(a.y))){a.x-=dx/d*st;a.y-=dy/d*st;petTarget(a);}}
function patPet(){const a=park.pet;Snd.play(a.kind==='cat'?'meow':'bark');Fx.hearts(a.x,a.y);a.hop=.5;a.sit=0;if(a.cd>0)return false;a.cd=12;a.hearts++;
 for(const g of park.guests)if(Math.abs(g.x-a.x)<4&&Math.abs(g.y-a.y)<4)g.hap=Math.min(100,g.hap+8);addXP(4);
 if(a.hearts>=5){a.hearts=0;a.lv=(a.lv||1)+1;const b=750+park.level*150;earn(b,'quest');UI.toast(`${a.name} ${a.kind==='cat'?'found':'dug up'} a golden ball!`,'gold','+'+fmt$(b));Snd.play('fanfare');Fx.sparks(a.x,a.y,'#ffd84a');}
 return true;}
/* ---- Lion Oaks strolls the plaza ---- */
function makeGuide(){return{x:GATE.x+.5,y:61.5,ix:GATE.x,iy:61,nx:GATE.x,ny:61,ox:.12,oy:-.12,prev:-1,fr:0,dir:0,flip:false,state:'idle',timer:2,spd:1.15,wave:0};}
function updateGuide(dt){let s=park.guide;if(!s)s=park.guide=makeGuide();if(s.wave>0)s.wave-=dt;
 if(s.state==='idle'){s.timer-=dt;if(s.timer<=0){s.state='walk';s.nx=s.ix;s.ny=s.iy;guideNext(s);}return;}
 const tx=s.nx+.5+s.ox,ty=s.ny+.5+s.oy,dx=tx-s.x,dy=ty-s.y,d=Math.hypot(dx,dy),st=s.spd*dt;s.fr+=dt*s.spd*3.4;if(d>.01){s.flip=(dx-dy)<0;s.dir=(dx+dy)>=0?0:1;}
 if(d>st){s.x+=dx/d*st;s.y+=dy/d*st;return;}
 s.x=tx;s.y=ty;s.prev=idx(s.ix,s.iy);s.ix=s.nx;s.iy=s.ny;
 if(!park.path[idx(s.ix,s.iy)]){const w=nearestWalkable(s.ix,s.iy);if(w>=0){s.nx=w%MAP;s.ny=(w/MAP)|0;}return;}
 if(rnd()<.06){s.state='idle';s.timer=rrange(2,5);s.dir=0;if(rnd()<.5)s.wave=1.6;return;}
 guideNext(s);}
function guideNext(s){const opts=[],home=[];for(const[dx,dy]of DIRS){const x=s.ix+dx,y=s.iy+dy;if(!inMap(x,y)||!park.path[idx(x,y)]||(x===GATE.x&&y>GATE.y))continue;const k=idx(x,y);if(k===s.prev)continue;opts.push([x,y]);if(zoneAt(x,y)==='classic')home.push([x,y]);}
 const pool=home.length?home:opts.length?opts:null;if(!pool){s.state='idle';s.timer=1;s.prev=-1;return;}const o=rpick(pool);s.nx=o[0];s.ny=o[1];}
/* ---- days ---- */
function endDay(){const p=park;for(const g of p.guests)review(g);p.guests=[];p.architect.occupancy.clear();for(const o of p.objects.values())if(o.data.occ)o.data.occ=0;
 const inc=todayIncome(),exp=todayExpense();if(inc>p.stats.bestDayIncome)p.stats.bestDayIncome=inc;
 const rec={day:p.day,inc,exp,guests:p.fin.today.guests,rating:ratingVal()};p.fin.hist.push(rec);if(p.fin.hist.length>14)p.fin.hist.shift();p.fin.last=rec;
 p.fin.today=newFinDay();for(const c of p.courses.values()){c.playsToday=0;c.revToday=0;c.playingN=0;}for(const o of p.objects.values()){o.data.sales=0;o.data.rev=0;}
 p.rating.sum*=.8;p.rating.n*=.8;p.stats.thoughts={};if(p.marketing){p.marketing.days--;if(p.marketing.days<=0){p.marketing=null;feed('📣','Your ad campaign ended');}}
 p.day++;p.minute=OPEN;p.hourMark=9;p.spawnAcc=0;const r=rnd();p.weather=r<.62?'sunny':r<.85?'cloudy':'rain';
 for(let i=0;i<MAP*MAP;i++){if(p.litter[i]&&rnd()<.5)p.litter[i]--;p.traffic[i]>>=1;}Nav.litterDirty=true;
 for(const s of p.staff){s.x=GATE.x+.5;s.y=GATE.y-.5;s.ix=GATE.x;s.iy=GATE.y-1;s.nx=s.ix;s.ny=s.iy;s.state='idle';s.target=0;}
 addXP(10);UI.daySummary(rec);Save.auto(true);Quests.check();}
function priceTip(){let best=null,gap=0;for(const c of park.courses.values()){const v=courseValue(c)*DIFF.price[park.diff];if(c.fee<v*.6&&v-c.fee>gap){gap=v-c.fee;best=c;}}
 if(best)return`Guests would happily pay more to play ${best.name}. Try raising its price a little.`;
 const D=parkDraw(),ev=(6+3.2*Math.sqrt(D)+(ratingVal()-3)*3)*DIFF.price[park.diff];if(park.entryFee<ev*.55)return'Word is spreading! You could raise the entry fee at the gate.';return null;}
function advise(){if(App.demo)return;const t=priceTip();if(t)UI.toast(t,'lion');}
const THOUGHT_TIPS={food:'Guests are hungry. A Snack shack in the back corner of a lot, next to a path, fixes that.',drink:'Lots of thirsty guests. Drink stands are cheap and fit beside any path.',toilet:'Guests are hunting for restrooms. Build a few around the island.',rest:'Tired feet everywhere. Benches along the paths let guests rest.',litter:'Litter is piling up. Hire janitors and put trash cans along busy paths.',pricey:'Some guests think a course costs too much. Check its price in the course panel.',entry:'Some visitors turned back at the gate. The entry fee might be a bit high.',closed:'Guests keep finding closed courses.',queue:'Lines are getting long. Add holes to your busiest course or build another one.',bored:'Guests want more to do. More courses means more fun.',lost:'Some guests cannot reach things. Make sure every course and shop touches a path.',night:'It gets dark in the evening. Lamp posts make the paths cozy.',broke:'Breakdowns upset guests. Mechanics keep courses running.'};
function guideTips(){const p=park,t=[];
 const broken=[...p.courses.values()].find(c=>c.broken);if(broken)t.push(`${broken.name} broke down. ${p.staff.some(s=>s.role==='mechanic')?'Your mechanics are on it.':'Hire a mechanic from Staff to fix it.'}`);
 if(!p.courses.size)t.push('Start with a mini golf course. Tap Build, pick the course, then tap a glowing lot.');
 const top=Object.entries(p.stats.thoughts).filter(([k])=>THOUGHT_TIPS[k]).sort((a,b)=>b[1]-a[1]);if(top.length&&top[0][1]>=3)t.push(THOUGHT_TIPS[top[0][0]]);
 const pt=priceTip();if(pt)t.push(pt);
 const cur=Quests.current();if(cur.kind==='quest'&&cur.q.d)t.push(`Next up: ${cur.q.t}. ${cur.q.d}`);else if(cur.kind==='expand')t.push(`You are ready to open ${THEMES[cur.zone].name}! Tap the quest card when you have ${fmt$(cur.cost)}.`);
 const low=[...p.courses.values()].find(c=>c.decor<4&&c.q<70);if(low)t.push(`Decorations near ${low.name} would raise its quality. Themed decor in the back of its lot counts the most.`);
 let free=0;for(const z of p.unlocked)for(const l of zoneLots(z))if(lotFree(l))free++;if(free)t.push(`You have ${free} empty lot${free>1?'s':''} in your open worlds. Each one fits a course.`);
 t.push(`Give ${p.pet.name} a pat now and then. Guests nearby love it.`);
 return t;}
const CAMPAIGNS=[{id:'flyers',n:'Flyers',cost:1500,mult:1.25,days:2},{id:'radio',n:'Radio ad',cost:5000,mult:1.5,days:3},{id:'tv',n:'TV spot',cost:15000,mult:2,days:3}];
function runCampaign(id){const c=CAMPAIGNS.find(x=>x.id===id);if(!c||park.marketing)return;if(!spend(c.cost,'marketing'))return;park.marketing={id,mult:c.mult,days:c.days,n:c.n};Snd.play('cash');feed('📣',`${c.n} campaign started`);UI.toast(`${c.n} running for ${c.days} days`,'good');}
