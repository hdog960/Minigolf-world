'use strict';
/* ============================== CORE UTILITIES ============================== */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, TAU=Math.PI*2;
const easeOut=t=>1-Math.pow(1-t,3), easeInOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, smooth=t=>t*t*(3-2*t);
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
let _rng=mulberry32((Date.now()^0x5bd1e995)>>>0);
const rnd=()=>_rng(), rint=(a,b)=>a+Math.floor(_rng()*(b-a+1)), rpick=a=>a[Math.floor(_rng()*a.length)], rrange=(a,b)=>a+_rng()*(b-a);
function rpickSeed(r,a){return a[Math.floor(r()*a.length)];}
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function hash2(a,b,s=0){let n=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(s|0,1442695041)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296;}
function vnoise(x,y,s=0){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 return lerp(lerp(hash2(xi,yi,s),hash2(xi+1,yi,s),u),lerp(hash2(xi,yi+1,s),hash2(xi+1,yi+1,s),u),v);}
function fbm(x,y,s=0){return vnoise(x,y,s)*.58+vnoise(x*2.13,y*2.13,s+7)*.28+vnoise(x*4.37,y*4.37,s+13)*.14;}
function hex2rgb(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255];}
function rgb2hex(r,g,b){return'#'+[r,g,b].map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('');}
const _shadeCache=new Map();
function shade(h,a){const k=h+a;let v=_shadeCache.get(k);if(v)return v;const[r,g,b]=hex2rgb(h);v=a>=0?rgb2hex(r+(255-r)*a,g+(255-g)*a,b+(255-b)*a):rgb2hex(r*(1+a),g*(1+a),b*(1+a));_shadeCache.set(k,v);return v;}
function mix(a,b,t){const A=hex2rgb(a),B=hex2rgb(b);return rgb2hex(lerp(A[0],B[0],t),lerp(A[1],B[1],t),lerp(A[2],B[2],t));}
function rgba(h,a){const[r,g,b]=hex2rgb(h);return`rgba(${r},${g},${b},${a})`;}
const fmt$=n=>(n<0?'-$':'$')+Math.abs(Math.round(n)).toLocaleString('en-US');
function fmtK(n){const a=Math.abs(n),s=n<0?'-':'';if(a>=1e6)return s+(a/1e6).toFixed(a>=1e7?1:2).replace(/\.?0+$/,'')+'M';if(a>=1e4)return s+(a/1e3).toFixed(1).replace(/\.0$/,'')+'k';return s+Math.round(a).toLocaleString('en-US');}
function fmtClock(m){let h=Math.floor(m/60)%24;const mm=Math.floor(m%60),ap=h>=12?'PM':'AM';h=h%12||12;return h+':'+String(mm).padStart(2,'0')+' '+ap;}
function makeCanvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const nowMs=()=>performance.now();
const IMG={};
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}
function lsDel(k){try{localStorage.removeItem(k);}catch(e){}}

/* ============================== WORLD LAYOUT ==============================
 The island is a 3x3 grid of 21x21 worlds (the top-left block is open sea).
 Every world is cut by path lines every 7 tiles into nine 6x6 lots; a course
 (4x4) sits in the front corner of a lot, leaving a 2-tile back margin for
 shops, trees and decorations. A boardwalk runs along the two front shores. */
const MAP=74, OFF=3, BLK=21, LOTP=7, ISL1=OFF+3*BLK; // ISL1 = 66, the front boardwalk row/column
const ZONE_IDS=['classic','pirate','volcano','space','west','arctic','fantasy','dino'];
const OCEAN=255;
const ZONE_GRID=[[OCEAN,6,4],[7,3,1],[5,2,0]];
const UNLOCK_ORDER=['pirate','volcano','space','west','arctic','fantasy','dino'];
const GATE={x:59,y:67}, PIER_END={x:59,y:71}, LANDING={x0:56,x1:62,y0:67,y1:68};
const ISLAND=[[24,3],[67,3],[67,67],[63,67],[63,69],[56,69],[56,67],[3,67],[3,24],[24,24]];

