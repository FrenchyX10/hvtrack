// Casino. One wager for every game. Each game pays a little under the fair odds.
const CAS_WAGERS=[10,25,50,100,250,500,1000];
const CAS_PAY=[1.9,3.5,6.85,13,24,47,89];
const CAS_WIN=0.49;
const CAS_CAP=9999999;
const CAS_DICE_SIDE=2.3, CAS_DICE_SEVEN=5.5, CAS_CARD=1.9;
const CAS_RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const CAS_SYMS=['CHERRY','LEMON','BELL','STAR','SEVEN'];
const cas={wager:10,game:'menu',phase:'idle',step:0,pot:0,guess:'',face:'',gen:0,timer:0,pending:0,spinMsg:'',dice:null,you:0,deal:0,reels:null};

function casPayout(wager,step){
  return Math.floor(wager*CAS_PAY[step-1]+1e-6);
}
function casMul(wager,mult){ return Math.floor(wager*mult+1e-6); }
function casStatId(){
  return cas.game==='dice'?'casdicestat':cas.game==='cards'?'cascardstat':cas.game==='slots'?'casslotstat':cas.game==='menu'?'casmenustat':'casstat';
}
function casSay(t){
  const el=$(casStatId());
  if(el) el.textContent=t||'';
}
function casNoteMenu(t){
  const el=$('casmenustat');
  if(el) el.textContent=t||'';
}
function casCoins(){ return (typeof SAVE==='undefined'?0:SAVE.coins)|0; }
function casCredit(n){
  const pay=Math.max(0, Math.min(n|0, CAS_CAP-casCoins()));
  if(pay&&typeof bankCoins==='function') bankCoins(pay);
  return pay;
}
function casResetPlay(){
  cas.phase='idle'; cas.step=0; cas.pot=0; cas.guess=''; cas.pending=0; cas.spinMsg='';
}
function casMark(text, show){ return cas.phase==='spin'?'?':(show?text:'-'); }
function casSnd(kind){ if(typeof uiTap==='function') uiTap(kind); }
function casMotionOk(){ return !(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches); }
function casIn(el){
  if(!el||!casMotionOk()) return;
  el.classList.remove('casin'); void el.offsetWidth; el.classList.add('casin');
}
function casPop(sel){
  if(!casMotionOk()) return;
  document.querySelectorAll(sel).forEach(el=>{ el.classList.remove('land'); void el.offsetWidth; el.classList.add('land'); });
}
function casPaint(){
  const coins=$('cascoins');
  if(coins) coins.innerHTML='<i class="shopcoin" aria-hidden="true"></i>'+casCoins();
  const busy=cas.phase!=='idle';
  document.querySelectorAll('#caschips .caschip').forEach(b=>{
    const on=Number(b.dataset.wager)===cas.wager;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on?'true':'false');
    b.disabled=busy;
  });
  const panels={menu:'casmenu',flip:'casflip',dice:'casdice',cards:'cascards',slots:'casslots'};
  for(const k in panels){
    const el=$(panels[k]); if(!el) continue;
    const on=k===cas.game, was=el.hidden;
    el.hidden=!on;
    if(on&&was) casIn(el);
  }
  document.querySelectorAll('#casmenu .casgame').forEach(b=>{ b.disabled=busy; });
  const coin=$('cascoin');
  if(coin){
    coin.textContent=cas.phase==='flip'?'':(cas.face==='t'?'T':'H');
    coin.classList.toggle('flip', cas.phase==='flip');
  }
  const guess=$('casguess'), choose=$('caschoose');
  const maxed=cas.phase==='choose'&&cas.step>=CAS_PAY.length;
  if(guess){
    guess.hidden=maxed;
    guess.querySelectorAll('button').forEach(b=>{ b.disabled=cas.phase==='flip'; });
  }
  if(choose){
    choose.hidden=cas.phase!=='choose';
    const cash=$('cascash');
    if(cash) cash.textContent='CASH OUT '+cas.pot;
  }
  const rolling=cas.phase==='spin';
  const da=$('casdiea'), db=$('casdieb');
  if(da&&db){
    da.textContent=casMark(cas.dice?String(cas.dice[0]):'-', !!cas.dice);
    db.textContent=casMark(cas.dice?String(cas.dice[1]):'-', !!cas.dice);
    da.classList.toggle('roll', rolling&&cas.game==='dice');
    db.classList.toggle('roll', rolling&&cas.game==='dice');
    if(rolling){ da.classList.remove('land'); db.classList.remove('land'); }
  }
  const you=$('cascardsyou'), deal=$('cascardsdeal');
  if(you&&deal){
    you.textContent=casMark(cas.you?CAS_RANKS[cas.you-1]:'-', !!cas.you);
    deal.textContent=casMark(cas.deal?CAS_RANKS[cas.deal-1]:'-', !!cas.deal);
    you.classList.toggle('deal', rolling&&cas.game==='cards');
    deal.classList.toggle('deal', rolling&&cas.game==='cards');
    if(rolling){ you.classList.remove('land'); deal.classList.remove('land'); }
  }
  for(let i=0;i<3;i++){
    const el=$('cassym'+i);
    if(!el) continue;
    el.textContent=casMark(cas.reels?CAS_SYMS[cas.reels[i]]:'-', !!cas.reels);
    el.classList.toggle('spin', rolling&&cas.game==='slots');
    if(rolling) el.classList.remove('land');
  }
  document.querySelectorAll('#casdice .casacts button,#cascards .casacts button,#casslots .casacts button').forEach(b=>{ b.disabled=busy; });
}
function casAnimate(){
  const gen=++cas.gen;
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const coin=$('cascoin');
  if(coin){
    coin.classList.remove('flip','land');
    void coin.offsetWidth;
    if(!reduce) coin.classList.add('flip');
  }
  clearTimeout(cas.timer);
  cas.timer=setTimeout(()=>{ if(gen===cas.gen) casFinishFlip(); }, reduce?40:720);
}
function casFinishFlip(){
  if(cas.phase!=='flip') return;
  const win=cas.face===cas.guess;
  const side=cas.face==='h'?'Heads. ':'Tails. ';
  if(!win){
    const lost=cas.wager;
    casResetPlay();
    casSay(side+'You lost '+lost+'.');
    casPaint();
    casSnd('lose'); casPop('#cascoin');
    return;
  }
  cas.step++;
  cas.pot=casPayout(cas.wager, cas.step);
  cas.phase='choose';
  if(cas.step>=CAS_PAY.length) casSay(side+'Cash out '+cas.pot+'.');
  else casSay(side+'Cash out '+cas.pot+', or guess again for '+CAS_PAY[cas.step]+'x.');
  casPaint();
  casSnd(cas.step>=CAS_PAY.length?'win':'cash'); casPop('#cascoin');
}
function casGuess(side){
  if(cas.game!=='flip'||cas.phase==='flip') return;
  if(cas.phase==='choose'&&cas.step>=CAS_PAY.length) return;
  if(cas.phase!=='choose'){
    if(casCoins()<cas.wager){ casSay('Not enough coins.'); casPaint(); casSnd('no'); return; }
    if(typeof bankCoins==='function') bankCoins(-cas.wager);
  }
  cas.phase='flip';
  cas.guess=side;
  cas.face=Math.random()<CAS_WIN?side:(side==='h'?'t':'h');
  casSay('Flipping...');
  casSnd('flip');
  casPaint();
  casAnimate();
}
function casCash(){
  if(cas.phase!=='choose'||!(cas.pot>0)) return;
  const want=cas.pot, paid=casCredit(want);
  casResetPlay();
  casSay(paid<want?('Coin limit. Paid '+paid+'.'):('Cashed out '+paid+'.'));
  casPaint();
  casSnd('win');
}
function casTake(){
  if(cas.phase!=='idle') return false;
  if(casCoins()<cas.wager){ casSay('Not enough coins.'); casPaint(); casSnd('no'); return false; }
  if(typeof bankCoins==='function') bankCoins(-cas.wager);
  return true;
}
function casStartSpin(pay, msg){
  cas.phase='spin';
  cas.pending=pay;
  cas.spinMsg=msg;
  casPaint();
  const gen=++cas.gen;
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  clearTimeout(cas.timer);
  cas.timer=setTimeout(()=>{ if(gen===cas.gen) casFinishSpin(); }, reduce?40:720);
}
function casFinishSpin(){
  if(cas.phase!=='spin') return;
  const want=cas.pending|0, msg=cas.spinMsg||'';
  cas.pending=0; cas.spinMsg=''; cas.phase='idle';
  const paid=want?casCredit(want):0;
  casSay(want&&paid<want?('Coin limit. Paid '+paid+'.'):msg);
  casPaint();
  if(!want) casSnd('lose');
  else if(msg.indexOf('Tie')>=0) casSnd('cash');
  else casSnd('win');
  casPop(cas.game==='dice'?'.casdie':cas.game==='cards'?'.cascard':'.cassym');
}
function casDice(pick){
  if(cas.game!=='dice'||!casTake()) return;
  casSnd('spin');
  const a=1+Math.floor(Math.random()*6), b=1+Math.floor(Math.random()*6), sum=a+b;
  const hit=pick==='seven'?sum===7:pick==='under'?sum<7:sum>7;
  const pay=hit?casMul(cas.wager, pick==='seven'?CAS_DICE_SEVEN:CAS_DICE_SIDE):0;
  cas.dice=[a,b];
  casStartSpin(pay, hit?(sum+'. Paid '+pay+'.'):(sum+'. You lost '+cas.wager+'.'));
}
function casCards(){
  if(cas.game!=='cards'||!casTake()) return;
  casSnd('spin');
  const you=1+Math.floor(Math.random()*13), deal=1+Math.floor(Math.random()*13);
  let pay=0, msg='You '+CAS_RANKS[you-1]+', dealer '+CAS_RANKS[deal-1]+'. ';
  if(you>deal){ pay=casMul(cas.wager, CAS_CARD); msg+='Paid '+pay+'.'; }
  else if(you===deal){ pay=cas.wager; msg+='Tie. Returned '+pay+'.'; }
  else msg+='You lost '+cas.wager+'.';
  cas.you=you; cas.deal=deal;
  casStartSpin(pay, msg);
}
function casSlots(){
  if(cas.game!=='slots'||!casTake()) return;
  casSnd('spin');
  const r=[0,1,2].map(()=>Math.floor(Math.random()*5));
  const same=r[0]===r[1]&&r[1]===r[2];
  const pair=!same&&(r[0]===r[1]||r[0]===r[2]||r[1]===r[2]);
  const mult=same?(r[0]===4?20:8):pair?1.2:0;
  const pay=mult?casMul(cas.wager, mult):0;
  const names=r.map(i=>CAS_SYMS[i]).join(' ');
  cas.reels=r;
  casStartSpin(pay, names+(pay?'. Paid '+pay+'.':'. You lost '+cas.wager+'.'));
}
function casSettle(){
  clearTimeout(cas.timer);
  cas.gen++;
  if(cas.phase==='spin'){
    const want=cas.pending|0, msg=cas.spinMsg||'';
    cas.pending=0; cas.spinMsg=''; cas.phase='idle';
    const paid=want?casCredit(want):0;
    casNoteMenu(want&&paid<want?('Coin limit. Paid '+paid+'.'):msg);
    if(!want) casSnd('lose');
    else if(msg.indexOf('Tie')>=0) casSnd('cash');
    else casSnd('win');
    return;
  }
  let lostFlip=false;
  if(cas.phase==='flip'){
    const lost=cas.wager;
    if(cas.face===cas.guess){
      cas.step++;
      cas.pot=casPayout(cas.wager, cas.step);
      cas.phase='choose';
    } else { casResetPlay(); casNoteMenu('You lost '+lost+'.'); lostFlip=true; }
  }
  if(cas.phase==='choose'&&cas.pot>0){
    const want=cas.pot, paid=casCredit(want);
    casResetPlay();
    casNoteMenu(paid<want?('Coin limit. Paid '+paid+'.'):('Cashed out '+paid+'.'));
    casSnd('win');
  } else if(lostFlip) casSnd('lose');
}
function casinoClose(){
  casSettle();
  cas.game='menu';
  casNoteMenu('');
  const el=$('casino');
  if(el) el.classList.remove('show');
  const coin=$('cascoin');
  if(coin) coin.classList.remove('flip');
}
function casBack(){
  casSnd('back');
  if(cas.game!=='menu'){
    if(cas.phase==='idle') casNoteMenu('');
    casSettle();
    cas.game='menu';
    casPaint();
    return;
  }
  casinoClose();
}
function casOpenGame(name){
  if(cas.phase!=='idle'||!{flip:1,dice:1,cards:1,slots:1}[name]) return;
  cas.game=name;
  casNoteMenu('');
  if(name==='flip') casSay('Pick heads or tails.');
  else if(name==='dice') casSay('Under, over, or seven.');
  else if(name==='cards') casSay('Deal a card against the dealer.');
  else casSay('Spin the reels.');
  casSnd('open');
  casPaint();
}
function casinoOpen(){
  try{ if(typeof shopClose==='function') shopClose(); }catch(e){}
  const el=$('casino'); if(!el) return;
  el.classList.add('show');
  casPaint();
}
function casinoWager(){ return cas.wager; }
function casBuild(){
  const host=$('caschips'); if(!host||host.childElementCount) return;
  for(const n of CAS_WAGERS){
    const b=document.createElement('button');
    b.type='button';
    b.className='caschip';
    b.dataset.wager=String(n);
    b.textContent=String(n);
    b.setAttribute('aria-label','Wager '+n);
    host.appendChild(b);
  }
}

