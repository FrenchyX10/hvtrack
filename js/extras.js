'use strict';
// Extra race toys. They sit on top of the solo race and do not change the car physics, the place prizes, or the shop.
// Daily garage gift, horn, finish fireworks, near miss, slipstream, coin streak, clean finish, comeback,
// secret name AURORA, garage badges, faster-lap callout, rival names, personal best, and a start motto.
const XBADGE={
  first:'FIRST RACE', win:'FIRST WIN', podium:'PODIUM', streak:'STREAK', collector:'COLLECTOR',
  honker:'HONKER', clean:'CLEAN', comeback:'COMEBACK', daily:'DAILY', ten:'TEN RACES', best:'RECORD', aurora:'AURORA'
};
const XLINES=[
  'KEEP IT ON THE PAINT.','THREE LAPS. NO EXCUSES.','THE BOTS BROUGHT SNACKS.','SMOOTH HANDS, LOUD EXIT.',
  'FIRST CORNER TELLS THE TRUTH.','DRAFT THEM, THEN LEAVE.','COINS LIKE A FAST CAR.','DONT MAILBOX THE WALL.',
  'NITRO IS A PROMISE.','LOOK THROUGH THE BEND.','A CLEAN CAR IS A FAST CAR.','THEY BLINK. YOU DONT.'
];
const XRIVALS=['BOLT','SUNNY','CLOVER','VIOLET','PIP'];
var XTRA=null;
var xToastTimer=0, xDailyDone=false;

