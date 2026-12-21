/* ============================================================
   extras3.js — quotation modal, interactive clip builder,
   sparkle trail, download burst, footer wordmark reveal.
   ============================================================ */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(pointer:fine)').matches;

/* ---------- quotation modal ---------- */
const P={weekly:['Weekly','$3 / week'],monthly:['Monthly','$10 / month'],lifetime:['Lifetime','$25 one-time']};
const modal=$('#quote'),qB=$('#qBody'),qN=$('#qName'),qE=$('#qEmail'),qM=$('#qMail'),qC=$('#qCopy');
let plan='monthly',dirty=false,lastFocus=null;
if(modal&&qB&&qN&&qE&&qM&&qC){
  const tpl=p=>`Hello Amnox team,\n\nI'd like a quotation for the ${P[p][0]} plan (${P[p][1]}).\n\nPlease let me know:\n- Current availability\n- License scope and terms\n- Payment instructions\n\nThank you!`;
  const full=()=>qB.value+(qN.value||qE.value?`\n\n${qN.value?'Name: '+qN.value+'\n':''}${qE.value?'Email: '+qE.value:''}`:'');
  function sync(){qM.href=`mailto:support@amnoxautoclipper.com?subject=${encodeURIComponent('Amnox '+P[plan][0]+' Plan Quotation')}&body=${encodeURIComponent(full())}`}
  function setPlan(p){plan=p;$$('#qPlans button').forEach(b=>b.classList.toggle('on',b.dataset.plan===p));if(!dirty)qB.value=tpl(p);sync();window.amnoxTrack&&window.amnoxTrack('pricing_select',{plan:p})}
  function open(p){lastFocus=document.activeElement;setPlan(p);modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';setTimeout(()=>qN.focus(),350)}
  function close(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.style.overflow='';lastFocus&&lastFocus.focus()}
  $$('.pc').forEach(c=>{
    c.addEventListener('click',e=>{if(e.target.closest('a')&&!e.target.closest('[data-plan]'))return;e.preventDefault();open(c.dataset.plan)});
    c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(c.dataset.plan)}});
  });
  $$('#qPlans button').forEach(b=>b.addEventListener('click',()=>setPlan(b.dataset.plan)));
  modal.addEventListener('click',e=>{if(e.target.closest('[data-close]'))close()});
  addEventListener('keydown',e=>{
    if(!modal.classList.contains('open'))return;
    if(e.key==='Escape')close();
    if(e.key==='Tab'){
      const f=$$('button,a[href],input,textarea',$('.m-card')).filter(x=>!x.disabled);
      if(!f.length)return;
      const a=f[0],z=f[f.length-1];
      if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}
      else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
    }
  });
  qB.addEventListener('input',()=>{dirty=true;sync()});
  [qN,qE].forEach(i=>i.addEventListener('input',sync));
  qC.addEventListener('click',async()=>{
    const t=full();
    try{await navigator.clipboard.writeText(t)}catch(e){qB.select();document.execCommand('copy')}
    const b=qC.querySelector('b');if(b){b.textContent='Copied ✓';setTimeout(()=>b.textContent='Copy message',1800)}
  });
  qM.addEventListener('click',sync);
}

/* ---------- interactive clip builder (demo) ---------- */
const rC=$('#rC'),rL=$('#rL'),bFrames=$('#bFrames'),bSum=$('#bSum');
if(rC&&rL&&bFrames&&bSum){
  let bf='9/16',bc='clean';
  const wmap={'9/16':64,'1/1':92,'16/9':130};
  function build(){
    const n=+rC.value,l=+rL.value;
    $('#bC').textContent=n;$('#bL').textContent=l+' sec';
    const names={clean:'Clean',hl:'Highlighted',min:'Minimal'},fm={'9/16':'9:16','1/1':'1:1','16/9':'16:9'};
    bSum.textContent=`${n} clip${n>1?'s':''} · ${l} sec · ${fm[bf]} · ${names[bc]} captions`;
    const cap=bc==='hl'?'<mark>moment</mark>':bc==='min'?'<span>moment</span>':'moment';
    bFrames.innerHTML=Array.from({length:n},(_,i)=>`<div class="bf ${bc}" style="--w:${wmap[bf]}px;--r:${bf};--i:${i}">${cap}</div>`).join('');
  }
  [rC,rL].forEach(r=>r.addEventListener('input',build));
  $$('.seg-ctl[data-group=bf],.seg-ctl[data-group=bc]').forEach(g=>g.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    $$('button',g).forEach(x=>x.classList.toggle('on',x===b));
    if(g.dataset.group==='bf')bf=b.dataset.v;else bc=b.dataset.v;
    build();
  }));
  build();
}