try{
  casBuild();
  const open=$('mcasino');
  if(open) open.addEventListener('click', e=>{ e.stopPropagation(); casinoOpen(); });
  $('casmenu').addEventListener('click', e=>{
    const b=e.target.closest('[data-game]');
    if(b) casOpenGame(b.dataset.game);
  });
  $('casheads').addEventListener('click', ()=>casGuess('h'));
  $('castails').addEventListener('click', ()=>casGuess('t'));
  $('cascash').addEventListener('click', casCash);
  $('casunder').addEventListener('click', ()=>casDice('under'));
  $('casseven').addEventListener('click', ()=>casDice('seven'));
  $('casover').addEventListener('click', ()=>casDice('over'));
  $('casdeal').addEventListener('click', casCards);
  $('casspin').addEventListener('click', casSlots);
  $('casback').addEventListener('click', casBack);
  $('caschips').addEventListener('click', e=>{
    const b=e.target.closest('.caschip');
    if(!b||b.disabled||cas.phase!=='idle') return;
    const n=Number(b.dataset.wager);
    if(CAS_WAGERS.indexOf(n)<0) return;
    cas.wager=n;
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    casSnd('chip');
    casPaint();
  });
  addEventListener('keydown', e=>{
    const el=$('casino');
    if(!el||!el.classList.contains('show')) return;
    if(e.code==='Escape'){ e.preventDefault(); e.stopPropagation(); casBack(); }
  }, true);
  casPaint();
}catch(e){}
