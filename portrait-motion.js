/* First scroll resolves the offset eye strip; native sticky releases at its end. */
(()=>{
 'use strict';
 const about=document.querySelector('#about');
 const eyes=about?.querySelector('.portrait-eyes');
 if(!about||!eyes)return;
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 let track,frame=0,last=-1,ready=false;
 const clamp=n=>Math.max(0,Math.min(1,n));
 function update(){
  frame=0;if(!ready)return;
  const active=!preference.matches;
  track.classList.toggle('is-active',active);
  const distance=track.offsetHeight-about.offsetHeight;
  const p=active?clamp((16-track.getBoundingClientRect().top)/Math.max(1,distance)):1;
  if(p!==last){eyes.style.transform=`translateX(${-155*(1-p)}px)`;last=p}
  about.dataset.portraitProgress=p.toFixed(3);
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 function reset(){
  ready=false;cancelAnimationFrame(frame);
  eyes.style.transform='';
  if(track){track.replaceWith(about);track=null}
 }
 async function prepare(){
  try{
   const image=new Image();image.src=new URL('assets/portrait-halftone.jpg',document.baseURI).href;
   await image.decode();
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
