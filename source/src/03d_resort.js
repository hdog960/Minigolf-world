/* ============================== RESORT SCENERY ============================== */
const RESORT={
 classic:{horizon:'#f9e6b1',land:'#82b989',ink:'#275c59',stone:'#e7b18b',cap:'#ffd6a4',trim:'#bb6550',mark:'#fff6c9',ground:'garden'},
 pirate:{horizon:'#c6efca',land:'#4cb8a9',ink:'#16445e',stone:'#a65f47',cap:'#f2bd73',trim:'#673b40',mark:'#fdde91',ground:'water'},
 volcano:{horizon:'#ffc98b',land:'#87516a',ink:'#322743',stone:'#5c4056',cap:'#e59a6a',trim:'#352841',mark:'#ffdb85',ground:'rock'},
 space:{horizon:'#c4a8f3',land:'#6869ab',ink:'#24294c',stone:'#565a82',cap:'#92e3ea',trim:'#373c6c',mark:'#cef9ff',ground:'orbit'},
 west:{horizon:'#ffe4ab',land:'#d99564',ink:'#81495a',stone:'#b96448',cap:'#efbd85',trim:'#783941',mark:'#f8deaf',ground:'dunes'},
 arctic:{horizon:'#f5f4eb',land:'#90c9dc',ink:'#3a668a',stone:'#5591b3',cap:'#dcf9f9',trim:'#376485',mark:'#fff9e8',ground:'ice'},
 fantasy:{horizon:'#ffe0ec',land:'#9bc8a9',ink:'#555f88',stone:'#af81bd',cap:'#ffe0bc',trim:'#694c88',mark:'#fff0d1',ground:'garden'},
 dino:{horizon:'#f5da91',land:'#66a77a',ink:'#235c50',stone:'#9b8053',cap:'#edd39b',trim:'#4f5e44',mark:'#fce7af',ground:'forest'},
};
const RESORT_PROPS={
 classic:['tree',65],pirate:['palm',64],volcano:['lavarock',43],space:['crystal',44],
 west:['cactus',51],arctic:['spine',63],fantasy:['topiary',52],dino:['fern',52],
};
const RESORT_TURF={
 classic:'#638e46',pirate:'#537f50',volcano:'#64814b',space:'#498381',
 west:'#788249',arctic:'#568986',fantasy:'#5f8d68',dino:'#5a8040',
};
function resortAsset(theme){return IMG['resort_'+theme];}
function resortDetail(theme){return IMG['resort_detail_'+theme];}
function resortSprite(c,theme,x,y,width,maxHeight=Infinity){
 return paintResortSprite(c,resortAsset(theme),x,y,width,maxHeight);
}
function paintResortSprite(c,image,x,y,width,maxHeight=Infinity){
 if(!image?.naturalWidth)return false;
 const scale=Math.min(width/image.naturalWidth,maxHeight/image.naturalHeight);
 const w=scale*image.naturalWidth,h=scale*image.naturalHeight;
 c.drawImage(image,x-w*.5,y-h,w,h);
 return true;
}
for(const [theme,[kind,width]] of Object.entries(RESORT_PROPS)){
 const original=ART[kind];
 ART[kind]=(c,o)=>{
  const image=resortDetail(theme);
  if(!image?.naturalWidth)return original(c,o);
  const [x,y]=P(.5,.5);
  const variant=(o.v||0)%4,scale=1+(variant-1.5)*.043;
  shadowE(c,.5,.5,.43,.20);
  c.save();c.translate(x,y+1);c.scale(variant%2?-scale:scale,scale);
  paintResortSprite(c,image,0,0,width,ITEMS[kind].hgt+4);
  c.restore();
 };
}
function resortGround(theme){return IMG['resort_grounds_'+theme];}
function drawScenicBackdrop(c,view){
 const h=view.hole,p=RESORT[h.theme],{left,top,right,bottom}=view.courseFrame;
 const width=view.cv.width/view.dpr,height=view.cv.height/view.dpr,screen=Math.min(width,height);
 const art=resortGround(h.theme),span=right-left,depth=bottom-top;
 const landscape=width>height,mid=(left+right)*.5;
 const base=c.createLinearGradient(0,0,width*.35,height);
 base.addColorStop(0,mix(p.horizon,p.land,.62));base.addColorStop(.55,p.land);base.addColorStop(1,p.ink);
 c.fillStyle=base;c.fillRect(0,0,width,height);
 if(art?.naturalWidth){
  // Portrait shows both edges of the illustration. Wide screens crop along the long axis.
  const artHeight=landscape?width*art.naturalHeight/art.naturalWidth:height;
  c.globalAlpha=.94;c.drawImage(art,0,(height-artHeight)*.46,width,artHeight);c.globalAlpha=1;
 }
 const r=mulberry32(hashStr(h.theme+' landscape'));
 const water=p.ground==='water'||p.ground==='ice',pad=Math.min(45,view.cs*1.1);
 if(!art?.naturalWidth){
  for(let i=0;i<27;i++){
   const x=r()*width,y=r()*height,w=screen*(.07+r()*.32),q=screen*(.035+r()*.12);
   const grade=c.createRadialGradient(x,y,0,x,y,w);
   grade.addColorStop(0,rgba(i%2?p.mark:p.ink,.18));grade.addColorStop(1,rgba(p.ink,0));
   ell(c,x,y,w,q,grade,null);
  }
  for(let i=0;i<1800;i++){
   const x=r()*width,y=r()*height,length=1+r()*(water?8:3.4);
   c.fillStyle=rgba(i%3?p.ink:p.mark,.08+r()*.14);c.fillRect(x,y,length,.7+r()*.7);
  }
 }
 const shadeBorder=c.createRadialGradient(mid,top+depth*.44,screen*.12,mid,top+depth*.44,Math.max(width,height)*.73);
 shadeBorder.addColorStop(0,rgba(p.ink,0));shadeBorder.addColorStop(.67,rgba(p.ink,.12));shadeBorder.addColorStop(1,rgba(p.ink,.57));
 c.fillStyle=shadeBorder;c.fillRect(0,0,width,height);

 // A short run of stepping stones grounds the entrance beside the tee.
 const [tx,ty]=h.tee;
 let entryY=ty+1;
 while(playable(tAt(h,tx,entryY)))entryY++;
 for(let i=0;i<6;i++){
  const u=tx+.5+Math.sin(i*.49)*.35,v=entryY+.25+i*.31;
  if(tAt(h,Math.floor(u),Math.floor(v))!=='.')continue;
  const [x,y]=view.screenOf(u,v),size=view.cs*(.22+r()*.05),opacity=.73-i*.08;
  ell(c,x+size*.17,y+size*.19,size,size*.36,rgba(p.ink,opacity*.49),null);
  ell(c,x,y,size*.91,size*.33,rgba(mix(p.cap,p.stone,.35+r()*.34),opacity),null);
  ell(c,x-size*.16,y-size*.09,size*.58,size*.14,rgba(p.mark,opacity*.35),null);
 }

 const plants=[];
 const distant=art?.naturalWidth?0:15;
 for(let i=0;i<distant+13;i++){
  const bank=i<distant;
  const x=bank?r()*width:left-pad+(span+pad*2)*r();
  const y=bank?(i%2?top-pad*(.5+r()*1.5):bottom+pad*(.35+r()*.68)):top-pad+(depth+pad*2)*r();
  const [u,v]=view.cellAt(x,y),a=Math.floor(u),b=Math.floor(v);
  if(y<57||y>height-36||x<7||x>width-7||tAt(h,a,b)!=='.')continue;
  const near=DIRS.some(([dx,dy])=>playable(tAt(h,a+dx,b+dy)));
  if(near&&bank)continue;
  if(!bank&&i%3===0&&near)continue;
  const size=clamp(view.cs*(bank?.90+r()*.63:.16+r()*.26),5,53);
  plants.push({x,y,size,bank});
 }
 plants.sort((a,b)=>a.y-b.y);
 for(const {x,y,size,bank} of plants){
  const dark=rgba(p.ink,bank?.30:.22);
  ell(c,x+size*.32,y+size*.10,size*.80,size*.26,dark,null);
  if(bank&&paintResortSprite(c,resortDetail(h.theme),x,y,size*1.43,size*1.4))continue;
  const tone=mix(p.stone,p.land,r()*.68);
  for(let i=0;i<3;i++){
   const a=x+(i-1)*size*.36,b=y-r()*size*.16,k=size*(.19+r()*.22);
   ell(c,a,b,k,k*.60,toyboxFace(c,[a,b-k],[a+k,b+k],tone,.28),null);
   if(p.ground==='garden'||p.ground==='forest')ell(c,a-k*.27,b-k*.32,k*.44,k*.27,i%2?mix(p.cap,p.land,.44):p.land,null);
  }
 }
}
function paintResortSurfaces(c,h,cs){
 const p=RESORT[h.theme],g=THEMES[h.theme].golf;
 const random=mulberry32(hashStr(h.t+h.theme));
 c.save();c.scale(cs,cs);c.lineCap='round';c.lineWidth=.027;
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){
  const tile=tAt(h,x,y);
  if(!playable(tile))continue;
  if(tile==='s'||tile==='i'||tile==='h'){
   const isWater=tile==='h'&&g.haz==='water',isLava=tile==='h'&&g.haz==='lava';
   const light=tile==='s'?p.trim:tile==='h'?HAZ_COL[g.haz][2]:p.mark;
   c.strokeStyle=rgba(light,isWater?.75:.46);
   for(let i=0;i<4;i++){
    const sx=x+.13+random()*.25,sy=y+.19+i*.20;
    c.beginPath();c.moveTo(sx,sy);
    if(isLava){c.lineTo(sx+.11,sy+.07);c.lineTo(sx+.23,sy-.025);c.lineTo(sx+.44,sy+.032);}
    else if(tile==='i')c.lineTo(sx+.37,sy-.12);
    else c.quadraticCurveTo(sx+.24,sy-.08,sx+.45,sy-.015);
    c.stroke();
   }
   continue;
  }
  if(SLOPE_DIR[tile])continue;
  const sides=DIRS.filter(([dx,dy])=>!playable(tAt(h,x+dx,y+dy)));
  for(const [dx,dy] of sides){
   const sx=x+.5+dx*.34,sy=y+.5+dy*.34;
   c.strokeStyle=rgba(p.mark,.36);c.beginPath();
   if(p.ground==='orbit'||p.ground==='rock'){
    c.moveTo(sx-dy*.25,sy-dx*.25);c.lineTo(sx-dy*.09,sy-dx*.09);
    c.moveTo(sx+dy*.09,sy+dx*.09);c.lineTo(sx+dy*.25,sy+dx*.25);
   }else if(p.ground==='water'||p.ground==='dunes'){
    for(const f of [-.28,0,.28]){
     c.moveTo(sx+dy*f-dx*.06,sy+dx*f-dy*.06);
     c.lineTo(sx+dy*f+dx*.075,sy+dx*f+dy*.075);
    }
   }else{
    for(const f of [-.22,.22])c.ellipse(sx+dy*f,sy+dx*f,.048,.03,0,0,TAU);
   }
   c.stroke();
  }
  const sx=x+.12+random()*.73,sy=y+.12+random()*.73;
  c.strokeStyle=rgba(p.ink,.22);c.beginPath();c.moveTo(sx,sy);
  c.lineTo(sx+.08,sy-.02);c.stroke();
 }
 c.restore();
}
function holeScenicEdges(h){
 const edges=[];
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){
  if(!playable(tAt(h,x,y)))continue;
  if(!playable(tAt(h,x,y-1)))edges.push([x,y,x+1,y,0,-1]);
  if(!playable(tAt(h,x+1,y)))edges.push([x+1,y,x+1,y+1,1,0]);
  if(!playable(tAt(h,x,y+1)))edges.push([x,y+1,x+1,y+1,0,1]);
  if(!playable(tAt(h,x-1,y)))edges.push([x,y,x,y+1,-1,0]);
 }
 return edges;
}
function traceScenicEdge(c,cs,edges){
 c.beginPath();
 for(const [x,y,ex,ey] of edges){c.moveTo(x*cs,y*cs);c.lineTo(ex*cs,ey*cs);}
}
function paintScenicBase(c,h,cs,edges){
 const p=RESORT[h.theme],g=THEMES[h.theme].golf;
 c.lineCap='round';c.lineJoin='round';
 // A planted fringe softens the earth around the exact edge of playable ground.
 traceScenicEdge(c,cs,edges);
 c.strokeStyle=rgba(p.ink,.2);c.lineWidth=cs*.83;c.stroke();
 c.strokeStyle=rgba(mix(p.stone,p.land,.55),.52);c.lineWidth=cs*.65;c.stroke();
 c.strokeStyle=mix(g.felt,p.ink,.44);c.lineWidth=cs*.29;c.stroke();
}
function paintScenicCurb(c,h,cs,edges){
 const p=RESORT[h.theme];
 c.lineCap='round';c.lineJoin='round';
 traceScenicEdge(c,cs,edges);
 c.strokeStyle=rgba(p.ink,.79);c.lineWidth=Math.max(1.5,cs*.103);c.stroke();
 c.strokeStyle=mix(p.stone,p.cap,.42);c.lineWidth=Math.max(1,cs*.067);c.stroke();
 c.strokeStyle=rgba(p.mark,.58);c.lineWidth=Math.max(.65,cs*.026);c.stroke();
}
