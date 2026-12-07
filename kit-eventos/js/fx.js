/* Kit de Eventos VRF — efectos compartidos: decorado pastel, sonidos (SFX), confeti.
   Script clásico (variables globales). Lo usan panel/, e/ y sala/. */
const cloudSvg=c=>`<svg width="${c}" viewBox="0 0 200 90"><path fill="#fff" d="M40 80c-22 0-36-12-36-28s16-28 34-26c6-16 22-26 40-24 16 1 28 10 33 24 6-4 14-6 22-5 20 2 34 16 34 32 0 16-14 27-34 27z"/></svg>`;
const balloonSvg=(col)=>`<svg width="54" viewBox="0 0 54 150"><defs><radialGradient id="h${col.slice(1)}" cx="35%" cy="30%"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".35" stop-color="${col}"/><stop offset="1" stop-color="${col}"/></radialGradient></defs><ellipse cx="27" cy="30" rx="25" ry="30" fill="url(#h${col.slice(1)})"/><path d="M23 59l4 6 4-6z" fill="${col}"/><path d="M27 65q-6 20 2 40t-2 44" stroke="#d9c7d2" stroke-width="1.2" fill="none"/></svg>`;
function decorate(id,{clouds=4,balloons=6,sparks=14,scale=1}={}){
  const s=document.getElementById(id); if(!s)return;
  const cols=['#FFC2D6','#BFE3FF','#E8D9FF','#FFE3A8','#FFD6E5','#CDEBFF'];
  for(let i=0;i<clouds;i++){const d=document.createElement('div');d.className='cloud';d.innerHTML=cloudSvg((120+Math.random()*140)*scale);
    d.style.top=(Math.random()*70)+'%';d.style.animationDuration=(60+Math.random()*60)+'s';d.style.animationDelay=(-Math.random()*100)+'s';d.style.opacity=.55+Math.random()*.4;s.appendChild(d)}
  for(let i=0;i<balloons;i++){const d=document.createElement('div');d.className='balloon';d.innerHTML=balloonSvg(cols[i%cols.length]);
    d.style.left=(4+Math.random()*92)+'%';d.style.transform=`scale(${scale})`;d.style.animationDuration=(18+Math.random()*16)+'s';d.style.animationDelay=(-Math.random()*30)+'s';d.style.opacity=.7+Math.random()*.3;s.appendChild(d)}
  for(let i=0;i<sparks;i++){const d=document.createElement('div');d.className='sparkle';d.style.left=Math.random()*100+'%';d.style.top=Math.random()*100+'%';d.style.animationDelay=(-Math.random()*3)+'s';s.appendChild(d)}
}
const AVC=['#F28DB2','#7FC0F2','#B48AD9','#E6B85C','#7CC9A6','#F2A27F','#8FA8F0','#E58FC8'];
const avColor=n=>AVC[[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%AVC.length];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* =================== SONIDO SUAVE =================== */
let AC;function blip(f=700,d=.09,v=.06,type='sine'){if(!SOUND)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
function chord(){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>blip(f,.6,.05,'triangle'),i*90))}
let SOUND=true;
/* ===== Motor de sonido emotivo (todo sintetizado, sin audio de terceros) ===== */
const SFX={
  c:null,out:null,rev:null,nb:null,
  init(ctx){
    const c=ctx||(AC=AC||new (window.AudioContext||window.webkitAudioContext)());
    if(this.c===c){if(c.state==='suspended')c.resume();return c}
    this.c=c;
    const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=4;comp.attack.value=.004;comp.release.value=.25;
    const mg=c.createGain();mg.gain.value=.95;comp.connect(mg).connect(c.destination);
    this.out=c.createGain();this.out.connect(comp);
    const conv=c.createConvolver(),len=Math.floor(c.sampleRate*3),ir=c.createBuffer(2,len,c.sampleRate);
    for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
    conv.buffer=ir;this.rev=c.createGain();this.rev.gain.value=.5;this.rev.connect(conv).connect(comp);
    const nl=c.sampleRate*4;this.nb=c.createBuffer(1,nl,c.sampleRate);const nd=this.nb.getChannelData(0);for(let i=0;i<nl;i++)nd[i]=Math.random()*2-1;
    return c},
  now(){return this.init().currentTime},
  bus(node,wet=.25,pan=0){let n=node;if(pan&&this.c.createStereoPanner){const p=this.c.createStereoPanner();p.pan.value=pan;node.connect(p);n=p}
    n.connect(this.out);if(wet){const s=this.c.createGain();s.gain.value=wet;n.connect(s).connect(this.rev)}},
  noise(t,dur){const s=this.c.createBufferSource();s.buffer=this.nb;s.loop=true;s.start(t,Math.random()*3);s.stop(t+dur+.05);return s},
  env(g,t,v,att,dur){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.setValueAtTime(v,t+Math.max(att,dur*.35));g.gain.exponentialRampToValueAtTime(.0001,t+dur)},
  tone(f,t,dur,{type='triangle',v=.06,att=.01,filt=0,wet=.25,pan=0,det=0}={}){const c=this.c,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;o.detune.value=det;
    let n=o;if(filt){const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=filt;o.connect(lp);n=lp}
    n.connect(g);this.env(g,t,v,att,dur);this.bus(g,wet,pan);o.start(t);o.stop(t+dur+.05);return o},

  /* --- piezas --- */
  heart(t,v=.5){const c=this.c;[[0,1],[.2,.7]].forEach(([d,k])=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';
    o.frequency.setValueAtTime(75,t+d);o.frequency.exponentialRampToValueAtTime(38,t+d+.18);g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(v*k,t+d+.012);
    g.gain.exponentialRampToValueAtTime(.0001,t+d+.25);o.connect(g);this.bus(g,.08);o.start(t+d);o.stop(t+d+.3)})},
  snare(t,v=.2){const c=this.c,s=this.noise(t,.25),bp=c.createBiquadFilter(),g=c.createGain();bp.type='bandpass';bp.frequency.value=1800;bp.Q.value=.7;
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.18);s.connect(bp).connect(g);this.bus(g,.2);this.tone(185,t,.12,{type:'triangle',v:v*.8,wet:.1})},
  roll(t,sec,v0=.02,v1=.16){const c=this.c,s=this.noise(t,sec),bp=c.createBiquadFilter(),g=c.createGain(),am=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();
    bp.type='bandpass';bp.frequency.value=1600;bp.Q.value=.6;lfo.frequency.value=22;lg.gain.value=.5;am.gain.value=.5;lfo.connect(lg).connect(am.gain);
    g.gain.setValueAtTime(v0,t);g.gain.exponentialRampToValueAtTime(v1,t+sec);g.gain.setValueAtTime(v1,t+sec);g.gain.linearRampToValueAtTime(0,t+sec+.05);
    s.connect(bp).connect(am).connect(g);this.bus(g,.2);lfo.start(t);lfo.stop(t+sec+.1)},
  riser(t,sec){const c=this.c,s=this.noise(t,sec),bp=c.createBiquadFilter(),g=c.createGain();bp.type='bandpass';bp.Q.value=2;
    bp.frequency.setValueAtTime(300,t);bp.frequency.exponentialRampToValueAtTime(6000,t+sec);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.12,t+sec);g.gain.linearRampToValueAtTime(0,t+sec+.04);
    s.connect(bp).connect(g);this.bus(g,.3);
    [110,165,220].forEach((f,i)=>{const o=c.createOscillator(),lp=c.createBiquadFilter(),og=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*4,t+sec);
      lp.type='lowpass';lp.frequency.setValueAtTime(400,t);lp.frequency.exponentialRampToValueAtTime(5000,t+sec);og.gain.setValueAtTime(.001,t);og.gain.exponentialRampToValueAtTime(.035,t+sec);og.gain.linearRampToValueAtTime(0,t+sec+.04);
      o.connect(lp).connect(og);this.bus(og,.3,(i-1)*.5);o.start(t);o.stop(t+sec+.1)})},
  boom(t,v=.9){const c=this.c,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(28,t+1.2);
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+1.6);o.connect(g);this.bus(g,.15);o.start(t);o.stop(t+1.7)},
  crash(t,v=.22,dur=3){const c=this.c,s=this.noise(t,dur),hp=c.createBiquadFilter(),g=c.createGain();hp.type='highpass';hp.frequency.value=4500;
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(hp).connect(g);this.bus(g,.5)},
  /* acorde de cuerdas que se abre (emoción) */
  pad(t,notes,dur,v=.035){const c=this.c;notes.forEach((f,i)=>[-9,9].forEach(det=>{const o=c.createOscillator(),lp=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.value=f;o.detune.value=det;
    lp.type='lowpass';lp.frequency.setValueAtTime(500,t);lp.frequency.exponentialRampToValueAtTime(3800,t+1.4);lp.frequency.exponentialRampToValueAtTime(1500,t+dur);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.35);g.gain.setValueAtTime(v,t+dur*.55);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(lp).connect(g);this.bus(g,.55,((i%3)-1)*.4);o.start(t);o.stop(t+dur+.1)}))},
  /* metales de fanfarria */
  brass(t,f,dur,v=.05){const c=this.c;[0,-7].forEach((det,k)=>{const o=c.createOscillator(),lp=c.createBiquadFilter(),g=c.createGain(),vib=c.createOscillator(),vg=c.createGain();
    o.type='sawtooth';o.frequency.value=f;o.detune.value=det;vib.frequency.value=5.5;vg.gain.value=dur>.4?f*.006:0;vib.connect(vg).connect(o.frequency);
    lp.type='lowpass';lp.frequency.setValueAtTime(900,t);lp.frequency.linearRampToValueAtTime(3200,t+.06);lp.frequency.exponentialRampToValueAtTime(1800,t+dur);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.035);g.gain.setValueAtTime(v*.85,t+dur*.7);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.12);
    o.connect(lp).connect(g);this.bus(g,.35,k?-.2:.2);o.start(t);vib.start(t);o.stop(t+dur+.2);vib.stop(t+dur+.2)})},
  bell(t,f,v=.04,pan=0){this.tone(f,t,1.6,{type:'sine',v,att:.003,wet:.6,pan});this.tone(f*2.76,t,.5,{type:'sine',v:v*.35,att:.002,wet:.6,pan});this.tone(f*5.4,t,.2,{type:'sine',v:v*.15,att:.002,wet:.6,pan})},
  cheer(t,sec=4.5,v=1){const c=this.c;
    const s=this.noise(t,sec),bp=c.createBiquadFilter(),g=c.createGain();bp.type='bandpass';bp.frequency.value=900;bp.Q.value=.5;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09*v,t+.35);g.gain.setValueAtTime(.09*v,t+sec*.45);g.gain.exponentialRampToValueAtTime(.0001,t+sec);s.connect(bp).connect(g);this.bus(g,.4);
    for(let i=0;i<Math.floor(140*sec/4.5);i++){const at=t+.1+Math.random()*sec*.8,cs=this.noise(at,.05),f=c.createBiquadFilter(),cg=c.createGain();f.type='bandpass';f.frequency.value=1200+Math.random()*2000;f.Q.value=1.4;
      const k=1-(at-t)/sec*.7;cg.gain.setValueAtTime(.11*k*v,at);cg.gain.exponentialRampToValueAtTime(.0001,at+.045);cs.connect(f).connect(cg);this.bus(cg,.25,Math.random()*1.6-.8)}
    for(let i=0;i<7;i++){const at=t+.15+Math.random()*1.4,o=c.createOscillator(),wg=c.createGain(),f=520+Math.random()*420;o.type='sine';
      o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(f*2.1,at+.3);o.frequency.exponentialRampToValueAtTime(f*1.7,at+.6);
      wg.gain.setValueAtTime(0,at);wg.gain.linearRampToValueAtTime(.022*v,at+.06);wg.gain.exponentialRampToValueAtTime(.0001,at+.7);o.connect(wg);this.bus(wg,.4,Math.random()*1.4-.7);o.start(at);o.stop(at+.75)}},
  sparkleAt(t,n=10){for(let i=0;i<n;i++)this.bell(t+i*.07,[2093,2349,2637,3136,3520][i%5]*(i%2?1:.5)*2/2,.02,Math.random()*1.4-.7)},

  /* --- momentos --- */
  count(n,t=this.now()){if(!SOUND)return;           // cada número de la cuenta regresiva
    this.heart(t,.25+(10-n)*.045);
    if(n<=3)this.snare(t,.16+(3-n)*.04);
    if(n===3){this.riser(t,3.9);this.roll(t,3.9)}},
  climax(t=this.now()){if(!SOUND)return;           // ¡ES NIÑA / NIÑO!
    this.boom(t);this.crash(t,.24,3.4);
    this.pad(t,[130.8,196,261.6,329.6,392,523.3],5.5,.03);                         // Do mayor abierto
    const fan=[[392,0,.13],[523.3,.14,.13],[659.3,.28,.13],[784,.42,.55],[659.3,.98,.14],[784,1.12,1.5]];
    fan.forEach(([f,d,l])=>{this.brass(t+d,f,l,.05);this.brass(t+d,f/2,l,.035)});
    this.boom(t+1.12,.5);this.crash(t+1.12,.14,2.6);
    [1046.5,1318.5,1568,2093,2637,3136].forEach((f,i)=>this.bell(t+.45+i*.09,f,.035,(i%2?.5:-.5)));
    this.cheer(t+.12,5.2,1.1);
    this.pad(t+2.6,[174.6,261.6,349.2,440,523.3],2.4,.022);                         // Fa mayor
    this.pad(t+3.9,[130.8,196,261.6,329.6,392,523.3,659.3],4.5,.026);              // vuelta a Do: final emotivo
    this.sparkleAt(t+4,12)},
  winner(t=this.now()){if(!SOUND)return;           // ganador del sorteo
    this.boom(t,.7);this.crash(t,.2,2.6);
    [[523.3,0,.12],[659.3,.12,.12],[784,.24,.12],[1046.5,.36,1.2]].forEach(([f,d,l])=>{this.brass(t+d,f,l,.045);this.brass(t+d,f/2,l,.03)});
    this.pad(t+.36,[261.6,329.6,392,523.3],3,.025);this.cheer(t+.1,3.8,.9);this.sparkleAt(t+.5,10)},
  spinTension(sec,t=this.now()){if(!SOUND)return;this.roll(t+Math.max(0,sec-3),3,.015,.12)},
  lullaby(t=this.now()){if(!SOUND)return;          // caja de música (tarjeta / recuerdo)
    const m=[[659.3,0],[784,.3],[1046.5,.6],[987.8,.9],[784,1.2],[880,1.5],[784,1.8],[659.3,2.4],[587.3,2.7],[659.3,3],[523.3,3.3]];
    m.forEach(([f,d])=>this.bell(t+d,f,.045));[[261.6,0],[196,1.2],[220,2.4],[261.6,3.3]].forEach(([f,d])=>this.tone(f,t+d,1.6,{type:'sine',v:.035,att:.02,wet:.5}))},
  fanfare(t=this.now()){if(!SOUND)return;[[523.3,0,.12],[659.3,.12,.12],[784,.24,.5]].forEach(([f,d,l])=>this.brass(t+d,f,l,.04));this.sparkleAt(t+.3,6)},
  sparkle(t=this.now()){if(!SOUND)return;this.sparkleAt(t,8)},
  pop(t=this.now()){if(!SOUND)return;const c=this.c,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(420,t);o.frequency.exponentialRampToValueAtTime(1100,t+.08);
    g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0001,t+.12);o.connect(g);this.bus(g,.15);o.start(t);o.stop(t+.13)},
  join(t=this.now()){if(!SOUND)return;this.bell(t,880,.035);this.bell(t+.08,1318.5,.03)},
  tick(t=this.now()){if(!SOUND)return;const c=this.c,s=this.noise(t,.02),hp=c.createBiquadFilter(),g=c.createGain();hp.type='highpass';hp.frequency.value=2500;g.gain.value=.2;s.connect(hp).connect(g);this.bus(g,.05);this.tone(1900,t,.03,{type:'square',v:.012,wet:0})}
};