/* ---------- bento card magnetic/border-beam hover ---------- */
if(fine&&!reduce){
  $$('.card,.pc').forEach(el=>{
    el.addEventListener('pointermove',e=>{
      const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      el.style.setProperty('--px',x*100+'%');el.style.setProperty('--py',y*100+'%');
      if(el.classList.contains('pc'))el.style.transform=`rotateX(${(.5-y)*8}deg) rotateY(${(x-.5)*8}deg) translateY(-8px)`;
    });
    el.addEventListener('pointerleave',()=>el.style.transform='');
  });
}

/* ---------- auth hook: handled by auth.js ---------- */

/* ---------- waitlist form: zero-cost submit with instant confirmation ----------
   WAITLIST_ENDPOINT is empty by default (no backend in this static site).
   Plug a free form endpoint (Formspree, Getform, EmailJS, a Google Form POST, etc.)
   here and the form will POST to it; either way the person always sees an instant
   confirmation and the support@amnoxautoclipper.com link stays as a fallback. */
const WAITLIST_ENDPOINT='';
const wlForm=$('#waitlistForm'),wlEmail=$('#wlEmail'),wlStatus=$('#wlStatus');
if(wlForm&&wlEmail&&wlStatus){
  const wlDefault=wlStatus.textContent;
  wlForm.addEventListener('submit',async e=>{
    e.preventDefault();
    const email=wlEmail.value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
      wlStatus.textContent='That email doesn\'t look right — double-check it and try again.';
      wlEmail.focus();
      return;
    }
    window.amnoxTrack&&window.amnoxTrack('waitlist_submit',{hasEndpoint:!!WAITLIST_ENDPOINT});
    if(WAITLIST_ENDPOINT){
      try{await fetch(WAITLIST_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,source:'amnoxautoclipper.com'})})}catch(err){/* still confirm below — email fallback always works */}
    }
    wlForm.classList.add('sent');
    wlStatus.classList.add('ok');
    wlStatus.textContent="You're on the list! We'll email "+email+" with your 3 free clips as soon as early access opens.";
  });
  wlEmail.addEventListener('input',()=>{wlStatus.classList.remove('ok');wlStatus.textContent=wlDefault});
}

if(reduce)return;
const L=document.documentElement.classList.contains('lite');

/* ---------- cursor sparkle trail ---------- */
if(fine&&!L){
  let last=0;
  addEventListener('pointermove',e=>{
    const n=performance.now();if(n-last<90)return;last=n;
    const s=document.createElement('i');s.className='spark';
    s.style.left=e.clientX-3+(Math.random()*10-5)+'px';s.style.top=e.clientY-3+'px';
    document.body.append(s);setTimeout(()=>s.remove(),800);
  },{passive:true});
}

/* ---------- download confetti burst ---------- */
function burst(x,y){
  const c=document.createElement('canvas');c.className='burst';c.width=innerWidth;c.height=innerHeight;document.body.append(c);
  const k=c.getContext('2d'),cols=['#22d3ee','#06b6d4','#35c4f5','#cfe9e7','#fff'];
  const ps=Array.from({length:90},()=>({x,y,vx:(Math.random()-.5)*14,vy:-Math.random()*14-3,r:Math.random()*4+2,c:cols[Math.random()*5|0],l:1}));
  (function f(){k.clearRect(0,0,c.width,c.height);let alive=false;
    ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.35;p.vx*=.99;p.l-=.014;
      if(p.l>0){alive=true;k.globalAlpha=p.l;k.fillStyle=p.c;k.fillRect(p.x,p.y,p.r,p.r*1.6)}});
    alive?requestAnimationFrame(f):c.remove()})();
}
if(!L)$$('[data-burst]').forEach(a=>a.addEventListener('click',e=>burst(e.clientX,e.clientY)));


/* ---------- FAQ slide-in + footer wordmark reveal (GSAP) ---------- */
addEventListener('load',()=>{
  if(L||!window.gsap||!window.ScrollTrigger)return;
  const g=window.gsap,ST=window.ScrollTrigger;g.registerPlugin(ST);
  g.fromTo('.faq-list details',{x:-80,opacity:0},{x:0,opacity:1,stagger:.08,duration:.7,ease:'power3.out',clearProps:'transform',scrollTrigger:{trigger:'.faq-list',start:'top 90%',toggleActions:'play none none none'}});
  g.fromTo('.wordmark',{clipPath:'inset(100% 0 0 0)',y:60},{clipPath:'inset(0% 0 0 0)',y:0,ease:'none',scrollTrigger:{trigger:'.footer',start:'top 90%',end:'top 30%',scrub:true}});
  g.from('.f-links a',{y:24,opacity:0,stagger:.08,duration:.6,scrollTrigger:{trigger:'.f-main',start:'top 95%'}});
  setTimeout(()=>ST.refresh(),700);
});
})();
