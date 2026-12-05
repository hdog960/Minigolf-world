/* ============================== TITLE LOGO ==============================
 A crisp vector take on the Minigolf World badge (globe, gold frame,
 red plaque, blue ribbon), drawn at full Retina resolution. */
function drawTitleLogo(c){
 const F=FONT_D;
 const bulbs=(pts,r)=>{for(const[x,y]of pts){const g=c.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.6,'#fff2b0');g.addColorStop(1,'#e8a91a');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}};
 // hills with flags
 for(const[x,fc,dir]of[[118,'#45c25d',1],[482,'#e5483e',-1]]){
  const hg=c.createLinearGradient(0,120,0,210);hg.addColorStop(0,'#8ee06a');hg.addColorStop(1,'#3f9a37');c.fillStyle=hg;c.beginPath();c.ellipse(x,205,74,52,0,Math.PI,TAU);c.fill();c.strokeStyle='#2c6e2a';c.lineWidth=4;c.stroke();
  c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.ellipse(x-20,175,26,9,-.3,0,TAU);c.fill();
  const px=x+dir*8;c.strokeStyle='#f4f4f4';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(px,190);c.lineTo(px,74);c.stroke();c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=2;c.beginPath();c.moveTo(px+2,190);c.lineTo(px+2,76);c.stroke();
  c.beginPath();c.moveTo(px,76);c.quadraticCurveTo(px+dir*26,70,px+dir*52,84);c.quadraticCurveTo(px+dir*32,92,px+dir*50,108);c.quadraticCurveTo(px+dir*24,98,px,110);c.closePath();c.fillStyle=fc;c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=2.5;c.stroke();
  c.fillStyle='#ffffff';c.beginPath();c.arc(px-dir*14,190,9,0,TAU);c.fill();c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=2;c.stroke();}
 // golden ring + globe
 const gx=300,gy=150,gr=96;
 c.lineWidth=26;c.strokeStyle='#7a4a00';c.beginPath();c.arc(gx,gy,gr+18,Math.PI*1.02,Math.PI*1.98);c.stroke();
 const rg=c.createLinearGradient(0,gy-gr-30,0,gy);rg.addColorStop(0,'#fff09a');rg.addColorStop(.5,'#ffcf3a');rg.addColorStop(1,'#d48a00');c.lineWidth=20;c.strokeStyle=rg;c.stroke();
 bulbs(Array.from({length:11},(_,i)=>{const a=Math.PI*1.06+i/10*Math.PI*.88;return[gx+Math.cos(a)*(gr+18),gy+Math.sin(a)*(gr+18)];}),5.5);
 c.save();c.beginPath();c.arc(gx,gy,gr,0,TAU);const og=c.createRadialGradient(gx-30,gy-40,10,gx,gy,gr);og.addColorStop(0,'#6fc4ff');og.addColorStop(.6,'#2f8df2');og.addColorStop(1,'#1b5fb8');c.fillStyle=og;c.fill();c.clip();
 c.fillStyle='#4fc04a';for(const[x,y,rx,ry,a]of[[-50,-30,34,24,.4],[-20,10,26,40,-.2],[40,-40,40,22,-.3],[55,10,22,30,.5],[-60,40,20,14,0],[10,60,46,16,0]]){c.beginPath();c.ellipse(gx+x,gy+y,rx,ry,a,0,TAU);c.fill();}
 c.fillStyle='#86df5e';for(const[x,y,rx,ry]of[[-56,-38,14,8],[34,-46,16,7],[-24,0,8,12]]){c.beginPath();c.ellipse(gx+x,gy+y,rx,ry,0,0,TAU);c.fill();}
 c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.ellipse(gx-36,gy-50,40,18,-.5,0,TAU);c.fill();c.restore();
 c.lineWidth=5;c.strokeStyle='#123a7a';c.beginPath();c.arc(gx,gy,gr,0,TAU);c.stroke();
 // plaque
 const bx=40,by=196,bw=520,bh=150,arch=16;
 const plaque=(inset)=>{const x0=bx+inset,x1=bx+bw-inset,y0=by+inset,y1=by+bh-inset,r=26-inset*.6;c.beginPath();c.moveTo(x0+r,y0);c.quadraticCurveTo(300,y0-arch*2,x1-r,y0);c.quadraticCurveTo(x1,y0,x1,y0+r);c.lineTo(x1,y1-r);c.quadraticCurveTo(x1,y1,x1-r,y1);c.quadraticCurveTo(300,y1-arch*2,x0+r,y1);c.quadraticCurveTo(x0,y1,x0,y1-r);c.lineTo(x0,y0+r);c.quadraticCurveTo(x0,y0,x0+r,y0);c.closePath();};
 c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=18;c.shadowOffsetY=10;plaque(0);c.fillStyle='#6a3a00';c.fill();c.restore();
 plaque(0);const fg=c.createLinearGradient(0,by,0,by+bh);fg.addColorStop(0,'#fff09a');fg.addColorStop(.45,'#ffc81f');fg.addColorStop(1,'#c47a00');c.fillStyle=fg;c.fill();c.lineWidth=5;c.strokeStyle='#6a3a00';c.stroke();
 plaque(15);const pg=c.createLinearGradient(0,by,0,by+bh);pg.addColorStop(0,'#f2544a');pg.addColorStop(.55,'#d42d36');pg.addColorStop(1,'#9c1b2a');c.fillStyle=pg;c.fill();c.lineWidth=4;c.strokeStyle='#7a1220';c.stroke();
 const bl=[];for(let i=0;i<18;i++){const t=(i+.5)/18,x=bx+20+t*(bw-40);bl.push([x,by+8-Math.sin(t*Math.PI)*arch*.95]);bl.push([x,by+bh-8-Math.sin(t*Math.PI)*arch*.95]);}for(let i=0;i<3;i++){bl.push([bx+8,by+40+i*35]);bl.push([bx+bw-8,by+40+i*35]);}bulbs(bl,4.6);
 // MINIGOLF lettering
 c.save();c.translate(300,276);c.font=`118px ${F}`;c.textAlign='center';c.textBaseline='middle';const word='MINIGOLF';{const w=c.measureText(word).width;if(w>448){const k=448/w;c.scale(k,Math.min(1,k*1.12));}}
 c.lineJoin='round';c.lineWidth=22;c.strokeStyle='#5a1408';c.strokeText(word,0,8);c.fillStyle='#5a1408';c.fillText(word,0,8);
 c.lineWidth=14;c.strokeStyle='#7a1d10';c.strokeText(word,0,0);
 const tg=c.createLinearGradient(0,-50,0,50);tg.addColorStop(0,'#fffbd0');tg.addColorStop(.35,'#ffe23a');tg.addColorStop(.7,'#ffb81a');tg.addColorStop(1,'#ff8a10');c.fillStyle=tg;c.fillText(word,0,0);
 c.save();c.beginPath();c.rect(-300,-60,600,44);c.clip();c.fillStyle='rgba(255,255,255,.35)';c.fillText(word,0,0);c.restore();c.restore();
 // WORLD ribbon
 const ry=352,rw=250;
 for(const sd of[-1,1]){c.beginPath();c.moveTo(300+sd*(rw/2-20),ry-8);c.lineTo(300+sd*(rw/2+44),ry-2);c.lineTo(300+sd*(rw/2+26),ry+24);c.lineTo(300+sd*(rw/2+46),ry+50);c.lineTo(300+sd*(rw/2-10),ry+44);c.closePath();c.fillStyle='#1b4fa8';c.fill();c.lineWidth=4;c.strokeStyle='#0d2a66';c.stroke();}
 c.beginPath();c.moveTo(300-rw/2,ry-14);c.quadraticCurveTo(300,ry-26,300+rw/2,ry-14);c.lineTo(300+rw/2,ry+38);c.quadraticCurveTo(300,ry+26,300-rw/2,ry+38);c.closePath();const bg2=c.createLinearGradient(0,ry-20,0,ry+40);bg2.addColorStop(0,'#5fb0ff');bg2.addColorStop(1,'#2361c8');c.fillStyle=bg2;c.fill();c.lineWidth=4.5;c.strokeStyle='#0d2a66';c.stroke();
 c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=2;c.beginPath();c.moveTo(300-rw/2+8,ry-8);c.quadraticCurveTo(300,ry-19,300+rw/2-8,ry-8);c.stroke();
 c.save();c.font=`54px ${F}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';{const w=c.measureText('WORLD').width;c.translate(300,ry+11);if(w>200)c.scale(200/w,1);}c.lineWidth=10;c.strokeStyle='#0d2a66';c.strokeText('WORLD',0,0);c.fillStyle='#ffffff';c.fillText('WORLD',0,0);c.restore();
 bulbs([[300-rw/2+14,ry+12],[300+rw/2-14,ry+12]],5);
}
let _logoURL=null;
function titleLogoURL(force){if(_logoURL&&!force)return _logoURL;const W=900,H=660,cv=makeCanvas(W,H),c=cv.getContext('2d');c.scale(W/600,W/600);try{drawTitleLogo(c);}catch(e){console.error(e);return imgUrl('logo_classic');}_logoURL=cv.toDataURL();return _logoURL;}
