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
  {id:'santa',name:'SANTA',price:600,limited:1,blurb:'A red car with a Santa hat.',hex:'#c41212',stripe:'#f7f7f7',body:[.78,.06,.06],trim:[.95,.95,.95],dark:[.2,.08,.08],wing:[.96,.96,.96],light:[1,.92,.8],tail:[1,.12,.1],helm:[.75,.08,.08]},
  {id:'rudolph',name:'RUDOLPH',price:750,limited:1,blurb:'A brown car with antlers and a red nose.',hex:'#8a5a32',stripe:'#e8d2b0',body:[.48,.28,.14],trim:[.62,.4,.22],dark:[.16,.1,.06],wing:[.55,.36,.2],light:[1,.85,.6],tail:[1,.15,.08],helm:[.4,.24,.12]},
  {id:'frost',name:'FROST',price:900,limited:1,blurb:'An ice car covered in spikes.',hex:'#f4f7fb',stripe:'#8fd4ff',body:[.92,.95,.98],trim:[.75,.9,1],dark:[.55,.7,.82],wing:[.8,.92,1],light:[.7,.95,1],tail:[.45,.75,1],glow:[.65,.9,1],helm:[.85,.94,1]},
  {id:'pine',name:'PINE',price:1100,limited:1,blurb:'A car carrying a Christmas tree.',hex:'#1e8a3a',stripe:'#ffd24a',body:[.08,.42,.16],trim:[.12,.55,.22],dark:[.05,.14,.08],wing:[.1,.28,.12],light:[1,.86,.3],tail:[.9,.15,.18],glow:[1,.8,.2]},
  {id:'cocoa',name:'COCOA',price:1000,limited:1,blurb:'A brown car with a mug on the roof.',hex:'#a56a3a',stripe:'#fff8ee',body:[.55,.32,.16],trim:[.96,.94,.9],dark:[.28,.14,.08],wing:[.95,.93,.88],light:[1,.7,.55],tail:[.85,.3,.2],helm:[.45,.26,.14]},
  {id:'noel',name:'NOEL',price:1400,limited:1,blurb:'A red car piled with presents.',hex:'#14224a',stripe:'#ffd056',body:[.08,.12,.28],trim:[.95,.78,.28],dark:[.04,.06,.12],wing:[.12,.28,.16],light:[1,.25,.28],tail:[.25,.75,.32],glow:[1,.82,.3]}
];
const SKIN_CRATE_COST=250;
const SKIN_CRATE=['royal','phantom','solar','santa','rudolph','frost','cocoa','pine','noel'];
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

