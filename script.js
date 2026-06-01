/* Mal-X Technologies — main.js */
(() => {
"use strict";

/* ── LOADER ── */
const ldBar = document.getElementById('ld-bar');
const ldPct = document.getElementById('ld-pct');
const loader = document.getElementById('loader');
let pct = 0;
const ldInt = setInterval(() => {
  pct += Math.random() * 18;
  if (pct >= 100) { pct = 100; clearInterval(ldInt); setTimeout(() => loader.classList.add('done'), 400); }
  ldBar.style.width = pct + '%';
  ldPct.textContent = Math.floor(pct) + '%';
}, 120);

/* ── PARTICLE BG CANVAS ── */
const bgC = document.getElementById('bg-canvas');
const bgX = bgC.getContext('2d');
let W, H;
function resizeBg() { W = bgC.width = window.innerWidth; H = bgC.height = window.innerHeight; }
resizeBg(); window.addEventListener('resize', resizeBg);
const mouse = { x: -999, y: -999 };
window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
class P { constructor() { this.reset(); }
  reset() { this.x = Math.random()*W; this.y = Math.random()*H; this.r = Math.random()*1.4+.3; this.vx=(Math.random()-.5)*.25; this.vy=(Math.random()-.5)*.25; this.a=Math.random()*.45+.08; }
  update() { this.x+=this.vx; this.y+=this.vy; const dx=this.x-mouse.x,dy=this.y-mouse.y,d=Math.hypot(dx,dy); if(d<100){this.x+=dx/d*1.2;this.y+=dy/d*1.2;} if(this.x<0||this.x>W||this.y<0||this.y>H)this.reset(); }
  draw() { bgX.beginPath(); bgX.arc(this.x,this.y,this.r,0,Math.PI*2); bgX.fillStyle=`rgba(21,101,255,${this.a})`; bgX.fill(); }
}
const pts = Array.from({length:130},()=>new P());
function animBg() {
  bgX.clearRect(0,0,W,H);
  pts.forEach(p=>{p.update();p.draw();});
  for(let i=0;i<pts.length;i++) for(let j=i+1;j<pts.length;j++){
    const d=Math.hypot(pts[i].x-pts[j].x,pts[i].y-pts[j].y);
    if(d<90){bgX.beginPath();bgX.moveTo(pts[i].x,pts[i].y);bgX.lineTo(pts[j].x,pts[j].y);bgX.strokeStyle=`rgba(21,101,255,${.07*(1-d/90)})`;bgX.lineWidth=.4;bgX.stroke();}
  }
  requestAnimationFrame(animBg);
}
animBg();

/* ── CURSOR ── */
const dot = document.getElementById('cur-dot');
const ring = document.getElementById('cur-ring');
let rx=0,ry=0,mx=0,my=0;
window.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;dot.style.left=mx+'px';dot.style.top=my+'px';});
function animCursor(){rx+=(mx-rx)*.18;ry+=(my-ry)*.18;ring.style.left=rx+'px';ring.style.top=ry+'px';requestAnimationFrame(animCursor);}
animCursor();
document.querySelectorAll('a,button,.card-3d,.svc-card,.why-card').forEach(el=>{
  el.addEventListener('mouseenter',()=>{ring.style.width='54px';ring.style.height='54px';ring.style.borderColor='rgba(21,101,255,.9)';});
  el.addEventListener('mouseleave',()=>{ring.style.width='32px';ring.style.height='32px';ring.style.borderColor='rgba(21,101,255,.6)';});
});

/* ── MAGNETIC BUTTONS ── */
document.querySelectorAll('.mag').forEach(el=>{
  el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect();const x=e.clientX-(r.left+r.width/2);const y=e.clientY-(r.top+r.height/2);el.style.transform=`translate(${x*.22}px,${y*.22}px)`;});
  el.addEventListener('mouseleave',()=>{el.style.transform='';});
});

