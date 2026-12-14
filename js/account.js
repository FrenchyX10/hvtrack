'use strict';
// Username accounts on the same Firebase project as iPad rooms. The password stays in Firebase Auth.
// The username is the mailbox name, so Dylan and dylan are the same account. Nothing here changes the race.
const acct={user:null,busy:false};

function acctEmail(lower){ return lower+'@hvtrack.player'; }
function acctNormName(s){ return String(s||'').replace(/[<>&]/g,'').replace(/\s+/g,' ').trim().slice(0,16); }
function acctCheckName(s){
  if(!/^[A-Za-z0-9]{3,16}$/.test(s)) return 'Use 3 to 16 letters or numbers.';
  if(typeof mpBadName==='function'&&mpBadName(s)) return 'That name is not allowed. Pick another.';
  return '';
}
function acctSay(id,text){ const el=$(id); if(el) el.textContent=text||''; }
function acctMapErr(msg){
  msg=String(msg||'');
  if(/EMAIL_EXISTS/.test(msg)) return 'That username is taken.';
  if(/INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND|INVALID_EMAIL/.test(msg)) return 'Wrong username or password.';
  if(/WEAK_PASSWORD/.test(msg)) return 'Use at least 6 characters.';
  if(/OPERATION_NOT_ALLOWED/.test(msg)) return 'Accounts are not turned on yet.';
  return 'Could not reach the account service.';
}
function acctNormTok(t){
  return {
    uid:t.localId||t.user_id,
    idToken:t.idToken||t.id_token,
    refreshToken:t.refreshToken||t.refresh_token,
    expires:Date.now()+((+t.expiresIn||+t.expires_in||3600)-90)*1000
  };
}
function acctIsAdmin(){ return !!(acct.user&&acct.user.name&&acct.user.name.toLowerCase()==='dyloonatic'); }
function acctAdminPaint(){ const box=$('acctadmin'); if(box) box.classList.toggle('on', acctIsAdmin()); }
function acctEsc(s){ return String(s||'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])); }
let acctBeat=0, acctOnlineTimer=0;
async function acctBeatOnce(){
  if(!acct.user||!acct.user.uid||typeof MP_FB_URL!=='string') return;
  try{
    const token=await acctToken();
    await fetch(MP_FB_URL+'/presence/'+encodeURIComponent(acct.user.uid)+'.json?auth='+encodeURIComponent(token),{
      method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({'.sv':'timestamp'})
    });
  }catch(e){}
}
function acctPresenceStart(){
  if(!acct.user||!acct.user.uid) return;
  if(!acctBeat) acctBeat=setInterval(acctBeatOnce, 20000);
  acctBeatOnce();
}
function acctPresenceDrop(){
  const uid=acct.user&&acct.user.uid, token=acct.user&&acct.user.idToken;
  if(!uid||!token||typeof MP_FB_URL!=='string') return;
  try{ fetch(MP_FB_URL+'/presence/'+encodeURIComponent(uid)+'.json?auth='+encodeURIComponent(token),{method:'DELETE',keepalive:true}).catch(()=>{}); }catch(e){}
}
function acctPresenceStop(){
  clearInterval(acctBeat); acctBeat=0;
  clearTimeout(acctOnlineTimer); acctOnlineTimer=0;
  acctPresenceDrop();
}
async function acctOnlineRefresh(){
  const list=$('acctonlinelist');
  if(!list||!acctIsAdmin()||typeof MP_FB_URL!=='string') return;
  try{
    const token=await acctToken();
    const auth='?auth='+encodeURIComponent(token);
    const r=await fetch(MP_FB_URL+'/presence.json'+auth);
    if(r.status===401||r.status===403){ list.innerHTML='<p class="mpnote">Could not read who is online.</p>'; return; }
    if(!r.ok) throw new Error('net');
    const data=await r.json();
    const now=Date.now(), ids=[];
    if(data&&typeof data==='object'){
      for(const uid in data){
        const at=+data[uid];
        const age=now-at;
        if(at&&age<55000&&age>-120000) ids.push(uid);
      }
    }
    if(!ids.length){ list.innerHTML='<p class="mpnote">Nobody is online.</p>'; return; }
    const rows=await Promise.all(ids.map(async uid=>{
      const nr=await fetch(MP_FB_URL+'/players/'+encodeURIComponent(uid)+'/name.json'+auth);
      const cr=await fetch(MP_FB_URL+'/players/'+encodeURIComponent(uid)+'/coins.json'+auth);
      const name=nr.ok?await nr.json():'';
      const coins=cr.ok?await cr.json():null;
      return {name:(typeof name==='string'&&name)?name:'Player', coins:(typeof coins==='number'&&isFinite(coins))?coins|0:0};
    }));
    rows.sort((a,b)=>a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
    list.innerHTML=rows.map(p=>'<p class="accton"><b>'+acctEsc(p.name)+'</b><span>'+p.coins+'</span></p>').join('');
  }catch(e){ list.innerHTML='<p class="mpnote">Could not reach the account service.</p>'; }
}
function acctOnlineWatch(on){
  clearTimeout(acctOnlineTimer); acctOnlineTimer=0;
  if(!on||!acctIsAdmin()) return;
  const tick=async()=>{
    const home=$('accthome');
    if(!$('acct')||!$('acct').classList.contains('show')||!home||!home.classList.contains('on')||!acctIsAdmin()) return;
    await acctOnlineRefresh();
    acctOnlineTimer=setTimeout(tick, 15000);
  };
  tick();
}
function acctPaint(){
  const b=$('macct'); if(!b) return;
  const nameEl=$('macctname'), coinEl=$('macctcoins');
  const signed=!!(acct.user&&acct.user.name);
  const label=signed?acct.user.name:'CREATE ACCOUNT';
  if(nameEl) nameEl.textContent=label;
  const num=$('macctnum');
  if(coinEl) coinEl.hidden=!signed;
  if(num) num.textContent=signed?String(SAVE.coins|0):'';
  b.classList.toggle('guest',!signed);
  b.setAttribute('aria-label', signed?'Account '+acct.user.name+', '+(SAVE.coins|0)+' coins':'Create account');
  acctAdminPaint();
}
function acctShow(view){
  $('acct').classList.add('show');
  $('accttit').textContent=view==='sign'?'SIGN IN':view==='home'?'ACCOUNT':'CREATE ACCOUNT';
  $('acctcreate').classList.toggle('on',view==='create');
  $('acctsign').classList.toggle('on',view==='sign');
  $('accthome').classList.toggle('on',view==='home');
  if(view==='home'&&acct.user) $('acctwho').textContent='Signed in as '+acct.user.name+'  ·  '+(SAVE.coins|0)+' COINS';
  if(view==='create') acctSay('acctcreatestat','');
  if(view==='sign') acctSay('acctsignstat','');
  if(view==='home'){ acctSay('acctadminstat',''); acctOnlineWatch(true); }
  else acctOnlineWatch(false);
  acctAdminPaint();
}
function acctClose(){
  acctOnlineWatch(false);
  const el=$('acct'); if(el) el.classList.remove('show');
  for(const id of ['acctnewpass','acctnewpass2','acctsignpass']){ const n=$(id); if(n) n.value=''; }
}
function acctPersist(){
  try{
    if(acct.user&&acct.user.refreshToken) localStorage.setItem('hv-acct',JSON.stringify(acct.user));
  }catch(e){}
}
let acctSaveReady=false, acctHavePending=false, acctPendingServer=null, acctCoinTimer=0, acctSkinWait=false, acctSkinPending=null, acctTrackWait=false, acctTrackPending=null;
function acctShowCoins(){
  acctPaint();
  try{ if(typeof refreshMenu==='function'&&document.body.className==='menu') refreshMenu(); }catch(e){}
}
function acctNoteCoins(){
  if(!acct.user||!acct.user.uid) return;
  acct.user.coins=SAVE.coins|0;
  acctPersist();
  acctPaint();
  clearTimeout(acctCoinTimer);
  const n=acct.user.coins, uid=acct.user.uid;
  acctCoinTimer=setTimeout(()=>{
    if(!acct.user||acct.user.uid!==uid) return;
    acctToken().then(token=>fetch(MP_FB_URL+'/players/'+encodeURIComponent(uid)+'/coins.json?auth='+encodeURIComponent(token),{
      method:'PUT', headers:{'Content-Type':'application/json'}, body:String(n)
    })).catch(()=>{});
  }, 350);
}
function acctStashSkins(){
  if(!acct.user||acct.user.guestSkins!=null||typeof skinPack!=='function') return;
  const p=skinPack();
  acct.user.guestSkin=p.skin;
  acct.user.guestSkins=p.skins;
}
function acctApplySkins(data){
  if(!acct.user||typeof skinInstall!=='function'||typeof skinPack!=='function') return;
  if(!acctSaveReady){ acctSkinWait=true; acctSkinPending=data; return; }
  acctSkinWait=false;
  acctStashSkins();
  const has=!!(data&&typeof data.skins==='string'&&data.skins);
  if(has){
    skinInstall(data.skin, data.skins);
    const p=skinPack();
    acct.user.skin=p.skin; acct.user.skins=p.skins; acctPersist();
  } else acctNoteSkins();
}
function acctNoteSkins(){
  if(!acct.user||!acct.user.uid||typeof skinPack!=='function') return;
  const p=skinPack();
  acct.user.skin=p.skin; acct.user.skins=p.skins; acctPersist();
  const uid=acct.user.uid, skin=p.skin, skins=p.skins;
  acctToken().then(token=>fetch(MP_FB_URL+'/players/'+encodeURIComponent(uid)+'.json?auth='+encodeURIComponent(token),{
    method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify({skin:skin, skins:skins})
  })).catch(()=>{});
}
function acctTrackKnown(id){
  return (typeof LEVEL_ORDER!=='undefined'&&LEVEL_ORDER.indexOf(id)>=0)||(typeof SPECIAL_ORDER!=='undefined'&&SPECIAL_ORDER.indexOf(id)>=0);
}
function acctTracksPack(){
  const parts=[], b=SAVE&&SAVE.beaten||{}, ids=Object.keys(b).filter(acctTrackKnown).sort();
  for(let i=0;i<ids.length;i++){
    if(b[ids[i]]===undefined||b[ids[i]]===null) continue;
    const n=b[ids[i]]|0;
    if(n<0||n>2) continue;
    parts.push(ids[i]+':'+n);
  }
  return {tracks:parts.join(','), unlock:!!(SAVE&&SAVE.unlockAll)};
}
function acctRefreshTracks(){
  try{ if(typeof refreshIntro==='function') refreshIntro(); }catch(e){}
  try{ if(typeof buildSettings==='function') buildSettings(); }catch(e){}
  try{ if(typeof race!=='undefined'&&race.state==='menu'&&typeof refreshMenu==='function') refreshMenu(); }catch(e){}
}
function acctInstallTracks(tracks, unlock){
  const beaten={};
  String(tracks||'').split(',').forEach(part=>{
    const m=/^([a-z]+):([0-2])$/.exec(part);
    if(!m||!acctTrackKnown(m[1])) return;
    beaten[m[1]]=+m[2];
  });
  SAVE.beaten=beaten;
  SAVE.unlockAll=!!unlock;
  try{ if(typeof saveGame==='function') saveGame(); }catch(e){}
  acctRefreshTracks();
}
function acctStashTracks(){
  if(!acct.user||acct.user.guestTracks!=null) return;
  const p=acctTracksPack();
  acct.user.guestTracks=p.tracks;
  acct.user.guestUnlock=p.unlock;
}
function acctApplyTracks(data){
  if(!acct.user) return;
  if(!acctSaveReady){ acctTrackWait=true; acctTrackPending=data; return; }
  acctTrackWait=false;
  acctStashTracks();
  if(data&&typeof data.tracks==='string'){
    acctInstallTracks(data.tracks, data.unlock);
    const p=acctTracksPack();
    acct.user.tracks=p.tracks; acct.user.unlock=p.unlock; acctPersist();
  } else acctNoteTracks();
}
function acctNoteTracks(){
  if(!acct.user||!acct.user.uid) return;
  const p=acctTracksPack();
  if(acct.user.tracks===p.tracks&&!!acct.user.unlock===p.unlock) return;
  acct.user.tracks=p.tracks; acct.user.unlock=p.unlock; acctPersist();
  const uid=acct.user.uid, body=JSON.stringify({tracks:p.tracks, unlock:p.unlock});
  acctToken().then(token=>fetch(MP_FB_URL+'/players/'+encodeURIComponent(uid)+'.json?auth='+encodeURIComponent(token),{
    method:'PATCH', headers:{'Content-Type':'application/json'}, body:body
  })).catch(()=>{});
}
// The account total replaces the on-screen total while signed in. Guest coins on this device come back at sign-out.
// A new account with no saved total takes the coins already on this device.
function acctTakeCoins(serverCoins){
  if(!acct.user) return;
  if(!acctSaveReady){ acctHavePending=true; acctPendingServer=serverCoins; return; }
  if(acct.user.guestCoins==null) acct.user.guestCoins=SAVE.coins|0;
  const has=typeof serverCoins==='number'&&isFinite(serverCoins);
  const n=has?(serverCoins|0):Math.max(acct.user.guestCoins|0, acct.user.coins|0);
  acct.user.coins=n;
  if((SAVE.coins|0)!==n){ SAVE.coins=n; try{ if(typeof saveGame==='function') saveGame(); }catch(e){} }
  acctPersist();
  acctShowCoins();
  if(!has) acctNoteCoins();
}
function acctForget(){
  acctPresenceStop();
  const guest=acct.user?acct.user.guestCoins:null;
  const gSkin=acct.user&&acct.user.guestSkins!=null?{skin:acct.user.guestSkin,skins:acct.user.guestSkins}:null;
  const gTracks=acct.user&&acct.user.guestTracks!=null?{tracks:acct.user.guestTracks, unlock:!!acct.user.guestUnlock}:null;
  clearTimeout(acctCoinTimer);
  acct.user=null; acct.busy=false; acctHavePending=false; acctSkinWait=false; acctTrackWait=false;
  try{ localStorage.removeItem('hv-acct'); }catch(e){}
  if(guest!=null){
    if(acctSaveReady){ SAVE.coins=guest|0; try{ if(typeof saveGame==='function') saveGame(); }catch(e){} acctShowCoins(); }
    else acct.holdGuest=guest|0;
  }
  if(gSkin&&typeof skinInstall==='function'){
    if(acctSaveReady) skinInstall(gSkin.skin, gSkin.skins);
    else acct.holdSkins=gSkin;
  }
  if(gTracks){
    if(acctSaveReady) acctInstallTracks(gTracks.tracks, gTracks.unlock);
    else acct.holdTracks=gTracks;
  }
  acctPaint();
}
async function acctPost(url,body,form){
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':form?'application/x-www-form-urlencoded':'application/json'},body:form?body:JSON.stringify(body)});
  const data=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error((data.error&&(data.error.message||data.error))||'http');
  return data;
}
async function acctAuth(kind,email,password){
  if(typeof MP_FB_KEY!=='string'||!MP_FB_KEY) throw new Error('OPERATION_NOT_ALLOWED');
  const path=kind==='up'?'accounts:signUp':'accounts:signInWithPassword';
  return acctNormTok(await acctPost('https://identitytoolkit.googleapis.com/v1/'+path+'?key='+encodeURIComponent(MP_FB_KEY),{email,password,returnSecureToken:true}));
}
async function acctRefresh(){
  const data=await acctPost('https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(MP_FB_KEY),'grant_type=refresh_token&refresh_token='+encodeURIComponent(acct.user.refreshToken),true);
  const tok=acctNormTok(data);
  acct.user.uid=tok.uid||acct.user.uid;
  acct.user.idToken=tok.idToken;
  acct.user.refreshToken=tok.refreshToken||acct.user.refreshToken;
  acct.user.expires=tok.expires;
}
async function acctToken(){
  if(!acct.user) throw new Error('signed out');
  if(!acct.user.idToken||Date.now()>acct.user.expires) await acctRefresh();
  return acct.user.idToken;
}
async function acctProfile(uid){
  const token=await acctToken();
  const r=await fetch(MP_FB_URL+'/players/'+encodeURIComponent(uid)+'.json?auth='+encodeURIComponent(token));
  if(!r.ok) return null;
  const data=await r.json().catch(()=>null);
  return data&&typeof data==='object'?data:null;
}
async function acctClaim(uid,lower,name){
  const token=await acctToken();
  const auth='?auth='+encodeURIComponent(token);
  let r=await fetch(MP_FB_URL+'/usernames/'+lower+'.json'+auth,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(uid)});
  if(!r.ok&&r.status!==401&&r.status!==403) throw new Error('claim');
  r=await fetch(MP_FB_URL+'/players/'+encodeURIComponent(uid)+'.json'+auth,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:name})});
  if(!r.ok) throw new Error('profile');
}
async function acctDeleteAuth(){
  try{
    const token=await acctToken();
    await acctPost('https://identitytoolkit.googleapis.com/v1/accounts:delete?key='+encodeURIComponent(MP_FB_KEY),{idToken:token});
  }catch(e){}
}
function acctHold(on){
  acct.busy=on;
  for(const id of ['acctcreatebtn','acctsignbtn']){ const b=$(id); if(b) b.disabled=on; }
}
async function acctGiveCoins(){
  if(acct.busy||!acctIsAdmin()) return;
  const name=acctNormName($('acctadmingive')&&$('acctadmingive').value);
  if(!/^[A-Za-z0-9]{3,16}$/.test(name)){ acctSay('acctadminstat','Use 3 to 16 letters or numbers.'); return; }
  const raw=String(($('acctadmincoins')&&$('acctadmincoins').value)||'').replace(/\s+/g,'');
  if(!/^-?[1-9][0-9]{0,6}$/.test(raw)){ acctSay('acctadminstat','Enter a number. A minus takes coins away.'); return; }
  const add=+raw;
  acct.busy=true;
  const btn=$('acctadmingo'); if(btn) btn.disabled=true;
  acctSay('acctadminstat', add<0?'Taking coins...':'Giving coins...');
  try{
    const token=await acctToken();
    const auth='?auth='+encodeURIComponent(token);
    const lower=name.toLowerCase();
    let r=await fetch(MP_FB_URL+'/usernames/'+encodeURIComponent(lower)+'.json'+auth);
    if(r.status===401||r.status===403){ acctSay('acctadminstat','That gift was refused.'); return; }
    if(!r.ok) throw new Error('net');
    const uid=await r.json();
    if(typeof uid!=='string'||!uid){ acctSay('acctadminstat','No account has that name.'); return; }
    const self=uid===acct.user.uid;
    r=await fetch(MP_FB_URL+'/players/'+encodeURIComponent(uid)+'/coins.json'+auth);
    if(r.status===401||r.status===403){ acctSay('acctadminstat','That gift was refused.'); return; }
    if(!r.ok) throw new Error('net');
    const cur=await r.json();
    const have=(typeof cur==='number'&&isFinite(cur))?(cur|0):0;
    const base=self?Math.max(have, (typeof SAVE!=='undefined'?SAVE.coins:0)|0):have;
    const next=Math.max(0, Math.min(9999999, base+add));
    if(next===base){ acctSay('acctadminstat', add<0?'That account already has 0 coins.':'That account is already at the coin limit.'); return; }
    r=await fetch(MP_FB_URL+'/players/'+encodeURIComponent(uid)+'/coins.json'+auth,{method:'PUT',headers:{'Content-Type':'application/json'},body:String(next)});
    if(r.status===401||r.status===403){ acctSay('acctadminstat','That gift was refused.'); return; }
    if(!r.ok) throw new Error('net');
    if(self){
      clearTimeout(acctCoinTimer);
      if(typeof SAVE!=='undefined'){
        SAVE.coins=next;
        try{ if(typeof saveGame==='function') saveGame(); }catch(e){}
      }
      acct.user.coins=next;
      acctPersist();
      try{ acctShowCoins(); }catch(e){}
      try{ acctOnlineRefresh(); }catch(e){}
    }
    let shown=name;
    try{
      const nr=await fetch(MP_FB_URL+'/players/'+encodeURIComponent(uid)+'/name.json'+auth);
      if(nr.ok){ const real=await nr.json(); if(typeof real==='string'&&real) shown=real; }
    }catch(e){}
    const delta=next-base;
    acctSay('acctadminstat', delta<0?('Took '+(-delta)+' coins from '+shown+'. They now have '+next+'.'):('Gave '+delta+' coins to '+shown+'. They now have '+next+'.'));
  }catch(e){ acctSay('acctadminstat','Could not reach the account service.'); }
  finally{ acct.busy=false; if(btn) btn.disabled=false; }
}
async function acctCreate(){
  if(acct.busy) return;
  const name=acctNormName($('acctnewname').value);
  const pass=$('acctnewpass').value, pass2=$('acctnewpass2').value;
  const why=acctCheckName(name);
  if(why){ acctSay('acctcreatestat',why); return; }
  if(pass.length<6){ acctSay('acctcreatestat','Use at least 6 characters.'); return; }
  if(pass!==pass2){ acctSay('acctcreatestat','Those passwords do not match.'); return; }
  acctHold(true); acctSay('acctcreatestat','Creating account...');
  const lower=name.toLowerCase();
  try{
    const tok=await acctAuth('up',acctEmail(lower),pass);
    acct.user=Object.assign({name:name},tok);
    try{ await acctClaim(tok.uid,lower,name); }
    catch(e){ await acctDeleteAuth(); acctForget(); acctSay('acctcreatestat','Could not save that username. Try again.'); return; }
    acctTakeCoins(null); acctApplySkins(null); acctApplyTracks(null); acctPresenceStart(); acctClose(); acctShow('home');
  }catch(e){ acctSay('acctcreatestat',acctMapErr(e&&e.message)); }
  finally{ acctHold(false); }
}
async function acctSignIn(){
  if(acct.busy) return;
  const name=acctNormName($('acctsignname').value), pass=$('acctsignpass').value;
  const why=acctCheckName(name);
  if(why){ acctSay('acctsignstat',why); return; }
  if(!pass){ acctSay('acctsignstat','Wrong username or password.'); return; }
  acctHold(true); acctSay('acctsignstat','Signing in...');
  const lower=name.toLowerCase();
  try{
    const tok=await acctAuth('in',acctEmail(lower),pass);
    acct.user=Object.assign({name:name},tok);
    let data;
    try{ data=await acctProfile(tok.uid); }catch(e){ data=undefined; }
    if(data&&data.name) acct.user.name=data.name;
    else if(data!==undefined){ try{ await acctClaim(tok.uid,lower,name); }catch(e){} }
    if(data!==undefined){ acctTakeCoins(data&&typeof data.coins==='number'?data.coins:null); acctApplySkins(data); acctApplyTracks(data); }
    else { acctPersist(); acctPaint(); }
    acctPresenceStart(); acctClose(); acctShow('home');
  }catch(e){ acctSay('acctsignstat',acctMapErr(e&&e.message)); }
  finally{ acctHold(false); }
}
let acctRestored=false;
async function acctRestore(){
  if(acctRestored) return;
  acctRestored=true;
  let raw=null;
  try{ raw=JSON.parse(localStorage.getItem('hv-acct')||'null'); }catch(e){}
  if(!raw||!raw.refreshToken||!raw.uid||!raw.name) return;
  acct.user=raw;
  acctPaint();
  try{
    await acctToken();
    const data=await acctProfile(acct.user.uid);
    if(data&&data.name) acct.user.name=data.name;
    acctTakeCoins(data&&typeof data.coins==='number'?data.coins:null);
    acctApplySkins(data);
    acctApplyTracks(data);
  }catch(e){
    const msg=String(e&&e.message||'');
    if(/INVALID_REFRESH_TOKEN|TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_GRANT/.test(msg)) acctForget();
    else {
      if(acct.user&&acct.user.coins!=null) acctTakeCoins(acct.user.coins);
      if(acct.user&&typeof acct.user.skins==='string'&&typeof skinInstall==='function') skinInstall(acct.user.skin, acct.user.skins);
      if(acct.user&&typeof acct.user.tracks==='string') acctInstallTracks(acct.user.tracks, acct.user.unlock);
    }
  }
  acctPaint();
  if(acct.user) acctPresenceStart();
}