let shopView='buy', shopCrateLast='';
function shopSay(t){ const el=$('shopstat'); if(el) el.textContent=t||''; }
function shopOpen(){
  try{ if(typeof casinoClose==='function') casinoClose(); }catch(e){}
  const el=$('shop'); if(!el) return;
  el.classList.add('show'); shopView='buy'; shopCrateLast=''; shopSay(''); shopPaint();
}
function shopClose(){ shopSpinOn=false; shopCrateLast=''; const el=$('shop'); if(el) el.classList.remove('show'); }
function shopShow(view){
  shopView=view==='skins'?'skins':view==='limited'?'limited':view==='crates'?'crates':'buy';
  if(shopView!=='crates') shopCrateLast='';
  shopSay(''); shopPaint();
}
function shopCrateLeft(){
  const owned=skinOwnedMap(), left=[];
  for(let i=0;i<SKIN_CRATE.length;i++){ const s=skinById(SKIN_CRATE[i]); if(s&&!owned[s.id]) left.push(s); }
  return left;
}
function skinCrateRoll(){
  const left=shopCrateLeft();
  if(!left.length){ shopSay('You already own every rare skin.'); shopPaint(); return; }
  if((SAVE.coins|0)<SKIN_CRATE_COST){ shopSay('Not enough coins.'); return; }
  const s=left[Math.floor(Math.random()*left.length)];
  if(typeof bankCoins==='function') bankCoins(-SKIN_CRATE_COST);
  else { SAVE.coins=(SAVE.coins|0)-SKIN_CRATE_COST; try{ saveGame(); }catch(e){} }
  const m=skinOwnedMap(); m[s.id]=1; SAVE.skins=m;
  try{ if(typeof saveGame==='function') saveGame(); }catch(e){}
  try{ if(typeof acctNoteSkins==='function') acctNoteSkins(); }catch(e){}
  shopCrateLast=s.id;
  shopSay(s.name+' is yours.');
  shopPaint();
}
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
function shopCratePanel(){
  const left=shopCrateLeft();
  const d=document.createElement('div'); d.className='skcard';
  d.innerHTML='<span class="skmeta"><b></b><span></span></span>';
  d.querySelector('.skmeta b').textContent='RARE CRATE';
  d.querySelector('.skmeta span').textContent=left.length?'250 coins for one rare car you do not own.':'You already own every rare skin.';
  const button=document.createElement('button');
  button.type='button'; button.className='skact'+(left.length?'':' off');
  button.textContent=left.length?'ROLL 250':'NONE LEFT';
  if(left.length) button.dataset.act='roll';
  else button.disabled=true;
  d.appendChild(button);
  return d;
}
function shopCratePrize(s){
  const d=document.createElement('div'); d.className='skcard';
  d.innerHTML='<canvas class="skprev" width="120" height="80" aria-hidden="true"></canvas><span class="skmeta"><b></b><span></span></span>';
  d.querySelector('canvas').dataset.id=s.id;
  d.querySelector('.skmeta b').textContent=s.name;
  d.querySelector('.skmeta span').textContent=s.blurb;
  const button=document.createElement('button');
  button.type='button'; button.className='skact off'; button.disabled=true; button.textContent='WON';
  d.appendChild(button);
  return d;
}
function shopPaint(){
  const list=$('shoplist'); if(!list) return;
  const owned=skinOwnedMap(), eq=skinEquipped();
  $('shoptit').textContent=shopView==='skins'?'CAR SKINS':shopView==='limited'?'LIMITED SKINS':shopView==='crates'?'SKIN CRATES':'SHOP';
  const coins=$('shopcoins');
  if(coins) coins.innerHTML='<i class="shopcoin" aria-hidden="true"></i>'+(SAVE.coins|0);
  $('shopbuytab').classList.toggle('on', shopView==='buy');
  $('shopskintab').classList.toggle('on', shopView==='skins');
  $('shoplimtab').classList.toggle('on', shopView==='limited');
  const crateTab=$('shopcratetab');
  if(crateTab) crateTab.classList.toggle('on', shopView==='crates');
  list.innerHTML='';
  if(shopView==='crates'){
    list.appendChild(shopCratePanel());
    const won=skinById(shopCrateLast);
    if(won&&owned[won.id]) list.appendChild(shopCratePrize(won));
    shopSpinStart();
    return;
  }
  const show=shopView==='skins'?SKIN_LIST.filter(s=>owned[s.id]):shopView==='limited'?SKIN_LIST.filter(s=>s.limited):SKIN_LIST.filter(s=>!s.limited);
  if(shopView==='limited'){
    const g=document.createElement('p'); g.className='skgone'; g.textContent='GONE DECEMBER 20TH';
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
  $('shoplist').addEventListener('click', e=>{
    const b=e.target.closest('button'); if(!b||!b.dataset.act) return;
    if(b.dataset.act==='buy') skinBuy(b.dataset.id);
    else if(b.dataset.act==='equip') skinEquip(b.dataset.id);
    else if(b.dataset.act==='roll') skinCrateRoll();
  });
  addEventListener('keydown', e=>{
    if(!$('shop').classList.contains('show')) return;
    if(e.code==='Escape'){ e.preventDefault(); e.stopPropagation(); shopClose(); }
  }, true);
}catch(e){}
