/* ============================== ICONS ============================== */
const _I=d=>`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
const ICON={
 close:_I('<path d="M6 6l12 12M18 6L6 18"/>'),
 edit:_I('<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>'),
 retry:_I('<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 4v4.5h4.5"/>'),
 undo:_I('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),
 play:_I('<path d="M7.5 5.5l11 6.5-11 6.5z" class="f"/>'),
 pause:_I('<path d="M8.5 5.5v13M15.5 5.5v13"/>'),
 fast:_I('<path d="M3.5 6.5l7.5 5.5-7.5 5.5zM12 6.5l7.5 5.5-7.5 5.5z" class="f"/>'),
 faster:_I('<path d="M2 7l5.5 5L2 17zM8.5 7l5.5 5-5.5 5zM15 7l5.5 5-5.5 5z" class="f"/>'),
 check:_I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
 dice:_I('<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.3" class="f"/><circle cx="15" cy="15" r="1.3" class="f"/><circle cx="15" cy="9" r="1.3" class="f"/><circle cx="9" cy="15" r="1.3" class="f"/>'),
 build:_I('<path d="M13 5.5l5.5 5.5"/><path d="M15.5 3L21 8.5l-2.5 2.5L13 5.5z" class="f"/><path d="M14 9.5L4.5 19a1.8 1.8 0 0 0 2.5 2.5L16.5 12"/>'),
 decor:_I('<path d="M12 2.5l5.5 8h-3.2l4.2 6.5H5.5l4.2-6.5H6.5z" class="f"/><path d="M12 17v4.5"/>'),
 path:_I('<path d="M7 21.5L10 2.5M17 21.5L14 2.5"/><path d="M12 6v2.2M12 11v2.4M12 16.5v2.8"/>'),
 flag:_I('<path d="M6 21.5V3"/><path d="M6 3.5h12l-3.2 4.2L18 12H6" class="f"/>'),
 staff:_I('<circle cx="12" cy="7.5" r="3.6"/><path d="M4.5 21c.6-4.4 3.6-7 7.5-7s6.9 2.6 7.5 7"/>'),
 park:_I('<path d="M3.5 20.5h17"/><path d="M6 20V12M10 20V6M14 20v-9M18 20V9"/>'),
 guests:_I('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.5-3.6 2.8-5.8 6-5.8s5.5 2.2 6 5.8"/><path d="M15.5 4.9a3.2 3.2 0 0 1 0 6.2M17.5 14.6c2 .8 3.2 2.6 3.5 5.4"/>'),
 sun:_I('<circle cx="12" cy="12" r="4.2" class="f"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>'),
 cloud:_I('<path d="M7 18.5h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.6 1.6A3.3 3.3 0 0 0 7 18.5z" class="f"/>'),
 rain:_I('<path d="M7 14.5h10.5a3.6 3.6 0 0 0 .4-7.2 5.5 5.5 0 0 0-10.6 1.4A3 3 0 0 0 7 14.5z" class="f"/><path d="M8.5 17.5l-1 3M12.5 17.5l-1 3M16.5 17.5l-1 3"/>'),
 moon:_I('<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" class="f"/>'),
 lock:_I('<rect x="5" y="10.5" width="14" height="10" rx="2.5" class="f"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
 trash:_I('<path d="M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l1 14h9l1-14"/>'),
 plus:_I('<path d="M12 5v14M5 12h14"/>'),
 minus:_I('<path d="M5 12h14"/>'),
 map:_I('<path d="M3.5 6.5l5.5-2.5 6 2.5 5.5-2.5v13.5L15 20l-6-2.5-5.5 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>'),
 sound:_I('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" class="f"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
 star:_I('<path d="M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z" class="f"/>'),
 coin:_I('<circle cx="12" cy="12" r="8.5" class="f"/>'),
 heart:_I('<path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" class="f"/>'),
 bulldoze:_I('<path d="M3 17.5h11v-5H7L5 9H3z" class="f"/><circle cx="6" cy="19" r="1.8"/><circle cx="11.5" cy="19" r="1.8"/><path d="M14 13.5l3.5-3 3.5 1v8.5h-5"/>'),
 eraser:_I('<path d="M8 20.5h12"/><path d="M14.5 4.5l5 5-9.5 9.5H6l-2.5-2.5z" class="f"/>'),
 brush:_I('<path d="M14 3.5l6.5 6.5-8 8-6.5-6.5z" class="f"/><path d="M6 11.5L3.5 20.5l9-2.5"/>'),
 target:_I('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" class="f"/>'),
 arrow:_I('<path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/>'),
 save:_I('<path d="M5 3.5h11l3.5 3.5v13.5h-15z"/><path d="M8 3.5V9h7V3.5M8 20.5v-6h8v6"/>'),
 megaphone:_I('<path d="M4 10v4h3l7 4.5V5.5L7 10z" class="f"/><path d="M18 9a4 4 0 0 1 0 6"/>'),
 menu:_I('<path d="M4.5 7h15M4.5 12h15M4.5 17h15"/>'),
};
const WX_ICON={sunny:'sun',cloudy:'cloud',rain:'rain'};
const MOODS=[[80,'😄','Thrilled'],[62,'🙂','Happy'],[45,'😐','Okay'],[28,'🙁','Unhappy'],[0,'😠','Angry']];
const mood=h=>MOODS.find(m=>h>=m[0]);
const STATE_TEXT={arrive:'Arriving at the park',walk:'Heading somewhere',wander:'Strolling around',idle:'Deciding what to do',queue:'Waiting in line',play:'Playing mini golf',use:'Buying something',sit:'Resting on a bench',leave:'Heading home'};
const _thumbs=new Map();
function thumb(type,theme,size=84){const key=type+':'+theme+':'+size;let u=_thumbs.get(key);if(u)return u;
 const it=ITEMS[type];const padX=44,top=it.hgt+64;const w=(it.w+it.h)*HW+padX*2,h=(it.w+it.h)*HH+top+18;const S=Math.min(3,700/Math.max(w,h));
 const cv=makeCanvas(w*S,h*S),c=cv.getContext('2d');c.scale(S,S);c.translate(it.h*HW+padX,top);
 try{if(type==='course')drawCourseArt(c,{id:1,theme,holes:[holeFromRows(TPL[0].r,'',theme)]});else ART[type](c,{w:it.w,h:it.h,v:1,t:THEMES[theme]||THEMES.classic});}catch(e){console.error(e);}
 let x0=cv.width,y0=cv.height,x1=-1,y1=-1;try{const d=c.getImageData(0,0,cv.width,cv.height).data,W=cv.width;for(let y=0;y<cv.height;y+=2)for(let x=0;x<W;x+=2)if(d[(y*W+x)*4+3]>10){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}catch(e){x0=0;y0=0;x1=cv.width-1;y1=cv.height-1;}
 if(x1<0){x0=0;y0=0;x1=cv.width-1;y1=cv.height-1;}const bw=x1-x0+2,bh=y1-y0+2,O=size*2,s=Math.min(O*.92/bw,O*.92/bh);const out=makeCanvas(O,O);out.getContext('2d').drawImage(cv,x0,y0,bw,bh,(O-bw*s)/2,(O-bh*s)/2,bw*s,bh*s);
 u=out.toDataURL();_thumbs.set(key,u);return u;}
function personThumb(key,L){const k='pp:'+key;let u=_thumbs.get(k);if(u)return u;const cv=makeCanvas(96,96),c=cv.getContext('2d');c.translate(48,86);c.scale(2.6,2.6);drawPerson(c,L,4,0);u=cv.toDataURL();_thumbs.set(k,u);return u;}
const imgUrl=n=>ASSETS[n]||'';

/* ============================== UI CORE ============================== */
const UI={sel:null,sheet:null,sheetOpen:false,lastRefresh:0,lastSheet:0,questHTML:'',toastN:0,modalCb:null,
 init(){
  document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el||el.getAttribute('aria-disabled')==='true'&&el.dataset.act!=='edTool')return;const f=Actions[el.dataset.act];if(f){e.preventDefault();Snd.unlock();try{f(el,e);}catch(err){console.error(err);UI.toast('Something went wrong. Try that again.','warn');}}});
  $('#toolbar').innerHTML=[['openBuild','build','Build'],['openDecor','decor','Decor'],['toolPath','path','Paths'],['openCourses','flag','Courses'],['openStaff','staff','Staff'],['openPark','park','Park']].map(([a,i,l])=>`<button data-act="${a}" class="tb" id="tb_${a}">${ICON[i]}<span>${l}</span></button>`).join('');
  $('#hudSpeed').innerHTML=[[0,'pause','Pause'],[1,'play','Normal speed'],[2,'fast','Fast'],[3,'faster','Fastest']].map(([v,i,l])=>`<button data-act="speed" data-v="${v}" aria-label="${l}">${ICON[i]}</button>`).join('');
  document.addEventListener('keydown',e=>{
   const modal=$('#modal');
   if(modal.hidden)return;
   if(e.key==='Escape'){
    const close=$('[data-act="modalCancel"],[data-act="wizBack"]',modal);
    if(close){e.preventDefault();close.click();}
    return;
   }
   if(e.key!=='Tab')return;
   const items=$$('button,input,select,[tabindex="0"]',modal).filter(el=>el.offsetParent&&!el.disabled&&el.getAttribute('aria-disabled')!=='true');
   const first=items[0],last=items.at(-1),active=document.activeElement;
   if(first&&(!modal.contains(active)||e.shiftKey&&active===first||!e.shiftKey&&active===last)){
    e.preventDefault();(e.shiftKey?last:first).focus();
   }
  });
  const sheet=$('#sheet');let sy=null,dy=0;const head=$('.sheet-grab',sheet);
  head.addEventListener('pointerdown',e=>{sy=e.clientY;dy=0;try{head.setPointerCapture(e.pointerId);}catch(_){}});
  head.addEventListener('pointermove',e=>{if(sy===null)return;dy=Math.max(0,e.clientY-sy);sheet.style.transform=`translateY(${dy}px)`;});
  const end=()=>{if(sy===null)return;sy=null;sheet.style.transform='';if(dy>70)UI.closeSheet();};head.addEventListener('pointerup',end);head.addEventListener('pointercancel',end);
 },
 show(on){for(const id of['hud','toolbar','quest'])$('#'+id).hidden=!on;if(!on){this.closeSheet();$('#strip').hidden=true;$('#ownerTools').hidden=true;}},
 refresh(force){if(!park)return;const t=nowMs();if(!force&&t-this.lastRefresh<200)return;this.lastRefresh=t;
  if(this.mShow===undefined||force)this.mShow=park.money;const pr=todayIncome()-todayExpense();const pe=$('#hudProfit');pe.textContent=(pr>=0?'+':'')+fmt$(pr)+' today';pe.className=pr>=0?'up':'down';
  $('#hudRating').textContent=ratingVal().toFixed(1);$('#hudGuests').textContent=park.guests.length.toLocaleString('en-US');
  $('#hudDay').textContent='Day '+park.day;$('#hudTime').textContent=park.minute>=CLOSE?'Closed':fmtClock(park.minute);
  const wx=park.minute>=1200?'moon':WX_ICON[park.weather];const we=$('#hudWx');if(we.dataset.k!==wx){we.dataset.k=wx;we.innerHTML=ICON[wx];we.setAttribute('aria-label',park.minute>=1200?'Night':park.weather);}
  $('#hudLv').textContent=park.level;
  const a=park.owner,walking=a.mode==='walk',novelty=['ball','flag','pet'].includes(park.avatar);
  const key=novelty?park.avatar+(park.avatar==='pet'?park.pet.breed+park.pet.collar:''):Owner.lookKey(a.appearance);
  const ha=$('#hudAv');
  if(ha.dataset.k!==key){ha.dataset.k=key;ha.src=novelty?iconURL(park.avatar):Owner.portrait(a.appearance);}
  $('#hudXp').style.width=Math.round(park.xp/xpNeed(park.level)*100)+'%';
  const toggle=$('#ownerMode');toggle.textContent=walking?'Manage':'Walk park';
  toggle.setAttribute('aria-pressed',String(walking));toggle.classList.toggle('on',walking);
  $('#ownerTools').hidden=!walking||App.mode!=='park';
  $$('#hudSpeed button').forEach(b=>b.classList.toggle('on',(App.paused?0:App.speedIdx)===+b.dataset.v));
  if(this.sheetOpen&&this.sheet&&SHEETS[this.sheet.kind].live&&(force||t-this.lastSheet>900))this.renderSheet(true);
 },
 tickMoney(dt){if(!park)return;const m=park.money;if(this.mShow===undefined)this.mShow=m;const d=m-this.mShow;if(Math.abs(d)<1){this.mShow=m;}else this.mShow+=d*Math.min(1,dt*7);
  const v=Math.round(this.mShow);if(v!==this._mv){const el=$('#hudMoney');el.textContent=fmt$(v);if(this._mv!==undefined&&Math.abs(v-this._mv)>0){const pill=el.closest('.money');const cls=v>this._mv?'gain':'loss';if(!pill.classList.contains(cls)){pill.classList.remove('gain','loss');void pill.offsetWidth;pill.classList.add(cls);clearTimeout(this._mt);this._mt=setTimeout(()=>pill.classList.remove('gain','loss'),450);}}this._mv=v;}},
 toast(msg,kind='info',extra=''){const box=$('#toasts');const el=document.createElement('div');el.className='toast '+kind;
  if(App.demo)return;
  el.innerHTML=`${kind==='lion'?`<img class="tl" alt="" src="${lionURL()}">`:`<span class="ti">${kind==='warn'?'!':kind==='gold'?ICON.star:kind==='good'?ICON.check:'i'}</span>`}<span class="tm">${kind==='lion'?`<em>${GUIDE.name}</em>`:''}${esc(msg)}</span>${extra?`<b class="tx">${esc(extra)}</b>`:''}`;
  box.appendChild(el);while(box.children.length>2)box.firstChild.remove();setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),350);},kind==='gold'?3200:kind==='lion'?4800:2600);},
 questCard(){if(!park)return;const cur=Quests.current();let h;
  if(cur.kind==='quest'){const q=cur.q,pct=Math.min(100,cur.v/q.goal*100),val=q.money?`${fmtK(cur.v)} / ${fmtK(q.goal)}`:`${Math.floor(cur.v)} / ${q.goal}`;
   h=`<span class="qk">${ICON.flag}<em>${esc(THEMES[park.quest.chapter].name)} quest ${park.quest.idx+1} of ${QUESTS[park.quest.chapter].main.length}</em></span><b>${esc(q.t)}</b><span class="qbar"><i style="width:${pct}%"></i></span><small>${val}</small>`;}
  else if(cur.kind==='expand'){const ok=park.money>=cur.cost;h=`<span class="qk gold">${ICON.map}<em>Ready to expand</em></span><b>Unlock ${esc(THEMES[cur.zone].name)}</b><small>${ok?'Tap to see the new world':'Save up '+fmt$(cur.cost)}</small>`;}
  else h=`<span class="qk gold">${ICON.star}<em>Every world unlocked</em></span><b>Keep building your dream park</b>`;
  if(h!==this.questHTML){this.questHTML=h;$('#quest').innerHTML=h;$('#quest').classList.toggle('expand',cur.kind==='expand');}},
 /* ---- sheets ---- */
 openSheet(kind,opts={}){this.sheet={kind,opts};this.sheetOpen=true;document.documentElement.classList.add('sheet-on');const el=$('#sheet');el.hidden=false;el.dataset.kind=kind;this.renderSheet(false);requestAnimationFrame(()=>el.classList.add('open'));Snd.play('pop');Tutor.event('open',kind);Tutor.place();},
 renderSheet(live){const s=this.sheet;if(!s)return;const def=SHEETS[s.kind];let r;try{r=def.render(s.opts);}catch(e){console.error(e);r=null;}if(!r){this.closeSheet();return;}
  const body=$('#sheetBody'),st=body.scrollTop;$('#sheetTitle').innerHTML=r.title;body.innerHTML=r.html;if(live)body.scrollTop=st;else body.scrollTop=0;this.lastSheet=nowMs();if(r.after)r.after(body);Tutor.mark();},
 closeSheet(){if(!this.sheetOpen)return;this.sheetOpen=false;this.sheet=null;document.documentElement.classList.remove('sheet-on');const el=$('#sheet');el.classList.remove('open');setTimeout(()=>{if(!this.sheetOpen)el.hidden=true;},260);Tutor.place();if(Input.tool&&Input.tool.kind==='bulldoze'){}else this.sel=null;if(Cam.follow!==park?.owner)Cam.follow=null;},
 select(sel,quiet){this.sel=sel;if(quiet){this.toolStrip();return;}
  if(sel.owner)this.openSheet('profile');else if(sel.g)this.openSheet('guest');else if(sel.s)this.openSheet('staffer');else if(sel.pet)this.openSheet('pet');else if(sel.guide)this.openSheet('guide');
  else if(sel.o){const o=sel.o;if(o.type==='course')this.openSheet('course',{id:courseOf(o)?.id});else if(o.type==='gate')this.openSheet('gate');else if(ITEMS[o.type].cat==='shops')this.openSheet('shop');else this.openSheet('item');}},
 zoneTap(zid){const cur=Quests.current();if(cur.kind==='expand'&&cur.zone===zid){this.openSheet('quests');return;}
  const nxt=UNLOCK_ORDER.find(z=>!park.unlocked.has(z));if(zid===nxt)this.toast(`Finish the ${THEMES[park.quest.chapter].name} quests to unlock ${THEMES[zid].name}`,'info');else this.toast(`Unlock ${THEMES[nxt].name} first`,'info');},
 /* ---- tool strip ---- */
 toolStrip(){const el=$('#strip'),t=Input.tool;if(!t||!park){el.hidden=true;Tutor.place();return;}el.hidden=false;let h='';
  if(t.kind==='place'){const it=ITEMS[t.type],g=Input.ghost,theme=g?(zoneAt(g.x,g.y)||'classic'):'classic',cost=itemCost(t.type,theme);
   const msg=!g?'Tap where it should go':g.ok?(t.type==='course'?`${THEMES[theme].name} course`:'Tap again or press Place'):g.why;
   h=`<img class="st-th" alt="" src="${thumb(t.type,it.theme||theme,56)}"><div class="st-mid"><b>${esc(it.name)}</b><small class="${g&&!g.ok?'bad':''}">${esc(msg)}</small></div><button class="btn ghost sm" data-act="stripCancel">Cancel</button><button class="btn green sm" data-act="stripPlace" ${g&&g.ok?'':'aria-disabled="true"'}>${fmt$(cost)}</button>`;}
  else if(t.kind==='path'){h=`<div class="seg" role="group" aria-label="Path tool"><button data-act="pathMode" data-v="paint" class="${t.erase?'':'on'}">${ICON.brush}<span>Paint ${fmt$(ITEMS.path.cost)}</span></button><button data-act="pathMode" data-v="erase" class="${t.erase?'on':''}">${ICON.eraser}<span>Erase</span></button></div><div class="st-mid"><small>Drag to ${t.erase?'erase':'paint'}</small></div><button class="btn green sm" data-act="stripCancel">Done</button>`;}
  else if(t.kind==='bulldoze'){const o=this.sel&&this.sel.o&&park.objects.has(this.sel.o.id)?this.sel.o:null;
   if(o){const val=o.nat?0:o.type==='course'?Math.round(itemCost('course',o.theme)*.5):Math.round(ITEMS[o.type].cost*.5);const nm=o.type==='course'?(courseOf(o)?.name||'Course'):ITEMS[o.type].name;
    h=`<div class="st-mid"><b>Remove ${esc(nm)}?</b><small>${val?'You get '+fmt$(val)+' back':'Free to clear'}</small></div><button class="btn ghost sm" data-act="stripCancel">Done</button><button class="btn red sm" data-act="stripRemove">Remove</button>`;}
   else h=`<span class="st-ic">${ICON.bulldoze}</span><div class="st-mid"><b>Remove things</b><small>Tap anything you want to clear away</small></div><button class="btn green sm" data-act="stripCancel">Done</button>`;}
  el.innerHTML=h;Tutor.place();},
 toolbarState(){const t=Input.tool;$('#tb_toolPath').classList.toggle('on',!!t&&t.kind==='path');$('#tb_openBuild').classList.toggle('on',!!t&&(t.kind==='bulldoze'||t.kind==='place'&&ITEMS[t.type].cat!=='decor'));$('#tb_openDecor').classList.toggle('on',!!t&&t.kind==='place'&&ITEMS[t.type].cat==='decor');},
 /* ---- modals ---- */
 modal(html,cls=''){
  const m=$('#modal');
  if(m.hidden)this.modalFocus=document.activeElement;
  m.className='modal '+cls;m.innerHTML='<div class="mcard" role="dialog" aria-modal="true" tabindex="-1">'+html+'</div>';
  const box=$('.mcard',m),title=$('h2',box);
  if(title){title.id='dialogHeading';box.setAttribute('aria-labelledby',title.id);}
  m.hidden=false;App.modalOpen=true;
  requestAnimationFrame(()=>{if(m.hidden||!box.isConnected)return;m.classList.add('open');
   const input=cls==='wizm'?null:$('input:not([type=file])',box);
   (input||box).focus({preventScroll:true});if(input)input.select();
  });
 },
 closeModal(){
  const m=$('#modal');m.classList.remove('open');m.hidden=true;m.innerHTML='';m.className='modal';
  App.modalOpen=false;this.modalCb=null;this.petEdit=null;
  if(this.modalFocus?.isConnected)this.modalFocus.focus({preventScroll:true});
  this.modalFocus=null;
 },
 ask(title,value,cb,max=28){this.modalCb=cb;this.modal(`<h2>${esc(title)}</h2><form id="askForm"><label class="vh" for="askInput">${esc(title)}</label><input id="askInput" maxlength="${max}" autocomplete="off" value="${esc(value)}"><div class="mbtns"><button type="button" class="btn ghost" data-act="modalCancel">Cancel</button><button type="submit" class="btn green">Save</button></div></form>`);
  $('#askForm').addEventListener('submit',e=>{e.preventDefault();const v=$('#askInput').value.trim();const f=this.modalCb;this.closeModal();if(v&&f)f(v);});},
 confirm(title,body,label,cb){this.modalCb=cb;this.modal(`<h2>${esc(title)}</h2><p>${esc(body)}</p><div class="mbtns"><button class="btn ghost" data-act="modalCancel">Keep it</button><button class="btn red" data-act="modalOk">${esc(label)}</button></div>`);},
 daySummary(rec){const prof=rec.inc-rec.exp,best=[...park.courses.values()].sort((a,b)=>b.revTotal-a.revTotal)[0];
  this.modal(`<div class="mhead"><img alt="" src="${lionURL()}"><div><h2>Day ${rec.day} is done</h2><p>${prof>=0?rpick(['Nice work! The park made money today.','Great day out there. We turned a profit!','The guests loved it, and so did the bank.']):'We spent more than we earned today. Tomorrow we bounce back.'}</p></div></div>
  <dl class="sumgrid"><div><dt>Guests</dt><dd>${rec.guests.toLocaleString('en-US')}</dd></div><div><dt>Rating</dt><dd>${rec.rating.toFixed(1)} ★</dd></div><div><dt>Income</dt><dd class="up">${fmt$(rec.inc)}</dd></div><div><dt>Costs</dt><dd class="down">${fmt$(rec.exp)}</dd></div><div class="wide"><dt>Profit</dt><dd class="${prof>=0?'up':'down'}">${prof>=0?'+':''}${fmt$(prof)}</dd></div></dl>
  ${best?`<p class="muted">Top course so far: ${esc(best.name)}</p>`:''}${park.weather!=='sunny'?`<p class="muted">Tomorrow looks ${park.weather==='rain'?'rainy. Expect fewer guests.':'cloudy.'}</p>`:''}
  <div class="mbtns"><button class="btn green wide" data-act="nextDay">Start day ${park.day}</button></div>`,'day');},
 scorecard(){
  const r=CourseRound.current,c=CourseRound.course;
  if(!CourseRound.ownsGolf()||r.phase!=='complete')return;
  const total=CourseRound.totals(r);
  const rows=c.holes.map((h,i)=>{
   const a=r.results[i];
   return '<tr><td>'+(i+1)+'</td><th scope="row">'+esc(h.name)+(a.picked?'<small>Picked up</small>':'')+
    '</th><td>'+h.par+'</td><td>'+a.strokes+'</td><td>'+a.penalties+'</td><td>'+(h.best??'–')+'</td></tr>';
  }).join('');
  const best=r.kind==='test'?'Test round · no records or rewards':r.personalBest?'New personal best · '+total.strokes+' strokes':
   c.record?'Personal best · '+c.record.strokes+' strokes':'Sink every hole to set a course record';
  Golf.hideBanner();
  this.modal('<h2>'+esc(c.name)+' scorecard</h2><p class="big">'+CourseRound.signed(total.strokes-c.par)+
   '</p><p>'+esc(best)+'</p>'+(r.tour?'<p class="arch-medal">★ World Tour complete</p>':'')+
   (r.event?ArchitectUI.standings(r.event):'')+'<div class="scroll"><table class="score round-score"><thead><tr><th>#</th>'+
   '<th>Hole</th><th>Par</th><th>Score</th><th>Penalty</th><th>Best</th></tr></thead><tbody>'+rows+
   '</tbody><tfoot><tr><td></td><th scope="row">Total</th><td>'+c.par+'</td><td>'+total.strokes+'</td><td>'+
   total.penalties+'</td><td></td></tr></tfoot></table></div><p>Golf rewards · '+fmt$(total.cash)+' · '+total.xp+
   ' XP</p><div class="mbtns"><button class="btn ghost" data-act="scoreAgain">Replay course</button>'+
   '<button class="btn green" data-act="scoreOk">Back to park</button></div>','round-modal');
 },
 /* ---- new park wizard ---- */
 readWiz(){const w=this.wiz||this.petEdit;if(!w)return;const v=id=>{const e=$('#'+id);return e?e.value:null;};
  if(this.wiz?.ownerChanged&&$('#ownerPreview'))w.appearance=this.readAppearance($('#wzForm'),w.avatar);
  const pn=v('wzPlayer');if(pn!==null)w.player=pn;const pt=v('wzPet');if(pt!==null){if(pt!==w.petName)w.nameTouched=true;w.petName=pt;}const pk=v('wzPark');if(pk!==null)w.parkName=pk;},
 petFields(w){const breeds=PET_BREEDS[w.kind];
  return`<div class="seg kind" role="radiogroup" aria-label="Dog or cat">${[['dog','Dog'],['cat','Cat']].map(([k,l])=>`<button type="button" role="radio" aria-checked="${w.kind===k}" class="${w.kind===k?'on':''}" data-act="pickKind" data-v="${k}">${l}</button>`).join('')}</div>
   <div class="pickgrid breeds" role="radiogroup" aria-label="Breed">${breeds.map(b=>`<button type="button" role="radio" aria-checked="${w.breed===b.id}" class="pick ${w.breed===b.id?'on':''}" data-act="pickBreed" data-id="${b.id}"><img alt="" src="${petURL({kind:w.kind,breed:b.id,collar:w.collar})}"><span>${esc(b.name)}</span></button>`).join('')}</div>
   <label for="wzPet">Name</label><div class="namerow"><input id="wzPet" maxlength="16" autocomplete="off" value="${esc(w.petName)}"><button type="button" class="btn ghost sq" data-act="dicePet" aria-label="Suggest a name">${ICON.dice}</button></div>
   <span class="lbl" id="wzColL">Collar</span><div class="swatches" role="radiogroup" aria-labelledby="wzColL">${COLLARS.map(c2=>`<button type="button" role="radio" aria-checked="${w.collar===c2}" aria-label="Collar color" class="sw ${w.collar===c2?'on':''}" style="--c:${c2}" data-act="pickCollar" data-c="${c2}"></button>`).join('')}</div>`;},
 iconGrid(sel,petObj){return`<div class="pickgrid icons" role="radiogroup" aria-label="Player icon">${AVATARS.map(id=>`<button type="button" role="radio" aria-checked="${sel===id}" class="pick round ${sel===id?'on':''}" data-act="pickIcon" data-id="${id}"><img alt="" src="${iconURL(id,petObj)}"></button>`).join('')}</div>`;},
 ownerFields(avatar,appearance){
  const a=ownerAppearance(avatar,appearance);
  const fields=Object.entries(OWNER_OPTIONS).map(([key,o])=>
   '<label>'+o.label+'<select data-owner-style="'+key+'">'+o.names.map((name,i)=>
    '<option value="'+i+'" '+(a[key]===i?'selected':'')+'>'+name+'</option>').join('')+'</select></label>').join('');
  return '<div class="owner-creator"><img id="ownerPreview" src="'+Owner.portrait(a)+
   '" alt="Park owner preview"><div class="owner-fields">'+fields+'</div></div>';
 },
 readAppearance(form,avatar){
  const values=Object.fromEntries($$('[data-owner-style]',form).map(el=>[el.dataset.ownerStyle,+el.value]));
  return ownerAppearance(avatar,values);
 },
 bindAppearance(form,avatar){
  form.addEventListener('change',e=>{
   if(!e.target.hasAttribute('data-owner-style'))return;
   if(this.wiz)this.wiz.ownerChanged=true;
   const img=$('#ownerPreview',form);
   if(img)img.src=Owner.portrait(this.readAppearance(form,avatar()));
  });
 },
 editAppearance(){
  this.modal('<h2>Customize your owner</h2><form id="ownerForm">'+this.ownerFields(park.avatar,park.owner.appearance)+
   '<div class="mbtns"><button type="button" class="btn ghost" data-act="modalCancel">Cancel</button>'+
   '<button class="btn green" type="submit">Save appearance</button></div></form>','wizm');
  const form=$('#ownerForm');
  this.bindAppearance(form,()=>park.avatar);
  form.addEventListener('submit',e=>{
   e.preventDefault();park.owner.appearance=this.readAppearance(form,park.avatar);
   this.closeModal();this.refresh(true);Save.now(false);
  });
 },
 renderWiz(){const w=this.wiz;if(!w)return;const dots=`<div class="wdots" aria-hidden="true">${[0,1,2].map(i=>`<i class="${i===w.step?'on':i<w.step?'done':''}"></i>`).join('')}</div>`;
  const petObj={kind:w.kind,breed:w.breed,collar:w.collar};let say,body;
  if(w.step===0){say=`Welcome to Minigolf World! I'm ${GUIDE.name}. Let's build the greatest mini golf island anywhere. First, who's the new boss?`;
   body=`<label for="wzPlayer">Your name</label><input id="wzPlayer" maxlength="20" autocomplete="off" value="${esc(w.player)}">${this.ownerFields(w.avatar,w.appearance)}<span class="lbl">Profile icon</span>${this.iconGrid(w.avatar,petObj)}`;}
  else if(w.step===1){say='Every great park needs a buddy. Pick a dog or a cat, then give them a name. Guests love a good pat.';body=this.petFields(w);}
  else{const diffs=[['Relaxed','$60,000 to start'],['Classic','$40,000 to start'],['Tycoon','$28,000 to start']];
   say=`Last step! Name your park and pick how tough the money should be. ${esc(w.petName)} and I will meet you at the gate.`;
   body=`<div class="wsum"><img alt="" src="${Owner.portrait(ownerAppearance(w.avatar,w.appearance))}"><img alt="" src="${petURL(petObj)}"><span><b>${esc(w.player)}</b><small>with ${esc(w.petName)} the ${esc(petBreed(petObj).name.toLowerCase())}</small></span></div>
    <label for="wzPark">Park name</label><input id="wzPark" maxlength="28" autocomplete="off" value="${esc(w.parkName)}">
    <span class="lbl" id="npDiffL">Difficulty</span><div class="seg wide" role="radiogroup" aria-labelledby="npDiffL">${diffs.map(([n,d],i)=>`<button type="button" role="radio" aria-checked="${i===w.diff}" class="${i===w.diff?'on':''}" data-act="pickDiff" data-v="${i}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>`;}
  const html=`<div class="wiz">${dots}<div class="wsay"><img alt="" src="${lionURL()}"><p>${say}</p></div><form id="wzForm" class="wbody">${body}</form>
   <div class="mbtns"><button type="button" class="btn ghost" data-act="wizBack">${w.step?'Back':'Cancel'}</button><button type="button" class="btn green" data-act="wizNext">${w.step<2?'Next':'Open the park'}</button></div></div>`;
  const m=$('#modal');if(m.hidden||!m.classList.contains('wizm'))this.modal(html,'wizm');else{$('.mcard',m).innerHTML=html;$('.mcard',m).scrollTop=0;}
  const f=$('#wzForm');if(f){this.bindAppearance(f,()=>w.avatar);f.addEventListener('submit',e=>{e.preventDefault();Actions.wizNext();});}},
 iconPicker(){this.modal(`<h2>Pick your icon</h2>${this.iconGrid(park.avatar,park.pet)}<div class="mbtns"><button class="btn ghost" data-act="modalCancel">Close</button></div>`,'wizm');},
 petPicker(keep){if(!keep)this.petEdit={kind:park.pet.kind,breed:park.pet.breed,petName:park.pet.name,collar:park.pet.collar,nameTouched:true};const w=this.petEdit;
  const html=`<h2>Your pet</h2><form id="wzForm" class="wbody">${this.petFields(w)}</form><div class="mbtns"><button type="button" class="btn ghost" data-act="modalCancel">Cancel</button><button type="button" class="btn green" data-act="savePet">Save</button></div>`;
  const m=$('#modal');if(keep&&!m.hidden){$('.mcard',m).innerHTML=html;}else this.modal(html,'wizm');const f=$('#wzForm');if(f)f.addEventListener('submit',e=>{e.preventDefault();Actions.savePet();});},
 celebrate(zid){const th=THEMES[zid],feat=Object.keys(FEATURE_UNLOCK).find(k=>FEATURE_UNLOCK[k]===zid),FN={boost:'Boosters',well:'Gravity wells',move:'Moving blocks',ice:'Ice',port:'Portals'};
  const el=$('#celebrate');el.innerHTML=`<div class="rays"></div><div class="cel-card"><img class="cel-logo" alt="${esc(th.name)}" src="${imgUrl('logo_'+zid)}"><h2>New world unlocked</h2><p>${esc(th.name)} is open for building.</p><ul>${feat?`<li>${ICON.flag}New in the hole editor: ${FN[feat]}</li>`:''}<li>${ICON.decor}${DECOR_BY_THEME[zid].length} new decorations</li><li>${ICON.coin}Courses here earn ${th.mult}× more</li></ul><button class="btn green wide" data-act="celebrateOk">Explore ${esc(th.name)}</button></div>`;
  el.hidden=false;App.modalOpen=true;requestAnimationFrame(()=>el.classList.add('open'));const zc=zoneCenter(zid);Fx.confetti(zc.x,zc.y,80);},
 victory(){const el=$('#celebrate');el.innerHTML=`<div class="rays"></div><div class="cel-card"><img class="cel-logo" alt="Minigolf World" src="${titleLogoURL()}"><h2>You built the whole island!</h2><p>All eight worlds are open. Keep designing holes, decorating, and growing your park.</p><button class="btn green wide" data-act="celebrateOk">Keep playing</button></div>`;el.hidden=false;App.modalOpen=true;requestAnimationFrame(()=>el.classList.add('open'));Snd.play('unlock');},
};

