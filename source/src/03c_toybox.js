/* ============================== TOYBOX MATERIALS ============================== */
const TOYBOX={
 classic:{sky:'#b8ebc8',floor:'#5baf8d',light:'#fff3cf',trim:'#e98d68',deep:'#26745d'},
 pirate:{sky:'#fde6ac',floor:'#bbd393',light:'#fff4c9',trim:'#eb9860',deep:'#206d67'},
 volcano:{sky:'#ce9386',floor:'#573f55',light:'#ffe2a1',trim:'#fb843b',deep:'#34243a'},
 space:{sky:'#6265b1',floor:'#262b60',light:'#c0efff',trim:'#a58eff',deep:'#26254b'},
 west:{sky:'#ffdfaa',floor:'#d59d66',light:'#fff4cf',trim:'#e08055',deep:'#9c5b47'},
 arctic:{sky:'#e5fbfd',floor:'#a5cedb',light:'#fffffb',trim:'#79c9ed',deep:'#48769a'},
 fantasy:{sky:'#f4dfee',floor:'#84bd99',light:'#fff3d6',trim:'#bd85de',deep:'#596aa3'},
 dino:{sky:'#a8d7a1',floor:'#3d8e73',light:'#fbe1a5',trim:'#ecab62',deep:'#266354'},
};
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const motionEnabled=()=>!motionPreference.matches&&park?.settings.motion!==false;
function toyboxFace(c,from,to,color,amount=.15){
 const g=c.createLinearGradient(from[0],from[1],to[0],to[1]);
 g.addColorStop(0,shade(color,amount));
 g.addColorStop(.58,color);
 g.addColorStop(1,shade(color,-amount));
 return g;
}
function drawAttraction(c,h,cs,margin){
 const theme=TOYBOX[h.theme]||TOYBOX.classic,W=GW*cs,H=GH*cs;
 const r=mulberry32(hashStr(h.theme)+99),bg=c.createLinearGradient(0,-margin,W*.32,H+margin);
 bg.addColorStop(0,theme.sky);bg.addColorStop(.4,theme.floor);bg.addColorStop(1,theme.deep);
 c.fillStyle=bg;c.fillRect(-margin,-margin,W+margin*2,H+margin*2);
 for(let row=0;row<3;row++){
  const y=H*(.12+row*.29),x=W*(row%2?.86:.18),size=W*(.38+row*.04);
  ell(c,x,y,size,size*.3,rgba(row%2?theme.light:theme.deep,.11),null);
 }
 for(let i=0;i<49;i++){
  const x=(-2+r()*(GW+4))*cs,y=(-1.5+r()*(GH+3))*cs;
  if(tAt(h,Math.floor(x/cs),Math.floor(y/cs))!=='.')continue;
  ell(c,x,y,cs*(.04+r()*.09),cs*.028,rgba(i%3?theme.light:theme.deep,.26),null);
 }
 let left=GW,right=0,top=GH,bottom=0;
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){
  if(tAt(h,x,y)==='.')continue;
  left=Math.min(left,x);right=Math.max(right,x+1);top=Math.min(top,y);bottom=Math.max(bottom,y+1);
 }
 const place=(x,y,scale,flip)=>{
  c.save();c.translate(x*cs,y*cs);c.scale(flip*scale*cs/32,scale*cs/32);attractionLandmark(c,h.theme,theme);c.restore();
 };
 if(right>left){
  const center=(left+right)/2,span=right-left;
  place(center+Math.min(span*.22,1.5),top-.47,1.04,1);
  place(center-Math.min(span*.24,1.5),bottom+1.7,.74,-1);
 }
}
function attractionLandmark(c,id,p){
 const pl=(pts,fill,line)=>poly(c,pts,fill,line===undefined?rgba(p.deep,.66):line,.9);
 ell(c,0,2,28,7,rgba(p.deep,.34),null);
 switch(id){
  case'pirate':
   pl([[-28,-7],[-20,3],[11,4],[26,-7]],p.deep);
   pl([[-23,-9],[-16,-2],[15,-2],[23,-10]],'#9e6240');
   pole(c,-3,-6,37,p.deep,2);
   pl([[-1,-40],[18,-19],[-1,-15]],p.light);
   pl([[-5,-34],[-19,-17],[-5,-15]],'#fa8360');
   break;
  case'volcano':
   pl([[-27,0],[-12,-27],[-5,-32],[9,-28],[27,0]],'#5c5068');
   pl([[-13,-25],[-5,-32],[9,-28],[4,-20],[-1,-15],[3,-5],[-4,-1],[-9,-12],[-7,-20]],'#fc8141');
   pl([[-6,-27],[1,-29],[7,-27],[2,-23]],p.light,null);
   rockBlob(c,19,0,8,6,p.trim,7);
   break;
  case'space':
   ell(c,0,-19,28,8,p.trim,p.deep);
   sphere(c,0,-20,18,'#70c1f2');
   c.strokeStyle=p.light;c.lineWidth=2;c.beginPath();c.ellipse(0,-19,28,8,-.24,.03,Math.PI+.37);c.stroke();
   sparkle(c,-24,-40,3,p.light);sparkle(c,23,-37,4,p.light);
   break;
  case'west':
   pl([[-27,0],[-18,-17],[-14,-31],[2,-32],[6,-24],[13,-22],[25,0]],'#c87656');
   pl([[-18,-17],[14,-21],[17,-16],[-20,-11]],p.light,null);
   pl([[-25,-5],[21,-9],[25,0],[-27,0]],p.deep,null);
   break;
  case'arctic':
   crystalShard(c,-10,0,11,31,'#9eddf9',-.14);crystalShard(c,10,0,10,38,'#6eb9e6',.22);
   crystalShard(c,1,3,7,22,'#c3f1ff',.03);
   break;
  case'fantasy':
   for(const [x,w,h] of [[-19,12,24],[1,18,34],[19,12,22]]){
    rr(c,x-w/2,-h,w,h,2);fillStroke(c,p.light,p.deep);
    pl([[x-w/2-2,-h],[x,-h-13],[x+w/2+2,-h]],p.trim);
    rr(c,x-2,-h+5,4,8,2);c.fillStyle=p.deep;c.fill();
   }
   break;
  case'dino':
   rockBlob(c,0,1,23,15,'#c99f71',41);
   c.strokeStyle=p.light;c.lineWidth=2;c.beginPath();
   for(let i=0;i<29;i++){const a=i*.23,r=1.4+i*.34;c.lineTo(-3+Math.cos(a)*r,-8+Math.sin(a)*r*.7);}c.stroke();
   leaf(c,11,-2,-1.2,17,p.floor,.06,3);leaf(c,11,-7,-.4,17,p.floor,.1,3);
   break;
  default:
   rr(c,-19,-23,38,24,3);fillStroke(c,p.light,p.deep);
   pl([[-23,-21],[-16,-35],[16,-35],[23,-21]],p.trim);
   rr(c,-5,-18,10,19,3);fillStroke(c,p.deep,null);
   for(const x of [-14,7]){rr(c,x,-17,7,7,2);fillStroke(c,'#b9e9e1',p.deep,.6);}
   break;
 }
}
