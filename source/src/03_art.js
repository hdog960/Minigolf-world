/* ============================== ISO KIT ============================== */
const TW=64,TH=32,HW=32,HH=16,SQ2=Math.SQRT2;
function P(u,v,z=0){return[(u-v)*HW,(u+v)*HH-z];}
const OUT='rgba(37,44,42,.58)';
function tracePts(c,pts){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();}
function poly(c,pts,fill,stroke=OUT,lw=1){tracePts(c,pts);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.lineJoin='round';c.stroke();}}
function quad(c,u,v,du,dv,z,fill,stroke=OUT){poly(c,[P(u,v,z),P(u+du,v,z),P(u+du,v+dv,z),P(u,v+dv,z)],fill,stroke);}
function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function fillStroke(c,fill,stroke=OUT,lw=1){if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.lineJoin='round';c.stroke();}}
function box(c,u,v,du,dv,z0,h,base,o={}){
 const s=o.stroke===undefined?OUT:o.stroke,L=o.left||base,R=o.right||shade(base,-.24),T=o.top||shade(base,.16);
 const left=[P(u,v+dv,z0+h),P(u+du,v+dv,z0+h),P(u+du,v+dv,z0),P(u,v+dv,z0)];
 const right=[P(u+du,v,z0+h),P(u+du,v+dv,z0+h),P(u+du,v+dv,z0),P(u+du,v,z0)];
 const top=[P(u,v,z0+h),P(u+du,v,z0+h),P(u+du,v+dv,z0+h),P(u,v+dv,z0+h)];
 const face=(pts,color,amt)=>typeof color==='string'&&/^#[0-9a-f]{3,6}$/i.test(color)?
  toyboxFace(c,pts[0],pts[2],color,amt):color;
 poly(c,left,face(left,L,.11),s);
 poly(c,right,face(right,R,.13),s);
 if(!o.noTop)poly(c,top,face(top,T,.17),s);
 if(h>9&&s&&typeof T==='string'&&T.startsWith('#')){
  c.beginPath();c.moveTo(...left[0]);c.lineTo(...left[1]);c.lineTo(...right[0]);
  c.strokeStyle=rgba(shade(T,.5),.71);c.lineWidth=1;c.stroke();
 }
}
function prism(c,pts,z0,h,base,o={}){
 const n=pts.length;let cu=0,cv=0;for(const p of pts){cu+=p[0];cv+=p[1];}cu/=n;cv/=n;
 const faces=[];
 for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];let nu=b[1]-a[1],nv=-(b[0]-a[0]);const mu=(a[0]+b[0])/2,mv=(a[1]+b[1])/2;
  if(nu*(mu-cu)+nv*(mv-cv)<0){nu=-nu;nv=-nv;}if(nu+nv<=0.0001)continue;
  const k=(nv-nu)/(Math.abs(nu)+Math.abs(nv)+1e-6);faces.push({a,b,d:mu+mv,col:shade(base,-.12+.12*k)});}
 faces.sort((x,y)=>x.d-y.d);
 for(const f of faces)poly(c,[P(f.a[0],f.a[1],z0+h),P(f.b[0],f.b[1],z0+h),P(f.b[0],f.b[1],z0),P(f.a[0],f.a[1],z0)],f.col,o.stroke===undefined?OUT:o.stroke);
 if(!o.noTop)poly(c,pts.map(p=>P(p[0],p[1],z0+h)),o.top||shade(base,.16),o.stroke===undefined?OUT:o.stroke);
}
function ngon(cu,cv,r,n,rot=0){const a=[];for(let i=0;i<n;i++){const t=rot+i/n*TAU;a.push([cu+Math.cos(t)*r,cv+Math.sin(t)*r]);}return a;}
function cyl(c,cu,cv,r,z0,h,base,o={}){
 const[x,y0]=P(cu,cv,z0),y1=y0-h,rx=r*HW*SQ2,ry=r*HH*SQ2;
 const g=c.createLinearGradient(x-rx,0,x+rx,0);g.addColorStop(0,shade(base,.1));g.addColorStop(.4,base);g.addColorStop(1,shade(base,-.32));
 c.beginPath();c.moveTo(x-rx,y1);c.lineTo(x-rx,y0);c.ellipse(x,y0,rx,ry,0,Math.PI,0,true);c.lineTo(x+rx,y1);c.ellipse(x,y1,rx,ry,0,0,Math.PI,false);c.closePath();
 fillStroke(c,g,o.stroke===undefined?OUT:o.stroke);
 if(!o.noTop){c.beginPath();c.ellipse(x,y1,rx,ry,0,0,TAU);fillStroke(c,o.top||shade(base,.18),o.stroke===undefined?OUT:o.stroke);}
 return[x,y1,rx,ry];
}
function cone(c,cu,cv,r,z0,h,base,o={}){
 const[x,y0]=P(cu,cv,z0),rx=r*HW*SQ2,ry=r*HH*SQ2;
 const g=c.createLinearGradient(x-rx,0,x+rx,0);g.addColorStop(0,shade(base,.12));g.addColorStop(.45,base);g.addColorStop(1,shade(base,-.34));
 c.beginPath();c.moveTo(x-rx,y0);c.ellipse(x,y0,rx,ry,0,Math.PI,0,true);c.lineTo(x,y0-h);c.closePath();fillStroke(c,g,o.stroke===undefined?OUT:o.stroke);
 return[x,y0-h];
}
function sphere(c,x,y,r,base,o={}){
 const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,shade(base,.45));g.addColorStop(.5,base);g.addColorStop(1,shade(base,-.35));
 c.beginPath();c.arc(x,y,r,0,TAU);fillStroke(c,g,o.stroke===undefined?OUT:o.stroke);
}
function ell(c,x,y,rx,ry,fill,stroke=OUT,lw=1){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);fillStroke(c,fill,stroke,lw);}
function shadowE(c,cu,cv,r,a=.24){const[x,y]=P(cu,cv);c.beginPath();c.ellipse(x,y,r*HW*SQ2,r*HH*SQ2,0,0,TAU);c.fillStyle=`rgba(10,20,10,${a})`;c.fill();}
function blobUnion(c,circ,fill,lw=2.2,stroke=OUT){c.lineWidth=lw;c.strokeStyle=stroke;for(const[x,y,r]of circ){c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();}c.fillStyle=fill;for(const[x,y,r]of circ){c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}}
function blobFill(c,circ,fill){c.fillStyle=fill;for(const[x,y,r]of circ){c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}}
function roofGable(c,u,v,du,dv,z0,rise,col,axis='u',wall=null){
 if(axis==='u'){const m=v+dv/2;
  if(wall)poly(c,[P(u+du,v,z0),P(u+du,v+dv,z0),P(u+du,m,z0+rise)],wall);
  poly(c,[P(u,v,z0),P(u+du,v,z0),P(u+du,m,z0+rise),P(u,m,z0+rise)],shade(col,.1));
  poly(c,[P(u,v+dv,z0),P(u+du,v+dv,z0),P(u+du,m,z0+rise),P(u,m,z0+rise)],col);
 }else{const m=u+du/2;
  if(wall)poly(c,[P(u,v+dv,z0),P(u+du,v+dv,z0),P(m,v+dv,z0+rise)],wall);
  poly(c,[P(u,v,z0),P(u,v+dv,z0),P(m,v+dv,z0+rise),P(m,v,z0+rise)],shade(col,.1));
  poly(c,[P(u+du,v,z0),P(u+du,v+dv,z0),P(m,v+dv,z0+rise),P(m,v,z0+rise)],shade(col,-.2));
 }
}
function roofPyr(c,u,v,du,dv,z0,rise,col){const a=P(u+du/2,v+dv/2,z0+rise);
 poly(c,[P(u,v+dv,z0),P(u+du,v+dv,z0),a],col);poly(c,[P(u+du,v,z0),P(u+du,v+dv,z0),a],shade(col,-.22));}
function trunk(c,x,y,w,h,col='#7a4b2b'){rr(c,x-w/2,y-h,w,h,w/2);fillStroke(c,col);c.fillStyle=shade(col,.18);c.fillRect(x-w/2+1,y-h+2,w*.3,h-4);}
function pole(c,x,y,h,col='#3b3b45',w=2.6){c.fillStyle=OUT;c.fillRect(x-w/2-.6,y-h-.6,w+1.2,h+1.2);c.fillStyle=col;c.fillRect(x-w/2,y-h,w,h);c.fillStyle=shade(col,.3);c.fillRect(x-w/2,y-h,w*.35,h);}
function leaf(c,x,y,a,len,col,droop=.35,wid=4.5){
 const ex=x+Math.cos(a)*len,ey=y+Math.sin(a)*len*.55+len*droop,cx=x+Math.cos(a)*len*.5,cy=y+Math.sin(a)*len*.3-len*.12;
 const nx=-Math.sin(a)*wid,ny=Math.cos(a)*wid*.7;
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(cx+nx,cy+ny,ex,ey);c.quadraticCurveTo(cx-nx,cy-ny,x,y);fillStroke(c,col,OUT,.9);
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(cx,cy,ex,ey);c.strokeStyle=shade(col,-.3);c.lineWidth=.8;c.stroke();
}
const FONT_D='"Lilita One", "Arial Rounded MT Bold", "Trebuchet MS", sans-serif';
function txt(c,s,x,y,size,fill='#fff',stroke=null){c.font=`${size}px ${FONT_D}`;c.textAlign='center';c.textBaseline='middle';if(stroke){c.lineWidth=size*.22;c.strokeStyle=stroke;c.lineJoin='round';c.strokeText(s,x,y);}c.fillStyle=fill;c.fillText(s,x,y);}
function sparkle(c,x,y,r,col='#fff'){c.fillStyle=col;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.25,y-r*.25);c.lineTo(x+r,y);c.lineTo(x+r*.25,y+r*.25);c.lineTo(x,y+r);c.lineTo(x-r*.25,y+r*.25);c.lineTo(x-r,y);c.lineTo(x-r*.25,y-r*.25);c.closePath();c.fill();}
function crystalShard(c,x,y,w,h,col,tilt=0){c.save();c.translate(x,y);c.rotate(tilt);
 poly(c,[[0,-h],[w,-h*.72],[w,-h*.15],[0,0],[-w,-h*.15],[-w,-h*.72]],col);
 poly(c,[[0,-h],[w,-h*.72],[w,-h*.15],[0,0]],shade(col,-.22),null);
 poly(c,[[0,-h],[-w*.45,-h*.75],[-w*.45,-h*.25],[0,-h*.1]],shade(col,.35),null);c.restore();}