/* ============================== ACTIONS ============================== */
const stepFee=(v,d,min,max)=>clamp(v+d,min,max);
const Actions={
 closeSheet(){UI.closeSheet();Snd.play('close');},
 openBuild(){if(Input.tool&&Input.tool.kind!=='path')Input.setTool(null);UI.openSheet('build');},
 openDecor(){if(Input.tool&&Input.tool.kind!=='path')Input.setTool(null);UI.openSheet('decor',{theme:UI.decorTheme||null});},
 toolPath(){if(Input.tool&&Input.tool.kind==='path'){Input.setTool(null);return;}UI.closeSheet();Input.setTool({kind:'path',erase:false});Snd.play('click');Tutor.event('tool','path');if(!UI.pathHint){UI.pathHint=true;UI.toast('Drag one finger to paint paths. Use two fingers to move the map.','info');}},
 openCourses(){UI.openSheet('courses');},
 openStaff(){UI.openSheet('staff');},
 openPark(el){UI.openSheet('park',{tab:el&&el.dataset.tab||UI.parkTab||'money'});},
 openProfile(){UI.openSheet('profile');},
 toggleOwner(){Owner.toggle();},
 focusOwner(){UI.closeSheet();Owner.focus();},
 ownerOverview(){UI.closeSheet();Owner.overview();},
 editOwner(){UI.editAppearance();},
 petFollow(){
  park.owner.petFollow=!park.owner.petFollow;Owner.petTrail=[];
  UI.renderSheet(true);Save.now(false);
 },
 ownerTaste(){
  const o=UI.sel?.o;
  const item={snack:'a warm snack',drinks:'a cold drink',icecream:'a scoop of ice cream'}[o?.type];
  if(!item||!Owner.walking()||!Owner.nearObject(o))return;
  park.owner.state='interact';Snd.play('chime');UI.toast('You sampled '+item+'.','good');
 },
 ownerMarker(){park.settings.ownerMarker=park.settings.ownerMarker===false;UI.renderSheet(true);Save.now(false);},

 openQuests(){UI.openSheet('quests');},
 speed(el){const v=+el.dataset.v;if(v===0){App.paused=true;}else{App.paused=false;App.speedIdx=v;App.speed=[0,1,2,4][v];}UI.refresh(true);Snd.play('click');},
 pickItem(el){const type=el.dataset.type;UI.closeSheet();Tutor.event('tool',type);Input.setTool({kind:'place',type});Snd.play('click');},
 decorTab(el){if(el.getAttribute('aria-disabled')==='true')return;UI.decorTheme=el.dataset.theme;UI.sheet.opts.theme=el.dataset.theme;UI.renderSheet(false);Snd.play('click');},
 toolBulldoze(){UI.closeSheet();Input.setTool({kind:'bulldoze'});Snd.play('click');},
 stripPlace(el){if(el.getAttribute('aria-disabled')==='true'){const g=Input.ghost;UI.toast(g&&g.why?g.why:'Tap a spot on the map first','warn');Snd.play('error');return;}Input.commit();},
 stripCancel(){Input.setTool(null);Snd.play('close');},
 stripRemove(){const o=UI.sel&&UI.sel.o;if(!o)return;doRemove(o);UI.sel=null;UI.toolStrip();},
 pathMode(el){Input.tool.erase=el.dataset.v==='erase';UI.toolStrip();Snd.play('click');},
 parkTab(el){UI.parkTab=el.dataset.tab;UI.sheet.opts.tab=el.dataset.tab;UI.renderSheet(false);Snd.play('click');},
 // course
 courseOpen(el){const c=park.courses.get(+el.dataset.id);if(!c)return;if(c.architect){UI.openSheet('architect',{id:c.id});return;}const o=objOfCourse(c);if(Owner.walking()){UI.closeSheet();Owner.approach({o});return;}UI.sel={o};Cam.flyTo(o.x+2,o.y+2,Math.max(Cam.z,.8));UI.openSheet('course',{id:c.id});},
 courseRound(el){
  const c=park.courses.get(+el.dataset.id);
  if(c?.architect){Architect.begin(c);return;}
  if(Owner.walking()&&c){UI.closeSheet();Owner.approach({o:objOfCourse(c)},true);}
  else CourseRound.start(c);
 },

 holePlay(el){
  const c=park.courses.get(+el.dataset.id),i=+el.dataset.i;
  if(c?.holes[i]&&!Golf.on)Golf.open({course:c,idx:i,mode:'practice'});
 },
 holeEdit(el){
  const c=park.courses.get(+el.dataset.id),i=+el.dataset.i;
  if(c?.holes[i]&&!c.architect&&!Golf.on&&CourseRound.checkEdit(c)&&!Architect.lockedHole(c.holes[i]))Golf.open({course:c,idx:i,mode:'edit'});
 },
 holeAdd(el){const c=park.courses.get(+el.dataset.id);if(!c||c.architect||c.holes.length>=9||!CourseRound.checkEdit(c)||c.playingN)return;const cost=holeCost(c);if(!spend(cost,'build'))return;
  const h=genHole(c.theme,(Date.now()^c.id*7919)>>>0,clamp(1+Math.ceil(c.holes.length/2),2,4));c.holes.push(h);Architect.register(h,c.id);courseLayoutChanged(c);Snd.play('place');UI.toast('Added hole '+c.holes.length+': '+h.name,'good');addXP(10);Quests.check();UI.renderSheet(true);},
 holeDel(el){
  const c=park.courses.get(+el.dataset.id),i=+el.dataset.i;
  if(!c?.holes[i]||c.architect||c.holes.length<=1||!CourseRound.checkEdit(c)||Architect.lockedHole(c.holes[i]))return;
  const hole=c.holes[i];
  UI.confirm('Remove hole '+(i+1)+'?',hole.name+' will stay in your hole library.','Remove hole',()=>{
   if(!CourseRound.checkEdit(c)||Architect.lockedHole(hole))return;
   c.holes.splice(i,1);Architect.detach(hole,c);courseLayoutChanged(c);Snd.play('remove');Save.now(false);UI.renderSheet(true);
  });
 },
 courseFee(el){const c=park.courses.get(+el.dataset.id);if(!c)return;c.fee=stepFee(c.fee,+el.dataset.d,0,60);Snd.play('click');UI.renderSheet(true);},
 courseToggle(el){const c=park.courses.get(+el.dataset.id);if(!c)return;c.open=!c.open;if(!c.open)for(const g of park.guests)if(g.state==='queue'&&g.course===c.id){g.state='idle';g.timer=.2;g.course=null;}Snd.play('click');UI.renderSheet(true);},
 courseRename(el){const c=park.courses.get(+el.dataset.id);if(!c||!CourseRound.checkEdit(c))return;UI.ask('Name this course',c.name,v=>{c.name=v;UI.renderSheet(true);});},
 courseRepair(el){const c=park.courses.get(+el.dataset.id);if(!c)return;const cost=c.broken?600:250;if(!spend(cost,'upkeep'))return;c.cond=100;c.broken=false;Snd.play('repair');UI.toast(`${c.name} is good as new`,'good');UI.renderSheet(true);},
 objRemove(){const o=UI.sel&&UI.sel.o;if(!o||(o.type==='course'&&!CourseRound.checkEdit(courseOf(o))))return;const nm=o.type==='course'?courseOf(o)?.name:ITEMS[o.type].name;
  if(o.type==='course'||ITEMS[o.type].cat==='shops')UI.confirm(`Remove ${nm}?`,`You get ${fmt$(o.type==='course'?Math.round(itemCost('course',o.theme)*.5):Math.round(ITEMS[o.type].cost*.5))} back.`,'Remove',()=>{doRemove(o);UI.closeSheet();});else{doRemove(o);UI.closeSheet();}},
 shopPrice(el){const o=UI.sel&&UI.sel.o;if(!o)return;o.data.price=stepFee(o.data.price||0,+el.dataset.d,0,40);Snd.play('click');UI.renderSheet(true);},
 entryFee(el){park.entryFee=stepFee(park.entryFee,+el.dataset.d,0,80);Snd.play('click');UI.renderSheet(true);UI.refresh(true);},
 follow(){const s=UI.sel;if(!s)return;UI.closeSheet();Cam.follow=s.g||s.s||(s.pet?park.pet:s.guide?park.guide:null);Cam.fly=null;UI.sel=s;UI.toast('Following. Drag the map to stop.','info');},
 hire(el){const s=hireStaff(el.dataset.role);if(s)UI.renderSheet(true);},
 fire(el){const id=+el.dataset.id;const s=park.staff.find(x=>x.id===id);if(!s)return;fireStaff(id);UI.toast(`${s.name} left the crew`,'info');if(UI.sheet&&UI.sheet.kind==='staffer')UI.closeSheet();else UI.renderSheet(true);},
 campaign(el){runCampaign(el.dataset.id);UI.renderSheet(true);},
 flyZone(el){const z=el.dataset.zone,c=zoneCenter(z);UI.closeSheet();Cam.flyTo(c.x,c.y,.6);Snd.play('whoosh');},
 expand(){Quests.expand();UI.closeSheet();},
 findPet(){const a=park.pet;UI.closeSheet();UI.sel={pet:true};Cam.flyTo(a.x,a.y,1.3);},
 findGuide(){const g=park.guide;if(!g)return;UI.closeSheet();Cam.flyTo(g.x,g.y,1.25);},
 patPet(){patPet();UI.renderSheet(true);},
 renamePet(){UI.ask(`Rename ${park.pet.name}`,park.pet.name,v=>{park.pet.name=v.slice(0,16);Spr.clear('pet:');UI.renderSheet(true);UI.refresh(true);},16);},
 changePet(){UI.petPicker();},
 changeIcon(){UI.iconPicker();},
 pickIcon(el){const id=el.dataset.id;if(UI.wiz){UI.readWiz();UI.wiz.avatar=id;UI.renderWiz();}else{park.avatar=id;UI.closeModal();UI.refresh(true);if(UI.sheetOpen)UI.renderSheet(true);}Snd.play('click');},
 pickKind(el){const k=el.dataset.v,st=UI.wiz||UI.petEdit;if(!st||st.kind===k)return;UI.readWiz();st.kind=k;st.breed=PET_BREEDS[k][0].id;if(!st.nameTouched)st.petName=k==='cat'?'Whiskers':'Buddy';Snd.play('click');UI.wiz?UI.renderWiz():UI.petPicker(true);},
 pickBreed(el){const st=UI.wiz||UI.petEdit;if(!st)return;UI.readWiz();st.breed=el.dataset.id;Snd.play(st.kind==='cat'?'meow':'bark');UI.wiz?UI.renderWiz():UI.petPicker(true);},
 pickCollar(el){const st=UI.wiz||UI.petEdit;if(!st)return;UI.readWiz();st.collar=el.dataset.c;Snd.play('click');UI.wiz?UI.renderWiz():UI.petPicker(true);},
 dicePet(){const st=UI.wiz||UI.petEdit;if(!st)return;UI.readWiz();const pool=PET_NAMES[st.kind].filter(n=>n!==st.petName);st.petName=rpick(pool);st.nameTouched=true;Snd.play('pop');UI.wiz?UI.renderWiz():UI.petPicker(true);},
 savePet(){const st=UI.petEdit;if(!st)return;UI.readWiz();const p=park.pet;p.kind=st.kind;p.breed=st.breed;p.collar=st.collar;p.name=(st.petName||'').trim().slice(0,16)||(st.kind==='cat'?'Whiskers':'Buddy');UI.petEdit=null;UI.closeModal();Spr.clear('pet:');UI.refresh(true);if(UI.sheetOpen)UI.renderSheet(true);Snd.play('fanfare');UI.toast(`Say hi to ${p.name}!`,'good');},
 wizNext(){UI.readWiz();const w=UI.wiz;if(!w)return;if(w.step===0&&!w.player.trim()){UI.toast('Type your name first','warn');return;}if(w.step===1&&!w.petName.trim()){UI.toast('Give your pet a name','warn');return;}
  if(w.step<2){w.step++;UI.renderWiz();Snd.play('pop');return;}
  const o={name:w.parkName.trim()||'Minigolf World',player:w.player.trim().slice(0,20)||'Player',avatar:w.avatar,owner:{appearance:ownerAppearance(w.avatar,w.appearance)},diff:w.diff,pet:{kind:w.kind,breed:w.breed,name:w.petName.trim().slice(0,16),collar:w.collar}};UI.wiz=null;UI.closeModal();App.startNew(o);},
 wizBack(){UI.readWiz();const w=UI.wiz;if(!w)return;if(w.step===0){UI.wiz=null;UI.closeModal();Snd.play('close');return;}w.step--;UI.renderWiz();Snd.play('click');},
 practice(){const th=park?rpick([...park.unlocked]):rpick(['classic','pirate']);UI.closeSheet();Golf.open({mode:'practice',hole:genHole(th,Date.now()>>>0,rint(2,4))});},
 toggleSound(){park.settings.sound=!park.settings.sound;Snd.setOn(park.settings.sound);UI.renderSheet(true);},
 toggleMusic(){park.settings.music=!park.settings.music;Snd.setMusic(park.settings.music);UI.renderSheet(true);},
 toggleGuideP(){park.settings.guide=!park.settings.guide;UI.renderSheet(true);},
 renamePark(){UI.ask('Name your park',park.name,v=>{park.name=v;UI.renderSheet(true);});},
 renamePlayer(){UI.ask('Your name',park.player,v=>{park.player=v;UI.renderSheet(true);});},
 saveTools(){
  const raw=Save.invalidLocal||lsGet(SAVE_RECOVERY_KEY),previous=lsGet(SAVE_BACKUP_KEY);
  const available=App.hasPark()||Save.best();
  UI.modal('<h2>Save and recovery</h2>'+
   (Save.invalidLocal!==null?'<p>The saved park could not be read. Download the original file or restore a backup.</p>':'')+
   (available?'<button class="btn blue wide" data-act="exportSave">Download current park</button>':'')+
   (raw?'<button class="btn ghost wide" data-act="exportRejected">Download original unreadable save</button>':'')+
   (previous?'<button class="btn ghost wide" data-act="exportPrevious">Download previous park</button>':'')+
   '<label for="saveFile">Restore from a Minigolf World save file</label><input id="saveFile" type="file" accept=".json,application/json">'+
   '<p>A successful restore replaces the active park and backs up its previous save.</p><p id="saveError" role="status"></p>'+
   '<div class="mbtns"><button class="btn ghost" data-act="modalCancel">Close</button>'+
   '<button class="btn green" data-act="importSave">Restore park</button></div>','save-tools');
 },
 exportSave(){
  const data=App.hasPark()?Save.serialize():Save.best();
  if(data)Save.download(JSON.stringify(data),'minigolf-world-save.json');
 },
 exportRejected(){Save.download(Save.invalidLocal||lsGet(SAVE_RECOVERY_KEY),'minigolf-world-unreadable.json');},
 exportPrevious(){Save.download(lsGet(SAVE_BACKUP_KEY),'minigolf-world-previous.json');},
 async importSave(el){
  const file=$('#saveFile').files[0],message=$('#saveError');
  if(!file){message.textContent='Select a save file first.';return;}
  if(file.size>MAX_SAVE_BYTES){message.textContent='This save file is too large.';return;}
  el.disabled=true;
  try{
   const raw=await file.text();
   if(!el.isConnected)return;
   Save.recover(raw);UI.closeModal();UI.closeSheet();App.enterPark(false);
   UI.toast('Your park was restored.','good');
  }catch(error){
   message.textContent=error.message==='This browser could not store the restored save'?error.message:'This file is not a readable Minigolf World save.';
   el.disabled=false;
  }
 },
 saveNow(){Save.now(true);},
 resetTips(){park.tutorial={step:0,done:false};Tutor.start();UI.closeSheet();},
 newGameAsk(){UI.confirm('Start a new park?','Your current park will be replaced. This cannot be undone.','Start over',()=>{UI.closeSheet();App.toTitle();setTimeout(()=>Actions.newPark(),50);});},
 // golf
 golfExit(){if(CourseRound.ownsGolf())CourseRound.choose();else Golf.close();},editBack(){Editor.back();},
 retryHole(){
  if(Golf.mode!=='practice'&&Golf.mode!=='test')return;
  Golf.loadHole(Golf.mode==='test'?cloneHole(Editor.h):Golf.hole);Golf.hud();Snd.play('click');
 },
 practiceNew(){
  if(Golf.mode!=='practice')return;
  const choices=App.hasPark()?[...park.unlocked]:['classic','pirate','volcano','space'];
  Golf.loadHole(genHole(rpick(choices),Date.now()>>>0,rint(2,4)));Golf.hud();Snd.play('whoosh');
 },
 roundMenu(){CourseRound.choose();},
 roundResume(){
  const c=CourseRound.course;
  if(Owner.walking()&&c&&objOfCourse(c)&&CourseRound.current.kind!=='test'){UI.closeModal();UI.closeSheet();Owner.approach({o:objOfCourse(c)},c.architect?{id:c.id,resume:true}:true);}
  else CourseRound.resume();
 },

 roundManage(){CourseRound.choose(true);},
 roundPauseNow(){CourseRound.pause();},
 roundAskAbandon(){
  UI.confirm('Abandon this round?','The unfinished scorecard will be cleared. Rewards already earned are kept.','Abandon round',()=>CourseRound.abandon());
 },
 nextHole(){CourseRound.next();},
 scorecard(){UI.scorecard();},
 scoreOk(){CourseRound.leaveScorecard();},
 scoreAgain(){CourseRound.replay();},
 toggleGolfView(){
  if(!park||Editor.on)return;
  park.settings.golfOverhead=!park.settings.golfOverhead;Golf.hud();Golf.resize();
  if(App.hasPark())Save.now(false);
 },
 toggleMotion(){
  park.settings.motion=park.settings.motion===false;
  document.documentElement.classList.toggle('reduced-motion',park.settings.motion===false);
  UI.renderSheet(true);Save.now(false);
 },
 toggleGuide(){if(park)park.settings.guide=!park.settings.guide;Golf.hud();Snd.play('click');},
 edTool(el){Editor.pick(el.dataset.id);},edUndo(){Editor.doUndo();},edRandom(){Editor.random();},edTest(){Editor.test();},edSave(){Editor.save();},edCancel(){Editor.cancel();},edRename(){Editor.rename();},
 // modals
 modalCancel(){UI.wiz=null;UI.closeModal();Snd.play('close');},
 modalOk(){const f=UI.modalCb;UI.closeModal();if(f)f();},
 nextDay(){UI.closeModal();Snd.play('chime');},
 celebrateOk(){const el=$('#celebrate');el.classList.remove('open');setTimeout(()=>{el.hidden=true;el.innerHTML='';},300);App.modalOpen=false;const f=UI.afterCelebrate;UI.afterCelebrate=null;if(f)setTimeout(f,700);},
 // title
 continueGame(){App.continueGame();},
 newPark(){UI.wiz={step:0,player:'Hunter',avatar:'av_7',kind:'dog',breed:'golden',petName:'Buddy',collar:COLLARS[0],parkName:'Minigolf World',diff:1};UI.renderWiz();},
 pickDiff(el){if(UI.wiz){UI.readWiz();UI.wiz.diff=+el.dataset.v;}$$('[data-act="pickDiff"]').forEach(b=>{const on=b===el;b.classList.toggle('on',on);b.setAttribute('aria-checked',on);});Snd.play('click');},
 titlePractice(){Golf.open({mode:'practice',hole:genHole(rpick(['classic','pirate','volcano','space']),Date.now()>>>0,rint(2,3))});},
 tutorNext(){Tutor.next();},tutorSkip(){Tutor.skip();},
};
function doRemove(o){if(o.type==='course'&&!CourseRound.checkEdit(courseOf(o)))return;const nm=o.type==='course'?courseOf(o)?.name:ITEMS[o.type].name;const val=removeObject(o,true);if(val===false){UI.toast('Finish any rounds using this entrance first.','warn');return;}Snd.play('remove');Fx.sparks(o.x+o.w/2,o.y+o.h/2,'#c9a26a');if(val)Fx.float(o.x+o.w/2,o.y+o.h/2,'+'+fmt$(val),'#7dff9a');if(!o.nat)feed('🧹',`Removed ${nm}`);Quests.check();UI.refresh(true);}
