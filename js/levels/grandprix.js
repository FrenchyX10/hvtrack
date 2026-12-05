'use strict';
// Level: Grand Prix. A flat asphalt circuit: one long straight, a hairpin, and a chicane.
// The racing line is the road. Just off it is runoff, then grass, then a barrier.
const GP_V=[[-300,210,110],[300,210,80],[360,40,55],[250,-90,40],[40,-200,36],[-80,-230,34],[-210,-120,50],[-340,-10,32],[-230,70,30],[-350,150,48]];
function gpStraight(){
  let best=1e9, bi=0;
  for(let i=0;i<M;i+=8){ let b=0; for(let k=0;k<70;k+=7) b+=bendAt((i+k)%M); if(b<best){ best=b; bi=i; } }
  return bi;
}
function gpBarrier(m,sg){
  const E=[];
  for(let k=0;k<=M;k+=8){ const t=track[k%M], o=HALFW+7, x=t.x+t.tz*sg*o, z=t.z-t.tx*sg*o; E.push([x,z,hAt(x,z)]); }
  for(let k=0;k<E.length-1;k++){
    const a=E[k], b=E[k+1], h=1.15, c=((k>>1)&1)?[.82,.1,.08]:[.9,.9,.92];
    const w=.4, nx=-(b[1]-a[1]), nz=b[0]-a[0], l=Math.hypot(nx,nz)||1, ox=nx/l*w, oz=nz/l*w;
    const A0=[a[0]+ox,a[2],a[1]+oz], A1=[a[0]-ox,a[2],a[1]-oz], B0=[b[0]+ox,b[2],b[1]+oz], B1=[b[0]-ox,b[2],b[1]-oz];
    const U=v=>[v[0],v[1]+h,v[2]], o=[(a[0]+b[0])/2,a[2]+h/2,(a[1]+b[1])/2];
    m.quad(U(A0),U(A1),U(B1),U(B0),c,'up'); m.quad(A0,B0,U(B0),U(A0),c,o); m.quad(A1,U(A1),U(B1),B1,c,o); }
  wallRun(E,.5);
}

LEVELS.grandprix={
  id:'grandprix', seed:7, name:'GRAND PRIX', sub:'Keep it on the racing line!',
  loc:'Silverstone, England', flag:'gb',
  blurb:'A flat circuit with one long straight, a hairpin, and a chicane. Stay on the asphalt. The grass is slow, and the barriers are closer than they look.',
  theme:{
    skyTop:[0.28,0.48,0.86], skyHor:[0.78,0.86,0.95], fog:[0.78,0.86,0.94], fogN:160, fogF:820,
    amb:[.42,.44,.46], hemi:[.22,.24,.26], sun:[.62,.60,.54], light:[.35,.85,.4], night:false, snow:false,
    body:{yaw:1.4,y:.72,r:.03,col:[1,.97,.85]},
    road:[.22,.22,.24], roadAlt:[.18,.18,.20],
    runoff:[.45,.46,.42], runoffAlt:[.40,.42,.38],
    grass:[.34,.52,.24], grassAlt:[.40,.56,.28],
    dust:{road:[.75,.75,.72],off:[.55,.62,.36],ice:[.9,.95,1],soft:[.5,.58,.32],a:.55,sz:.8},
    map:{bg:'rgba(36,72,32,0.92)',road:'#d8d8d4',edge:'#111'}
  },
  tw:34,
  phys:{gripRoad:8.2,gripOff:6.4,gripIce:2,dragRoad:.1,dragOff:.42,dragIce:.05,maxOff:.9},
  rim:24,
  land(x,z){ return 3+1.4*Math.sin(x/240+.4)+1.1*Math.sin(z/280); },
  trackPts(){ return startNear(resampleClosed(filletLoop(GP_V.map(v=>[v[0],v[1]]),GP_V.map(v=>v[2]),10),M),0,210); },
  layout(){ return calmLayout([.06,.2,.34,.48,.62,.76,.9],[],.02,.04); },
  prepare(){
    const raw=new Float32Array(M);
    for(let i=0;i<M;i++) raw[i]=this.land(track[i].x,track[i].z);
    this.prof=smoothArr(raw,14);
  },
  profile(s){ return arrProfile(this.prof,s)+jumpsSum(s); },
  base(x,z,th,d){ const far=smooth(HALFW+2,60,d); return th*(1-far)+this.land(x,z)*far; },
  softAt(x,z,onTrack,nt){ return !onTrack&&nt&&nt.d>HALFW+12?1:0; },
  iceAt(){ return false; },
  color(c){
    const T=THEME;
    if(c.d<HALFW){
      if(c.s<0.004||c.s>0.996) return [.95,.95,.95];
      if(c.d>HALFW-2.6) return ((c.s*70)|0)&1?[.82,.1,.08]:[.92,.92,.9];
      return vnoise(c.cx*.12,c.cz*.12)>.55?T.road:T.roadAlt; }
    if(c.d<HALFW+12) return vnoise(c.cx*.05,c.cz*.05)>.5?T.runoff:T.runoffAlt;
    return vnoise(c.cx*.02,c.cz*.02)>.6?T.grassAlt:T.grass; },
  decor(m){
    gpBarrier(m,1); gpBarrier(m,-1);
    const bi=gpStraight(), yawOf=i=>Math.atan2(track[i].tx,track[i].tz);
    for(let k=6;k<62;k+=14){
      const i=(bi+k)%M, p=roadside(i,-1,20), y=hAt(p[0],p[1]), yaw=yawOf(i);
      orBox(m,p[0],p[1],20,7,y,y+6,yaw,[.74,.76,.8]);
      orBox(m,p[0],p[1],20,7,y+6,y+7.1,yaw,[.12,.28,.62]);
      rects.push([p[0],p[1],11,7]); }
    { const i=(bi+34)%M, p=roadside(i,1,22), y=hAt(p[0],p[1]), yaw=yawOf(i);
      orBox(m,p[0],p[1],58,11,y,y+5.2,yaw,[.93,.93,.95]);
      orBox(m,p[0],p[1],58,11,y+5.2,y+6.1,yaw,[.75,.08,.06]);
      rects.push([p[0],p[1],30,8]); }
    { const p=roadside((bi+6)%M,-1,34), y=hAt(p[0],p[1]);
      m.box(p[0],y+10,p[1],5,20,5,[.16,.18,.24]);
      m.em=true; m.box(p[0],y+18.5,p[1],10,3,7,[.88,.1,.08]); m.em=false;
      colliders.push([p[0],p[1],3.2]); }
    const cols=[[.12,.32,.75],[.8,.08,.08],[.12,.12,.14],[.92,.78,.12]];
    for(let n=0;n<4;n++){
      const i=(bi+16+n*8)%M, p=roadside(i,1,38), y=hAt(p[0],p[1]);
      orBox(m,p[0],p[1],10,3.2,y,y+3.1,yawOf(i),cols[n]);
      colliders.push([p[0],p[1],2.4]); }
    for(let i=0;i<M;i+=48){ const p=roadside(i,-1,12); lampPost(m,p[0],p[1],7,[.28,.28,.3],[1,.95,.7]); }
  },
  marks(m){
    for(let i=0;i<M;i++){
      markStrip(m,i,i+1,HALFW-1.35,.15,[.95,.95,.95]);
      markStrip(m,i,i+1,-(HALFW-1.35),.15,[.95,.95,.95]);
      if(i%16<8) markStrip(m,i,i+1,0,.14,[.95,.95,.95]); }
  }
};