function rockBlob(c,x,y,rx,ry,col,seed){const r=mulberry32(seed|0);const pts=[];const n=9;for(let i=0;i<n;i++){const t=Math.PI+i/(n-1)*Math.PI;const k=.78+r()*.28;pts.push([x+Math.cos(t)*rx*k,y+Math.sin(t)*ry*k*1.5]);}
 pts.push([x+rx*.9,y+ry*.25],[x,y+ry*.45],[x-rx*.9,y+ry*.25]);poly(c,pts,col);
 poly(c,[pts[2],pts[3],pts[4],[x,y-ry*.2],[x-rx*.3,y]],shade(col,.18),null);
 poly(c,[pts[6],pts[7],[x+rx*.9,y+ry*.25],[x+rx*.2,y+ry*.1]],shade(col,-.2),null);}

/* ============================== OBJECT ART ============================== */
const ART={};
function treeArt(c,cu,cv,s,L,v){shadowE(c,cu,cv,.42*s,.2);const[x,y]=P(cu,cv);
 c.fillStyle='rgba(60,35,15,.5)';c.beginPath();c.ellipse(x,y,4.4*s,1.6*s,0,0,TAU);c.fill();trunk(c,x,y,4.6*s,22*s,'#7a4b2b');
 c.strokeStyle='#6a3f22';c.lineWidth=1.6*s;c.lineCap='round';c.beginPath();c.moveTo(x,y-16*s);c.lineTo(x-5*s,y-24*s);c.moveTo(x+.5,y-18*s);c.lineTo(x+5*s,y-25*s);c.stroke();
 const D=shade(L,-.22),M=L,H=shade(L,.22),HH=shade(L,.42);
 const cl=[[x-9*s,y-28*s,10.5*s],[x+9*s,y-29*s,10.5*s],[x,y-41*s,12*s],[x+1,y-26*s,9.5*s],[x-4*s,y-36*s,9*s],[x+6*s,y-37*s,8.5*s]];
 blobUnion(c,cl,D,2.2);blobFill(c,cl.map(([a,b,r])=>[a-r*.12,b-r*.16,r*.84]),M);
 blobFill(c,[[x-9*s,y-31*s,5.6*s],[x-2*s,y-44*s,6.4*s],[x+6*s,y-39*s,4.6*s],[x-6*s,y-38*s,4.2*s]],H);
 blobFill(c,[[x-10*s,y-33*s,2.4*s],[x-3*s,y-47*s,2.8*s],[x+5*s,y-41*s,2*s]],HH);
 const r=mulberry32(v*31+7);c.fillStyle=rgba(shade(L,-.4),.35);for(let i=0;i<10;i++){c.beginPath();c.arc(x-12*s+r()*24*s,y-24*s-r()*22*s,1.1*s,0,TAU);c.fill();}
 if(v===3){const fc=['#ff7a8c','#fff2a8'];for(let i=0;i<7;i++){c.fillStyle=fc[i%2];c.beginPath();c.arc(x-11*s+r()*22*s,y-27*s-r()*20*s,1.3*s,0,TAU);c.fill();}}}
function pineArt(c,cu,cv,H,col,snow){shadowE(c,cu,cv,.34,.22);const[x,y]=P(cu,cv);trunk(c,x,y,4,10,'#6b4226');
 for(let i=0;i<3;i++){const w=17-i*4.2,base=y-7-i*H*.21,top=base-H*.36;
  poly(c,[[x-w,base],[x,top],[x+w,base]],col);poly(c,[[x,top],[x+w,base],[x,base]],shade(col,-.2),null);
  if(snow)poly(c,[[x-w*.62,base-H*.13],[x,top+1],[x+w*.62,base-H*.13],[x+w*.3,base-H*.09],[x+w*.05,base-H*.14],[x-w*.25,base-H*.08]],'#f6fbff',null);}}
function palmArt(c,cu,cv,H,lean,frond){shadowE(c,cu,cv,.5,.2);const[x,y]=P(cu,cv);const tx=x+lean,ty=y-H;
 c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-lean*.3,y-H*.55,tx,ty);c.strokeStyle=OUT;c.lineWidth=8;c.stroke();
 c.strokeStyle='#b07a42';c.lineWidth=6;c.stroke();c.strokeStyle='#d29a5c';c.lineWidth=2;c.beginPath();c.moveTo(x-1.5,y);c.quadraticCurveTo(x-lean*.3-1.5,y-H*.55,tx-1.5,ty);c.stroke();
 for(let i=1;i<9;i++){const t=i/9,px=(1-t)*(1-t)*x+2*(1-t)*t*(x-lean*.3)+t*t*tx,py=(1-t)*(1-t)*y+2*(1-t)*t*(y-H*.55)+t*t*ty;c.strokeStyle='#7d5128';c.lineWidth=1;c.beginPath();c.moveTo(px-3,py+1);c.lineTo(px+3,py-1);c.stroke();}
 const angs=[-2.9,-2.3,-1.6,-.95,-.3,.35,2.2];for(const a of angs)leaf(c,tx,ty,a,25,a<-1.2&&a>-2?shade(frond,.12):frond,.38,5);
 leaf(c,tx,ty,1.2,20,shade(frond,-.12),.5,4.5);leaf(c,tx,ty,2.7,20,shade(frond,-.12),.5,4.5);
 sphere(c,tx-3,ty+4,3,'#6b4423');sphere(c,tx+3,ty+5,3,'#6b4423');sphere(c,tx,ty+7,3,'#5a3a1d');}
function flame(c,x,y,s=1){c.beginPath();c.moveTo(x,y-14*s);c.bezierCurveTo(x+7*s,y-6*s,x+6*s,y+1*s,x,y+1*s);c.bezierCurveTo(x-6*s,y+1*s,x-7*s,y-6*s,x,y-14*s);fillStroke(c,'#ff7a1a','rgba(120,30,0,.5)');
 c.beginPath();c.moveTo(x,y-9*s);c.bezierCurveTo(x+4*s,y-4*s,x+3*s,y,x,y);c.bezierCurveTo(x-3*s,y,x-4*s,y-4*s,x,y-9*s);c.fillStyle='#ffe066';c.fill();}
function bambooPole(c,x,y,h){c.fillStyle=OUT;c.fillRect(x-2.6,y-h-.5,5.2,h+.5);c.fillStyle='#c9a45c';c.fillRect(x-2,y-h,4,h);c.fillStyle='#e8c97e';c.fillRect(x-2,y-h,1.4,h);for(let k=y-8;k>y-h;k-=9){c.fillStyle='#8a6a32';c.fillRect(x-2.4,k,4.8,1.3);}}
function torchArt(c,cu,cv,bamboo){shadowE(c,cu,cv,.18,.2);const[x,y]=P(cu,cv);bambooPole(c,x,y,40);
 c.beginPath();c.moveTo(x-5,y-40);c.lineTo(x+5,y-40);c.lineTo(x+3.5,y-46);c.lineTo(x-3.5,y-46);c.closePath();fillStroke(c,bamboo?'#6e5a2a':'#3a2a1c');flame(c,x,y-47,1);}
function signBoard(c,x,y,w,h,label,bg,fg='#fff',size=9){rr(c,x-w/2,y-h/2,w,h,3);fillStroke(c,bg);rr(c,x-w/2+1.5,y-h/2+1.5,w-3,h-3,2);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;c.stroke();txt(c,label,x,y+.5,size,fg,'rgba(0,0,0,.45)');}

ART.tree=(c,o)=>treeArt(c,.5,.5,1,['#4fb043','#46a43c','#5bbd4b','#3f9a37'][o.v%4],o.v%4);
ART.bush=(c,o)=>{shadowE(c,.5,.5,.38,.18);const[x,y]=P(.5,.5);const G=['#4cae40','#43a23a','#58bb4a','#3c9636'][o.v%4];const cl=[[x-6,y-7,7],[x+6,y-7,7],[x,y-12,8],[x,y-5,7]];blobUnion(c,cl,shade(G,-.2),2);blobFill(c,cl.map(([a,b,r])=>[a-1,b-1.2,r*.82]),G);blobFill(c,[[x-5,y-11,3.4],[x+2,y-15,3.6]],shade(G,.24));
 if(o.v%2===0){const fc=o.v===0?'#ff6f91':'#ffe066';c.fillStyle=fc;for(const[dx,dy]of[[-7,-8],[-2,-14],[4,-10],[7,-6],[0,-7],[-4,-4]]){c.beginPath();c.arc(x+dx,y+dy,1.4,0,TAU);c.fill();}}};
ART.pine=(c,o)=>pineArt(c,.5,.5,58,['#2f8a4a','#2a7f43','#35924f'][o.v%3],false);
ART.flowers=(c,o)=>{box(c,.14,.14,.72,.72,0,7,'#9a6438');quad(c,.19,.19,.62,.62,7,'#5d3c24');
 const r=mulberry32(o.v*97+5),cols=['#ff5f8a','#ffd84a','#ffffff','#b56bff','#ff8c3a','#ff4d4d'];
 for(let i=0;i<16;i++){const[x,y]=P(.24+r()*.52,.24+r()*.52,7);c.fillStyle='#3f9a37';c.beginPath();c.arc(x,y,2.6,0,TAU);c.fill();}
 for(let i=0;i<14;i++){const[x,y]=P(.24+r()*.52,.24+r()*.52,9);const col=cols[Math.floor(r()*cols.length)];c.fillStyle=col;for(let k=0;k<5;k++){const a=k/5*TAU;c.beginPath();c.arc(x+Math.cos(a)*1.6,y+Math.sin(a)*1.1,1.3,0,TAU);c.fill();}c.fillStyle='#ffe066';c.beginPath();c.arc(x,y,.9,0,TAU);c.fill();}};
ART.hedge=(c,o)=>{shadowE(c,.5,.5,.5,.2);const G=['#3f9a37','#3a9333','#46a23d'][o.v%3],T=shade(G,.2);
 box(c,.08,.08,.84,.84,0,15,G,{top:T,stroke:'rgba(20,60,20,.6)'});const r=mulberry32(o.v*7+11);
 for(let i=0;i<30;i++){const f=r();let pt;if(f<.4)pt=P(.12+r()*.76,.12+r()*.76,15);else if(f<.7)pt=P(.1+r()*.82,.92,2+r()*12);else pt=P(.92,.1+r()*.82,2+r()*12);c.fillStyle=r()<.55?rgba(shade(G,.35),.6):rgba(shade(G,-.35),.5);c.beginPath();c.arc(pt[0],pt[1],1.3+r()*1.3,0,TAU);c.fill();}
 const[x,y]=P(.5,.5,15);c.fillStyle='rgba(255,255,255,.16)';c.beginPath();c.ellipse(x-4,y-1,11,4,0,0,TAU);c.fill();
 c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=1.2;const e1=P(.08,.92,15),e2=P(.92,.92,15),e3=P(.92,.08,15);c.beginPath();c.moveTo(e1[0],e1[1]);c.lineTo(e2[0],e2[1]);c.lineTo(e3[0],e3[1]);c.stroke();};
