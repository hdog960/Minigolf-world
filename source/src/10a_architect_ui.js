/* ============================== ARCHITECT WORKSHOP ============================== */
const ArchitectUI={
 open(opts={}){UI.openSheet('architect',opts);},
 opts(){return UI.sheet?.kind==='architect'?UI.sheet.opts:{};},
 change(opts){Object.assign(this.opts(),opts);UI.renderSheet(false);},
 flag(theme){return '<img class="arch-emblem" alt="" src="'+imgUrl('logo_'+theme)+'">';},
 action(text,act,attr='',variant='ghost'){return '<button class="btn '+variant+' xs" data-act="'+act+'" '+attr+'>'+text+'</button>';},
 render(o){
  const c=Architect.get(o.id);
  const title=c?'<span class="ttl">'+esc(c.name)+'</span>':'Course Architect';
  const tools='<div class="arch-nav">'+this.action('Courses','archHome','',!c&&!o.library?'green':'ghost')+
   this.action('Hole library','archLibrary','',!c&&o.library?'green':'ghost')+
   this.action('Prestige','archPrestige','',!c&&o.prestige?'green':'ghost')+'</div>';
  const body=c?this.course(c,o):o.library?this.library(o):o.prestige?this.prestige():this.home();
  return{title,html:tools+body,after:b=>this.bind(b,o)};
 },
 home(){
  const courses=[...park.architect.courses.values()].sort((a,b)=>(a.status==='archived')-(b.status==='archived')||b.id-a.id);
  const active=CourseRound.current;
  const resume=active&&CourseRound.course?.architect?`<div class="round-summary"><span><b>${esc(CourseRound.course.name)}</b><small>Hole ${active.index+1} of ${active.holeIds.length}</small></span>${this.action('Round options','roundManage')}${this.action('Resume','roundResume','','green')}</div>`:'';
  return `<div class="arch-cover"><img alt="" src="${Owner.portrait(park.owner.appearance)}"><div><h3>${esc(park.player)}’s workshop</h3><p>Build a route from your park’s holes. Open it to guests from an existing course entrance.</p></div></div>`+resume+
   '<div class="arch-heading"><h3>Your courses</h3>'+this.action('New custom course','archNew','','green')+'</div>'+
   (courses.length?'<div class="arch-courses">'+courses.map(c=>this.courseCard(c)).join('')+'</div>':
    '<p class="arch-empty">Create a course, then choose holes from your library.</p>');
 },
 courseCard(c){
  const status=c.status==='archived'?'Archived':c.status==='draft'?'Draft':!c.ready||!Architect.host(c)?'Needs repair':!c.open?'Closed':Architect.available(c)?'Open':'Under repair';
  return `<button class="arch-course-card" data-act="archCourse" data-id="${c.id}">${this.flag(c.theme)}<span><b>${esc(c.name)}</b><small>${esc(ARCHITECT_LENGTHS[c.size])} · ${c.holes.length} of ${c.size} holes${c.ready?' · Par '+c.par:''}</small></span><span class="arch-status">${park.architect.featured===c.id?'★ Featured':status}</span></button>`;
 },
 course(c,o){
  const published=c.status==='published',archived=c.status==='archived',host=Architect.host(c),tour=c.ready&&Architect.tour(c);
  const status=archived?'Archived':published&&(!host||!c.ready)?'Needs repair':published?(c.open?'Open to guests':'Closed to guests'):'Draft';
  const locked=CourseRound.locked(c);
  const nav='<div class="arch-nav">'+this.action('Route','archView','data-view="route"',o.view!=='records'?'green':'ghost')+
   this.action('Records & guests','archView','data-view="records"',o.view==='records'?'green':'ghost')+'</div>';
  if(o.view==='records')return nav+this.records(c);
  if(o.choose)return this.library(o,c);
  const slots=c.slots.map((id,i)=>this.slot(c,id,i)).join('');
  const empty=c.slots.length<c.size?'<li class="arch-empty">Add '+(c.size-c.slots.length)+' more '+(c.size-c.slots.length===1?'hole':'holes')+' to finish this route.</li>':'';
  const worlds=c.worlds.map(z=>`<span class="arch-world" style="--world:${THEMES[z].accent}">${this.flag(z)}${esc(THEMES[z].short)}</span>`).join('');
  const design=`<div class="arch-route"><div class="arch-worlds">${worlds}</div><ol class="arch-slots">${slots}${empty}</ol>
   ${!locked&&c.slots.length<c.size?this.action('Add from hole library','archChoose','', 'green'):''}</div>`;
  const checked=park.architect.featured===c.id;
  const tourBadge=tour?'<span class="arch-medal">★ World Tour</span>':'';
  return nav+`<div class="arch-overview"><div class="arch-heading"><div><small>${status}</small><h3>${esc(ARCHITECT_LENGTHS[c.size])} course</h3></div>${tourBadge}</div>
   ${statHTML([['Par',c.par||'–'],['Play time',c.holes.length?'~'+c.minutes+' min':'–'],['Worlds',c.worlds.length],['Variety',c.variety]],4)}
   <p>${c.ready?this.suitability(c):'Select playable holes to calculate visitor suitability.'}</p></div>
   <div class="arch-actions">${published&&c.ready&&host?this.action(locked?'Resume round':'Play course','archPlay','', 'green'):''}
   ${c.ready&&!archived?this.action('Test full route','archTest','',published?'ghost':'green'):''}
   ${published&&Architect.tournamentReady(c)?this.action('Enter tournament','archTournament'):''}${host?this.action('Visit entrance','archVisit'):''}
   ${this.action('Rename','archRename')}${this.action('Duplicate','archDuplicate')}</div>
   ${locked?'<p class="warnbox">Finish or abandon the round before editing this route.</p>':''}
   <div class="arch-controls"><label>Course length<select id="archLength" ${locked?'disabled':''}>
   ${Object.entries(ARCHITECT_LENGTHS).map(([n,name])=>`<option value="${n}" ${+n===c.size?'selected':''}>${name} · ${n} holes</option>`).join('')}</select></label>
   <label>Guest entrance<select id="archHost" ${locked?'disabled':''}><option value="" ${host?'':'selected'}>Choose a course entrance</option>
   ${Architect.hosts().map(x=>`<option value="${x.id}" ${x===host?'selected':''}>${esc(x.name)} · ${esc(THEMES[x.theme].short)}</option>`).join('')}</select></label></div>
   ${published&&!host?'<p class="warnbox">Choose a new entrance to reopen this attraction.</p>':''}
   ${stepperHTML('Guest admission',c.fee,'archFee',c.id,0,60,'Estimated value '+fmt$(courseValue(c)))}
   <div class="arch-actions">${(!published||!c.open)&&!locked&&c.ready?this.action(published?'Open to guests':'Publish course','archPublish','','green'):''}
   ${published&&c.open?this.action('Close to guests','archClose'):''}
   ${published&&c.open&&c.ready&&host?this.action(checked?'Unfeature course':'Feature course','archFeature'):''}
   ${archived?this.action('Restore draft','archUnarchive'):this.action('Archive','archArchive')}
   ${this.action('Delete course','archDelete','','red')}</div>
   <h3>Playing order <small>${c.slots.length} / ${c.size}</small></h3>${design}`;
 },
 suitability(c){
  const par=c.par/c.size;
  const difficulty=par<2.8?'Easy':par<3.7?'Moderate':'Challenging';
  const visitors=c.size<=6&&par<3.8?'Good for families and quick rounds':c.size>=9||par>=3.7?'Appeals to experienced golfers':'Suited to casual golfers';
  return difficulty+' · '+visitors;
 },
 slot(c,id,i){
  const h=Architect.hole(id),available=Architect.eligible(h),lock=CourseRound.locked(c);
  const attr='data-i="'+i+'"';
  const controls=lock?'':this.action('↑','archMove',attr+' data-d="-1" aria-label="Move hole '+(i+1)+' up" '+(i===0?'disabled':''))+
   this.action('↓','archMove',attr+' data-d="1" aria-label="Move hole '+(i+1)+' down" '+(i===c.slots.length-1?'disabled':''))+
   this.action('Replace','archChoose',attr)+this.action('Remove','archRemove',attr);
  return `<li class="arch-slot ${available?'':'unavailable'}" style="--world:${h?THEMES[h.theme].accent:'#bc694f'}">
    <span class="arch-order">${i+1}</span>${h?'<img alt="" src="'+holeThumb(h,44)+'">':''}
    <div><b>${esc(h?.name||'Missing hole')}</b><small>${available?esc(THEMES[h.theme].short)+' · Par '+h.par:esc(Architect.problem(h))}</small></div>
    <div class="arch-slot-tools">${available?this.action('Preview','archPreview','data-hole="'+esc(id)+'"'):''}${controls}</div></li>`;
 },
 library(o,c=null){
  const worlds=ZONE_IDS.filter(z=>park.unlocked.has(z));
  const header=c?`<div class="arch-heading"><h3>${o.replace===undefined?'Choose a hole':'Replace hole '+(o.replace+1)}</h3>${this.action('Back to route','archChooseCancel')}</div>`:
   `<div class="arch-heading"><h3>Hole library</h3>${this.action('Design a hole','archNewHole','','green')}</div>`;
  return header+`<div class="arch-filters">
   <label class="arch-search">Search holes<input id="archSearch" type="search" maxlength="40" value="${esc(o.query||'')}" placeholder="Search by name"></label>
   <label>World<select id="archWorld"><option value="">All worlds</option>${worlds.map(z=>`<option value="${z}" ${o.world===z?'selected':''}>${esc(THEMES[z].name)}</option>`).join('')}</select></label>
   <label>Sort<select id="archSort">${[['world','World'],['name','Name'],['par','Par'],['recent','Last edited']].map(([v,label])=>`<option value="${v}" ${o.sort===v?'selected':''}>${label}</option>`).join('')}</select></label>
   ${c?'':'<label>Status<select id="archStatus"><option value="">All holes</option><option value="built" '+(o.status==='built'?'selected':'')+'>Playable</option><option value="draft" '+(o.status==='draft'?'selected':'')+'>Unavailable</option></select></label>'}</div>
   <div id="archLibraryList">${this.libraryList(o,c)}</div>`;
 },
 libraryList(o,c){
  const q=(o.query||'').toLocaleLowerCase();
  const rows=[...park.architect.holes.values()].filter(h=>!h.retired&&(!o.world||h.theme===o.world)&&
   (!q||h.name.toLocaleLowerCase().includes(q))&&(!c||!c.slots.includes(h.id))&&
   (c||!o.status||Architect.eligible(h)===(o.status==='built')));
  const name=(a,b)=>a.name.localeCompare(b.name);
  rows.sort({par:(a,b)=>a.par-b.par||name(a,b),name,recent:(a,b)=>(b.updated||0)-(a.updated||0)||name(a,b)}[o.sort]||
   ((a,b)=>ZONE_IDS.indexOf(a.theme)-ZONE_IDS.indexOf(b.theme)||name(a,b)));
  const start=clamp((o.page||0)*18,0,Math.max(0,(Math.ceil(rows.length/18)-1)*18)),end=Math.min(start+18,rows.length);
  const cards=rows.slice(start,end).map(h=>{
   const eligible=Architect.eligible(h),theme=THEMES[h.theme],attr='data-hole="'+esc(h.id)+'"';
   return `<article class="arch-hole-card" style="--world:${theme.accent}"><div class="arch-preview">
    <img class="arch-green" alt="" src="${holeThumb(h,68)}">${this.flag(h.theme)}</div><div class="arch-hole-text">
    <b>${esc(h.name)}</b><small>${esc(theme.short)} · ${eligible?'Par '+h.par:esc(Architect.problem(h))}</small></div>
    <div class="arch-hole-actions">${eligible?this.action('Preview','archPreview',attr):''}
    ${c?eligible?this.action('Select','archAdd',attr,'green'):'':this.action('Inspect','archInspect',attr)}</div></article>`;
  }).join('');
  return `<p class="arch-count" role="status">${rows.length?(start+1)+'–'+end+' of '+rows.length:'No matching holes'}</p><div class="arch-card-grid">${cards}</div>
   ${rows.length>18?'<div class="arch-pages">'+this.action('Previous','archPage','data-d="-1" '+(start===0?'disabled':''))+
    this.action('Next','archPage','data-d="1" '+(end===rows.length?'disabled':''))+'</div>':''}`;
 },
 setList(o){
  const list=$('#archLibraryList');
  if(list)list.innerHTML=this.libraryList(o,Architect.get(o.id));
 },
 bind(b,o){
  const fields={archSearch:'query',archWorld:'world',archSort:'sort',archStatus:'status'};
  for(const [id,key] of Object.entries(fields)){
   const field=$('#'+id,b);if(!field)continue;
   field.addEventListener(id==='archSearch'?'input':'change',()=>{o[key]=field.value;o.page=0;this.setList(o);});
  }
  $('#archLength',b)?.addEventListener('change',event=>{
   const c=Architect.get(o.id),size=Number(event.target.value);
   if(c.slots.length>size)UI.toast('Remove extra holes before shortening the course.','warn');
   else Architect.setSlots(c,c.slots,size);
   UI.renderSheet(true);
  });
  $('#archHost',b)?.addEventListener('change',event=>{Architect.setHost(Architect.get(o.id),Number(event.target.value));UI.renderSheet(true);});
 },
 standings(event){
  const heading=event.rank?'Tournament · Place '+event.rank:'Tournament · Picked up';
  return '<div class="arch-standings"><h3>'+heading+'</h3><ol>'+event.standings.map((s,i)=>'<li'+(s.owner?' class="owner"':'')+'><span>'+
   (1+event.standings.slice(0,i).filter(p=>p.strokes<s.strokes).length)+'. '+esc(s.name)+'</span><b>'+s.strokes+'</b></li>').join('')+'</ol></div>';
 },
 records(c){
  const s=c.visitors,avg=s.finished?(s.rating/s.finished).toFixed(1)+' ★':'–';
  const favorite=Architect.hole(s.favorite);
  const current=c.revisions.find(r=>r.key===c.key);
  const revision=c.revisions.slice().reverse().map(r=>{
   const last=r.recent.at(-1);
   const rows=r.holes.map(([name,theme,par],i)=>{
    const [rounds,strokes,best]=r.perHole[i];
    return '<tr><th scope="row">'+esc(name)+'<small>'+esc(THEMES[theme].short)+'</small></th><td>'+par+'</td><td>'+
     (last?(last[i+1]<0?'Picked up':Math.abs(last[i+1])):'–')+'</td><td>'+(best||'–')+'</td><td>'+
     (rounds?(strokes/rounds).toFixed(1):'–')+'</td></tr>';
   }).join('');
   return `<details class="arch-history" ${r===current?'open':''}><summary>Revision ${r.n} · ${r.holes.length} holes · Par ${r.par}${r===current?' · Current':''}</summary>
    ${statHTML([['Best',r.best?r.best.strokes+' · '+CourseRound.signed(r.best.strokes-r.par):'–'],['Rounds',r.played],['Aces',r.aces],['Avg strokes',r.ranked?(r.strokes/r.ranked).toFixed(1):'–']],4)}
    ${r.last?'<p class="hint">Last completed '+esc(new Date(r.last).toLocaleDateString())+'</p>':''}
    <div class="scroll"><table class="score round-score"><thead><tr><th>Hole</th><th>Par</th><th>Last</th><th>Best</th><th>Avg</th></tr></thead><tbody>${rows}</tbody></table></div>
    ${r.tournaments?'<p>'+r.tournaments+' tournaments</p>':''}${r.events.length?this.standings(r.events.at(-1)):''}</details>`;
  }).join('');
  return `<h3>Visitor performance</h3>${statHTML([['Booked',s.starts],['Finished',s.finished],['Rating',avg],['Revenue',fmt$(c.revTotal)]],4)}
   <p class="hint">${s.starts?Math.round(s.finished/s.starts*100)+'% finished · '+s.repeat+' replayed · '+s.returned+' returned on a later visit':'Visitor feedback appears after a round.'}</p>
   ${s.finished?`<p>${s.price} found the fee high · ${s.difficulty} found it challenging · ${s.variety} played a mixed-world route</p>${favorite?'<p>Favorite hole <b>'+esc(favorite.name)+'</b></p>':''}`:''}
   ${s.days.length?'<details class="arch-history"><summary>Daily guest ratings</summary><ul>'+s.days.slice().reverse().map(([day,n,score])=>'<li>Day '+day+' · '+n+' rounds · '+(score/Math.max(1,n)).toFixed(1)+' ★</li>').join('')+'</ul></details>':''}
   <h3>Owner scorecards</h3><p class="hint">Changing the hole order, selection or playing geometry starts a new record category. Earlier scorecards stay here.</p>
   ${revision||'<p class="arch-empty">Play a published course to set its first record.</p>'}`;
 },
 prestige(){
  const awards=Object.values(park.architect.awards);
  return `<div class="arch-cover"><img alt="" src="${Owner.portrait(park.owner.appearance)}"><div><h3>Park prestige</h3><p>Complete a ranked route through every unlocked world to earn a World Tour trophy.</p></div></div>
    ${awards.length?'<ul class="arch-awards">'+awards.map(a=>'<li><span>★</span><div><b>'+esc(a.name)+'</b><small>Earned on day '+a.day+'</small></div></li>').join('')+'</ul>':'<p class="arch-empty">Your first trophy is earned by publishing a course.</p>'}`;
 },
 inspect(h){
  const theme=THEMES[h.theme],site=Architect.physical(h.site);
  UI.modal(`<div class="arch-inspect-head"><img alt="" src="${holeThumb(h,96)}"><div><h2>${esc(h.name)}</h2><p>${esc(theme.name)} · ${esc(site?.name||'Hole library')}</p></div></div>
   ${statHTML([['Par',h.par||'–'],['Best',h.best||'–'],['Routes',Architect.referenceCount(h.id)],['Rounds',h.rounds||0]],4)}
   <p>${esc(Architect.problem(h)||'Playable')} · Revision ${h.rev}</p>
   ${h.rounds?'<p>Average '+((h.strokes||0)/h.rounds).toFixed(1)+' strokes · '+(h.aces||0)+' aces</p>':''}
   ${h.updated?'<p>Last edited '+esc(new Date(h.updated).toLocaleDateString())+'</p>':''}
   ${h.draft?'<p>Construction costs '+fmt$(Math.round(ITEMS.course.perHole*theme.mult))+'.</p>':''}
   <div class="mbtns">${this.action('Close','modalCancel')}${this.action('Edit hole','archEditHole','data-hole="'+esc(h.id)+'"','green')}
   ${h.site===null?this.action('Retire hole','archRetire','data-hole="'+esc(h.id)+'"','red'):''}</div>`,'arch-modal');
 }
};
SHEETS.architect={render(o){return ArchitectUI.render(o);}};
Object.assign(Actions,{
 openArchitect(){ArchitectUI.open();},
 archHome(){ArchitectUI.open();},
 archLibrary(){ArchitectUI.open({library:true});},
 archPrestige(){ArchitectUI.open({prestige:true});},
 archNew(){
  UI.ask('Name your custom course','',name=>{const c=Architect.makeCourse(name);Save.now(false);ArchitectUI.open({id:c.id});},36);
 },
 archCourse(el){ArchitectUI.open({id:+el.dataset.id});},
 archView(el){ArchitectUI.change({view:el.dataset.view,choose:false});},
 archRename(){
  const c=Architect.get(ArchitectUI.opts().id);
  if(c)UI.ask('Rename course',c.name,name=>{c.name=architectName(name,c.name);Save.now(false);UI.renderSheet(true);},36);
 },
 archDuplicate(){const c=Architect.get(ArchitectUI.opts().id);if(c)ArchitectUI.open({id:Architect.duplicate(c).id});},
 archChoose(el){ArchitectUI.change({choose:true,replace:el.dataset.i===undefined?undefined:+el.dataset.i,page:0,query:'',world:''});},
 archChooseCancel(){ArchitectUI.change({choose:false,replace:undefined});},
 archPage(el){const o=ArchitectUI.opts();o.page=Math.max(0,(o.page||0)+Number(el.dataset.d));ArchitectUI.setList(o);$('#archSearch')?.focus({preventScroll:true});},
 archAdd(el){
  const o=ArchitectUI.opts(),c=Architect.get(o.id),id=el.dataset.hole;
  if(!c||!Architect.eligible(Architect.hole(id)))return;
  const slots=c.slots.slice();
  if(o.replace===undefined)slots.push(id);else if(o.replace>=0&&o.replace<slots.length)slots[o.replace]=id;
  if(Architect.setSlots(c,slots)){if(slots.length===c.size||o.replace!==undefined)Actions.archChooseCancel();else ArchitectUI.setList(o);}
 },
 archMove(el){
  const c=Architect.get(ArchitectUI.opts().id),i=+el.dataset.i,j=i+Number(el.dataset.d);
  if(!c||!c.slots[i]||!c.slots[j])return;
  const slots=c.slots.slice();[slots[i],slots[j]]=[slots[j],slots[i]];
  if(Architect.setSlots(c,slots))UI.renderSheet(true);
 },
 archRemove(el){
  const c=Architect.get(ArchitectUI.opts().id),i=+el.dataset.i;
  if(c?.slots[i]&&Architect.setSlots(c,c.slots.filter((_,n)=>n!==i)))UI.renderSheet(true);
 },
 archPublish(){const c=Architect.get(ArchitectUI.opts().id);if(c&&Architect.publish(c))UI.renderSheet(true);},
 archClose(){
  const c=Architect.get(ArchitectUI.opts().id);
  if(!c)return;
  c.open=false;Architect.clearQueues(c);if(park.architect.featured===c.id)park.architect.featured=null;
  Save.now(false);UI.renderSheet(true);
 },
 archArchive(){const c=Architect.get(ArchitectUI.opts().id);if(c&&Architect.archive(c))UI.renderSheet(true);},
 archUnarchive(){
  const c=Architect.get(ArchitectUI.opts().id);
  if(!c||c.status!=='archived'||!Architect.editable(c))return;
  c.status='draft';Architect.sync(c);Save.now(false);UI.renderSheet(true);
 },
 archDelete(){
  const c=Architect.get(ArchitectUI.opts().id);
  if(!c||!Architect.editable(c))return;
  UI.confirm('Delete this course?','The route and its scorecards will be deleted. Your holes will stay in the library.','Delete course',()=>{
   if(Architect.delete(c))ArchitectUI.open();
  });
 },
 archFeature(){
  const c=Architect.get(ArchitectUI.opts().id);
  if(!c||!park.courses.has(c.id)||!Architect.available(c))return;
  park.architect.featured=park.architect.featured===c.id?null:c.id;Save.now(false);UI.renderSheet(true);
 },
 archFee(el){const c=Architect.get(+el.dataset.id);if(c){c.fee=stepFee(c.fee,+el.dataset.d,0,60);Save.now(false);UI.renderSheet(true);}},
 archPlay(){const c=Architect.get(ArchitectUI.opts().id);if(CourseRound.locked(c))Actions.roundResume();else if(c)Architect.begin(c);},
 archVisit(){
  const c=Architect.get(ArchitectUI.opts().id),site=c&&Architect.host(c),o=site&&objOfCourse(site);
  if(!o)return;
  if(Owner.walking()){UI.closeSheet();Owner.approach({o});}
  else Actions.courseOpen({dataset:{id:site.id}});
 },
 archTest(){const c=Architect.get(ArchitectUI.opts().id);if(c)Architect.begin(c,'test');},
 archTournament(){
  const c=Architect.get(ArchitectUI.opts().id);
  if(!c||!Architect.tournamentReady(c))return;
  UI.modal(`<h2>${esc(c.name)} tournament</h2><p>${esc(ARCHITECT_LENGTHS[c.size])} · ${c.size} holes · Par ${c.par}</p>
    <p>Play a scored round against six simulated park golfers. First place earns recognition in park prestige.</p>
    <div class="mbtns">${ArchitectUI.action('Cancel','modalCancel')}${ArchitectUI.action('Start tournament','archStartTournament','data-id="'+c.id+'"','green')}</div>`);
 },
 archStartTournament(el){const c=Architect.get(+el.dataset.id);UI.closeModal();if(c)Architect.begin(c,'tournament');},
 archPreview(el){const h=Architect.hole(el.dataset.hole);if(Architect.eligible(h))Golf.open({hole:h,mode:'practice',returnSheet:{...ArchitectUI.opts()}});},
 archInspect(el){const h=Architect.hole(el.dataset.hole);if(h&&!h.retired)ArchitectUI.inspect(h);},
 archNewHole(){
  UI.modal('<h2>Choose a world</h2><div class="arch-world-choices">'+ZONE_IDS.filter(z=>park.unlocked.has(z)).map(z=>
   '<button class="arch-world-choice" data-act="archCreateHole" data-theme="'+z+'">'+ArchitectUI.flag(z)+'<span>'+esc(THEMES[z].name)+'</span></button>').join('')+
   '</div><div class="mbtns">'+ArchitectUI.action('Cancel','modalCancel')+'</div>','arch-modal');
 },
 archCreateHole(el){
  UI.closeModal();const h=Architect.createHole(el.dataset.theme);
  if(h)Golf.open({hole:h,mode:'edit',library:h,returnSheet:{library:true}});
 },
 archEditHole(el){
  const h=Architect.hole(el.dataset.hole);
  if(!h||h.retired||!park.unlocked.has(h.theme)||Architect.lockedHole(h))return;
  UI.closeModal();Golf.open({hole:h,mode:'edit',library:h,returnSheet:{...ArchitectUI.opts()}});
 },
 archRetire(el){
  const h=Architect.hole(el.dataset.hole);
  if(!h||h.site!==null||Architect.lockedHole(h))return;
  UI.confirm('Retire this hole?','Courses that use this hole will keep their route and need a replacement.','Retire hole',()=>{
   if(Architect.retire(h))UI.renderSheet(true);
  });
 },
 archSaveHoleDraft(){Editor.save(false);},
 skipWorld(){$('#gIntro').hidden=true;}
});
