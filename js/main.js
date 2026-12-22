/* ============================================================
   main.js — core: intro, reveals, nav, studio, showcase,
   performance guards. No GSAP dependency for base function.
   ============================================================ */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
/* ---------- lightweight, privacy-safe analytics shim (no PII, no third-party script) ----------
   Dispatches a CustomEvent('amnox:track') and forwards to window.dataLayer if present,
   so a real analytics provider (GA4/Plausible/etc.) can be wired in later with zero code changes here. */
function amnoxTrack(name,data){try{const detail=Object.assign({name,ts:Date.now()},data||{});document.dispatchEvent(new CustomEvent('amnox:track',{detail}));if(window.dataLayer&&typeof window.dataLayer.push==='function')window.dataLayer.push(Object.assign({event:name},data||{}))}catch(e){}}
window.amnoxTrack=amnoxTrack;
const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(pointer:fine)').matches;
const isLite=()=>root.classList.contains('lite');
const onPageLoad=fn=>{if(document.readyState==='complete')fn();else addEventListener('load',fn,{once:true})};
const yearEl=$('#year');if(yearEl)yearEl.textContent=new Date().getFullYear();

/* ---------- intro (short + skippable) ---------- */
const intro=$('#intro');let introDone=false;
function endIntro(){if(introDone)return;introDone=true;revealInit();
  if(intro){intro.classList.add('out');setTimeout(()=>intro.remove(),900)}}
if(intro){
  const skip=$('#introSkip');
  skip&&skip.addEventListener('click',endIntro);
  addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Enter')endIntro()});
  addEventListener('click',e=>{if(intro&&!introDone&&e.target.closest('.intro, .intro *'))endIntro()},true);
  let seen=false;try{seen=sessionStorage.getItem('amnoxIntro')==='1';sessionStorage.setItem('amnoxIntro','1')}catch(e){}
  setTimeout(endIntro,reduce||seen?50:(isLite()?1100:2300));
}else{revealInit()}
/* failsafe: never let content stay hidden — force reveal after 2.2s no matter what */
setTimeout(()=>$$('.rv,.split,.steps').forEach(el=>el.classList.add('in')),2200);

/* ---------- split headings into masked words ---------- */
function splitNode(n,ctr){[...n.childNodes].forEach(c=>{
  if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t)){f.append(' ');return}
    const w=document.createElement('span');w.className='w';const i=document.createElement('i');i.textContent=t;i.style.transitionDelay=(ctr.n++*50)+'ms';w.append(i);f.append(w)});c.replaceWith(f)}
  else if(c.nodeType===1&&c.tagName!=='BR')splitNode(c,ctr)})}
$$('.split').forEach(el=>{if(el.dataset.splitDone)return;el.dataset.splitDone='1';splitNode(el,{n:0})});
$$('.card,.step,.pc,.showcase,.studio-grid,.head p,.download .lead,.download .btn,.download .fine,.trial-callout').forEach(el=>el.classList.add('rv'));
let revealDone=false;
function revealVisible(){
  const vh=window.innerHeight||document.documentElement.clientHeight;
  $$('.rv,.split,.steps').forEach(el=>{
    if(el.classList.contains('in'))return;
    const r=el.getBoundingClientRect();
    if(r.top<=vh*0.98)el.classList.add('in');
  });
}
function revealInit(){
  if(revealDone)return;revealDone=true;
  revealVisible();
  if('IntersectionObserver'in window){
    const io=new IntersectionObserver(es=>es.forEach(e=>{
      if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}
    }),{threshold:0.01,rootMargin:'0px 0px -24px 0px'});
    $$('.rv,.split,.steps').forEach(el=>{if(!el.classList.contains('in'))io.observe(el)});
  }else{
    $$('.rv,.split,.steps').forEach(el=>el.classList.add('in'));
  }
  addEventListener('scroll',revealVisible,{passive:true});
  onPageLoad(revealVisible);
}