/* ── NAV SCROLL ── */
const hdr=document.getElementById('site-header');
window.addEventListener('scroll',()=>hdr.classList.toggle('scrolled',scrollY>40));

/* ── MOBILE NAV ── */
const hamburger=document.getElementById('hamburger');
const mNav=document.getElementById('mobile-nav');
const mOverlay=document.getElementById('mobile-nav-overlay');
function toggleNav(open){hamburger.classList.toggle('open',open);mNav.classList.toggle('open',open);mOverlay.classList.toggle('open',open);document.body.style.overflow=open?'hidden':'';}
hamburger.addEventListener('click',()=>toggleNav(!mNav.classList.contains('open')));
mOverlay.addEventListener('click',()=>toggleNav(false));
document.querySelectorAll('.mnav-link').forEach(l=>l.addEventListener('click',()=>toggleNav(false)));

/* ── 3D CARD TILT ── */
document.querySelectorAll('.card-3d').forEach(card=>{
  card.addEventListener('mousemove',e=>{
    const r=card.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width-.5;
    const y=(e.clientY-r.top)/r.height-.5;
    card.style.transform=`perspective(600px) rotateY(${x*16}deg) rotateX(${-y*16}deg) translateZ(10px)`;
  });
  card.addEventListener('mouseleave',()=>{card.style.transform='perspective(600px) rotateY(0) rotateX(0) translateZ(0)';});
});

/* ── SCROLL REVEAL ── */
const rvObs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;const d=parseFloat(el.dataset.delay||0);setTimeout(()=>el.classList.add('vis'),d*1000);rvObs.unobserve(el);});},{threshold:.1});
document.querySelectorAll('.reveal-up,.reveal-left,.reveal-scale').forEach(el=>rvObs.observe(el));

/* Word reveal */
const wrObs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;const d=parseInt(el.dataset.delay||0);setTimeout(()=>el.classList.add('vis'),d*150+200);wrObs.unobserve(el);});},{threshold:.1});
document.querySelectorAll('.wr').forEach(el=>wrObs.observe(el));

/* Stagger cards */
const siObs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;const i=parseInt(el.dataset.si||0);setTimeout(()=>el.classList.add('vis'),i*110);siObs.unobserve(el);});},{threshold:.08});
document.querySelectorAll('.si').forEach(el=>siObs.observe(el));

/* ── COUNTERS ── */
const ctrObs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;const target=parseInt(el.dataset.target);const suffix=el.dataset.suffix||'';let cur=0;const inc=target/90;const t=setInterval(()=>{cur+=inc;if(cur>=target){cur=target;clearInterval(t);}el.textContent=Math.floor(cur)+suffix;},16);ctrObs.unobserve(el);});},{threshold:.5});
document.querySelectorAll('.counter').forEach(el=>ctrObs.observe(el));

/* ── HERO BADGE REVEAL ── */
const badgeObs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('vis');badgeObs.unobserve(e.target);});},{threshold:.1});
document.querySelectorAll('.hero-badge').forEach(el=>badgeObs.observe(el));

/* ── TYPEWRITER CODE WINDOW ── */
const codeEl=document.querySelector('.bs-code');
if(codeEl){
  const origHTML=codeEl.innerHTML;
  codeEl.innerHTML='<span class="cblink"></span>';
  let i=0;const chars=[...origHTML];
  function typeChar(){if(i>=chars.length)return;const blink=codeEl.querySelector('.cblink');let chunk='';while(i<chars.length&&chars[i]!=='<'){chunk+=chars[i++];}if(chars[i]==='<'){while(i<chars.length&&chars[i]!=='>'){chunk+=chars[i++];}if(i<chars.length)chunk+=chars[i++];}const span=document.createElement('span');span.innerHTML=chunk;codeEl.insertBefore(span,blink);setTimeout(typeChar,28);}
  setTimeout(typeChar,1200);
}

