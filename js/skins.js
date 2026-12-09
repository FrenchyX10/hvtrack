'use strict';
// Car shop. Each skin is its own shape. The driving does not change. Classic stays the red buggy.
// A signed-in player's owned cars and the equipped one are stored on the account. Guest cars stay on this device.
// Limited cars can be bought through December 20, 2026. After that they stay owned, but the shop will not sell them.
const SKIN_END=new Date(2026,11,21).getTime();
const SKIN_LIST=[
  {id:'stock',name:'CLASSIC',price:0,blurb:'The red buggy.',hex:'#d11714',stripe:'#1c1c20',body:[.82,.09,.08],trim:[.90,.16,.12],dark:[.14,.14,.16],wing:[.95,.95,.95],light:[1,.95,.7],tail:[1,.12,.1]},
  {id:'midnight',name:'MIDNIGHT',price:80,blurb:'A low black wedge with a purple glow.',hex:'#16161c',stripe:'#b44cff',body:[.08,.08,.1],trim:[.16,.1,.22],dark:[.05,.05,.07],wing:[.72,.72,.78],light:[.72,.35,1],tail:[.55,.2,1],glow:[.62,.28,1]},
  {id:'volt',name:'VOLT',price:120,blurb:'A yellow van with a lightning bolt.',hex:'#f2d21a',stripe:'#14e0d0',body:[.95,.82,.08],trim:[.2,.85,.8],dark:[.1,.12,.12],wing:[.1,.12,.14],light:[.4,1,.95],tail:[.1,.9,.85],glow:[.3,1,.9]},
  {id:'tidal',name:'TIDAL',price:160,blurb:'A blue boat with a white cabin.',hex:'#1a4fd0',stripe:'#f4f7ff',body:[.1,.28,.78],trim:[.2,.45,.95],dark:[.08,.1,.16],wing:[.92,.95,1],light:[.75,.9,1],tail:[.35,.6,1],glow:[.55,.75,1]},
  {id:'ember',name:'EMBER',price:220,blurb:'An orange car with flames at the back.',hex:'#e25a12',stripe:'#2a120c',body:[.86,.28,.06],trim:[.55,.12,.04],dark:[.12,.07,.05],wing:[.16,.1,.08],light:[1,.72,.3],tail:[1,.25,.05],glow:[1,.45,.1]},
  {id:'royal',name:'ROYAL',price:300,blurb:'A purple limo with a gold crown.',hex:'#6a28b8',stripe:'#ffd056',body:[.4,.12,.7],trim:[.95,.78,.28],dark:[.1,.08,.14],wing:[.95,.8,.3],light:[1,.9,.55],tail:[.7,.3,1],glow:[1,.82,.35]},
  {id:'phantom',name:'PHANTOM',price:380,blurb:'A low ghost with a pale shroud.',hex:'#2a3140',stripe:'#3ec0ff',body:[.16,.18,.24],trim:[.22,.55,.85],dark:[.08,.09,.11],wing:[.7,.78,.88],light:[.45,.8,1],tail:[.2,.45,.8],glow:[.35,.7,1]},
  {id:'solar',name:'SOLAR',price:480,blurb:'A gold sun riding on a sled.',hex:'#e6b21a',stripe:'#fff4c4',body:[.9,.7,.12],trim:[1,.9,.55],dark:[.2,.14,.05],wing:[.98,.96,.9],light:[1,.9,.5],tail:[1,.55,.1],glow:[1,.8,.3],helm:[.35,.22,.08]},
  {id:'santa',name:'SANTA',price:100,limited:1,blurb:'A red sleigh with white fur.',hex:'#c41212',stripe:'#f7f7f7',body:[.78,.06,.06],trim:[.95,.95,.95],dark:[.2,.08,.08],wing:[.96,.96,.96],light:[1,.92,.8],tail:[1,.12,.1],helm:[.75,.08,.08]},
  {id:'rudolph',name:'RUDOLPH',price:140,limited:1,blurb:'A reindeer with antlers and a red nose.',hex:'#8a5a32',stripe:'#e8d2b0',body:[.48,.28,.14],trim:[.62,.4,.22],dark:[.16,.1,.06],wing:[.55,.36,.2],light:[1,.85,.6],tail:[1,.15,.08],helm:[.4,.24,.12]},
  {id:'frost',name:'FROST',price:180,limited:1,blurb:'An ice car covered in spikes.',hex:'#f4f7fb',stripe:'#8fd4ff',body:[.92,.95,.98],trim:[.75,.9,1],dark:[.55,.7,.82],wing:[.8,.92,1],light:[.7,.95,1],tail:[.45,.75,1],glow:[.65,.9,1],helm:[.85,.94,1]},
  {id:'pine',name:'PINE',price:220,limited:1,blurb:'A Christmas tree on wheels.',hex:'#1e8a3a',stripe:'#ffd24a',body:[.08,.42,.16],trim:[.12,.55,.22],dark:[.05,.14,.08],wing:[.1,.28,.12],light:[1,.86,.3],tail:[.9,.15,.18],glow:[1,.8,.2]},
  {id:'cocoa',name:'COCOA',price:200,limited:1,blurb:'A mug of hot cocoa.',hex:'#a56a3a',stripe:'#fff8ee',body:[.55,.32,.16],trim:[.96,.94,.9],dark:[.28,.14,.08],wing:[.95,.93,.88],light:[1,.7,.55],tail:[.85,.3,.2],helm:[.45,.26,.14]},
  {id:'noel',name:'NOEL',price:280,limited:1,blurb:'A stack of wrapped presents.',hex:'#14224a',stripe:'#ffd056',body:[.08,.12,.28],trim:[.95,.78,.28],dark:[.04,.06,.12],wing:[.12,.28,.16],light:[1,.25,.28],tail:[.25,.75,.32],glow:[1,.82,.3]}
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
  const k=[.05,.05,.07], glass=[.32,.16,.48], steel=[.72,.74,.8], p=[.78,.32,1];
  m.box(0,.54,-.05,1.48,.24,3.55,k);
  m.box(0,.6,1.25,1.12,.16,.9,k);
  m.box(0,.54,1.82,.52,.12,.42,k);
  m.box(0,.9,-.2,1.12,.38,1.35,glass);
  m.box(0,1.12,-.08,.62,.1,.8,[.55,.32,.75]);
  m.box(0,.74,-1.35,1.38,.22,.9,k);
  m.box(-.82,.72,0,.22,.18,.7,[.1,.08,.14]);
  m.box(0,.4,1.88,1.3,.06,.24,k);
  m.box(0,1.5,-1.78,2.15,.1,.46,steel);
  m.box(-.62,1.16,-1.74,.1,.58,.14,k);
  m.box(.62,1.16,-1.74,.1,.58,.14,k);
  m.box(0,.72,.2,.12,.05,2.5,[.42,.16,.62]);
  m.box(-.42,.64,1.78,.46,.12,.18,[.16,.16,.2]);
  m.box(.42,.64,1.78,.46,.12,.18,[.16,.16,.2]);
  m.em=true;
  m.box(-.7,.36,-.05,.1,.1,2.35,p);
  m.box(.7,.36,-.05,.1,.1,2.35,p);
  m.box(-.42,.66,1.9,.38,.08,.06,p);
  m.box(.42,.66,1.9,.38,.08,.06,p);
  m.box(0,.72,-1.98,1.45,.1,.06,p);
  m.em=false;
}
function skinVolt(m){
  skinAxles(m);
  const y=[.98,.8,.05], c=[.45,1,.92], d=[.08,.09,.1], win=[.12,.42,.5];
  m.box(0,.5,.05,1.4,.14,3.3,d);
  m.box(0,1.12,-.08,1.55,1.12,2.45,y);
  m.box(0,.82,1.42,1.32,.48,.78,y);
  m.box(0,.62,1.92,1.28,.2,.28,d);
  m.box(0,1.4,-.12,1.28,.46,1.85,win);
  m.box(0,1.76,-.12,1.42,.16,2.15,[.99,.9,.32]);
  m.box(0,.78,1.72,.7,.22,.1,d);
  m.em=true;
  m.box(.32,1.98,.42,.66,.3,.34,c);
  m.box(-.08,1.98,-.02,.66,.3,.34,c);
  m.box(-.46,1.98,-.48,.66,.3,.34,c);
  m.box(-1.02,1.42,.38,.34,.58,.44,c);
  m.box(-1.02,1.0,-.06,.34,.5,.42,c);
  m.box(-1.02,.7,-.32,.32,.42,.36,c);
  m.box(0,.84,2.02,1.22,.18,.08,c);
  m.box(-.38,.95,-1.38,.26,.16,.06,c);
  m.box(.38,.95,-1.38,.26,.16,.06,c);
  m.em=false;
}
function skinTidal(m){
  skinAxles(m);
  const b=[.06,.22,.58], b2=[.14,.4,.88], w=[.95,.97,1], sail=[.93,.97,1], wood=[.42,.24,.12], flag=[.92,.14,.16];
  m.box(0,.62,-.45,1.5,.44,2.15,b);
  m.box(0,.7,.55,1.15,.34,1.0,b2);
  m.box(0,.74,1.22,.62,.24,.48,b);
  m.box(0,.76,1.62,.26,.14,.3,b2);
  m.box(0,.48,-.1,1.48,.1,2.4,w);
  m.box(0,1.12,-.62,1.02,.58,1.05,w);
  m.box(0,1.14,-.6,.86,.26,.82,[.2,.48,.75]);
  m.box(0,1.44,-.62,.95,.12,1.12,b2);
  m.box(0,2.2,.18,.1,1.7,.1,wood);
  m.box(-.38,2.05,.3,1.1,1.4,.16,sail);
  m.box(-.28,1.38,.3,.82,.08,.1,wood);
  m.box(-.2,2.88,.3,.46,.2,.08,flag);
  m.box(-.9,.8,.05,.16,.26,1.05,[.55,.85,1]);
  m.box(.9,.76,-.1,.16,.22,.9,[.4,.72,.98]);
  m.em=true;
  m.box(-.28,1.2,.08,.2,.18,.06,[.85,.96,1]);
  m.box(.28,1.2,.08,.2,.18,.06,[.85,.96,1]);
  m.box(0,.78,1.8,.5,.12,.06,[.9,.98,1]);
  m.box(0,.7,-1.65,.4,.12,.08,[1,.86,.45]);
  m.em=false;
}
function skinEmber(m){
  skinAxles(m);
  const o=[.95,.34,.04], d=[.12,.05,.03], hot=[1,.42,.06];
  m.box(0,.54,0,1.42,.2,3.25,d);
  m.box(0,.88,-.15,1.55,.5,2.45,o);
  m.box(0,.74,1.28,.9,.28,.8,d);
  m.box(0,1.08,-.2,.85,.18,.65,d);
  m.box(0,1.42,-1.55,1.7,.08,.36,d);
  m.box(-.48,1.16,-1.5,.08,.44,.12,d);
  m.box(.48,1.16,-1.5,.08,.44,.12,d);
  m.box(-.92,.88,.02,.22,.16,.4,d);
  m.em=true;
  m.cone(-.38,1.12,-1.55,.34,1.45,6,hot);
  m.cone(.4,1.08,-1.58,.28,1.2,6,[1,.62,.08]);
  m.cone(0,1.22,-1.42,.18,.95,5,[1,.95,.5]);
  m.cone(-.98,.98,.2,.22,.8,5,hot);
  m.cone(-.82,1.05,-.05,.14,.5,5,[1,.9,.35]);
  m.cone(0,1.16,.45,.15,.48,5,[1,.75,.15]);
  m.box(-.4,.76,1.85,.3,.1,.06,[1,.82,.3]);
  m.box(.4,.76,1.85,.3,.1,.06,[1,.82,.3]);
  m.em=false;
}
function skinRoyal(m){
  skinAxles(m);
  const p=[.46,.12,.72], g=[.98,.8,.28], d=[.07,.05,.1];
  m.box(0,.52,-.05,1.42,.16,3.7,d);
  m.box(0,.88,-.08,1.55,.54,3.4,p);
  m.box(0,1.2,-.08,1.4,.08,3.2,g);
  m.box(-.84,1.02,0,.16,.18,1.1,g);
  m.box(.84,1.02,0,.16,.18,1.1,g);
  m.box(0,1.36,-.12,1.28,.4,2.05,p);
  m.box(0,1.4,-.1,1.12,.22,1.7,[.82,.68,1]);
  m.box(0,.64,1.88,1.35,.14,.14,g);
  m.box(0,1.68,-.12,1.2,.16,.78,g);
  m.cone(-.5,1.74,-.12,.16,.55,5,g);
  m.cone(-.25,1.74,-.12,.14,.38,5,g);
  m.cone(0,1.74,-.12,.18,.82,6,g);
  m.cone(.25,1.74,-.12,.14,.38,5,g);
  m.cone(.5,1.74,-.12,.16,.55,5,g);
  m.em=true;
  m.box(0,2.15,.08,.16,.16,.08,[.9,.35,1]);
  m.box(-.42,.8,1.95,.34,.12,.06,g);
  m.box(.42,.8,1.95,.34,.12,.06,g);
  m.box(0,.72,-1.95,1.15,.1,.06,[.8,.4,1]);
  m.em=false;
}
function skinPhantom(m){
  skinAxles(m);
  const k=[.09,.1,.14], g=[.9,.94,.98], g2=[.68,.76,.84], b=[.4,.88,1];
  m.box(0,.5,.1,1.5,.16,3.25,k);
  m.box(0,.66,.2,1.25,.2,2.2,k);
  m.box(0,1.15,0,1.25,.95,.85,g);
  m.box(0,1.72,-.02,.78,.55,.55,g2);
  m.cone(0,1.95,-.02,.4,.58,6,g);
  m.box(0,1.3,-.28,.55,1.05,.16,g2);
  m.box(-.72,1.15,.05,.3,.75,.24,g);
  m.box(-.62,.52,.2,.24,.48,.18,g);
  m.box(-.32,.46,-.35,.2,.4,.16,g2);
  m.box(.58,.5,.05,.22,.42,.16,g);
  m.em=true;
  m.box(-.24,1.55,.52,.36,.2,.08,b);
  m.box(.24,1.55,.52,.36,.2,.08,b);
  m.box(0,1.34,.46,.24,.07,.05,b);
  m.box(0,.52,-1.6,.95,.12,.45,b);
  m.em=false;
}
function skinSolar(m){
  skinAxles(m);
  const g=[.96,.74,.12], a=[1,.9,.48], d=[.22,.13,.04], hot=[1,.98,.75];
  m.box(0,.5,.15,1.15,.14,2.65,d);
  m.box(-.52,.4,0,.1,.08,2.35,d);
  m.box(.52,.4,0,.1,.08,2.35,d);
  m.box(0,.64,1.25,.85,.18,.4,g);
  skinCylY(m,0,1.32,-.05,.64,.4,10,g);
  m.cone(0,1.5,-.05,.52,.48,8,a);
  m.cone(0,1.14,-.05,.52,-.36,8,g);
  m.box(0,2.12,-.05,.22,.55,.18,a);
  m.box(-1.12,1.32,-.05,.72,.24,.18,a);
  m.box(1.12,1.32,-.05,.72,.24,.18,a);
  m.box(0,1.32,.62,.22,.24,.55,a);
  m.box(0,1.32,-.7,.22,.22,.5,a);
  m.box(-.62,1.82,-.05,.5,.18,.16,a);
  m.box(.62,1.82,-.05,.5,.18,.16,a);
  m.box(-.55,.95,-.05,.42,.16,.14,a);
  m.box(.55,.95,-.05,.42,.16,.14,a);
  m.em=true;
  skinCylY(m,0,1.32,.2,.24,.16,6,hot);
  m.box(-.32,.7,1.5,.28,.1,.06,a);
  m.box(.32,.7,1.5,.28,.1,.06,a);
  m.em=false;
}
function skinSanta(m){
  skinAxles(m);
  const r=[.84,.05,.06], w=[.99,.99,.99], d=[.14,.04,.05], gold=[1,.84,.3], sack=[.46,.24,.13];
  m.box(-.64,.18,.05,.14,.12,3.35,d);
  m.box(.64,.18,.05,.14,.12,3.35,d);
  m.box(-.64,.48,1.55,.14,.52,.14,d);
  m.box(.64,.48,1.55,.14,.52,.14,d);
  m.box(-.64,.74,1.9,.22,.2,.36,gold);
  m.box(.64,.74,1.9,.22,.2,.36,gold);
  m.box(0,.86,-.08,1.46,.62,2.2,r);
  m.box(0,1.22,.98,1.34,.58,.5,r);
  m.box(0,1.22,-.05,1.52,.26,2.3,w);
  m.box(0,.78,1.12,1.48,.22,.2,w);
  m.box(0,.98,1.28,.9,.42,.3,w);
  m.box(0,1.12,-1.25,1.08,.95,.9,sack);
  m.box(-.3,1.58,-1.05,.3,.3,.3,[.1,.52,.22]);
  m.box(.28,1.62,-1.32,.28,.28,.28,[.88,.1,.12]);
  m.box(0,1.55,-1.48,.26,.26,.26,gold);
  m.box(-.08,1.5,-1.22,.24,.24,.24,[.25,.45,.9]);
  m.box(-.62,1.22,-1.18,.24,.46,.24,[.9,.12,.14]);
  m.box(-.22,1.34,.88,.78,.16,.62,w);
  m.cone(-.32,1.38,.84,.42,1.05,6,r);
  m.box(-.32,2.5,.84,.32,.26,.32,w);
  m.box(-.58,1.38,.32,.28,.14,.2,[.1,.5,.22]);
  m.box(-.4,1.42,.4,.18,.14,.16,[.14,.58,.24]);
  m.em=true;
  m.box(0,.8,1.62,.4,.24,.16,gold);
  m.box(-.64,.58,1.72,.18,.18,.14,gold);
  m.box(.64,.58,1.72,.18,.18,.14,gold);
  m.box(-.46,1.42,.5,.16,.16,.12,[1,.16,.12]);
  m.em=false;
}
function skinRudolph(m){
  skinAxles(m);
  const b=[.56,.32,.16], lt=[.72,.48,.28], dk=[.22,.12,.05];
  m.box(0,.84,-.4,1.42,.72,1.95,b);
  m.box(0,.58,-.35,1.18,.22,1.5,lt);
  m.box(0,.98,-1.48,.4,.32,.3,[.97,.95,.9]);
  m.box(0,1.16,.58,.64,.5,.72,b);
  m.box(0,1.1,.82,.78,.2,.26,[.82,.08,.1]);
  m.box(0,1.42,1.35,1.02,.66,.72,b);
  m.box(0,1.32,1.58,.62,.32,.22,lt);
  m.box(-.4,1.84,1.2,.24,.42,.16,lt);
  m.box(.4,1.84,1.2,.24,.42,.16,lt);
  m.box(-.3,2.12,1.2,.16,.66,.16,dk);
  m.box(.3,2.12,1.2,.16,.66,.16,dk);
  m.box(-.66,2.4,1.2,.82,.16,.16,dk);
  m.box(.66,2.4,1.2,.82,.16,.16,dk);
  m.box(-.98,2.64,1.2,.16,.38,.16,dk);
  m.box(.98,2.64,1.2,.16,.38,.16,dk);
  m.box(-.48,2.58,1.24,.14,.32,.12,dk);
  m.box(.48,2.58,1.24,.14,.32,.12,dk);
  m.box(-.16,2.55,1.24,.12,.26,.1,dk);
  m.box(.16,2.55,1.24,.12,.26,.1,dk);
  m.box(-.26,1.52,1.7,.16,.16,.08,[.05,.04,.04]);
  m.box(.26,1.52,1.7,.16,.16,.08,[.05,.04,.04]);
  m.em=true;
  m.box(0,1.26,1.86,.56,.42,.3,[1,.05,.04]);
  m.box(0,1.26,2.02,.3,.26,.14,[1,.5,.28]);
  m.box(0,1.04,.86,.2,.16,.1,[1,.86,.34]);
  m.box(-.24,1.12,.96,.14,.14,.08,[1,.86,.34]);
  m.box(.24,1.12,.96,.14,.14,.08,[1,.86,.34]);
  m.em=false;
}
function skinFrost(m){
  skinAxles(m);
  const ice=[.97,.99,1], mid=[.58,.82,1], body=[.22,.48,.78], deep=[.4,.7,.95];
  m.box(0,.62,.05,1.32,.28,2.35,body);
  m.box(0,.78,.15,.9,.16,1.2,deep);
  m.cone(0,.88,0,.44,1.8,8,ice);
  m.cone(-.5,.8,.28,.3,1.35,6,mid);
  m.cone(.52,.78,-.4,.32,1.45,6,ice);
  m.cone(-.18,.76,-.78,.24,1.05,5,ice);
  m.cone(.28,.76,.95,.26,1.1,5,mid);
  m.cone(-1.02,.98,.02,.22,.95,5,ice);
  m.cone(-.82,.92,.42,.16,.7,5,mid);
  m.cone(.95,.9,-.15,.16,.6,4,ice);
  m.cone(-.95,.72,.16,.15,-.62,4,ice);
  m.cone(-.95,.7,-.2,.12,-.5,4,mid);
  m.cone(-.78,.68,.38,.1,-.42,4,ice);
  m.cone(.98,.7,0,.12,-.55,4,ice);
  m.em=true;
  m.box(0,1.25,0,.18,1.05,.18,[.45,1,1]);
  m.box(-.32,.76,1.52,.3,.12,.08,ice);
  m.box(.32,.76,1.52,.3,.12,.08,ice);
  m.box(0,.68,-1.28,.9,.12,.08,mid);
  m.em=false;
}
function skinPine(m){
  skinAxles(m);
  const wood=[.42,.22,.1], g1=[.04,.32,.11], g2=[.08,.48,.16], g3=[.2,.62,.24], gold=[1,.88,.34];
  m.box(0,.48,0,1.28,.14,2.5,wood);
  m.box(0,.66,0,1.12,.2,1.15,[.78,.08,.12]);
  m.box(0,.66,0,1.18,.06,1.2,gold);
  m.box(0,.9,0,.32,.55,.32,wood);
  m.box(-.32,.72,.42,.3,.26,.3,[.82,.1,.12]);
  m.box(.3,.68,.28,.24,.22,.24,[.15,.38,.72]);
  m.cone(0,1.05,0,.86,1.02,8,g1);
  m.cone(0,1.85,0,.6,.84,7,g2);
  m.cone(0,2.48,0,.38,.7,6,g3);
  m.cone(0,3.05,0,.2,.46,5,gold);
  m.box(0,3.52,0,.74,.12,.12,gold);
  m.box(0,3.52,0,.12,.12,.66,gold);
  m.em=true;
  m.box(-.48,1.48,.36,.24,.24,.24,[1,.14,.16]);
  m.box(.36,1.4,-.32,.2,.2,.2,gold);
  m.box(-.1,1.55,-.42,.18,.18,.18,[.35,.6,1]);
  m.box(.22,2.08,.32,.2,.2,.2,[1,.25,.28]);
  m.box(-.28,2.18,-.08,.16,.16,.16,gold);
  m.box(.06,2.55,.16,.16,.16,.16,[.45,.7,1]);
  m.box(-.16,2.52,-.14,.14,.14,.14,[1,.2,.24]);
  m.box(.14,2.85,.08,.12,.12,.12,gold);
  m.box(-.28,.58,1.15,.2,.12,.08,[1,.9,.4]);
  m.box(.28,.58,1.15,.2,.12,.08,[1,.22,.22]);
  m.em=false;
}
function skinCocoa(m){
  skinAxles(m);
  const mug=[.58,.3,.15], rim=[.99,.98,.96], cocoa=[.32,.12,.06], cream=[.99,.98,.96], board=[.3,.14,.07], handle=[.86,.56,.32], cane=[.95,.1,.12];
  m.box(0,.46,0,1.2,.12,2.15,board);
  skinCylY(m,0,1.38,0,.6,1.55,10,mug);
  skinCylY(m,0,2.18,0,.72,.16,10,rim);
  m.box(-1.16,1.42,0,.28,1.05,.24,handle);
  m.box(-.8,1.92,0,.58,.2,.24,handle);
  m.box(-.8,.94,0,.58,.2,.24,handle);
  skinCylY(m,0,2.02,0,.46,.12,8,cocoa);
  m.cone(-.16,2.12,.12,.38,.4,6,cream);
  m.cone(.22,2.1,-.08,.28,.28,5,cream);
  m.cone(-.02,2.18,.22,.24,.32,5,cream);
  m.box(-.46,1.82,.4,.18,.55,.16,cream);
  m.box(-.52,1.5,.32,.14,.32,.14,cream);
  m.box(-.2,2.32,.16,.24,.16,.18,cream);
  m.box(.18,2.24,-.02,.2,.14,.16,[1,.88,.9]);
  m.box(.04,2.28,.04,.16,.08,.32,[.55,.28,.12]);
  m.box(-.12,2.48,.14,.12,.42,.12,cane);
  m.box(-.12,2.62,.14,.14,.16,.14,rim);
  m.box(-.28,2.74,.14,.36,.12,.12,cane);
  m.em=true;
  m.box(-.28,2.62,.22,.2,.38,.16,[.94,.96,1]);
  m.box(.12,2.82,-.04,.16,.36,.14,[.82,.88,.96]);
  m.box(-.08,2.55,.2,.12,.14,.1,[1,.95,.8]);
  m.em=false;
}
function skinNoel(m){
  skinAxles(m);
  const gold=[1,.84,.32], red=[.9,.08,.12], green=[.12,.55,.28], blue=[.1,.16,.46], wood=[.32,.16,.08], tag=[.98,.95,.88], cane=[.96,.1,.12], white=[.98,.98,.98];
  m.box(0,.48,.05,1.4,.12,2.9,wood);
  m.box(0,1.02,-.02,1.45,.95,1.5,blue);
  m.box(0,1.02,-.02,.22,1.02,1.58,gold);
  m.box(0,1.02,-.02,1.52,.18,.22,red);
  m.box(-.32,1.58,.48,.36,.28,.2,gold);
  m.box(.32,1.58,.48,.36,.28,.2,gold);
  m.cone(0,1.54,.48,.18,.42,5,gold);
  m.box(-.4,1.72,-.28,.82,.55,.74,red);
  m.box(-.4,1.72,-.28,.14,.6,.8,green);
  m.box(-.4,1.72,-.28,.88,.14,.14,gold);
  m.box(-.62,2.08,-.28,.3,.2,.18,gold);
  m.box(-.18,2.08,-.28,.3,.2,.18,gold);
  m.cone(-.4,2.04,-.28,.14,.32,5,red);
  m.box(.38,1.78,.18,.58,.48,.55,green);
  m.box(.38,1.78,.18,.12,.52,.6,red);
  m.box(.38,1.78,.18,.64,.12,.12,gold);
  m.box(.2,2.1,.18,.26,.18,.16,gold);
  m.box(.56,2.1,.18,.26,.18,.16,gold);
  m.cone(.38,2.06,.18,.14,.34,5,gold);
  m.box(.05,2.15,-.05,.4,.32,.4,[.85,.12,.55]);
  m.box(.05,2.15,-.05,.08,.36,.44,gold);
  m.cone(.05,2.32,-.05,.12,.26,5,gold);
  m.box(-1.02,1.45,.22,.2,1.55,.2,cane);
  m.box(-1.02,1.15,.22,.24,.28,.24,white);
  m.box(-1.02,1.7,.22,.24,.26,.24,white);
  m.box(-.78,2.22,.22,.55,.16,.16,cane);
  m.box(-.58,2.08,.22,.16,.22,.16,white);
  m.box(0,1.15,.78,.32,.22,.05,tag);
  m.em=true;
  m.box(-.32,1.58,.6,.14,.14,.08,gold);
  m.box(.32,1.58,.6,.14,.14,.08,gold);
  m.box(0,1.35,.78,.12,.12,.06,[1,.25,.3]);
  m.em=false;
}
const SKIN_SHAPE={midnight:skinMidnight,volt:skinVolt,tidal:skinTidal,ember:skinEmber,royal:skinRoyal,phantom:skinPhantom,solar:skinSolar,santa:skinSanta,rudolph:skinRudolph,frost:skinFrost,pine:skinPine,cocoa:skinCocoa,noel:skinNoel};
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
try{ for(const s of SKIN_LIST) SKIN_PACK[s.id]=skinPackOf(s.id); }catch(e){}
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

let shopView='buy';
function shopSay(t){ const el=$('shopstat'); if(el) el.textContent=t||''; }
function shopOpen(){
  const el=$('shop'); if(!el) return;
  el.classList.add('show'); shopView='buy'; shopSay(''); shopPaint();
}
function shopClose(){ shopSpinOn=false; const el=$('shop'); if(el) el.classList.remove('show'); }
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
  d.innerHTML='<canvas class="skprev" width="120" height="80" data-id="'+s.id+'" aria-hidden="true"></canvas><span class="skmeta"><b></b><span></span></span>';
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
  shopSpinStart();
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