/* ---------- nav ---------- */
const nav=$('#navlinks'),menu=$('#menu');
if(menu&&nav){
  menu.addEventListener('click',()=>{const o=nav.classList.toggle('open');menu.setAttribute('aria-expanded',o)});
  $$('a',nav).forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded',false)}));
}
const ind=$('#navInd'),links=nav?$$('a[href^="#"]',nav):[];
function setInd(a){links.forEach(l=>l.classList.toggle('on',l===a));if(a&&ind){ind.style.left=a.offsetLeft+'px';ind.style.width=a.offsetWidth+'px'}else if(ind)ind.style.width='0'}
const secMap=[['#hero',0],['#studio',1],['#features',2],['#how',3],['#pricing',4]];
if('IntersectionObserver'in window&&nav){
  const navIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const m=secMap.find(s=>'#'+e.target.id===s[0]);if(m)setInd(links[m[1]])}}),{rootMargin:'-45% 0px -50% 0px'});
  secMap.forEach(s=>{const el=$(s[0]);el&&navIO.observe(el)});
  addEventListener('resize',()=>setInd($('a.on',nav)));
}

/* ---------- scroll progress hairline + back-top ---------- */
const prog=$('#progress'),back=$('#backTop');
let tick=false;
function upd(){tick=false;const m=root.scrollHeight-innerHeight;prog.style.transform='scaleX('+(m>0?Math.min(scrollY/m,1):0)+')';back&&back.classList.toggle('show',scrollY>800)}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});
back&&back.addEventListener('click',()=>scrollTo({top:0,behavior:reduce?'auto':'smooth'}));

