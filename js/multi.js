'use strict';
// Peer-to-peer multiplayer on top of the solo race. PeerJS (CDN) is the only connection: no game server.
// Solo physics, AI, tracks and menus are left alone. While mpRacing() is false every hook below returns immediately.
const MP_HEX=['#d11714','#2661e0','#f2c71a','#33ad40','#9e40c7','#f2801a','#1abfd1','#f2598c'];
const MP_CAPS=[2,3,4,6,8];
const MP_GRID=[[0,0],[-12,10],[-12,-10],[-22,10],[-22,-10],[-32,10],[-32,-10],[-42,0]];
function mpIsIOS(){
  const ua=navigator.userAgent||'';
  return /iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
}
function mpBrokerOrder(){ return ['1.peerjs.com','0.peerjs.com']; }
function mpPeerOpts(host){
  return {host:host||mpBrokerOrder()[0],port:443,path:'/',secure:true,debug:0,
    config:{iceServers:[
      {urls:'stun:stun.l.google.com:19302'},
      {urls:'stun:stun.cloudflare.com:3478'},
      {urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}
    ],sdpSemantics:'unified-plan'}};
}
function mpBrokerFailed(err){
  const type=err&&err.type;
  return !!(err&&(err.message==='timeout'||type==='network'||type==='server-error'||type==='socket-error'||type==='socket-closed'||type==='disconnected'));
}
function mpFixAppleSocket(){
  if(!mpIsIOS()||mp._wsFix||!window.WebSocket) return;
  const Native=window.WebSocket;
  function WS(url, protocols){
    if(typeof url==='string') url=url.replace(/:443(\/peerjs)/,'$1');
    return arguments.length>1?new Native(url, protocols):new Native(url);
  }
  WS.prototype=Native.prototype;
  WS.CONNECTING=Native.CONNECTING; WS.OPEN=Native.OPEN; WS.CLOSING=Native.CLOSING; WS.CLOSED=Native.CLOSED;
  window.WebSocket=WS; mp._wsFix=true;
}
const mp={phase:'off',role:'',goAt:0,slot:0,max:4,mapIndex:0,code:'',name:'',shown:'',secret:false,ready:false,hostDead:false,
  peer:null,conn:null,leaving:false,acc:0,sendNow:false,diffHold:null,errOnce:0,note:'',
  roster:[],conns:new Map(),remotes:new Map(),tags:[]};

