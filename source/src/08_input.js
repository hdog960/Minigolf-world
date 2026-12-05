/* ============================== TOUCH INPUT (park view) ============================== */
const Input={ptrs:new Map(),dragging:false,tool:null,ghost:null,pinch:null,moved:false,downT:0,paint:false,lastTile:null,lastMoveT:0,painted:0,
 init(){const cv=$('#cv');
  cv.addEventListener('pointerdown',e=>this.down(e));cv.addEventListener('pointermove',e=>this.move(e));
  cv.addEventListener('pointerup',e=>this.up(e));cv.addEventListener('pointercancel',e=>this.cancel(e));cv.addEventListener('lostpointercapture',e=>{if(this.ptrs.has(e.pointerId))this.cancel(e);});
  cv.addEventListener('wheel',e=>{e.preventDefault();Cam.fly=null;Cam.follow=null;Cam.zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*.0016));},{passive:false});
  for(const n of['gesturestart','gesturechange','gestureend'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
  cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});cv.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  cv.addEventListener('contextmenu',e=>e.preventDefault());},
 pts(){return[...this.ptrs.values()];},
 down(e){e.preventDefault();try{e.target.setPointerCapture(e.pointerId);}catch(_){}
  this.ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});Cam.fly=null;Cam.vx=Cam.vy=0;
  if(this.ptrs.size===1){this.moved=false;this.downT=nowMs();this.lastMoveT=nowMs();this.paint=!!(this.tool&&this.tool.kind==='path');this.lastTile=null;this.painted=0;
   if(this.paint)this.paintAt(e.clientX,e.clientY);}
  else if(this.ptrs.size===2){const[a,b]=this.pts();this.paint=false;this.moved=true;const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;const[wx,wy]=Cam.toWorld(mx,my);this.pinch={d0:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),z0:Cam.z,wx,wy};Cam.follow=null;}},
 move(e){const p=this.ptrs.get(e.pointerId);if(!p)return;const px=p.x,py=p.y;p.x=e.clientX;p.y=e.clientY;
  if(this.ptrs.size>=2&&this.pinch){const[a,b]=this.pts();const d=Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
   Cam.z=clamp(this.pinch.z0*d/this.pinch.d0,Cam.zMin(),Cam.zMax);Cam.x=this.pinch.wx-(mx-Cam.W/2)/Cam.z;Cam.y=this.pinch.wy-(my-Cam.H/2)/Cam.z;Cam.clamp();return;}
  if(this.ptrs.size!==1)return;
  if(!this.moved&&Math.hypot(p.x-p.x0,p.y-p.y0)>9)this.moved=true;
  if(this.paint){if(this.moved)this.paintAt(p.x,p.y);return;}
  if(this.moved){this.dragging=true;Cam.follow=null;const dx=p.x-px,dy=p.y-py,t=nowMs(),dt=Math.max(8,t-this.lastMoveT)/1000;this.lastMoveT=t;
   Cam.x-=dx/Cam.z;Cam.y-=dy/Cam.z;Cam.clamp();Cam.vx=lerp(Cam.vx,dx/dt,.35);Cam.vy=lerp(Cam.vy,dy/dt,.35);}},
 up(e){Snd.unlock();if(!this.ptrs.has(e.pointerId))return;this.ptrs.delete(e.pointerId);
  if(this.pinch&&this.ptrs.size===1){this.pinch=null;const q=this.pts()[0];q.x0=q.x;q.y0=q.y;this.moved=true;return;}
  if(this.ptrs.size===0){this.pinch=null;if(nowMs()-this.lastMoveT>90){Cam.vx=Cam.vy=0;}this.dragging=false;
   if(this.paint){this.paint=false;if(this.painted){Snd.play('place');UI.refresh();}else if(!this.moved){}}
   else if(!this.moved&&nowMs()-this.downT<600)this.tap(e.clientX,e.clientY);}},
 cancel(e){this.ptrs.delete(e.pointerId);if(!this.ptrs.size){this.pinch=null;this.dragging=false;this.paint=false;}},
 tileAt(sx,sy){const[u,v]=Cam.tileAt(sx,sy);return[Math.floor(u),Math.floor(v)];},
 paintAt(sx,sy){const[tx,ty]=this.tileAt(sx,sy);if(this.lastTile&&this.lastTile[0]===tx&&this.lastTile[1]===ty)return;
  const steps=[];if(this.lastTile){let[x,y]=this.lastTile;let guard=0;while((x!==tx||y!==ty)&&guard++<80){if(Math.abs(tx-x)>=Math.abs(ty-y))x+=Math.sign(tx-x);else y+=Math.sign(ty-y);steps.push([x,y]);}}else steps.push([tx,ty]);
  this.lastTile=[tx,ty];const erase=this.tool.erase;
  for(const[x,y]of steps){if(!inMap(x,y))continue;const k=idx(x,y);
   if(erase){if(park.path[k]&&setPath(x,y,false)){earn(7,'refund');this.painted++;Snd.play('path');}}
   else{if(park.path[k])continue;if(!isLand(x,y)){continue;}if(!tileUnlocked(x,y)){if(!this.warned){this.warned=true;UI.toast(THEMES[zoneAt(x,y)].name+' is still locked','warn');}continue;}
    const o=park.occ[k];if(o>=0){const ob=park.objects.get(o);if(!ob||!ob.nat||ob.w>1)continue;}
    if(park.money<ITEMS.path.cost){UI.toast(`You need ${fmt$(ITEMS.path.cost)} for that`,'warn');Snd.play('error');this.paint=false;return;}
    if(setPath(x,y,true)){spend(ITEMS.path.cost,'build');this.painted++;Snd.play('path');}}}
  this.warned=false;},
 tap(sx,sy){
  if(Owner.walking()){Owner.tap(sx,sy);return;}
  for(const h of Render.hot)if(sx>=h.x0&&sx<=h.x1&&sy>=h.y0&&sy<=h.y1){Snd.play('click');UI.zoneTap(h.zone);return;}
  const tool=this.tool;
  if(tool&&tool.kind==='place'){const it=ITEMS[tool.type];const[tx,ty]=this.tileAt(sx,sy);let gx=tx-Math.floor((it.w-1)/2),gy=ty-Math.floor((it.h-1)/2);
   if(tool.type==='course'){const l=lotAt(tx,ty);if(l&&park.unlocked.has(l.z)&&lotFree(l)){gx=l.cx;gy=l.cy;}}
   if(this.ghost&&this.ghost.x===gx&&this.ghost.y===gy&&this.ghost.ok){this.commit();return;}
   this.setGhost(gx,gy);Snd.play('click');return;}
  if(tool&&tool.kind==='bulldoze'){const o=Render.pickObject(sx,sy);if(o&&o.type!=='gate'){UI.select({o},true);Snd.play('click');}else{UI.sel=null;UI.toolStrip();}return;}
  if(tool&&tool.kind==='path')return;
  const ent=Render.pickEntity(sx,sy);
  if(ent){if(ent.pet){patPet();UI.select({pet:true});}else if(ent.guide){park.guide.wave=2.5;UI.select({guide:true});}else UI.select(ent);Snd.play('pop');return;}
  const o=Render.pickObject(sx,sy);if(o){UI.select({o});Snd.play('pop');return;}
  if(UI.sheetOpen)UI.closeSheet();else UI.sel=null;},
 setGhost(x,y){const t=this.tool;const it=ITEMS[t.type];const r=canPlace(t.type,x,y);let why=r.why||'';
  if(r.ok&&t.type!=='course'&&it.cat==='decor'&&!hasPathAccess(x,y,it.w,it.h))why='';
  this.ghost={x,y,ok:r.ok,why,v:rint(0,3)};UI.toolStrip();},
 setTool(t){if(t&&Owner.walking())Owner.toggle();this.tool=t;this.ghost=null;UI.sel=null;
  if(t&&t.kind==='place'){const it=ITEMS[t.type];const sp=Tutor.spot;const[cu,cv]=Cam.tileAt(Cam.W/2,Cam.H*.48);
   if(sp&&t.type==='course'&&canPlace('course',sp.x,sp.y).ok)this.setGhost(sp.x,sp.y);
   else if(t.type==='course'){let best=null,bd=1e9;for(const z of park.unlocked)for(const l of zoneLots(z)){if(!lotFree(l))continue;const d=Math.hypot(l.cx+2-cu,l.cy+2-cv);if(d<bd){bd=d;best=l;}}
    if(best){this.setGhost(best.cx,best.cy);const[px,py]=Cam.toScreen(...P(best.cx+2,best.cy+2));if(px<40||px>Cam.W-40||py<120||py>Cam.H-200)Cam.flyTo(best.cx+2,best.cy+2.6,Math.max(Cam.z,.6),.7);}
    else this.setGhost(Math.floor(cu)-1,Math.floor(cv)-1);}
   else this.setGhost(Math.floor(cu)-Math.floor((it.w-1)/2),Math.floor(cv)-Math.floor((it.h-1)/2));}
  UI.toolStrip();UI.toolbarState();},
 commit(){const t=this.tool,g=this.ghost;if(!t||!g)return;const type=t.type,it=ITEMS[type];const r=canPlace(type,g.x,g.y);if(!r.ok){UI.toast(r.why,'warn');Snd.play('error');return;}
  const theme=zoneAt(g.x,g.y)||'classic';const cost=itemCost(type,theme);if(!spend(cost,'build'))return;
  let obj;if(type==='course'){const c=createCourse(g.x,g.y,theme);obj=objOfCourse(c);feed('⛳',`Built ${c.name}`);Fx.confetti(g.x+2,g.y+2,50);Snd.play('fanfare');}
  else{obj=placeObject(type,g.x,g.y,{v:g.v});Snd.play('place');Fx.sparks(g.x+it.w/2,g.y+it.h/2,'#ffffff');if(it.cat==='shops')feed('🏪',`Built a ${it.name.toLowerCase()}`);}
  Fx.poof(g.x,g.y,it.w,it.h);Fx.ring(g.x,g.y,it.w,it.h);
  Fx.float(g.x+it.w/2,g.y+it.h/2,'-'+fmt$(cost),'#ff9a8a');addXP(type==='course'?40:it.cat==='shops'?15:it.cat==='decor'?Math.min(12,2+Math.round(it.cost/600)):2);
  if((type==='course'||it.cat==='shops'||type==='bench')&&!hasPathAccess(g.x,g.y,it.w,it.h))setTimeout(()=>UI.toast('Connect it to a path so guests can reach it','warn'),400);
  Nav.dirty=true;Quests.check();Tutor.event('placed',type);
  if(type==='course'||it.cat==='shops'){this.setTool(null);UI.select({o:obj});}else this.setGhost(g.x,g.y);
  UI.refresh();},
};