ART.trophy=(c,o)=>{shadowE(c,.5,.5,.3,.25);box(c,.26,.26,.48,.48,0,8,'#d8d0c2');box(c,.32,.32,.36,.36,8,12,'#efe9df');const[x,y]=P(.5,.5,20);sphere(c,x,y-11,11,'#ffcd38');
 c.fillStyle='rgba(150,100,0,.35)';for(const[dx,dy]of[[-4,-14],[1,-16],[5,-12],[-1,-10],[3,-7],[-5,-8],[0,-4]]){c.beginPath();c.arc(x+dx,y+dy,1.1,0,TAU);c.fill();}sparkle(c,x-5,y-17,3);};
ART.fountain=(c,o)=>{shadowE(c,1,1,.95,.2);const oct=ngon(1,1,.9,8,Math.PI/8);prism(c,oct,0,9,'#cfc6b6');
 const inner=ngon(1,1,.74,8,Math.PI/8);poly(c,inner.map(p=>P(p[0],p[1],8)),'#3d9be0',null);
 const[x,y]=P(1,1,8);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.2;for(let i=0;i<3;i++){c.beginPath();c.ellipse(x,y,14+i*9,6+i*4.5,0,0,TAU);c.stroke();}
 cyl(c,1,1,.13,8,22,'#e5ddcf');const[tx,ty]=P(1,1,30);ell(c,tx,ty,17,7,'#d9d0c0');ell(c,tx,ty-1,13,5,'#5fb4f0',null);
 c.strokeStyle='rgba(220,245,255,.9)';c.lineWidth=2;for(const s of[-1,1]){c.beginPath();c.moveTo(tx,ty-8);c.quadraticCurveTo(tx+s*14,ty-18,tx+s*20,ty+18);c.stroke();}
 cyl(c,1,1,.05,30,9,'#e5ddcf');c.beginPath();c.moveTo(tx,ty-9);c.lineTo(tx,ty-20);c.stroke();sparkle(c,tx+6,ty-14,3);};
ART.palm=(c,o)=>palmArt(c,.5,.5,[60,54,66,58][o.v%4],[10,-8,14,-12][o.v%4],['#3fae3a','#36a033','#48b843'][o.v%3]);
ART.pflag=(c,o)=>{shadowE(c,.5,.5,.2,.22);const[x,y]=P(.5,.5);pole(c,x,y,64,'#4a3424',3);sphere(c,x,y-66,2.8,'#ffcc33');
 const fx=x+1.5,fy=y-62;c.beginPath();c.moveTo(fx,fy);c.bezierCurveTo(fx+10,fy-5,fx+18,fy+4,fx+30,fy-1);c.lineTo(fx+30,fy+19);c.bezierCurveTo(fx+18,fy+24,fx+10,fy+15,fx,fy+20);c.closePath();fillStroke(c,'#1d1c24');
 const sx=fx+15,sy=fy+9;c.strokeStyle='#f4efe4';c.lineWidth=2;c.beginPath();c.moveTo(sx-6,sy-3);c.lineTo(sx+6,sy+7);c.moveTo(sx+6,sy-3);c.lineTo(sx-6,sy+7);c.stroke();
 c.fillStyle='#f4efe4';c.beginPath();c.arc(sx,sy,4.2,0,TAU);c.fill();c.fillRect(sx-2.5,sy+2,5,3);c.fillStyle='#1d1c24';c.beginPath();c.arc(sx-1.6,sy-.4,1.1,0,TAU);c.arc(sx+1.6,sy-.4,1.1,0,TAU);c.fill();};
ART.chest=(c,o)=>{shadowE(c,.5,.5,.38,.25);box(c,.22,.3,.56,.42,0,13,'#8b5a2b');
 poly(c,[P(.22,.3,13),P(.78,.3,13),P(.78,.26,27),P(.22,.26,27)],'#6f4520');poly(c,[P(.22,.26,27),P(.78,.26,27),P(.78,.3,29),P(.22,.3,29)],'#ffcc33');
 quad(c,.25,.33,.5,.36,13,'#ffcf3a');const r=mulberry32(4);for(let i=0;i<10;i++){const[x,y]=P(.3+r()*.4,.36+r()*.3,14+r()*3);sphere(c,x,y,2.4,'#ffd84a',{stroke:'rgba(140,90,0,.5)'});}
 for(const z of[3,10])poly(c,[P(.22,.72,z),P(.78,.72,z),P(.78,.72,z+1.6),P(.22,.72,z+1.6)],'#e8b52e',null);
 const[lx,ly]=P(.5,.72,8);c.fillStyle='#3a2410';rr(c,lx-2,ly-3,4,5,1);c.fill();const[sx,sy]=P(.4,.45,22);sparkle(c,sx,sy,4);};
ART.cannon=(c,o)=>{shadowE(c,.5,.5,.4,.24);box(c,.24,.38,.5,.26,3,8,'#7a4a24');
 for(const u of[.32,.66]){const[x,y]=P(u,.64,6);ell(c,x,y,5,5.5,'#4a2c14');ell(c,x,y,1.5,1.6,'#2a1a0c',null);}
 const[ax,ay]=P(.28,.5,15),[bx,by]=P(.92,.5,22);c.save();c.translate(ax,ay);c.rotate(Math.atan2(by-ay,bx-ax));const L=Math.hypot(bx-ax,by-ay);
 rr(c,-3,-6,L,12,6);fillStroke(c,'#2c2c34');c.fillStyle='#5a5a66';c.fillRect(2,-4.5,L-8,3);rr(c,L-6,-7,6,14,3);fillStroke(c,'#3a3a44');c.restore();
 for(const[u,v,z]of[[.18,.82,3],[.32,.86,3],[.24,.8,8]]){const[x,y]=P(u,v,z);sphere(c,x,y-3,3.4,'#2c2c34');}};
function barrelAt(c,cu,cv,z,r=.17,h=15){const[x,y1,rx,ry]=cyl(c,cu,cv,r,z,h,'#9a6234',{top:'#b8804a'});const[,y0]=P(cu,cv,z);
 c.strokeStyle='#4a3020';c.lineWidth=1.3;for(const hh of[3,h-3]){c.beginPath();c.ellipse(x,y0-hh,rx,ry,0,0,Math.PI);c.stroke();}c.beginPath();c.ellipse(x,y1,rx*.6,ry*.6,0,0,TAU);c.stroke();}
ART.barrels=(c,o)=>{shadowE(c,.5,.5,.45,.22);barrelAt(c,.35,.33,0);barrelAt(c,.68,.4,0);barrelAt(c,.4,.68,0);barrelAt(c,.48,.46,15,.16,14);};
ART.ship=(c,o)=>{shadowE(c,1.5,1.5,1.45,.2);
 const hull=[[.15,.85],[2.05,.62],[2.92,1.5],[2.05,2.38],[.15,2.15]];prism(c,hull,0,26,'#8a5a2e',{top:'#c9955a'});
 for(let i=1;i<4;i++){const z=i*6.5;c.strokeStyle='rgba(60,30,10,.55)';c.lineWidth=1;c.beginPath();const a=P(.15,2.15,z),b=P(2.05,2.38,z),d=P(2.92,1.5,z);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.stroke();}
 for(const u of[.6,1.1,1.6]){const[x,y]=P(u,2.18+u*.1,15);ell(c,x,y,2.6,2.6,'#2a1a0c');}
 box(c,.18,1.0,.55,1.0,26,14,'#7a4a24',{top:'#b8824a'});
 c.strokeStyle='#5a3a1a';c.lineWidth=1;for(let u=.4;u<2.6;u+=.22){const a=P(u,.9+Math.max(0,u-2.05)*1.0,26),b=P(u,2.1-Math.max(0,u-2.05)*1.0,26);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();}
 for(const[u,H,sw]of[[1.15,96,24],[2.0,78,19]]){const[x,y]=P(u,1.5,26);pole(c,x,y,H,'#5a3a1a',3.4);
  for(const[hh,ww]of[[H-14,sw],[H-44,sw*1.15]]){c.beginPath();c.moveTo(x-ww,y-hh);c.quadraticCurveTo(x,y-hh+6,x+ww,y-hh);c.lineTo(x+ww*.95,y-hh+24);c.quadraticCurveTo(x,y-hh+33,x-ww*.95,y-hh+24);c.closePath();fillStroke(c,'#f3ead6');}
  if(u<1.5){const sx=x,sy=y-H+44+14;c.fillStyle='#2a2a30';c.beginPath();c.arc(sx,sy,5.5,0,TAU);c.fill();c.fillRect(sx-3.5,sy+3,7,3);c.strokeStyle='#2a2a30';c.lineWidth=2;c.beginPath();c.moveTo(sx-8,sy+3);c.lineTo(sx+8,sy+10);c.moveTo(sx+8,sy+3);c.lineTo(sx-8,sy+10);c.stroke();}}
 const[fx,fy]=P(1.15,1.5,26+96);c.beginPath();c.moveTo(fx,fy);c.lineTo(fx+16,fy+3);c.lineTo(fx+12,fy+7);c.lineTo(fx+16,fy+11);c.lineTo(fx,fy+11);c.closePath();fillStroke(c,'#1d1c24');
 c.strokeStyle='rgba(60,40,20,.7)';c.lineWidth=.8;const top=P(1.15,1.5,26+96),bow=P(2.92,1.5,30),top2=P(2.0,1.5,26+78);c.beginPath();c.moveTo(top[0],top[1]);c.lineTo(top2[0],top2[1]);c.lineTo(bow[0],bow[1]);c.stroke();};
ART.tiki=(c,o)=>{shadowE(c,.5,.5,.3,.24);const cols=['#7a4a26','#9a643a','#6e4226'];
 for(let i=0;i<3;i++){const[x,y1]=cyl(c,.5,.5,.22,i*17,17,cols[i]);const yb=y1+17;const fy=yb-9;
  ell(c,x-5,fy-3,3.2,2.4,'#f6e9cf',OUT,.8);ell(c,x+5,fy-3,3.2,2.4,'#f6e9cf',OUT,.8);c.fillStyle='#1a1010';c.beginPath();c.arc(x-5,fy-3,1.3,0,TAU);c.arc(x+5,fy-3,1.3,0,TAU);c.fill();
  rr(c,x-6,fy+2,12,5,2);fillStroke(c,i===1?'#c0392b':'#2a1a10',OUT,.8);if(i!==1){c.fillStyle='#f6e9cf';for(let k=-4;k<=4;k+=2.6)c.fillRect(x+k-.8,fy+2.5,1.6,2);}
  c.strokeStyle=shade(cols[i],-.35);c.lineWidth=1.4;c.beginPath();c.moveTo(x-8,fy-7);c.lineTo(x-2,fy-6);c.moveTo(x+2,fy-6);c.lineTo(x+8,fy-7);c.stroke();}
 const[tx,ty]=P(.5,.5,51);for(const a of[-2.6,-2,-1.4,-.8,-.3])leaf(c,tx,ty,a,13,'#3fae3a',.15,3.5);};
