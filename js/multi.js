'use strict';
// Multiplayer on top of the solo race. Computers and phones use PeerJS. iPads use Firebase Realtime Database.
// Solo physics, AI, tracks and menus are left alone. While mpRacing() is false every hook below returns immediately.
const MP_HEX=['#d11714','#2661e0','#f2c71a','#33ad40','#9e40c7','#f2801a','#1abfd1','#f2598c'];
const MP_CAPS=[2,3,4,6,8];
const MP_GRID=[[0,0],[-12,10],[-12,-10],[-22,10],[-22,-10],[-32,10],[-32,-10],[-42,0]];
const MP_PEER={host:'0.peerjs.com',port:443,path:'/',secure:true,debug:0,
  config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}]}};
const mp={phase:'off',role:'',goAt:0,slot:0,max:4,mapIndex:0,code:'',name:'',shown:'',listed:false,ready:false,hostDead:false,
  peer:null,conn:null,leaving:false,acc:0,sendNow:false,diffHold:null,errOnce:0,note:'',
  roster:[],conns:new Map(),remotes:new Map(),tags:[]};

function mpRacing(){ return mp.phase==='race'||mp.phase==='podium'; }
function mpIsNitroName(n){ return String(n||'').toUpperCase()==='7BONKER11'; }
function mpIsF80(n){ return String(n||'').toUpperCase()==='F80'; }
function mpIsSecret(n){ return mpIsNitroName(n)||mpIsF80(n); }
function mpInfiniteNitro(){ return mpRacing()&&mpIsNitroName(mp.name); }
function mpLetters(n){ let s=''; for(let i=0;i<n;i++) s+=String.fromCharCode(65+((Math.random()*26)|0)); return s; }
function mpHideSecret(){ mp.shown=mpIsSecret(mp.name)?mpLetters(6):''; }
function mpPublicName(){ return mp.shown||(mpBadName(mp.name)?'Racer':(mp.name||'Racer')); }
function mpAccountName(){
  try{
    if(typeof acct==='undefined'||!acct.user||!acct.user.name) return '';
    return mpCleanAcct(acct.user.name);
  }catch(e){ return ''; }
}
function mpCleanAcct(s){
  const t=String(s||'').replace(/[^A-Za-z0-9]/g,'').slice(0,16);
  if(t.length<3||mpBadName(t)) return '';
  return t;
}
function mpNameBlock(name, acctName){
  const sub=mpCleanAcct(acctName);
  return '<span class="mpnm"><span>'+mpEsc(name)+'</span>'+(sub?'<small>'+mpEsc(sub)+'</small>':'')+'</span>';
}
function mpPaintAcctHint(){
  const a=mpAccountName();
  for(const id of ['mpacctc','mpacctj']){ const el=$(id); if(!el) continue; el.textContent=a; }
}
function mpCarMesh(kind, slot, skin){
  if(kind&&typeof f80GL!=='undefined') return f80GL;
  try{ if(skin&&typeof skinMesh==='function'){ const g=skinMesh(skin); if(g) return g; } }catch(e){}
  return carGLs[(slot|0)%carGLs.length];
}
function mpLocalMesh(){
  if(mpIsF80(mp.name)&&typeof f80GL!=='undefined') return f80GL;
  try{ if(typeof skinMesh==='function'){ const g=skinMesh(typeof skinEquipped==='function'?skinEquipped():''); if(g) return g; } }catch(e){}
  return mpRacing()?carGLs[(mp.slot||0)%carGLs.length]:carGLs[0];
}
function mpEsc(s){ return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function mpClean(s){
  s=String(s||'').replace(/[<>&]/g,'').replace(/\s+/g,' ').trim().slice(0,16);
  return s||mp.name||'Racer';
}
// Fold spacing, punctuation, and common letter swaps, then match. Words of 4+ letters match inside the name.
// Words of 3 or fewer match the whole name or one chunk, so class, essex, and assassin stay allowed.
function mpFold(s){
  return String(s||'').toLowerCase().replace(/[@4]/g,'a').replace(/3/g,'e').replace(/[1!|]/g,'i').replace(/0/g,'o').replace(/[$5]/g,'s').replace(/7/g,'t').replace(/8/g,'b').replace(/[^a-z]/g,'');
}
function mpSquash(s){ return String(s||'').replace(/(.)\1+/g,'$1'); }
const MP_BAD_SUB=['fuck','fuk','fck','fock','fack','phuck','phuk','fvck','shit','shyt','bitch','biatch','cunt','pussy','asshole','bastard','whore','slut','nigger','nigga','niggr','faggot','fagot','retard','hitler','nazi','penis','vagina','porn','dildo','boner','horny','naked','boobs','tits','jizz','twat','milf','dickhead','cock','dick','sexy','sexual','wanker'];
const MP_BAD_TOK=['ass','fag','sex','cum','tit','spic','anal','rape'];
function mpBadName(n){
  if(mpIsSecret(n)) return false;
  const raw=String(n||''), folded=mpFold(raw);
  if(!folded) return false;
  const squashed=mpSquash(folded);
  for(let i=0;i<MP_BAD_SUB.length;i++){
    const w=MP_BAD_SUB[i];
    if(folded.indexOf(w)>=0||squashed.indexOf(mpSquash(w))>=0) return true;
  }
  for(let i=0;i<MP_BAD_TOK.length;i++){
    const w=MP_BAD_TOK[i], sw=mpSquash(w);
    if(folded===w||squashed===sw) return true;
  }
  const parts=raw.toLowerCase().split(/[^a-z]+/);
  for(let i=0;i<parts.length;i++){
    const t=mpFold(parts[i]);
    if(!t) continue;
    const ts=mpSquash(t);
    for(let j=0;j<MP_BAD_TOK.length;j++){
      const w=MP_BAD_TOK[j];
      if(t===w||ts===mpSquash(w)) return true;
    }
  }
  return false;
}
function mpSafeName(s){
  const n=String(s||'').replace(/[<>&]/g,'').replace(/\s+/g,' ').trim().slice(0,16);
  return (!n||mpBadName(n))?'Racer':n;
}
function mpRejectName(el){
  if(!mpBadName(mp.name)) return false;
  mpFail(el,'That name is not allowed. Pick another.');
  return true;
}
function mpDefaultName(){
  try{ const k=sessionStorage.getItem('cr-mp-name'); if(k) return k; }catch(e){}
  const n='Racer_'+String(1000+((Math.random()*9000)|0));
  try{ sessionStorage.setItem('cr-mp-name',n); }catch(e){}
  return n;
}
function mpRemember(n){ mp.name=mpClean(n); try{ sessionStorage.setItem('cr-mp-name',mp.name); }catch(e){} }
function mpHex(slot){ return MP_HEX[(slot||0)%MP_HEX.length]; }
function mpMaps(){ return SPECIAL_ORDER.concat(LEVEL_ORDER); }
function mpMapId(){ const maps=mpMaps(); return maps[mp.mapIndex]||maps[0]; }
function mpNormCode(s){
  s=String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(/^\d{4}$/.test(s)) s='CLANK'+s;
  if(!/^CLANK\d{4}$/.test(s)) return '';
  return 'CLANK-'+s.slice(5);
}
function mpPeerId(code){ return 'cr-'+code.toLowerCase(); }
function mpCodeFromId(id){
  if(typeof id!=='string'||id.indexOf('cr-clank-')!==0) return '';
  return mpNormCode(id.slice(3));
}
const MP_BOARD='hvtrack-board'; // one open host keeps the list, because the public PeerJS service has no directory
function mpOpenCard(){
  return {map:mpMapId(), name:mpPublicName(), players:Math.max(1,mp.roster.length), max:mp.max|0};
}
function mpOpenLabel(id, name){
  const n=mpSafeName(name);
  if(!mpIsSecret(n)) return n;
  if(!mp.aliasOf) mp.aliasOf=new Map();
  let a=mp.aliasOf.get(id);
  if(!a||mpIsSecret(a)){ a=mpLetters(6); mp.aliasOf.set(id,a); }
  return a;
}
function mpDropReg(){
  const p=mp.regPeer, c=mp.reg;
  mp.reg=null; mp.regPeer=null;
  try{ if(c) c.close(); }catch(e){}
  try{ if(p) p.destroy(); }catch(e){}
}
function mpDropBoard(){
  const p=mp.board;
  mp.board=null;
  if(mp.boardGames) mp.boardGames.clear();
  if(mp.boardWatch) mp.boardWatch.clear();
  try{ if(p) p.destroy(); }catch(e){}
}
function mpStopWatch(){
  mp.finderOn=false;
  const p=mp.finderPeer, c=mp.finder;
  mp.finder=null; mp.finderPeer=null;
  if(mp.finderSlow){ clearTimeout(mp.finderSlow); mp.finderSlow=0; }
  if(mp.finderPoll){ clearInterval(mp.finderPoll); mp.finderPoll=0; }
  try{ if(c) c.close(); }catch(e){}
  try{ if(p) p.destroy(); }catch(e){}
}
function mpBoardList(){
  const out=[];
  if(!mp.boardGames) return out;
  for(const g of mp.boardGames.values()){
    if(!g||!mpCodeFromId(g.id)) continue;
    out.push({id:g.id, map:g.map, name:mpOpenLabel(g.id, g.name), players:g.players|0, max:g.max|0});
  }
  return out;
}
function mpBoardBroadcast(){
  if(!mp.boardWatch) return;
  const games=mpBoardList();
  for(const c of mp.boardWatch){ try{ c.send({t:'games', games}); }catch(e){} }
}
function mpBoardServe(conn){
  if(!mp.boardWatch) mp.boardWatch=new Set();
  mp.boardWatch.add(conn);
  try{ conn.send({t:'games', games:mpBoardList()}); }catch(e){}
  conn.on('data', msg=>{
    if(!msg||mp.board==null) return;
    if(msg.t==='list'){ try{ conn.send({t:'games', games:mpBoardList()}); }catch(e){} return; }
    if(msg.t!=='up'||!mpCodeFromId(msg.id)) return;
    if(!mp.boardGames) mp.boardGames=new Map();
    mp.boardGames.set(msg.id, {id:msg.id, map:String(msg.map||''), name:mpOpenLabel(msg.id, msg.name), players:msg.players|0, max:msg.max|0, conn});
    mpBoardBroadcast();
  });
  conn.on('close', ()=>{
    if(mp.boardWatch) mp.boardWatch.delete(conn);
    if(mp.boardGames){ for(const [id,g] of mp.boardGames) if(g.conn===conn) mp.boardGames.delete(id); }
    mpBoardBroadcast();
  });
}
function mpBoardUpsertSelf(){
  if(!mp.board||!mp.selfId) return;
  if(!mp.boardGames) mp.boardGames=new Map();
  const card=mpOpenCard();
  mp.boardGames.set(mp.selfId, {id:mp.selfId, map:card.map, name:card.name, players:card.players, max:card.max, conn:null});
  mpBoardBroadcast();
}
function mpHideOpen(){
  mpDropReg();
  if(mp.board&&mp.boardGames&&mp.selfId&&mp.boardGames.has(mp.selfId)){ mp.boardGames.delete(mp.selfId); mpBoardBroadcast(); }
  if(mp.via==='fb'&&mp.code&&mpFbOn()) fetch(mpFbUrl('hvopen/'+mp.code), {method:'DELETE'}).catch(()=>{});
}
function mpPublishOpen(){
  if(mp.role!=='host'||mp.leaving||!mp.ready||!mp.code) return;
  if(!mp.listed){ mpHideOpen(); return; }
  if(mp.via==='fb'){ mpFbTouchOpen(); return; }
  if(!window.Peer) return;
  if(mp.board){ mpBoardUpsertSelf(); return; }
  if(mp.reg&&mp.reg.open){ try{ mp.reg.send(Object.assign({t:'up', id:mp.selfId}, mpOpenCard())); }catch(e){} return; }
  if(mp.regPeer) return;
  mpStartReg();
}
function mpStartReg(){
  if(mp.board||mp.regPeer||mp.role!=='host'||!window.Peer||mp.leaving||mp.via==='fb') return;
  let peer;
  try{ peer=new Peer(MP_PEER); }catch(e){ return; }
  mp.regPeer=peer;
  const tok=mp.dirTok||0;
  let settled=false;
  const giveUp=setTimeout(()=>{ if(settled||mp.regPeer!==peer||(mp.dirTok||0)!==tok) return; mpReclaim(); }, 8000);
  peer.on('open', ()=>{
    if(mp.regPeer!==peer||mp.leaving||(mp.dirTok||0)!==tok) return;
    let conn;
    try{ conn=peer.connect(MP_BOARD,{reliable:true,serialization:'json'}); }catch(e){ return; }
    mp.reg=conn;
    conn.on('open', ()=>{
      if((mp.dirTok||0)!==tok) return;
      settled=true; clearTimeout(giveUp); mp.regTries=0;
      try{ conn.send(Object.assign({t:'up', id:mp.selfId}, mpOpenCard())); }catch(e){}
    });
    conn.on('close', ()=>{ if(mp.reg!==conn) return; if(mp.role==='host'&&!mp.leaving) mpReclaim(); });
  });
  peer.on('error', err=>{
    if(mp.regPeer!==peer) return;
    if(err&&err.type==='peer-unavailable'&&!settled){ clearTimeout(giveUp); mpDropReg(); mpClaimBoard(); }
  });
}
function mpClaimBoard(){
  if(mp.board||mp.role!=='host'||!window.Peer||mp.leaving||mp.via==='fb') return;
  mp.regTries=(mp.regTries||0)+1;
  if(mp.regTries>6) return;
  const tok=mp.dirTok||0;
  let peer;
  try{ peer=new Peer(MP_BOARD, MP_PEER); }catch(e){ return; }
  mp.board=peer;
  peer.on('open', ()=>{ if(mp.board!==peer||(mp.dirTok||0)!==tok) return; mp.regTries=0; mpBoardUpsertSelf(); });
  peer.on('connection', conn=>{ if(mp.board===peer) mpBoardServe(conn); });
  peer.on('error', err=>{
    if(mp.board!==peer) return;
    if(err&&err.type==='unavailable-id'){
      mpDropBoard();
      setTimeout(()=>{ if((mp.dirTok||0)===tok&&mp.role==='host'&&!mp.leaving&&!mp.board) mpStartReg(); }, 200);
    }
  });
}
function mpReclaim(){
  if(mp.role!=='host'||mp.leaving){ mpDropReg(); return; }
  mp.regTries=(mp.regTries||0)+1;
  if(mp.regTries>6){ mpDropReg(); return; }
  const tok=mp.dirTok||0;
  mpDropReg();
  setTimeout(()=>{ if((mp.dirTok||0)===tok&&mp.role==='host'&&!mp.leaving) mpStartReg(); }, 300+Math.random()*500);
}
function mpMapLabel(id){
  const L=typeof LEVELS!=='undefined'&&LEVELS[id];
  return (L&&L.name)||'RACE';
}
function mpPaintOpen(games){
  const host=$('mpopens'); if(!host) return;
  if(!games){
    if(host.dataset.sig==='look') return;
    host.dataset.sig='look'; host.innerHTML='';
    const p=document.createElement('p'); p.className='mpnote'; p.textContent='Looking for open games...';
    host.appendChild(p); return;
  }
  const list=(games||[]).filter(g=>g&&g.id&&((g.max|0)<=0||(g.players|0)<(g.max|0))).slice(0,12);
  const sig=list.map(g=>g.id+'|'+(g.players|0)+'|'+(g.max|0)+'|'+mpMapLabel(g.map)+'|'+mpOpenLabel(g.id,g.name)).join(';');
  if(host.dataset.sig===sig) return;
  host.dataset.sig=sig; host.innerHTML='';
  if(!list.length){
    const p=document.createElement('p'); p.className='mpnote'; p.textContent='No open games right now.';
    host.appendChild(p); return;
  }
  for(const g of list){
    const b=document.createElement('button');
    b.type='button'; b.className='mpopen';
    b.innerHTML='<b>'+mpEsc(mpMapLabel(g.map))+'</b><span>'+mpEsc(mpOpenLabel(g.id,g.name))+'</span><span>'+(g.players|0)+'/'+(g.max|0)+'</span>';
    b.addEventListener('click', ()=>{ mp.listJoin=true; $('mpcodein').value=g.id; mpJoin(); });
    host.appendChild(b);
  }
}
function mpFinderTry(n){
  if(!window.Peer){ mpPaintOpen([]); return; }
  let peer;
  try{ peer=new Peer(MP_PEER); }catch(e){ mpPaintOpen([]); return; }
  mp.finderPeer=peer;
  peer.on('open', ()=>{
    if(mp.finderPeer!==peer) return;
    let conn;
    try{ conn=peer.connect(MP_BOARD,{reliable:true,serialization:'json'}); }catch(e){ return; }
    mp.finder=conn;
    mp.finderSlow=setTimeout(()=>{ if(mp.finder===conn) mpPaintOpen([]); }, 5000);
    conn.on('open', ()=>{
      if(mp.finder!==conn) return;
      clearTimeout(mp.finderSlow); mp.finderSlow=0;
      try{ conn.send({t:'list'}); }catch(e){}
      mp.finderPoll=setInterval(()=>{ try{ if(mp.finder===conn&&conn.open) conn.send({t:'list'}); }catch(e){} }, 3000);
    });
    conn.on('data', msg=>{
      if(!msg||msg.t!=='games'||mp.finder!==conn) return;
      const games=[];
      for(const g of msg.games||[]){
        const code=mpCodeFromId(g&&g.id);
        if(code) games.push({id:code, map:g.map, name:g.name, players:g.players|0, max:g.max|0});
      }
      mpPaintOpen(games);
    });
    conn.on('close', ()=>{ if(mp.finder===conn) mpPaintOpen([]); });
  });
  peer.on('error', err=>{
    if(mp.finderPeer!==peer) return;
    if(!(err&&err.type==='peer-unavailable')) return;
    mpStopWatch();
    const again=n<5 && $('mpjoin') && $('mpjoin').classList.contains('on');
    if(again) mp.finderSlow=setTimeout(()=>mpFinderTry(n+1), 700);
    else mpPaintOpen([]);
  });
}
function mpFbTouchOpen(){
  if(mp.via!=='fb'||mp.role!=='host'||!mp.code||!mpFbOn()) return;
  if(!mp.listed){ fetch(mpFbUrl('hvopen/'+mp.code), {method:'DELETE'}).catch(()=>{}); return; }
  const card=mpOpenCard(); card.beat={'.sv':'timestamp'};
  fetch(mpFbUrl('hvopen/'+mp.code), {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(card)}).catch(()=>{});
}
function mpFbWatchOpen(){
  mpStopWatch();
  mp.finderOn=true;
  mpPaintOpen(null);
  const pull=()=>{
    if(!mp.finderOn) return;
    fetch(mpFbUrl('hvopen')).then(r=>{ if(!r.ok) throw new Error('fb'); return r.json(); }).then(data=>{
      if(!mp.finderOn) return;
      const now=Date.now(), games=[];
      if(data&&typeof data==='object'){
        for(const code of Object.keys(data)){
          const g=data[code], norm=mpNormCode(code);
          if(!norm||!g||typeof g.beat!=='number'||now-g.beat>=20000) continue;
          games.push({id:norm, map:g.map, name:g.name, players:g.players|0, max:g.max|0});
        }
      }
      mpPaintOpen(games);
    }).catch(()=>{ if(mp.finderOn) mpPaintOpen([]); });
  };
  pull();
  mp.finderPoll=setInterval(pull, 3000);
}
function mpWatchOpen(){
  mpStopWatch();
  mpPaintOpen(null);
  if(mpIsIPad()){ if(mpFbOn()) mpFbWatchOpen(); else mpPaintOpen([]); return; }
  mp.finderOn=true;
  mpFinderTry(0);
}
function mpRewatch(){
  if($('mpjoin')&&$('mpjoin').classList.contains('on')) mpWatchOpen();
}
function mpIsIPad(){
  const ua=navigator.userAgent||'';
  if(/iPhone|iPod/.test(ua)) return false;
  if(/iPad/.test(ua)) return true;
  return navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
}

function mpShow(view){
  $('mp').classList.add('show');
  for(const id of ['mphome','mpcreate','mpjoin','mplobby']) $(id).classList.toggle('on',id==='mp'+view);
  $('mptit').textContent=view==='lobby'?'LOBBY':view==='create'?'CREATE RACE':view==='join'?'JOIN RACE':'MULTIPLAYER';
  if(view==='join') mpWatchOpen(); else mpStopWatch();
  mpPaintAcctHint();
}
function mpOpenMenu(){
  mp.mapIndex=0;
  mp.name=mpDefaultName();
  $('mpnamec').value=mp.name; $('mpnamej').value=mp.name;
  mpPaintMap(); mpPaintMax(); mpPaintJoinMode();
  $('mpcreatestat').textContent=''; $('mpjoinstat').textContent='';
  mpShow('home');
}
function mpPaintMap(){
  const L=LEVELS[mpMapId()];
  $('mpmapname').textContent=L?(L.name||mpMapId()):mpMapId();
  mpFbHostMeta();
}
function mpPaintMax(){
  const host=$('mpmaxes');
  if(!host.childElementCount){
    for(const n of MP_CAPS){ const b=document.createElement('button'); b.type='button'; b.className='mpmax'; b.textContent=String(n); b.dataset.n=String(n);
      b.addEventListener('click',()=>{ mp.max=n; mpPaintMax(); mpFbHostMeta(); }); host.appendChild(b); }
  }
  for(const b of host.children) b.classList.toggle('on',+b.dataset.n===mp.max);
}
function mpSetListed(on){
  mp.listed=!!on;
  mpPaintJoinMode();
  if($('mplobby').classList.contains('on')) mpPaintLobby();
  else if(mp.role==='host'&&mp.ready&&!mp.leaving) mpPublishOpen();
}
function mpPaintJoinMode(){
  const on=!!mp.listed;
  for(const [id,free] of [['mpcodeonly',false],['mpfreejoin',true],['mplobbycode',false],['mplobbyfree',true]]){
    const b=$(id); if(b) b.classList.toggle('on', free===on);
  }
  const note=$('mpjoinnote');
  if(note) note.textContent=on?'Anyone can see this game and tap to join.':'Only people with the room code can join.';
  const box=$('mphow'); if(box) box.style.display=mp.role==='host'?'':'none';
}
function mpFail(el,text){ if($(el)) $(el).textContent=text||''; }

function mpNeedPeer(){
  if(window.Peer) return true;
  return false;
}
function mpDestroy(){
  mp.leaving=true;
  mp.dirTok=(mp.dirTok||0)+1;
  mpDropReg(); mpDropBoard(); mpStopWatch();
  mpFbClose();
  try{ if(mp.conn) mp.conn.close(); }catch(e){}
  for(const p of mp.conns.values()){ try{ p.conn.close(); }catch(e){} }
  try{ if(mp.peer) mp.peer.destroy(); }catch(e){}
  mp.peer=null; mp.conn=null; mp.conns.clear(); mp.remotes.clear(); mp.roster=[];
  mp.ready=false; mp.leaving=false; mp.hostDead=false; mp.shown='';
}
function mpRosterData(){ return mp.roster.map(p=>({id:p.id,name:p.name,slot:p.slot,host:!!p.host,acct:mpCleanAcct(p.acct)})); }
function mpBroadcast(msg,except){
  for(const p of mp.conns.values()){ if(p.id===except) continue; try{ p.conn.send(msg); }catch(e){} }
}
function mpTakeSlot(){
  const used=new Set(mp.roster.map(p=>p.slot));
  for(let i=1;i<mp.max;i++) if(!used.has(i)) return i;
  return 1;
}
function mpApplyRoster(list,mapId){
  if(Array.isArray(list)) mp.roster=list.map(p=>({id:p.id,name:mpSafeName(p.name),slot:p.slot|0,host:!!p.host,acct:mpCleanAcct(p.acct)}));
  for(const p of mp.roster){ const r=mp.remotes.get(p.id); if(r) r.acct=p.acct; }
  if(mapId&&LEVELS[mapId]){ const i=mpMaps().indexOf(mapId); if(i>=0) mp.mapIndex=i; }
  mpPaintLobby();
}
function mpPaintLobby(){
  const id=mpMapId(), L=LEVELS[id], cap=mp.max, n=mp.roster.length;
  const how=mp.role==='host'?(mp.listed?' &nbsp;&middot;&nbsp; FREE TO JOIN':' &nbsp;&middot;&nbsp; CODE ONLY'):'';
  $('mpcode').textContent=mp.code||'';
  $('mpmeta').innerHTML='<b>'+mpEsc(L?L.name:id)+'</b> &nbsp;&middot;&nbsp; '+n+' / '+cap+' RACERS'+how;
  const host=$('mpplist'); host.innerHTML='';
  const rows=mp.roster.slice().sort((a,b)=>a.slot-b.slot);
  for(const p of rows){
    const d=document.createElement('div'); d.className='mppl';
    const self=p.id&&p.id===mp.selfId;
    const who=p.id&&p.id===mp.selfId?mpAccountName():p.acct;
    d.innerHTML='<i style="background:'+mpHex(p.slot)+'"></i>'+mpNameBlock(p.name,who)+(p.host?'<span class="you">HOST</span>':self?'<span class="you">YOU</span>':'');
    host.appendChild(d);
  }
  const hosting=mp.role==='host', alone=mp.roster.length<2;
  $('mpstart').style.display=hosting?'':'none';
  $('mpwait').style.display=(hosting&&!alone)?'none':'';
  $('mpwait').textContent=hosting?'Waiting for another player...':(mp.racingWait?'Race in progress. Waiting for the next start.':'Waiting for host...');
  $('mpstart').disabled=!mp.ready||alone;
  $('mpstart').classList.toggle('off',!mp.ready||alone);
  if(mp.role==='host'&&mp.ready) mpPublishOpen();
}
function mpNote(text){
  mp.note=text||'';
  const b=$('mpbanner');
  b.textContent=mp.note;
  b.classList.toggle('on',!!mp.note);
}

function mpForceDiff(){
  if(mp.diffHold||!DIFF.explore) return;
  mp.diffHold=difficulty; difficulty='medium'; DIFF=DIFFICULTIES.medium;
}
function mpRestoreDiff(){
  if(!mp.diffHold) return;
  difficulty=mp.diffHold; DIFF=DIFFICULTIES[difficulty]||DIFF; mp.diffHold=null;
}
function mpPlaceGrid(){
  const g=MP_GRID[(mp.slot||0)%MP_GRID.length], idx=(car.idx+g[0]+M)%M, t=track[idx], lat=g[1];
  car.x=t.x+t.tz*lat; car.z=t.z-t.tx*lat; car.yaw=Math.atan2(t.tx,t.tz);
  const dk=bridgeDeckAt(car.x,car.z); car.y=dk!==null?dk:hAt(car.x,car.z);
  car.vx=car.vy=car.vz=0; car.ux=0; car.uy=1; car.uz=0; car.nx=0; car.ny=1; car.nz=0;
  car.idx=idx; car.steer=0; car.spin=0; car.grounded=true;
  for(const gate of GATES) gate.prevA=(car.x-gate.x)*gate.tx+(car.z-gate.z)*gate.tz;
}
function mpClearFloats(){
  const tags=$('mptags'); if(tags) tags.innerHTML='';
  const stand=$('mpstand'); if(stand) stand.innerHTML='';
  document.documentElement.classList.remove('mprace');
}
function mpBeginRace(mapId,goAt){
  if(!LEVELS[mapId]){ mpNote('That map is not in this build.'); return; }
  if(mp.goAt===goAt&&(mp.phase==='race'||mp.phase==='podium')) return;
  mp.phase='race'; mp.goAt=goAt; mp.racingWait=false; mp.hostDead=false; mp.sendNow=true; mp.acc=0; mp.specFor=0; mp.watchName='';
  for(const r of mp.remotes.values()){ r.buf.length=0; r.off=null; r.fin=false; r.finT=0; r.prog=0; r.nitro=false; }
  $('mp').classList.remove('show'); $('mppod').classList.remove('show');
  document.documentElement.classList.add('mprace');
  closeAll(); race.state='loading'; setMode('loading');
  elLoading.textContent='LOADING '+(LEVELS[mapId].name||mapId)+' ...';
  setTimeout(()=>{
    try{
      loadLevel(mapId); mpForceDiff(); startRace(); tut.on=false; mpPlaceGrid();
      const real=(goAt-Date.now())/1000; race.countdown=real; race.goSaid=real<=0.2;
      setMode('play'); mp.sendNow=true;
    }catch(err){ console.warn(err); mpNote('Could not start that map.'); mpToLobby(); }
  },40);
}

function mpMakeRemote(id,name,slot){
  return {id,name:name||'Racer',slot:slot|0,kind:0,skin:'',buf:[],off:null,prog:0,lap:1,fin:false,finT:0,nitro:false,
    vis:{x:0,y:0,z:0,yaw:0,ux:0,uy:1,uz:0,steer:0,spin:0,wreckT:0,nitroOn:false,fireSafe:0,inv:0}};
}
function mpRemote(id,name,slot,acctName){
  let r=mp.remotes.get(id);
  if(!r){ r=mpMakeRemote(id,name,slot); mp.remotes.set(id,r); }
  if(name) r.name=name;
  if(slot!==undefined) r.slot=slot|0;
  if(acctName!=null) r.acct=mpCleanAcct(acctName);
  return r;
}
function mpIngest(msg){
  if(!msg||!msg.id||msg.id===mp.selfId) return;
  const info=mp.roster.find(p=>p.id===msg.id);
  const r=mpRemote(msg.id,info&&info.name,info?info.slot:msg.slot,info&&info.acct);
  if(msg.k!=null) r.kind=msg.k?1:0;
  if(msg.sk!=null) r.skin=(typeof skinKnown==='function'&&skinKnown(msg.sk))?String(msg.sk):'';
  const now=performance.now(), sent=+msg.s||now;
  if(r.off==null||sent+r.off>now+1500||sent+r.off<now-8000){ r.off=now-sent; r.buf.length=0; }
  const t=sent+r.off;
  if(r.buf.length&&t<=r.buf[r.buf.length-1].t) return;
  const prev=r.buf.length?r.buf[r.buf.length-1]:null;
  const num=(v,d)=>(v==null||!Number.isFinite(+v))?d:+v;
  r.buf.push({t,
    x:num(msg.x,prev?prev.x:0), y:num(msg.y,prev?prev.y:0), z:num(msg.z,prev?prev.z:0),
    yaw:num(msg.yaw,prev?prev.yaw:0), ux:num(msg.ux,prev?prev.ux:0),
    uy:num(msg.uy,prev?prev.uy:1), uz:num(msg.uz,prev?prev.uz:0),
    st:num(msg.st,prev?prev.st:0), sp:num(msg.sp,prev?prev.sp:0), n:msg.n?1:0, w:msg.w?1:0});
  if(r.buf.length>16) r.buf.shift();
  if(msg.p!=null&&Number.isFinite(+msg.p)) r.prog=+msg.p;
  if(msg.lap!=null) r.lap=+msg.lap||1;
  if(msg.fin!=null) r.fin=!!msg.fin;
  if(msg.ft!=null&&Number.isFinite(+msg.ft)) r.finT=+msg.ft;
  r.nitro=!!msg.n;
}
function mpBlend(buf,now){
  if(!buf.length) return null;
  const t=now-120;
  let i=0; while(i<buf.length-1&&buf[i+1].t<=t) i++;
  const a=buf[i], b=buf[Math.min(i+1,buf.length-1)];
  if(b===a||b.t<=a.t||t<=a.t) return a;
  const u=clamp((t-a.t)/(b.t-a.t),0,1);
  let ux=lerp(a.ux,b.ux,u), uy=lerp(a.uy,b.uy,u), uz=lerp(a.uz,b.uz,u), ul=Math.hypot(ux,uy,uz)||1;
  return {x:lerp(a.x,b.x,u),y:lerp(a.y,b.y,u),z:lerp(a.z,b.z,u),yaw:a.yaw+angDiff(b.yaw,a.yaw)*u,
    ux:ux/ul,uy:uy/ul,uz:uz/ul,st:lerp(a.st,b.st,u),sp:lerp(a.sp,b.sp,u),n:b.n,w:b.w};
}
// iPad rooms arrive a few times a second. A straight blend between those samples cuts through hills, so the car is put back on the road unless it is clearly airborne.
function mpPlant(s){
  if(!s||typeof groundInfo!=='function') return s;
  let g; try{ g=groundInfo(s.x,s.z,s.yaw,s.y); }catch(e){ return s; }
  if(!g||!Number.isFinite(g.h)||!(g.ny>0.15)) return s;
  if(s.y-g.h>2) return s;
  return {x:s.x,y:g.h,z:s.z,yaw:s.yaw,ux:g.nx,uy:g.ny,uz:g.nz,st:s.st,sp:s.sp,n:s.n,w:s.w};
}
function mpPose(r,now){ const s=mpBlend(r.buf,now); return s?mpPlant(s):null; }
function mpState(){
  let prog=0; try{ prog=playerProg(); }catch(e){}
  return {t:'st',s:performance.now(),slot:mp.slot,
    x:+car.x.toFixed(2),y:+car.y.toFixed(2),z:+car.z.toFixed(2),yaw:+car.yaw.toFixed(3),
    ux:+car.ux.toFixed(2),uy:+car.uy.toFixed(2),uz:+car.uz.toFixed(2),
    st:+car.steer.toFixed(2),sp:+(car.spin||0).toFixed(2),n:car.nitroOn?1:0,w:car.wreckT>0?1:0,
    p:+prog.toFixed(4),lap:race.lap|0,fin:race.state==='finished'?1:0,ft:+(race.finishT||0).toFixed(3),
    k:mpIsF80(mp.name)?1:0,sk:(mpIsF80(mp.name)||typeof skinEquipped!=='function')?'':skinEquipped()};
}
function mpSend(){
  if(!mpRacing()) return;
  const st=mpState();
  if(mp.via==='fb'){ mpFbSendCar(st); return; }
  try{
    if(mp.role==='host'){ st.id=mp.selfId; mpBroadcast(st); }
    else if(mp.conn) mp.conn.send(st);
  }catch(e){}
}
function mpDone(fin,prog,finT){
  const laps=typeof TOTAL_LAPS==='number'?TOTAL_LAPS:3;
  return !!fin||((+prog||0)>=laps-1e-4&&(+finT||0)>0);
}
function mpOrder(){
  let prog=0; try{ prog=playerProg(); }catch(e){}
  const rows=[{name:mpPublicName(),acct:mpAccountName(),slot:mp.slot|0,prog,fin:mpDone(race.state==='finished',prog,race.finishT),finT:race.finishT||0,self:true}];
  for(const r of mp.remotes.values()) rows.push({name:r.name,acct:r.acct||'',slot:r.slot|0,prog:r.prog||0,fin:mpDone(r.fin,r.prog,r.finT),finT:r.finT||0,self:false});
  rows.sort((a,b)=>{
    if(a.fin!==b.fin) return a.fin?-1:1;
    if(a.fin&&b.fin&&a.finT>0&&b.finT>0&&a.finT!==b.finT) return a.finT-b.finT;
    if(a.prog!==b.prog) return b.prog-a.prog;
    return a.slot-b.slot;
  });
  return rows;
}
function mpPlace(){
  const rows=mpOrder(), me=rows.findIndex(r=>r.self);
  return me>=0?me+1:1;
}
function mpStillRacing(){
  for(const r of mp.remotes.values()) if(!mpDone(r.fin,r.prog,r.finT)) return true;
  return false;
}
function mpSpectateTarget(){
  if(!mpRacing()||race.state!=='finished'||mp.phase==='podium') return null;
  const now=performance.now();
  let best=null, bestP=-1, name='';
  for(const r of mp.remotes.values()){
    if(mpDone(r.fin,r.prog,r.finT)) continue;
    const s=mpPose(r,now); if(!s) continue;
    const p=r.prog||0;
    if(p>=bestP){ bestP=p; best=s; name=r.name||''; }
  }
  mp.watchName=name;
  return best;
}
function mpNitroFx(){
  const now=performance.now();
  for(const r of mp.remotes.values()){
    const s=mpPose(r,now); if(!s||s.w||!r.nitro) continue;
    emit(s.x-Math.sin(s.yaw)*2.1,s.y+.45,s.z-Math.cos(s.yaw)*2.1,-Math.sin(s.yaw)*10,rr(1,4),-Math.cos(s.yaw)*10,.22,.16,[1,.45,.05],{grav:8,a:.85,hot:true});
  }
}

function mpWelcome(msg){
  mp.slot=msg.slot|0; mp.max=msg.max|0||mp.max; mp.code=msg.code||mp.code; mp.selfId=mp.peer&&mp.peer.id;
  mp.racingWait=!!msg.racing;
  mpApplyRoster(msg.players,msg.map);
  mp.phase='lobby'; mpFail('mpjoinstat',''); mpFail('mplobbystat','');
  mpShow('lobby'); mpPaintLobby();
}
function mpOnLobbyMsg(msg,fromId){
  if(!msg||typeof msg!=='object') return;
  if(msg.t==='full'){ mp.dropReason='full'; mpFail('mpjoinstat','Room full.'); mpDestroy(); mpShow('join'); return; }
  if(msg.t==='welcome'){ mpWelcome(msg); return; }
  if(msg.t==='roster'){ mpApplyRoster(msg.players,msg.map); if(msg.max) mp.max=msg.max|0; return; }
  if(msg.t==='start'&&msg.map&&msg.at){ mpBeginRace(msg.map,msg.at); return; }
  if(msg.t==='st'){ if(fromId&&!msg.id) msg.id=fromId; mpIngest(msg); return; }
  if(msg.t==='lobby'){ if(mp.phase!=='lobby') mpToLobby(); return; }
}
function mpDrop(id){
  const p=mp.conns.get(id);
  if(p){ try{ p.conn.close(); }catch(e){} mp.conns.delete(id); }
  mp.roster=mp.roster.filter(r=>r.id!==id);
  mp.remotes.delete(id);
  if(mp.role==='host'&&mp.peer&&!mp.leaving){
    try{ mpBroadcast({t:'roster',players:mpRosterData(),map:mpMapId(),max:mp.max}); }catch(e){}
    if(mp.phase==='lobby') mpPaintLobby(); else mpPublishOpen();
  }
}
function mpHostGone(){
  if(mp.leaving||mp.dropReason) return;
  mp.hostDead=true; mp.remotes.clear(); mp.conn=null;
  if(mp.phase==='race'||mp.phase==='podium'){ mpNote('Host disconnected. Your race keeps going.'); return; }
  mpFail('mpjoinstat','The host left the room.');
  mpFail('mplobbystat','The host left the room.');
  mp.phase='off'; mpDestroy();
  if($('mp').classList.contains('show')) mpShow('home');
}
function mpWireConn(conn,isHostSide){
  conn.on('data',msg=>{
    try{
      if(isHostSide&&msg&&msg.t==='hello'){
        if(mp.conns.has(conn.peer)) return;
        if(mp.roster.length>=mp.max){ try{ conn.send({t:'full'}); }catch(e){} setTimeout(()=>{ try{ conn.close(); }catch(e){} },40); return; }
        const slot=mpTakeSlot(), name=mpSafeName(msg.name), who=mpCleanAcct(msg.acct);
        const rec={id:conn.peer,name,slot,host:false,conn};
        mp.conns.set(conn.peer,rec); mp.roster.push({id:conn.peer,name,slot,host:false,acct:who});
        try{ conn.send({t:'welcome',slot,code:mp.code,map:mpMapId(),max:mp.max,players:mpRosterData(),racing:mpRacing()}); }catch(e){}
        mpBroadcast({t:'roster',players:mpRosterData(),map:mpMapId(),max:mp.max});
        if(mp.phase==='lobby') mpPaintLobby(); else mpPublishOpen();
        return;
      }
      if(isHostSide&&msg&&msg.t==='st'){
        msg.id=conn.peer; mpIngest(msg); mpBroadcast(msg,conn.peer); return;
      }
      if(isHostSide&&msg&&msg.t==='lobby'){ mpBroadcast({t:'lobby'}); if(mp.phase!=='lobby') mpToLobby(); return; }
      if(!isHostSide) mpOnLobbyMsg(msg,mp.peer&&mp.hostPeer);
    }catch(err){ if(!mp.errOnce){ mp.errOnce=1; console.warn('multiplayer',err); } }
  });
  conn.on('close',()=>{ if(mp.leaving) return; if(isHostSide) mpDrop(conn.peer); else mpHostGone(); });
  conn.on('error',()=>{ if(mp.leaving) return; if(isHostSide) mpDrop(conn.peer); });
}
function mpOpenPeer(id,onOpen){
  mpDestroy();
  const tok=mp.tok;
  let peer, settled=false;
  const finish=(err,pid)=>{ if(settled||tok!==mp.tok) return; settled=true; clearTimeout(timer); if(!err) mp.ready=true; onOpen(err,pid); };
  let timer;
  try{ peer=id?new Peer(id,MP_PEER):new Peer(MP_PEER); }
  catch(err){ onOpen(err); return; }
  mp.peer=peer; mp.selfId=null; mp.ready=false;
  timer=setTimeout(()=>{ try{ peer.destroy(); }catch(e){} finish(new Error('timeout')); },12000);
  peer.on('open',pid=>{ mp.selfId=pid; finish(null,pid); });
  peer.on('error',err=>{
    const type=err&&err.type;
    if(type==='peer-unavailable'){ mp.dropReason='missing'; mpFail('mpjoinstat',mp.fromList?'That game is no longer open.':'No room with that code.'); try{ if(mp.conn) mp.conn.close(); }catch(e){} mpRewatch(); return; }
    if(type==='network'&&mp.ready){ mpNote('Connection trouble. Still racing.'); return; }
    if(type==='unavailable-id'||type==='invalid-id'||!mp.ready) finish(err||new Error('peer'));
  });
  peer.on('disconnected',()=>{ try{ if(mp.peer&&!mp.leaving&&tok===mp.tok) mp.peer.reconnect(); }catch(e){} });
  if(mp.role==='host') peer.on('connection',conn=>mpWireConn(conn,true));
}

function mpCreate(){
  if(mpIsIPad()){ mpFbCreate(); return; }
  if(!mpNeedPeer()){ mpFail('mpcreatestat','Multiplayer is still loading. Check the internet and try again.'); return; }
  mpRemember($('mpnamec').value); mp.max=MP_CAPS.includes(mp.max)?mp.max:4;
  if(mpRejectName('mpcreatestat')) return;
  mp.role='host'; mp.dropReason=''; mpFail('mpcreatestat','Creating room...'); $('mpdocreate').disabled=true;
  const attempt=left=>{
    const code=mpNormCode('CLANK-'+String(1000+((Math.random()*9000)|0)));
    mp.code=code;
    mpOpenPeer(mpPeerId(code),(err,pid)=>{
      if(err&&err.type==='unavailable-id'&&left>0){ attempt(left-1); return; }
      $('mpdocreate').disabled=false;
      if(err){
        mpFail('mpcreatestat',err.message==='timeout'||err.type==='network'?'Could not reach the connection service.':'Could not create a room.');
        mp.role=''; mp.phase='off'; mpDestroy(); return;
      }
      mpHideSecret();
      mp.phase='lobby'; mp.roster=[{id:pid,name:mpPublicName(),slot:0,host:true,acct:mpAccountName()}]; mp.slot=0;
      mpShow('lobby'); mpPaintLobby(); mpFail('mplobbystat',''); mpFail('mpcreatestat','');
    });
  };
  attempt(4);
}
function mpJoin(){
  if(mpIsIPad()){ mpFbJoin(); return; }
  if(!mpNeedPeer()){ mpFail('mpjoinstat','Multiplayer is still loading. Check the internet and try again.'); return; }
  const fromList=!!mp.listJoin; mp.listJoin=false; mp.fromList=fromList;
  const code=mpNormCode($('mpcodein').value);
  if(!code){ mpFail('mpjoinstat','Enter a room code like CLANK-4821.'); mpRewatch(); return; }
  mpRemember($('mpnamej').value);
  if(mpRejectName('mpjoinstat')) return;
  mp.role='client'; mp.code=code; mp.hostPeer=mpPeerId(code); mp.dropReason='';
  mpFail('mpjoinstat',fromList?'Joining...':'Joining '+code+'...');
  $('mpdojoin').disabled=true;
  mpOpenPeer(null,(err)=>{
    $('mpdojoin').disabled=false;
    if(err){ mpFail('mpjoinstat','Could not reach the connection service.'); mp.role=''; mpDestroy(); mpRewatch(); return; }
    mpHideSecret();
    let conn; try{ conn=mp.peer.connect(mp.hostPeer,{reliable:true,serialization:'json'}); }
    catch(e){ mpFail('mpjoinstat','Could not open a connection.'); mpRewatch(); return; }
    mp.conn=conn;
    const slow=setTimeout(()=>{ if(mp.phase!=='lobby'){ mp.dropReason='missing'; mpFail('mpjoinstat',fromList?'That game is no longer open.':'No room with that code.'); try{ conn.close(); }catch(e){} mpRewatch(); } },10000);
    conn.on('open',()=>{ try{ conn.send({t:'hello',name:mpPublicName(),acct:mpAccountName()}); }catch(e){} clearTimeout(slow); });
    mpWireConn(conn,false);
  });
}

function mpToLobby(){
  const was=mp.phase;
  mp.phase='lobby'; mp.goAt=0; mpRestoreDiff();
  mpClearFloats();
  $('mppod').classList.remove('show'); mpNote('');
  try{ closeAll(); }catch(e){}
  race.state='menu'; setMode('menu');
  if(was==='race'||was==='podium'){ /* cars stop because the menu frame does not simulate */ }
  mpShow('lobby'); mpPaintLobby();
}
function mpRequestLobby(){
  if(mp.via==='fb'){
    if(mp.hostDead){ mpExitSolo(); return; }
    mpFbSend(mp.code+'/meta', 'PUT', mpFbMeta({phase:'lobby', at:0}));
    mpToLobby();
    return;
  }
  if(mp.hostDead||(mp.role!=='host'&&!mp.conn)){ mpExitSolo(); return; }
  if(mp.role==='host'){ mpBroadcast({t:'lobby'}); mpToLobby(); }
  else { try{ mp.conn.send({t:'lobby'}); }catch(e){} mpToLobby(); }
}
function mpExitSolo(){
  const racing=mpRacing();
  mp.phase='off'; mp.goAt=0; mpRestoreDiff(); mpDestroy(); mpNote('');
  $('mp').classList.remove('show'); $('mppod').classList.remove('show');
  mpClearFloats();
  if(racing||race.state!=='menu') showMenu();
}
function mpLeaveRoom(){
  mpDestroy(); mp.role=''; mp.phase='off'; mp.goAt=0; mpRestoreDiff();
  mpClearFloats();
  $('mppod').classList.remove('show');
  mpShow('home');
}
function mpStart(){
  if(mp.role!=='host'||!mp.ready||mp.roster.length<2) return;
  const goAt=Date.now()+6000, map=mpMapId();
  if(mp.via==='fb'){
    mpFbSend(mp.code+'/meta', 'PUT', mpFbMeta({phase:'race', map:map, at:goAt}));
    mpBeginRace(map, goAt);
    return;
  }
  mpBroadcast({t:'start',map,at:goAt});
  mpBeginRace(map,goAt);
}
function mpShowPodium(){
  if(!mpRacing()&&mp.phase!=='podium') return;
  mp.phase='podium';
  if(typeof payRaceCoins==='function') payRaceCoins();
  mpPaintPodium();
  $('mppod').classList.add('show');
  $('mpodbtn').textContent=mp.hostDead?'BACK TO SOLO':'BACK TO LOBBY';
}
function mpPaintPodium(){
  const rows=mpOrder(), host=$('mprows'); host.innerHTML='';
  rows.forEach((r,i)=>{
    const d=document.createElement('div'); d.className='mpod p'+(i+1)+(r.self?' me':'');
    const time=r.fin?fmt(r.finT||0):'RACING';
    d.innerHTML='<b>'+ord(i+1)+'</b><i style="background:'+mpHex(r.slot)+';width:12px;height:12px;border-radius:50%;box-shadow:0 0 0 2px #000;flex:none"></i>'+mpNameBlock(r.name,r.self?mpAccountName():r.acct)+'<span class="tm">'+mpEsc(String(time).toUpperCase())+'</span>';
    host.appendChild(d);
  });
  const pay=$('mpodpay'); if(pay) pay.textContent=(race.placeCoins|0)>0?'+'+(race.placeCoins|0)+' COINS':'';
}

function mpTick(dt){
  try{
    if(!mpRacing()) return;
    if(race.state==='countdown'&&mp.goAt){ const real=(mp.goAt-Date.now())/1000; if(real>3.2) race.countdown=3.2; }
    race.place=mpPlace();
    if(race.state==='finished'&&mp.phase==='race'){
      if(mpStillRacing()) mp.specFor=(mp.specFor||0)+dt;
      else if(!(race.resT>0)&&!$('mppod').classList.contains('show')) race.resT=RESULTS_DELAY;
    }
    mp.acc+=dt; if(mp.sendNow||mp.acc>=0.05){ mp.acc=0; mp.sendNow=false; mpSend(); }
    if((mp.fx=(mp.fx||0)+1)%2===0) mpNitroFx();
  }catch(err){ if(!mp.errOnce){ mp.errOnce=1; console.warn('multiplayer',err); } }
}
function mpDrawRemotes(drawCar){
  if(!mpRacing()) return;
  try{
    const now=performance.now();
    for(const r of mp.remotes.values()){
      const s=mpPose(r,now); if(!s) continue;
      const c=r.vis; c.x=s.x; c.y=s.y; c.z=s.z; c.yaw=s.yaw; c.ux=s.ux; c.uy=s.uy; c.uz=s.uz; c.steer=s.st; c.spin=s.sp; c.nitroOn=!!s.n; c.wreckT=s.w?1:0;
      const ax=race.state==='finished'?cam.pos[0]:car.x, az=race.state==='finished'?cam.pos[2]:car.z;
      if(s.w||Math.hypot(c.x-ax,c.z-az)>700) continue;
      if(Math.hypot(c.x-ax,c.z-az)<220){
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
        updateShadow(c); drawMesh(shadowBufs,M4.ident(),0.38);
        gl.depthMask(true); gl.disable(gl.BLEND);
      }
      drawCar(c,mpCarMesh(r.kind, r.slot, r.skin));
    }
  }catch(err){
    try{ gl.depthMask(true); gl.disable(gl.BLEND); }catch(e){}
    if(!mp.errOnce){ mp.errOnce=1; console.warn('multiplayer',err); }
  }
}
function mpProject(x,y,z){
  const target=cam.target||[car.x+Math.sin(cam.yaw)*5,car.y+2,car.z+Math.cos(cam.yaw)*5];
  const view=M4.lookAt(cam.pos,target,[0,1,0]);
  const far=(typeof EXPAND_TERRAIN_AROUND_LEVEL!=='undefined'&&EXPAND_TERRAIN_AROUND_LEVEL)?60000:900;
  const vp=M4.mul(M4.persp(cam.fov,aspect,NEAR_PLANE,far),view);
  const cw=vp[3]*x+vp[7]*y+vp[11]*z+vp[15]; if(cw<0.08) return null;
  const cx=vp[0]*x+vp[4]*y+vp[8]*z+vp[12], cy=vp[1]*x+vp[5]*y+vp[9]*z+vp[13];
  return {x:(cx/cw*0.5+0.5)*innerWidth,y:(0.5-cy/cw*0.5)*innerHeight};
}
function mpPresent(){
  try{
    const tags=$('mptags');
    if(!mpRacing()){ if(tags) tags.innerHTML=''; return; }
    const rows=mpOrder();
    if(typeof elPos!=='undefined'&&elPos){ const me=rows.findIndex(r=>r.self); if(me>=0) elPos.textContent=ord(me+1)+' PLACE'; }
    const stand=$('mpstand'); stand.innerHTML=rows.map((r,i)=>'<div class="'+(r.self?'me':'')+'"><i style="background:'+mpHex(r.slot)+'"></i>'+mpNameBlock(ord(i+1)+' '+r.name,r.acct)+(r.fin?'<span> FIN</span>':'')+'</div>').join('');
    if(typeof mapBase!=='undefined'&&mapBase&&mapBase.X){
      for(const r of mp.remotes.values()){
        const s=r.buf.length?r.buf[r.buf.length-1]:null; if(!s) continue;
        mctx.fillStyle=mpHex(r.slot); mctx.strokeStyle='#000'; mctx.lineWidth=1.5;
        mctx.beginPath(); mctx.arc(clamp(mapBase.X(s.x),4,MS-4),clamp(mapBase.Z(s.z),4,MS-4),3.8,0,7); mctx.fill(); mctx.stroke();
      }
      const X=mapBase.X, Z=mapBase.Z, cx=clamp(X(car.x),6,MS-6), cz=clamp(Z(car.z),6,MS-6), fx=Math.sin(car.yaw), fz=Math.cos(car.yaw);
      mctx.fillStyle=mpHex(mp.slot); mctx.strokeStyle='#fff'; mctx.lineWidth=2;
      mctx.beginPath(); mctx.moveTo(cx+fx*8,cz+fz*8); mctx.lineTo(cx-fx*5+fz*5,cz-fz*5-fx*5); mctx.lineTo(cx-fx*5-fz*5,cz-fz*5+fx*5); mctx.closePath(); mctx.fill(); mctx.stroke();
    }
    const now=performance.now(); let html='';
    for(const r of mp.remotes.values()){
      const s=mpPose(r,now); if(!s) continue;
      const p=mpProject(s.x,s.y+2.8,s.z); if(!p||p.x<-40||p.y<-40||p.x>innerWidth+40||p.y>innerHeight+40) continue;
      const dist=Math.hypot(s.x-cam.pos[0],s.z-cam.pos[2]); if(dist>420) continue;
      const fs=clamp(20-dist*0.03,11,18);
      html+='<div class="mptag" style="left:'+p.x+'px;top:'+p.y+'px;font-size:'+fs+'px"><i style="background:'+mpHex(r.slot)+'"></i>'+mpNameBlock(r.name,r.acct)+(r.nitro?'<span class="nitro"> Nitro</span>':'')+'</div>';
    }
    tags.innerHTML=html;
    if($('mppod').classList.contains('show')) mpPaintPodium();
  }catch(err){ if(!mp.errOnce){ mp.errOnce=1; console.warn('multiplayer',err); } }
}

function mpFbOn(){ return typeof MP_FB_URL==='string'&&MP_FB_URL.indexOf('https://')===0; }
function mpFbUrl(path){ return MP_FB_URL.replace(/\/+$/,'')+'/'+path+'.json'; }
function mpFbSelf(){
  if(!mp.fbId) mp.fbId='p'+Math.random().toString(36).slice(2,10);
  return mp.fbId;
}
function mpFbSend(path, method, body){
  return fetch(mpFbUrl('hvrooms/'+path), {method:method, headers:{'Content-Type':'application/json'}, body:body==null?undefined:JSON.stringify(body)});
}
function mpFbMeta(extra){
  const phase=extra&&extra.phase?extra.phase:(mp.phase==='race'||mp.phase==='podium'?'race':'lobby');
  return {map:(extra&&extra.map)||mpMapId(), max:mp.max, host:mp.fbId, phase:phase, at:extra&&extra.at!=null?extra.at:(mp.goAt||0)};
}
function mpFbHostMeta(){
  if(mp.via!=='fb'||mp.role!=='host'||mp.phase!=='lobby'||!mp.code) return;
  mpFbSend(mp.code+'/meta', 'PUT', mpFbMeta({phase:'lobby', at:0})).catch(()=>{});
}
function mpFbClose(){
  if(mp.via!=='fb') return;
  const host=mp.role==='host', code=mp.code, id=mp.fbId;
  mp.via='';
  if(mp.fbTimer){ clearInterval(mp.fbTimer); mp.fbTimer=0; }
  const es=mp.fbEs; mp.fbEs=null;
  try{ if(es) es.close(); }catch(e){}
  mp.fbSnap=null; mp.fbSig='';
  if(!code||!id||!mpFbOn()) return;
  mpFbSend(host?code:(code+'/players/'+id), 'DELETE').catch(()=>{});
  if(host) fetch(mpFbUrl('hvopen/'+code), {method:'DELETE'}).catch(()=>{});
  if(!host) mpFbSend(code+'/cars/'+id, 'DELETE').catch(()=>{});
}
function mpFbFresh(p, now){ return !!(p&&typeof p.beat==='number'&&now-p.beat<20000); }
function mpFbSet(node, parts, data){
  if(!parts.length) return data;
  const k=parts[0];
  if(parts.length===1){ if(data==null) delete node[k]; else node[k]=data; return node; }
  if(!node[k]||typeof node[k]!=='object') node[k]={};
  mpFbSet(node[k], parts.slice(1), data);
  return node;
}
function mpFbPatch(node, parts, data){
  if(!node||typeof node!=='object'||Array.isArray(node)) node={};
  if(!parts.length){
    if(!data||typeof data!=='object'||Array.isArray(data)) return data==null?{}:data;
    for(const k of Object.keys(data)){ if(data[k]==null) delete node[k]; else node[k]=data[k]; }
    return node;
  }
  const k=parts[0], rest=parts.slice(1);
  if(!rest.length){
    if(data==null) delete node[k];
    else if(data&&typeof data==='object'&&!Array.isArray(data)){
      if(!node[k]||typeof node[k]!=='object'||Array.isArray(node[k])) node[k]={};
      for(const c of Object.keys(data)){ if(data[c]==null) delete node[k][c]; else node[k][c]=data[c]; }
    }else node[k]=data;
    return node;
  }
  if(!node[k]||typeof node[k]!=='object'||Array.isArray(node[k])) node[k]={};
  mpFbPatch(node[k], rest, data);
  return node;
}
function mpFbApply(path, data, merge){
  if(!mp.fbSnap||typeof mp.fbSnap!=='object') mp.fbSnap={};
  const parts=String(path||'/').split('/').filter(Boolean);
  if(!parts.length) mp.fbSnap=merge?mpFbPatch(mp.fbSnap, [], data):data||{};
  else if(merge) mpFbPatch(mp.fbSnap, parts, data);
  else mpFbSet(mp.fbSnap, parts, data);
  mpFbSync();
}
function mpFbSync(){
  if(mp.via!=='fb'||mp.leaving) return;
  const snap=mp.fbSnap||{}, meta=snap.meta;
  if(!meta){ if(mp.role!=='host'&&!mp.hostDead) mpHostGone(); return; }
  const now=Date.now(), players=snap.players||{}, list=[];
  for(const id of Object.keys(players)){
    const p=players[id];
    if(!mpFbFresh(p, now)) continue;
    list.push({id:id, name:p.name, slot:p.slot|0, host:!!p.host||id===meta.host, acct:p.acct||''});
  }
  list.sort((a,b)=>a.slot-b.slot);
  if(meta.max) mp.max=meta.max|0;
  const sig=list.map(p=>p.id+'/'+p.slot+'/'+p.name+'/'+(p.acct||'')).join('|')+'|'+meta.map+'|'+mp.max;
  if(sig!==mp.fbSig){
    mp.fbSig=sig;
    if(mp.phase==='lobby') mpApplyRoster(list, meta.map);
    else {
      mp.roster=list.map(p=>({id:p.id,name:mpSafeName(p.name),slot:p.slot|0,host:!!p.host,acct:mpCleanAcct(p.acct)}));
      for(const p of mp.roster){ const r=mp.remotes.get(p.id); if(r) r.acct=p.acct; }
      if(mp.role==='host') mpPublishOpen();
    }
  }
  if(mp.fbHold&&meta.phase==='lobby') mp.fbHold=false;
  if(!mp.fbHold&&meta.phase==='race'&&meta.map&&meta.at&&!(mp.goAt===meta.at&&(mp.phase==='race'||mp.phase==='podium'))) mpBeginRace(meta.map, meta.at);
  else if(meta.phase==='lobby'&&(mp.phase==='race'||mp.phase==='podium')) mpToLobby();
  const cars=snap.cars||{};
  if(mpRacing()){
    for(const id of Object.keys(cars)){ if(id!==mp.fbId&&cars[id]) mpIngest(Object.assign({id:id}, cars[id])); }
  }
  const host=players[meta.host];
  if(mp.role!=='host'&&!mp.hostDead&&meta.host&&now-(mp.fbWatch||0)>8000&&!mpFbFresh(host, now)) mpHostGone();
}
function mpFbListen(code){
  if(mp.fbEs){ try{ mp.fbEs.close(); }catch(e){} }
  const es=new EventSource(mpFbUrl('hvrooms/'+code));
  mp.fbEs=es; mp.fbWatch=Date.now();
  const on=(ev,merge)=>{
    if(mp.fbEs!==es||mp.leaving) return;
    let msg; try{ msg=JSON.parse(ev.data); }catch(e){ return; }
    mpFbApply(msg.path||'/', msg.data, merge);
  };
  es.addEventListener('put', ev=>on(ev,false));
  es.addEventListener('patch', ev=>on(ev,true));
  es.onerror=()=>{ if(mp.fbEs===es&&!mp.leaving&&mp.phase==='lobby') mpFail('mplobbystat','Connection trouble.'); };
  if(mp.fbTimer) clearInterval(mp.fbTimer);
  mp.fbTimer=setInterval(()=>{
    if(mp.via!=='fb'||!mp.code||!mp.fbId) return;
    mpFbSend(mp.code+'/players/'+mp.fbId+'/beat', 'PUT', {'.sv':'timestamp'}).catch(()=>{});
    if(mp.role==='host') mpFbTouchOpen();
  }, 3000);
}
function mpFbFail(el, text){
  if($(el==='create'?'mpdocreate':'mpdojoin')) $(el==='create'?'mpdocreate':'mpdojoin').disabled=false;
  mpFail(el==='create'?'mpcreatestat':'mpjoinstat', text);
  mp.role=''; mp.phase='off'; mpDestroy();
  if(el==='join') mpRewatch();
}
function mpFbCreate(){
  if(!mpFbOn()){ mpFail('mpcreatestat','This iPad needs the Firebase room link.'); return; }
  mpRemember($('mpnamec').value); mp.max=MP_CAPS.includes(mp.max)?mp.max:4;
  if(mpRejectName('mpcreatestat')) return;
  mpDestroy();
  mpHideSecret();
  mp.role='host'; mp.via='fb'; mpFbSelf();
  mpFail('mpcreatestat','Creating room...'); $('mpdocreate').disabled=true;
  const claim=left=>{
    const code=mpNormCode('CLANK-'+String(1000+((Math.random()*9000)|0)));
    fetch(mpFbUrl('hvrooms/'+code)).then(r=>{ if(!r.ok) throw new Error('fb'); return r.json(); }).then(cur=>{
      const beat=cur&&cur.meta&&cur.players&&cur.players[cur.meta.host]&&cur.players[cur.meta.host].beat;
      if(cur&&cur.meta&&typeof beat==='number'&&Date.now()-beat<20000){ if(left>0) claim(left-1); else mpFbFail('create','Could not create a room.'); return; }
      const id=mp.fbId;
      const room={meta:mpFbMeta({phase:'lobby', at:0}), players:{}};
      room.players[id]={name:mpPublicName(), acct:mpAccountName(), slot:0, host:true, beat:{'.sv':'timestamp'}};
      return mpFbSend(code, 'PUT', room).then(r=>{
        if(!r.ok) throw new Error('fb');
        mp.code=code; mp.selfId=id; mp.ready=true; mp.slot=0; mp.phase='lobby'; mp.fbHold=false; mp.fbWatch=Date.now();
        mp.roster=[{id:id, name:mpPublicName(), slot:0, host:true, acct:mpAccountName()}];
        mpFbListen(code);
        $('mpdocreate').disabled=false;
        mpShow('lobby'); mpPaintLobby(); mpFail('mplobbystat',''); mpFail('mpcreatestat','');
      });
    }).catch(()=>{ if(mp.via==='fb') mpFbFail('create','Could not reach the room service.'); });
  };
  claim(4);
}
function mpFbJoin(){
  if(!mpFbOn()){ mpFail('mpjoinstat','This iPad needs the Firebase room link.'); return; }
  const fromList=!!mp.listJoin; mp.listJoin=false;
  const code=mpNormCode($('mpcodein').value);
  if(!code){ mpFail('mpjoinstat','Enter a room code like CLANK-4821.'); mpRewatch(); return; }
  mpRemember($('mpnamej').value);
  if(mpRejectName('mpjoinstat')) return;
  mpDestroy();
  mpHideSecret();
  mp.role='client'; mp.via='fb'; mp.code=code; mpFbSelf();
  mpFail('mpjoinstat',fromList?'Joining...':'Joining '+code+'...'); $('mpdojoin').disabled=true;
  fetch(mpFbUrl('hvrooms/'+code)).then(r=>{ if(!r.ok) throw new Error('fb'); return r.json(); }).then(cur=>{
    const now=Date.now();
    if(!cur||!cur.meta||!cur.players||!cur.players[cur.meta.host]||!mpFbFresh(cur.players[cur.meta.host], now)){ mpFbFail('join',fromList?'That game is no longer open.':'No room with that code.'); return; }
    const players=cur.players, used=new Set(); let n=0;
    for(const id of Object.keys(players)){ if(!mpFbFresh(players[id], now)) continue; n++; used.add(players[id].slot|0); }
    mp.max=cur.meta.max|0||4;
    if(n>=mp.max){ mpFbFail('join','Room full.'); return; }
    let slot=1; while(used.has(slot)) slot++;
    mp.selfId=mp.fbId; mp.slot=slot; mp.ready=true; mp.phase='lobby'; mp.fbHold=cur.meta.phase==='race'; mp.fbWatch=now;
    return mpFbSend(code+'/players/'+mp.fbId, 'PUT', {name:mpPublicName(), acct:mpAccountName(), slot:slot, host:false, beat:{'.sv':'timestamp'}}).then(r=>{
      if(!r.ok) throw new Error('fb');
      mpFbListen(code);
      $('mpdojoin').disabled=false;
      mpShow('lobby'); mpFail('mpjoinstat',''); mpFail('mplobbystat','');
    });
  }).catch(()=>{ if(mp.via==='fb') mpFbFail('join','Could not reach the room service.'); });
}
function mpFbSendCar(st){
  const now=performance.now();
  if(mp.fbBusy||now-(mp.fbCarAt||0)<100) return;
  mp.fbBusy=true; mp.fbCarAt=now;
  mpFbSend(mp.code+'/cars/'+mp.fbId, 'PATCH', {
    s:st.s, x:st.x, y:st.y, z:st.z, yaw:st.yaw, ux:st.ux, uy:st.uy, uz:st.uz,
    st:st.st, sp:st.sp, n:st.n, w:st.w, p:st.p, lap:st.lap, fin:st.fin, ft:st.ft, slot:st.slot, k:st.k, sk:st.sk||''
  }).catch(()=>{}).then(()=>{ mp.fbBusy=false; });
}

try{
  const mpOpenPauseSolo=openPause;
  openPause=function(){
    mpOpenPauseSolo();
    if(!mpRacing()) return;
    setList('pause','plist',[
      {t:'RETURN TO GAME',act:closeScreen},
      {t:'BACK TO LOBBY',act:()=>{ closeAll(); mpRequestLobby(); }}
    ],closeScreen);
  };
  const mpOpenResultsSolo=openResults;
  openResults=function(){ if(mpRacing()){ if(mpStillRacing()){ race.resT=0; return; } mpShowPodium(); return; } mpOpenResultsSolo(); };
  $('mmp').addEventListener('click',e=>{ e.stopPropagation(); mpOpenMenu(); });
  $('mpcreatebtn').addEventListener('click',()=>{ mpPaintMap(); mpPaintMax(); mpPaintJoinMode(); $('mpnamec').value=mp.name||mpDefaultName(); mpFail('mpcreatestat',''); mpShow('create'); });
  $('mpjoinbtn').addEventListener('click',()=>{ $('mpnamej').value=mp.name||mpDefaultName(); mpFail('mpjoinstat',''); mpShow('join'); });
  $('mpbacksolo').addEventListener('click',mpExitSolo);
  $('mpcreateback').addEventListener('click',()=>{ mp.tok=(mp.tok||0)+1; mpDestroy(); mp.role=''; mp.phase='off'; $('mpdocreate').disabled=false; mpShow('home'); });
  $('mpjoinback').addEventListener('click',()=>{ mp.tok=(mp.tok||0)+1; mp.dropReason=''; mpDestroy(); mp.role=''; $('mpdojoin').disabled=false; mpShow('home'); });
  $('mpmapprev').addEventListener('click',()=>{ const n=mpMaps().length; mp.mapIndex=(mp.mapIndex-1+n)%n; mpPaintMap(); });
  $('mpmapnext').addEventListener('click',()=>{ const n=mpMaps().length; mp.mapIndex=(mp.mapIndex+1)%n; mpPaintMap(); });
  $('mpcodeonly').addEventListener('click',()=>mpSetListed(false));
  $('mpfreejoin').addEventListener('click',()=>mpSetListed(true));
  $('mplobbycode').addEventListener('click',()=>mpSetListed(false));
  $('mplobbyfree').addEventListener('click',()=>mpSetListed(true));
  $('mpdocreate').addEventListener('click',mpCreate);
  $('mpdojoin').addEventListener('click',mpJoin);
  $('mpstart').addEventListener('click',mpStart);
  $('mpleave').addEventListener('click',()=>{ if(mpRacing()) mpRequestLobby(); else mpLeaveRoom(); });
  $('mpodbtn').addEventListener('click',()=>{ if(mp.hostDead||(mp.role!=='host'&&!mp.conn&&mp.via!=='fb')) mpExitSolo(); else mpRequestLobby(); });
  $('mpnamec').addEventListener('change',()=>mpRemember($('mpnamec').value));
  $('mpnamej').addEventListener('change',()=>mpRemember($('mpnamej').value));
  $('mpcodein').addEventListener('input',()=>{ const v=$('mpcodein'); const u=v.value.toUpperCase(); if(u!==v.value) v.value=u; });
  addEventListener('keydown',e=>{
    if(!$('mp').classList.contains('show')) return;
    const typing=e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA');
    if(typing){ if(e.code==='Enter'){ e.preventDefault(); if($('mpcreate').classList.contains('on')) mpCreate(); else if($('mpjoin').classList.contains('on')) mpJoin(); } return; }
    if(e.code==='Escape'){ e.preventDefault(); if($('mplobby').classList.contains('on')) mpLeaveRoom(); else if($('mphome').classList.contains('on')) mpExitSolo(); else mpShow('home'); }
  });
}catch(e){ /* the headless harness has no page; the race hooks stay no-ops */ }
