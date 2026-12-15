'use strict';
// Car shop. Each skin is its own shape. The driving does not change. Classic stays the red buggy.
// A signed-in player's owned cars and the equipped one are stored on the account. Guest cars stay on this device.
// Limited cars can be bought through Friday, December 18, 2026. After local midnight starting December 19 they stay owned, but the shop will not sell them.
// Christmas cars stay in the list so an owned one can still be equipped. past:1 keeps them out of the limited shop.
const SKIN_END=new Date(2026,11,19).getTime();
const SKIN_RARITY={common:{name:'COMMON',w:46},uncommon:{name:'UNCOMMON',w:32},rare:{name:'RARE',w:24},epic:{name:'EPIC',w:12},legendary:{name:'LEGENDARY',w:5},mythic:{name:'MYTHIC',w:2}};
const SKIN_LIST=[
  {id:'stock',name:'CLASSIC',price:0,rarity:'common',blurb:'The red buggy.',hex:'#d11714',stripe:'#1c1c20',body:[.82,.09,.08],trim:[.90,.16,.12],dark:[.14,.14,.16],wing:[.95,.95,.95],light:[1,.95,.7],tail:[1,.12,.1]},
  {id:'midnight',name:'MIDNIGHT',price:80,rarity:'common',blurb:'A low black wedge with a purple glow.',hex:'#16161c',stripe:'#b44cff',body:[.08,.08,.1],trim:[.16,.1,.22],dark:[.05,.05,.07],wing:[.72,.72,.78],light:[.72,.35,1],tail:[.55,.2,1],glow:[.62,.28,1]},
  {id:'volt',name:'VOLT',price:120,rarity:'common',blurb:'A yellow van with a lightning bolt.',hex:'#f2d21a',stripe:'#14e0d0',body:[.95,.82,.08],trim:[.2,.85,.8],dark:[.1,.12,.12],wing:[.1,.12,.14],light:[.4,1,.95],tail:[.1,.9,.85],glow:[.3,1,.9]},
  {id:'tidal',name:'TIDAL',price:160,rarity:'rare',blurb:'A blue boat with a white cabin.',hex:'#1a4fd0',stripe:'#f4f7ff',body:[.1,.28,.78],trim:[.2,.45,.95],dark:[.08,.1,.16],wing:[.92,.95,1],light:[.75,.9,1],tail:[.35,.6,1],glow:[.55,.75,1]},
  {id:'ember',name:'EMBER',price:220,rarity:'rare',blurb:'An orange car with flames at the back.',hex:'#e25a12',stripe:'#2a120c',body:[.86,.28,.06],trim:[.55,.12,.04],dark:[.12,.07,.05],wing:[.16,.1,.08],light:[1,.72,.3],tail:[1,.25,.05],glow:[1,.45,.1]},
  {id:'royal',name:'ROYAL',price:300,rarity:'epic',blurb:'A purple limo with a gold crown.',hex:'#6a28b8',stripe:'#ffd056',body:[.4,.12,.7],trim:[.95,.78,.28],dark:[.1,.08,.14],wing:[.95,.8,.3],light:[1,.9,.55],tail:[.7,.3,1],glow:[1,.82,.35]},
  {id:'phantom',name:'PHANTOM',price:380,rarity:'epic',blurb:'A low ghost with a pale shroud.',hex:'#2a3140',stripe:'#3ec0ff',body:[.16,.18,.24],trim:[.22,.55,.85],dark:[.08,.09,.11],wing:[.7,.78,.88],light:[.45,.8,1],tail:[.2,.45,.8],glow:[.35,.7,1]},
  {id:'solar',name:'SOLAR',price:480,rarity:'legendary',blurb:'A gold sun riding on a sled.',hex:'#e6b21a',stripe:'#fff4c4',body:[.9,.7,.12],trim:[1,.9,.55],dark:[.2,.14,.05],wing:[.98,.96,.9],light:[1,.9,.5],tail:[1,.55,.1],glow:[1,.8,.3],helm:[.35,.22,.08]},
  {id:'santa',name:'SANTA',price:600,limited:1,past:1,rarity:'rare',blurb:'A red car with a Santa hat.',hex:'#c41212',stripe:'#f7f7f7',body:[.78,.06,.06],trim:[.95,.95,.95],dark:[.2,.08,.08],wing:[.96,.96,.96],light:[1,.92,.8],tail:[1,.12,.1],helm:[.75,.08,.08]},
  {id:'rudolph',name:'RUDOLPH',price:750,limited:1,past:1,rarity:'rare',blurb:'A brown car with antlers and a red nose.',hex:'#8a5a32',stripe:'#e8d2b0',body:[.48,.28,.14],trim:[.62,.4,.22],dark:[.16,.1,.06],wing:[.55,.36,.2],light:[1,.85,.6],tail:[1,.15,.08],helm:[.4,.24,.12]},
  {id:'frost',name:'FROST',price:900,limited:1,past:1,rarity:'epic',blurb:'An ice car covered in spikes.',hex:'#f4f7fb',stripe:'#8fd4ff',body:[.92,.95,.98],trim:[.75,.9,1],dark:[.55,.7,.82],wing:[.8,.92,1],light:[.7,.95,1],tail:[.45,.75,1],glow:[.65,.9,1],helm:[.85,.94,1]},
  {id:'pine',name:'PINE',price:1100,limited:1,past:1,rarity:'legendary',blurb:'A car carrying a Christmas tree.',hex:'#1e8a3a',stripe:'#ffd24a',body:[.08,.42,.16],trim:[.12,.55,.22],dark:[.05,.14,.08],wing:[.1,.28,.12],light:[1,.86,.3],tail:[.9,.15,.18],glow:[1,.8,.2]},
  {id:'cocoa',name:'COCOA',price:1000,limited:1,past:1,rarity:'epic',blurb:'A brown car with a mug on the roof.',hex:'#a56a3a',stripe:'#fff8ee',body:[.55,.32,.16],trim:[.96,.94,.9],dark:[.28,.14,.08],wing:[.95,.93,.88],light:[1,.7,.55],tail:[.85,.3,.2],helm:[.45,.26,.14]},
  {id:'noel',name:'NOEL',price:1400,limited:1,past:1,rarity:'legendary',blurb:'A red car piled with presents.',hex:'#14224a',stripe:'#ffd056',body:[.08,.12,.28],trim:[.95,.78,.28],dark:[.04,.06,.12],wing:[.12,.28,.16],light:[1,.25,.28],tail:[.25,.75,.32],glow:[1,.82,.3]},
  {id:'goodbye',name:'GOODBYE',price:900,limited:1,rarity:'legendary',blurb:'A firework finale for 2026.',hex:'#14082a',stripe:'#ffd056',body:[.08,.05,.16],trim:[1,.78,.28],dark:[.03,.02,.06],wing:[1,.35,.62],light:[1,.95,.7],tail:[1,.28,.62],glow:[1,.78,.3]},
  {id:'hello',name:'HELLO',price:1200,limited:1,rarity:'legendary',blurb:'A sunrise welcoming 2027.',hex:'#f4fbff',stripe:'#ff7a3c',body:[.72,.88,1],trim:[1,.93,.82],dark:[.08,.18,.36],wing:[1,.55,.28],light:[1,.85,.45],tail:[1,.45,.3],glow:[1,.7,.35]},
  {id:'toast',name:'TOAST',price:1400,limited:1,rarity:'legendary',blurb:'A black-tie car raising a glass.',hex:'#0c0c10',stripe:'#ffd056',body:[.06,.06,.08],trim:[.96,.96,.98],dark:[.02,.02,.03],wing:[1,.78,.22],light:[1,.9,.45],tail:[.72,.08,.16],glow:[1,.82,.35]},
  {id:'comet',name:'COMET',price:0,crate:1,rarity:'rare',blurb:'A silver rocket with a blue trail.',hex:'#d5dbe6',stripe:'#3ecbff',body:[.78,.82,.88],trim:[.2,.75,1],dark:[.12,.14,.18],wing:[.45,.9,1],light:[.7,.95,1],tail:[.2,.7,1]},
  {id:'viper',name:'VIPER',price:0,crate:1,rarity:'rare',blurb:'A low green car with a snake head.',hex:'#1f8a3a',stripe:'#d6e25a',body:[.12,.5,.2],trim:[.85,.9,.25],dark:[.04,.14,.06],wing:[.2,.6,.25],light:[1,.9,.3],tail:[.8,.15,.12]},
  {id:'shark',name:'SHARK',price:0,crate:1,rarity:'common',blurb:'A grey car with a fin and teeth.',hex:'#7d8b96',stripe:'#f4f7f8',body:[.42,.5,.56],trim:[.95,.95,.95],dark:[.14,.16,.2],wing:[.5,.58,.64],light:[.35,.85,1],tail:[.75,.15,.15]},
  {id:'hornet',name:'HORNET',price:0,crate:1,rarity:'common',blurb:'A yellow car with wings and a stinger.',hex:'#f0c40e',stripe:'#161616',body:[.95,.78,.08],trim:[.08,.08,.08],dark:[.1,.1,.08],wing:[.8,.88,.45],light:[1,.95,.5],tail:[.9,.7,.1]},
  {id:'pixel',name:'PIXEL',price:0,crate:1,rarity:'common',blurb:'A blocky car with a bright screen.',hex:'#14d0e0',stripe:'#062026',body:[.1,.8,.9],trim:[.04,.18,.24],dark:[.03,.1,.14],wing:[.75,.95,1],light:[.4,1,1],tail:[.1,.7,.85]},
  {id:'drift',name:'DRIFT',price:0,crate:1,rarity:'rare',blurb:'A pink car with a tall white wing.',hex:'#f23d86',stripe:'#f7f7f8',body:[.92,.2,.5],trim:[.95,.95,.98],dark:[.14,.05,.1],wing:[.96,.96,.98],light:[1,.5,.75],tail:[.9,.15,.45]},
  {id:'meteor',name:'METEOR',price:0,crate:1,rarity:'legendary',blurb:'A rock car with a hot core.',hex:'#6a3024',stripe:'#ffb15a',body:[.38,.16,.1],trim:[.15,.07,.05],dark:[.1,.05,.04],wing:[1,.45,.12],light:[1,.75,.3],tail:[1,.35,.08]},
  {id:'owl',name:'OWL',price:0,crate:1,rarity:'epic',blurb:'A round night car with big eyes.',hex:'#3a2a62',stripe:'#f0e6c8',body:[.28,.18,.42],trim:[.55,.42,.7],dark:[.1,.08,.16],wing:[.92,.86,.74],light:[1,.9,.4],tail:[.85,.55,.15]},
  {id:'baron',name:'BARON',price:0,crate:1,rarity:'epic',blurb:'A black wedge with a gold crest.',hex:'#14141c',stripe:'#e6b84a',body:[.08,.08,.1],trim:[.9,.72,.28],dark:[.04,.04,.06],wing:[.85,.2,.16],light:[1,.86,.4],tail:[.7,.08,.1]},
  {id:'bubble',name:'BUBBLE',price:0,crate:1,rarity:'rare',blurb:'A pink car covered in bubbles.',hex:'#f28cba',stripe:'#fff4f8',body:[.95,.55,.75],trim:[.98,.9,.96],dark:[.55,.25,.4],wing:[.6,.9,1],light:[1,.95,1],tail:[.7,.9,.75]},
  {id:'pebble',name:'PEBBLE',price:0,crate:1,rarity:'uncommon',blurb:'A cairn of stones with a glowing crystal.',hex:'#8a8478',stripe:'#6fbf7a',body:[.48,.46,.42],trim:[.62,.6,.55],dark:[.22,.2,.18],wing:[.35,.55,.32],light:[.85,.9,.7],tail:[.4,.7,.45]},
  {id:'ferry',name:'FERRY',price:0,crate:1,rarity:'uncommon',blurb:'A ferry with a cabin, stack, and life ring.',hex:'#d7e2ea',stripe:'#e07020',body:[.78,.84,.9],trim:[.95,.96,.98],dark:[.2,.28,.36],wing:[.9,.45,.12],light:[.7,.9,1],tail:[.9,.4,.12]},
  {id:'lantern',name:'LANTERN',price:0,crate:1,rarity:'uncommon',blurb:'A sled carrying a blazing lantern.',hex:'#e39a22',stripe:'#2a2118',body:[.82,.52,.12],trim:[.35,.24,.14],dark:[.16,.1,.06],wing:[1,.82,.35],light:[1,.75,.25],tail:[.9,.4,.08],glow:[1,.7,.2]},
  {id:'orchid',name:'ORCHID',price:0,crate:1,rarity:'rare',blurb:'A full bloom riding on a dark stem.',hex:'#c44ec8',stripe:'#f3c6ef',body:[.72,.28,.74],trim:[.92,.7,.9],dark:[.28,.08,.3],wing:[.95,.85,.96],light:[1,.6,.95],tail:[.8,.2,.7]},
  {id:'glacier',name:'GLACIER',price:0,crate:1,rarity:'rare',blurb:'A cliff of ice split by a blue crevasse.',hex:'#c5e7f4',stripe:'#6eb6d6',body:[.78,.9,.96],trim:[.55,.78,.88],dark:[.25,.4,.5],wing:[.85,.95,1],light:[.7,.95,1],tail:[.4,.7,.9]},
  {id:'relay',name:'RELAY',price:0,crate:1,rarity:'rare',blurb:'A radio van with a dish, mast, and screen.',hex:'#3d6ea8',stripe:'#f2f4f6',body:[.22,.4,.62],trim:[.9,.92,.94],dark:[.08,.12,.18],wing:[.75,.8,.85],light:[.45,.85,1],tail:[.2,.55,.9]},
  {id:'eclipse',name:'ECLIPSE',price:0,crate:1,rarity:'legendary',blurb:'A black moon biting a gold sun.',hex:'#140e22',stripe:'#ffd056',body:[.08,.06,.12],trim:[.95,.78,.28],dark:[.04,.03,.08],wing:[1,.85,.4],light:[1,.9,.55],tail:[.7,.4,1],glow:[1,.8,.3]},
  {id:'phoenix',name:'PHOENIX',price:0,crate:1,rarity:'legendary',blurb:'A firebird with a long flame tail.',hex:'#ff5a12',stripe:'#ffd24a',body:[.95,.28,.06],trim:[1,.72,.12],dark:[.28,.08,.04],wing:[1,.45,.08],light:[1,.85,.3],tail:[1,.25,.05],glow:[1,.5,.1]},
  {id:'nebula',name:'NEBULA',price:0,crate:1,rarity:'mythic',blurb:'A cloud of colored gas, dust, and stars.',hex:'#7a3cff',stripe:'#ff5ad8',body:[.42,.18,.95],trim:[1,.3,.75],dark:[.1,.04,.22],wing:[.35,.9,1],light:[.7,.4,1],tail:[1,.35,.8],glow:[.45,.85,1]},
  {id:'nova',name:'NOVA',price:0,crate:1,rarity:'mythic',blurb:'A black hole with a bright disk and jets.',hex:'#09070f',stripe:'#ff9a3c',body:[.03,.02,.05],trim:[1,.55,.12],dark:[.01,.01,.02],wing:[1,.85,.55],light:[.7,.9,1],tail:[.85,.12,.08],glow:[1,.75,.4]}
];
const SKIN_CRATE_COST=250;
const SKIN_CRATE=['comet','viper','shark','hornet','pixel','drift','meteor','owl','baron','bubble'];
const SKIN_LEGEND_COST=750;
const SKIN_LEGEND=['pebble','ferry','lantern','orchid','glacier','relay','eclipse','phoenix','nebula','nova'];
const SKIN_GL={};
function skinById(id){ for(let i=0;i<SKIN_LIST.length;i++) if(SKIN_LIST[i].id===id) return SKIN_LIST[i]; return null; }
function skinRarityName(s){ const r=s&&SKIN_RARITY[s.rarity]; return r?r.name:'COMMON'; }
function skinRarityTag(el, s){
  if(!el) return;
  if(!s){ el.textContent=''; el.className='skrarity'; return; }
  if(s.limited){ el.textContent='LIMITED'; el.className='skrarity limited'; return; }
  el.textContent=skinRarityName(s);
  el.className='skrarity '+(s.rarity||'common');
}
function skinWonLine(s){ return (s?(s.limited?'LIMITED':skinRarityName(s))+' '+s.name:'That car')+' is yours.'; }
function skinKnown(id){ return !!skinById(String(id||'')); }
function skinSaleOpen(s, now){
  if(!s||!s.limited) return true;
  if(s.past) return false;
  return (now==null?Date.now():now)<SKIN_END;
}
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
function skinClassic(m,o){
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
  m.em=false;
}
function skinAxles(m){
  m.box(0,.62,1.35,2.15,.12,.14,[.16,.16,.18]);
  m.box(0,.62,-1.3,2.15,.12,.14,[.16,.16,.18]);
}
function skinCylY(m,cx,cy,cz,r,h,seg,col){
  const y0=cy-h/2, y1=cy+h/2, o=[cx,cy,cz], ring=[];
  for(let i=0;i<seg;i++){ const a=i/seg*Math.PI*2; ring.push([cx+Math.cos(a)*r, cz+Math.sin(a)*r]); }
  for(let i=0;i<seg;i++){
    const p=ring[i], q=ring[(i+1)%seg], sh=i&1?col:[col[0]*.78,col[1]*.78,col[2]*.78];
    m.quad([p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]], sh, o);
    m.tri([cx,y1,cz],[p[0],y1,p[1]],[q[0],y1,q[1]],col,o);
    m.tri([cx,y0,cz],[q[0],y0,q[1]],[p[0],y0,p[1]],[col[0]*.72,col[1]*.72,col[2]*.72],o);
  }
}
function skinMidnight(m){
  skinAxles(m);
  const k=[.08,.08,.11], glass=[.7,.32,1], steel=[.82,.84,.9], p=[.9,.4,1], edge=[.5,.18,.7];
  m.box(0,.52,0,1.5,.22,3.35,k);
  m.box(0,.64,1.32,1.12,.2,.9,k);
  m.box(0,.56,1.78,.72,.12,.38,k);
  m.box(0,.98,-.12,1.08,.48,1.5,glass);
  m.box(0,1.26,-.02,.72,.14,.95,[.9,.6,1]);
  m.box(0,.74,-1.32,1.32,.22,.9,k);
  m.box(0,1.68,-1.7,1.85,.12,.46,steel);
  m.box(-.52,1.26,-1.66,.12,.72,.14,k);
  m.box(.52,1.26,-1.66,.12,.72,.14,k);
  m.box(-.9,.82,0,.26,.26,.9,edge);
  m.box(0,.68,.3,.16,.06,2.15,edge);
  m.box(-.38,.64,1.8,.42,.14,.16,[.14,.14,.18]);
  m.box(.38,.64,1.8,.42,.14,.16,[.14,.14,.18]);
  m.em=true;
  m.box(-.7,.42,0,.12,.12,2.15,p);
  m.box(.7,.42,0,.12,.12,2.15,p);
  m.box(-.38,.7,1.92,.34,.12,.08,p);
  m.box(.38,.7,1.92,.34,.12,.08,p);
  m.box(0,.78,-1.96,1.25,.14,.08,p);
  m.box(-.9,.82,0,.1,.12,.7,p);
  m.em=false;
}
function skinVolt(m){
  skinAxles(m);
  const y=[1,.84,.1], c=[.3,1,.96], d=[.1,.12,.14], win=[.06,.26,.36], roof=[1,.94,.45];
  m.box(0,.5,.05,1.42,.14,3.3,d);
  m.box(0,1.18,-.12,1.5,1.18,2.3,y);
  m.box(0,.88,1.32,1.26,.52,.72,y);
  m.box(0,.66,1.82,1.2,.2,.3,d);
  m.box(0,1.48,-.16,1.2,.52,1.65,win);
  m.box(0,1.84,-.12,1.38,.16,2.0,roof);
  m.box(0,.82,1.66,.9,.32,.12,d);
  m.box(-.76,1.1,-.05,.08,.18,1.7,d);
  m.em=true;
  m.box(.38,2.02,.5,.58,.32,.36,c);
  m.box(-.08,2.02,.08,.58,.32,.36,c);
  m.box(-.52,2.02,-.36,.58,.32,.36,c);
  m.box(-.96,1.58,.32,.3,.46,.4,c);
  m.box(-.96,1.16,-.02,.34,.42,.38,c);
  m.box(-.96,.82,-.34,.3,.38,.36,c);
  m.box(0,.96,1.98,1.18,.18,.08,c);
  m.box(-.42,1.02,-1.35,.32,.18,.08,c);
  m.box(.42,1.02,-1.35,.32,.18,.08,c);
  m.em=false;
}
function skinTidal(m){
  skinAxles(m);
  const b=[.1,.32,.82], b2=[.2,.55,1], w=[.97,.98,1], sail=[.96,.98,1], wood=[.5,.3,.16], flag=[.96,.18,.2];
  m.box(0,.66,-.32,1.48,.44,2.0,b);
  m.box(0,.7,.55,1.18,.32,1.05,b2);
  m.box(0,.72,1.15,.76,.24,.55,b);
  m.box(0,.7,1.55,.4,.16,.32,b2);
  m.box(0,.5,-.12,1.46,.1,2.3,w);
  m.box(0,1.18,-.72,1.08,.64,1.02,w);
  m.box(0,1.2,-.7,.9,.32,.78,[.28,.58,.9]);
  m.box(0,1.54,-.72,1.02,.14,1.1,b2);
  m.box(-.1,2.05,.08,.12,1.45,.12,wood);
  m.box(-.78,2.0,0,.18,1.25,1.05,sail);
  m.box(-.5,1.65,.62,.14,.7,.42,[.86,.93,1]);
  m.box(-.78,1.38,0,.42,.1,.85,wood);
  m.box(-.1,2.68,.08,.46,.22,.1,flag);
  m.box(-.78,.8,-.2,.12,.2,.2,w);
  m.box(-.78,.8,.22,.12,.2,.2,[.65,.88,1]);
  m.em=true;
  m.box(-.24,1.24,-.2,.2,.18,.08,[.9,.98,1]);
  m.box(.24,1.24,-.2,.2,.18,.08,[.9,.98,1]);
  m.box(0,.76,1.72,.48,.12,.08,[.92,1,1]);
  m.box(0,.68,-1.5,.6,.12,.08,[1,.84,.35]);
  m.em=false;
}
function skinEmber(m){
  skinAxles(m);
  const o=[1,.4,.06], d=[.16,.06,.03], hot=[1,.42,.04], yel=[1,.95,.5];
  m.box(0,.54,0,1.4,.2,3.15,d);
  m.box(0,.92,-.08,1.5,.54,2.3,o);
  m.box(0,.78,1.25,.98,.32,.78,d);
  m.box(0,1.16,-.12,.92,.26,.72,d);
  m.box(0,1.58,-1.52,1.5,.1,.4,d);
  m.box(-.4,1.24,-1.48,.1,.52,.14,d);
  m.box(.4,1.24,-1.48,.1,.52,.14,d);
  m.box(-.9,.92,0,.22,.18,.6,d);
  m.em=true;
  m.cone(-.4,1.08,-1.58,.3,1.25,6,hot);
  m.cone(.4,1.05,-1.6,.26,1.1,6,[1,.62,.08]);
  m.cone(0,1.18,-1.45,.18,.95,5,yel);
  m.cone(-.4,1.22,-1.68,.14,.62,5,yel);
  m.cone(-1.02,1.16,.05,.28,.95,6,hot);
  m.cone(-.96,1.32,-.08,.16,.55,5,yel);
  m.cone(0,1.08,.5,.14,.42,5,hot);
  m.box(-.36,.78,1.82,.34,.12,.08,yel);
  m.box(.36,.78,1.82,.34,.12,.08,[1,.4,.08]);
  m.em=false;
}
function skinRoyal(m){
  skinAxles(m);
  const p=[.55,.16,.82], g=[1,.84,.32], d=[.1,.06,.14], glass=[.92,.78,1];
  m.box(0,.52,-.05,1.4,.16,3.7,d);
  m.box(0,.92,-.05,1.5,.58,3.4,p);
  m.box(0,1.26,-.05,1.32,.1,3.1,g);
  m.box(-.86,1.08,0,.14,.24,1.1,g);
  m.box(.86,1.08,0,.14,.24,1.1,g);
  m.box(0,1.46,-.08,1.22,.46,1.95,p);
  m.box(0,1.48,-.06,1.05,.26,1.6,glass);
  m.box(0,.68,1.9,1.28,.16,.18,g);
  m.box(0,1.76,-.08,1.12,.16,.95,g);
  m.cone(-.46,1.82,-.08,.16,.52,5,g);
  m.cone(-.22,1.82,-.08,.14,.38,5,g);
  m.cone(0,1.82,-.08,.2,.85,6,g);
  m.cone(.22,1.82,-.08,.14,.38,5,g);
  m.cone(.46,1.82,-.08,.16,.52,5,g);
  m.box(0,1.0,1.15,.18,.22,.18,g);
  m.cone(0,1.1,1.15,.12,.32,5,g);
  m.em=true;
  m.box(0,2.72,-.08,.2,.18,.12,[.95,.4,1]);
  m.box(-.38,.82,2.0,.34,.12,.08,g);
  m.box(.38,.82,2.0,.34,.12,.08,g);
  m.box(0,.74,-1.95,1.15,.12,.08,[.9,.5,1]);
  m.em=false;
}
function skinPhantom(m){
  skinAxles(m);
  const k=[.12,.13,.18], g=[.94,.97,1], g2=[.75,.84,.94], b=[.5,.95,1];
  m.box(0,.52,.05,1.42,.18,3.15,k);
  m.box(0,.7,.12,1.18,.24,2.1,k);
  m.box(0,1.25,-.08,1.18,1.05,.95,g);
  m.box(0,1.85,-.02,.72,.52,.52,g2);
  m.cone(0,2.08,-.02,.36,.6,6,g);
  m.box(0,1.22,.55,.95,.78,.5,g);
  m.box(-.72,1.12,.02,.3,.78,.24,g);
  m.box(-.55,.62,.12,.22,.42,.16,g2);
  m.box(.6,.6,-.05,.2,.4,.16,g);
  m.box(0,.55,-.45,.32,.34,.14,g2);
  m.em=true;
  m.box(-.28,1.48,.82,.38,.26,.1,b);
  m.box(.28,1.48,.82,.38,.26,.1,b);
  m.box(0,1.22,.8,.28,.08,.06,b);
  m.box(0,.9,-1.52,.95,.18,.22,b);
  m.em=false;
}
function skinSolar(m){
  skinAxles(m);
  const g=[1,.78,.12], a=[1,.94,.58], d=[.26,.15,.04], hot=[1,1,.85], ink=[.45,.2,.04];
  m.box(0,.5,.2,1.1,.14,2.75,d);
  m.box(-.5,.4,.05,.12,.1,2.45,d);
  m.box(.5,.4,.05,.12,.1,2.45,d);
  m.box(0,.68,1.35,.95,.2,.5,g);
  skinCylY(m,0,1.4,-.02,.68,.5,10,g);
  m.cone(0,1.62,-.02,.56,.46,8,a);
  m.cone(0,1.2,-.02,.56,-.34,8,g);
  m.box(0,2.22,-.02,.28,.58,.22,a);
  m.box(-1.18,1.46,-.02,.72,.26,.22,a);
  m.box(1.18,1.46,-.02,.72,.26,.22,a);
  m.box(0,1.46,.72,.24,.26,.58,a);
  m.box(0,1.46,-.78,.24,.24,.52,a);
  m.box(-.74,1.98,-.02,.58,.2,.18,a);
  m.box(.74,1.98,-.02,.58,.2,.18,a);
  m.box(-.6,1.02,-.02,.38,.16,.16,a);
  m.box(.6,1.02,-.02,.38,.16,.16,a);
  m.box(-.22,1.58,.66,.22,.18,.1,ink);
  m.box(.22,1.58,.66,.22,.18,.1,ink);
  m.box(0,1.28,.68,.38,.1,.08,ink);
  m.em=true;
  skinCylY(m,0,1.4,.3,.22,.16,6,hot);
  m.box(-.32,.72,1.58,.3,.12,.08,a);
  m.box(.32,.72,1.58,.3,.12,.08,a);
  m.box(0,.64,-1.42,.8,.12,.08,[1,.62,.15]);
  m.em=false;
}
// Hood, cabin, and bumper shared by the limited cars. The holiday piece sits on top of this.
function skinCoupe(m, body, dark, glass, light, tail){
  m.box(0,.5,.05,1.36,.14,3.25,dark);
  m.box(0,.8,-.2,1.46,.44,2.3,body);
  m.box(0,.7,1.32,1.18,.26,.85,body);
  m.box(0,.6,1.88,1.22,.14,.26,dark);
  m.box(0,1.18,-.15,1.12,.36,1.2,glass);
  m.em=true;
  m.box(-.34,.7,2.0,.3,.1,.06,light);
  m.box(.34,.7,2.0,.3,.1,.06,light);
  m.box(0,.68,-1.58,.72,.08,.06,tail);
  m.em=false;
}
function skinSanta(m){
  skinAxles(m);
  const r=[.82,.06,.07], w=[.99,.99,.99], d=[.12,.04,.05], gold=[1,.84,.3];
  skinCoupe(m, r, d, [.4,.08,.1], gold, [1,.16,.12]);
  m.box(-.8,1.0,0,.12,.18,1.05,w);
  m.box(.8,1.0,0,.12,.18,1.05,w);
  m.box(0,1.38,-.12,1.02,.08,1.1,w);
  m.box(-.16,1.42,.12,.5,.1,.38,w);
  m.cone(-.18,1.44,.1,.26,.82,6,r);
  m.box(-.18,2.32,.1,.22,.18,.22,w);
  m.box(0,1.12,-1.12,.7,.4,.52,[.42,.22,.12]);
  m.box(-.16,1.32,-1.02,.18,.18,.18,[.12,.5,.22]);
  m.box(.16,1.34,-1.22,.16,.16,.16,[.88,.12,.14]);
  m.box(-.2,.86,1.42,.2,.1,.14,[.1,.48,.22]);
  m.em=true;
  m.box(-.2,.92,1.5,.12,.12,.08,[1,.16,.12]);
  m.em=false;
}
function skinRudolph(m){
  skinAxles(m);
  const b=[.55,.32,.16], lt=[.72,.48,.26], d=[.14,.08,.05], dk=[.22,.12,.05];
  skinCoupe(m, b, d, [.32,.18,.1], [1,.9,.6], [1,.2,.08]);
  m.box(0,.86,1.32,.95,.1,.65,lt);
  m.box(-.28,1.72,-.12,.12,.72,.12,dk);
  m.box(.28,1.72,-.12,.12,.72,.12,dk);
  m.box(-.55,2.08,-.12,.62,.12,.12,dk);
  m.box(.55,2.08,-.12,.62,.12,.12,dk);
  m.box(-.78,2.26,-.12,.12,.3,.12,dk);
  m.box(.78,2.26,-.12,.12,.3,.12,dk);
  m.box(-.42,1.48,-.05,.16,.3,.1,lt);
  m.box(.42,1.48,-.05,.16,.3,.1,lt);
  m.em=true;
  m.box(0,.74,2.04,.42,.3,.18,[1,.05,.04]);
  m.box(0,.74,2.16,.22,.16,.08,[1,.48,.26]);
  m.em=false;
}
function skinFrost(m){
  skinAxles(m);
  const ice=[.96,.99,1], mid=[.55,.8,1], body=[.42,.7,.95], d=[.1,.26,.46];
  skinCoupe(m, body, d, [.18,.42,.68], ice, mid);
  m.cone(0,1.34,-.12,.26,1.0,6,ice);
  m.cone(-.3,1.3,.12,.16,.65,5,mid);
  m.cone(.32,1.28,-.32,.18,.75,5,ice);
  m.cone(-.88,.78,.02,.1,-.38,4,ice);
  m.cone(-.88,.76,-.26,.08,-.3,4,mid);
  m.em=true;
  m.box(0,1.55,-.12,.1,.5,.1,[.45,1,1]);
  m.box(-.78,.52,0,.08,.08,.95,[.5,1,1]);
  m.box(.78,.52,0,.08,.08,.95,[.5,1,1]);
  m.em=false;
}
function skinPine(m){
  skinAxles(m);
  const g=[.1,.42,.18], g2=[.16,.55,.24], d=[.05,.14,.08], wood=[.4,.22,.1], gold=[1,.86,.32];
  m.box(0,.5,.05,1.36,.14,3.25,d);
  m.box(0,.78,.5,1.4,.4,1.3,g);
  m.box(0,.7,1.38,1.15,.24,.7,g);
  m.box(0,.58,1.86,1.2,.14,.24,d);
  m.box(0,1.12,.48,1.02,.32,.85,[.08,.28,.16]);
  m.box(0,.7,-.85,1.32,.26,1.15,wood);
  m.box(-.6,.88,-.85,.1,.3,1.1,wood);
  m.box(.6,.88,-.85,.1,.3,1.1,wood);
  m.box(0,.84,-1.38,1.15,.32,.1,wood);
  m.box(0,.98,-.7,.18,.32,.18,wood);
  m.cone(0,1.15,-.7,.5,.65,7,g);
  m.cone(0,1.68,-.7,.36,.52,6,g2);
  m.cone(0,2.1,-.7,.22,.42,5,[.24,.66,.3]);
  m.cone(0,2.45,-.7,.12,.28,5,gold);
  m.box(0,2.76,-.7,.36,.08,.08,gold);
  m.box(0,2.76,-.7,.08,.08,.32,gold);
  m.em=true;
  m.box(-.22,1.42,-.55,.14,.14,.14,[1,.15,.16]);
  m.box(.16,1.62,-.82,.12,.12,.12,gold);
  m.box(-.08,1.95,-.58,.12,.12,.12,[.4,.65,1]);
  m.box(-.32,.66,1.96,.26,.1,.06,[1,.9,.4]);
  m.box(.32,.66,1.96,.26,.1,.06,[1,.22,.22]);
  m.box(0,.64,-1.55,.55,.08,.06,[1,.2,.18]);
  m.em=false;
}
function skinCocoa(m){
  skinAxles(m);
  const mug=[.58,.32,.16], cream=[.99,.97,.95], d=[.16,.08,.05], handle=[.86,.56,.32];
  const red=[.95,.1,.12], white=[.98,.98,.98], grn=[.16,.62,.28], pink=[.95,.42,.58], yel=[1,.82,.22], blu=[.22,.42,.92];
  skinCoupe(m, mug, d, [.32,.16,.1], [1,.75,.45], [.7,.28,.14]);
  m.box(0,1.38,-.15,.95,.08,1.05,cream);
  skinCylY(m,-.05,1.75,-.1,.32,.58,8,mug);
  skinCylY(m,-.05,2.06,-.1,.38,.1,8,cream);
  m.box(-.58,1.78,-.1,.2,.46,.14,handle);
  m.box(-.42,1.98,-.1,.24,.1,.14,handle);
  m.box(-.42,1.58,-.1,.24,.1,.14,handle);
  skinCylY(m,-.05,1.96,-.05,.2,.06,6,[.32,.12,.06]);
  m.cone(-.08,2.04,0,.18,.2,5,cream);
  m.box(-.18,2.2,.04,.1,.56,.1,red);
  m.box(-.18,2.02,.04,.13,.12,.13,white);
  m.box(-.18,2.3,.04,.13,.12,.13,white);
  m.box(-.34,2.46,.04,.34,.1,.1,red);
  m.box(-.48,2.38,.04,.1,.18,.1,white);
  m.box(0,2.26,.1,.16,.12,.14,white);
  m.box(-.16,2.18,-.06,.14,.1,.12,white);
  m.cone(-.38,1.42,.26,.11,.26,6,red);
  m.cone(.4,1.42,-.32,.11,.24,6,grn);
  m.cone(.08,1.42,-.5,.1,.22,6,pink);
  m.cone(-.34,1.42,-.46,.09,.2,6,yel);
  m.cone(.4,1.42,.2,.09,.2,6,blu);
  skinCylY(m,-.28,.94,1.42,.16,.08,8,red);
  m.box(-.28,.99,1.42,.24,.04,.06,white);
  m.box(-.28,.99,1.42,.06,.04,.24,white);
  skinCylY(m,.26,.92,1.62,.13,.08,8,grn);
  m.box(.26,.97,1.62,.18,.04,.05,white);
  m.box(.26,.97,1.62,.05,.04,.18,white);
  m.box(-.02,.96,1.12,.46,.1,.1,red);
  m.box(-.14,1.02,1.12,.12,.1,.12,white);
  m.box(.14,1.02,1.12,.12,.1,.12,white);
  m.box(.24,1.08,1.12,.1,.22,.1,red);
  m.box(-.5,1.22,1.18,.06,.42,.06,white);
  m.box(-.5,1.48,1.18,.08,.32,.32,pink);
  m.box(-.54,1.48,1.18,.04,.22,.06,white);
  m.box(-.54,1.48,1.18,.04,.06,.22,white);
  m.box(-.24,1.08,-1.16,.36,.18,.2,red);
  m.box(-.44,1.08,-1.16,.12,.14,.16,white);
  m.box(-.04,1.08,-1.16,.12,.14,.16,white);
  m.box(.28,1.16,-1.2,.2,.32,.22,blu);
  m.box(.28,1.32,-1.04,.14,.1,.1,white);
  m.box(.28,1.32,-1.36,.14,.1,.1,white);
  m.box(.5,1.42,-1.02,.06,.52,.06,white);
  m.box(.5,1.74,-1.02,.1,.32,.32,yel);
  m.box(.55,1.74,-1.02,.04,.22,.06,red);
  m.box(.55,1.74,-1.02,.04,.06,.22,red);
  m.em=true;
  m.box(-.06,2.64,.08,.14,.2,.12,[.94,.96,1]);
  m.em=false;
}
function skinNoel(m){
  skinAxles(m);
  const gold=[1,.84,.32], red=[.78,.08,.1], d=[.1,.04,.05], green=[.12,.5,.26], blue=[.12,.18,.48];
  skinCoupe(m, red, d, [.4,.08,.1], gold, [.2,.7,.3]);
  m.box(0,.86,1.15,.1,.08,.85,gold);
  m.box(0,1.55,-.12,.68,.38,.66,blue);
  m.box(0,1.55,-.12,.1,.42,.72,gold);
  m.box(0,1.55,-.12,.74,.1,.1,red);
  m.box(-.16,1.8,-.12,.2,.14,.12,gold);
  m.box(.16,1.8,-.12,.2,.14,.12,gold);
  m.cone(0,1.76,-.12,.1,.22,5,gold);
  m.box(-.2,1.12,-1.12,.38,.3,.38,green);
  m.box(.22,1.16,-1.18,.34,.36,.34,red);
  m.box(.22,1.16,-1.18,.08,.4,.38,gold);
  m.box(-.62,1.7,-.2,.12,.7,.12,[.95,.1,.12]);
  m.box(-.62,1.85,-.2,.16,.16,.16,[.98,.98,.98]);
  m.box(-.48,2.05,-.2,.32,.1,.1,[.95,.1,.12]);
}
function skinComet(m){
  skinAxles(m);
  const s=[.78,.82,.88], d=[.12,.14,.18], b=[.25,.78,1];
  m.box(0,.64,.05,1.22,.3,2.35,s);
  m.box(0,.82,.2,.72,.22,1.35,d);
  m.box(0,.72,1.25,.9,.22,.55,s);
  m.box(0,.76,1.7,.55,.14,.4,s);
  m.box(0,.8,2.02,.28,.1,.22,d);
  m.box(0,1.08,.12,.48,.34,.75,d);
  m.box(0,1.4,-.15,.1,.58,.6,b);
  m.box(-.72,1.02,-.1,.38,.08,.85,b);
  m.box(.72,1.02,-.1,.38,.08,.85,b);
  m.box(0,1.02,-1.35,.85,.1,.4,d);
  m.em=true;
  m.box(0,.86,.15,.14,.06,1.7,b);
  m.box(-.2,.7,-1.55,.18,.16,.32,[.15,.55,1]);
  m.box(.2,.7,-1.55,.18,.16,.32,b);
  m.box(-.22,.74,1.85,.16,.08,.08,b);
  m.box(.22,.74,1.85,.16,.08,.08,b);
  m.em=false;
}
function skinViper(m){
  skinAxles(m);
  const g=[.12,.52,.2], d=[.04,.14,.06], y=[.9,.92,.28];
  m.box(0,.58,.08,1.28,.22,2.45,g);
  m.box(0,.78,.3,.95,.22,1.35,d);
  m.box(0,.96,1.05,.5,.28,.7,g);
  m.box(0,1.28,1.2,.4,.42,.42,g);
  m.box(0,1.4,1.5,.24,.14,.32,y);
  m.box(0,1.32,1.78,.08,.06,.4,[.85,.16,.14]);
  m.box(-.55,.74,.05,.1,.1,1.15,d);
  m.box(.55,.74,.05,.1,.1,1.15,d);
  m.em=true;
  m.box(-.12,1.4,1.38,.12,.12,.08,y);
  m.box(.12,1.4,1.38,.12,.12,.08,y);
  m.box(-.28,.66,1.55,.22,.08,.06,y);
  m.box(.28,.66,1.55,.22,.08,.06,y);
  m.em=false;
}
function skinShark(m){
  skinAxles(m);
  const g=[.48,.56,.62], d=[.16,.18,.22], w=[.96,.97,.98];
  m.box(0,.6,.1,1.2,.28,2.3,g);
  m.box(0,.8,.85,.85,.24,1.05,d);
  m.box(0,.7,1.5,.62,.16,.45,g);
  m.box(0,.6,1.82,.78,.12,.22,d);
  m.box(0,1.4,.02,.14,.78,.5,g);
  m.box(-.62,.88,0,.1,.08,.55,[.75,.18,.18]);
  m.box(.62,.88,-.08,.1,.08,.45,[.75,.18,.18]);
  m.box(-.18,.68,1.9,.1,.14,.08,w);
  m.box(0,.66,1.94,.1,.16,.08,w);
  m.box(.18,.68,1.9,.1,.14,.08,w);
  m.em=true;
  m.box(-.14,.84,1.55,.12,.08,.06,[.3,.85,1]);
  m.box(.14,.84,1.55,.12,.08,.06,[.3,.85,1]);
  m.em=false;
}
function skinHornet(m){
  skinAxles(m);
  const y=[.96,.78,.08], k=[.1,.1,.1], wing=[.82,.9,.42];
  m.box(0,.64,0,1.18,.32,2.15,y);
  m.box(0,.86,-.05,.82,.2,1.15,k);
  m.box(0,.74,.95,.62,.18,.5,y);
  m.box(0,.7,-1.05,.48,.16,.4,k);
  m.cone(0,.88,-1.45,.14,.55,6,k);
  m.box(0,.96,.15,.95,.08,.55,k);
  m.box(-.82,1.48,.02,.62,.06,.8,wing);
  m.box(.82,1.48,.02,.62,.06,.8,wing);
  m.em=true;
  m.box(-.2,.76,1.25,.16,.1,.08,[1,.95,.45]);
  m.box(.2,.76,1.25,.16,.1,.08,[1,.95,.45]);
  m.box(0,.78,-1.55,.2,.1,.08,[1,.8,.15]);
  m.em=false;
}
function skinPixel(m){
  skinAxles(m);
  const c=[.12,.82,.9], d=[.04,.16,.22], s=[.82,.96,1];
  m.box(0,.62,0,1.28,.3,2.15,c);
  m.box(0,1.05,-.08,.9,.52,1.15,d);
  m.box(0,1.48,-.02,.52,.36,.52,c);
  m.box(0,1.88,-.02,.08,.42,.08,s);
  m.box(0,2.14,-.02,.18,.16,.18,s);
  m.box(0,1.12,.52,.72,.32,.1,[.03,.08,.12]);
  m.em=true;
  m.box(-.16,1.18,.58,.16,.12,.06,c);
  m.box(.16,1.18,.58,.16,.12,.06,c);
  m.box(-.28,.7,1.25,.22,.1,.08,s);
  m.box(.28,.7,1.25,.22,.1,.08,s);
  m.em=false;
}
function skinDrift(m){
  skinAxles(m);
  const p=[.94,.18,.5], w=[.96,.96,.98], d=[.16,.05,.1];
  m.box(0,.56,.05,1.32,.2,2.4,d);
  m.box(0,.78,-.02,1.15,.28,1.7,p);
  m.box(0,1.05,-.12,.78,.24,.85,w);
  m.box(-.9,.5,0,.28,.12,.8,w);
  m.box(.9,.5,0,.28,.12,.8,w);
  m.box(0,1.68,-1.45,1.85,.08,.36,w);
  m.box(-.5,1.28,-1.42,.08,.58,.1,d);
  m.box(.5,1.28,-1.42,.08,.58,.1,d);
  m.em=true;
  m.box(-.32,.66,1.45,.28,.08,.06,p);
  m.box(.32,.66,1.45,.28,.08,.06,p);
  m.box(0,.72,-1.72,.7,.08,.06,p);
  m.em=false;
}
function skinMeteor(m){
  skinAxles(m);
  const r=[.42,.16,.1], d=[.16,.07,.05], hot=[1,.55,.16];
  m.box(0,.62,.05,1.22,.3,2.2,r);
  m.box(-.28,.98,-.15,.55,.42,.5,d);
  m.box(.32,.92,.28,.42,.36,.42,r);
  m.box(0,1.18,-.4,.34,.32,.34,d);
  m.box(.12,1.02,.6,.32,.26,.3,r);
  m.cone(0,1.22,-.1,.16,.42,6,d);
  m.em=true;
  m.box(0,.84,.02,.36,.24,.36,[1,.78,.28]);
  m.box(-.28,.72,1.32,.2,.08,.06,hot);
  m.box(.28,.72,1.32,.2,.08,.06,hot);
  m.box(0,.66,-1.28,.55,.1,.08,hot);
  m.em=false;
}
function skinOwl(m){
  skinAxles(m);
  const b=[.28,.16,.4], f=[.58,.44,.72], cream=[.93,.88,.76], beak=[.9,.58,.16];
  m.box(0,.58,.05,1.16,.24,2.15,b);
  skinCylY(m,0,1.12,-.02,.46,.68,8,f);
  m.cone(-.26,1.5,-.05,.14,.38,5,b);
  m.cone(.26,1.5,-.05,.14,.38,5,b);
  skinCylY(m,-.18,1.18,.3,.18,.16,6,cream);
  skinCylY(m,.18,1.18,.3,.18,.16,6,cream);
  m.box(-.18,1.18,.4,.1,.1,.06,b);
  m.box(.18,1.18,.4,.1,.1,.06,b);
  m.box(0,1.0,.48,.14,.12,.26,beak);
  m.em=true;
  m.box(-.18,1.18,.4,.08,.08,.04,[1,.88,.3]);
  m.box(.18,1.18,.4,.08,.08,.04,[1,.88,.3]);
  m.box(-.26,.66,1.28,.18,.08,.06,cream);
  m.box(.26,.66,1.28,.18,.08,.06,cream);
  m.em=false;
}
function skinBaron(m){
  skinAxles(m);
  const k=[.08,.08,.1], g=[.92,.74,.28], r=[.62,.1,.12];
  m.box(0,.58,.08,1.28,.22,2.45,k);
  m.box(0,.82,.15,1.02,.26,1.65,k);
  m.box(0,1.05,-.02,.68,.22,.9,k);
  m.box(0,.96,.1,.9,.08,1.15,g);
  m.box(0,.78,1.55,.46,.32,.12,g);
  m.box(0,.78,1.64,.1,.22,.05,r);
  m.box(0,.78,1.64,.26,.08,.05,r);
  m.cone(-.2,1.2,-.02,.1,.32,5,g);
  m.cone(0,1.22,-.02,.12,.48,5,g);
  m.cone(.2,1.2,-.02,.1,.32,5,g);
  m.em=true;
  m.box(0,1.02,.48,.42,.06,.06,g);
  m.box(-.26,.66,1.85,.16,.08,.06,g);
  m.box(.26,.66,1.85,.16,.08,.06,g);
  m.box(0,.64,-1.4,.65,.08,.06,r);
  m.em=false;
}
function skinBubble(m){
  skinAxles(m);
  const p=[.95,.55,.75], w=[.98,.92,.96], a=[.5,.82,1], y=[1,.84,.4], g=[.55,.92,.7];
  m.box(0,.54,.1,1.12,.16,2.1,[.62,.28,.45]);
  skinCylY(m,0,1.12,-.02,.48,.72,8,p);
  skinCylY(m,0,1.52,-.02,.3,.26,8,w);
  skinCylY(m,-.28,1.42,.12,.16,.2,6,a);
  skinCylY(m,.3,1.22,-.16,.14,.18,6,y);
  skinCylY(m,.08,1.68,.02,.12,.16,6,g);
  m.em=true;
  m.box(0,1.12,.42,.18,.1,.05,[1,.95,1]);
  m.box(-.24,.62,1.28,.16,.08,.06,w);
  m.box(.24,.62,1.28,.16,.08,.06,a);
  m.em=false;
}
function skinPebble(m){
  skinAxles(m);
  const stone=[.62,.58,.52], pale=[.84,.8,.72], dark=[.28,.25,.22], moss=[.22,.62,.28], crystal=[.2,.95,.82];
  m.box(0,.54,.08,.9,.14,2.05,dark);
  m.box(0,.64,.12,.62,.08,1.35,[.38,.35,.31]);
  skinCylY(m,-.1,.92,-.22,.42,.36,8,stone);
  skinCylY(m,.26,.88,.34,.3,.3,7,dark);
  skinCylY(m,-.26,.9,.4,.24,.26,7,pale);
  skinCylY(m,.04,1.22,-.12,.32,.34,8,stone);
  skinCylY(m,-.12,1.52,-.02,.22,.3,7,pale);
  skinCylY(m,.18,1.4,.18,.14,.18,6,dark);
  skinCylY(m,-.16,.7,.84,.1,.12,6,stone);
  skinCylY(m,.12,.68,.98,.08,.1,5,pale);
  m.box(-.1,1.12,-.2,.32,.05,.22,moss);
  m.box(-.12,1.66,-.02,.16,.04,.12,moss);
  m.cone(.06,1.2,-.08,.11,.62,5,crystal);
  m.em=true;
  m.cone(.06,1.42,-.08,.05,.46,4,[.65,1,.95]);
  m.box(.06,1.86,-.08,.07,.07,.07,[.9,1,.98]);
  m.box(-.12,1.62,.02,.05,.05,.05,[.8,1,.95]);
  m.box(-.2,.62,1.26,.14,.07,.05,[1,.96,.7]);
  m.box(.2,.62,1.26,.14,.07,.05,[1,.96,.7]);
  m.em=false;
}
function skinFerry(m){
  skinAxles(m);
  const hull=[.86,.91,.96], keel=[.12,.22,.34], cabin=[.98,.99,1], orange=[1,.42,.08], stack=[.28,.16,.12], red=[.86,.12,.1];
  m.box(0,.5,.02,1.22,.16,2.55,hull);
  m.box(0,.4,.04,1.0,.08,2.2,keel);
  m.box(0,.58,.08,1.16,.045,2.15,orange);
  m.box(0,.64,1.15,.7,.18,.48,hull);
  m.box(0,.96,-.35,.82,.56,1.15,cabin);
  m.box(0,1.28,-.35,.66,.12,.9,[.2,.45,.7]);
  m.box(0,1.0,-.35,.7,.28,.08,[.08,.16,.28]);
  m.box(0,1.38,-1.0,.22,.58,.22,stack);
  skinCylY(m,0,1.76,-1.0,.18,.16,7,[.45,.45,.5]);
  skinCylY(m,0,1.9,-1.0,.12,.12,6,[.7,.7,.74]);
  skinCylY(m,.42,.92,.55,.18,.08,8,orange);
  skinCylY(m,.42,.92,.55,.09,.09,6,cabin);
  m.box(-.48,.78,.2,.05,.32,.05,cabin);
  m.box(.48,.78,.2,.05,.32,.05,cabin);
  m.box(-.48,.78,-.9,.05,.32,.05,cabin);
  m.box(.48,.78,-.9,.05,.32,.05,cabin);
  m.box(0,.96,.2,1.0,.045,.045,orange);
  m.box(0,.96,-.9,1.0,.045,.045,orange);
  m.box(.02,1.62,-.15,.04,.42,.04,stack);
  m.box(.12,1.78,-.15,.2,.12,.04,red);
  m.em=true;
  m.box(0,1.02,-.3,.55,.16,.05,[.45,.9,1]);
  m.box(-.42,.98,-.62,.04,.1,.1,[.7,.95,1]);
  m.box(-.42,.98,-.28,.04,.1,.1,[.7,.95,1]);
  m.box(-.42,.98,.05,.04,.1,.1,[1,.85,.4]);
  m.box(.42,.98,-.62,.04,.1,.1,[.7,.95,1]);
  m.box(.42,.98,-.28,.04,.1,.1,[1,.55,.35]);
  m.box(.42,.98,.05,.04,.1,.1,[.7,.95,1]);
  m.box(-.22,.58,1.42,.16,.06,.05,[.8,1,1]);
  m.box(.22,.58,1.42,.16,.06,.05,[.8,1,1]);
  m.box(0,.48,-1.38,.5,.045,.045,orange);
  m.em=false;
}
function skinLantern(m){
  skinAxles(m);
  const wood=[.42,.24,.1], brass=[.92,.68,.2], glow=[1,.62,.08], hot=[1,.95,.55], k=[.06,.04,.02];
  m.box(0,.52,0,1.0,.12,2.15,wood);
  m.box(0,.62,.12,.78,.07,1.25,brass);
  m.box(0,1.28,-.02,.09,1.2,.09,k);
  m.box(0,1.95,-.02,.58,.08,.58,k);
  m.box(0,1.58,-.02,.5,.58,.5,brass);
  m.box(0,2.12,-.02,.28,.14,.28,k);
  m.cone(0,2.2,-.02,.12,.28,5,brass);
  m.box(0,1.15,-.85,.07,.55,.07,k);
  m.box(0,1.48,-.85,.26,.3,.26,brass);
  m.box(0,1.66,-.85,.18,.07,.18,k);
  m.em=true;
  m.box(0,1.58,-.02,.28,.38,.28,hot);
  m.box(0,1.58,.24,.07,.36,.05,glow);
  m.box(0,1.58,-.28,.07,.36,.05,glow);
  m.box(-.26,1.58,-.02,.05,.36,.22,glow);
  m.box(.26,1.58,-.02,.05,.36,.22,glow);
  m.box(0,1.58,-.02,.55,.045,.045,hot);
  m.box(0,1.58,-.02,.045,.55,.045,[1,.8,.3]);
  m.box(0,1.48,-.85,.12,.16,.12,hot);
  m.box(0,.62,.08,.62,.035,.8,[1,.78,.3]);
  m.box(-.2,.58,1.2,.16,.07,.05,glow);
  m.box(.2,.58,1.2,.16,.07,.05,glow);
  m.em=false;
}
function skinOrchid(m){
  skinAxles(m);
  const stem=[.16,.5,.2], leaf=[.22,.66,.24], p=[.9,.18,.78], petal=[1,.72,.88], deep=[.55,.08,.62], gold=[1,.88,.28], d=[.16,.04,.18];
  m.box(0,.52,.06,.92,.12,2.05,d);
  m.box(0,.86,-.02,.1,.58,.1,stem);
  m.box(-.34,.74,.15,.42,.045,.16,leaf);
  m.box(.38,.72,-.1,.44,.04,.14,leaf);
  m.box(0,.74,.55,.16,.04,.42,leaf);
  for(let i=0;i<8;i++){
    const a=i/8*Math.PI*2;
    const col=i%3===0?p:i%3===1?petal:deep;
    m.prism(Math.cos(a)*.1, Math.sin(a)*.1, Math.cos(a)*.58, Math.sin(a)*.58, .05, 1.28, 1.36, col);
  }
  for(let i=0;i<5;i++){
    const a=i/5*Math.PI*2+0.4;
    m.cone(Math.cos(a)*.16, 1.32, Math.sin(a)*.16, .07, .28, 4, i%2?petal:gold);
  }
  skinCylY(m,0,1.34,-.02,.12,.1,6,gold);
  m.cone(0,.95,.78,.08,.24,5,p);
  m.em=true;
  skinCylY(m,0,1.4,-.02,.07,.06,5,[1,.95,.6]);
  m.box(-.18,.58,1.2,.12,.06,.04,petal);
  m.box(.18,.58,1.2,.12,.06,.04,p);
  m.em=false;
}
function skinGlacier(m){
  skinAxles(m);
  const ice=[.9,.97,1], mid=[.45,.72,.9], deep=[.06,.18,.36], glow=[.35,.95,1], snow=[1,1,1];
  m.box(0,.54,.1,1.12,.16,2.2,ice);
  m.box(0,.86,-.28,.86,.52,1.05,mid);
  m.box(-.16,1.22,-.4,.55,.55,.7,ice);
  m.box(.22,1.48,-.55,.4,.42,.5,snow);
  m.box(-.02,1.78,-.58,.28,.28,.36,ice);
  m.box(0,1.08,-.36,.1,.85,.9,deep);
  m.cone(-.22,1.55,-.3,.1,.5,5,ice);
  m.cone(.18,1.68,-.68,.08,.42,5,snow);
  m.cone(0,1.95,-.5,.07,.36,5,[.7,.9,1]);
  m.cone(-.28,1.35,-.15,.06,.32,4,mid);
  m.cone(-.06,.64,-1.08,.06,-.32,4,ice);
  m.cone(.14,.66,-.98,.05,-.24,4,snow);
  m.cone(.02,.62,-1.2,.04,-.18,4,mid);
  m.em=true;
  m.box(0,1.08,-.36,.05,.62,.62,glow);
  m.box(-.12,1.72,-.48,.42,.035,.07,[.45,1,.9]);
  m.box(.16,1.52,-.4,.32,.03,.06,[.55,.85,1]);
  m.box(0,1.95,-.5,.06,.06,.06,[.8,1,1]);
  m.box(-.2,.62,1.3,.16,.06,.04,[.85,1,1]);
  m.box(.2,.62,1.3,.16,.06,.04,[.85,1,1]);
  m.em=false;
}
function skinRelay(m){
  skinAxles(m);
  const body=[.1,.32,.62], roof=[.04,.08,.16], white=[.94,.96,1], screen=[.1,.95,1], red=[1,.12,.1];
  m.box(0,.66,.02,1.12,.42,2.15,body);
  m.box(0,1.0,-.05,.92,.28,1.35,roof);
  m.box(0,.94,.62,.72,.28,.08,[.03,.06,.12]);
  m.box(0,1.55,-.55,.07,1.15,.07,white);
  m.box(0,2.18,-.55,.14,.1,.14,red);
  m.box(-.22,1.72,-.55,.3,.03,.03,white);
  m.box(.28,1.88,-.55,.36,.03,.03,white);
  skinCylY(m,.02,1.28,-.22,.36,.08,10,white);
  m.box(.02,1.33,-.22,.55,.025,.025,roof);
  m.box(.02,1.33,-.22,.025,.025,.55,roof);
  m.cone(.02,1.34,-.22,.07,.16,5,screen);
  m.box(-.34,1.18,.4,.035,.5,.035,white);
  m.em=true;
  m.box(0,.94,.68,.52,.16,.05,screen);
  m.box(0,2.18,-.55,.09,.07,.09,[1,.45,.35]);
  m.box(.02,1.4,-.22,.08,.06,.08,[.7,1,1]);
  skinCylY(m,.02,1.3,-.22,.16,.03,8,[.4,1,1]);
  m.box(-.22,.72,1.2,.16,.07,.05,[.35,.9,1]);
  m.box(.22,.72,1.2,.16,.07,.05,[.35,.9,1]);
  m.em=false;
}
function skinEclipse(m){
  skinAxles(m);
  const k=[.02,.015,.05], gold=[1,.82,.22], hot=[1,.97,.82], rim=[1,.48,.1], night=[.22,.06,.4];
  m.box(0,.52,0,.95,.1,2.05,k);
  m.box(0,.64,0,.58,.08,1.2,night);
  skinCylY(m,-.08,1.28,0,.42,.12,12,gold);
  skinCylY(m,-.08,1.28,0,.58,.045,12,rim);
  for(let i=0;i<10;i++){
    const a=i/10*Math.PI*2+0.15;
    m.prism(Math.cos(a)*.2, Math.sin(a)*.2, Math.cos(a)*.78, Math.sin(a)*.78, .026, 1.18, 1.23, i%2?gold:rim);
  }
  skinCylY(m,.18,1.34,.05,.34,.16,10,k);
  m.em=true;
  skinCylY(m,-.08,1.28,0,.7,.02,12,hot);
  skinCylY(m,-.08,1.3,0,.16,.05,8,hot);
  m.box(-.62,1.26,.08,.12,.07,.1,hot);
  m.box(-.18,.58,1.16,.14,.06,.04,gold);
  m.box(.18,.58,1.16,.14,.06,.04,gold);
  m.box(0,.54,-1.16,.5,.04,.04,rim);
  m.em=false;
}
function skinPhoenix(m){
  skinAxles(m);
  const body=[1,.32,.04], gold=[1,.82,.16], dark=[.28,.05,.02], white=[1,.97,.75], fire=[1,.28,.02], deep=[.62,.06,.02];
  m.box(0,.56,.22,.86,.18,1.7,body);
  m.box(0,.7,1.15,.28,.14,.4,gold);
  m.box(0,.68,1.46,.14,.08,.26,gold);
  m.box(0,.66,1.68,.07,.05,.14,white);
  m.cone(-.1,1.02,.28,.08,.42,5,gold);
  m.cone(.1,.98,.16,.07,.34,5,fire);
  m.cone(0,1.14,0,.06,.5,5,white);
  m.box(-.58,1.12,.05,.55,.08,.95,body);
  m.box(.58,1.12,.05,.55,.08,.95,gold);
  m.box(-.82,1.24,-.08,.32,.04,.55,deep);
  m.box(.82,1.24,-.08,.32,.04,.55,fire);
  m.box(0,.72,-.7,.24,.12,.28,dark);
  m.cone(-.9,1.22,-.02,.05,.26,4,fire);
  m.cone(.9,1.22,-.02,.05,.26,4,gold);
  m.em=true;
  m.cone(0,.82,-1.0,.16,.78,6,fire);
  m.cone(-.16,.78,-1.22,.1,.6,5,gold);
  m.cone(.16,.78,-1.24,.1,.58,5,gold);
  m.cone(0,.88,-1.42,.08,.72,5,white);
  m.cone(-.08,.76,-1.58,.06,.42,4,deep);
  m.cone(.1,.74,-1.62,.05,.36,4,fire);
  m.cone(0,.8,-1.72,.04,.28,4,[1,.6,.15]);
  m.box(-.1,.74,.55,.08,.08,.05,white);
  m.box(.1,.74,.55,.08,.08,.05,white);
  m.box(0,.95,-1.35,.09,.09,.09,white);
  m.box(-.16,.6,1.18,.12,.05,.04,gold);
  m.box(.16,.6,1.18,.12,.05,.04,gold);
  m.em=false;
}
function skinNebula(m){
  skinAxles(m);
  const space=[.03,.012,.07];
  const violet=[.52,.14,1], mag=[1,.18,.58], cyan=[.15,.92,1], gold=[1,.8,.32], rose=[1,.42,.68], blue=[.32,.36,1], dust=[.035,.015,.06];
  m.box(0,.5,.02,.8,.1,1.75,space);
  m.em=true;
  const clouds=[
    [0,1.22,0,.5,.16,10,violet],
    [-.3,1.36,.12,.34,.14,8,mag],
    [.32,1.3,-.08,.32,.13,8,cyan],
    [.02,1.5,.06,.26,.12,8,rose],
    [-.14,1.16,-.24,.28,.12,7,blue],
    [.14,1.46,-.16,.18,.1,7,gold],
    [-.36,1.2,.22,.2,.1,7,[.72,.16,.95]],
    [.36,1.48,.18,.16,.1,6,cyan],
    [0,1.64,.02,.14,.16,6,violet],
    [.06,1.28,.26,.2,.1,7,rose],
    [-.08,1.4,.2,.16,.09,6,mag],
    [.2,1.18,-.28,.18,.1,6,blue]
  ];
  for(let i=0;i<clouds.length;i++){ const c=clouds[i]; skinCylY(m,c[0],c[1],c[2],c[3],c[4],c[5],c[6]); }
  m.box(-.08,1.34,.02,.92,.045,.2,dust);
  m.box(.18,1.4,-.06,.4,.035,.12,dust);
  m.cone(-.16,1.18,-.1,.06,.28,4,dust);
  m.cone(.18,1.16,.12,.05,.24,4,dust);
  skinCylY(m,-.3,1.38,.12,.1,.05,6,[1,.55,.82]);
  skinCylY(m,.32,1.32,-.08,.09,.045,6,[.65,1,1]);
  skinCylY(m,0,1.24,0,.1,.05,6,[1,.9,.7]);
  const stars=[
    [-.22,1.48,.16,gold], [.28,1.4,-.02,cyan], [0,1.74,.04,[1,.97,.92]],
    [-.08,1.28,.3,rose], [.16,1.56,.14,[1,.95,.8]], [-.34,1.3,.06,mag],
    [.08,1.2,-.3,blue], [.22,1.58,.2,gold], [-.14,1.52,-.12,[.8,.9,1]],
    [.34,1.24,.16,cyan], [-.26,1.42,.24,rose], [.02,1.36,-.2,[1,.85,.55]],
    [-.04,1.62,.12,violet], [.12,1.44,.02,[1,1,1]]
  ];
  for(let i=0;i<stars.length;i++){ const s=stars[i]; m.box(s[0],s[1],s[2],i%4?0.055:0.08,i%4?0.055:0.08,i%4?0.055:0.08,s[3]); }
  m.box(-.16,.56,1.08,.1,.045,.035,mag);
  m.box(.16,.56,1.08,.1,.045,.035,cyan);
  m.em=false;
}
function skinNova(m){
  skinAxles(m);
  const voidc=[.01,.008,.018], disk=[1,.4,.04], hot=[1,.93,.72], red=[.78,.05,.06], jet=[.5,.86,1], white=[1,.98,.92];
  m.em=true;
  m.box(0,.5,0,.76,.08,1.7,voidc);
  m.box(0,.58,0,.4,.05,.95,[.04,.02,.08]);
  skinCylY(m,0,1.4,0,.18,.3,10,voidc);
  m.cone(0,1.55,0,.18,.14,8,voidc);
  m.cone(0,1.25,0,.16,-.12,7,voidc);
  skinCylY(m,0,1.4,0,.08,.16,8,[.004,.003,.008]);
  skinCylY(m,0,1.4,.06,.36,.03,12,white);
  skinCylY(m,0,1.36,.03,.52,.04,12,hot);
  skinCylY(m,0,1.32,-.02,.68,.035,14,disk);
  skinCylY(m,0,1.28,-.08,.86,.028,14,red);
  m.cone(0,1.68,0,.05,.72,6,jet);
  m.cone(0,1.66,0,.02,.5,5,white);
  m.cone(0,1.2,0,.035,-.28,5,[.4,.65,1]);
  for(let i=0;i<12;i++){
    const a=i/12*Math.PI*2;
    const s=Math.sin(a);
    m.box(Math.cos(a)*.66, 1.33, Math.sin(a)*.66, .08, .03, .08, s>0.4?white:s<-0.4?red:disk);
  }
  m.box(0,1.34,0,.06,.025,1.2,hot);
  m.box(-.15,.56,1.02,.1,.045,.035,hot);
  m.box(.15,.56,1.02,.1,.045,.035,jet);
  m.box(0,.5,-.98,.46,.03,.03,red);
  m.em=false;
}
// Seven-segment plaque in the side plane. Bits are top, upper +z, lower +z, bottom, lower -z, upper -z, middle.
function skinDigit(m, cx, cy, cz, mask, col, sc){
  const s=sc||1, t=.09*s, hw=.16*s, hh=.2*s;
  const parts=[
    [0, hh, 0, t, t, hw*2],
    [0, hh*.5, hw, t, hh, t],
    [0, -hh*.5, hw, t, hh, t],
    [0, -hh, 0, t, t, hw*2],
    [0, -hh*.5, -hw, t, hh, t],
    [0, hh*.5, -hw, t, hh, t],
    [0, 0, 0, t, t, hw*2]
  ];
  for(let i=0;i<7;i++) if(mask&(1<<i)){
    const p=parts[i];
    m.box(cx+p[0], cy+p[1], cz+p[2], p[3], p[4], p[5], col);
  }
}
function skinGoodbye(m){
  skinAxles(m);
  const night=[.07,.04,.16], ink=[.03,.02,.06], gold=[1,.8,.28], hot=[1,.42,.08], rose=[1,.28,.58], cyan=[.4,.92,1], white=[1,.98,.94];
  m.box(0,.5,.02,1.28,.16,3.15,ink);
  m.box(0,.74,-.15,1.18,.36,2.05,night);
  m.box(0,.66,1.28,1.0,.22,.7,night);
  m.box(0,.58,1.78,1.02,.12,.24,ink);
  m.box(0,1.02,-.55,.78,.26,.7,[.16,.1,.3]);
  m.box(0,.9,-.1,1.2,.05,2.2,gold);
  m.em=true;
  const two=(1<<0)|(1<<1)|(1<<6)|(1<<4)|(1<<3);
  const six=(1<<0)|(1<<5)|(1<<6)|(1<<4)|(1<<2)|(1<<3);
  skinDigit(m,.62,1.18,.62,two,gold,2.15);
  skinDigit(m,.62,1.18,-.22,six,gold,2.15);
  skinDigit(m,-.62,1.18,.62,two,gold,2.15);
  skinDigit(m,-.62,1.18,-.22,six,gold,2.15);
  const bursts=[[-.22,1.82,-.95,.26,rose],[.18,2.02,-.7,.22,gold],[0,1.7,-1.2,.2,cyan],[-.08,2.15,-1.05,.14,white]];
  for(let i=0;i<bursts.length;i++){
    const b=bursts[i];
    skinCylY(m,b[0],b[1],b[2],b[3],b[3]*1.05,8,b[4]);
    skinCylY(m,b[0],b[1],b[2],b[3]*.4,b[3]*.45,6,white);
    m.cone(b[0],b[1]-b[3]-.35,b[2],.05,b[3]+.3,5,b[4]);
    m.box(b[0]+b[3]+.06,b[1],b[2],.1,.1,.1,white);
    m.box(b[0]-b[3]-.06,b[1],b[2],.1,.1,.1,hot);
    m.box(b[0],b[1]+b[3]+.04,b[2],.1,.1,.1,gold);
  }
  m.box(-.28,.62,1.9,.24,.1,.05,white);
  m.box(.28,.62,1.9,.24,.1,.05,gold);
  m.box(-.24,.56,-1.55,.2,.08,.05,rose);
  m.box(.24,.56,-1.55,.2,.08,.05,gold);
  m.em=false;
}
function skinHello(m){
  skinAxles(m);
  const sky=[.42,.7,1], white=[.98,.99,1], cream=[1,.94,.86], ink=[.05,.12,.28], coral=[1,.4,.18], gold=[1,.84,.32], hot=[1,.96,.78];
  m.box(0,.5,.02,1.3,.16,3.15,ink);
  m.box(0,.74,-.2,1.2,.36,1.9,sky);
  m.box(0,.68,1.15,.98,.24,.85,cream);
  m.box(0,1.02,-.55,.8,.28,.75,white);
  m.box(0,.92,-.15,1.22,.055,2.15,gold);
  m.box(0,1.16,-1.35,.9,.07,.4,cream);
  m.em=true;
  const two=(1<<0)|(1<<1)|(1<<6)|(1<<4)|(1<<3);
  const seven=(1<<0)|(1<<1)|(1<<2);
  skinDigit(m,.62,1.12,-.15,two,coral,2);
  skinDigit(m,.62,1.12,-.85,seven,gold,2);
  skinDigit(m,-.62,1.12,-.15,two,coral,2);
  skinDigit(m,-.62,1.12,-.85,seven,gold,2);
  skinCylY(m,0,1.55,.95,.58,.72,14,coral);
  skinCylY(m,0,1.58,.95,.34,.42,10,gold);
  skinCylY(m,0,1.6,.95,.14,.2,8,hot);
  for(let i=0;i<8;i++){
    const a=i/8*Math.PI*2+0.2;
    const c=i%2?gold:coral;
    m.prism(Math.cos(a)*.28,.95+Math.sin(a)*.28,Math.cos(a)*1.05,.95+Math.sin(a)*1.05,.055,1.42,1.72,c);
  }
  m.box(-.16,.64,1.88,.22,.1,.05,hot);
  m.box(.16,.64,1.88,.22,.1,.05,white);
  m.box(0,.56,-1.55,.55,.08,.05,coral);
  m.em=false;
}
function skinToast(m){
  skinAxles(m);
  const black=[.06,.06,.08], ink=[.02,.02,.03], shirt=[.98,.98,1], gold=[1,.82,.28], wine=[.7,.05,.1], glass=[.62,.9,1], foam=[1,.98,.95], white=[1,.99,.97];
  m.box(0,.5,0,1.28,.16,3.25,ink);
  m.box(0,.76,-.08,1.18,.4,2.25,black);
  m.box(0,.66,1.32,.96,.22,.75,black);
  m.box(0,.58,1.8,1.02,.12,.22,ink);
  m.box(0,.98,.35,.3,.5,1.15,shirt);
  m.box(-.24,1.02,.4,.1,.55,1.0,gold);
  m.box(.24,1.02,.4,.1,.55,1.0,gold);
  m.box(-.22,.78,1.48,.3,.16,.12,black);
  m.box(.22,.78,1.48,.3,.16,.12,black);
  m.box(0,1.14,-1.25,1.05,.08,.48,black);
  m.em=true;
  m.box(0,.78,1.5,.12,.14,.12,gold);
  m.box(0,1.05,.7,.09,.09,.09,gold);
  m.box(0,1.05,.38,.09,.09,.09,gold);
  m.box(0,1.05,.06,.09,.09,.09,gold);
  skinCylY(m,0,1.48,-.2,.055,.55,6,glass);
  skinCylY(m,0,1.9,-.2,.58,.28,14,glass);
  skinCylY(m,0,1.86,-.2,.62,.06,14,white);
  skinCylY(m,0,1.84,-.2,.4,.14,10,gold);
  skinCylY(m,0,1.96,-.2,.42,.07,10,foam);
  const bubbles=[[0,2.16,-.2,white],[.14,2.28,-.08,gold],[-.12,2.24,-.32,foam],[.05,2.4,-.18,white],[-.16,2.34,.02,gold],[.18,2.2,-.36,white],[0,2.5,-.14,gold]];
  for(let i=0;i<bubbles.length;i++){
    const b=bubbles[i];
    skinCylY(m,b[0],b[1],b[2],.055,.06,5,b[3]);
  }
  m.box(.46,2.18,.02,.16,.26,.16,gold);
  m.box(.62,2.34,.14,.09,.09,.09,foam);
  m.box(.34,2.05,-.08,.08,.08,.08,white);
  m.box(-.26,.62,1.9,.22,.1,.05,gold);
  m.box(.26,.62,1.9,.22,.1,.05,white);
  m.box(0,.54,-1.55,.58,.08,.05,wine);
  m.em=false;
}
const SKIN_SHAPE={midnight:skinMidnight,volt:skinVolt,tidal:skinTidal,ember:skinEmber,royal:skinRoyal,phantom:skinPhantom,solar:skinSolar,santa:skinSanta,rudolph:skinRudolph,frost:skinFrost,pine:skinPine,cocoa:skinCocoa,noel:skinNoel,goodbye:skinGoodbye,hello:skinHello,toast:skinToast,comet:skinComet,viper:skinViper,shark:skinShark,hornet:skinHornet,pixel:skinPixel,drift:skinDrift,meteor:skinMeteor,owl:skinOwl,baron:skinBaron,bubble:skinBubble,pebble:skinPebble,ferry:skinFerry,lantern:skinLantern,orchid:skinOrchid,glacier:skinGlacier,relay:skinRelay,eclipse:skinEclipse,phoenix:skinPhoenix,nebula:skinNebula,nova:skinNova};
function skinBuggy(o){
  const m=new Mesh();
  const fn=SKIN_SHAPE[o.id];
  if(fn) fn(m,o); else skinClassic(m,o);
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

// Shop thumbnails: each skin's shape, drawn by hand into a small canvas (the save-question cookie does this too, so the shop does not open another WebGL context).
const SKIN_PW=120, SKIN_PH=80, SKIN_PACK={};
const SKIN_PIT_C=Math.cos(0.42), SKIN_PIT_S=Math.sin(0.42);
const SKIN_LIGHT=(()=>{ const x=.42,y=.84,z=.34,l=Math.hypot(x,y,z)||1; return [x/l,y/l,z/l]; })();
const SKIN_AMB=[.46,.44,.42], SKIN_HEMI=[.22,.22,.24], SKIN_SUN=[.70,.62,.48];
const skinScratch=document.createElement('canvas');
skinScratch.width=SKIN_PW; skinScratch.height=SKIN_PH;
const skinIM=skinScratch.getContext('2d').createImageData(SKIN_PW,SKIN_PH);
const skinZB=new Float32Array(SKIN_PW*SKIN_PH);
function skinPush(nums, mesh, dx, dy, dz){
  const p=mesh.p, n=mesh.n, c=mesh.c;
  for(let i=0;i<p.length;i+=9){
    const em=(n[i]===0&&n[i+1]===0&&n[i+2]===0)?1:0;
    nums.push(p[i]+dx,p[i+1]+dy,p[i+2]+dz, p[i+3]+dx,p[i+4]+dy,p[i+5]+dz, p[i+6]+dx,p[i+7]+dy,p[i+8]+dz, n[i],n[i+1],n[i+2], c[i],c[i+1],c[i+2], em);
  }
}
function skinPackOf(id){
  const s=skinById(id); if(!s||typeof Mesh!=='function') return null;
  const nums=[];
  skinPush(nums, skinBuggy(Object.assign({}, s, {stripe:skinHex(s.stripe)})), 0, 0, 0);
  try{
    const w=new Mesh(); w.cylX(0,0,0,.62,.6,8,[.1,.1,.1],[.6,.6,.62]);
    if(typeof WHEELS!=='undefined') for(const p of WHEELS) skinPush(nums, w, p[0], p[1], p[2]);
  }catch(e){}
  return skinPackFrom(nums);
}
function skinPackFrom(nums){
  const tris=new Float32Array(nums);
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;
  for(let i=0;i<tris.length;i+=16) for(let k=0;k<9;k+=3){
    const x=tris[i+k], y=tris[i+k+1], z=tris[i+k+2];
    if(x<x0) x0=x; if(x>x1) x1=x; if(y<y0) y0=y; if(y>y1) y1=y; if(z<z0) z0=z; if(z>z1) z1=z;
  }
  const hx=(x1-x0)/2, hy=(y1-y0)/2, hz=(z1-z0)/2, rad=Math.hypot(hx,hz)||1;
  const sc=Math.min((SKIN_PW-8)/(2*rad),(SKIN_PH-8)/(2*(hy*SKIN_PIT_C+rad*SKIN_PIT_S)));
  return {tris, cx:(x0+x1)/2, cy:(y0+y1)/2, cz:(z0+z1)/2, sc};
}
function skinCrateMesh(){
  const m=new Mesh(), body=[.1,.26,.58], lid=[.18,.42,.86], gold=[.95,.78,.28], dark=[.05,.08,.16];
  m.box(0,.58,0,1.7,.95,1.15,body);
  m.box(0,1.18,-.04,1.78,.36,1.22,lid);
  m.box(0,.58,.58,.18,.98,.07,gold);
  m.box(0,1.18,.58,.2,.4,.07,gold);
  m.box(-.78,.58,0,.1,.98,.95,gold);
  m.box(.78,.58,0,.1,.98,.95,gold);
  m.box(0,.16,0,1.55,.14,1.02,dark);
  m.em=true;
  m.box(0,.78,.62,.36,.24,.06,gold);
  m.box(0,1.34,0,.95,.08,.6,[.4,.8,1]);
  m.em=false;
  return m;
}
function skinLegendCrateMesh(){
  const m=new Mesh(), body=[.42,.16,.68], lid=[.58,.24,.86], gold=[.95,.78,.28], dark=[.1,.04,.16];
  m.box(0,.58,0,1.7,.95,1.15,body);
  m.box(0,1.18,-.04,1.78,.36,1.22,lid);
  m.box(0,.58,.58,.18,.98,.07,gold);
  m.box(0,1.18,.58,.2,.4,.07,gold);
  m.box(-.78,.58,0,.1,.98,.95,gold);
  m.box(.78,.58,0,.1,.98,.95,gold);
  m.box(0,.16,0,1.55,.14,1.02,dark);
  m.em=true;
  m.box(0,.78,.62,.36,.24,.06,gold);
  m.box(0,1.34,0,.95,.08,.6,[1,.45,.85]);
  m.em=false;
  return m;
}
try{ for(const s of SKIN_LIST) SKIN_PACK[s.id]=skinPackOf(s.id); }catch(e){}
try{ const nums=[]; skinPush(nums, skinCrateMesh(), 0, 0, 0); SKIN_PACK.crate=skinPackFrom(nums); }catch(e){}
try{ const nums=[]; skinPush(nums, skinLegendCrateMesh(), 0, 0, 0); SKIN_PACK.legendcrate=skinPackFrom(nums); }catch(e){}
function skinPreviewDraw(cv, pack, ang){
  if(!pack||!cv) return;
  const W=SKIN_PW, H=SKIN_PH, tris=pack.tris, d=skinIM.data, zb=skinZB, fx=pack.cx, fy=pack.cy, fz=pack.cz, sc=pack.sc;
  const ox=(W-1)/2, oy=(H-1)/2, yc=Math.cos(ang), ys=Math.sin(ang), pc=SKIN_PIT_C, ps=SKIN_PIT_S;
  const L=SKIN_LIGHT, amb=SKIN_AMB, hemi=SKIN_HEMI, sun=SKIN_SUN;
  zb.fill(-1e9);
  for(let i=0;i<d.length;i+=4){ d[i]=10; d[i+1]=16; d[i+2]=36; d[i+3]=255; }
  for(let i=0;i<tris.length;i+=16){
    let ax=tris[i]-fx, ay=tris[i+1]-fy, az=tris[i+2]-fz;
    let bx=tris[i+3]-fx, by=tris[i+4]-fy, bz=tris[i+5]-fz;
    let ex=tris[i+6]-fx, ey=tris[i+7]-fy, ez=tris[i+8]-fz;
    let nx=tris[i+9], ny=tris[i+10], nz=tris[i+11];
    let t=ax*yc+az*ys; az=az*yc-ax*ys; ax=t;
    t=bx*yc+bz*ys; bz=bz*yc-bx*ys; bx=t;
    t=ex*yc+ez*ys; ez=ez*yc-ex*ys; ex=t;
    t=nx*yc+nz*ys; nz=nz*yc-nx*ys; nx=t;
    t=ay*pc-az*ps; az=ay*ps+az*pc; ay=t;
    t=by*pc-bz*ps; bz=by*ps+bz*pc; by=t;
    t=ey*pc-ez*ps; ez=ey*ps+ez*pc; ey=t;
    t=ny*pc-nz*ps; nz=ny*ps+nz*pc; ny=t;
    const em=tris[i+15]>0;
    if(!em&&nz<=0) continue;
    let cr=tris[i+12], cg=tris[i+13], cb=tris[i+14];
    if(!em){
      const len=Math.hypot(nx,ny,nz)||1, nd=Math.max(0,(nx*L[0]+ny*L[1]+nz*L[2])/len), up=.5+.5*(ny/len);
      cr*=amb[0]+hemi[0]*up+sun[0]*nd; cg*=amb[1]+hemi[1]*up+sun[1]*nd; cb*=amb[2]+hemi[2]*up+sun[2]*nd;
    }
    cr=Math.min(255,(Math.floor(Math.min(cr,1.5)*24+.5)/24)*255);
    cg=Math.min(255,(Math.floor(Math.min(cg,1.5)*24+.5)/24)*255);
    cb=Math.min(255,(Math.floor(Math.min(cb,1.5)*24+.5)/24)*255);
    const Ax=ox+ax*sc, Ay=oy-ay*sc, Bx=ox+bx*sc, By=oy-by*sc, Ex=ox+ex*sc, Ey=oy-ey*sc;
    const area=(Bx-Ax)*(Ey-Ay)-(By-Ay)*(Ex-Ax);
    if(area>-1e-4&&area<1e-4) continue;
    let x0=Ax, x1=Ax, y0=Ay, y1=Ay;
    if(Bx<x0) x0=Bx; if(Ex<x0) x0=Ex; if(Bx>x1) x1=Bx; if(Ex>x1) x1=Ex;
    if(By<y0) y0=By; if(Ey<y0) y0=Ey; if(By>y1) y1=By; if(Ey>y1) y1=Ey;
    const ix0=Math.max(0,Math.floor(x0)), ix1=Math.min(W-1,Math.ceil(x1)), iy0=Math.max(0,Math.floor(y0)), iy1=Math.min(H-1,Math.ceil(y1));
    for(let y=iy0;y<=iy1;y++) for(let x=ix0;x<=ix1;x++){
      const w1=((x-Ax)*(Ey-Ay)-(y-Ay)*(Ex-Ax))/area, w2=((Bx-Ax)*(y-Ay)-(By-Ay)*(x-Ax))/area, w0=1-w1-w2;
      if(w0<0||w1<0||w2<0) continue;
      const z=w0*az+w1*bz+w2*ez, k=y*W+x;
      if(z<=zb[k]) continue;
      zb[k]=z; const o=k*4; d[o]=cr; d[o+1]=cg; d[o+2]=cb; d[o+3]=255;
    }
  }
  cv.getContext('2d').putImageData(skinIM,0,0);
}
let shopSpinOn=false, shopT0=0;
function shopPreviews(ang){
  const list=document.querySelectorAll('#shoplist .skprev');
  for(let i=0;i<list.length;i++){ const pack=SKIN_PACK[list[i].dataset.id]; if(pack) skinPreviewDraw(list[i], pack, ang); }
}
function shopSpinStart(){
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(!shopSpinOn){
    shopSpinOn=true; shopT0=performance.now();
    if(!reduce){
      const tick=t=>{
        if(!shopSpinOn) return;
        const el=$('shop');
        if(!el||!el.classList.contains('show')){ shopSpinOn=false; return; }
        if(document.hidden){ requestAnimationFrame(tick); return; }
        shopPreviews(0.7+(t-shopT0)/1000*0.85);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }
  shopPreviews(reduce?0.7:(0.7+(performance.now()-shopT0)/1000*0.85));
}

let shopView='buy', shopCrateLast='', shopCrateWhich='', shopCrateAnim=null;
function shopSay(t){ const el=$('shopstat'); if(el) el.textContent=t||''; }
function shopCrateHalt(){ if(!shopCrateAnim) return; clearTimeout(shopCrateAnim.timer); shopCrateAnim=null; }
function shopOpen(){
  try{ if(typeof casinoClose==='function') casinoClose(); }catch(e){}
  const el=$('shop'); if(!el) return;
  shopCrateHalt();
  el.classList.add('show'); shopView='buy'; shopCrateLast=''; shopCrateWhich=''; shopSay(''); shopPaint();
}
function shopClose(){ shopSpinOn=false; shopCrateLast=''; shopCrateWhich=''; shopCrateHalt(); const el=$('shop'); if(el) el.classList.remove('show'); }
function shopShow(view){
  shopView=view==='skins'?'skins':view==='limited'?'limited':view==='crates'?'crates':view==='index'?'index':'buy';
  if(shopView!=='crates'){ shopCrateLast=''; shopCrateWhich=''; shopCrateHalt(); }
  shopSay(''); shopPaint();
}
function skinCrateBy(which){
  if(which==='legend') return {id:'legend', name:'LEGENDARY CRATE', cost:SKIN_LEGEND_COST, ids:SKIN_LEGEND, preview:'legendcrate'};
  return {id:'rare', name:'RARE CRATE', cost:SKIN_CRATE_COST, ids:SKIN_CRATE, preview:'crate'};
}
function skinCratePool(def){
  const pool=[];
  for(let i=0;i<def.ids.length;i++){ const s=skinById(def.ids[i]); if(s) pool.push(s); }
  return pool;
}
function skinCrateRefund(cost){ return Math.floor((cost|0)*0.95); }
function skinOddsText(units){
  const n=units|0, whole=(n/10)|0, dec=n%10;
  return whole+'.'+dec+'%';
}
function skinCrateOdds(pool){
  const rows=[];
  let total=0;
  for(let i=0;i<pool.length;i++){
    const s=pool[i];
    const w=(SKIN_RARITY[s.rarity]||SKIN_RARITY.common).w;
    rows.push({s:s,w:w});
    total+=w;
  }
  const floors=[], frac=[];
  let used=0;
  for(let i=0;i<rows.length;i++){
    const raw=total?rows[i].w/total*1000:0, f=Math.floor(raw);
    floors.push(f); used+=f; frac.push({i:i,f:raw-f});
  }
  frac.sort(function(a,b){ return b.f-a.f||a.i-b.i; });
  for(let k=0;k<1000-used&&k<frac.length;k++) floors[frac[k].i]++;
  for(let i=0;i<rows.length;i++) rows[i].u=floors[i];
  const rank=['mythic','legendary','epic','rare','uncommon','common'];
  rows.sort(function(a,b){ return rank.indexOf(a.s.rarity||'common')-rank.indexOf(b.s.rarity||'common'); });
  return rows;
}
function shopCrateOdds(def){
  const rows=skinCrateOdds(skinCratePool(def));
  const box=document.createElement('div');
  box.className='skodds';
  box.dataset.odds=def.id;
  const h=document.createElement('p');
  h.className='skoddsh';
  h.textContent=def.name+' · ROLL CHANCES';
  box.appendChild(h);
  const note=document.createElement('p');
  note.className='skoddsnote';
  note.textContent='Owned cars stay in the roll.';
  box.appendChild(note);
  let last='';
  for(let i=0;i<rows.length;i++){
    const rarity=rows[i].s.rarity||'common';
    if(rarity!==last){
      last=rarity;
      let sum=0;
      for(let k=0;k<rows.length;k++) if((rows[k].s.rarity||'common')===rarity) sum+=rows[k].u;
      const g=document.createElement('p');
      g.className='skoddsg '+rarity;
      g.textContent=(SKIN_RARITY[rarity]?SKIN_RARITY[rarity].name:rarity.toUpperCase())+' · '+skinOddsText(sum);
      box.appendChild(g);
    }
    const row=document.createElement('p');
    row.className='skoddsr '+rarity;
    const name=document.createElement('b');
    name.textContent=rows[i].s.name;
    const pct=document.createElement('span');
    pct.textContent=skinOddsText(rows[i].u);
    row.appendChild(name);
    row.appendChild(pct);
    box.appendChild(row);
  }
  return box;
}
function shopCrateSeq(pool, winId){
  const ids=[];
  for(let i=0;i<pool.length;i++) if(pool[i]&&pool[i].id) ids.push(pool[i].id);
  if(!ids.length) return [winId];
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return [winId];
  const seq=[], need=ids.length<2?8:18;
  let i=0;
  while(seq.length<need || seq[seq.length-1]!==winId){
    seq.push(ids[i%ids.length]);
    i++;
    if(seq.length>40){ if(seq[seq.length-1]!==winId) seq.push(winId); break; }
  }
  return seq;
}
function shopCrateDelay(i, n){
  const t=n<=1?1:i/Math.max(1,n-1);
  return 45+t*t*280;
}
function shopCrateCard(crate){
  return document.querySelector('#shoplist .skreel[data-crate="'+crate+'"]');
}
function shopCrateShow(){
  const a=shopCrateAnim; if(!a) return;
  const id=a.seq[a.i], s=skinById(id);
  const card=shopCrateCard(a.crate);
  if(!card) return;
  const cv=card.querySelector('.skstage');
  if(cv){
    cv.dataset.id=id;
    const pack=SKIN_PACK[id];
    if(pack) skinPreviewDraw(cv, pack, 0.7+(performance.now()-(shopT0||0))/1000*0.85);
  }
  const name=card.querySelector('b');
  const note=card.querySelector('.skmeta span');
  if(name) name.textContent=s?s.name:'';
  skinRarityTag(card.querySelector('.skrarity'), s);
  if(note) note.textContent=a.i>=a.seq.length-1&&s?s.blurb:'Rolling...';
}
function shopCratePlay(seq, winId, crate, line){
  const say=line||skinWonLine(skinById(winId));
  const which=crate||'rare';
  if(!seq||seq.length<2){
    shopCrateAnim=null; shopCrateLast=winId; shopCrateWhich=which;
    shopSay(say);
    shopPaint();
    return;
  }
  const gen={};
  shopCrateAnim={seq:seq, i:0, win:winId, gen:gen, timer:0, crate:which, line:say};
  shopSay('Rolling...');
  shopPaint();
  const finish=()=>{
    if(!shopCrateAnim||shopCrateAnim.gen!==gen) return;
    const done=shopCrateAnim.line||say;
    shopCrateAnim=null; shopCrateLast=winId; shopCrateWhich=which;
    shopSay(done);
    shopPaint();
  };
  const step=()=>{
    if(!shopCrateAnim||shopCrateAnim.gen!==gen) return;
    const el=$('shop');
    if(!el||!el.classList.contains('show')||shopView!=='crates'){ shopCrateHalt(); return; }
    if(shopCrateAnim.i>=seq.length-1){ shopCrateAnim.timer=setTimeout(finish, 480); return; }
    shopCrateAnim.i++;
    shopCrateShow();
    shopCrateAnim.timer=setTimeout(step, shopCrateDelay(shopCrateAnim.i, seq.length));
  };
  shopCrateShow();
  shopCrateAnim.timer=setTimeout(step, shopCrateDelay(0, seq.length));
}
function skinCratePick(pool){
  let total=0; const w=[];
  for(let i=0;i<pool.length;i++){ const n=(SKIN_RARITY[pool[i].rarity]||SKIN_RARITY.common).w; w.push(n); total+=n; }
  let x=Math.random()*total;
  for(let i=0;i<pool.length;i++){ x-=w[i]; if(x<0) return pool[i]; }
  return pool[pool.length-1];
}
function skinCrateRoll(which){
  if(shopCrateAnim) return;
  const def=skinCrateBy(which);
  const pool=skinCratePool(def);
  if(!pool.length){ shopSay('That crate is empty.'); return; }
  const cost=def.cost|0;
  if((SAVE.coins|0)<cost){ shopSay('Not enough coins.'); return; }
  const s=skinCratePick(pool);
  if(!s) return;
  const owned=skinOwnedMap();
  const dup=!!owned[s.id];
  if(typeof bankCoins==='function') bankCoins(-cost);
  else { SAVE.coins=(SAVE.coins|0)-cost; try{ saveGame(); }catch(e){} }
  let line;
  if(dup){
    const back=skinCrateRefund(cost);
    if(typeof bankCoins==='function') bankCoins(back);
    else { SAVE.coins=(SAVE.coins|0)+back; try{ saveGame(); }catch(e){} }
    line='Already owned. Refunded '+back+' coins.';
  }else{
    owned[s.id]=1; SAVE.skins=owned;
    try{ if(typeof saveGame==='function') saveGame(); }catch(e){}
    try{ if(typeof acctNoteSkins==='function') acctNoteSkins(); }catch(e){}
    line=skinWonLine(s);
  }
  shopCrateLast='';
  shopCrateWhich=def.id;
  shopCratePlay(shopCrateSeq(pool, s.id), s.id, def.id, line);
}
function skinBuy(id){
  const s=skinById(id);
  if(!s||s.crate||!(s.price>0)||skinOwnedMap()[id]) return;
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
  d.innerHTML='<canvas class="skprev" width="120" height="80" data-id="'+s.id+'" aria-hidden="true"></canvas><span class="skmeta"><b></b><i class="skrarity"></i><span></span></span>';
  d.querySelector('.skmeta b').textContent=s.name;
  skinRarityTag(d.querySelector('.skrarity'), s);
  d.querySelector('.skmeta span').textContent=s.blurb;
  const button=document.createElement('button');
  button.type='button'; button.className='skact'+(act?'':' off'); button.textContent=btn;
  if(act){ button.dataset.act=act; button.dataset.id=s.id; }
  else button.disabled=true;
  d.appendChild(button);
  return d;
}
function shopCratePanel(def){
  const rolling=!!(shopCrateAnim&&shopCrateAnim.crate===def.id);
  const busy=!!shopCrateAnim;
  const shown=rolling?skinById(shopCrateAnim.seq[shopCrateAnim.i]):(shopCrateWhich===def.id&&shopCrateLast?skinById(shopCrateLast):null);
  const d=document.createElement('div'); d.className='skcard skreel'; d.dataset.crate=def.id;
  d.innerHTML='<canvas class="skprev skstage" width="120" height="80" aria-hidden="true"></canvas><span class="skmeta"><b></b><i class="skrarity"></i><span></span></span>';
  const cv=d.querySelector('canvas');
  cv.dataset.id=shown?shown.id:def.preview;
  d.querySelector('b').textContent=shown?shown.name:def.name;
  skinRarityTag(d.querySelector('.skrarity'), shown);
  const note=d.querySelector('.skmeta span');
  if(rolling) note.textContent='Rolling...';
  else if(shown) note.textContent=shown.blurb;
  else note.textContent=def.cost+' coins. Rarer cars drop less often. A duplicate refunds '+skinCrateRefund(def.cost)+'.';
  const button=document.createElement('button');
  button.type='button';
  if(rolling||busy){
    button.className='skact off'; button.disabled=true;
    button.textContent=rolling?'ROLLING':'ROLL '+def.cost;
  }else{
    button.className='skact'; button.textContent='ROLL '+def.cost; button.dataset.act='roll'; button.dataset.crate=def.id;
  }
  d.appendChild(button);
  return d;
}
function skinIndexWhere(s){
  if(!s) return '';
  if(s.limited) return s.past?'Limited · ended':'Limited · '+s.price+' coins';
  if(s.crate) return (SKIN_LEGEND.indexOf(s.id)>=0?'Legendary crate':'Rare crate');
  if(!(s.price>0)) return 'Starter';
  return 'Shop · '+s.price+' coins';
}
function shopIndexCard(s, owned){
  const d=document.createElement('div'); d.className='skcard';
  d.innerHTML='<canvas class="skprev" width="120" height="80" data-id="'+s.id+'" aria-hidden="true"></canvas><span class="skmeta"><b></b><i class="skrarity"></i><span></span></span>';
  d.querySelector('.skmeta b').textContent=s.name;
  const tag=d.querySelector('.skrarity');
  tag.textContent=skinRarityName(s);
  tag.className='skrarity '+(s.rarity||'common');
  d.querySelector('.skmeta span').textContent=skinIndexWhere(s)+'. '+s.blurb;
  const button=document.createElement('button');
  button.type='button'; button.className='skact off'; button.disabled=true;
  button.textContent=owned?'OWNED':'NOT OWNED';
  d.appendChild(button);
  return d;
}
function shopPaint(){
  const list=$('shoplist'); if(!list) return;
  const shopEl=$('shop');
  if(shopEl) shopEl.classList.toggle('crates', shopView==='crates');
  const owned=skinOwnedMap(), eq=skinEquipped();
  $('shoptit').textContent=shopView==='skins'?'CAR SKINS':shopView==='limited'?'LIMITED SKINS':shopView==='crates'?'SKIN CRATES':shopView==='index'?'CAR INDEX':'SHOP';
  const coins=$('shopcoins');
  if(coins) coins.innerHTML='<i class="shopcoin" aria-hidden="true"></i>'+(SAVE.coins|0);
  $('shopbuytab').classList.toggle('on', shopView==='buy');
  $('shopskintab').classList.toggle('on', shopView==='skins');
  $('shoplimtab').classList.toggle('on', shopView==='limited');
  const crateTab=$('shopcratetab');
  if(crateTab) crateTab.classList.toggle('on', shopView==='crates');
  const indexTab=$('shopindextab');
  if(indexTab) indexTab.classList.toggle('on', shopView==='index');
  list.innerHTML='';
  if(shopView==='index'){
    const rank=['mythic','legendary','epic','rare','uncommon','common'];
    for(let i=0;i<rank.length;i++){
      const r=rank[i], cars=SKIN_LIST.filter(s=>(s.rarity||'common')===r);
      if(!cars.length) continue;
      const h=document.createElement('p');
      h.className='skindexh '+r;
      h.textContent=(SKIN_RARITY[r]?SKIN_RARITY[r].name:r.toUpperCase())+' · '+cars.length;
      list.appendChild(h);
      for(let k=0;k<cars.length;k++) list.appendChild(shopIndexCard(cars[k], !!owned[cars[k].id]));
    }
    shopSpinStart();
    return;
  }
  if(shopView==='crates'){
    for(let i=0;i<2;i++){
      const which=i?'legend':'rare';
      const row=document.createElement('div');
      row.className='skrow';
      row.appendChild(shopCrateOdds(skinCrateBy(which)));
      row.appendChild(shopCratePanel(skinCrateBy(which)));
      list.appendChild(row);
    }
    shopSpinStart();
    return;
  }
  const show=shopView==='skins'?SKIN_LIST.filter(s=>owned[s.id]):shopView==='limited'?SKIN_LIST.filter(s=>s.limited&&!s.past):SKIN_LIST.filter(s=>!s.limited&&!s.crate);
  if(shopView==='limited'){
    const g=document.createElement('p'); g.className='skgone'; g.textContent='GONE ON FRIDAY';
    list.appendChild(g);
  }
  for(const s of show) list.appendChild(shopCard(s, !!owned[s.id], s.id===eq));
  shopSpinStart();
}

try{
  const shopBtn=$('mshop');
  if(shopBtn) shopBtn.addEventListener('click', e=>{ e.stopPropagation(); shopOpen(); });
  $('shopback').addEventListener('click', shopClose);
  $('shopbuytab').addEventListener('click', ()=>shopShow('buy'));
  $('shopskintab').addEventListener('click', ()=>shopShow('skins'));
  $('shoplimtab').addEventListener('click', ()=>shopShow('limited'));
  $('shopcratetab').addEventListener('click', ()=>shopShow('crates'));
  const indexTab=$('shopindextab');
  if(indexTab) indexTab.addEventListener('click', ()=>shopShow('index'));
  $('shoplist').addEventListener('click', e=>{
    const b=e.target.closest('button'); if(!b||!b.dataset.act) return;
    if(b.dataset.act==='buy') skinBuy(b.dataset.id);
    else if(b.dataset.act==='equip') skinEquip(b.dataset.id);
    else if(b.dataset.act==='roll') skinCrateRoll(b.dataset.crate);
  });
  addEventListener('keydown', e=>{
    if(!$('shop').classList.contains('show')) return;
    if(e.code==='Escape'){ e.preventDefault(); e.stopPropagation(); shopClose(); }
  }, true);
}catch(e){}
