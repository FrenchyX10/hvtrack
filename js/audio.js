'use strict';
// Tiny synth: engine drone and one-shot beeps / noise effects.
let AC=null, osc=null, gainN=null, muted=false;   // muted: no key toggles it any more; it is kept for the settings screen to come
function initAudio(){ if(AC) return;
  try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }
  catch(e){ AC=null; return; }
  try{ osc=AC.createOscillator(); osc.type='sawtooth';
    const f=AC.createBiquadFilter(); f.type='lowpass'; f.frequency.value=420; gainN=AC.createGain(); gainN.gain.value=0;
    osc.connect(f); f.connect(gainN); gainN.connect(AC.destination); osc.start(); }catch(e){} }
// A click or a key has to wake the context before a note can be heard. A one-sample buffer counts as playback inside the gesture.
function uiUnlock(){
  initAudio();
  if(!AC) return;
  try{ if(AC.state!=='running') AC.resume(); }catch(e){}
  try{ const b=AC.createBuffer(1,1,AC.sampleRate||22050), s=AC.createBufferSource(); s.buffer=b; s.connect(AC.destination); s.start(0); }catch(e){}
}
addEventListener('pointerdown',uiUnlock,true);
addEventListener('keydown',uiUnlock,true);


function beep(freq,dur,type,delay){
  if(!AC||muted) return;
  const o=AC.createOscillator(), g=AC.createGain(), t0=AC.currentTime+(delay||0);
  o.type=type||'square'; o.frequency.value=freq; g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(0.12,t0+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0+dur+0.02);
}
// A short wooden click, like a menu button. Its noise uses its own counter so a casino roll still uses Math.random.
let uiSeed=0x6d2b79f5;
function uiHash(){ uiSeed=(Math.imul(uiSeed,1664525)+1013904223)>>>0; return uiSeed/4294967296*2-1; }
function uiClick(pitch,delay){
  if(!AC||muted) return;
  const p=pitch||1, dur=0.05, len=Math.max(8,(AC.sampleRate*dur)|0);
  const buf=AC.createBuffer(1,len,AC.sampleRate), data=buf.getChannelData(0);
  for(let i=0;i<len;i++) data[i]=uiHash()*Math.pow(1-i/len,3);
  const t0=AC.currentTime+(delay||0);
  const src=AC.createBufferSource(); src.buffer=buf; src.playbackRate.value=p;
  const bp=AC.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=1600*p; bp.Q.value=0.8;
  const g=AC.createGain(); g.gain.setValueAtTime(0.85,t0); g.gain.exponentialRampToValueAtTime(0.0001,t0+0.045);
  src.connect(bp); bp.connect(g); g.connect(AC.destination); src.start(t0);
  const o=AC.createOscillator(), og=AC.createGain(); o.type='triangle'; o.frequency.value=220*p;
  og.gain.setValueAtTime(0.16,t0); og.gain.exponentialRampToValueAtTime(0.0001,t0+0.022);
  o.connect(og); og.connect(AC.destination); o.start(t0); o.stop(t0+0.025);
}
function uiNotes(kind){
  if(kind==='win'||kind==='cash'||kind==='go'){ uiClick(1.05); uiClick(1.35,0.06); }
  else if(kind==='lose'||kind==='no') uiClick(0.62);
  else if(kind==='flip'||kind==='spin'){ uiClick(0.9); uiClick(1,0.06); uiClick(1.12,0.12); uiClick(1.28,0.18); }
  else if(kind==='chip') uiClick(1.32);
  else if(kind==='open') uiClick(1.1);
  else if(kind==='back') uiClick(0.78);
  else uiClick(1);
}
function uiTap(kind){
  uiUnlock();
  if(!AC||muted) return;
  const play=()=>{ if(AC&&AC.state==='running') try{ uiNotes(kind); }catch(e){} };
  if(AC.state==='running'){ play(); return; }
  try{ const p=AC.resume(); if(p&&p.then) p.then(play); else play(); }catch(e){}
}
// A short original loop for the track menu and the multiplayer lobby. It fades out when a race starts.
let lobbyWant=false, lobbySrc=null, lobbyGain=null, lobbyKick=false;
function lobbyRender(){
  const bpm=104, beats=16, spb=60/bpm, sr=AC.sampleRate, len=(sr*beats*spb)|0;
  const buf=AC.createBuffer(1,len,sr), d=buf.getChannelData(0);
  const tone=(midi,beat,hold,amp,soft)=>{
    const f=440*Math.pow(2,(midi-69)/12), i0=(beat*spb*sr)|0, n=Math.min(len-i0,(hold*spb*sr)|0);
    for(let i=0;i<n;i++){
      const k=i/n, env=Math.min(1,i/(sr*0.02))*Math.pow(1-k,soft?1.15:0.55);
      const u=((f*i/sr)%1+1)%1;
      d[i0+i]+= (soft?(u<0.5?0.5:-0.5):Math.sin(u*6.2832))*env*amp;
    }
  };
  const bass=[45,45,40,38];
  for(let bar=0;bar<4;bar++) tone(bass[bar], bar*4, 3.5, 0.34, false);
  const lead=[64,67,69,72,69,67,64,62,64,67,69,71,69,67,64,62];
  for(let i=0;i<16;i++) tone(lead[i], i, 0.86, 0.1, true);
  for(let i=0;i<len;i++) d[i]+=uiHash()*0.012;
  let peak=0; for(let i=0;i<len;i++) peak=Math.max(peak,Math.abs(d[i]));
  if(peak>0.85){ const s=0.85/peak; for(let i=0;i<len;i++) d[i]*=s; }
  return buf;
}
function lobbyStart(){
  if(!AC||lobbySrc||!lobbyWant) return;
  const src=AC.createBufferSource(), g=AC.createGain(), f=AC.createBiquadFilter();
  src.buffer=lobbyRender(); src.loop=true;
  f.type='lowpass'; f.frequency.value=2200;
  const t=AC.currentTime;
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.2,t+0.8);
  src.connect(f); f.connect(g); g.connect(AC.destination); src.start();
  lobbySrc=src; lobbyGain=g;
}
function lobbyHalt(){
  const src=lobbySrc, g=lobbyGain;
  if(!src) return;
  lobbySrc=null; lobbyGain=null;
  try{
    const t=AC.currentTime, now=Math.max(0.0001,g.gain.value);
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(now,t); g.gain.exponentialRampToValueAtTime(0.0001,t+0.45);
    src.stop(t+0.5);
  }catch(e){ try{ src.stop(); }catch(e2){} }
}
function lobbyMusic(on){
  on=!!on&&!muted;
  if(!on){ lobbyWant=false; lobbyKick=false; lobbyHalt(); return; }
  if(lobbySrc){ lobbyWant=true; return; }
  lobbyWant=true;
  uiUnlock();
  if(!AC) return;
  if(AC.state==='running'){ lobbyStart(); return; }
  if(lobbyKick) return;
  lobbyKick=true;
  const done=()=>{ lobbyKick=false; if(lobbyWant&&AC&&AC.state==='running') lobbyStart(); };
  try{ const p=AC.resume(); if(p&&p.then) p.then(done); else done(); }
  catch(e){ lobbyKick=false; }
}
function sfx(kind){
  if(!AC||muted) return;
  const dur={boom:1.3,crash:0.4,splash:0.4,thud:0.25}[kind]||0.3, len=(AC.sampleRate*dur)|0;
  const b=AC.createBuffer(1,len,AC.sampleRate), d=b.getChannelData(0);
  for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2);
  const s=AC.createBufferSource(); s.buffer=b;
  const f=AC.createBiquadFilter(); f.type=kind==='splash'?'highpass':'lowpass';
  f.frequency.value={boom:260,crash:1000,splash:1400,thud:220}[kind]||500;
  const g=AC.createGain(); g.gain.value={boom:1.0,crash:0.6,splash:0.35,thud:0.7}[kind]||0.5;
  s.connect(f); f.connect(g); g.connect(AC.destination); s.start();
}

