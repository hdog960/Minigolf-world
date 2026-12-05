/* ============================== AUDIO ============================== */
const Snd={ctx:null,master:null,sfx:null,mus:null,on:true,musicOn:true,unlocked:false,noiseBuf:null,last:{},
 init(){
  if(this.ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  try{this.ctx=new AC();}catch(e){return;}
  const c=this.ctx;this.master=c.createGain();this.master.gain.value=this.on?.9:0;this.master.connect(c.destination);
  this.sfx=c.createGain();this.sfx.gain.value=.75;this.sfx.connect(this.master);
  this.mus=c.createGain();this.mus.gain.value=this.musicOn?.3:0;this.mus.connect(this.master);
  const len=c.sampleRate*1.2,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;this.noiseBuf=b;
 },
 unlock(){
  this.init();if(!this.ctx)return;
  try{if(navigator.audioSession&&this.on)navigator.audioSession.type='playback';}catch(e){}
  if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});
  if(!this.unlocked){this.unlocked=true;try{const b=this.ctx.createBuffer(1,1,22050),s=this.ctx.createBufferSource();s.buffer=b;s.connect(this.ctx.destination);s.start(0);}catch(e){}Music.start();}
 },
 setOn(v){this.on=v;if(this.master)this.master.gain.value=v?.9:0;if(v)this.unlock();},
 setMusic(v){this.musicOn=v;if(this.mus&&this.ctx)this.mus.gain.setTargetAtTime(v?.3:0,this.ctx.currentTime,.3);},
 ok(){return this.on&&this.ctx&&this.ctx.state==='running';},
 worldArrival(theme){
  if(!this.ok())return;
  const notes={classic:[392,523,659],pirate:[330,440,587],volcano:[196,233,294],space:[392,587,784],
   west:[294,392,494],arctic:[523,659,880],fantasy:[440,659,988],dino:[262,392,523]}[theme];
  const sound=theme==='pirate'||theme==='volcano'?'triangle':'sine';
  notes?.forEach((f,i)=>this.tone(f,.22,sound,.077,i*.069));
 },
 tone(f,dur,type='sine',vol=.2,when=0,f2=null,dest=null,attack=.005){
  const c=this.ctx,t=c.currentTime+when,o=c.createOscillator(),g=c.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0008,t+dur);
  o.connect(g);g.connect(dest||this.sfx);o.start(t);o.stop(t+dur+.05);
 },
 noise(dur,vol=.2,ff=1200,type='lowpass',q=1,when=0,ff2=null,dest=null){
  const c=this.ctx,t=c.currentTime+when,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
  s.buffer=this.noiseBuf;f.type=type;f.frequency.setValueAtTime(ff,t);if(ff2)f.frequency.exponentialRampToValueAtTime(ff2,t+dur);f.Q.value=q;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);
  s.connect(f);f.connect(g);g.connect(dest||this.sfx);s.start(t,Math.random()*.5);s.stop(t+dur+.05);
 },
 play(n,p=1){
  if(!this.ok())return;const tnow=performance.now();
  if(this.last[n]&&tnow-this.last[n]<(n==='bounce'?40:n==='cash'||n==='coin'?90:25))return;this.last[n]=tnow;
  const T=(...a)=>this.tone(...a),N=(...a)=>this.noise(...a);
  try{switch(n){
   case'click':T(900,.05,'sine',.12);T(1350,.04,'sine',.06,.015);break;
   case'pop':T(480,.08,'sine',.14,0,900);break;
   case'close':T(700,.07,'sine',.1,0,380);break;
   case'place':N(.09,.35,500);T(196,.14,'triangle',.28);T(784,.1,'sine',.1,.06);T(1568,.09,'sine',.06,.11);break;
   case'remove':N(.18,.3,900,'lowpass',1,0,200);T(220,.15,'triangle',.18,0,110);break;
   case'path':N(.05,.18,1800,'bandpass',1.2);T(330,.05,'triangle',.08);break;
   case'cash':T(1568,.07,'square',.045);T(2093,.16,'square',.045,.06);break;
   case'coin':T(1976,.05,'square',.03);T(2637,.12,'square',.03,.045);break;
   case'putt':N(.035,.35*p+.1,2600,'bandpass',1.4);T(260+260*p,.06,'triangle',.22);break;
   case'bounce':N(.05,Math.min(.45,.05+p*.05),900,'bandpass',2.2);T(170+p*8,.06,'sine',Math.min(.2,p*.03));break;
   case'bumper':T(520,.16,'square',.07,0,880);T(1040,.1,'sine',.08,.02);break;
   case'cup':T(210,.2,'sine',.45,0,110);N(.05,.25,2400,'bandpass',3,.07);N(.05,.18,2000,'bandpass',3,.15);N(.04,.12,1800,'bandpass',3,.22);break;
   case'splash':N(.55,.38,1600,'lowpass',.8,0,220);T(140,.25,'sine',.15,0,70);break;
   case'sizzle':N(.7,.25,4000,'highpass',.7,0,7000);T(90,.3,'sawtooth',.06,0,50);break;
   case'sink':T(300,.6,'sine',.2,0,60);N(.5,.15,800,'lowpass',1,0,100);break;
   case'portal':N(.35,.25,400,'bandpass',4,0,2600);T(330,.35,'sine',.1,0,990);break;
   case'boost':T(220,.25,'sawtooth',.06,0,880);N(.2,.15,1200,'bandpass',2,0,3200);break;
   case'whoosh':N(.25,.14,600,'bandpass',2,0,2000);break;
   case'fanfare':[523,659,784,1047].forEach((f,i)=>T(f,.22,'triangle',.16,i*.09));T(1319,.5,'triangle',.12,.36);T(1047,.5,'sine',.1,.36);break;
   case'birdie':[784,988,1175,1568].forEach((f,i)=>T(f,.14,'sine',.14,i*.07));N(.3,.08,6000,'highpass',1,.25);break;
   case'hio':[523,659,784,1047,1319,1568,2093].forEach((f,i)=>T(f,.25,'triangle',.15,i*.075));[1047,1319,1568].forEach(f=>T(f,1.1,'sine',.08,.55));break;
   case'levelup':[392,523,659,784,1047].forEach((f,i)=>T(f,.18,'square',.06,i*.08));T(1568,.6,'triangle',.1,.42);break;
   case'unlock':[262,330,392,523,659,784,1047].forEach((f,i)=>T(f,.3,'triangle',.14,i*.1));[523,659,784].forEach(f=>T(f,1.4,'sine',.07,.75));break;
   case'error':T(220,.12,'square',.07);T(165,.18,'square',.07,.11);break;
   case'meow':T(560,.13,'triangle',.13,0,900);T(900,.3,'triangle',.12,.11,500);T(1800,.22,'sine',.03,.11,1000);break;
   case'bark':for(const w of[0,.17]){N(.08,.35,750,'bandpass',3,w);T(420,.09,'sawtooth',.12,w,240);}break;
   case'sweep':N(.18,.1,3000,'highpass',.8,0,1200);break;
   case'quest':[659,784,1047].forEach((f,i)=>T(f,.18,'triangle',.15,i*.08));T(1319,.4,'sine',.1,.25);break;
   case'break':T(160,.3,'sawtooth',.08,0,60);N(.25,.2,500);break;
   case'repair':T(880,.06,'square',.05);T(1320,.08,'square',.05,.08);break;
   case'chime':T(1175,.3,'sine',.1);T(1568,.4,'sine',.07,.08);break;
  }}catch(e){}
 }
};
/* generative island-marimba background music */
const Music={playing:false,step:0,next:0,timer:null,seed:7,
 chords:[[0,4,7],[9,12,16],[5,9,12],[7,11,14],[0,4,7],[9,12,16],[2,5,9],[7,11,14]],
 start(){if(this.playing||!Snd.ctx)return;this.playing=true;this.next=Snd.ctx.currentTime+.15;this.loop();},
 stop(){this.playing=false;clearTimeout(this.timer);},
 loop(){if(!this.playing)return;const c=Snd.ctx;if(c.state==='running'){if(this.next<c.currentTime-1)this.next=c.currentTime+.05;while(this.next<c.currentTime+.3){this.note(this.step,this.next);this.step++;this.next+=60/100/2;}}else this.next=c.currentTime+.1;this.timer=setTimeout(()=>this.loop(),70);},
 hz(semi,oct){return 261.63*Math.pow(2,semi/12+oct);},
 mar(f,t,vol,dur=.5){const c=Snd.ctx,o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),g2=c.createGain();o.type='sine';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*4.01;g2.gain.value=.18;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0005,t+dur);
  o.connect(g);o2.connect(g2);g2.connect(g);g.connect(Snd.mus);o.start(t);o2.start(t);o.stop(t+dur+.05);o2.stop(t+dur+.05);},
 note(s,t){
  if(!Snd.musicOn||!Snd.on)return;
  const stepInBar=s%8,bar=Math.floor(s/8),ch=this.chords[Math.floor(bar/2)%8],loopN=Math.floor(s/128);
  const r=mulberry32(bar*977+this.seed+Math.floor(loopN/2)*31);
  if(stepInBar===0||stepInBar===5)this.mar(this.hz(ch[0],-1),t,.16,.7);
  if(stepInBar===3&&r()<.5)this.mar(this.hz(ch[2],-1),t,.08,.4);
  const arp=[0,1,2,1,0,2,1,2][stepInBar];this.mar(this.hz(ch[arp],0),t,.045,.35);
  const pent=[0,2,4,7,9,12,14,16],rhythm=[1,0,1,1,0,1,0,1];
  if(rhythm[stepInBar]&&r()<.62){let n=pent[Math.floor(r()*pent.length)];if(r()<.5)n=ch[Math.floor(r()*3)]+12;this.mar(this.hz(n,0),t,.075,.45);}
  if(stepInBar%2===1){const c=Snd.ctx,sb=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();sb.buffer=Snd.noiseBuf;f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(.025,t);g.gain.exponentialRampToValueAtTime(.0005,t+.05);sb.connect(f);f.connect(g);g.connect(Snd.mus);sb.start(t,Math.random());sb.stop(t+.06);}
 }
};
document.addEventListener('visibilitychange',()=>{if(!Snd.ctx)return;if(document.hidden)Snd.ctx.suspend().catch(()=>{});else if(Snd.unlocked)Snd.ctx.resume().catch(()=>{});});
