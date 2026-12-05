/* ============================== SHEET CONTENT ============================== */
const SHORT=Object.fromEntries(ZONE_IDS.map(z=>[z,THEMES[z].short]));
function camZone(){const[u,v]=Cam.tileAt(Cam.W/2,Cam.H/2);const z=zoneAt(Math.floor(u),Math.floor(v));return z&&park.unlocked.has(z)?z:null;}
const starsHTML=(n,max=5)=>`<span class="stars" aria-label="${n} of ${max} stars">${'★'.repeat(n)}<em>${'★'.repeat(max-n)}</em></span>`;
const barHTML=(pct,cls='')=>`<span class="bar ${cls}"><i style="width:${clamp(pct,0,100)}%"></i></span>`;
const stepperHTML=(label,val,act,id,min,max,hint='')=>`<div class="stepper"><span class="sl">${label}${hint?`<small>${hint}</small>`:''}</span><button class="sbtn" data-act="${act}" data-d="-1" ${id!=null?`data-id="${id}"`:''} aria-label="Lower" ${val<=min?'aria-disabled="true"':''}>${ICON.minus}</button><b class="sv">${fmt$(val)}</b><button class="sbtn" data-act="${act}" data-d="1" ${id!=null?`data-id="${id}"`:''} aria-label="Raise" ${val>=max?'aria-disabled="true"':''}>${ICON.plus}</button></div>`;
const statHTML=(items,cols)=>`<dl class="stats c${cols||(items.length===4?4:items.length===2?2:3)}">${items.map(([k,v,c])=>`<div><dt>${k}</dt><dd class="${c||''}">${v}</dd></div>`).join('')}</dl>`;
function itemCard(type,theme,compact,wide){const it=ITEMS[type];const price=type==='course'?'From '+fmt$(itemCost('course','classic')):fmt$(it.cost);const big=it.w>1;
 if(wide)return`<button class="card wide" data-act="pickItem" data-type="${type}"><img alt="" src="${thumb(type,it.theme||theme)}"><span class="cw"><b>${esc(it.name)}</b><small>${price}</small>${it.desc?`<i>${esc(it.desc)}</i>`:''}</span></button>`;
 return`<button class="card ${compact?'compact':''}" data-act="pickItem" data-type="${type}"><img alt="" src="${thumb(type,it.theme||theme)}"><b>${esc(it.name)}</b><small>${price}${big&&compact?` <em>${it.w}×${it.h}</em>`:''}</small>${!compact&&it.desc?`<i>${esc(it.desc)}</i>`:''}</button>`;}
