const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const capturing=document.documentElement.dataset.capture==='true';
const hero=$('.hero-carousel');
if(hero){
 const slides=$$('.hero-slide',hero);let index=1,paused=false,visible=false,lastY=0,travel=0,lastChange=0;
 function show(next){index=(next+slides.length)%slides.length;slides.forEach((s,i)=>{s.dataset.position=i===index?'center':i===(index+slides.length-1)%slides.length?'left':'right';});$('.hero-status',hero).textContent=`${String(index+1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')}`;lastChange=performance.now();}
 $('.hero-prev',hero).addEventListener('click',()=>show(index-1));$('.hero-next',hero).addEventListener('click',()=>show(index+1));
 $('.hero-pause',hero).addEventListener('click',e=>{paused=!paused;e.currentTarget.setAttribute('aria-pressed',String(paused));e.currentTarget.textContent=paused?'Sambung gerakan':'Jeda gerakan';});
 new IntersectionObserver(e=>{visible=e[0].isIntersecting;lastY=scrollY;},{threshold:.2}).observe(hero);
 addEventListener('scroll',()=>{const delta=scrollY-lastY;lastY=scrollY;if(capturing||!visible||paused||reduced.matches||hero.matches(':focus-within')){travel=0;return;}travel+=delta;if(Math.abs(travel)>180&&performance.now()-lastChange>750){show(index+(travel>0?1:-1));travel=0;}},{passive:true});
 setInterval(()=>{if(!capturing&&visible&&!paused&&!reduced.matches&&!document.hidden&&!hero.matches(':hover,:focus-within')&&performance.now()-lastChange>5500)show(index+1);},6000);
}
