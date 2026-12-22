/* ============================================================
   extras.js — injected marquee, manifesto strip, side rail,
   floating shapes. Pure DOM, no GSAP required.
   ============================================================ */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,L=document.documentElement.classList.contains('lite');

/* ---- injected DOM ---- */
const row=(t,n,c)=>`<div class="mq ${c}">${Array(n).fill(t).map(x=>`<span>${x}</span>`).join('')}</div>`;
const mq=document.createElement('section');mq.className='marquee';mq.setAttribute('aria-hidden','true');
mq.innerHTML=row('ONE VIDEO. ✦ ENDLESS MOMENTS. ✦',4,'one')+row('9:16 ✦ 1:1 ✦ 16:9 ✦ CLEAN ✦ HIGHLIGHTED ✦ MINIMAL ✦',4,'two');
const hero=$('#hero');if(hero)hero.insertAdjacentElement('afterend',mq);

const mf=document.createElement('section');mf.className='manifesto';mf.id='manifesto';
mf.innerHTML='<p>'+'Great moments happen inside long videos. Amnox helps you turn those moments into focused, shareable clips — from one desktop app.'.split(' ').map(w=>`<span class="mw">${w}</span>`).join('')+'</p>';
const anchor=$('#features')||$('main');if(anchor)anchor.insertAdjacentElement('beforebegin',mf);

if(!L){const big=document.createElement('div');big.className='bigtext';big.setAttribute('aria-hidden','true');big.textContent='MOMENTS MOMENTS MOMENTS';
  const studio=$('#studio');if(studio){const pin=studio.querySelector('.studio-grid');pin&&pin.insertAdjacentElement('beforebegin',big)}}
const rail=document.createElement('nav');rail.className='rail';rail.setAttribute('aria-label','Sections');
const ids=[['hero','Experience'],['studio','Studio'],['features','Features'],['how','How it works'],['pricing','Pricing'],['waitlist','Early Access']];
rail.innerHTML=ids.map(i=>`<a href="#${i[0]}" data-l="${i[1]}" aria-label="${i[1]}"></a>`).join('');if(!L)document.body.append(rail);
const sh=document.createElement('div');sh.className='shapes';sh.setAttribute('aria-hidden','true');if(!L)document.body.prepend(sh);
const kinds=['ci','sq','tr'];
for(let i=0;i<(L?0:9);i++){const e=document.createElement('i');e.className='shp '+kinds[i%3];const s=40+Math.random()*120;e.style.cssText=`width:${s}px;height:${s}px;left:${Math.random()*92}%;top:${i*7+Math.random()*6}%`;e.dataset.sp=(.3+Math.random()*1.2).toFixed(2);sh.append(e)}
const onPageLoad=fn=>{if(document.readyState==='complete')fn();else addEventListener('load',fn,{once:true})};
function fit(){if(!L&&sh)sh.style.height=document.documentElement.scrollHeight+'px'}
onPageLoad(fit);addEventListener('resize',fit);

/* no-GSAP fallback: if GSAP never arrived, make injected content visible
   so nothing (buttons included) stays stuck invisible. */
onPageLoad(()=>{setTimeout(()=>{
  if(window.gsap&&window.ScrollTrigger)return;
  $$('#manifesto .mw').forEach(w=>{w.style.opacity=1;w.style.transform='none'});
},1500)});

/* lite-only: cheap manifesto word light-up (css-driven) */
if(L&&!reduce){
  const io=new IntersectionObserver(es=>es.forEach(e=>{e.target.classList.toggle('in',e.isIntersecting)}),{rootMargin:'120px 0px'});
  $$('#manifesto .mw').forEach(w=>{w.style.opacity=0;io.observe(w)});
}

/* footer wordmark */
const foot=$('.footer');if(foot){
  const wm=document.createElement('div');wm.className='wordmark';wm.setAttribute('aria-hidden','true');wm.textContent='AMNOX';foot.prepend(wm);
}
})();
