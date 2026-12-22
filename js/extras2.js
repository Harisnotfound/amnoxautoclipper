/* ============================================================
   extras2.js — hero ambient interaction (spotlight + aurora
   parallax), cycling workflow line, entrance choreography,
   and GSAP scroll choreographies: marquee, manifesto word
   light-up, bento cards, pricing count-up, download climax,
   floating shapes, heading skew, side rail, ripple, scramble.
   The hero-fx layers and rotating badge are static in
   index.html since the redesign — no injection needed here.
   ============================================================ */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(pointer:fine)').matches;
if(reduce)return;
const L=document.documentElement.classList.contains('lite');
const hero=$('#hero');

/* cycling workflow line (injected after the lead) */
const words=['Find the moments','Shape the frame','Style the captions'];
const cy=document.createElement('p');cy.className='cycle';
cy.innerHTML='<span class="cwin"><span class="ccol">'+words.map(w=>`<i>${w}</i>`).join('')+'<i>'+words[0]+'</i></span></span>';
const lead=$('.hero-copy .lead');if(lead)lead.after(cy);
{
  const col=$('.ccol',cy);let n=0;
  setInterval(()=>{if(document.hidden)return;n++;col.style.transform=`translateY(-${n*1.6}em)`;
    if(n===words.length){setTimeout(()=>{col.style.transition='none';col.style.transform='translateY(0)';n=0;void col.offsetHeight;col.style.transition=''},720)}},2200);
}

/* mouse: spotlight + parallax of aurora layer */
if(fine&&!L){
  const fi=$('#fxIn'),sp=$('#heroSpot');
  if(hero)hero.addEventListener('pointermove',e=>{
    const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    if(sp){sp.style.setProperty('--hx',x*100+'%');sp.style.setProperty('--hy',y*100+'%')}
    if(fi)fi.style.transform=`translate(${(.5-x)*50}px,${(.5-y)*40}px)`;
  });
}

const onPageLoad=fn=>{if(document.readyState==='complete')fn();else addEventListener('load',fn,{once:true})};
let entered=false,gsapRegistered=false;
/* ---------- entrance choreography (GSAP, under 700ms for headline+CTA) ---------- */
function enter(){
  if(entered)return;
  const g=window.gsap;if(!g||!window.ScrollTrigger)return;
  entered=true;
  if(L){
    const tl=g.timeline({defaults:{ease:'power3.out'}});
    tl.from('.nav',{opacity:0,duration:.6})
      .from('.hero .hero-eyebrow,.hero .lead,.hero .cycle,.hero .trust',{y:20,opacity:0,stagger:.06,duration:.6},.15)
      .from('.hero .actions .btn',{y:20,opacity:0,stagger:.1,duration:.6,clearProps:'transform,opacity'},.28)
      .from('#appCard',{y:30,opacity:0,duration:.8,clearProps:'transform,opacity'},.2)
      .from('.chip',{opacity:0,stagger:.1,duration:.5},.6);
    return;
  }
  const tl=g.timeline({defaults:{ease:'power4.out'}});
  tl.from('.nav',{top:-90,opacity:0,duration:.7})
    .from('.hero .hero-eyebrow',{y:20,opacity:0,duration:.5},.05)
    .from('.hero .lead,.hero .cycle,.hero .trust',{y:24,opacity:0,stagger:.09,duration:.55},.15)
    .from('.hero .actions .btn',{y:34,opacity:0,scale:.85,stagger:.12,duration:.6,ease:'back.out(1.8)',clearProps:'transform,opacity'},.3)
    .fromTo('#appCard',{rotateY:-70,rotateX:35,z:-700,scale:.6,opacity:0},{rotateY:-14,rotateX:7,z:0,scale:1,opacity:1,duration:1.2,ease:'expo.out',clearProps:'transform,opacity'},.2)
    .from('.ring',{scale:.2,opacity:0,stagger:.2,duration:1.2},.4)
    .from('.chip',{scale:0,opacity:0,stagger:.14,duration:.6,ease:'back.out(2.2)'},.8)
    .from('.badge',{scale:0,rotate:-180,opacity:0,duration:1,ease:'back.out(1.6)'},1.05)
    .from('.rail a',{scale:0,stagger:.06,duration:.4},1.2);
}
let tries=0;
if(!$('#intro')&&window.gsap&&window.ScrollTrigger){enter()}
else{const w=setInterval(()=>{tries++;if((!$('#intro')&&window.gsap&&window.ScrollTrigger)||tries>80){clearInterval(w);if(window.gsap)enter();else onPageLoad(enter)}},100)}