/* =================== CONFETI CON FÍSICA =================== */
/* el lienzo de confeti es el <canvas class="fx" id="fx"> de la página (se busca al usarlo) */
let fx=null,fctx=null,parts=[],fxOn=false;
function sizeFx(){fx=fx||document.getElementById('fx');if(!fx)return;fctx=fctx||fx.getContext('2d');const r=fx.getBoundingClientRect();fx.width=r.width*devicePixelRatio;fx.height=r.height*devicePixelRatio}
addEventListener('resize',sizeFx);
function confetti(kind,amount=220){
  sizeFx();if(!fx)return;const W=fx.width,H=fx.height;
  const pal=Array.isArray(kind)?kind:kind==='g'?['#FFC2D6','#F28DB2','#FFE1EC','#D9B45A','#F2DDA0','#fff']:kind==='b'?['#BFE3FF','#7FC0F2','#E3F3FF','#D9B45A','#F2DDA0','#fff']:['#FFC2D6','#BFE3FF','#E8D9FF','#D9B45A','#F2DDA0'];
  for(let i=0;i<amount;i++){const L0=i%2===0,a=-Math.PI/2+(L0?.55:-.55)+(Math.random()-.5)*.5,sp=(.7+Math.random()*.6)*H*.032;
    parts.push({x:L0?W*.02:W*.98,y:H*1.02,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,w:(6+Math.random()*8)*devicePixelRatio,h:(3+Math.random()*5)*devicePixelRatio,
      r:Math.random()*6,vr:(Math.random()-.5)*.35,c:pal[i%pal.length],sh:Math.random()<.25?'c':'r',life:1})}
  for(let i=0;i<amount*.6;i++)parts.push({x:Math.random()*W,y:-Math.random()*H*.5,vx:(Math.random()-.5)*2,vy:Math.random()*2,w:(5+Math.random()*7)*devicePixelRatio,h:(3+Math.random()*4)*devicePixelRatio,r:Math.random()*6,vr:(Math.random()-.5)*.3,c:pal[i%pal.length],sh:'r',life:1});
  if(!fxOn){fxOn=true;requestAnimationFrame(stepFx)}
}
function stepFx(){const W=fx.width,H=fx.height;fctx.clearRect(0,0,W,H);
  parts.forEach(p=>{p.vy+=.18*devicePixelRatio;p.vx*=.985;p.vy*=.985;p.x+=p.vx+Math.sin(p.r*2)*.6;p.y+=p.vy;p.r+=p.vr;if(p.y>H+20)p.life=0;
    fctx.save();fctx.translate(p.x,p.y);fctx.rotate(p.r);fctx.fillStyle=p.c;
    if(p.sh==='c'){fctx.beginPath();fctx.arc(0,0,p.h*.8,0,7);fctx.fill()}else{fctx.scale(1,Math.cos(p.r*1.7));fctx.fillRect(-p.w/2,-p.h/2,p.w,p.h)}fctx.restore()});
  parts=parts.filter(p=>p.life>0);if(parts.length)requestAnimationFrame(stepFx);else{fxOn=false;fctx.clearRect(0,0,W,H)}}
function burst(el){const s=document.createElement('canvas');s.className='fx';el.style.position='relative';el.appendChild(s);
  const r=el.getBoundingClientRect();s.width=r.width;s.height=r.height;const c=s.getContext('2d');let ps=[];
  for(let i=0;i<70;i++)ps.push({x:r.width/2,y:r.height*.5,vx:(Math.random()-.5)*9,vy:-Math.random()*9-2,c:['#FFC2D6','#BFE3FF','#E8D9FF','#D9B45A'][i%4],r:Math.random()*6});
  let f=0;(function an(){c.clearRect(0,0,s.width,s.height);ps.forEach(p=>{p.vy+=.25;p.x+=p.vx;p.y+=p.vy;p.r+=.2;c.save();c.translate(p.x,p.y);c.rotate(p.r);c.fillStyle=p.c;c.fillRect(-4,-2,8,4);c.restore()});
    if(++f<120)requestAnimationFrame(an);else s.remove()})();}
