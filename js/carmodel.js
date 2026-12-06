'use strict';
// The buggy model (also used for the AI cars, in other colours) and its wheel.
function buildCarMesh(body){
  const m=new Mesh(), red=body||[.82,.09,.08], dark=[.14,.14,.16], white=[.95,.95,.95], skin=[.9,.7,.5];
  m.box(0,.75,0,1.9,.5,3.8,red);
  m.box(0,1.0,1.25,1.6,.35,1.3,[Math.min(1,red[0]*1.1),Math.min(1,red[1]*1.1),Math.min(1,red[2]*1.1)]);
  m.box(0,.55,0,1.5,.3,3.4,dark);
  m.box(0,1.25,-.45,1.2,.2,1.3,dark);               // seat
  m.box(0,1.75,-.5,.5,.5,.5,skin);                  // head
  m.box(0,1.95,-.5,.62,.28,.62,white);              // helmet
  for(const sx of [-.75,.75]) for(const sz of [.3,-1.0]) m.box(sx,1.55,sz,.12,1.2,.12,dark); // cage posts
  m.box(0,2.15,-.35,1.7,.12,1.5,dark);              // cage roof
  m.box(0,1.8,-1.85,2.0,.1,.6,white);               // wing
  for(const sx of [-.6,.6]) m.box(sx,1.35,-1.8,.1,.9,.1,dark);
  m.box(0,.55,2.05,2.1,.25,.35,dark);               // bumper
  m.em=true;                                        // lights
  for(const sx of [-.6,.6]){ m.box(sx,.95,1.93,.4,.22,.1,[1,.95,.7]); m.box(sx,.85,-1.93,.4,.18,.1,[1,.12,.1]); }
  m.em=false;
  return m;
}
// Multiplayer F80 body only. Its own smaller wheels are F80_WHEELS. No badges.
function buildF80Mesh(){
  const m=new Mesh(), red=[.77,.05,.06], deep=[.50,.03,.04], black=[.07,.07,.08], carbon=[.13,.13,.14], glass=[.22,.34,.42];
  m.box(0,.62,.15,1.55,.36,3.15,red);                  // tub, inside the inner sidewalls
  m.box(0,.50,1.58,1.40,.20,1.00,red);                 // low nose between the front wheels
  m.box(0,.40,1.78,1.10,.10,.36,black);                // front intake
  m.box(0,.36,2.16,1.70,.06,.22,black);                // splitter ahead of the front tires
  for(const sx of [-1.04,1.04]) m.box(sx,.68,1.35,.44,.26,.66,red);           // front arches over the smaller tires
  for(const sx of [-1.05,1.05]) m.box(sx,.90,-1.26,.44,.48,.80,deep);         // rear haunches
  m.box(0,1.00,-1.15,1.20,.16,.90,deep);               // rear deck between the haunches
  m.box(0,.98,-.05,1.10,.22,1.20,red);                 // cabin
  m.box(0,.90,-.72,1.20,.18,.70,deep);                 // engine cover
  m.box(0,.70,-1.55,1.40,.26,.50,red);                 // tail, narrower than the rear tires
  m.box(0,.34,-2.10,1.35,.08,.30,black);               // diffuser behind the rear tires
  for(const sx of [-.98,.98]) m.box(sx,.58,.02,.42,.28,1.10,carbon);          // side channels between the axles
  m.box(0,.36,0,1.50,.06,1.05,black);                  // skirts
  for(const sx of [-.38,.38]) m.box(sx,1.02,-.45,.08,.16,.70,deep);           // roof buttresses
  m.box(0,1.58,-1.88,2.20,.07,.38,black);              // rear wing, above the tires
  for(const sx of [-.42,.42]) m.box(sx,1.32,-1.85,.07,.46,.08,black);
  for(const sx of [-1.08,1.08]) m.box(sx,1.52,-1.88,.05,.28,.42,black);
  m.em=true;
  m.box(0,1.08,.12,.88,.16,.90,glass);                 // closed canopy
  for(const sx of [-.55,.55]) m.box(sx,.56,2.05,.34,.05,.05,[1,.96,.75]);     // slit headlights
  m.box(0,.78,-1.82,1.10,.045,.04,[1,.08,.05]);        // tail lamp
  m.em=false;
  for(const sx of [-.16,.16]) m.box(sx,.78,-1.86,.16,.12,.12,[.16,.16,.17]);  // center exhausts
  return m;
}
function buildWheelMesh(){ const m=new Mesh(); m.cylX(0,0,0,.62,.6,10,[.1,.1,.1],[.6,.6,.62]); return m; }
function buildF80WheelMesh(){ const m=new Mesh(); m.cylX(0,0,0,.38,.30,10,[.1,.1,.1],[.6,.6,.62]); return m; }
const WHEELS=[[1.1,.62,1.35,true],[-1.1,.62,1.35,true],[1.1,.62,-1.3,false],[-1.1,.62,-1.3,false]];
const F80_WHEELS=[[1.04,.38,1.35,true],[-1.04,.38,1.35,true],[1.04,.38,-1.3,false],[-1.04,.38,-1.3,false]];
