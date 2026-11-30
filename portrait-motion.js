/* First scroll resolves the hand and eye strip as one layer; native sticky releases at its end. */
(()=>{
 'use strict';
 const about=document.querySelector('#about');
 const layer=about?.querySelector('.portrait-moving-layer');
 if(!about||!layer)return;
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 let track,frame=0,last=-1,ready=false;
 const clamp=n=>Math.max(0,Math.min(1,n));
 function update(){
  frame=0;if(!ready)return;
  const active=!preference.matches;
  track.classList.toggle('is-active',active);
  const distance=track.offsetHeight-about.offsetHeight;
  const p=active?clamp((16-track.getBoundingClientRect().top)/Math.max(1,distance)):1;
  if(p!==last){layer.style.transform=`translateX(${-145*(1-p)}px)`;last=p}
  about.dataset.portraitProgress=p.toFixed(3);
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 function reset(){
  ready=false;cancelAnimationFrame(frame);
  layer.style.transform='';
  if(track){track.replaceWith(about);track=null}
 }
 async function prepare(){
  try{
   await Promise.all(['portrait-halftone.jpg','portrait-clean-plate.jpg'].map(async file=>{
    const image=new Image();image.src=new URL(`assets/${file}`,document.baseURI).href;
    await image.decode();
   }));
   if(!document.querySelector('link[href*="portrait-motion.css"]')?.sheet)return;
   track=document.createElement('div');track.className='portrait-scroll-track';
   about.before(track);track.append(about);ready=true;
   update();
   window.addEventListener('scroll',schedule,{passive:true});
   window.addEventListener('resize',schedule,{passive:true});
   window.addEventListener('pageshow',schedule);
   preference.addEventListener('change',schedule);
   if('ResizeObserver' in window){const observer=new ResizeObserver(schedule);observer.observe(about)}
  }catch{reset()}
 }
 prepare();
})();
