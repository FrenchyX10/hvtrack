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
function acctPaint(){
  const b=$('macct'); if(!b) return;
  if(acct.user&&acct.user.name){ b.textContent=acct.user.name; b.setAttribute('aria-label','Account '+acct.user.name); }
  else { b.textContent='CREATE ACCOUNT'; b.setAttribute('aria-label','Create account'); }
}
function acctShow(view){
  $('acct').classList.add('show');
  $('accttit').textContent=view==='sign'?'SIGN IN':view==='home'?'ACCOUNT':'CREATE ACCOUNT';
  $('acctcreate').classList.toggle('on',view==='create');
  $('acctsign').classList.toggle('on',view==='sign');
  $('accthome').classList.toggle('on',view==='home');
  if(view==='home'&&acct.user) $('acctwho').textContent='Signed in as '+acct.user.name;
  if(view==='create') acctSay('acctcreatestat','');
  if(view==='sign') acctSay('acctsignstat','');
}
function acctClose(){
  const el=$('acct'); if(el) el.classList.remove('show');
  for(const id of ['acctnewpass','acctnewpass2','acctsignpass']){ const n=$(id); if(n) n.value=''; }
}
function acctPersist(){
  try{
    if(typeof canSave==='function'&&canSave()&&acct.user) localStorage.setItem('hv-acct',JSON.stringify(acct.user));
    else localStorage.removeItem('hv-acct');
  }catch(e){}
}
function acctForget(){
  acct.user=null; acct.busy=false;
  try{ localStorage.removeItem('hv-acct'); }catch(e){}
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
  if(!r.ok) return '';
  const data=await r.json().catch(()=>null);
  return data&&data.name||'';
}
async function acctClaim(uid,lower,name){
  const token=await acctToken();
  const auth='?auth='+encodeURIComponent(token);
  let r=await fetch(MP_FB_URL+'/usernames/'+lower+'.json'+auth,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(uid)});
  if(!r.ok&&r.status!==401&&r.status!==403) throw new Error('claim');
  r=await fetch(MP_FB_URL+'/players/'+encodeURIComponent(uid)+'.json'+auth,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:name})});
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
    acctPersist(); acctPaint(); acctClose(); acctShow('home');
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
    let saved='';
    try{ saved=await acctProfile(tok.uid); }catch(e){}
    if(saved) acct.user.name=saved;
    else { try{ await acctClaim(tok.uid,lower,name); }catch(e){} }
    acctPersist(); acctPaint(); acctClose(); acctShow('home');
  }catch(e){ acctSay('acctsignstat',acctMapErr(e&&e.message)); }
  finally{ acctHold(false); }
}
async function acctRestore(){
  if(typeof canSave!=='function'||!canSave()) return;
  let raw=null;
  try{ raw=JSON.parse(localStorage.getItem('hv-acct')||'null'); }catch(e){}
  if(!raw||!raw.refreshToken||!raw.uid||!raw.name) return;
  acct.user=raw;
  try{
    await acctToken();
    const saved=await acctProfile(acct.user.uid);
    if(saved) acct.user.name=saved;
    acctPersist();
  }catch(e){ acctForget(); }
  acctPaint();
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
  addEventListener('keydown',e=>{
    if(!$('acct').classList.contains('show')) return;
    const typing=e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA');
    if(e.code==='Escape'){ e.preventDefault(); if($('acctsign').classList.contains('on')) acctShow('create'); else acctClose(); return; }
    if(typing&&e.code==='Enter'){ e.preventDefault(); if($('acctcreate').classList.contains('on')) acctCreate(); else if($('acctsign').classList.contains('on')) acctSignIn(); }
  });
  if(typeof loadSave==='function'){
    const prev=loadSave;
    loadSave=function(){ return prev.apply(this,arguments).then(v=>{ acctRestore(); return v; }); };
  }
  if(typeof acceptSaving==='function'){
    const prevOk=acceptSaving;
    acceptSaving=function(){ return prevOk.apply(this,arguments).then(v=>{ acctPersist(); return v; }); };
  }
  if(typeof deleteSave==='function'){
    const prevDel=deleteSave;
    deleteSave=function(){ acctForget(); return prevDel.apply(this,arguments); };
  }
  acctPaint();
}catch(e){}