/* ============================== THEMES ============================== */
const THEMES={
 classic:{id:'classic',name:'Main Plaza',short:'Plaza',accent:'#45c25d',
  ground:['#6cc04a','#64b844','#73c650','#5db241'],gs:'lawn',stripes:true,shore:'#f0dba0',wet:'#cdb37c',cliff:['#d9b47c','#b98f5a','#8a6238'],amb:'butterfly',
  path:{a:'#e0a07c',b:'#cf8b68',edge:'#8a4f3a',curb:'#f2e2cc',style:'brick'},
  bld:{wall:'#fff1dc',wall2:'#efd2b0',roof:'#e5483e',trim:'#6e4227',style:'gable',aw:['#e5483e','#ffffff'],sign:'#2e6fd8'},
  golf:{felt:'#3cb04e',felt2:'#35a346',rail:'#c4683f',railTop:'#e58d5d',railStyle:'brick',haz:'water',bg:'#5db246',bg2:'#53a43d',deco:'shrub',post:'pot',mill:['#f3eee4','#d0483c']},
  lamp:'#2b3340',bench:'#a8673b',unlock:0,mult:1,
  names:['Windmill Way','Lucky Links','Putt Palace','Sunny Fairways','Bogey Boulevard','Hole Sweet Hole','Tee Time Terrace','Plaza Putters','Fountain Fairway','Clubhouse Classic']},
 pirate:{id:'pirate',name:'Pirate World',short:'Pirate',accent:'#f2b233',
  ground:['#7ccf3e','#73c539','#83d443','#6cbd35'],gs:'tropic',stripes:true,shore:'#f6e0a2',wet:'#d6bd84',cliff:['#e3c283','#c79c5e','#94703f'],amb:'butterfly',
  path:{a:'#c99358',b:'#b67f48',edge:'#5f3c1f',curb:'#8a5a2e',style:'planks'},
  bld:{wall:'#c98d54',wall2:'#a8703e',roof:'#7b4c2b',trim:'#3d2412',style:'gable',aw:['#d93a32','#f6efe0'],sign:'#3d2412'},
  golf:{felt:'#38b04d',felt2:'#31a245',rail:'#94602f',railTop:'#c08a50',railStyle:'wood',haz:'water',bg:'#efd38c',bg2:'#e4c57a',deco:'palm',post:'barrel',mill:['#c8955a','#2a1d14']},
  lamp:'#3a2a1c',bench:'#8b5a2b',unlock:0,mult:1.1,
  names:['Pirate Plank','Cannonball Cove','Skull Rock Links','Treasure Trail',"Parrot's Perch",'Shipwreck Shores','Jolly Roger Greens','Buccaneer Bay','Kraken Corner','Doubloon Dunes']},
 volcano:{id:'volcano',name:'Volcano World',short:'Volcano',accent:'#ff6a1f',
  ground:['#5e4c4e','#554447','#645254','#4f4144'],gs:'basalt',shore:'#3a3236',wet:'#272225',cliff:['#4c4044','#3a3034','#262022'],amb:'ember',
  path:{a:'#3c3639',b:'#322d30',edge:'#ff7a1a',curb:'#1e1a1c',style:'basalt'},
  bld:{wall:'#8a5a3a',wall2:'#6e4529',roof:'#dcb45c',trim:'#3a2418',style:'thatch',aw:['#ff6a1a','#2b2224'],sign:'#ff6a1a'},
  golf:{felt:'#7ac142',felt2:'#6eb23a',rail:'#2b2427',rail2:'#ff6a1a',railTop:'#4a4044',railStyle:'obsidian',haz:'lava',bg:'#3a3135',bg2:'#322a2e',deco:'lavarock',post:'lavarock',mill:['#ff8a2a','#3a2a28']},
  lamp:'#5a3a22',bench:'#6e4529',unlock:25000,mult:1.25,
  names:['Lava Links','Magma Mile','Eruption Alley','Ember Greens','Obsidian Oasis','Fire Fern Falls','Ash Cloud Course','Cinder Circuit','Pyro Putt','Scorch Spur']},
 space:{id:'space',name:'Space World',short:'Space',accent:'#8f6bff',
  ground:['#4c3f88','#45397f','#52448f','#403677'],gs:'moon',shore:'#2c2358',wet:'#1d1640',cliff:['#5a4a9a','#45387c','#2e2458'],amb:'star',
  path:{a:'#97a1b5',b:'#8790a5',edge:'#3ae8ff',curb:'#5d667c',style:'metal'},
  bld:{wall:'#e9eef8',wall2:'#c3cbe0',roof:'#5e7cf0',trim:'#2a2f55',style:'dome',aw:['#7a4df0','#38e8ff'],sign:'#7a4df0'},
  golf:{felt:'#7a52e0',felt2:'#6d47d0',rail:'#9aa6bd',rail2:'#38e8ff',railTop:'#d3dbea',railStyle:'metal',haz:'void',bg:'#140f33',bg2:'#1b1542',deco:'stars',post:'crystal',mill:['#d8e0f0','#7a4df0']},
  lamp:'#3a3f66',bench:'#7c86a8',unlock:60000,mult:1.4,
  names:['Zero-G Greens','Asteroid Alley','Orbit Links','Nebula Nine','Rocket Run','Comet Course','Moonwalk Mile','Galaxy Green','Lunar Loop','Starlight Strip']},
 west:{id:'west',name:'Wild West',short:'West',accent:'#e0893a',
  ground:['#e5b46c','#dcaa64','#eabb74','#d4a15a'],gs:'desert',shore:'#eec98a',wet:'#c9a266',cliff:['#df8a4e','#c16c38','#9a4e26'],amb:'dust',
  path:{a:'#b88350',b:'#a67444',edge:'#5e3b1f',curb:'#8a5a32',style:'dirt'},
  bld:{wall:'#b47843',wall2:'#93602f',roof:'#7a4a24',trim:'#3a2210',style:'western',aw:['#c8352c','#f4e6c8'],sign:'#3a2210'},
  golf:{felt:'#46ae4b',felt2:'#3da043',rail:'#8a5a2e',railTop:'#b47e48',railStyle:'wood',haz:'quicksand',bg:'#e1af63',bg2:'#d5a157',deco:'cactus',post:'cactus',mill:['#c8a070','#5a3a1e']},
  lamp:'#3a2210',bench:'#93602f',unlock:110000,mult:1.5,
  names:['Gold Rush Greens','Dusty Dunes','Saloon Swing','Tumbleweed Trail','Canyon Putt','High Noon Holes','Sheriff Shot','Mesa Mini','Rattlesnake Run','Prospector Path']},
 arctic:{id:'arctic',name:'Arctic World',short:'Arctic',accent:'#57c4ff',
  ground:['#eef5fb','#e6eff8','#f5f9fd','#dfeaf5'],gs:'snow',shore:'#dceef9',wet:'#b7d6ec',cliff:['#d4eaf8','#aed3ee','#86b6dc'],amb:'snow',
  path:{a:'#9cb1c6',b:'#8ba1b6',edge:'#ffffff',curb:'#6d859c',style:'snowstone'},
  bld:{wall:'#dcecf8',wall2:'#b9d4ea',roof:'#3d7fc4',trim:'#24476e',style:'snow',aw:['#3d8fe0','#ffffff'],sign:'#24476e'},
  golf:{felt:'#3cb3c6',felt2:'#35a4b6',rail:'#9fd3ee',railTop:'#e8f7ff',railStyle:'ice',haz:'icewater',bg:'#edf5fc',bg2:'#e0ecf8',deco:'snowpine',post:'snowman',mill:['#e8f6ff','#3d7fc4']},
  lamp:'#24476e',bench:'#8a6a4a',unlock:180000,mult:1.65,
  names:['Frozen Fairway','Polar Putt','Igloo Links','Glacier Greens','Penguin Pass','Aurora Alley','Snowdrift Swing','Blizzard Bend','Tundra Tee','Icicle Isle']},
 fantasy:{id:'fantasy',name:'Fairy Tale World',short:'Fairy Tale',accent:'#c86bff',
  ground:['#5fc44e','#57ba47','#66ca55','#52b043'],gs:'meadow',stripes:true,shore:'#eedfae',wet:'#cbbb88',cliff:['#d5cbe0','#b8acc6','#9086a4'],amb:'sparkle',
  path:{a:'#d0aee0',b:'#bf9cd2',edge:'#6f4688',curb:'#f6eefa',style:'pinkbrick'},
  bld:{wall:'#fbeed9',wall2:'#e6d2b8',roof:'#8b4fd0',trim:'#d9a52a',style:'turret',aw:['#8b4fd0','#ffd84a'],sign:'#8b4fd0'},
  golf:{felt:'#df629c',felt2:'#d2558e',rail:'#b5aea4',railTop:'#ddd6cc',railStyle:'stone',haz:'moat',bg:'#62bf4f',bg2:'#58b247',deco:'flowers',post:'mushroom',mill:['#ffd84a','#8b4fd0']},
  lamp:'#7a5a1a',bench:'#9a6aa8',unlock:270000,mult:1.8,
  names:["Dragon's Den",'Royal Greens','Enchanted Links','Wizard Way','Unicorn Hollow','Crystal Keep','Fairy Ring Fairway','Pixie Path','Glass Slipper Greens','Beanstalk Bend']},
 dino:{id:'dino',name:'Dinosaur World',short:'Dino',accent:'#7bd23f',
  ground:['#40a13a','#389434','#46aa40','#348b30'],gs:'jungle',shore:'#d9c48b',wet:'#b39f68',cliff:['#8f7f5c','#706248','#524634'],amb:'firefly',
  path:{a:'#c8aa7d',b:'#b89a6e',edge:'#6d5634',curb:'#8a7450',style:'stepping'},
  bld:{wall:'#9b6b3e',wall2:'#7d5330',roof:'#cfb264',trim:'#3d6b2a',style:'thatch',aw:['#4a9a3a','#e8d8a0'],sign:'#3d6b2a'},
  golf:{felt:'#4ab346',felt2:'#41a33e',rail:'#7a5532',railTop:'#a07849',railStyle:'log',haz:'tar',bg:'#2f7f30',bg2:'#29732a',deco:'fern',post:'egg',mill:['#e8dcc0','#6d5634']},
  lamp:'#4a3a22',bench:'#7d5330',unlock:400000,mult:2,
  names:['Jurassic Links','Raptor Ridge','Fossil Fairway','T-Rex Trail','Tar Pit Putt','Dino Valley','Meteor Meadow','Amber Alley','Pterodactyl Peak','Stego Stretch']},
};
const HAZ_NAMES={water:'Water',lava:'Lava',void:'Black hole',quicksand:'Quicksand',icewater:'Icy water',moat:'Moat',tar:'Tar pit'};