try{
  $('macct').addEventListener('click',e=>{ e.stopPropagation(); if(acct.user) acctShow('home'); else acctShow('create'); });
  $('acctcreatebtn').addEventListener('click',acctCreate);
  $('accttosign').addEventListener('click',()=>acctShow('sign'));
  $('acctcreateback').addEventListener('click',acctClose);
  $('acctsignbtn').addEventListener('click',acctSignIn);
  $('acctsignback').addEventListener('click',()=>acctShow('create'));
  $('acctout').addEventListener('click',()=>{ acctForget(); acctClose(); });
  $('accthomeback').addEventListener('click',acctClose);
  $('acctadmingo').addEventListener('click',acctGiveCoins);
  addEventListener('pagehide',e=>{ if(!e.persisted) acctPresenceDrop(); });
  addEventListener('keydown',e=>{
    if(!$('acct').classList.contains('show')) return;
    const typing=e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA');
    if(e.code==='Escape'){ e.preventDefault(); if($('acctsign').classList.contains('on')) acctShow('create'); else acctClose(); return; }
    if(typing&&e.code==='Enter'){ e.preventDefault(); if($('acctcreate').classList.contains('on')) acctCreate(); else if($('acctsign').classList.contains('on')) acctSignIn(); else if($('accthome').classList.contains('on')) acctGiveCoins(); }
  });
  if(typeof loadSave==='function'){
    const prev=loadSave;
    loadSave=function(){ return prev.apply(this,arguments).then(v=>{
      acctSaveReady=true;
      if(acct.holdGuest!=null){
        SAVE.coins=acct.holdGuest|0; acct.holdGuest=null;
        try{ if(typeof saveGame==='function') saveGame(); }catch(e){}
        acctShowCoins();
      } else if(acct.user&&acctHavePending){
        acctHavePending=false; acctTakeCoins(acctPendingServer);
      } else if(acct.user&&acct.user.guestCoins!=null&&acct.user.coins!=null) acctTakeCoins(acct.user.coins);
      if(acct.holdSkins&&typeof skinInstall==='function'){
        const h=acct.holdSkins; acct.holdSkins=null; skinInstall(h.skin, h.skins);
      } else if(acctSkinWait){ acctSkinWait=false; acctApplySkins(acctSkinPending); }
      if(acct.holdTracks){
        const h=acct.holdTracks; acct.holdTracks=null; acctInstallTracks(h.tracks, h.unlock);
      } else if(acctTrackWait){ acctTrackWait=false; acctApplyTracks(acctTrackPending); }
      acctRestore();
      return v;
    }); };
  }
  if(typeof acceptSaving==='function'){
    const prevOk=acceptSaving;
    acceptSaving=function(){ return prevOk.apply(this,arguments).then(v=>{ acctPersist(); return v; }); };
  }
  if(typeof recordFinish==='function'){
    const prevFin=recordFinish;
    recordFinish=function(){
      const before=acctTracksPack();
      const res=prevFin.apply(this,arguments);
      const after=acctTracksPack();
      if(before.tracks!==after.tracks||before.unlock!==after.unlock) acctNoteTracks();
      return res;
    };
  }
  if(typeof progressChanged==='function'){
    const prevProg=progressChanged;
    progressChanged=function(){
      const res=prevProg.apply(this,arguments);
      acctNoteTracks();
      return res;
    };
  }
  acctPaint();
  acctRestore();
}catch(e){}