ART.lavarock=(c,o)=>{shadowE(c,.5,.5,.42,.25);const[x,y]=P(.5,.5);rockBlob(c,x,y-2,18,11,'#3a3134',31+o.v);
 c.save();c.shadowColor='#ff7a1a';c.shadowBlur=6;c.strokeStyle='#ff8a2a';c.lineWidth=1.6;c.beginPath();c.moveTo(x-10,y-12);c.lineTo(x-4,y-8);c.lineTo(x-6,y-2);c.moveTo(x-4,y-8);c.lineTo(x+4,y-11);c.lineTo(x+9,y-5);c.moveTo(x+4,y-11);c.lineTo(x+2,y-17);c.stroke();c.restore();};
ART.obsidian=(c,o)=>{shadowE(c,.5,.5,.38,.25);const[x,y]=P(.5,.5);crystalShard(c,x-7,y,5,24,'#2a2433',-.25);crystalShard(c,x+7,y+1,5,20,'#2f2738',.3);crystalShard(c,x,y+2,6.5,34,'#221d2b',0);c.fillStyle='rgba(190,140,255,.6)';c.fillRect(x-2,y-28,1.2,14);};
ART.torch=(c,o)=>torchArt(c,.5,.5,false);
ART.btorch=(c,o)=>torchArt(c,.5,.5,true);
ART.fumarole=(c,o)=>{shadowE(c,.5,.5,.42,.2);const[x,y]=P(.5,.5);ell(c,x,y-1,20,10,'#4a4044');ell(c,x,y-2,12,6,'#d8c13a',null);ell(c,x,y-2,7,3.6,'#2a2224',null);
 const r=mulberry32(9);for(let i=0;i<8;i++){const a=i/8*TAU;rockBlob(c,x+Math.cos(a)*16,y+Math.sin(a)*8,5,3.2,'#5a4e52',i*7+r()*100);}};
ART.volcano=(c,o)=>{shadowE(c,1.5,1.5,1.45,.25);const[x,y]=P(1.5,1.5);
 c.beginPath();c.moveTo(x-74,y+4);c.quadraticCurveTo(x-40,y-30,x-16,y-92);c.lineTo(x+16,y-92);c.quadraticCurveTo(x+40,y-30,x+74,y+4);c.quadraticCurveTo(x,y+34,x-74,y+4);c.closePath();
 const g=c.createLinearGradient(x-74,0,x+74,0);g.addColorStop(0,'#6e5148');g.addColorStop(.45,'#5a4038');g.addColorStop(1,'#33241f');fillStroke(c,g);
 c.save();c.clip();c.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<5;i++){c.beginPath();c.ellipse(x-30+i*14,y-20-i*12,20,8,-.4,0,TAU);c.fill();}c.restore();
 c.save();c.shadowColor='#ff6a00';c.shadowBlur=10;
 for(const[sx,ex,ey]of[[-6,-34,-6],[4,10,10],[10,46,-2]]){c.beginPath();c.moveTo(x+sx-4,y-90);c.bezierCurveTo(x+sx-8,y-60,x+ex+6,y-30,x+ex,y+ey);c.lineTo(x+ex+8,y+ey-2);c.bezierCurveTo(x+ex+10,y-30,x+sx+2,y-60,x+sx+5,y-90);c.closePath();c.fillStyle='#ff6a1a';c.fill();}
 c.shadowBlur=0;for(const[sx,ex,ey]of[[-6,-34,-6],[4,10,10],[10,46,-2]]){c.beginPath();c.moveTo(x+sx-1,y-88);c.bezierCurveTo(x+sx-4,y-60,x+ex+7,y-30,x+ex+3,y+ey-1);c.strokeStyle='#ffd23a';c.lineWidth=2;c.stroke();}c.restore();
 ell(c,x,y-92,17,6,'#2a1a14');ell(c,x,y-92,12,4,'#ff8a1a',null);ell(c,x,y-92.5,6,2,'#ffe066',null);
 for(const[dx,dy,s]of[[-56,8,9],[50,10,8],[-20,22,7],[26,20,7]])rockBlob(c,x+dx,y+dy,s,s*.6,'#4a3d40',dx*3+dy);};
ART.rocket=(c,o)=>{shadowE(c,.5,.5,.42,.24);box(c,.12,.12,.76,.76,0,5,'#8a93a8');quad(c,.22,.22,.56,.56,5,'#ffd23a',null);
 const[x,y0]=P(.5,.5,5);for(const dx of[-12,12]){c.beginPath();c.moveTo(x+dx*.5,y0-8);c.lineTo(x+dx,y0+2);c.lineTo(x+dx,y0-6);c.lineTo(x+dx*.5,y0-24);c.closePath();fillStroke(c,'#e2463c');}
 cyl(c,.5,.5,.15,5,58,'#f2f4f8',{noTop:true});cone(c,.5,.5,.15,63,22,'#e2463c');
 const[wx,wy]=P(.5,.5,44);ell(c,wx-1,wy,5.5,5.5,'#cfd6e6');ell(c,wx-1,wy,3.8,3.8,'#3a8de0',null);c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(wx-2.5,wy-1.5,1.3,0,TAU);c.fill();
 c.fillStyle='#e2463c';const[bx,by]=P(.5,.5,20);c.fillRect(bx-7.5,by-3,15,3);txt(c,'MG',bx,by-11,6,'#2a3a6a');
 c.beginPath();c.moveTo(x-4,y0+1);c.lineTo(x+4,y0+1);c.lineTo(x,y0+8);c.closePath();c.fillStyle='#ffb02e';c.fill();};
ART.alien=(c,o)=>{shadowE(c,.5,.5,.3,.25);box(c,.28,.28,.44,.44,0,8,'#9aa6bd');const[x,y]=P(.5,.5,8);
 c.beginPath();c.moveTo(x-6,y);c.quadraticCurveTo(x-9,y-14,x,y-18);c.quadraticCurveTo(x+9,y-14,x+6,y);c.closePath();fillStroke(c,'#56c24a');
 ell(c,x,y-27,10,9.5,'#62d256');c.fillStyle='#152015';for(const s of[-1,1]){c.save();c.translate(x+s*4.2,y-26.5);c.rotate(s*.45);c.beginPath();c.ellipse(0,0,3.6,2.3,0,0,TAU);c.fill();c.restore();}
 c.fillStyle='#fff';c.beginPath();c.arc(x-5,y-27.5,.9,0,TAU);c.arc(x+3.4,y-27.5,.9,0,TAU);c.fill();
 c.strokeStyle='#3c8a34';c.lineWidth=1.4;for(const s of[-1,1]){c.beginPath();c.moveTo(x+s*3,y-35);c.lineTo(x+s*7,y-43);c.stroke();sphere(c,x+s*7,y-44,2.2,'#ff5fd2');}};
ART.dish=(c,o)=>{shadowE(c,.5,.5,.35,.24);const[x,y]=P(.5,.5);c.strokeStyle='#5a6378';c.lineWidth=2.2;c.beginPath();c.moveTo(x-9,y+2);c.lineTo(x,y-18);c.lineTo(x+9,y+2);c.moveTo(x,y+4);c.lineTo(x,y-18);c.stroke();
 c.save();c.translate(x,y-30);c.rotate(-.5);ell(c,0,0,17,9,'#eef2f8');ell(c,1,1,13,6.5,'#cbd3e2',null);c.restore();
 c.strokeStyle='#5a6378';c.lineWidth=1.3;c.beginPath();c.moveTo(x+1,y-30);c.lineTo(x+9,y-44);c.stroke();sphere(c,x+9,y-45,2.3,'#ff4d4d');};
ART.crystal=(c,o)=>{shadowE(c,.5,.5,.36,.22);const[x,y]=P(.5,.5);rockBlob(c,x,y,14,7,'#4b4170',5);crystalShard(c,x-7,y-2,4.5,22,'#5fe0ff',-.35);crystalShard(c,x+7,y-1,4.5,20,'#b07bff',.35);crystalShard(c,x,y-1,6,34,'#7fd8ff',0);sparkle(c,x-3,y-30,3.5);};
ART.planet=(c,o)=>{shadowE(c,.5,.5,.3,.24);box(c,.3,.3,.4,.4,0,6,'#7c86a8');const[x,y]=P(.5,.5,6);pole(c,x,y,20,'#c9ced8',2.2);const cy=y-36;
 c.strokeStyle=OUT;c.lineWidth=4.2;c.beginPath();c.ellipse(x,cy,21,6,-.25,Math.PI,TAU);c.stroke();c.strokeStyle='#ffd6a0';c.lineWidth=2.6;c.stroke();
 sphere(c,x,cy,12,'#ff8d4a');c.save();c.beginPath();c.arc(x,cy,12,0,TAU);c.clip();c.fillStyle='rgba(255,220,180,.5)';c.fillRect(x-14,cy-4,28,3);c.fillRect(x-14,cy+3,28,2);c.restore();
 c.strokeStyle=OUT;c.lineWidth=4.2;c.beginPath();c.ellipse(x,cy,21,6,-.25,0,Math.PI);c.stroke();c.strokeStyle='#ffd6a0';c.lineWidth=2.6;c.stroke();};
ART.ufo=(c,o)=>{const[x,y]=P(1.5,1.5);ell(c,x,y,56,26,'rgba(10,10,30,.22)',null);
 c.beginPath();c.moveTo(x-20,y-52);c.lineTo(x+20,y-52);c.lineTo(x+46,y);c.lineTo(x-46,y);c.closePath();c.fillStyle='rgba(140,255,200,.18)';c.fill();
 const cy=y-60;ell(c,x,cy+6,30,9,'#6b7590');const g=c.createLinearGradient(0,cy-12,0,cy+12);g.addColorStop(0,'#f2f5fb');g.addColorStop(1,'#8d97b0');ell(c,x,cy,58,15,g);
 c.beginPath();c.ellipse(x,cy-6,24,22,0,Math.PI,TAU);c.closePath();const gg=c.createRadialGradient(x-8,cy-20,2,x,cy-8,26);gg.addColorStop(0,'rgba(220,255,255,.95)');gg.addColorStop(1,'rgba(60,200,255,.55)');fillStroke(c,gg);
 ell(c,x,cy-12,6,7,'#62d256',null);c.fillStyle='#152015';c.beginPath();c.ellipse(x-2.3,cy-13,1.6,1.1,0,0,TAU);c.ellipse(x+2.3,cy-13,1.6,1.1,0,0,TAU);c.fill();
 const cols=['#ff4d6d','#ffd23a','#3ae8ff','#7dff7a'];for(let i=0;i<9;i++){const a=Math.PI*.1+i/8*Math.PI*.8;sphere(c,x-Math.cos(a)*48,cy+Math.sin(a)*8+2,2.6,cols[i%4],{stroke:null});}};