/* ── PROCESS CANVAS (flowing lines) ── */
const procC=document.getElementById('proc-canvas');
if(procC){
  const procX=procC.getContext('2d');
  function resizeProc(){procC.width=procC.offsetWidth;procC.height=procC.offsetHeight;}
  resizeProc(); window.addEventListener('resize',resizeProc);
  const lines=Array.from({length:6},()=>({x:Math.random()*procC.width,y:Math.random()*procC.height,vx:(Math.random()-.5)*.4,vy:(Math.random()-.5)*.4,len:Math.random()*80+40,a:Math.random()*.3+.05}));
  function animProc(){
    procX.clearRect(0,0,procC.width,procC.height);
    lines.forEach(l=>{
      l.x+=l.vx;l.y+=l.vy;
      if(l.x<0||l.x>procC.width)l.vx*=-1;
      if(l.y<0||l.y>procC.height)l.vy*=-1;
      const angle=Math.atan2(l.vy,l.vx);
      procX.beginPath();procX.moveTo(l.x,l.y);procX.lineTo(l.x+Math.cos(angle)*l.len,l.y+Math.sin(angle)*l.len);
      procX.strokeStyle=`rgba(21,101,255,${l.a})`;procX.lineWidth=1;procX.stroke();
    });
    requestAnimationFrame(animProc);
  }
  animProc();
}

/* ── WAVE CANVAS (contact section) ── */
const waveC=document.getElementById('wave-canvas');
if(waveC){
  const wX=waveC.getContext('2d');
  function resizeWave(){waveC.width=waveC.offsetWidth;waveC.height=waveC.offsetHeight;}
  resizeWave(); window.addEventListener('resize',resizeWave);
  let wt=0;
  function animWave(){
    wX.clearRect(0,0,waveC.width,waveC.height);
    [1,2,3].forEach((layer,i)=>{
      wX.beginPath();
      const amp=18+i*8,freq=.006-i*.001,spd=.012+i*.004,yBase=waveC.height*(0.3+i*.2);
      for(let x=0;x<=waveC.width;x+=2){
        const y=yBase+Math.sin(x*freq+wt*(spd*(i%2?1:-1)))*amp+Math.cos(x*freq*.6+wt*spd*.7)*amp*.5;
        x===0?wX.moveTo(x,y):wX.lineTo(x,y);
      }
      wX.strokeStyle=`rgba(21,101,255,${.05+i*.03})`;wX.lineWidth=1.5;wX.stroke();
    });
    wt+=1;requestAnimationFrame(animWave);
  }
  animWave();
}

/* ── FOOTER CANVAS (star field) ── */
const ftC=document.getElementById('footer-canvas');
if(ftC){
  const ftX=ftC.getContext('2d');
  function resizeFt(){ftC.width=ftC.offsetWidth;ftC.height=ftC.offsetHeight;}
  resizeFt(); window.addEventListener('resize',resizeFt);
  const stars=Array.from({length:60},()=>({x:Math.random(),y:Math.random(),r:Math.random()*.8+.2,a:Math.random(),da:(Math.random()-.5)*.008}));
  function animFt(){
    ftX.clearRect(0,0,ftC.width,ftC.height);
    stars.forEach(s=>{
      s.a+=s.da;if(s.a>1||s.a<0)s.da*=-1;
      ftX.beginPath();ftX.arc(s.x*ftC.width,s.y*ftC.height,s.r,0,Math.PI*2);
      ftX.fillStyle=`rgba(21,101,255,${s.a*.4})`;ftX.fill();
    });
    requestAnimationFrame(animFt);
  }
  animFt();
}

/* ── DEPLOY CARD STEP CYCLING ── */
const dsIds=['ds1','ds2','ds3'];
let dsIdx=0;
function cycleDeploy(){
  dsIds.forEach((id,i)=>{
    const el=document.getElementById(id);if(!el)return;
    el.className='ds'+(i<dsIdx?' done':i===dsIdx?' act':'');
  });
  dsIdx=(dsIdx+1)%(dsIds.length+2);
  setTimeout(cycleDeploy,dsIdx===0?1500:900);
}
setTimeout(cycleDeploy,2000);