/* ---------- GSAP scroll choreographies ---------- */
function registerGsap(){
  if(gsapRegistered||!window.gsap||!window.ScrollTrigger)return;
  gsapRegistered=true;
  const g=window.gsap,ST=window.ScrollTrigger;
  g.registerPlugin(ST);
  const sc=(t,o={})=>({trigger:t,start:'top 85%',toggleActions:'play none none reverse',...o});
  /* hero exit */
  g.to('#heroStage',{scale:1.35,y:-140,rotateZ:-4,opacity:0,ease:'none',scrollTrigger:{trigger:'#hero',start:'top top',end:'bottom top',scrub:true}});
  g.to('.hero-copy',{y:-90,opacity:0,ease:'none',scrollTrigger:{trigger:'#hero',start:'top top',end:'bottom 30%',scrub:true}});
  $$('.chip').forEach((c,i)=>g.to(c,{y:-120-i*60,x:i%2?60:-60,ease:'none',scrollTrigger:{trigger:'#hero',start:'top top',end:'bottom top',scrub:true}}));
  g.to('.hero-grid',{y:160,opacity:0,ease:'none',scrollTrigger:{trigger:'#hero',start:'top top',end:'bottom top',scrub:true}});
  g.to('.badge',{y:-160,rotate:120,ease:'none',scrollTrigger:{trigger:'#hero',start:'top top',end:'bottom top',scrub:true}});
  /* marquee rows driven by scroll */
  g.fromTo('.mq.one',{xPercent:0},{xPercent:-45,ease:'none',scrollTrigger:{trigger:'.marquee',start:'top bottom',end:'bottom top',scrub:.5}});
  g.fromTo('.mq.two',{xPercent:-45},{xPercent:0,ease:'none',scrollTrigger:{trigger:'.marquee',start:'top bottom',end:'bottom top',scrub:.5}});
  /* manifesto word-by-word light-up */
  g.to('.mw',{opacity:1,y:0,stagger:.12,ease:'none',scrollTrigger:{trigger:'#manifesto',start:'top 75%',end:'bottom 55%',scrub:true}});
  g.from('.mw',{y:18,stagger:.12,ease:'none',scrollTrigger:{trigger:'#manifesto',start:'top 75%',end:'bottom 55%',scrub:true}});
  /* bento cards: icons rotate into place + parallax lift */
  $$('.card').forEach(f=>{const v=f.querySelector('.b-icn');if(!v)return;
    g.fromTo(v,{rotateY:22,scale:.9,transformPerspective:900},{rotateY:0,scale:1,ease:'none',scrollTrigger:{trigger:f,start:'top 90%',end:'center 55%',scrub:true}});
    /* no vertical lift: previews stay inside their bounded 76px box so they never overlap the heading */
  });
  /* pricing: prices count up */
  $$('.price').forEach(p=>{const n=parseInt(p.firstChild.nodeValue.replace('$',''),10),o={v:0};
    g.to(o,{v:n,duration:1.1,ease:'power2.out',onUpdate:()=>p.firstChild.nodeValue='$'+Math.round(o.v),scrollTrigger:sc(p,{start:'top 92%',toggleActions:'play none none none'})})});
  g.from('.pc h3,.pc p,.pc .btn',{y:26,opacity:0,stagger:.05,duration:.7,ease:'power3.out',scrollTrigger:sc('.prices',{start:'top 80%'})});
  /* download climax */
  g.fromTo('.download h2',{scale:.7,opacity:.2},{scale:1,opacity:1,ease:'none',scrollTrigger:{trigger:'.download',start:'top 90%',end:'top 35%',scrub:true}});
  /* floating shapes: depth parallax */
  $$('.shp').forEach(s=>g.to(s,{y:()=>-innerHeight*1.3*s.dataset.sp,rotate:(Math.random()-.5)*300,ease:'none',scrollTrigger:{trigger:document.body,start:'top top',end:'bottom bottom',scrub:true}}));
  /* scroll-velocity skew on headings */
  const hs=$$('.head h2,.download h2').map(h=>g.quickTo(h,'skewY',{duration:.5,ease:'power3.out'}));
  ST.create({onUpdate:s=>{const v=g.utils.clamp(-5,5,s.getVelocity()/-350);hs.forEach(q=>q(v))}});
  /* side rail active state */
  const rl=$$('.rail a');
  const railIds=[['hero','Experience'],['studio','Studio'],['features','Features'],['how','How it works'],['pricing','Pricing'],['waitlist','Early Access']];
  railIds.forEach((i,k)=>{const el=$('#'+i[0]);el&&ST.create({trigger:el,start:'top 55%',end:'bottom 55%',onToggle:s=>s.isActive&&rl.forEach((a,j)=>a.classList.toggle('on',j===k))})});
  /* button ripple */
  $$('.btn').forEach(b=>b.addEventListener('pointerdown',e=>{const r=b.getBoundingClientRect(),s=document.createElement('span');s.className='rip';const z=Math.max(r.width,r.height);s.style.cssText=`width:${z}px;height:${z}px;left:${e.clientX-r.left-z/2}px;top:${e.clientY-r.top-z/2}px`;b.append(s);setTimeout(()=>s.remove(),750)}));
}
function registerGsapLite(){
  if(gsapRegistered||!window.gsap||!window.ScrollTrigger)return;
  gsapRegistered=true;
  const g=window.gsap,ST=window.ScrollTrigger;g.registerPlugin(ST);
  g.to('.mw',{opacity:1,stagger:.12,ease:'none',scrollTrigger:{trigger:'#manifesto',start:'top 80%',end:'bottom 60%',scrub:true}});
  $$('.price').forEach(p=>{const n=parseInt(p.firstChild.nodeValue.replace('$',''),10),o={v:0};
    g.to(o,{v:n,duration:1.1,ease:'power2.out',onUpdate:()=>p.firstChild.nodeValue='$'+Math.round(o.v),scrollTrigger:{trigger:p,start:'top 92%',toggleActions:'play none none none'}})});
  setTimeout(()=>ST.refresh(),600);
}
onPageLoad(()=>{
  if(L)registerGsapLite();else registerGsap();
  if(window.ScrollTrigger)setTimeout(()=>window.ScrollTrigger.refresh(),500);
});
})();