ART.cactus=(c,o)=>{shadowE(c,.5,.5,.3,.25);const[x,y]=P(.5,.5);const G='#4caf50',D='#2e7d32';
 const col=(cx,cy,w,h)=>{rr(c,cx-w/2,cy-h,w,h,w/2);fillStroke(c,G);c.fillStyle=D;rr(c,cx+w*.1,cy-h+3,w*.38,h-5,w*.2);c.fill();c.fillStyle='#7fd383';rr(c,cx-w*.38,cy-h+4,w*.18,h-8,w*.1);c.fill();};
 c.lineWidth=7;c.lineCap='round';c.strokeStyle=OUT;c.beginPath();c.moveTo(x-5,y-18);c.lineTo(x-13,y-18);c.lineTo(x-13,y-32);c.moveTo(x+5,y-24);c.lineTo(x+12,y-24);c.lineTo(x+12,y-40);c.stroke();
 c.lineWidth=5;c.strokeStyle=G;c.stroke();col(x,y,11,50);c.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<10;i++)c.fillRect(x-4+(i%3)*4,y-45+i*4,.8,.8);sphere(c,x,y-50,3,'#ff6fae',{stroke:null});};
ART.wagon=(c,o)=>{shadowE(c,.5,.5,.42,.22);box(c,.18,.32,.64,.36,7,9,'#8a5a32');
 for(const u of[.28,.72]){const[x,y]=P(u,.68,7);ell(c,x,y,6.2,6.8,'#5a3a1a');ell(c,x,y,4.6,5.2,'#c9a26a',null);c.strokeStyle='#5a3a1a';c.lineWidth=.9;for(let k=0;k<4;k++){const a=k/4*Math.PI;c.beginPath();c.moveTo(x+Math.cos(a)*4.6,y+Math.sin(a)*5.2);c.lineTo(x-Math.cos(a)*4.6,y-Math.sin(a)*5.2);c.stroke();}}
 const a=P(.18,.68,16),b=P(.82,.68,16),d=P(.82,.32,16),e=P(.18,.32,16);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.quadraticCurveTo(b[0]+6,b[1]-26,d[0],d[1]-18);c.lineTo(e[0],e[1]-18);c.quadraticCurveTo(e[0]-6,a[1]-26,a[0],a[1]);c.closePath();fillStroke(c,'#f3ead6');
 c.strokeStyle='rgba(120,90,50,.5)';c.lineWidth=1;for(let t=.2;t<1;t+=.2){const p1=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];c.beginPath();c.moveTo(p1[0],p1[1]);c.quadraticCurveTo(p1[0]+3,p1[1]-24,p1[0]+14,p1[1]-30);c.stroke();}};
ART.hay=(c,o)=>{shadowE(c,.5,.5,.42,.2);const Y='#e3bd55';box(c,.15,.2,.4,.6,0,11,Y);box(c,.55,.25,.32,.5,0,11,shade(Y,-.06));box(c,.25,.3,.42,.42,11,10,shade(Y,.05));
 c.strokeStyle='rgba(140,100,20,.55)';c.lineWidth=.8;const r=mulberry32(3);for(let i=0;i<16;i++){const[x,y]=P(.2+r()*.6,.25+r()*.5,4+r()*16);c.beginPath();c.moveTo(x,y);c.lineTo(x+3,y-1);c.stroke();}};
ART.wanted=(c,o)=>{shadowE(c,.5,.5,.32,.22);const[x,y]=P(.5,.5);pole(c,x-10,y,34,'#6b4423',3);pole(c,x+10,y,34,'#6b4423',3);rr(c,x-15,y-40,30,22,2);fillStroke(c,'#9a6438');
 rr(c,x-9,y-38,18,19,1);fillStroke(c,'#f0e2c0',OUT,.8);txt(c,'WANTED',x,y-34.5,4.4,'#5a3a1a');c.fillStyle='#5a3a1a';c.beginPath();c.arc(x,y-27,3.2,0,TAU);c.fill();c.fillRect(x-4,y-24,8,3);};
ART.pump=(c,o)=>{shadowE(c,.5,.5,.38,.22);const[x,y]=P(.5,.5);c.strokeStyle='#6b4a2a';c.lineWidth=2;const tx=x,ty=y-68;
 for(const dx of[-12,12,-6,6]){c.beginPath();c.moveTo(x+dx,y+(Math.abs(dx)<10?-3:3));c.lineTo(tx+dx*.15,ty);c.stroke();}
 c.lineWidth=1;for(let k=1;k<6;k++){const t=k/6,w=12*(1-t*.85),yy=y-68*t;c.beginPath();c.moveTo(x-w,yy);c.lineTo(x+w,yy-6);c.moveTo(x+w,yy);c.lineTo(x-w,yy-6);c.stroke();}
 const fy=ty-6;for(let k=0;k<12;k++){const a=k/12*TAU;c.beginPath();c.moveTo(tx,fy);c.lineTo(tx+Math.cos(a)*15,fy+Math.sin(a)*15);c.lineTo(tx+Math.cos(a+.22)*15,fy+Math.sin(a+.22)*15);c.closePath();fillStroke(c,k%2?'#d9d2c2':'#b4382c',OUT,.6);}
 sphere(c,tx,fy,2.6,'#555');c.beginPath();c.moveTo(tx+2,fy);c.lineTo(tx+20,fy+2);c.lineTo(tx+20,fy-6);c.lineTo(tx+14,fy-2);c.closePath();fillStroke(c,'#c9c2b2');};
ART.tower=(c,o)=>{shadowE(c,1,1,.95,.22);for(const[u,v]of[[.4,.4],[1.6,.4],[1.6,1.6],[.4,1.6]]){const[x,y]=P(u,v);const[tx,ty]=P(lerp(u,1,.15),lerp(v,1,.15),62);c.strokeStyle=OUT;c.lineWidth=5;c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke();c.strokeStyle='#7a4a24';c.lineWidth=3.4;c.stroke();}
 c.strokeStyle='#7a4a24';c.lineWidth=1.3;for(const z of[20,42]){const pts=[[.43,.43],[1.57,.43],[1.57,1.57],[.43,1.57]].map(([u,v])=>P(lerp(u,1,.15*z/62),lerp(v,1,.15*z/62),z));c.beginPath();c.moveTo(pts[3][0],pts[3][1]);c.lineTo(pts[0][0],pts[0][1]);c.lineTo(pts[1][0],pts[1][1]);c.lineTo(pts[2][0],pts[2][1]);c.lineTo(pts[3][0],pts[3][1]);c.stroke();}
 const[x,,rx,ry]=cyl(c,1,1,.68,62,36,'#a0693a',{top:'#7a4a24'});c.strokeStyle='#3a2410';c.lineWidth=1.6;const[,yb]=P(1,1,62);for(const hh of[6,18,30]){c.beginPath();c.ellipse(x,yb-hh,rx,ry,0,0,Math.PI);c.stroke();}
 c.strokeStyle='rgba(60,30,10,.35)';c.lineWidth=.8;for(let k=-3;k<=3;k++){c.beginPath();c.moveTo(x+k*rx/3.6,yb+ry*Math.sqrt(1-(k/3.6)**2));c.lineTo(x+k*rx/3.6,yb-36+ry*Math.sqrt(1-(k/3.6)**2));c.stroke();}
 cone(c,1,1,.76,98,22,'#5a3417');txt(c,'MG',x,yb-17,9,'#ffe7b0','rgba(0,0,0,.4)');};
ART.snowman=(c,o)=>{shadowE(c,.5,.5,.3,.2);const[x,y]=P(.5,.5);const W='#f6fbff';sphere(c,x,y-10,11,W);sphere(c,x,y-27,8.5,W);sphere(c,x,y-40,6.6,W);
 c.fillStyle='#d8322c';rr(c,x-8,y-34,16,4,2);c.fill();c.fillRect(x+3,y-34,4,10);c.fillStyle='#1a1a22';c.beginPath();c.arc(x-2.4,y-41.5,1,0,TAU);c.arc(x+2.4,y-41.5,1,0,TAU);c.arc(x,y-28,1.1,0,TAU);c.arc(x,y-23,1.1,0,TAU);c.fill();
 c.beginPath();c.moveTo(x,y-40);c.lineTo(x+7,y-38.5);c.lineTo(x,y-38);c.closePath();c.fillStyle='#ff8c1a';c.fill();rr(c,x-6,y-48,12,2.4,1);fillStroke(c,'#1a1a22');rr(c,x-4,y-56,8,8,1);fillStroke(c,'#1a1a22');};
ART.spine=(c,o)=>pineArt(c,.5,.5,62,['#2a7a50','#26704a'][o.v%2],true);
ART.icecrystal=(c,o)=>{shadowE(c,.5,.5,.34,.18);const[x,y]=P(.5,.5);ell(c,x,y,14,6,'#d6eaf8');crystalShard(c,x-8,y-1,5,22,'#a8e4ff',-.4);crystalShard(c,x+8,y,5,24,'#bfeeff',.35);crystalShard(c,x,y,7,36,'#d4f4ff',0);sparkle(c,x+4,y-32,3.5);};
ART.penguin=(c,o)=>{shadowE(c,.5,.5,.32,.2);box(c,.22,.22,.56,.56,0,7,'#bfe3f7',{top:'#e2f3fd'});const[x,y]=P(.5,.5,7);
 ell(c,x,y-12,8,12,'#1f2430');ell(c,x+1,y-10,5.4,9,'#ffffff',null);ell(c,x,y-25,6.6,6.2,'#1f2430');ell(c,x+1.4,y-24,3.8,3.8,'#fff',null);
 c.fillStyle='#111';c.beginPath();c.arc(x+1.8,y-25.5,1,0,TAU);c.fill();c.beginPath();c.moveTo(x+3.5,y-24);c.lineTo(x+8.5,y-23);c.lineTo(x+3.5,y-21.5);c.closePath();c.fillStyle='#ff9a1a';c.fill();
 ell(c,x-3,y,3,1.4,'#ff9a1a',null);ell(c,x+3,y,3,1.4,'#ff9a1a',null);c.save();c.translate(x-7,y-13);c.rotate(.35);ell(c,0,0,2.4,7,'#1f2430');c.restore();};
