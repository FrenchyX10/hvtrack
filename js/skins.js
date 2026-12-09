'use strict';
// Car shop. Skins are paint and trim on the same buggy, so the driving does not change.
// A signed-in player's owned cars and the equipped one are stored on the account. Guest cars stay on this device.
// Limited cars can be bought through December 20, 2026. After that they stay owned, but the shop will not sell them.
const SKIN_END=new Date(2026,11,21).getTime();
const SKIN_LIST=[
  {id:'stock',name:'CLASSIC',price:0,blurb:'The red buggy.',hex:'#d11714',stripe:'#1c1c20',body:[.82,.09,.08],trim:[.90,.16,.12],dark:[.14,.14,.16],wing:[.95,.95,.95],light:[1,.95,.7],tail:[1,.12,.1]},
  {id:'midnight',name:'MIDNIGHT',price:80,blurb:'Black paint with a purple glow.',hex:'#16161c',stripe:'#b44cff',body:[.08,.08,.1],trim:[.16,.1,.22],dark:[.05,.05,.07],wing:[.72,.72,.78],light:[.72,.35,1],tail:[.55,.2,1],glow:[.62,.28,1]},
  {id:'volt',name:'VOLT',price:120,blurb:'Yellow body and cyan lamps.',hex:'#f2d21a',stripe:'#14e0d0',body:[.95,.82,.08],trim:[.2,.85,.8],dark:[.1,.12,.12],wing:[.1,.12,.14],light:[.4,1,.95],tail:[.1,.9,.85],glow:[.3,1,.9]},
  {id:'tidal',name:'TIDAL',price:160,blurb:'Deep blue with a white stripe.',hex:'#1a4fd0',stripe:'#f4f7ff',body:[.1,.28,.78],trim:[.2,.45,.95],dark:[.08,.1,.16],wing:[.92,.95,1],light:[.75,.9,1],tail:[.35,.6,1],glow:[.55,.75,1]},
  {id:'ember',name:'EMBER',price:220,blurb:'Orange panels and a dark wing.',hex:'#e25a12',stripe:'#2a120c',body:[.86,.28,.06],trim:[.55,.12,.04],dark:[.12,.07,.05],wing:[.16,.1,.08],light:[1,.72,.3],tail:[1,.25,.05],glow:[1,.45,.1]},
  {id:'royal',name:'ROYAL',price:300,blurb:'Purple body and gold trim.',hex:'#6a28b8',stripe:'#ffd056',body:[.4,.12,.7],trim:[.95,.78,.28],dark:[.1,.08,.14],wing:[.95,.8,.3],light:[1,.9,.55],tail:[.7,.3,1],glow:[1,.82,.35]},
  {id:'phantom',name:'PHANTOM',price:380,blurb:'Charcoal with a blue stripe.',hex:'#2a3140',stripe:'#3ec0ff',body:[.16,.18,.24],trim:[.22,.55,.85],dark:[.08,.09,.11],wing:[.7,.78,.88],light:[.45,.8,1],tail:[.2,.45,.8],glow:[.35,.7,1]},
  {id:'solar',name:'SOLAR',price:480,blurb:'Gold body and amber lamps.',hex:'#e6b21a',stripe:'#fff4c4',body:[.9,.7,.12],trim:[1,.9,.55],dark:[.2,.14,.05],wing:[.98,.96,.9],light:[1,.9,.5],tail:[1,.55,.1],glow:[1,.8,.3],helm:[.35,.22,.08]},
  {id:'santa',name:'SANTA',price:100,limited:1,blurb:'Red suit, white fur, and a hat.',hex:'#c41212',stripe:'#f7f7f7',body:[.78,.06,.06],trim:[.95,.95,.95],dark:[.2,.08,.08],wing:[.96,.96,.96],light:[1,.92,.8],tail:[1,.12,.1],helm:[.75,.08,.08],dress:'santa'},
  {id:'rudolph',name:'RUDOLPH',price:140,limited:1,blurb:'Brown coat, antlers, and a red nose.',hex:'#8a5a32',stripe:'#e8d2b0',body:[.48,.28,.14],trim:[.62,.4,.22],dark:[.16,.1,.06],wing:[.55,.36,.2],light:[1,.85,.6],tail:[1,.15,.08],helm:[.4,.24,.12],dress:'rudolph'},
  {id:'frost',name:'FROST',price:180,limited:1,blurb:'Snow white with ice lamps.',hex:'#f4f7fb',stripe:'#8fd4ff',body:[.92,.95,.98],trim:[.75,.9,1],dark:[.55,.7,.82],wing:[.8,.92,1],light:[.7,.95,1],tail:[.45,.75,1],glow:[.65,.9,1],helm:[.85,.94,1],dress:'frost'},
  {id:'pine',name:'PINE',price:220,limited:1,blurb:'Green paint, baubles, and a star.',hex:'#1e8a3a',stripe:'#ffd24a',body:[.08,.42,.16],trim:[.12,.55,.22],dark:[.05,.14,.08],wing:[.1,.28,.12],light:[1,.86,.3],tail:[.9,.15,.18],glow:[1,.8,.2],dress:'pine'},
  {id:'cocoa',name:'COCOA',price:200,limited:1,blurb:'Gingerbread with white icing.',hex:'#a56a3a',stripe:'#fff8ee',body:[.55,.32,.16],trim:[.96,.94,.9],dark:[.28,.14,.08],wing:[.95,.93,.88],light:[1,.7,.55],tail:[.85,.3,.2],helm:[.45,.26,.14],dress:'cocoa'},
  {id:'noel',name:'NOEL',price:280,limited:1,blurb:'Night blue with red, gold, and green.',hex:'#14224a',stripe:'#ffd056',body:[.08,.12,.28],trim:[.95,.78,.28],dark:[.04,.06,.12],wing:[.12,.28,.16],light:[1,.25,.28],tail:[.25,.75,.32],glow:[1,.82,.3],dress:'noel'}
];
const SKIN_GL={};
function skinById(id){ for(let i=0;i<SKIN_LIST.length;i++) if(SKIN_LIST[i].id===id) return SKIN_LIST[i]; return null; }
function skinKnown(id){ return !!skinById(String(id||'')); }
function skinSaleOpen(s, now){ if(!s||!s.limited) return true; return (now==null?Date.now():now)<SKIN_END; }
function skinOwnedMap(){
  const m={stock:1};
  const src=SAVE&&SAVE.skins;
  if(src&&typeof src==='object') for(const id of Object.keys(src)) if(src[id]&&skinById(id)) m[id]=1;
  return m;
}
function skinEquipped(){
  const id=String((SAVE&&SAVE.skin)||'stock');
  return skinOwnedMap()[id]?id:'stock';
}
function skinPack(){
  const m=skinOwnedMap();
  return {skin:skinEquipped(), skins:Object.keys(m).join(',')};
}
function skinInstall(skin, skins){
  const m={stock:1};
  String(skins||'').split(',').forEach(id=>{ id=String(id||'').trim(); if(skinById(id)) m[id]=1; });
  SAVE.skins=m;
  const eq=String(skin||'stock');
  SAVE.skin=m[eq]?eq:'stock';
  try{ if(typeof saveGame==='function') saveGame(); }catch(e){}
  try{ if($('shop')&&$('shop').classList.contains('show')) shopPaint(); }catch(e){}
}
function skinMesh(id){ return SKIN_GL[id]||null; }
function skinBuggy(o){
  const m=new Mesh();
  const body=o.body, dark=o.dark||[.14,.14,.16], trim=o.trim||body, wing=o.wing||[.95,.95,.95];
  const helm=o.helm||[.95,.95,.95], light=o.light||[1,.95,.7], tail=o.tail||[1,.12,.1], face=[.9,.7,.5];
  m.box(0,.75,0,1.9,.5,3.8,body);
  m.box(0,1.0,1.25,1.6,.35,1.3,trim);
  m.box(0,.55,0,1.5,.3,3.4,dark);
  m.box(0,1.25,-.45,1.2,.2,1.3,dark);
  m.box(0,1.75,-.5,.5,.5,.5,face);
  m.box(0,1.95,-.5,.62,.28,.62,helm);
  for(const sx of [-.75,.75]) for(const sz of [.3,-1.0]) m.box(sx,1.55,sz,.12,1.2,.12,dark);
  m.box(0,2.15,-.35,1.7,.12,1.5,dark);
  m.box(0,1.8,-1.85,2.0,.1,.6,wing);
  for(const sx of [-.6,.6]) m.box(sx,1.35,-1.8,.1,.9,.1,dark);
  m.box(0,.55,2.05,2.1,.25,.35,dark);
  if(o.stripe) m.box(0,1.02,.15,.26,.08,3.15,o.stripe);
  m.em=true;
  for(const sx of [-.6,.6]){ m.box(sx,.95,1.93,.4,.22,.1,light); m.box(sx,.85,-1.93,.4,.18,.1,tail); }
  if(o.glow) m.box(0,2.24,-.35,1.35,.06,1.15,o.glow);
  m.em=false;
  if(o.dress==='santa'){
    m.box(0,2.28,-.35,1.55,.1,1.4,[.96,.96,.96]);
    m.cone(0,2.2,-.5,.26,.55,8,[.78,.06,.06]);
    m.box(0,2.78,-.5,.16,.16,.16,[.96,.96,.96]);
    m.em=true; m.box(0,.72,2.24,.3,.22,.12,[1,.12,.1]); m.em=false;
  } else if(o.dress==='rudolph'){
    m.box(-.28,2.4,.15,.08,.5,.08,[.32,.2,.1]);
    m.box(.28,2.4,.15,.08,.5,.08,[.32,.2,.1]);
    m.box(-.46,2.66,.15,.32,.08,.08,[.32,.2,.1]);
    m.box(.46,2.66,.15,.32,.08,.08,[.32,.2,.1]);
    m.em=true; m.box(0,.78,2.26,.36,.26,.14,[1,.05,.04]); m.em=false;
  } else if(o.dress==='frost'){
    m.box(0,2.28,-.3,1.2,.12,.9,[.9,.97,1]);
    m.em=true; m.box(0,1.04,.2,.18,.06,2.5,[.7,.95,1]); m.em=false;
  } else if(o.dress==='pine'){
    m.em=true;
    m.box(-.42,2.28,.15,.16,.16,.16,[1,.82,.2]);
    m.box(.38,2.24,-.15,.14,.14,.14,[.95,.16,.2]);
    m.cone(0,2.22,-.5,.18,.42,6,[1,.88,.25]);
    m.em=false;
  } else if(o.dress==='cocoa'){
    m.box(0,1.06,.25,.55,.08,2.5,[.97,.95,.92]);
    m.box(0,.82,0,1.75,.08,.18,[.97,.95,.92]);
    m.em=true;
    m.box(-.72,.98,1.93,.2,.18,.1,[1,.25,.3]);
    m.box(.72,.98,1.93,.2,.18,.1,[.25,.8,.35]);
    m.em=false;
  } else if(o.dress==='noel'){
    m.em=true;
    m.box(-.5,2.26,.05,.16,.16,.16,[1,.22,.26]);
    m.box(.05,2.32,-.1,.14,.14,.14,[1,.84,.28]);
    m.box(.5,2.26,-.28,.16,.16,.16,[.25,.78,.32]);
    m.em=false;
  }
  return m;
}
function skinHex(h){
  const n=parseInt(String(h||'').replace('#',''),16);
  if(!Number.isFinite(n)) return null;
  return [((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255];
}
try{
  if(typeof gl!=='undefined') for(const s of SKIN_LIST) SKIN_GL[s.id]=skinBuggy(Object.assign({}, s, {stripe:skinHex(s.stripe)})).upload(gl);
}catch(e){}

let shopView='buy';
function shopSay(t){ const el=$('shopstat'); if(el) el.textContent=t||''; }
function shopOpen(){
  const el=$('shop'); if(!el) return;
  el.classList.add('show'); shopView='buy'; shopSay(''); shopPaint();
}
function shopClose(){ const el=$('shop'); if(el) el.classList.remove('show'); }
function shopShow(view){ shopView=view==='skins'?'skins':'buy'; shopSay(''); shopPaint(); }
function skinBuy(id){
  const s=skinById(id);
  if(!s||!(s.price>0)||skinOwnedMap()[id]) return;
  if(!skinSaleOpen(s)){ shopSay('That car is gone.'); shopPaint(); return; }
  if((SAVE.coins|0)<s.price){ shopSay('Not enough coins.'); return; }
  if(typeof bankCoins==='function') bankCoins(-s.price);
  else { SAVE.coins=(SAVE.coins|0)-s.price; try{ saveGame(); }catch(e){} }
  const m=skinOwnedMap(); m[id]=1; SAVE.skins=m;
  try{ if(typeof saveGame==='function') saveGame(); }catch(e){}
  try{ if(typeof acctNoteSkins==='function') acctNoteSkins(); }catch(e){}
  shopSay(s.name+' is yours.');
  shopPaint();
}
function skinEquip(id){
  if(!skinOwnedMap()[id]) return;
  SAVE.skin=id;
  try{ if(typeof saveGame==='function') saveGame(); }catch(e){}
  try{ if(typeof acctNoteSkins==='function') acctNoteSkins(); }catch(e){}
  const s=skinById(id);
  shopSay((s?s.name:'That car')+' equipped.');
  shopPaint();
}
function shopCard(s, owned, eq){
  const open=skinSaleOpen(s);
  const btn=shopView==='skins'
    ?(eq?'EQUIPPED':'EQUIP')
    :(owned?'OWNED':(!open?'GONE':('BUY '+s.price)));
  const act=shopView==='skins'?(eq?'':'equip'):(owned||!open?'':'buy');
  const d=document.createElement('div'); d.className='skcard';
  d.innerHTML='<i class="sksw" style="background:'+s.hex+'"><b style="background:'+s.stripe+'"></b></i><span class="skmeta"><b></b><span></span></span>';
  d.querySelector('.skmeta b').textContent=s.name;
  d.querySelector('.skmeta span').textContent=s.blurb;
  const button=document.createElement('button');
  button.type='button'; button.className='skact'+(act?'':' off'); button.textContent=btn;
  if(act){ button.dataset.act=act; button.dataset.id=s.id; }
  else button.disabled=true;
  d.appendChild(button);
  return d;
}
function shopPaint(){
  const list=$('shoplist'); if(!list) return;
  const owned=skinOwnedMap(), eq=skinEquipped();
  $('shoptit').textContent=shopView==='skins'?'CAR SKINS':'SHOP';
  const coins=$('shopcoins');
  if(coins) coins.innerHTML='<i class="shopcoin" aria-hidden="true"></i>'+(SAVE.coins|0);
  $('shopbuytab').classList.toggle('on', shopView==='buy');
  $('shopskintab').classList.toggle('on', shopView==='skins');
  list.innerHTML='';
  const show=shopView==='skins'?SKIN_LIST.filter(s=>owned[s.id]):SKIN_LIST.filter(s=>!s.limited);
  for(const s of show) list.appendChild(shopCard(s, !!owned[s.id], s.id===eq));
  if(shopView==='buy'){
    const h=document.createElement('div'); h.className='skhead'; h.textContent='LIMITED EDITION';
    const g=document.createElement('p'); g.className='skgone'; g.textContent='GONE DECEMBER 20TH';
    list.appendChild(h); list.appendChild(g);
    for(const s of SKIN_LIST) if(s.limited) list.appendChild(shopCard(s, !!owned[s.id], s.id===eq));
  }
}

try{
  const shopBtn=$('mshop');
  if(shopBtn) shopBtn.addEventListener('click', e=>{ e.stopPropagation(); shopOpen(); });
  $('shopback').addEventListener('click', shopClose);
  $('shopbuytab').addEventListener('click', ()=>shopShow('buy'));
  $('shopskintab').addEventListener('click', ()=>shopShow('skins'));
  $('shoplist').addEventListener('click', e=>{
    const b=e.target.closest('button'); if(!b||!b.dataset.act) return;
    if(b.dataset.act==='buy') skinBuy(b.dataset.id);
    else if(b.dataset.act==='equip') skinEquip(b.dataset.id);
  });
  addEventListener('keydown', e=>{
    if(!$('shop').classList.contains('show')) return;
    if(e.code==='Escape'){ e.preventDefault(); e.stopPropagation(); shopClose(); }
  }, true);
}catch(e){}