function portraitFor(g){const L=LOOKS[g.look];return imgUrl('char_'+(L.kid?6:[0,1,4,5][g.portrait%4]));}
function staffPortrait(s){return s.role==='entertainer'?personThumb('entertainer',STAFF_LOOKS.entertainer):imgUrl(s.role==='janitor'?'char_2':'char_3');}
function staffActivity(s){if(s.state==='work')return s.role==='janitor'?'Sweeping up litter':s.role==='mechanic'?'Servicing '+(park.courses.get(s.target)?.name||'a course'):'Entertaining';if(s.role==='mechanic'&&s.target){const c=park.courses.get(s.target);if(c)return'Heading to '+c.name;}return s.role==='entertainer'?'Cheering up guests':'Walking the paths';}
const SHEETS={
 build:{render(){const th=camZone()||'pirate';
  const sec=(t,types)=>`<h3>${t}</h3><div class="grid">${types.map((x,i)=>itemCard(x,th,false,types.length%2===1&&i===types.length-1)).join('')}</div>`;
  return{title:'Build',html:`<p class="hint">Each world has nine lots. Courses fit the front of a lot; shops and decorations fit the back corner beside a path.</p><button class="rowbtn" data-act="toolBulldoze"><span class="ri">${ICON.bulldoze}</span><span><b>Remove things</b><small>Clear trees, shops, decorations and courses</small></span></button>`+sec('Mini golf',['course'])+sec('Food and shops',['snack','drinks','icecream','restroom','gift'])+sec('Park basics',['bench','bin','lamp'])};}},
 decor:{render(o){let th=o.theme&&park.unlocked.has(o.theme)?o.theme:camZone()||[...park.unlocked].pop();o.theme=th;
  const tabs=`<div class="tabs scrollx" role="tablist">${ZONE_IDS.map(z=>{const ok=park.unlocked.has(z);return`<button role="tab" aria-selected="${z===th}" class="${z===th?'on':''}" data-act="decorTab" data-theme="${z}" ${ok?'':'aria-disabled="true"'}>${ok?'':ICON.lock}${SHORT[z]}</button>`;}).join('')}</div>`;
  return{title:'Decorations',html:tabs+`<p class="hint">Decorations near a course raise its quality. Matching the course's world counts the most.</p><div class="grid g3">${DECOR_BY_THEME[th].map(t=>itemCard(t,th,true)).join('')}</div>`,
   after(b){const on=$('.tabs .on',b);if(on)on.scrollIntoView({block:'nearest',inline:'center'});}};}},
 courses:{live:true,render(){const list=[...park.courses.values()];
  const cards=list.map(c=>{if(c.architect)return ArchitectUI.courseCard(c);const st=c.broken?['repair','Under repair']:!c.open?['closed','Closed']:['open','Open'];
   return`<button class="ccard" data-act="courseOpen" data-id="${c.id}"><img class="cl" alt="" src="${imgUrl('logo_'+(c.theme==='classic'?'classic':c.theme))}"><span class="cm"><b>${esc(c.name)}</b>${starsHTML(courseStars(c))}<small>${c.holes.length} holes, ${c.playsToday} plays today, ${fmt$(c.revToday)}</small>${barHTML(c.cond,c.cond<45?'bad':c.cond<70?'warn':'')}</span><span class="chip ${st[0]}">${st[1]}</span></button>`;}).join('');
  const active=CourseRound.course;
  const paused=active?'<div class="round-summary"><span><b>'+esc(active.name)+
   '</b><small>Round paused · Hole '+(CourseRound.current.index+1)+' of '+active.holes.length+'</small></span>'+
   '<button class="btn ghost xs" data-act="roundManage">Options</button>'+
   '<button class="btn green xs" data-act="roundResume">Resume</button></div>':'';
  return{title:'Courses',html:paused+`<button class="arch-entry" data-act="openArchitect"><span class="arch-entry-icon">${ICON.flag}</span><span><b>Course Architect</b><small>Hole library and custom courses</small></span><span aria-hidden="true">›</span></button>
   <div class="btnrow"><button class="btn green" data-act="pickItem" data-type="course">${ICON.plus}<span>New course</span></button><button class="btn purple" data-act="practice">${ICON.flag}<span>Practice</span></button></div>`+
   (list.length?`<div class="list">${cards}</div>`:`<div class="empty"><img alt="" src="${thumb('course','classic',96)}"><p>No courses yet. Build one on a glowing lot and guests will start arriving by ferry.</p></div>`)};}},
 course:{live:true,render(o){const c=park.courses.get(o.id);if(!c)return null;const obj=objOfCourse(c);if(obj&&(!UI.sel||UI.sel.o!==obj))UI.sel={o:obj};const th=THEMES[c.theme];
  const st=c.broken?['repair','Under repair']:!c.open?['closed','Closed']:['open','Open'];const val=courseValue(c);const locked=CourseRound.locked(c),lock=locked?'aria-disabled="true"':'';
  const hosted=Architect.hosted(c);
  const holes=c.holes.map((h,i)=>`<li class="hole"><img alt="" src="${holeThumb(h,64)}"><span class="hm"><b>${i+1}. ${esc(h.name)}</b><small>Par ${h.par}${h.best?`, your best ${h.best}`:''}${h.ach&&h.ach.hio?' ⛳':''}</small></span><button class="btn ghost xs practice-hole" data-act="holePlay" data-id="${c.id}" data-i="${i}" aria-label="Practice hole ${i+1}">Practice</button><button class="btn blue xs" data-act="holeEdit" data-id="${c.id}" data-i="${i}" aria-label="Edit hole ${i+1}" ${lock}>${ICON.edit}</button>${c.holes.length>1?`<button class="btn ghost xs" data-act="holeDel" data-id="${c.id}" data-i="${i}" aria-label="Remove hole ${i+1}" ${lock}>${ICON.trash}</button>`:''}</li>`).join('');
  return{title:`<span class="ttl">${esc(c.name)}</span><button class="ibtn sm" data-act="courseRename" data-id="${c.id}" aria-label="Rename course" ${lock}>${ICON.edit}</button>`,
   html:`<div class="chips"><span class="chip zc" style="--c:${th.accent}">${esc(th.name)}</span><span class="chip ${st[0]}">${st[1]}</span>${starsHTML(courseStars(c))}</div>
   <div class="round-summary"><span><b>${c.holes.length} ${c.holes.length===1?'hole':'holes'} · Par ${c.par}</b><small>${c.record?'Your best: '+c.record.strokes+' strokes':'Play the holes in order'}</small></span>
   <button class="btn green" data-act="courseRound" data-id="${c.id}">${ICON.flag}<span>${locked?'Resume round':'Play course'}</span></button></div>
   ${locked?'<p class="hint">Finish or abandon your round to change this course.</p>':''}
   ${statHTML([['Plays today',c.playsToday],['Earned today',fmt$(c.revToday),'up'],['All time',fmt$(c.revTotal)],['Quality',c.q+'/100']])}
   <div class="cond"><span>Condition ${Math.round(c.cond)}%</span>${barHTML(c.cond,c.cond<45?'bad':c.cond<70?'warn':'')}${c.broken||c.cond<90?`<button class="btn orange xs" data-act="courseRepair" data-id="${c.id}">Service ${fmt$(c.broken?600:250)}</button>`:''}</div>
   ${stepperHTML('Price per round',c.fee,'courseFee',c.id,0,60,`Guests think it's worth about ${fmt$(val)}`)}
   <button class="toggle" role="switch" aria-checked="${c.open}" data-act="courseToggle" data-id="${c.id}"><span>Open for guests</span><i></i></button>
   ${hosted.length?'<h3>Custom routes from this entrance</h3><div class="arch-courses">'+hosted.map(x=>ArchitectUI.courseCard(x)).join('')+'</div>':''}
   <h3>Holes <small>${c.holes.length} of 9, par ${c.par}</small></h3><ol class="holes">${holes}</ol>
   ${c.holes.length<9?`<button class="rowbtn" data-act="holeAdd" data-id="${c.id}" ${lock}><span class="ri">${ICON.plus}</span><span><b>Add a hole</b><small>${fmt$(holeCost(c))}. More holes earn more per round.</small></span></button>`:''}
   <button class="link danger" data-act="objRemove" ${lock}>Remove this course</button>`};}},
 shop:{live:true,render(){const o=UI.sel&&UI.sel.o;if(!o||!park.objects.has(o.id))return null;const it=ITEMS[o.type];
  return{title:esc(it.name),html:`<div class="hero"><img alt="" src="${thumb(o.type,o.theme,96)}"><p>${esc(it.desc)}</p></div>
   ${statHTML([['Sold today',o.data.sales],['Earned today',fmt$(o.data.rev),'up'],['Upkeep',fmt$(it.upkeep)+'/day']])}
   ${o.type==='restroom'?'<p class="hint">Restrooms are free. Guests who can find one stay happier.</p>':stepperHTML('Price',o.data.price||0,'shopPrice',null,0,40)}
   ${hasPathAccess(o.x,o.y,o.w,o.h)?'':'<p class="warnbox">This shop is not next to a path, so guests cannot reach it.</p>'}
   ${Owner.walking()&&Owner.nearObject(o)&&['snack','drinks','icecream'].includes(o.type)?'<button class="btn green" data-act="ownerTaste">Sample the menu</button>':''}
   <button class="link danger" data-act="objRemove">Remove and get ${fmt$(Math.round(it.cost*.5))} back</button>`};}},
 item:{render(){const o=UI.sel&&UI.sel.o;if(!o||!park.objects.has(o.id))return null;const it=ITEMS[o.type];
  const what=o.type==='bench'?'Tired guests sit and rest here.':o.type==='bin'?'Guests near a trash can drop less litter.':it.appeal?`Makes the area around it nicer. Appeal +${it.appeal}${o.nat?' (wild plants count half)':''}.`:'';
  return{title:esc(o.nat?'Wild '+it.name.toLowerCase():it.name),html:`<div class="hero"><img alt="" src="${thumb(o.type,o.theme,96)}"><p>${what}</p></div><button class="btn ${o.nat?'orange':'red'} wide" data-act="objRemove">${o.nat?'Clear it away':'Remove and get '+fmt$(Math.round(it.cost*.5))+' back'}</button>`};}},
 gate:{live:true,render(){const D=parkDraw(),val=Math.round(6+3.2*Math.sqrt(D)+(ratingVal()-3)*3);
  return{title:'Park entrance',html:`<div class="hero"><img alt="" src="${imgUrl('logo_classic')}"><p>Guests arrive by ferry and pay at the gate. If the entry fee seems too high, some turn back.</p></div>
   ${stepperHTML('Entry fee',park.entryFee,'entryFee',null,0,80,`Guests think entry is worth about ${fmt$(Math.max(0,val))}`)}
   ${statHTML([['In the park',park.guests.length],['Visitors today',park.fin.today.guests],['Turned back',park.stats.turnedAway]])}`};}},
 guest:{live:true,render(){const g=UI.sel&&UI.sel.g;if(!g||!park.guests.includes(g))return null;const m=mood(g.hap);
  const needs=[['Hunger',g.hunger],['Thirst',g.thirst],['Restroom',g.bladder],['Energy',g.energy]];
  return{title:esc(g.name),html:`<div class="person"><img alt="" src="${portraitFor(g)}"><div><b class="mood">${m[1]} ${m[2]}</b>${barHTML(g.hap,g.hap<35?'bad':g.hap<55?'warn':'good')}<small>${STATE_TEXT[g.state]||''}</small>${g.th?`<p class="thought">“${esc(THOUGHTS[g.th][1])}”</p>`:Owner.walking()?'<p class="thought">'+(g.hunger<45?'I could use a snack nearby.':g.thirst<45?'I could use a drink nearby.':g.energy<40?'A bench would be lovely right now.':'I’m looking for my next round.')+'</p>':''}</div></div>
   <div class="needs">${needs.map(([k,v])=>`<div><span>${k}</span>${barHTML(v,v<25?'bad':v<50?'warn':'good')}</div>`).join('')}</div>
   ${statHTML([['Money left',fmt$(g.money)],['Courses played',g.played.length],['Visit length',Math.max(0,Math.round((park.minute-g.enter)/60*10)/10)+' h']])}
   <button class="btn blue wide" data-act="follow">${ICON.target}<span>Follow ${esc(g.name)}</span></button>`};}},
 staffer:{live:true,render(){const s=UI.sel&&UI.sel.s;if(!s||!park.staff.includes(s))return null;const R=STAFF[s.role];
  return{title:esc(s.name),html:`<div class="person"><img alt="" src="${staffPortrait(s)}"><div><b>${R.name}</b><small>${staffActivity(s)}</small><p class="hint">${R.desc} Paid ${fmt$(R.wage)} an hour.</p></div></div>
   <div class="btnrow"><button class="btn blue" data-act="follow">${ICON.target}<span>Follow</span></button><button class="btn red" data-act="fire" data-id="${s.id}">Let go</button></div>`};}},
 pet:{live:true,render(){const a=park.pet,B=petBreed(a);const hearts=Array.from({length:5},(_,i)=>`<span class="hrt ${i<a.hearts?'on':''}">${ICON.heart}</span>`).join('');
  return{title:`<span class="ttl">${esc(a.name)}</span><button class="ibtn sm" data-act="renamePet" aria-label="Rename your pet">${ICON.edit}</button>`,html:`<div class="person"><img class="round" alt="" src="${petURL(a)}"><div><b>Level ${a.lv||1} park ${a.kind}</b><small>${esc(B.name)}</small><div class="hearts" aria-label="${a.hearts} of 5 hearts">${hearts}</div><p class="hint">Pat ${esc(a.name)} to cheer up guests nearby. Every five hearts, ${esc(a.name)} ${a.kind==='cat'?'finds':'digs up'} a golden ball worth cash.</p></div></div>
   <div class="btnrow"><button class="btn green" data-act="patPet" ${a.cd>0?'aria-disabled="true"':''}>${ICON.heart}<span>${a.cd>0?'Resting '+Math.ceil(a.cd)+'s':'Pat '+esc(a.name)}</span></button><button class="btn blue" data-act="follow">${ICON.target}<span>Follow</span></button></div>
   <button class="rowbtn" data-act="changePet"><span class="ri">${ICON.edit}</span><span><b>Change breed or collar</b><small>Swap between dogs and cats any time</small></span></button>`};}},
 guide:{live:true,render(){const tips=guideTips();
  return{title:GUIDE.name,html:`<div class="person"><img class="round" alt="" src="${lionURL()}"><div><b>Park founder</b><small>Your guide around the island</small><p class="hint">"Tap me any time. I keep an eye on the whole park so you don't have to."</p></div></div>
   <h3>${GUIDE.first}'s tips</h3><ul class="tips">${tips.map((t,i)=>`<li><span class="qi">${i+1}</span><span>${esc(t)}</span></li>`).join('')}</ul>
   <div class="btnrow"><button class="btn blue" data-act="follow">${ICON.target}<span>Walk with ${GUIDE.first}</span></button><button class="btn ghost" data-act="resetTips">Starter tips</button></div>`};}},
 staff:{live:true,render(){const roles=Object.keys(STAFF);
  const hire=roles.map(r=>{const R=STAFF[r],n=park.staff.filter(s=>s.role===r).length;return`<div class="hcard"><img alt="" src="${r==='entertainer'?personThumb('entertainer',STAFF_LOOKS.entertainer):imgUrl(r==='janitor'?'char_2':'char_3')}"><span class="hm"><b>${R.name}${n?` <em>×${n}</em>`:''}</b><small>${R.desc}</small><small class="wage">${fmt$(R.wage)} an hour</small></span><button class="btn green sm" data-act="hire" data-role="${r}">Hire</button></div>`;}).join('');
  const crew=park.staff.map(s=>`<li><img alt="" src="${staffPortrait(s)}"><span class="hm"><b>${esc(s.name)}</b><small>${STAFF[s.role].name}: ${staffActivity(s)}</small></span><button class="btn ghost xs" data-act="fire" data-id="${s.id}">Let go</button></li>`).join('');
  let wage=0;for(const s of park.staff)wage+=STAFF[s.role].wage;
  return{title:'Staff',html:`<div class="hire">${hire}</div><h3>Your crew <small>${park.staff.length} people, ${fmt$(wage)} an hour</small></h3>${crew?`<ul class="crew">${crew}</ul>`:'<p class="hint">Nobody hired yet. Janitors keep paths clean and mechanics keep courses running.</p>'}`};}},
 profile:{live:true,render(){const st=park.stats,a=park.pet;
  return{title:`<span class="ttl">${esc(park.player)}</span><button class="ibtn sm" data-act="renamePlayer" aria-label="Change your name">${ICON.edit}</button>`,html:`<div class="person"><button class="avbtn" data-act="changeIcon" aria-label="Change your icon"><img class="round" alt="" src="${Owner.portrait(park.owner.appearance)}"><span>${ICON.edit}</span></button><div><b>Level ${park.level} park builder</b>${barHTML(park.xp/xpNeed(park.level)*100,'xp')}<small>${Math.floor(park.xp)} of ${xpNeed(park.level)} XP to level ${park.level+1}</small></div></div>
   <div class="btnrow"><button class="btn green" data-act="editOwner">Customize owner</button><button class="btn ghost" data-act="focusOwner">Find owner</button></div>
   <p class="hint">${Owner.walking()?'Tap the ground to walk. Use arrows or WASD on desktop. Hold Shift to run.':'Switch to Walk park to meet guests, visit shops and play your courses on foot.'}</p>
   ${statHTML([['Days open',park.day],['Visitors',st.totalGuests.toLocaleString('en-US')],['Best day',fmt$(st.bestDayIncome)],['Courses',park.courses.size],['Holes designed',st.holesDesigned],['Holes in one',st.hio||0]])}
   <button class="ccard" data-act="findPet"><img class="cl round" alt="" src="${petURL(a)}"><span class="cm"><b>${esc(a.name)}, level ${a.lv||1}</b><small>${a.hearts} of 5 hearts. Tap to find ${esc(a.name)}.</small></span></button>
   <button class="ccard" data-act="findGuide"><img class="cl round" alt="" src="${lionURL()}"><span class="cm"><b>${GUIDE.name}</b><small>Your guide. Tap to find him on the plaza.</small></span></button>`};}},
 quests:{live:true,render(){const q=park.quest,cur=Quests.current(),ch=QUESTS[q.chapter];let h='';
  if(cur.kind==='expand'){const th=THEMES[cur.zone],need=cur.cost-park.money;
   h+=`<div class="xcard" style="--bg:url('${imgUrl('bg_'+cur.zone)}')"><img alt="${esc(th.name)}" src="${imgUrl('logo_'+cur.zone)}"><p>You finished every ${esc(THEMES[q.chapter].name)} quest. ${esc(th.name)} is ready to open.</p>${need>0?`<button class="btn green wide" aria-disabled="true">Save ${fmt$(need)} more</button>`:`<button class="btn green wide" data-act="expand">Unlock for ${fmt$(cur.cost)}</button>`}</div>`;}
  if(cur.kind==='victory')h+=`<div class="empty"><img alt="" src="${imgUrl('logo_classic')}"><p>Every world is open. Your island is complete!</p></div>`;
  h+=`<h3><img class="hl" alt="" src="${imgUrl('logo_'+q.chapter)}">${esc(THEMES[q.chapter].name)} quests</h3><ol class="qlist">${ch.main.map((m,i)=>{const done=i<q.idx,now=i===q.idx&&cur.kind==='quest';const v=now?Math.min(m.goal,m.val()):0;
   return`<li class="${done?'done':now?'now':'later'}"><span class="qi">${done?ICON.check:i+1}</span><span><b>${esc(m.t)}</b>${now&&m.d?`<small>${esc(m.d)}</small>`:''}${now?`${barHTML(v/m.goal*100)}<small class="prog">${m.money?fmt$(v)+' of '+fmt$(m.goal):Math.floor(v)+' of '+m.goal}</small>`:''}</span></li>`;}).join('')}</ol>`;
  const sides=[];for(const z of UNLOCK_ORDER){if(!park.unlocked.has(z))continue;QUESTS[z].side.forEach((s,i)=>{const done=!!q.done[z+'.s'+i];const v=Math.min(s.goal,s.val());sides.push(`<li class="${done?'done':'now'}"><span class="qi">${done?ICON.check:ICON.star}</span><span><b>${esc(s.t)}</b><small>${esc(s.d)}</small>${done?'':barHTML(v/s.goal*100)}</span></li>`);});}
  h+=`<h3>Side quests</h3><ul class="qlist">${sides.join('')}</ul>`;
  return{title:'Quests',html:h};}},
 park:{live:true,render(o){const tab=o.tab||'money';const tabs=[['money','Money'],['guests','Guests'],['news','News'],['ads','Ads'],['map','Map'],['settings','Settings']];
  let h=`<div class="tabs" role="tablist">${tabs.map(([k,l])=>`<button role="tab" aria-selected="${k===tab}" class="${k===tab?'on':''}" data-act="parkTab" data-tab="${k}">${l}</button>`).join('')}</div>`;
  if(tab==='money'){const t=park.fin.today,inc=todayIncome(),exp=todayExpense();
   const row=(k,v)=>`<div><dt>${k}</dt><dd>${fmt$(v)}</dd></div>`;
   h+=`<div class="money2"><div><h4>Earned today</h4><dl class="ledger">${row('Entry fees',t.inc.entry)}${row('Courses',t.inc.course)}${row('Food',t.inc.food)}${row('Drinks',t.inc.drink)}${row('Treats',t.inc.treat)}${row('Gifts',t.inc.gift)}</dl><p class="tot up">${fmt$(inc)}</p></div><div><h4>Spent today</h4><dl class="ledger">${row('Building',t.exp.build)}${row('Wages',t.exp.wages)}${row('Upkeep',t.exp.upkeep)}${row('Marketing',t.exp.marketing)}</dl><p class="tot down">${fmt$(exp)}</p></div></div>`;
   h+=stepperHTML('Park entry fee',park.entryFee,'entryFee',null,0,80);
   const hist=park.fin.hist.slice(-7);if(hist.length){const mx=Math.max(1,...hist.map(d=>Math.max(d.inc,d.exp)));
    h+=`<h3>Recent days</h3><div class="chart" role="img" aria-label="Income and costs for the last ${hist.length} days">${hist.map(d=>`<div class="day"><div class="bars"><i class="in" style="height:${d.inc/mx*100}%"></i><i class="ex" style="height:${d.exp/mx*100}%"></i></div><small>Day ${d.day}</small></div>`).join('')}</div><p class="legend"><i class="in"></i>Earned <i class="ex"></i>Spent</p>`;}}
  if(tab==='guests'){let hs=0;for(const g of park.guests)hs+=g.hap;const avg=park.guests.length?hs/park.guests.length:0;const m=mood(avg);
   const th=Object.entries(park.stats.thoughts).sort((a,b)=>b[1]-a[1]).slice(0,6);const reviews=park.feed.filter(f=>f.icon.startsWith('★')).slice(0,5);
   h+=statHTML([['In the park',park.guests.length],['Visitors today',park.fin.today.guests],['All visitors',park.stats.totalGuests.toLocaleString('en-US')],['Mood',park.guests.length?m[1]+' '+Math.round(avg)+'%':'–'],['Rating',ratingVal().toFixed(1)+' ★'],['Reviews',(park.stats.reviews||0).toLocaleString('en-US')]]);
   h+=`<h3>What guests are thinking today</h3>${th.length?`<ul class="thoughts">${th.map(([k,n])=>`<li><span>${THOUGHTS[k][0]}</span><b>${esc(THOUGHTS[k][1])}</b><em>${n}</em></li>`).join('')}</ul>`:'<p class="hint">Nothing yet. Check back once guests are in the park.</p>'}`;
   if(reviews.length)h+=`<h3>Recent reviews</h3><ul class="reviews">${reviews.map(r=>`<li><span class="rs">${r.icon}</span>${esc(r.text)}</li>`).join('')}</ul>`;}
  if(tab==='news'){h+=park.feed.length?`<ul class="feed">${park.feed.map(f=>`<li><span class="fi">${esc(f.icon)}</span><span class="ft">${esc(f.text)}<small>Day ${f.day}, ${fmtClock(f.m)}</small></span></li>`).join('')}</ul>`:'<p class="hint">Park news shows up here as things happen.</p>';}
  if(tab==='ads'){const mk=park.marketing;
   h+=mk?`<p class="okbox">${esc(mk.n)} is running. ${mk.days} day${mk.days>1?'s':''} left.</p>`:'<p class="hint">Advertising brings more guests for a few days. You can run one campaign at a time.</p>';
   h+=`<div class="list">${CAMPAIGNS.map(c=>`<div class="hcard"><span class="ri big">${ICON.megaphone}</span><span class="hm"><b>${c.n}</b><small>${Math.round((c.mult-1)*100)}% more guests for ${c.days} days</small></span><button class="btn green sm" data-act="campaign" data-id="${c.id}" ${mk||park.money<c.cost?'aria-disabled="true"':''}>${fmt$(c.cost)}</button></div>`).join('')}</div>`;}
  if(tab==='map'){const nextZ=UNLOCK_ORDER.find(z=>!park.unlocked.has(z));
   h+=`<button class="btn green" data-act="focusOwner">Find owner on the island</button><div class="mmwrap"><canvas id="minimap" width="640" height="340" aria-label="Island map. Tap a spot to go there."></canvas><small>Tap the map to jump there</small></div><div class="worlds">${['classic',...UNLOCK_ORDER].map(z=>{const ok=park.unlocked.has(z),th=THEMES[z];const status=ok?'Open':z===nextZ?fmt$(th.unlock):'Locked';
    return`<button class="world ${ok?'':'locked'}" data-act="flyZone" data-zone="${z}" style="${z!=='classic'?`--bg:url('${imgUrl('bg_'+z)}')`:''}"><img alt="${esc(th.name)}" src="${imgUrl('logo_'+z)}"><span class="chip ${ok?'open':'closed'}">${ok?'':ICON.lock}${status}</span></button>`;}).join('')}</div>`;}
  if(tab==='settings'){const S=park.settings;const tg=(act,on,label)=>`<button class="toggle" role="switch" aria-checked="${on}" data-act="${act}"><span>${label}</span><i></i></button>`;
   h+=`${tg('toggleSound',S.sound,'Sound effects')}${tg('toggleMusic',S.music,'Music')}${tg('toggleGuideP',S.guide,'Aim guide when putting')}${tg('toggleMotion',S.motion!==false,'Visual motion and celebrations')}${tg('ownerMarker',S.ownerMarker!==false,'Show owner marker')}${tg('petFollow',park.owner.petFollow,'Pet follows in owner mode')}
   <button class="rowbtn" data-act="renamePark"><span class="ri">${ICON.edit}</span><span><b>Park name</b><small>${esc(park.name)}</small></span></button>
   <button class="rowbtn" data-act="renamePlayer"><span class="ri">${ICON.staff}</span><span><b>Your name</b><small>${esc(park.player)}</small></span></button>
   <button class="rowbtn" data-act="saveNow"><span class="ri">${ICON.save}</span><span><b>Save now</b><small>${Save.status()}</small></span></button>
   <button class="rowbtn" data-act="saveTools"><span class="ri">${ICON.save}</span><span><b>Save and recovery</b><small>Download or restore a park</small></span></button>
   <button class="rowbtn" data-act="changeIcon"><span class="ri"><img class="mini" alt="" src="${iconURL(park.avatar)}"></span><span><b>Your icon</b><small>Pick a new face for your profile</small></span></button>
   <button class="rowbtn" data-act="changePet"><span class="ri"><img class="mini" alt="" src="${petURL(park.pet)}"></span><span><b>Your pet</b><small>${esc(park.pet.name)}, ${esc(petBreed(park.pet).name)}</small></span></button>
   <button class="rowbtn" data-act="resetTips"><span class="ri"><img class="mini" alt="" src="${lionURL()}"></span><span><b>Show ${GUIDE.name}'s tips again</b><small>Replay the starter guide</small></span></button>
   <button class="link danger" data-act="newGameAsk">Start a new park</button>`;}
  return{title:esc(park.name),html:h,after(b){const mm=$('#minimap',b);if(mm)MiniMap.bind(mm);}};}},
};
const MiniMap={cv:null,
 bind(cv){this.cv=cv;this.draw();cv.onclick=e=>{const r=cv.getBoundingClientRect();const sx=(e.clientX-r.left)/r.width*cv.width,sy=(e.clientY-r.top)/r.height*cv.height;const[u,v]=this.inv(sx,sy);if(!inMap(Math.floor(u),Math.floor(v)))return;UI.closeSheet();Cam.flyTo(u,v,Math.max(Cam.z,.7));Snd.play('whoosh');};},
 k(){return this.cv.width/(MAP*2);},pos(u,v){const k=this.k();return[(u-v)*k+this.cv.width/2,(u+v)*k/2+4];},inv(x,y){const k=this.k();const a=(x-this.cv.width/2)/k,b=(y-4)*2/k;return[(a+b)/2,(b-a)/2];},
 draw(){const c=this.cv.getContext('2d'),W=this.cv.width,H=this.cv.height,k=this.k();c.clearRect(0,0,W,H);c.fillStyle='#1a7fc8';rr(c,0,0,W,H,24);c.fill();
  for(let y=0;y<MAP;y++)for(let x=0;x<MAP;x++){const i=idx(x,y),zc=park.zone[i];if(zc===OCEAN&&!park.path[i])continue;const z=zc===OCEAN?null:ZONE_IDS[zc];let col=park.path[i]?(z?THEMES[z].path.a:'#a87444'):THEMES[z].ground[0];if(z&&!park.unlocked.has(z))col=mix(col,'#0d2244',.55);const[px,py]=this.pos(x,y);c.fillStyle=col;c.beginPath();c.moveTo(px,py);c.lineTo(px+k,py+k/2);c.lineTo(px,py+k);c.lineTo(px-k,py+k/2);c.closePath();c.fill();}
  for(const o of park.objects.values()){if(o.type!=='course'&&ITEMS[o.type].cat!=='shops')continue;const[px,py]=this.pos(o.x+o.w/2,o.y+o.h/2);c.fillStyle=o.type==='course'?'#ffffff':'#ffcf3a';c.beginPath();c.arc(px,py,o.type==='course'?5:3.5,0,TAU);c.fill();}
  c.fillStyle='#ff6fae';for(const g of park.guests){const[px,py]=this.pos(g.x,g.y);c.fillRect(px-1,py-1,2.2,2.2);}
  for(const z of UNLOCK_ORDER){if(park.unlocked.has(z))continue;const cc=zoneCenter(z);const[px,py]=this.pos(cc.x,cc.y);Render.lock(c,px,py+6,14,'#cfe6ff');}
  const [ownerX,ownerY]=this.pos(park.owner.x,park.owner.y);ell(c,ownerX,ownerY,6,6,'#07846e','#e3fff4',2);
  const p1=this.pos(...Cam.tileAt(0,0)),p2=this.pos(...Cam.tileAt(Cam.W,0)),p3=this.pos(...Cam.tileAt(Cam.W,Cam.H)),p4=this.pos(...Cam.tileAt(0,Cam.H));
  c.strokeStyle='#ffffff';c.lineWidth=3;c.setLineDash([8,6]);tracePts(c,[p1,p2,p3,p4]);c.stroke();c.setLineDash([]);}};