function mpRacing(){ return mp.phase==='race'||mp.phase==='podium'; }
function mpIsSecret(n){ return String(n||'').toUpperCase()==='2NUGGET2'; }
function mpInfiniteNitro(){ return mpRacing()&&!!mp.secret; }
function mpLetters(n){ let s=''; for(let i=0;i<n;i++) s+=String.fromCharCode(65+((Math.random()*26)|0)); return s; }
function mpHideSecret(){
  if(!mpIsSecret(mp.name)) return;
  mp.secret=true;
  try{ sessionStorage.setItem('cr-mp-secret','1'); }catch(e){}
  const alias=mp.shown&&!mpIsSecret(mp.shown)?mp.shown:mpLetters(6);
  mp.shown=alias; mp.name=alias;
  try{ sessionStorage.setItem('cr-mp-name',alias); }catch(e){}
  mp._masking=true;
  if($('mpnamec')) $('mpnamec').value=alias;
  if($('mpnamej')) $('mpnamej').value=alias;
  mp._masking=false;
}
function mpPublicName(){ const n=mp.shown||mp.name||'Racer'; return mpIsSecret(n)?'Racer':n; }
function mpRemember(n){
  mp.name=mpClean(n);
  if(mpIsSecret(mp.name)) mpHideSecret();
  else try{ sessionStorage.setItem('cr-mp-name',mp.name); }catch(e){}
}
function mpOnNameEdit(input){
  if(mp._masking||!input) return;
  const cleaned=String(input.value||'').replace(/[<>&]/g,'').replace(/\s+/g,' ').trim();
  if(mpIsSecret(cleaned)){ mp.name=cleaned; mpHideSecret(); return; }
  if(mp.secret&&cleaned!==mp.name){ mp.secret=false; mp.shown=''; try{ sessionStorage.removeItem('cr-mp-secret'); }catch(e){} }
  mpRemember(input.value);
}
function mpMaskRemote(id, raw){
  const n=mpClean(raw);
  if(!mpIsSecret(n)) return n;
  if(!mp.aliasOf) mp.aliasOf=new Map();
  const key=id||n;
  let a=mp.aliasOf.get(key);
  if(!a||mpIsSecret(a)){ a=mpLetters(6); mp.aliasOf.set(key,a); }
  return a;
}
function mpLocalMesh(){ return mpRacing()?carGLs[(mp.slot||0)%carGLs.length]:carGLs[0]; }
function mpEsc(s){ return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function mpClean(s){
  s=String(s||'').replace(/[<>&]/g,'').replace(/\s+/g,' ').trim().slice(0,16);
  return s||mp.name||'Racer';
}
function mpDefaultName(){
  try{ const k=sessionStorage.getItem('cr-mp-name'); if(k) return k; }catch(e){}
  const n='Racer_'+String(1000+((Math.random()*9000)|0));
  try{ sessionStorage.setItem('cr-mp-name',n); }catch(e){}
  return n;
}
function mpHex(slot){ return MP_HEX[(slot||0)%MP_HEX.length]; }
function mpMapId(){ return LEVEL_ORDER[mp.mapIndex]||LEVEL_ORDER[0]; }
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
const MP_BOARD='hvtrack-board'; // public PeerJS has no peer list; the first open host holds this directory

function mpGameCard(){
  return {id:mp.selfId, map:mpMapId(), name:mpPublicName(), players:Math.max(1, mp.roster.length), max:mp.max};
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
  if(mp.finderTimers){ for(const t of mp.finderTimers) clearTimeout(t); }
  mp.finderTimers=null;
  const found=mp.finders||[];
  mp.finders=[]; mp.finder=null; mp.finderPeer=null; mp.finderSeen=null;
  if(mp.finderSlow){ clearTimeout(mp.finderSlow); mp.finderSlow=0; }
  if(mp.finderPoll){ clearInterval(mp.finderPoll); mp.finderPoll=0; }
  for(const s of found){
    clearTimeout(s.slow); clearInterval(s.poll);
    try{ if(s.conn) s.conn.close(); }catch(e){}
    try{ if(s.peer) s.peer.destroy(); }catch(e){}
  }
}
function mpDropFinder(slot){
  if(mp.finders){ const i=mp.finders.indexOf(slot); if(i>=0) mp.finders.splice(i,1); }
  clearTimeout(slot.slow); clearInterval(slot.poll);
  slot.conn=null;
  try{ if(slot.peer) slot.peer.destroy(); }catch(e){}
  slot.peer=null;
}
function mpPaintFound(){
  const brokers=mpBrokerOrder(), seen=mp.finderSeen;
  const ready=!!(seen&&brokers.every(b=>seen.has(b)));
  const all=[];
  if(seen) for(const list of seen.values()) for(const g of list) all.push(g);
  if(!all.length&&!ready) return;
  mpPaintOpen(all);
}
function mpBoardList(){
  const out=[];
  if(!mp.boardGames) return out;
  for(const g of mp.boardGames.values()){
    if(!g||typeof g.id!=='string'||g.id.indexOf('cr-clank-')!==0||!mpCodeFromId(g.id)) continue;
    out.push({id:g.id, map:g.map, name:mpMaskRemote(g.id, g.name), players:g.players|0, max:g.max|0});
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
    if(msg.t!=='up'||typeof msg.id!=='string'||msg.id.indexOf('cr-clank-')!==0||!mpCodeFromId(msg.id)) return;
    if(!mp.boardGames) mp.boardGames=new Map();
    const prev=mp.boardGames.get(msg.id);
    const name=mpIsSecret(msg.name)&&(prev&&!mpIsSecret(prev.name))?prev.name:mpMaskRemote(msg.id, msg.name);
    mp.boardGames.set(msg.id, {id:msg.id, map:String(msg.map||''), name, players:msg.players|0, max:msg.max|0, conn});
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
  const card=mpGameCard();
  mp.boardGames.set(card.id, {id:card.id, map:card.map, name:card.name, players:card.players, max:card.max, conn:null});
  mpBoardBroadcast();
}
function mpPublish(){
  if(mp.role!=='host'||!mp.selfId||!window.Peer||mp.leaving) return;
  if(mp.board){ mpBoardUpsertSelf(); return; }
  if(mp.reg&&mp.reg.open){ try{ mp.reg.send(Object.assign({t:'up'}, mpGameCard())); }catch(e){} return; }
  if(mp.regPeer) return;
  mpStartReg();
}
function mpStartReg(){
  if(mp.board||mp.regPeer||mp.role!=='host'||!window.Peer||mp.leaving) return;
  let peer;
  mpFixAppleSocket();
  try{ peer=new Peer(mpPeerOpts(mp.broker)); }catch(e){ return; }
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
      try{ conn.send(Object.assign({t:'up'}, mpGameCard())); }catch(e){}
    });
    conn.on('close', ()=>{ if(mp.reg!==conn) return; if(mp.role==='host'&&!mp.leaving) mpReclaim(); });
  });
  peer.on('error', err=>{
    if(mp.regPeer!==peer) return;
    if(err&&err.type==='peer-unavailable'&&!settled){ clearTimeout(giveUp); mpDropReg(); mpClaimBoard(); }
  });
}
function mpClaimBoard(){
  if(mp.board||mp.role!=='host'||!window.Peer||mp.leaving) return;
  mp.regTries=(mp.regTries||0)+1;
  if(mp.regTries>6) return;
  const tok=mp.dirTok||0;
  let peer;
  mpFixAppleSocket();
  try{ peer=new Peer(MP_BOARD, mpPeerOpts(mp.broker)); }catch(e){ return; }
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
  const list=(games||[]).filter(g=>g&&mpCodeFromId(g.id)&&((g.max|0)<=0||(g.players|0)<(g.max|0))).slice(0,12);
  const sig=list.map(g=>g.id+'|'+(g.players|0)+'|'+(g.max|0)+'|'+mpMapLabel(g.map)+'|'+mpMaskRemote(g.id,g.name)).join(';');
  if(host.dataset.sig===sig) return;
  host.dataset.sig=sig; host.innerHTML='';
  if(!list.length){
    const p=document.createElement('p'); p.className='mpnote'; p.textContent='No open games right now.';
    host.appendChild(p); return;
  }
  for(const g of list){
    const b=document.createElement('button');
    b.type='button'; b.className='mpopen';
    const who=mpMaskRemote(g.id, g.name);
    b.innerHTML='<b>'+mpEsc(mpMapLabel(g.map))+'</b><span>'+mpEsc(who)+'</span><span>'+(g.players|0)+'/'+(g.max|0)+'</span>';
    b.addEventListener('click', ()=>mpJoinHost(g.id, mpCodeFromId(g.id), true));
    host.appendChild(b);
  }
}
function mpFinderArm(broker, tries){
  if(!window.Peer){ if(!mp.finderSeen) mp.finderSeen=new Map(); mp.finderSeen.set(broker, []); mpPaintFound(); return; }
  if(!$('mpjoin')||!$('mpjoin').classList.contains('on')) return;
  mpFixAppleSocket();
  let peer;
  try{ peer=new Peer(mpPeerOpts(broker)); }catch(e){ return; }
  const slot={peer:peer, conn:null, poll:0, slow:0, broker:broker};
  if(!mp.finders) mp.finders=[];
  mp.finders.push(slot);
  peer.on('open', ()=>{
    if(!mp.finders||mp.finders.indexOf(slot)<0) return;
    let conn;
    try{ conn=peer.connect(MP_BOARD,{reliable:true,serialization:'json'}); }catch(e){ return; }
    slot.conn=conn;
    slot.slow=setTimeout(()=>{
      if(slot.conn!==conn) return;
      if(!mp.finderSeen) mp.finderSeen=new Map();
      mp.finderSeen.set(broker, mp.finderSeen.get(broker)||[]);
      mpPaintFound();
    }, 5000);
    conn.on('open', ()=>{
      if(slot.conn!==conn) return;
      clearTimeout(slot.slow);
      try{ conn.send({t:'list'}); }catch(e){}
      slot.poll=setInterval(()=>{ try{ if(slot.conn===conn&&conn.open) conn.send({t:'list'}); }catch(e){} }, 3000);
    });
    conn.on('data', msg=>{
      if(!(msg&&msg.t==='games'&&slot.conn===conn)) return;
      if(!mp.finderSeen) mp.finderSeen=new Map();
      mp.finderSeen.set(broker, msg.games||[]);
      mpPaintFound();
    });
    conn.on('close', ()=>{
      if(slot.conn!==conn) return;
      if(!mp.finderSeen) mp.finderSeen=new Map();
      mp.finderSeen.set(broker, []);
      mpPaintFound();
    });
  });
  peer.on('error', err=>{
    if(!mp.finders||mp.finders.indexOf(slot)<0) return;
    if(!(err&&err.type==='peer-unavailable')) return;
    mpDropFinder(slot);
    if(tries>1 && $('mpjoin')&&$('mpjoin').classList.contains('on')){
      const wait=setTimeout(()=>mpFinderArm(broker, tries-1), 700);
      if(!mp.finderTimers) mp.finderTimers=[];
      mp.finderTimers.push(wait);
    }else{
      if(!mp.finderSeen) mp.finderSeen=new Map();
      if(!mp.finderSeen.has(broker)) mp.finderSeen.set(broker, []);
      mpPaintFound();
    }
  });
}
function mpWatchOpen(){
  mpStopWatch();
  mp.finderSeen=new Map();
  mpPaintOpen(null);
  if(!window.Peer){ mpPaintOpen([]); return; }
  for(const broker of mpBrokerOrder()) mpFinderArm(broker, broker===mpBrokerOrder()[0]?5:2);
}