ART.sled=(c,o)=>{shadowE(c,.5,.5,.4,.16);for(const v of[.36,.64]){const a=P(.18,v,2),b=P(.82,v,2);c.strokeStyle='#c0392b';c.lineWidth=2;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.quadraticCurveTo(b[0]+6,b[1]-2,b[0]+5,b[1]-8);c.stroke();}
 box(c,.22,.3,.52,.4,5,3,'#b07a42');for(let u=.26;u<.74;u+=.12)quad(c,u,.3,.07,.4,8,'#c98d54',null);};
ART.igloo=(c,o)=>{shadowE(c,1.5,1.5,1.4,.18);const[x,y]=P(1.45,1.45);ell(c,x,y+2,66,30,'#e6f2fb',null);
 c.beginPath();c.ellipse(x,y,58,28,0,0,Math.PI);c.lineTo(x-58,y);c.ellipse(x,y,58,62,0,Math.PI,TAU);c.closePath();const g=c.createRadialGradient(x-20,y-44,6,x,y-20,70);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#bcd9ef');fillStroke(c,g);
 c.save();c.clip();c.strokeStyle='rgba(120,160,200,.5)';c.lineWidth=1.2;for(let k=1;k<5;k++){const yy=y-k*13;c.beginPath();c.ellipse(x,yy+k*2,58*Math.sqrt(1-(k*13/62)**2),26-k*4,0,0,Math.PI);c.stroke();
  for(let j=-4;j<=4;j++){const xx=x+j*13+(k%2)*6.5;c.beginPath();c.moveTo(xx,yy+18-k*1.5);c.lineTo(xx,yy+5);c.stroke();}}c.restore();
 const[ex,ey]=P(1.5,2.75);c.beginPath();c.ellipse(ex,ey,20,10,0,0,Math.PI);c.lineTo(ex-20,ey);c.ellipse(ex,ey,20,26,0,Math.PI,TAU);c.closePath();fillStroke(c,'#e8f4fc');
 c.beginPath();c.ellipse(ex,ey,12,4,0,0,Math.PI);c.lineTo(ex-12,ey);c.ellipse(ex,ey,12,17,0,Math.PI,TAU);c.closePath();fillStroke(c,'#1c3550');};
ART.turret=(c,o)=>{shadowE(c,.5,.5,.38,.24);const[x,y1,rx,ry]=cyl(c,.5,.5,.27,0,60,'#bdb5aa',{noTop:true});const[,yb]=P(.5,.5,0);
 c.strokeStyle='rgba(80,70,60,.35)';c.lineWidth=.8;for(let k=1;k<6;k++){c.beginPath();c.ellipse(x,yb-k*10,rx,ry,0,0,Math.PI);c.stroke();}
 for(let k=0;k<5;k++){const a=Math.PI*.15+k/4*Math.PI*.7;const bx=x-Math.cos(a)*rx,by=y1+Math.sin(a)*ry;rr(c,bx-3,by-6,6,7,1);fillStroke(c,'#cfc7bb',OUT,.8);}
 rr(c,x-2,yb-40,4,9,2);fillStroke(c,'#2a2440');cone(c,.5,.5,.33,60,34,'#8b4fd0');const[fx,fy]=P(.5,.5,94);pole(c,fx,fy,12,'#7a5a1a',1.6);
 c.beginPath();c.moveTo(fx+1,fy-12);c.lineTo(fx+12,fy-9);c.lineTo(fx+1,fy-6);c.closePath();fillStroke(c,'#ffd84a',OUT,.7);};
ART.shroom=(c,o)=>{shadowE(c,.5,.5,.3,.22);cyl(c,.5,.5,.1,0,22,'#f3ead6');const[x,y]=P(.5,.5,22);ell(c,x,y+1,19,6,'#e8d7b8');
 c.beginPath();c.ellipse(x,y,21,19,0,Math.PI,TAU);c.closePath();const g=c.createRadialGradient(x-7,y-12,2,x,y-6,24);g.addColorStop(0,'#ff7b7b');g.addColorStop(1,'#c4202a');fillStroke(c,g);
 c.fillStyle='#fff';for(const[dx,dy,r]of[[-10,-6,3.2],[2,-13,3.6],[11,-6,2.8],[-3,-4,2.2],[7,-16,1.8]]){c.beginPath();c.arc(x+dx,y+dy,r,0,TAU);c.fill();}sparkle(c,x+15,y-20,3,'#ffef9a');};
ART.banner=(c,o)=>{shadowE(c,.5,.5,.2,.22);const[x,y]=P(.5,.5);pole(c,x,y,66,'#d9a52a',2.6);sphere(c,x,y-68,3,'#ffd84a');rr(c,x-1,y-62,22,2.6,1);fillStroke(c,'#d9a52a',OUT,.6);
 c.beginPath();c.moveTo(x+1,y-60);c.lineTo(x+20,y-60);c.lineTo(x+20,y-28);c.lineTo(x+10.5,y-34);c.lineTo(x+1,y-28);c.closePath();fillStroke(c,'#8b4fd0');
 const fx=x+10.5,fy=y-48;c.fillStyle='#ffd84a';c.beginPath();c.ellipse(fx,fy-3,2,4.5,0,0,TAU);c.fill();c.beginPath();c.ellipse(fx-4,fy,3.6,1.8,.5,0,TAU);c.ellipse(fx+4,fy,3.6,1.8,-.5,0,TAU);c.fill();c.fillRect(fx-4,fy+2,8,1.5);};
ART.pcrystal=(c,o)=>{shadowE(c,.5,.5,.34,.2);const[x,y]=P(.5,.5);rockBlob(c,x,y,13,6,'#8a6a9a',8);crystalShard(c,x-7,y-1,4.5,22,'#ff9ad5',-.35);crystalShard(c,x+7,y,4.5,20,'#ffc4ea',.3);crystalShard(c,x,y,6,34,'#ff6fc0',0);sparkle(c,x+2,y-34,3.5);sparkle(c,x-10,y-20,2.4,'#fff5c0');};
ART.topiary=(c,o)=>{shadowE(c,.5,.5,.3,.22);cyl(c,.5,.5,.17,0,10,'#c46a3a');const[x,y]=P(.5,.5,10);pole(c,x,y,12,'#6b4423',2.2);sphere(c,x,y-16,9,'#3f9a37');pole(c,x,y-24,6,'#6b4423',2);sphere(c,x,y-33,7,'#47a83e');sphere(c,x,y-44,5,'#52b347');};
ART.castle=(c,o)=>{shadowE(c,1.5,1.5,1.45,.22);const S='#c4bcb0';box(c,.35,.35,2.3,2.3,0,34,S);
 for(let i=0;i<7;i++){box(c,.38+i*.33,2.5,.18,.15,34,6,S);box(c,2.5,.38+i*.33,.15,.18,34,6,S);}
 box(c,1.0,1.0,1.0,1.0,34,30,'#d0c8bc');roofPyr(c,.92,.92,1.16,1.16,64,30,'#8b4fd0');
 poly(c,[P(1.25,2.65,0),P(1.75,2.65,0),P(1.75,2.65,16),P(1.5,2.65,22),P(1.25,2.65,16)],'#3a2a20');
 for(const[u,v]of[[.4,.4],[2.6,.4],[.4,2.6],[2.6,2.6]]){cyl(c,u,v,.3,0,62,'#d6cec2',{noTop:true});cone(c,u,v,.36,62,30,'#8b4fd0');const[fx,fy]=P(u,v,92);pole(c,fx,fy,10,'#7a5a1a',1.5);c.beginPath();c.moveTo(fx+1,fy-10);c.lineTo(fx+10,fy-7.5);c.lineTo(fx+1,fy-5);c.closePath();fillStroke(c,'#ffd84a',OUT,.6);}
 for(const u of[.9,2.1]){const[wx,wy]=P(u,2.65,20);rr(c,wx-2,wy-5,4,8,2);fillStroke(c,'#2a2440');}};
ART.fern=(c,o)=>{shadowE(c,.5,.5,.38,.2);const[x,y]=P(.5,.5);const G=['#3ea83a','#36993a'][o.v%2];for(let i=0;i<9;i++){const a=-Math.PI+i/8*Math.PI;leaf(c,x,y-2,a,20+((i*7)%5),i%2?G:shade(G,.12),.2,4);}
 for(let i=0;i<5;i++){const a=-Math.PI*.85+i/4*Math.PI*.7;leaf(c,x,y-3,a,15,shade(G,.2),.05,3.4);}};
ART.nest=(c,o)=>{shadowE(c,.5,.5,.4,.2);const[x,y]=P(.5,.5);ell(c,x,y-2,19,9,'#9a7038');ell(c,x,y-3,14,6,'#6b4a22',null);c.strokeStyle='#c99a52';c.lineWidth=1;const r=mulberry32(5);for(let i=0;i<24;i++){const a=r()*TAU;c.beginPath();c.moveTo(x+Math.cos(a)*15,y-2+Math.sin(a)*7);c.lineTo(x+Math.cos(a+.4)*19,y-2+Math.sin(a+.4)*9);c.stroke();}
 for(const[dx,dy]of[[-5,-6],[5,-6],[0,-3]]){ell(c,x+dx,y+dy-3,4.6,6,'#f3ead6');c.fillStyle='#7aa86a';c.beginPath();c.arc(x+dx-1,y+dy-5,1,0,TAU);c.arc(x+dx+1.6,y+dy-2,.8,0,TAU);c.fill();}};
ART.bones=(c,o)=>{shadowE(c,.5,.5,.42,.2);const[x,y]=P(.5,.5);ell(c,x,y-1,21,9,'#a07a4a');const B='#f1e6cc';c.strokeStyle=OUT;c.lineWidth=4.2;
 for(let i=0;i<4;i++){c.beginPath();c.ellipse(x-4+i*5,y-6,4,12,0,Math.PI*1.1,Math.PI*1.9);c.stroke();}c.strokeStyle=B;c.lineWidth=2.6;for(let i=0;i<4;i++){c.beginPath();c.ellipse(x-4+i*5,y-6,4,12,0,Math.PI*1.1,Math.PI*1.9);c.stroke();}
 rr(c,x-12,y-8,26,3.4,1.6);fillStroke(c,B,OUT,.8);c.beginPath();c.moveTo(x+12,y-14);c.quadraticCurveTo(x+24,y-22,x+26,y-10);c.lineTo(x+18,y-6);c.closePath();fillStroke(c,B);c.fillStyle='#3a2a1a';c.beginPath();c.arc(x+20,y-15,1.8,0,TAU);c.fill();};