/* ── NOTIFICATION CYCLING ── */
const notifs=[
  {i:'🚀',t:'New Project Started',    s:'E-commerce · React · Node'},
  {i:'✅',t:'Deployment Successful',  s:'v2.4.1 is live on prod'},
  {i:'📱',t:'Mobile App Submitted',   s:'iOS App Store · Flutter'},
  {i:'🎨',t:'Design Approved',         s:'UI/UX · Figma Handoff'},
  {i:'🔒',t:'Security Audit Passed',  s:'All checks green ✓'},
];
let nIdx=0;
const nCard=document.getElementById('hfc-notif');
const niEl=document.getElementById('ni');
const ntEl=document.getElementById('nt');
const nsEl=document.getElementById('ns');
function cycleNotif(){
  if(!nCard)return;
  nCard.style.opacity='0'; nCard.style.transform='translateY(-150%) translateX(14px)';
  setTimeout(()=>{
    nIdx=(nIdx+1)%notifs.length;
    niEl.textContent=notifs[nIdx].i;
    ntEl.textContent=notifs[nIdx].t;
    nsEl.textContent=notifs[nIdx].s;
    nCard.style.opacity='1'; nCard.style.transform='translateY(-150%) translateX(0)';
  },380);
}
setInterval(cycleNotif,3800);

/* ── FORM ── */
const form=document.getElementById('contact-form');
const statusBox=document.getElementById('form-status');
const submitBtn=document.getElementById('submit-btn');
if(!form)return;
const RULES={name:{required:true,minLength:2,label:'Name'},email:{required:true,pattern:/^[^\s@]+@[^\s@]+\.[^\s@]+$/,label:'Email'},message:{required:true,minLength:10,label:'Message'}};
function vf(field){const rule=RULES[field.name];const v=field.value.trim();if(!rule)return'';if(rule.required&&!v)return`${rule.label} is required.`;if(rule.minLength&&v.length<rule.minLength)return`${rule.label} must be at least ${rule.minLength} chars.`;if(rule.pattern&&!rule.pattern.test(v))return`Please enter a valid ${rule.label.toLowerCase()}.`;return'';}
function sfe(name,msg){const f=form.elements[name];const e=form.querySelector(`[data-for="${name}"]`);if(!f||!e)return;if(msg){f.classList.add('invalid');e.textContent=msg;e.classList.remove('hidden');}else{f.classList.remove('invalid');e.textContent='';e.classList.add('hidden');}}
function va(){let ok=true;for(const n of Object.keys(RULES)){const err=vf(form.elements[n]);sfe(n,err);if(err)ok=false;}return ok;}
for(const n of Object.keys(RULES)){const f=form.elements[n];if(!f)continue;f.addEventListener('blur',()=>sfe(n,vf(f)));f.addEventListener('input',()=>{if(f.classList.contains('invalid'))sfe(n,vf(f));});}
form.addEventListener('submit',async e=>{
  e.preventDefault();
  statusBox.textContent='';statusBox.className='form-status hidden';
  if(!va())return;
  const payload={name:form.elements.name.value.trim(),email:form.elements.email.value.trim(),service:form.elements.service?.value||'',budget:form.elements.budget?.value||'',message:form.elements.message.value.trim()};
  submitBtn.disabled=true;submitBtn.querySelector('span').textContent='Sending…';
  try{
    const ENDPOINT='/api/contact'; // ← replace with your Formspree URL
    const res=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload)});
    if(!res.ok)throw new Error(res.status);
    statusBox.textContent='🚀 Message sent! We\'ll be in touch within 24 hours.';statusBox.className='form-status success';
    form.reset();
  }catch(err){
    statusBox.textContent='Something went wrong. Email us at hello@mal-x.com';statusBox.className='form-status error';
  }finally{submitBtn.disabled=false;submitBtn.querySelector('span').textContent='Send Message';}
});

})();