function mpShow(view){
  $('mp').classList.add('show');
  for(const id of ['mphome','mpcreate','mpjoin','mplobby']) $(id).classList.toggle('on',id==='mp'+view);
  $('mptit').textContent=view==='lobby'?'LOBBY':view==='create'?'CREATE RACE':view==='join'?'JOIN RACE':'MULTIPLAYER';
  if(view==='join') mpWatchOpen(); else mpStopWatch();
}
function mpOpenMenu(){
  mp.mapIndex=Math.max(0,Math.min(sel|0,LEVEL_ORDER.length-1));
  try{ mp.secret=sessionStorage.getItem('cr-mp-secret')==='1'; }catch(e){ mp.secret=false; }
  mp.name=mpDefaultName();
  if(mpIsSecret(mp.name)) mpRemember(mp.name);
  $('mpnamec').value=mp.name; $('mpnamej').value=mp.name;
  mpPaintMap(); mpPaintMax();
  $('mpcreatestat').textContent=''; $('mpjoinstat').textContent='';
  mpShow('home');
}
function mpPaintMap(){
  const L=LEVELS[mpMapId()];
  $('mpmapname').textContent=L?(L.name||mpMapId()):mpMapId();
}
function mpPaintMax(){
  const host=$('mpmaxes');
  if(!host.childElementCount){
    for(const n of MP_CAPS){ const b=document.createElement('button'); b.type='button'; b.className='mpmax'; b.textContent=String(n); b.dataset.n=String(n);
      b.addEventListener('click',()=>{ mp.max=n; mpPaintMax(); }); host.appendChild(b); }
  }
  for(const b of host.children) b.classList.toggle('on',+b.dataset.n===mp.max);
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
  try{ if(mp.conn) mp.conn.close(); }catch(e){}
  for(const p of mp.conns.values()){ try{ p.conn.close(); }catch(e){} }
  const oldPeer=mp.peer; mp.peer=null;
  try{ if(oldPeer) oldPeer.destroy(); }catch(e){}
  mp.conn=null; mp.conns.clear(); mp.remotes.clear(); mp.roster=[];
  mp.ready=false; mp.leaving=false; mp.hostDead=false; mp.shown=''; mp.regTries=0;
}
function mpRosterData(){ return mp.roster.map(p=>({id:p.id,name:p.name,slot:p.slot,host:!!p.host})); }
function mpBroadcast(msg,except){
  for(const p of mp.conns.values()){ if(p.id===except) continue; try{ p.conn.send(msg); }catch(e){} }
}
function mpTakeSlot(){
  const used=new Set(mp.roster.map(p=>p.slot));
  for(let i=1;i<mp.max;i++) if(!used.has(i)) return i;
  return 1;
}
function mpApplyRoster(list,mapId){
  if(Array.isArray(list)) mp.roster=list.map(p=>({id:p.id,name:mpMaskRemote(p.id,p.name),slot:p.slot|0,host:!!p.host}));
  if(mapId&&LEVELS[mapId]){ const i=LEVEL_ORDER.indexOf(mapId); if(i>=0) mp.mapIndex=i; }
  mpPaintLobby();
}
function mpPaintLobby(){
  const id=mpMapId(), L=LEVELS[id], cap=mp.max, n=mp.roster.length;
  $('mpcode').textContent=mp.code||'';
  $('mpmeta').innerHTML='<b>'+mpEsc(L?L.name:id)+'</b> &nbsp;&middot;&nbsp; '+n+' / '+cap+' RACERS';
  const host=$('mpplist'); host.innerHTML='';
  const rows=mp.roster.slice().sort((a,b)=>a.slot-b.slot);
  for(const p of rows){
    const d=document.createElement('div'); d.className='mppl';
    const self=p.id&&p.id===mp.selfId;
    d.innerHTML='<i style="background:'+mpHex(p.slot)+'"></i><span>'+mpEsc(p.name)+'</span>'+(p.host?'<span class="you">HOST</span>':self?'<span class="you">YOU</span>':'');
    host.appendChild(d);
  }
  const hosting=mp.role==='host';
  $('mpstart').style.display=hosting?'':'none';
  $('mpwait').style.display=hosting?'none':'';
  $('mpwait').textContent=mp.racingWait?'Race in progress. Waiting for the next start.':'Waiting for host...';
  $('mpstart').disabled=!mp.ready;
  $('mpstart').classList.toggle('off',!mp.ready);
  if(mp.role==='host'&&mp.ready) mpPublish();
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
  mp.phase='race'; mp.goAt=goAt; mp.racingWait=false; mp.hostDead=false; mp.sendNow=true; mp.acc=0;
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
  return {id,name:mpMaskRemote(id,name),slot:slot|0,buf:[],off:null,prog:0,lap:1,fin:false,finT:0,nitro:false,
    vis:{x:0,y:0,z:0,yaw:0,ux:0,uy:1,uz:0,steer:0,spin:0,wreckT:0,nitroOn:false,fireSafe:0,inv:0}};
}
function mpRemote(id,name,slot){
  let r=mp.remotes.get(id);
  if(!r){ r=mpMakeRemote(id,name,slot); mp.remotes.set(id,r); }
  if(name) r.name=mpMaskRemote(id,name);
  if(slot!==undefined) r.slot=slot|0;
  return r;
}
function mpIngest(msg){
  if(!msg||!msg.id||msg.id===mp.selfId) return;
  const info=mp.roster.find(p=>p.id===msg.id);
  const r=mpRemote(msg.id,info&&info.name,info?info.slot:msg.slot);
  const now=performance.now(), sent=+msg.s||now;
  if(r.off==null||sent+r.off>now+1500||sent+r.off<now-8000){ r.off=now-sent; r.buf.length=0; }
  const t=sent+r.off;
  if(r.buf.length&&t<r.buf[r.buf.length-1].t) return;
  r.buf.push({t,x:+msg.x||0,y:+msg.y||0,z:+msg.z||0,yaw:+msg.yaw||0,ux:+msg.ux||0,uy:msg.uy==null?1:+msg.uy,uz:+msg.uz||0,st:+msg.st||0,sp:+msg.sp||0,n:msg.n?1:0,w:msg.w?1:0});
  if(r.buf.length>16) r.buf.shift();
  r.prog=+msg.p||0; r.lap=msg.lap||1; r.fin=!!msg.fin; r.finT=+msg.ft||0; r.nitro=!!msg.n;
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
function mpState(){
  let prog=0; try{ prog=playerProg(); }catch(e){}
  return {t:'st',s:performance.now(),slot:mp.slot,
    x:+car.x.toFixed(2),y:+car.y.toFixed(2),z:+car.z.toFixed(2),yaw:+car.yaw.toFixed(3),
    ux:+car.ux.toFixed(2),uy:+car.uy.toFixed(2),uz:+car.uz.toFixed(2),
    st:+car.steer.toFixed(2),sp:+(car.spin||0).toFixed(2),n:car.nitroOn?1:0,w:car.wreckT>0?1:0,
    p:+prog.toFixed(4),lap:race.lap|0,fin:race.state==='finished'?1:0,ft:+(race.finishT||0).toFixed(3)};
}
function mpSend(){
  if(!mpRacing()) return;
  const st=mpState();
  try{
    if(mp.role==='host'){ st.id=mp.selfId; mpBroadcast(st); }
    else if(mp.conn) mp.conn.send(st);
  }catch(e){}
}
function mpOrder(){
  let prog=0; try{ prog=playerProg(); }catch(e){}
  const rows=[{name:mpPublicName(),slot:mp.slot|0,prog,fin:race.state==='finished',finT:race.finishT||0,self:true}];
  for(const r of mp.remotes.values()) rows.push({name:r.name,slot:r.slot|0,prog:r.prog||0,fin:!!r.fin,finT:r.finT||0,self:false});
  rows.sort((a,b)=>{
    if(a.fin!==b.fin) return a.fin?-1:1;
    if(a.fin&&b.fin&&a.finT!==b.finT) return a.finT-b.finT;
    if(a.prog!==b.prog) return b.prog-a.prog;
    return a.slot-b.slot;
  });
  return rows;
}
function mpNitroFx(){
  const now=performance.now();
  for(const r of mp.remotes.values()){
    const s=mpBlend(r.buf,now); if(!s||s.w||!r.nitro) continue;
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
    if(mp.phase==='lobby') mpPaintLobby(); else mpPublish();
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
        const slot=mpTakeSlot(), name=mpMaskRemote(conn.peer, msg.name);
        const rec={id:conn.peer,name,slot,host:false,conn};
        mp.conns.set(conn.peer,rec); mp.roster.push({id:conn.peer,name,slot,host:false});
        try{ conn.send({t:'welcome',slot,code:mp.code,map:mpMapId(),max:mp.max,players:mpRosterData(),racing:mpRacing()}); }catch(e){}
        mpBroadcast({t:'roster',players:mpRosterData(),map:mpMapId(),max:mp.max});
        if(mp.phase==='lobby') mpPaintLobby(); else mpPublish();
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
  const broker=mp.broker;
  mp.tok=(mp.tok||0)+1;
  mpDestroy();
  mp.broker=broker||mpBrokerOrder()[0];
  mpFixAppleSocket();
  const tok=mp.tok;
  let peer, settled=false;
  const finish=(err,pid)=>{ if(settled||tok!==mp.tok) return; settled=true; clearTimeout(timer); if(!err) mp.ready=true; onOpen(err,pid); };
  let timer;
  try{ peer=id?new Peer(id,mpPeerOpts(mp.broker)):new Peer(mpPeerOpts(mp.broker)); }
  catch(err){ onOpen(err); return; }
  mp.peer=peer; mp.selfId=null; mp.ready=false;
  timer=setTimeout(()=>{ try{ peer.destroy(); }catch(e){} finish(new Error('timeout')); },18000);
  peer.on('open',pid=>{ if(mp.peer!==peer) return; mp.selfId=pid; finish(null,pid); });
  peer.on('error',err=>{
    if(mp.peer!==peer) return;
    const type=err&&err.type;
    if(type==='peer-unavailable'){
      if(mp.onMiss&&mp.onMiss()) return;
      mp.dropReason='missing'; mpFail('mpjoinstat',mp.listJoin?'That game is no longer open.':'No room with that code.'); try{ if(mp.conn) mp.conn.close(); }catch(e){} if(mp.listJoin) mpRewatch(); return;
    }
    if(type==='network'&&mp.ready){ mpNote('Connection trouble. Still racing.'); return; }
    if(type==='unavailable-id'||type==='invalid-id'||!mp.ready) finish(err||new Error('peer'));
  });
  peer.on('disconnected',()=>{ try{ if(mp.peer&&!mp.leaving&&tok===mp.tok) mp.peer.reconnect(); }catch(e){} });
  if(mp.role==='host') peer.on('connection',conn=>mpWireConn(conn,true));
}

function mpCreate(){
  if(!mpNeedPeer()){ mpFail('mpcreatestat','Multiplayer is still loading. Check the internet and try again.'); return; }
  mpRemember($('mpnamec').value); mp.max=MP_CAPS.includes(mp.max)?mp.max:4;
  mp.role='host'; mp.dropReason=''; mp.onMiss=null; mpFail('mpcreatestat','Creating room...'); $('mpdocreate').disabled=true;
  const attempt=(left,bi)=>{
    const brokers=mpBrokerOrder();
    if(bi>=brokers.length){
      $('mpdocreate').disabled=false;
      mpFail('mpcreatestat','Could not reach the connection service.');
      mp.role=''; mp.phase='off'; mpDestroy(); return;
    }
    mp.broker=brokers[bi];
    const code=mpNormCode('CLANK-'+String(1000+((Math.random()*9000)|0)));
    mp.code=code;
    mpOpenPeer(mpPeerId(code),(err,pid)=>{
      if(err&&err.type==='unavailable-id'&&left>0){ attempt(left-1, bi); return; }
      if(err&&mpBrokerFailed(err)&&bi+1<brokers.length){ attempt(4, bi+1); return; }
      $('mpdocreate').disabled=false;
      if(err){
        mpFail('mpcreatestat',mpBrokerFailed(err)?'Could not reach the connection service.':'Could not create a room.');
        mp.role=''; mp.phase='off'; mpDestroy(); return;
      }
      mpHideSecret();
      mp.phase='lobby'; mp.roster=[{id:pid,name:mpPublicName(),slot:0,host:true}]; mp.slot=0;
      mpShow('lobby'); mpPaintLobby(); mpFail('mplobbystat',''); mpFail('mpcreatestat','');
    });
  };
  attempt(4, 0);
}
function mpJoin(){
  const code=mpNormCode($('mpcodein').value);
  if(!code){ mpFail('mpjoinstat','Enter a room code like CLANK-4821.'); return; }
  mpJoinHost(mpPeerId(code), code, false);
}
function mpRewatch(){
  if($('mpjoin')&&$('mpjoin').classList.contains('on')) mpWatchOpen();
}
function mpJoinHost(hostPeer, code, fromList, bi){
  bi=bi|0;
  const brokers=mpBrokerOrder();
  if(!mpNeedPeer()){ mpFail('mpjoinstat','Multiplayer is still loading. Check the internet and try again.'); return; }
  if(!code) code=mpCodeFromId(hostPeer);
  if(!code||typeof hostPeer!=='string'||hostPeer.indexOf('cr-clank-')!==0){ mpFail('mpjoinstat','That game is no longer open.'); mpRewatch(); return; }
  if(bi>=brokers.length){ mpFail('mpjoinstat','Could not reach the connection service.'); mp.role=''; mpRewatch(); return; }
  mp.listJoin=!!fromList;
  mpStopWatch();
  mpRemember($('mpnamej').value); mp.role='client'; mp.code=code; mp.hostPeer=hostPeer; mp.dropReason='';
  mp.broker=brokers[bi];
  if(mp.joinSlow){ clearTimeout(mp.joinSlow); mp.joinSlow=0; }
  mpFail('mpjoinstat', fromList?'Joining...':'Joining '+code+'...');
  $('mpdojoin').disabled=true;
  mpOpenPeer(null,(err)=>{
    $('mpdojoin').disabled=false;
    if(err&&mpBrokerFailed(err)&&bi+1<brokers.length){ mpJoinHost(hostPeer, code, fromList, bi+1); return; }
    if(err){ mpFail('mpjoinstat','Could not reach the connection service.'); mp.role=''; mpDestroy(); mpRewatch(); return; }
    mpHideSecret();
    let conn; try{ conn=mp.peer.connect(mp.hostPeer,{reliable:true,serialization:'json'}); }
    catch(e){ mpFail('mpjoinstat','Could not open a connection.'); mpRewatch(); return; }
    mp.conn=conn;
    mp.joinSlow=setTimeout(()=>{ mp.joinSlow=0; if(mp.phase!=='lobby'&&mp.broker===brokers[bi]){ mp.dropReason='missing'; mpFail('mpjoinstat',mp.listJoin?'That game is no longer open.':'No room with that code.'); try{ conn.close(); }catch(e){} mpRewatch(); } },15000);
    conn.on('open',()=>{ if(mp.joinSlow){ clearTimeout(mp.joinSlow); mp.joinSlow=0; } try{ conn.send({t:'hello',name:mpPublicName()}); }catch(e){} });
    mpWireConn(conn,false);
  });
  mp.onMiss=()=>{
    if(bi+1>=brokers.length) return false;
    mp.onMiss=null;
    mpJoinHost(hostPeer, code, fromList, bi+1);
    return true;
  };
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
  if(mp.role!=='host'||!mp.ready) return;
  const goAt=Date.now()+6000, map=mpMapId();
  mpBroadcast({t:'start',map,at:goAt});
  mpBeginRace(map,goAt);
}
function mpShowPodium(){
  if(!mpRacing()&&mp.phase!=='podium') return;
  mp.phase='podium';
  mpPaintPodium();
  $('mppod').classList.add('show');
  $('mpodbtn').textContent=mp.hostDead?'BACK TO SOLO':'BACK TO LOBBY';
}
function mpPaintPodium(){
  const rows=mpOrder(), host=$('mprows'); host.innerHTML='';
  rows.forEach((r,i)=>{
    const d=document.createElement('div'); d.className='mpod p'+(i+1)+(r.self?' me':'');
    const time=r.fin?fmt(r.finT||0):'RACING';
    d.innerHTML='<b>'+ord(i+1)+'</b><i style="background:'+mpHex(r.slot)+';width:12px;height:12px;border-radius:50%;box-shadow:0 0 0 2px #000;flex:none"></i><span>'+mpEsc(r.name)+'</span><span class="tm">'+mpEsc(String(time).toUpperCase())+'</span>';
    host.appendChild(d);
  });
}

function mpTick(dt){
  try{
    if(!mpRacing()) return;
    if(race.state==='countdown'&&mp.goAt){ const real=(mp.goAt-Date.now())/1000; if(real>3.2) race.countdown=3.2; }
    const rows=mpOrder(), me=rows.findIndex(r=>r.self); if(me>=0) race.place=me+1;
    mp.acc+=dt; if(mp.sendNow||mp.acc>=0.05){ mp.acc=0; mp.sendNow=false; mpSend(); }
    if((mp.fx=(mp.fx||0)+1)%2===0) mpNitroFx();
  }catch(err){ if(!mp.errOnce){ mp.errOnce=1; console.warn('multiplayer',err); } }
}
function mpDrawRemotes(drawCar){
  if(!mpRacing()) return;
  try{
    const now=performance.now();
    for(const r of mp.remotes.values()){
      const s=mpBlend(r.buf,now); if(!s) continue;
      const c=r.vis; c.x=s.x; c.y=s.y; c.z=s.z; c.yaw=s.yaw; c.ux=s.ux; c.uy=s.uy; c.uz=s.uz; c.steer=s.st; c.spin=s.sp; c.nitroOn=!!s.n; c.wreckT=s.w?1:0;
      if(s.w||Math.hypot(c.x-car.x,c.z-car.z)>700) continue;
      if(Math.hypot(c.x-car.x,c.z-car.z)<220){
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
        updateShadow(c); drawMesh(shadowBufs,M4.ident(),0.38);
        gl.depthMask(true); gl.disable(gl.BLEND);
      }
      drawCar(c,carGLs[r.slot%carGLs.length]);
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
    const stand=$('mpstand'); stand.innerHTML=rows.map((r,i)=>'<div class="'+(r.self?'me':'')+'"><i style="background:'+mpHex(r.slot)+'"></i>'+ord(i+1)+' '+mpEsc(r.name)+(r.fin?' FIN':'')+'</div>').join('');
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
      const s=mpBlend(r.buf,now); if(!s) continue;
      const p=mpProject(s.x,s.y+2.8,s.z); if(!p||p.x<-40||p.y<-40||p.x>innerWidth+40||p.y>innerHeight+40) continue;
      const dist=Math.hypot(s.x-cam.pos[0],s.z-cam.pos[2]); if(dist>420) continue;
      const fs=clamp(20-dist*0.03,11,18);
      html+='<div class="mptag" style="left:'+p.x+'px;top:'+p.y+'px;font-size:'+fs+'px"><i style="background:'+mpHex(r.slot)+'"></i>'+mpEsc(r.name)+(r.nitro?'<span class="nitro"> NITRO</span>':'')+'</div>';
    }
    tags.innerHTML=html;
    if($('mppod').classList.contains('show')) mpPaintPodium();
  }catch(err){ if(!mp.errOnce){ mp.errOnce=1; console.warn('multiplayer',err); } }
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
  openResults=function(){ if(mpRacing()){ mpShowPodium(); return; } mpOpenResultsSolo(); };
  $('mmp').addEventListener('click',e=>{ e.stopPropagation(); mpOpenMenu(); });
  $('mpcreatebtn').addEventListener('click',()=>{ mpPaintMap(); mpPaintMax(); $('mpnamec').value=mp.name||mpDefaultName(); mpFail('mpcreatestat',''); mpShow('create'); });
  $('mpjoinbtn').addEventListener('click',()=>{ $('mpnamej').value=mp.name||mpDefaultName(); mpFail('mpjoinstat',''); mpShow('join'); });
  $('mpbacksolo').addEventListener('click',mpExitSolo);
  $('mpcreateback').addEventListener('click',()=>{ mp.tok=(mp.tok||0)+1; mpDestroy(); mp.role=''; mp.phase='off'; $('mpdocreate').disabled=false; mpShow('home'); });
  $('mpjoinback').addEventListener('click',()=>{ mp.tok=(mp.tok||0)+1; mp.dropReason=''; mpDestroy(); mp.role=''; $('mpdojoin').disabled=false; mpShow('home'); });
  $('mpmapprev').addEventListener('click',()=>{ mp.mapIndex=(mp.mapIndex-1+LEVEL_ORDER.length)%LEVEL_ORDER.length; mpPaintMap(); });
  $('mpmapnext').addEventListener('click',()=>{ mp.mapIndex=(mp.mapIndex+1)%LEVEL_ORDER.length; mpPaintMap(); });
  $('mpdocreate').addEventListener('click',mpCreate);
  $('mpdojoin').addEventListener('click',mpJoin);
  $('mpstart').addEventListener('click',mpStart);
  $('mpleave').addEventListener('click',()=>{ if(mpRacing()) mpRequestLobby(); else mpLeaveRoom(); });
  $('mpodbtn').addEventListener('click',()=>{ if(mp.hostDead||mp.role!=='host'&&!mp.conn) mpExitSolo(); else mpRequestLobby(); });
  $('mpnamec').addEventListener('input',()=>mpOnNameEdit($('mpnamec')));
  $('mpnamej').addEventListener('input',()=>mpOnNameEdit($('mpnamej')));
  $('mpcodein').addEventListener('input',()=>{ const v=$('mpcodein'); const u=v.value.toUpperCase(); if(u!==v.value) v.value=u; });
  addEventListener('keydown',e=>{
    if(!$('mp').classList.contains('show')) return;
    const typing=e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA');
    if(typing){ if(e.code==='Enter'){ e.preventDefault(); if($('mpcreate').classList.contains('on')) mpCreate(); else if($('mpjoin').classList.contains('on')) mpJoin(); } return; }
    if(e.code==='Escape'){ e.preventDefault(); if($('mplobby').classList.contains('on')) mpLeaveRoom(); else if($('mphome').classList.contains('on')) mpExitSolo(); else mpShow('home'); }
  });
}catch(e){ /* the headless harness has no page; the race hooks stay no-ops */ }
