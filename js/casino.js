// Casino. One wager for every game. A coinflip guess wins 49% of the time. The pays sit under a double each step.
const CAS_WAGERS=[10,25,50,100,250,500,1000];
const CAS_PAY=[1.9,3.5,6.85,13,24,47,89];
const CAS_WIN=0.49;
const CAS_CAP=9999999;
const cas={wager:10,phase:'idle',step:0,pot:0,guess:'',face:'',gen:0,timer:0};

function casPayout(wager,step){
  return Math.floor(wager*CAS_PAY[step-1]+1e-6);
}
function casSay(t){
  const el=$('casstat');
  if(el) el.textContent=t||'';
}
function casCoins(){ return (typeof SAVE==='undefined'?0:SAVE.coins)|0; }
function casCredit(n){
  const pay=Math.max(0, Math.min(n|0, CAS_CAP-casCoins()));
  if(pay&&typeof bankCoins==='function') bankCoins(pay);
  return pay;
}
function casResetPlay(){
  cas.phase='idle'; cas.step=0; cas.pot=0; cas.guess='';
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
}
function casAnimate(){
  const gen=++cas.gen;
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const coin=$('cascoin');
  if(coin){
    coin.classList.remove('flip');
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
    return;
  }
  cas.step++;
  cas.pot=casPayout(cas.wager, cas.step);
  cas.phase='choose';
  if(cas.step>=CAS_PAY.length) casSay(side+'Cash out '+cas.pot+'.');
  else casSay(side+'Cash out '+cas.pot+', or guess again for '+CAS_PAY[cas.step]+'x.');
  casPaint();
}
function casGuess(side){
  if(cas.phase==='flip') return;
  if(cas.phase==='choose'&&cas.step>=CAS_PAY.length) return;
  if(cas.phase!=='choose'){
    if(casCoins()<cas.wager){ casSay('Not enough coins.'); casPaint(); return; }
    if(typeof bankCoins==='function') bankCoins(-cas.wager);
  }
  cas.phase='flip';
  cas.guess=side;
  cas.face=Math.random()<CAS_WIN?side:(side==='h'?'t':'h');
  casSay('Flipping...');
  casPaint();
  casAnimate();
}
function casCash(){
  if(cas.phase!=='choose'||!(cas.pot>0)) return;
  const want=cas.pot, paid=casCredit(want);
  casResetPlay();
  casSay(paid<want?('Coin limit. Paid '+paid+'.'):('Cashed out '+paid+'.'));
  casPaint();
}
function casinoClose(){
  clearTimeout(cas.timer);
  cas.gen++;
  if(cas.phase==='flip'){
    if(cas.face===cas.guess){
      cas.step++;
      cas.pot=casPayout(cas.wager, cas.step);
      cas.phase='choose';
    } else casResetPlay();
  }
  if(cas.phase==='choose'&&cas.pot>0){
    casCredit(cas.pot);
    casResetPlay();
  }
  const el=$('casino');
  if(el) el.classList.remove('show');
  const coin=$('cascoin');
  if(coin) coin.classList.remove('flip');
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
  $('casheads').addEventListener('click', ()=>casGuess('h'));
  $('castails').addEventListener('click', ()=>casGuess('t'));
  $('cascash').addEventListener('click', casCash);
  $('casback').addEventListener('click', casinoClose);
  $('caschips').addEventListener('click', e=>{
    const b=e.target.closest('.caschip');
    if(!b||b.disabled||cas.phase!=='idle') return;
    const n=Number(b.dataset.wager);
    if(CAS_WAGERS.indexOf(n)<0) return;
    cas.wager=n;
    casPaint();
  });
  addEventListener('keydown', e=>{
    const el=$('casino');
    if(!el||!el.classList.contains('show')) return;
    if(e.code==='Escape'){ e.preventDefault(); e.stopPropagation(); casinoClose(); }
  }, true);
  casPaint();
}catch(e){}