/* ============================== ITEMS ============================== */
// cat: paths|courses|shops|amenity|decor ; hgt = sprite height above the footprint (px); upkeep is per day
const ITEMS={
 path:{cat:'paths',name:'Path',cost:15,w:1,h:1,hgt:0,desc:'Guests only walk on paths. Drag to paint.'},
 course:{cat:'courses',name:'Mini golf course',cost:4000,perHole:1000,w:4,h:4,hgt:60,desc:'Opens with 3 holes; grow it to 9. Fits the front of any lot.'},
 snack:{cat:'shops',name:'Snack shack',cost:2500,w:2,h:2,hgt:80,svc:'food',price:7,upkeep:80,desc:'Burgers and fries. Fixes hunger.'},
 drinks:{cat:'shops',name:'Drink stand',cost:1200,w:1,h:1,hgt:64,svc:'drink',price:4,upkeep:35,desc:'Cold lemonade. Fixes thirst.'},
 icecream:{cat:'shops',name:'Ice cream cart',cost:1600,w:1,h:1,hgt:64,svc:'treat',price:5,upkeep:40,desc:'A treat that makes guests happier.'},
 restroom:{cat:'shops',name:'Restrooms',cost:1800,w:2,h:2,hgt:72,svc:'toilet',price:0,upkeep:50,desc:'Every park needs them. Free to use.'},
 gift:{cat:'shops',name:'Gift shop',cost:4500,w:2,h:2,hgt:84,svc:'gift',price:15,upkeep:90,desc:'Souvenirs for happy guests with cash to spare.'},
 bench:{cat:'amenity',name:'Bench',cost:120,w:1,h:1,hgt:24,svc:'rest',desc:'Tired guests sit and rest here.'},
 bin:{cat:'amenity',name:'Trash can',cost:90,w:1,h:1,hgt:28,desc:'Guests drop less litter nearby.'},
 lamp:{cat:'amenity',name:'Lamp post',cost:160,w:1,h:1,hgt:64,appeal:1,light:true,desc:'Lights up the night.'},
 // classic decor
 tree:{cat:'decor',theme:'classic',name:'Oak tree',cost:220,hgt:70,appeal:3},
 pine:{cat:'decor',theme:'classic',name:'Pine tree',cost:200,hgt:78,appeal:3},
 bush:{cat:'decor',theme:'classic',name:'Round bush',cost:90,hgt:26,appeal:2},
 flowers:{cat:'decor',theme:'classic',name:'Flower bed',cost:140,hgt:20,appeal:3},
 hedge:{cat:'decor',theme:'classic',name:'Hedge',cost:90,hgt:26,appeal:1},
 trophy:{cat:'decor',theme:'classic',name:'Golden ball statue',cost:900,hgt:56,appeal:6},
 fountain:{cat:'decor',theme:'classic',name:'Fountain',cost:2400,w:2,h:2,hgt:62,appeal:12},
 // pirate
 palm:{cat:'decor',theme:'pirate',name:'Palm tree',cost:240,hgt:88,appeal:3},
 pflag:{cat:'decor',theme:'pirate',name:'Pirate flag',cost:260,hgt:76,appeal:3},
 chest:{cat:'decor',theme:'pirate',name:'Treasure chest',cost:520,hgt:36,appeal:4},
 cannon:{cat:'decor',theme:'pirate',name:'Cannon',cost:480,hgt:34,appeal:4},
 barrels:{cat:'decor',theme:'pirate',name:'Barrel stack',cost:300,hgt:42,appeal:3},
 ship:{cat:'decor',theme:'pirate',name:'Pirate ship',cost:9000,w:3,h:3,hgt:138,appeal:22},
 // volcano
 tiki:{cat:'decor',theme:'volcano',name:'Tiki totem',cost:420,hgt:68,appeal:4},
 lavarock:{cat:'decor',theme:'volcano',name:'Lava rock',cost:300,hgt:36,appeal:3},
 obsidian:{cat:'decor',theme:'volcano',name:'Obsidian shards',cost:380,hgt:46,appeal:3},
 torch:{cat:'decor',theme:'volcano',name:'Tiki torch',cost:260,hgt:64,appeal:3,light:true},
 fumarole:{cat:'decor',theme:'volcano',name:'Steam vent',cost:450,hgt:28,appeal:4},
 volcano:{cat:'decor',theme:'volcano',name:'Volcano',cost:12000,w:3,h:3,hgt:122,appeal:24},
 // space
 rocket:{cat:'decor',theme:'space',name:'Rocket',cost:650,hgt:96,appeal:5},
 alien:{cat:'decor',theme:'space',name:'Alien statue',cost:520,hgt:60,appeal:4},
 dish:{cat:'decor',theme:'space',name:'Radar dish',cost:480,hgt:60,appeal:3},
 crystal:{cat:'decor',theme:'space',name:'Energy crystal',cost:420,hgt:54,appeal:4,light:true},
 planet:{cat:'decor',theme:'space',name:'Planet globe',cost:560,hgt:64,appeal:4},
 ufo:{cat:'decor',theme:'space',name:'Flying saucer',cost:14000,w:3,h:3,hgt:114,appeal:26},
 // west
 cactus:{cat:'decor',theme:'west',name:'Cactus',cost:220,hgt:60,appeal:3},
 wagon:{cat:'decor',theme:'west',name:'Covered wagon',cost:600,hgt:48,appeal:4},
 hay:{cat:'decor',theme:'west',name:'Hay bales',cost:200,hgt:32,appeal:2},
 wanted:{cat:'decor',theme:'west',name:'Wanted board',cost:320,hgt:48,appeal:3},
 pump:{cat:'decor',theme:'west',name:'Wind pump',cost:700,hgt:100,appeal:5},
 tower:{cat:'decor',theme:'west',name:'Water tower',cost:8000,w:2,h:2,hgt:128,appeal:18},
 // arctic
 snowman:{cat:'decor',theme:'arctic',name:'Snowman',cost:300,hgt:60,appeal:4},
 spine:{cat:'decor',theme:'arctic',name:'Snowy pine',cost:240,hgt:78,appeal:3},
 icecrystal:{cat:'decor',theme:'arctic',name:'Ice crystal',cost:380,hgt:52,appeal:4},
 penguin:{cat:'decor',theme:'arctic',name:'Penguin',cost:460,hgt:42,appeal:5},
 sled:{cat:'decor',theme:'arctic',name:'Sled',cost:260,hgt:24,appeal:2},
 igloo:{cat:'decor',theme:'arctic',name:'Igloo',cost:15000,w:3,h:3,hgt:88,appeal:26},
 // fairy tale
 turret:{cat:'decor',theme:'fantasy',name:'Castle turret',cost:900,hgt:102,appeal:6},
 shroom:{cat:'decor',theme:'fantasy',name:'Magic mushroom',cost:360,hgt:56,appeal:4},
 banner:{cat:'decor',theme:'fantasy',name:'Royal banner',cost:300,hgt:78,appeal:3},
 pcrystal:{cat:'decor',theme:'fantasy',name:'Pink crystal',cost:420,hgt:54,appeal:4,light:true},
 topiary:{cat:'decor',theme:'fantasy',name:'Topiary',cost:380,hgt:58,appeal:4},
 castle:{cat:'decor',theme:'fantasy',name:'Castle',cost:20000,w:3,h:3,hgt:144,appeal:30},
 // dino
 fern:{cat:'decor',theme:'dino',name:'Giant fern',cost:200,hgt:38,appeal:3},
 nest:{cat:'decor',theme:'dino',name:'Dino nest',cost:420,hgt:28,appeal:4},
 bones:{cat:'decor',theme:'dino',name:'Fossil bones',cost:560,hgt:42,appeal:4},
 cycad:{cat:'decor',theme:'dino',name:'Cycad palm',cost:260,hgt:66,appeal:3},
 btorch:{cat:'decor',theme:'dino',name:'Bamboo torch',cost:260,hgt:64,appeal:3,light:true},
 trex:{cat:'decor',theme:'dino',name:'T-Rex statue',cost:22000,w:3,h:3,hgt:136,appeal:32},
 // special
 gate:{cat:'special',name:'Entrance gate',cost:0,w:3,h:1,hgt:124},
};
for(const k in ITEMS){const it=ITEMS[k];it.id=k;it.w=it.w||1;it.h=it.h||1;}
const DECOR_BY_THEME={};
for(const z of ZONE_IDS)DECOR_BY_THEME[z]=Object.values(ITEMS).filter(i=>i.cat==='decor'&&i.theme===z).map(i=>i.id);
// wild plants that grow on unbuilt land, per world (repeats = more common)
const NATURAL={classic:['tree','bush','tree','pine','bush','flowers'],pirate:['palm','palm','palm','bush','barrels'],volcano:['lavarock','obsidian','palm','lavarock','fumarole','palm'],space:['crystal','crystal','planet','crystal'],west:['cactus','cactus','hay','cactus'],arctic:['spine','spine','icecrystal','spine','snowman'],fantasy:['shroom','tree','topiary','pcrystal','bush'],dino:['fern','cycad','fern','cycad','fern']};
const STAFF={
 janitor:{name:'Janitor',wage:10,desc:'Sweeps litter off the paths.'},
 mechanic:{name:'Mechanic',wage:14,desc:'Services courses and fixes breakdowns.'},
 entertainer:{name:'Mascot',wage:12,desc:'Cheers up guests nearby.'},
};
// golf editor features unlocked by world
const FEATURE_UNLOCK={boost:'volcano',well:'space',move:'west',ice:'arctic',port:'fantasy'};
const FIRST_NAMES=['Ava','Liam','Mia','Noah','Zoe','Eli','Ivy','Leo','Ruby','Max','Luna','Finn','Nora','Owen','Isla','Jack','Maya','Theo','Lily','Sam','Rosa','Kai','Ella','Ben','Cora','Dev','Hana','Omar','Pia','Raj','Tess','Uma','Wes','Yara','Ari','Bea','Cal','Dina','Ezra','Faye','Gus','Hugo','Iris','Jude','Kira','Lou','Milo','Nia','Otto','Quin','Amara','Kofi','Imani','Malik','Zuri','Andre','Keisha','Darius'];
const STAFF_NAMES=['Pat','Rory','Sky','Jo','Alex','Casey','Drew','Frankie','Jamie','Kit','Morgan','Reese','Robin','Sasha','Toni','Val'];