function xhash(s){ let h=2166136261; for(let i=0;i<s.length;i++) h=Math.imul(h^s.charCodeAt(i),16777619); return h>>>0; }
function xday(){ const d=new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }
function xbag(){
  if(!SAVE.x||typeof SAVE.x!=='object') SAVE.x={};
  const x=SAVE.x;
  if(!x.badges||typeof x.badges!=='object') x.badges={};
  if(!x.best||typeof x.best!=='object') x.best={};
  x.pickups=x.pickups|0; x.horns=x.horns|0; x.races=x.races|0;
  return x;
}
function xunlock(id){
  const x=xbag(), name=XBADGE[id];
  if(!name||x.badges[id]) return '';
  x.badges[id]=1;
  try{ if(typeof saveGame==='function') saveGame(); }catch(e){}
  return name;
}
function xtoast(msg){
  const el=typeof $==='function'?$('xtoast'):null;
  if(!el||!msg) return;
  el.textContent=msg; el.classList.add('on');
  clearTimeout(xToastTimer);
  xToastTimer=setTimeout(()=>{ el.classList.remove('on'); },1700);
}
function xpayOk(){ return !(typeof difficulty!=='undefined'&&difficulty==='easy')&&!(typeof DIFF!=='undefined'&&DIFF.explore); }
function xendless(){ return (typeof INFINITE_NITRO!=='undefined'&&INFINITE_NITRO)||(typeof DIFF!=='undefined'&&DIFF.explore)||(typeof mpInfiniteNitro==='function'&&mpInfiniteNitro()); }
function xfresh(){
  XTRA={did:false,motto:false,lap:1,lapAt:0,lapDur:0,worst:1,hornCd:0,miss:0,missGive:0,slip:0,slipOn:false,slipGive:0,streak:0,streakPaid:false,coinAt:0,lines:[],padX:false,spark:0,rival:false};
  return XTRA;
}
function extrasAurora(){
  let n='';
  try{ if(typeof mp!=='undefined'&&mp&&mp.name) n=mp.name; else n=sessionStorage.getItem('cr-mp-name')||''; }catch(e){}
  return String(n||'').toUpperCase()==='AURORA';
}
function extrasHonk(){
  const s=XTRA||xfresh();
  if(s.hornCd>0) return;
  if(typeof race==='undefined'||!race||race.state==='menu'||race.state==='loading'||race.state==='cutscene') return;
  if(typeof uiTop==='function'&&uiTop()) return;
  if(typeof paused!=='undefined'&&paused) return;
  s.hornCd=0.45;
  if(typeof beep==='function'){ beep(466,0.07); beep(622,0.09,'square',0.04); beep(784,0.12,'square',0.08); }
  const x=xbag(); x.horns++;
  const badge=x.horns>=5?xunlock('honker'):'';
  if(badge) xtoast('BADGE '+badge);
  else if(x.horns<=5){ try{ if(typeof saveGame==='function') saveGame(); }catch(e){} }
}
function extrasFireworks(){
  if(typeof emit!=='function'||typeof car==='undefined'||!car) return;
  const col=race.place===1?[1,.86,.25]:race.place===2?[.86,.9,1]:race.place===3?[.9,.58,.28]:[.45,.75,1];
  for(let i=0;i<24;i++){
    const a=i/24*6.2832;
    emit(car.x,car.y+1.5,car.z,Math.cos(a)*12,7+(i%4)*1.5,Math.sin(a)*12,0.75,0.2,col,{grav:16,a:1});
  }
}
function extrasFinish(){
  const s=XTRA||xfresh();
  if(s.did||typeof race==='undefined'||race.state!=='finished') return;
  s.did=true;
  const x=xbag(), lines=[], badges=[];
  const add=id=>{ const t=xunlock(id); if(t) badges.push(t); };
  x.races++;
  add('first');
  if(race.place===1) add('win');
  if(race.place>=1&&race.place<=3) add('podium');
  if(x.races>=10) add('ten');
  if(extrasAurora()) add('aurora');
  const id=typeof LV!=='undefined'&&LV&&LV.id;
  if(id&&race.finishT>0){
    const prev=x.best[id];
    if(prev==null||race.finishT+0.001<prev){
      x.best[id]=+race.finishT.toFixed(3);
      lines.push('NEW BEST '+(typeof fmt==='function'?fmt(race.finishT):race.finishT.toFixed(1)));
      add('best');
    } else lines.push('BEST '+(typeof fmt==='function'?fmt(prev):(+prev).toFixed(1)));
  }
  let bonus=0;
  if(xpayOk()&&typeof car!=='undefined'&&car&&car.damage<0.08&&race.place>=1&&race.place<=5){ bonus+=10; lines.push('CLEAN +10'); add('clean'); }
  if(xpayOk()&&race.place===1&&s.worst>=4){ bonus+=10; lines.push('COMEBACK +10'); add('comeback'); }
  if(bonus&&typeof bankCoins==='function') bankCoins(bonus);
  if(badges.length) lines.push('BADGE '+badges.slice(0,3).join(', '));
  s.lines=lines;
  try{ if(typeof saveGame==='function') saveGame(); }catch(e){}
  extrasFireworks();
  if(lines.length) xtoast(lines[0]);
}
function extrasStreak(){
  const s=XTRA||xfresh(), now=performance.now();
  const x=xbag(); x.pickups++;
  if(now-(s.coinAt||0)<14000) s.streak=(s.streak|0)+1; else s.streak=1;
  s.coinAt=now;
  if(x.pickups>=10){ const b=xunlock('collector'); if(b) xtoast('BADGE '+b); }
  if(!xpayOk()){ try{ if(typeof saveGame==='function') saveGame(); }catch(e){} return; }
  if(s.streak===2){ if(typeof bankCoins==='function') bankCoins(2); xtoast('STREAK +2'); }
  if(s.streak>=3&&!s.streakPaid){ s.streakPaid=true; if(typeof bankCoins==='function') bankCoins(4); const b=xunlock('streak'); xtoast(b?'BADGE '+b:'STREAK +4'); }
  try{ if(typeof saveGame==='function') saveGame(); }catch(e){}
}
function extrasDaily(){
  if(xDailyDone) return;
  if(typeof saveFailed==='undefined'||(!saveDb&&!saveFailed)) return;
  xDailyDone=true;
  const x=xbag();
  const key=xday();
  if(x.day===key) return;
  x.day=key;
  if(typeof bankCoins==='function') bankCoins(20);
  const b=xunlock('daily');
  try{ if(typeof saveGame==='function') saveGame(); }catch(e){}
  xtoast(b?'GARAGE GIFT +20  ·  BADGE '+b:'GARAGE GIFT +20');
}
function extrasSay(msg){ if(typeof setPop==='function'&&race.popT<0.35) setPop(msg,false); }
function extrasRace(dt){
  const s=XTRA; if(!s||typeof car==='undefined'||!car) return;
  s.hornCd=Math.max(0,(s.hornCd||0)-dt);
  s.miss=Math.max(0,(s.miss||0)-dt);
  s.spark=(s.spark||0)+dt;
  if(race.state==='countdown'&&!s.motto){
    s.motto=true;
    const id=(typeof LV!=='undefined'&&LV&&LV.id)||'track';
    xtoast(XLINES[xhash(id+'|'+xday())%XLINES.length]);
  }
  if(race.state!=='race') return;
  if(typeof rank==='function'){ const r=rank(); if(r>s.worst) s.worst=r; }
  if(race.lap>s.lap){
    const dur=(race.t||0)-(s.lapAt||0);
    if(s.lapDur&&dur+0.2<s.lapDur) extrasSay('FASTER LAP');
    s.lapDur=dur; s.lapAt=race.t||0; s.lap=race.lap;
  }
  if(!s.rival&&race.t>2&&typeof AIS!=='undefined'&&typeof playerProg==='function'){
    let best=null, gap=1e9, pp=playerProg();
    AIS.forEach((a,i)=>{ const d=(a.prog||0)-pp; if(d>0.01&&d<gap){ gap=d; best=i; } });
    if(best!=null&&gap<0.35){ s.rival=true; extrasSay('CATCH '+XRIVALS[best%XRIVALS.length]); }
  }
  if(extrasAurora()&&s.spark>0.4&&typeof emit==='function'){
    s.spark=0;
    const yaw=car.yaw||0;
    emit(car.x-Math.sin(yaw)*2.2,car.y+0.7,car.z-Math.cos(yaw)*2.2,0,2,0,0.45,0.16,[0.7,0.45,1],{grav:2,a:0.9});
  }
  if(typeof AI_DRIVE!=='undefined'&&AI_DRIVE) return;
  if(typeof AIS==='undefined'||typeof DIFF!=='undefined'&&DIFF.explore) return;
  const sp=Math.hypot(car.vx,car.vz), yaw=car.yaw||0, fx=Math.sin(yaw), fz=Math.cos(yaw);
  let skim=false, draft=false;
  for(const a of AIS){
    if(!a||a.fin) continue;
    const dx=a.x-car.x, dz=a.z-car.z, dist=Math.hypot(dx,dz);
    const ahead=fx*dx+fz*dz, side=Math.cos(yaw)*dx-Math.sin(yaw)*dz;
    if(!skim&&s.miss<=0&&sp>22&&dist>3.6&&dist<7.2&&Math.hypot(car.vx-a.vx,car.vz-a.vz)>14) skim=true;
    if(!draft&&ahead>7&&ahead<20&&Math.abs(side)<4.2) draft=true;
  }
  if(skim){
    s.miss=2.6;
    if(!xendless()&&s.missGive<0.25){
      const add=Math.min(0.05,0.25-s.missGive);
      s.missGive+=add;
      car.nitro=Math.min(1,(car.nitro||0)+add);
    }
    extrasSay('NEAR MISS');
  }
  if(draft){
    if(!s.slipOn){ s.slipOn=true; extrasSay('SLIPSTREAM'); }
    if(!xendless()&&s.slipGive<0.4){ const n=Math.min(0.012*dt,0.4-s.slipGive); s.slipGive+=n; car.nitro=Math.min(1,(car.nitro||0)+n); }
  } else s.slipOn=false;
}
function extrasPad(){
  if(!navigator.getGamepads||!XTRA) return;
  let on=false;
  try{
    for(const p of navigator.getGamepads()) if(p&&p.buttons[2]&&(p.buttons[2].pressed||p.buttons[2].value>0.5)) on=true;
  }catch(e){}
  if(on&&!XTRA.padX) extrasHonk();
  XTRA.padX=on;
}
function extrasTick(){
  extrasDaily();
  if(typeof race==='undefined'||!race) return;
  if(typeof paused!=='undefined'&&paused) return;
  const now=performance.now();
  const dt=XTRA&&XTRA._t?Math.min(0.1,(now-XTRA._t)/1000):0.016;
  if(XTRA) XTRA._t=now;
  extrasPad();
  if(race.state==='menu'||race.state==='loading') return;
  extrasRace(dt);
  if(race.state==='finished') extrasFinish();
}
function extrasBoot(){
  xfresh();
  if(typeof $==='function'&&!$('xhorn')){
    const b=document.createElement('button');
    b.id='xhorn'; b.type='button'; b.textContent='HONK';
    b.addEventListener('pointerdown',ev=>{ ev.preventDefault(); ev.stopPropagation(); extrasHonk(); });
    document.body.appendChild(b);
  }
  if(typeof $==='function'&&!$('xtoast')){
    const t=document.createElement('div'); t.id='xtoast'; document.body.appendChild(t);
  }
  if(typeof mpIsSecret==='function'){
    const prevSecret=mpIsSecret;
    mpIsSecret=function(n){ return prevSecret(n)||String(n||'').toUpperCase()==='AURORA'; };
  }
  if(typeof startRace==='function'){
    const prev=startRace;
    startRace=function(){ const r=prev.apply(this,arguments); xfresh(); return r; };
  }
  if(typeof takeCoin==='function'){
    const prev=takeCoin;
    takeCoin=function(){ const r=prev.apply(this,arguments); try{ extrasStreak(); }catch(e){} return r; };
  }
  if(typeof openResults==='function'){
    const prev=openResults;
    openResults=function(){
      const text=XTRA&&XTRA.lines?XTRA.lines.join('   \u2022   '):'';
      const r=prev.apply(this,arguments);
      const el=typeof $==='function'?$('rextra'):null;
      if(el) el.textContent=text;
      return r;
    };
  }
  if(typeof frame==='function'){
    const prev=frame;
    frame=function(now){ const r=prev.apply(this,arguments); try{ extrasTick(); }catch(e){} return r; };
  }
  addEventListener('keydown',ev=>{
    if(ev.repeat||ev.metaKey||ev.ctrlKey||ev.altKey||ev.code!=='KeyH') return;
    if(ev.target&&(ev.target.tagName==='INPUT'||ev.target.tagName==='TEXTAREA')) return;
    if(typeof isBound==='function'&&isBound('KeyH')) return;
    extrasHonk();
  });
}