/* ---------- hero tilt, magnetic buttons, cursor light ---------- */
const stage=$('#heroStage'),card=$('#appCard');
if(fine&&!reduce){
  stage&&stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.animation='none';card.style.transform=`rotateY(${-14+x*18}deg) rotateX(${7-y*14}deg)`});
  stage&&stage.addEventListener('pointerleave',()=>{card.style.transform='';card.style.animation=''});
  $$('.magnetic').forEach(el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.28}px)`});el.addEventListener('pointerleave',()=>el.style.transform='')});
  const sc=$('#scTilt'),scw=$('#showcase');
  scw&&scw.addEventListener('pointermove',e=>{const r=sc.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;sc.style.transform=`rotateY(${x*8}deg) rotateX(${-y*6}deg)`});
  scw&&scw.addEventListener('pointerleave',()=>sc.style.transform='');
}

/* ============================================================
   STUDIO — aspect switcher (9:16 / 1:1 / 16:9) + 4-step pipeline
   ============================================================ */
const fr=$('#studioFrame'),frImg=$('#studioFrameImg'),frL=$('#studioFrameLabel');
const fmt={'9/16':'9:16','1/1':'1:1','16/9':'16:9'};
const frSrc={'9/16':'assets/frame-916.webp','1/1':'assets/frame-11.webp','16/9':'assets/frame-169.webp'};
let fv='9/16',ft='cover';
/* pre-warm the two non-default frames */
if('IntersectionObserver'in window){const w=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){['1/1','16/9'].forEach(k=>{const i=new Image();i.src=frSrc[k]});w.disconnect()}},{rootMargin:'400px 0px'});fr&&w.observe(fr)}else['1/1','16/9'].forEach(k=>{const i=new Image();i.src=frSrc[k]});

function updFrame(){
  if(!fr)return;
  fr.style.aspectRatio=fv;
  fr.style.width='min('+(fv==='16/9'?380:fv==='1/1'?290:210)+'px,100%)';
  /* Fill = the clip rendered in this format; Whole video = the full 16:9 source fitted inside */
  const want=ft==='cover'?frSrc[fv]:frSrc['16/9'];
  if(!frImg.src.endsWith(want)){
    fr.style.opacity='0';fr.style.transform='scale(.96)';
    setTimeout(()=>{frImg.src=want;frImg.alt='Amnox clip preview '+fmt[fv];fr.style.opacity='1';fr.style.transform='none'},180);
  }
  frImg.style.objectFit=ft==='cover'?'cover':'contain';
  frL.textContent=fmt[fv]+' · '+(ft==='cover'?'Fill':'Whole video');
}
fr&&(fr.style.transition='opacity .3s ease,transform .3s ease');

/* pipeline rail */
const steps=$$('.p-step'),pImg=$('#pImg'),pTitle=$('#pTitle'),pDesc=$('#pDesc');
let pCur=0,pTimer=null;
function setStep(i){
  if(!steps.length)return;
  pCur=i;
  steps.forEach((s,k)=>s.classList.toggle('on',k===i));
  const d=steps[i].dataset;
  const want=innerWidth<700?d.img640:d.img;
  if(pImg&&!pImg.src.endsWith(want)){
    pImg.style.opacity='0';
    setTimeout(()=>{pImg.src=want;pImg.alt='Amnox '+d.t+' interface';pImg.style.opacity='1'},200);
  }
  if(pImg)pImg.style.transition='opacity .3s ease';
  if(pTitle)pTitle.innerHTML=steps[i].dataset.t;
  if(pDesc)pDesc.textContent=d.d;
}
function startPipeLoop(){stopPipeLoop();if(reduce)return;setStep(pCur);pTimer=setInterval(()=>{if(!document.hidden)setStep((pCur+1)%steps.length)},3200)}
function stopPipeLoop(){if(pTimer){clearInterval(pTimer);pTimer=null}}
if(steps.length){
  steps.forEach((s,i)=>s.addEventListener('click',()=>{setStep(i);startPipeLoop()}));
  if('IntersectionObserver'in window){
    new IntersectionObserver(es=>es.forEach(e=>{e.isIntersecting?startPipeLoop():stopPipeLoop()}),{rootMargin:'100px 0px'}).observe($('.studio-rail')||steps[0]);
  }else startPipeLoop();
  steps.forEach(s=>{const i=new Image();i.decoding='async';i.src=s.dataset.img640});
}

/* shared segmented controls (aspect / fit) */
$$('.seg-ctl[data-group]').forEach(g=>g.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  $$('button',g).forEach(x=>x.classList.toggle('on',x===b));
  const v=b.dataset.v,k=g.dataset.group;
  if(k==='format')fv=v;if(k==='fit')ft=v;
  updFrame();
}));
updFrame();

/* ============================================================
   Product showcase (tabs with lazy swap)
   ============================================================ */
const scImg=$('#scImg'),scBox=$('.sc-img'),scL=$('#scLabel');
const pick=b=>innerWidth<700?(b.dataset.src640||b.dataset.src):b.dataset.src;
let warmed=false;
function warm(){if(warmed)return;warmed=true;$$('.sc-tabs button').forEach(b=>{const i=new Image();i.decoding='async';i.src=pick(b)})}
if('IntersectionObserver'in window){const wio=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){warm();wio.disconnect()}},{rootMargin:'600px 0px'});wio.observe($('#showcase'))}else warm();
const scMeta=$('#scMeta');
function showTab(b,src){
  $$('.sc-tabs button').forEach(x=>x.classList.toggle('on',x===b));
  if(!scBox)return;
  scBox.classList.add('swap');
  setTimeout(()=>{scImg.removeAttribute('srcset');scImg.src=src||pick(b);scImg.alt='Amnox '+b.dataset.l.toLowerCase();scL.textContent=b.dataset.l;scBox.classList.remove('swap')},260);
}
$$('.sc-tabs button').forEach(b=>b.addEventListener('click',()=>{
  if(scMeta)scMeta.hidden=true;
  showTab(b);
  amnoxTrack('workflow_tab_click',{tab:b.dataset.l,source:'tabs'});
}));

/* preview controls (format / framing / caption style): demo against the captions tab */
const capTab=$$('.sc-tabs button').find(b=>b.dataset.l==='Caption styles');
let scF='9/16',scFr='fill',scC='clean';
const capNames={clean:'Clean',hl:'Highlighted',min:'Minimal'},frNames={fill:'Fill',whole:'Whole video'};
function updScMeta(){
  if(!scMeta)return;
  scMeta.hidden=false;
  scMeta.textContent=scF+' · '+frNames[scFr]+' · '+capNames[scC]+' captions';
}
$$('.sc-ctl-group .seg-ctl').forEach(g=>g.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  $$('button',g).forEach(x=>x.classList.toggle('on',x===b));
  const v=b.dataset.v;
  if(g.dataset.group==='scFormat')scF=v;else if(g.dataset.group==='scFrame')scFr=v;else if(g.dataset.group==='scCap')scC=v;
  if(capTab)showTab(capTab);
  updScMeta();
  amnoxTrack('workflow_tab_click',{tab:'Caption styles',source:'preview-toggle',format:scF,framing:scFr,caption:scC});
}));

/* ============================================================
   WebGL scene: particles, rings, core. Falls back silently.
   ============================================================ */
let stopGL=()=>{};
function loadGL(){if(isLite()||reduce||window.THREE)return window.THREE&&!isLite()&&initGL();
  const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';sc.async=true;sc.onload=()=>{if(!isLite())initGL()};sc.onerror=()=>{const c=$('#gl');c&&c.remove()};document.head.append(sc)}
function initGL(){
  const cv=$('#gl');if(!window.THREE||!cv){return}
  let r;try{r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:false,powerPreference:'low-power'})}catch(e){cv.remove();return}
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(55,1,.1,60);cam.position.z=7;
  const g=new THREE.Group();sc.add(g);
  const N=1100,pos=new Float32Array(N*3),col=new Float32Array(N*3),c1=new THREE.Color('#22d3ee'),c2=new THREE.Color('#06b6d4');
  for(let i=0;i<N;i++){const rad=2+Math.random()*9,th=Math.random()*6.283,ph=Math.acos(2*Math.random()-1);pos.set([rad*Math.sin(ph)*Math.cos(th),rad*Math.sin(ph)*Math.sin(th),rad*Math.cos(ph)],i*3);const c=c1.clone().lerp(c2,Math.random());col.set([c.r,c.g,c.b],i*3)}
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));pg.setAttribute('color',new THREE.BufferAttribute(col,3));
  const pts=new THREE.Points(pg,new THREE.PointsMaterial({size:.04,vertexColors:true,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));g.add(pts);
  const rings=[[2.2,'#22d3ee'],[2.9,'#35c4f5'],[3.6,'#06b6d4']].map((d,i)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(d[0],.012,8,160),new THREE.MeshBasicMaterial({color:d[1],transparent:true,opacity:.5}));m.rotation.set(1.2+i*.4,i*.7,0);g.add(m);return m});
  const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.9,1),new THREE.MeshBasicMaterial({color:'#22d3ee',wireframe:true,transparent:true,opacity:.3}));g.add(core);
  function size(){const w=innerWidth,h=innerHeight;r.setPixelRatio(1);r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();g.position.x=w>960?2.2:0}
  size();addEventListener('resize',size);
  let mx=0,my=0,sp=0,run=true,vel=0,pl=0;
  addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
  addEventListener('scroll',()=>{const m=document.documentElement.scrollHeight-innerHeight;sp=m>0?scrollY/m:0;vel=Math.min(Math.abs(scrollY-pl),90);pl=scrollY},{passive:true});
  document.addEventListener('visibilitychange',()=>{run=!document.hidden;if(run)loop()});
  let t=0,last=0;stopGL=()=>{run=false;cv.remove();try{r.dispose()}catch(e){}};
  function frame(){t+=.004;pts.rotation.y=t*.6+sp*3;pts.rotation.x=sp*1.2;rings.forEach((m,i)=>{m.rotation.z+=.003*(i%2?-1:1);m.rotation.x+=.0015});vel*=.92;pts.rotation.z+=vel*.0008;const sk=1+vel*.004;rings.forEach(m=>m.scale.setScalar(sk));core.rotation.y=t*2+vel*.05;core.rotation.x=t;
    g.position.x+=((innerWidth>960?2.2-sp*5:0)-g.position.x)*.05;cam.position.z=7-sp*3;cam.position.x+=(mx*1.2-cam.position.x)*.04;cam.position.y+=(-my*.8-cam.position.y)*.04;cam.lookAt(0,0,0);r.render(sc,cam)}
  function loop(now){if(!run)return;requestAnimationFrame(loop);if(now-last<30)return;last=now;frame()}
  reduce?frame():loop();
}
addEventListener('visibilitychange',()=>{const v=$('.bg-video');if(v&&v.dataset.on){document.hidden?v.pause():v.play().catch(()=>{})}});

/* ---------- background video: capable devices only, after everything else ---------- */
function loadVideo(){const v=$('.bg-video');if(!v)return;const sd=(navigator.connection||{}).saveData;if(reduce||sd){v.remove();return}
  v.muted=true;v.setAttribute('muted','');v.src=v.dataset.src;v.dataset.on='1';v.load();const go=()=>v.play().catch(()=>{});go();
  ['touchstart','click','scroll'].forEach(ev=>addEventListener(ev,()=>{if(v.paused&&!document.hidden)go()},{once:true,passive:true}))}

/* ---------- pause CSS animations of off-screen sections ---------- */
if('IntersectionObserver'in window){const aio=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('off',!e.isIntersecting)),{rootMargin:'120px 0px'});
  const watch=()=>$$('main>section,.footer').forEach(el=>aio.observe(el));watch();onPageLoad(()=>setTimeout(watch,400))}

/* ---------- FPS watchdog: switch to lite mode if the device struggles ---------- */
function watchdog(){if(isLite()||reduce)return;let bad=0,frames=0,t0=0,tries=0;
  function f(now){if(document.hidden||introLive()){t0=0;frames=0;return requestAnimationFrame(f)}
    if(!t0){t0=now;frames=0}frames++;
    if(now-t0>=2000){const fps=frames/((now-t0)/1000);t0=0;tries++;bad=fps<32?bad+1:Math.max(0,bad-1);
      if(bad>=2){root.classList.add('lite');stopGL();staticStory();return}
      if(tries>=6)return}
    requestAnimationFrame(f)}
  requestAnimationFrame(f)}
function introLive(){return !!document.getElementById('intro')}

/* ---------- collapse empty sections / dead media so no black voids remain ---------- */
function pruneEmpty(){
  $$('img[data-shot],.sc-img img,.shot img').forEach(im=>im.addEventListener('error',()=>{const f=im.closest('.shot,.sc-img');f&&(f.hidden=true)}));
  $$('main>section').forEach(el=>{
    if(el.id==='story'||el.classList.contains('marquee'))return;
    const hasContent=el.textContent.trim().length>0||el.querySelector('img,video,canvas,svg,input,button,iframe');
    if(!hasContent)el.hidden=true;
  });
}
onPageLoad(()=>{
  pruneEmpty();
  initStory();
  setInd(links[0]);
  const idle=window.requestIdleCallback||(f=>setTimeout(f,400));
  idle(()=>{loadVideo();loadGL();watchdog()},{timeout:2500});
});
/* ---------- story ScrollTrigger demo ---------- */
let storyTL=null;
function staticStory(){root.classList.add('nogsap');try{storyTL&&storyTL.scrollTrigger&&storyTL.scrollTrigger.kill();storyTL&&storyTL.revert()}catch(e){}storyTL=null}
function initStory(){
  const titles=[[0,'A long video.','Scroll to follow the moments.'],[.25,'Find the moments.','The timeline highlights the moments worth keeping.'],[.5,'Frame each one.','Shape each moment into a short clip.'],[.75,'Style the captions.','Clean, highlighted or minimal.']];
  if(isLite()||!window.gsap||!window.ScrollTrigger){root.classList.add('nogsap');const T=$('#stTitle');if(T)T.textContent='From one video to many clips.';const S=$('#stSub');if(S)S.textContent='Clean, highlighted or minimal captions.';return}
  gsap.registerPlugin(window.ScrollTrigger);const T=$('#stTitle'),S=$('#stSub');let cur=-1;
  gsap.set('.clip',{scale:.6,y:50});
  const tl=storyTL=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{trigger:'#story',start:'top top',end:'bottom bottom',scrub:.6,
    onUpdate:s=>{let k=0;titles.forEach((t,i)=>{if(s.progress>=t[0])k=i});if(k!==cur){cur=k;if(T)T.textContent=titles[k][1];if(S)S.textContent=titles[k][2]}}}});
  tl.to('.st-video',{scale:.62,y:-95,duration:1})
    .to('.st-tl',{opacity:1,duration:.4},.7)
    .to('.seg',{opacity:1,stagger:.2,duration:.4},1)
    .to('.st-video',{opacity:0,scale:.4,duration:.8},2).to('.st-tl',{opacity:0,y:30,duration:.8},2)
    .to('.clip',{opacity:1,scale:1,y:0,stagger:.25,duration:.9},2.1).to({},{duration:.6});
}
})();
