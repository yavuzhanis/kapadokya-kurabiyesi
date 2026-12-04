'use strict';
(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(reduce.matches)return;
const root=document.documentElement, tr=root.lang==='tr', clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>Array.from(p.querySelectorAll(s));
const make=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls});
const progress=make('div','motion-progress');progress.setAttribute('aria-hidden','true');document.body.append(progress);
// Reveal original wordmark by line, with no change to accessible text.
$$('.wordmark > span').forEach(el=>{const inner=make('span','word-inner');inner.textContent=el.textContent;el.replaceChildren(inner)});
const footer=$('.footer-word');if(footer){const span=document.createElement('span');span.textContent=footer.textContent;footer.replaceChildren(span)}
const seen=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-in');seen.unobserve(e.target)}}),{threshold:0.01,rootMargin:'0px 0px -2% 0px'});
const revealEls=[];
const reveal=(el,cls='motion-reveal',delay=0)=>{if(!el)return;el.classList.add(cls);el.style.setProperty('--delay',`${delay}ms`);revealEls.push(el);seen.observe(el)};
function sweepReveals(){const limit=innerHeight+40;revealEls.forEach(el=>{if(!el.classList.contains('is-in')&&el.getBoundingClientRect().top<=limit){el.classList.add('is-in');seen.unobserve(el)}});if(footer&&!footer.classList.contains('is-in')&&footer.getBoundingClientRect().top<=limit){footer.classList.add('is-in');seen.unobserve(footer)}}
$$('.section-heading').forEach(el=>[...el.children].forEach((child,i)=>reveal(child,'motion-reveal',i*95)));
$$('.printed-menu>a,.journal>a,.mini-grid>a,.two-col>div,.subhero>*').forEach((el,i)=>reveal(el,'motion-reveal',(i%3)*75));
$$('.journal img,.story-cover,.two-col>img').forEach(el=>reveal(el,'motion-photo'));
$$('.product-grid:not(#classics .product-grid) .product-card').forEach((el,i)=>reveal(el,'motion-reveal',(i%4)*90));
if(footer)seen.observe(footer);
// A genuine scroll-controlled, four-stage sticky narrative. Tabs remain keyboard accessible.
const journey=$('#journey');let js, jpin, meter, counter, tabList=[], jindex=0, jumpUntil=0;
if(journey){
 const tabs=$('.tabs',journey), panels=$$('.step-panel',journey);tabList=$$('[role=tab]',tabs);
 js=make('div','journey-stage');jpin=make('div','journey-sticky');tabs.before(js);js.append(jpin);
 const guide=make('div','journey-guide');counter=document.createElement('b');counter.textContent='01 / 04';const hint=make('span','scroll-hint');hint.textContent=tr?'Kaydırarak keşfedin ↓':'Scroll to explore ↓';guide.append(counter,hint);jpin.append(guide,tabs);
 meter=make('div','journey-meter');meter.setAttribute('aria-hidden','true');meter.append(document.createElement('i'));jpin.append(meter,...panels);
 panels.forEach(p=>{const img=$('img',p);if(img)img.loading='eager'});
 const updateIndex=i=>{jindex=i;counter.textContent=`0${i+1} / 0${tabList.length}`;if(!js.classList.contains('is-pinned'))meter.style.setProperty('--journey-progress',(i+1)/tabList.length)};
 document.addEventListener('journey:change',e=>{const i=tabList.indexOf(e.detail);if(i>=0)updateIndex(i)});
 const jump=i=>{if(!js.classList.contains('is-pinned'))return;const d=js.offsetHeight-jpin.offsetHeight, top=js.getBoundingClientRect().top+scrollY-pinTop();jumpUntil=performance.now()+950;window.scrollTo({top:top+d*(i+.5)/tabList.length,behavior:'smooth'})};
 tabList.forEach((t,i)=>{t.addEventListener('click',()=>{if(!automatic)jump(i)});t.addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){jump(tabList.findIndex(x=>x.getAttribute('aria-selected')==='true'))}})});
 updateIndex(0);
}
// Horizontal product showcase uses real scroll position, not a timed slideshow.
let cs,cp,cv,ct,cm,cc, cprev,cnext;
const classics=$('#classics');if(classics){const grid=$('.product-grid',classics);if(grid){cs=make('div','classics-stage');cp=make('div','classics-sticky');cv=make('div','classics-viewport');grid.before(cs);cs.append(cp);cp.append(cv);cv.append(grid);ct=grid;ct.classList.add('classics-track');const controls=make('div','classics-controls');cprev=document.createElement('button');cnext=document.createElement('button');cprev.type=cnext.type='button';cprev.textContent=tr?'Önceki':'Previous';cnext.textContent=tr?'Sonraki':'Next';cprev.setAttribute('aria-label',tr?'Önceki ambalaj':'Previous packaging');cnext.setAttribute('aria-label',tr?'Sonraki ambalaj':'Next packaging');cm=make('div','journey-meter');cm.setAttribute('aria-hidden','true');cm.append(document.createElement('i'));cc=make('span','classics-counter');cc.textContent='01 / 04';controls.append(cprev,cm,cc,cnext);cp.append(controls);const move=dir=>{if(cs.classList.contains('is-pinned')){const d=cs.offsetHeight-cp.offsetHeight, start=cs.getBoundingClientRect().top+scrollY-pinTop();const current=clamp((scrollY-start)/Math.max(1,d));scrollTo({top:start+clamp(current+dir/3)*d,behavior:'smooth'})}else cv.scrollBy({left:dir*(ct.firstElementChild.offsetWidth+16),behavior:'smooth'})};cprev.onclick=()=>move(-1);cnext.onclick=()=>move(1);cv.addEventListener('scroll',()=>requestTick(),{passive:true});}}
// Image preview follows pointer on desktop, without blocking the menu link.
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&$('.printed-menu')){const preview=make('div','menu-preview'),img=document.createElement('img');img.alt='';preview.setAttribute('aria-hidden','true');preview.append(img);document.body.append(preview);$$('.printed-menu>a').forEach(a=>{a.addEventListener('pointerenter',()=>{img.src=$('img',a).src;preview.classList.add('active')});a.addEventListener('pointermove',e=>{preview.style.left=`${clamp(e.clientX+115,170,innerWidth-170)}px`;preview.style.top=`${clamp(e.clientY,155,innerHeight-155)}px`});a.addEventListener('pointerleave',()=>preview.classList.remove('active'))});window.addEventListener('scroll',()=>preview.classList.remove('active'),{passive:true})}
const hero=$('.hero'),story=$('.story-band');let automatic=false, ticking=false;
const pinTop=()=>($('.header')?.offsetHeight||66)+14;
function measure(){root.style.setProperty('--pin-top',`${pinTop()}px`);const pin=matchMedia('(min-width:900px) and (min-height:660px)').matches;if(js){js.classList.toggle('is-pinned',pin&&!document.body.classList.contains('experience-home'));js.style.setProperty('--journey-height',`${jpin.offsetHeight}px`)}if(cs){cs.classList.toggle('is-pinned',pin);cs.style.setProperty('--classics-height',`${cp.offsetHeight}px`);if(!pin)ct.style.transform=''}requestTick()}
function frame(){ticking=false;sweepReveals();const y=scrollY,h=innerHeight,max=document.documentElement.scrollHeight-h;progress.style.transform=`scaleX(${max>0?clamp(y/max):0})`;

 if(hero){const r=hero.getBoundingClientRect();if(r.bottom>0)hero.style.setProperty('--hero-shift',`${clamp(-r.top/Math.max(1,r.height))*36}px`)}
 if(js&&js.classList.contains('is-pinned')){const d=js.offsetHeight-jpin.offsetHeight,p=clamp((pinTop()-js.getBoundingClientRect().top)/Math.max(1,d));meter.style.setProperty('--journey-progress',p);const next=Math.min(tabList.length-1,Math.floor(p*tabList.length));if(next!==jindex&&performance.now()>jumpUntil){automatic=true;selectTab(tabList[next]);automatic=false;}}
 if(cs){const distance=Math.max(0,ct.scrollWidth-cv.clientWidth);let p;if(cs.classList.contains('is-pinned')){p=clamp((pinTop()-cs.getBoundingClientRect().top)/Math.max(1,cs.offsetHeight-cp.offsetHeight));ct.style.transform=`translate3d(${-distance*p}px,0,0)`}else p=distance?clamp(cv.scrollLeft/distance):0;cm.style.setProperty('--journey-progress',Math.max(.02,p));cc.textContent=`0${1+Math.round(p*3)} / 04`;}
 if(story){const r=story.getBoundingClientRect();if(r.bottom>0&&r.top<h){const p=clamp((h-r.top)/(h+r.height));story.style.setProperty('--story-shift',`${(p-.5)*110}px`);story.style.setProperty('--story-text-shift',`${(p-.5)*-28}px`)}}
}
function requestTick(){if(!ticking){ticking=true;requestAnimationFrame(frame)}}
root.classList.add('motion-ready');measure();window.addEventListener('resize',measure,{passive:true});window.addEventListener('scroll',requestTick,{passive:true});window.addEventListener('load',measure,{once:true});document.fonts?.ready.then(measure);if('ResizeObserver'in window){const ro=new ResizeObserver(measure);if(jpin)ro.observe(jpin);if(cp)ro.observe(cp)}
})();