/* ============================== GUIDE, PETS AND ICONS ============================== */
const GUIDE={name:'Lion Oaks',first:'Lion'};
// coat: main fur, belly: chest/underside, ear: shape, tail: shape, muzzle: long|mid|flat, size: body scale, legs: leg length scale
const PET_BREEDS={
 dog:[
  {id:'golden',name:'Golden Retriever',coat:'#e2a650',coat2:'#f2c47c',belly:'#f6d9a4',ear:'flop',tail:'plume',muzzle:'long',size:1},
  {id:'yellowlab',name:'Yellow Lab',coat:'#ecca8e',coat2:'#f7dfb2',belly:'#faeacb',ear:'flop',tail:'otter',muzzle:'long',size:1},
  {id:'choclab',name:'Chocolate Lab',coat:'#734629',coat2:'#8f5c3a',belly:'#7c4e30',ear:'flop',tail:'otter',muzzle:'long',size:1,nose:'#3b231a'},
  {id:'dalmatian',name:'Dalmatian',coat:'#fbfbf7',coat2:'#ffffff',belly:'#ffffff',ear:'flop',tail:'whip',muzzle:'long',size:1,spots:'#22222a'},
  {id:'beagle',name:'Beagle',coat:'#cf8d48',coat2:'#e3a564',belly:'#fff7ea',ear:'long',tail:'flag',muzzle:'mid',size:.86,saddle:'#2c2426',blaze:true},
  {id:'corgi',name:'Corgi',coat:'#e48c38',coat2:'#f2a65a',belly:'#fff6e6',ear:'tall',tail:'stub',muzzle:'mid',size:.88,legs:.55,blaze:true},
  {id:'husky',name:'Husky',coat:'#737b8b',coat2:'#8e96a6',belly:'#f4f6fa',ear:'prick',tail:'curl',muzzle:'mid',size:1.04,mask:'husky',eye:'#4fb3ff'},
  {id:'pug',name:'Pug',coat:'#e6c894',coat2:'#f0d8ac',belly:'#efd6aa',ear:'button',tail:'curl',muzzle:'flat',size:.78,mask:'pug'},
  {id:'shepherd',name:'German Shepherd',coat:'#c98b48',coat2:'#dba465',belly:'#dcaa6c',ear:'prick',tail:'brush',muzzle:'long',size:1.1,saddle:'#2a211f',mask:'shepherd'},
  {id:'poodle',name:'Poodle',coat:'#f6f0e6',coat2:'#ffffff',belly:'#ffffff',ear:'poodle',tail:'pom',muzzle:'long',size:.94,fluffy:true},
  {id:'collie',name:'Border Collie',coat:'#2a2830',coat2:'#3c3a44',belly:'#ffffff',ear:'semi',tail:'plume',muzzle:'long',size:1,blaze:true,collarWhite:true},
 ],
 cat:[
  {id:'orange',name:'Orange Tabby',coat:'#f29a40',coat2:'#f8b867',belly:'#fde3bd',stripe:'#c4621a',eye:'#86c64a'},
  {id:'gray',name:'Gray Tabby',coat:'#9ca2ad',coat2:'#b8bdc6',belly:'#eceef2',stripe:'#5b616d',eye:'#e9b33c'},
  {id:'black',name:'Black Cat',coat:'#2a2930',coat2:'#3b3a44',belly:'#33323a',eye:'#f2c230'},
  {id:'siamese',name:'Siamese',coat:'#f3e6cf',coat2:'#fbf3e4',belly:'#fbf3e4',points:'#5a3f31',eye:'#5ab4ff'},
  {id:'calico',name:'Calico',coat:'#fbf6ee',coat2:'#ffffff',belly:'#ffffff',patch1:'#ee9240',patch2:'#2e2c32',eye:'#86c64a'},
  {id:'tuxedo',name:'Tuxedo',coat:'#2a2930',coat2:'#3b3a44',belly:'#ffffff',bib:true,eye:'#86c64a'},
  {id:'white',name:'Snowy White',coat:'#fbfbfd',coat2:'#ffffff',belly:'#ffffff',eye:'#5ab4ff',eye2:'#e9b33c'},
  {id:'mainecoon',name:'Maine Coon',coat:'#8c6545',coat2:'#a77f5c',belly:'#ead6b8',stripe:'#4f3625',eye:'#c9a332',fluffy:true},
 ]};
const PET_NAMES={dog:['Buddy','Max','Bella','Cooper','Daisy','Charlie','Rosie','Biscuit','Maple','Scout','Pepper','Ziggy','Nala','Waffles','Peanut','Bear','Sunny','Rufus','Hazel','Tucker'],cat:['Whiskers','Mittens','Luna','Oliver','Cleo','Simba','Pumpkin','Shadow','Nugget','Pixel','Tiger','Misty','Socks','Ginger','Mochi','Felix','Olive','Toast']};
const COLLARS=['#e5483e','#39c25a','#ffcf3a','#ff6fae','#8b52f2','#ff9d1c'];
function petBreed(p){const list=PET_BREEDS[p&&p.kind]||PET_BREEDS.dog;return list.find(b=>b.id===(p&&p.breed))||list[0];}
// player icons: faces from the character sheets plus a few drawn ones
const AVATARS=['av_7','av_0','av_1','av_6','av_3','av_5','av_4','av_2','pet','ball','flag'];