// The stadium horn of a level whose start word ends in .wav (Cape Town's VUVUZELA.WAV): a long flat B flat blare, well above every other sound.
function vuvuzela(){
  if(!AC||muted) return;
  const t0=AC.currentTime, dur=1.5, f0=233;
  const shape=AC.createWaveShaper(), curve=new Float32Array(1024);                       // hard clipping gives the harsh plastic buzz
  for(let i=0;i<1024;i++) curve[i]=Math.tanh(i/511.5*3.5-3.5);
  shape.curve=curve;
  const low=AC.createBiquadFilter(); low.type='highpass'; low.frequency.value=170;       // no bass: it is a thin horn
  const horn=AC.createBiquadFilter(); horn.type='peaking'; horn.frequency.value=1300; horn.Q.value=1.1; horn.gain.value=9;    // the nasal ring of the bell
  const top=AC.createBiquadFilter(); top.type='lowpass'; top.frequency.value=4200;
  const g=AC.createGain(); g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(0.55,t0+0.06);
  g.gain.setValueAtTime(0.55,t0+dur-0.18); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  const lim=AC.createDynamicsCompressor(); lim.threshold.value=-12; lim.knee.value=0; lim.ratio.value=20; lim.attack.value=0.002; lim.release.value=0.1;    // as loud as it gets without clipping the output
  const vol=AC.createGain(); vol.gain.value=0.8;                                         // overall loudness, after the limiter
  shape.connect(low); low.connect(horn); horn.connect(top); top.connect(g); g.connect(lim); lim.connect(vol); vol.connect(AC.destination);
  const wob=AC.createOscillator(), wobG=AC.createGain(); wob.frequency.value=5.3; wobG.gain.value=7;    // an unsteady breath, in cents
  wob.connect(wobG); wob.start(t0); wob.stop(t0+dur+0.02);
  for(const [det,lvl] of [[0,0.5],[9,0.3],[-13,0.3]]){                                   // three players, a little apart
    const o=AC.createOscillator(), a=AC.createGain(); o.type='sawtooth'; a.gain.value=lvl;
    o.frequency.setValueAtTime(f0*0.88,t0); o.frequency.exponentialRampToValueAtTime(f0,t0+0.09);     // the lips scoop up to the note
    o.detune.value=det; wobG.connect(o.detune);
    o.connect(a); a.connect(shape); o.start(t0); o.stop(t0+dur+0.02);
  }
}