ART.cycad=(c,o)=>{shadowE(c,.5,.5,.4,.2);const[x,y]=P(.5,.5);rr(c,x-6,y-24,12,24,5);fillStroke(c,'#8a6a3a');c.strokeStyle='rgba(60,40,20,.5)';c.lineWidth=.9;for(let k=0;k<5;k++){c.beginPath();c.moveTo(x-6,y-4-k*4.5);c.lineTo(x+6,y-6-k*4.5);c.moveTo(x-6,y-6-k*4.5);c.lineTo(x+6,y-4-k*4.5);c.stroke();}
 for(let i=0;i<11;i++){const a=-Math.PI-.2+i/10*(Math.PI+.4);leaf(c,x,y-25,a,22,i%2?'#3a9a3a':'#48ae42',.25,3.2);}};
ART.trex=(c,o)=>{shadowE(c,1.5,1.5,1.4,.22);const[x,y]=P(1.5,1.5);rockBlob(c,x,y+4,62,22,'#8d8a80',77);const G='#4caf50',D='#2f7d32';
 c.beginPath();c.moveTo(x-6,y-44);c.quadraticCurveTo(x-50,y-50,x-70,y-14);c.quadraticCurveTo(x-44,y-30,x-6,y-28);c.closePath();fillStroke(c,G);
 for(const[dx,ww]of[[-14,13],[10,14]]){rr(c,x+dx-ww/2,y-34,ww,30,6);fillStroke(c,dx<0?D:G);ell(c,x+dx+2,y-3,10,4,shade(G,-.1));}
 ell(c,x,y-46,28,20,G);c.fillStyle=D;for(let i=0;i<4;i++){c.beginPath();c.ellipse(x-14+i*9,y-60+Math.abs(i-1.5)*2,3.4,6,0,0,TAU);c.fill();}ell(c,x+6,y-40,16,10,'#a8d86a',null);
 c.beginPath();c.moveTo(x+12,y-56);c.quadraticCurveTo(x+22,y-86,x+30,y-88);c.lineTo(x+34,y-62);c.closePath();fillStroke(c,G);
 c.beginPath();c.moveTo(x+18,y-80);c.quadraticCurveTo(x+28,y-108,x+58,y-100);c.lineTo(x+62,y-90);c.quadraticCurveTo(x+44,y-88,x+40,y-82);c.lineTo(x+60,y-76);c.quadraticCurveTo(x+50,y-66,x+30,y-70);c.closePath();fillStroke(c,G);
 c.beginPath();c.moveTo(x+40,y-84);c.lineTo(x+60,y-89);c.lineTo(x+58,y-78);c.closePath();c.fillStyle='#c0392b';c.fill();c.fillStyle='#fff';for(let k=0;k<4;k++){c.beginPath();c.moveTo(x+42+k*4.5,y-86.5);c.lineTo(x+44+k*4.5,y-82);c.lineTo(x+46+k*4.5,y-87);c.fill();}
 sphere(c,x+36,y-97,3.4,'#fff6c0',{stroke:OUT});c.fillStyle='#111';c.beginPath();c.arc(x+37,y-97,1.4,0,TAU);c.fill();
 c.strokeStyle=G;c.lineWidth=3.4;c.lineCap='round';c.beginPath();c.moveTo(x+24,y-58);c.lineTo(x+32,y-50);c.lineTo(x+36,y-52);c.stroke();};
ART.bench=(c,o)=>{shadowE(c,.5,.5,.38,.18);const col=o.t.bench;for(const[u,v]of[[.24,.42],[.76,.42],[.24,.66],[.76,.66]]){const[x,y]=P(u,v);c.fillStyle='#3a3a44';c.fillRect(x-1,y-8,2,8);}
 box(c,.2,.4,.6,.28,8,2.5,col);box(c,.2,.36,.6,.06,10.5,9,shade(col,.05));};
ART.bin=(c,o)=>{shadowE(c,.5,.5,.24,.2);const col=mix(o.t.accent,'#2f7d4a',.55);const[x,,rx,ry]=cyl(c,.5,.5,.16,0,17,col,{top:'#2a2a30'});c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;const[,yb]=P(.5,.5);c.beginPath();c.ellipse(x,yb-12,rx,ry,0,0,Math.PI);c.stroke();cyl(c,.5,.5,.18,17,3,shade(col,-.2));};
ART.lamp=(c,o)=>{const t=o.t.id;shadowE(c,.5,.5,.16,.2);const[x,y]=P(.5,.5);if(t==='volcano'||t==='dino'){torchArt(c,.5,.5,t==='dino');return;}
 box(c,.4,.4,.2,.2,0,4,'#3a3a44');pole(c,x,y-4,44,o.t.lamp,2.6);const hy=y-50;
 if(t==='space'){c.save();c.shadowColor='#3ae8ff';c.shadowBlur=8;ell(c,x,hy,7,7,'rgba(0,0,0,0)','#3ae8ff',2.4);c.restore();sphere(c,x,hy,3.2,'#c9fbff',{stroke:null});return;}
 if(t==='pirate'){c.strokeStyle='#2a1a10';c.lineWidth=1.6;c.beginPath();c.moveTo(x,hy-6);c.lineTo(x+9,hy-6);c.lineTo(x+9,hy-2);c.stroke();rr(c,x+5,hy-2,8,10,2);fillStroke(c,'#ffd76a');c.strokeStyle='#2a1a10';c.lineWidth=1;c.strokeRect(x+5,hy-2,8,10);return;}
 const glass=t==='arctic'?'#bff0ff':'#ffe58a';c.beginPath();c.moveTo(x-6,hy-8);c.lineTo(x+6,hy-8);c.lineTo(x+4.5,hy+4);c.lineTo(x-4.5,hy+4);c.closePath();fillStroke(c,glass);
 c.beginPath();c.moveTo(x-8,hy-8);c.lineTo(x,hy-15);c.lineTo(x+8,hy-8);c.closePath();fillStroke(c,t==='fantasy'?'#d9a52a':o.t.lamp);};

/* ---- shops & buildings ---- */
function wallFeature(c,face,a0,a1,z0,z1,fill,W){
 if(face==='L')poly(c,[P(a0,W,z1),P(a1,W,z1),P(a1,W,z0),P(a0,W,z0)],fill);else poly(c,[P(W,a0,z1),P(W,a1,z1),P(W,a1,z0),P(W,a0,z0)],fill);}
function awning(c,u0,u1,W,z,cols,depth=.32,drop=8){const n=6;for(let i=0;i<n;i++){const a=lerp(u0,u1,i/n),b=lerp(u0,u1,(i+1)/n);poly(c,[P(a,W,z),P(b,W,z),P(b,W+depth,z-drop),P(a,W+depth,z-drop)],cols[i%2],OUT);}
 for(let i=0;i<n;i++){const a=lerp(u0,u1,i/n),b=lerp(u0,u1,(i+1)/n),m=(a+b)/2;const p1=P(a,W+depth,z-drop),p2=P(b,W+depth,z-drop),pm=P(m,W+depth,z-drop);c.beginPath();c.moveTo(p1[0],p1[1]);c.quadraticCurveTo(pm[0],pm[1]+5,p2[0],p2[1]);c.lineTo(p1[0],p1[1]);fillStroke(c,cols[i%2],OUT,.8);}}
function roofFor(c,t,u,v,du,dv,z,big=1){const b=t.bld;
 switch(b.style){
  case'thatch':{roofPyr(c,u-.12,v-.12,du+.24,dv+.24,z,26*big,b.roof);c.strokeStyle='rgba(120,90,30,.45)';c.lineWidth=.9;const a=P(u+du/2,v+dv/2,z+26*big);for(let i=0;i<=10;i++){const p=P(lerp(u-.12,u+du+.12,i/10),v+dv+.12,z);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(p[0],p[1]);c.stroke();const q=P(u+du+.12,lerp(v-.12,v+dv+.12,i/10),z);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(q[0],q[1]);c.stroke();}
   c.strokeStyle='#a8863a';c.lineWidth=1.4;for(let i=0;i<14;i++){const p=P(lerp(u-.12,u+du+.12,i/13),v+dv+.12,z);c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0]+1,p[1]+4);c.stroke();}break;}
  case'dome':{const[x,y]=P(u+du/2,v+dv/2,z);quad(c,u,v,du,dv,z,shade(b.wall2,-.05));c.beginPath();c.ellipse(x,y,du*HW*.95,du*HH*.95,0,0,Math.PI);c.ellipse(x,y,du*HW*.95,du*HW*.85,0,Math.PI,TAU,false);c.closePath();
   const g=c.createRadialGradient(x-10,y-26,3,x,y-10,du*HW);g.addColorStop(0,shade(b.roof,.55));g.addColorStop(1,b.roof);fillStroke(c,g);c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=1.2;c.beginPath();c.ellipse(x,y,du*HW*.95,du*HW*.5,0,Math.PI,TAU);c.stroke();
   pole(c,x,y-du*HW*.85,10,'#c9ced8',1.6);sphere(c,x,y-du*HW*.85-11,2.4,'#ff4d6d',{stroke:null});break;}
  case'western':{quad(c,u,v,du,dv,z,'#6b4423');box(c,u,v+dv-.08,du,.1,z,16*big,b.wall2,{top:shade(b.wall2,.1)});break;}
  case'snow':{roofGable(c,u-.08,v-.08,du+.16,dv+.16,z,20*big,b.roof,'u',b.wall2);
   const m=v+dv/2;poly(c,[P(u-.08,v+dv+.08,z+3),P(u+du+.08,v+dv+.08,z+3),P(u+du+.08,m,z+20*big+1.5),P(u-.08,m,z+20*big+1.5)],'#f6fbff',OUT);
   for(let i=0;i<8;i++){const p=P(lerp(u,u+du,i/7.5),v+dv+.08,z+3);c.beginPath();c.moveTo(p[0]-1.5,p[1]);c.lineTo(p[0]+1.5,p[1]);c.lineTo(p[0],p[1]+4+(i%3)*1.5);c.closePath();c.fillStyle='#dff4ff';c.fill();}break;}
  case'turret':{roofPyr(c,u-.06,v-.06,du+.12,dv+.12,z,34*big,b.roof);cyl(c,u+du-.1,v+dv-.1,.16,z-6,24,b.wall);cone(c,u+du-.1,v+dv-.1,.21,z+18,20,b.roof);const[fx,fy]=P(u+du-.1,v+dv-.1,z+38);pole(c,fx,fy,9,b.trim,1.4);c.beginPath();c.moveTo(fx+1,fy-9);c.lineTo(fx+9,fy-7);c.lineTo(fx+1,fy-5);c.closePath();fillStroke(c,'#ffd84a',OUT,.6);break;}
  default:{
   const left=u-.1,right=u+du+.1,back=v-.1,front=v+dv+.1,mid=v+dv*.5,rise=22*big;
   roofGable(c,left,back,right-left,front-back,z,rise,b.roof,'u',b.wall2);
   const seam=(a,f)=>P(lerp(left,right,a),lerp(mid,front,f),z+rise*(1-f));
   if(t.id==='pirate'){
    for(let i=1;i<10;i++){
     c.beginPath();c.moveTo(...seam(i/10,.04));c.lineTo(...seam(i/10,.99));
     c.strokeStyle=i%2?'rgba(44,25,16,.43)':'rgba(248,209,135,.30)';c.lineWidth=.9;c.stroke();
    }
   }else{
    for(let i=1;i<7;i++){
     const f=i/7;c.beginPath();c.moveTo(...seam(.015,f));c.lineTo(...seam(.985,f));
     for(let j=1;j<10;j++){const a=(j+(i%2)*.5)/10;c.moveTo(...seam(a,f));c.lineTo(...seam(a,f+.11));}
     c.strokeStyle='rgba(102,39,28,.35)';c.lineWidth=.75;c.stroke();
    }
   }
   c.beginPath();c.moveTo(...P(left,mid,z+rise));c.lineTo(...P(right,mid,z+rise));
   c.strokeStyle=shade(b.roof,.30);c.lineWidth=2;c.stroke();
  }
 }}
function shopArt(c,o,kind){
 const t=o.t,b=t.bld;
 if(o.w===1){ // carts
  shadowE(c,.5,.5,.4,.2);box(c,.22,.28,.56,.44,6,15,kind==='drinks'?shade(b.aw[0],.1):'#f7f1e6',{top:'#e9dccb'});
  for(const u of[.32,.68]){const[x,y]=P(u,.72,5);ell(c,x,y,4.4,4.8,'#2a2a30');ell(c,x,y,1.6,1.7,'#9aa',null);}
  const[px,py]=P(.5,.5,21);
  if(kind==='drinks'){pole(c,px,py,20,'#ddd',1.8);const cy=py-22;const cols=b.aw;for(let i=0;i<8;i++){const a0=i/8*TAU,a1=(i+1)/8*TAU;c.beginPath();c.moveTo(px,cy-10);c.lineTo(px+Math.cos(a0)*24,cy+Math.sin(a0)*10);c.lineTo(px+Math.cos(a1)*24,cy+Math.sin(a1)*10);c.closePath();fillStroke(c,cols[i%2],OUT,.8);}
   for(const dx of[-7,0,7]){rr(c,px+dx-2.5,py-5,5,7,1);fillStroke(c,'#ffe066',OUT,.6);}txt(c,'DRINKS',px,py+9,6,'#fff','rgba(0,0,0,.5)');}
  else{const cy=py-6;c.beginPath();c.moveTo(px-8,cy-10);c.lineTo(px+8,cy-10);c.lineTo(px,cy+12);c.closePath();fillStroke(c,'#e2a24f');c.strokeStyle='rgba(120,70,20,.5)';c.lineWidth=.8;for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(px-6+k*4,cy-9);c.lineTo(px+k*2+2,cy+6);c.stroke();}
   blobUnion(c,[[px-4,cy-14,6],[px+4,cy-14,6],[px,cy-21,6.5]],'#ff9ad0',1.8);blobFill(c,[[px+3,cy-14,4]],'#ffe9a8');blobFill(c,[[px-1,cy-22,3]],'#fff');sphere(c,px,cy-29,2.6,'#e2263c',{stroke:null});txt(c,'ICE CREAM',px,py+9,5.4,'#e2463c','rgba(255,255,255,.8)');}
  return;}
 const W=1.8,z0=3,H=b.style==='western'?24:26;shadowE(c,1,1,.98,.2);box(c,.06,.06,1.88,1.88,0,z0,'#b5a891',{top:'#cbbfa8'});
 box(c,.2,.2,1.6,1.6,z0,H,b.wall);
 c.strokeStyle='rgba(0,0,0,.08)';c.lineWidth=1;for(let z=z0+6;z<z0+H;z+=6){const a=P(.2,W,z),d=P(W,W,z),e=P(W,.2,z);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(d[0],d[1]);c.lineTo(e[0],e[1]);c.stroke();}
 wallFeature(c,'R',.55,.95,z0+9,z0+19,'#8fd3ff',W);wallFeature(c,'R',1.15,1.55,z0+9,z0+19,'#8fd3ff',W);
 if(kind==='restroom'){wallFeature(c,'L',.45,.8,z0,z0+18,'#2f6fd8',W);wallFeature(c,'L',1.2,1.55,z0,z0+18,'#d84a8a',W);
  for(const u of[.62,1.37]){const[x,y]=P(u,W,z0+11);c.fillStyle='#fff';c.beginPath();c.arc(x,y-3,1.6,0,TAU);c.fill();c.fillRect(x-1.6,y-1,3.2,5);}
  roofFor(c,t,.2,.2,1.6,1.6,z0+H);const[sx,sy]=P(1,W+.05,z0+H+4);signBoard(c,sx,sy-2,30,12,'WC',b.sign,'#fff',9);return;}
 wallFeature(c,'L',.8,1.2,z0,z0+18,shade(b.trim,.1),W);
 if(kind==='snack'){wallFeature(c,'L',.3,.7,z0+8,z0+16,'#3a2a20',W);wallFeature(c,'L',1.3,1.7,z0+8,z0+16,'#3a2a20',W);awning(c,.22,1.78,W,z0+21,b.aw);}
 if(kind==='gift'){wallFeature(c,'L',.32,.7,z0+7,z0+17,'#ffe9a8',W);wallFeature(c,'L',1.3,1.68,z0+7,z0+17,'#ffe9a8',W);awning(c,.22,1.78,W,z0+21,[b.aw[1],b.aw[0]],.24,6);}
 roofFor(c,t,.2,.2,1.6,1.6,z0+H);
 const label=kind==='snack'?'SNACKS':'GIFTS';const[sx,sy]=P(1,W+.05,z0+H+(b.style==='western'?8:6));signBoard(c,sx,sy-3,44,13,label,b.sign,'#fff',9);
 if(kind==='snack'){const[bx,by]=P(1.72,1.72,z0+H+16);ell(c,bx,by,7,4,'#e8a33a');ell(c,bx,by+2,7.4,2,'#5a8a2a',null);ell(c,bx,by+3.5,7,2.6,'#7a3a1a',null);ell(c,bx,by+5.5,7,2.2,'#e8a33a',null);}
 if(kind==='gift'){const[bx,by]=P(1.7,1.7,z0+H+12);c.beginPath();for(let k=0;k<10;k++){const r=k%2?3.4:8,a=-Math.PI/2+k/10*TAU;c.lineTo(bx+Math.cos(a)*r,by+Math.sin(a)*r);}c.closePath();fillStroke(c,'#ffd84a');}
}
ART.snack=(c,o)=>shopArt(c,o,'snack');ART.restroom=(c,o)=>shopArt(c,o,'restroom');ART.gift=(c,o)=>shopArt(c,o,'gift');ART.drinks=(c,o)=>shopArt(c,o,'drinks');ART.icecream=(c,o)=>shopArt(c,o,'icecream');
ART.gate=(c,o)=>{
 const ball=(x,y,r)=>{sphere(c,x,y,r,'#ffffff');c.fillStyle='rgba(120,135,160,.4)';for(const[dx,dy]of[[-.35,-.2],[.1,-.45],[.4,-.05],[-.1,.15],[.25,.35],[-.4,.35]]){c.beginPath();c.arc(x+dx*r,y+dy*r,r*.12,0,TAU);c.fill();}};
 for(const u0 of[.1,2.1]){const cu=u0+.4;shadowE(c,cu,.5,.5,.28);
  box(c,u0,.12,.8,.76,0,10,'#b9b1a3',{top:'#d8d1c4'});box(c,u0+.1,.22,.6,.56,10,52,'#f5ecda',{top:'#fff7e8'});
  for(const zz of[24,40]){poly(c,[P(u0+.1,.78,zz),P(u0+.7,.78,zz),P(u0+.7,.78,zz+4),P(u0+.1,.78,zz+4)],'#e5483e',null);poly(c,[P(u0+.7,.22,zz),P(u0+.7,.78,zz),P(u0+.7,.78,zz+4),P(u0+.7,.22,zz+4)],'#b92e26',null);}
  {const[x,y]=P(u0+.4,.78,30);ell(c,x-2,y-2,3.2,3.6,'#ffd84a','rgba(120,80,0,.6)',.6);}
  box(c,u0,.12,.8,.76,62,7,'#ffcf3a',{top:'#ffe48a'});const[x,y]=P(cu,.5,69);ell(c,x,y,6,3,'rgba(0,0,0,.2)',null);ball(x,y-8,9);}
 // the arch with the park logo
 const a=P(.5,.5,72),b=P(2.5,.5,72),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
 c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=17;c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(mx,my-34,b[0],b[1]);c.stroke();
 c.strokeStyle='#2357b8';c.lineWidth=15;c.stroke();c.strokeStyle='#ffcf3a';c.lineWidth=2.4;c.beginPath();c.moveTo(a[0],a[1]-5.5);c.quadraticCurveTo(mx,my-39.5,b[0],b[1]-5.5);c.stroke();c.beginPath();c.moveTo(a[0],a[1]+5.5);c.quadraticCurveTo(mx,my-28.5,b[0],b[1]+5.5);c.stroke();
 c.fillStyle='#ffe48a';for(let k=1;k<10;k++){const t=k/10,x=(1-t)*(1-t)*a[0]+2*(1-t)*t*mx+t*t*b[0],y=(1-t)*(1-t)*a[1]+2*(1-t)*t*(my-34)+t*t*b[1];c.beginPath();c.arc(x,y,1.5,0,TAU);c.fill();}
 // bunting
 const cols=['#e5483e','#ffcf3a','#39c25a','#2f8df2','#ff6fae'];const ba=P(.5,.5,58),bb=P(2.5,.5,58);for(let k=0;k<9;k++){const t=(k+.5)/9,x=lerp(ba[0],bb[0],t),y=lerp(ba[1],bb[1],t)+Math.sin(t*Math.PI)*7;c.beginPath();c.moveTo(x-3,y);c.lineTo(x+3,y);c.lineTo(x,y+6);c.closePath();c.fillStyle=cols[k%5];c.fill();}
 c.strokeStyle='rgba(80,60,40,.7)';c.lineWidth=.7;c.beginPath();c.moveTo(ba[0],ba[1]);c.quadraticCurveTo((ba[0]+bb[0])/2,(ba[1]+bb[1])/2+14,bb[0],bb[1]);c.stroke();
 const img=IMG.logo_classic;if(img&&img.complete&&img.naturalWidth){const h=60,w=h*img.naturalWidth/img.naturalHeight;c.drawImage(img,mx-w/2,my-34-h+14,w,h);}else txt(c,'MINIGOLF WORLD',mx,my-40,12,'#ffcf3a','#1a2a5a');};
