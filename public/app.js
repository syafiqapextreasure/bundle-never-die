import './carousels.js';
const $=(s,p=document)=>p.querySelector(s);
const $$=(s,p=document)=>[...p.querySelectorAll(s)];
const menu=$('.menu-toggle'),nav=$('#main-nav');
function closeMenu(){nav?.classList.remove('is-open');menu?.setAttribute('aria-expanded','false');}
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('is-open',open);});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
document.addEventListener('click',e=>{if(!e.target.closest('.nav-row'))closeMenu();});
for(const dialog of $$('dialog')){
 $('.close-dialog',dialog)?.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
}
const tools=$('#vendor-tools');
if(tools){
 const field=$('#vendor-search'), letters=$$('[data-initial]',tools);
 const sections=$$('.directory-list').map(section=>({
  section, entries:$$('li',section).map(item=>({item,name:$('b',item).textContent.toLowerCase()}))
 }));
 function filter(initial=''){
  const query=field.value.trim().toLowerCase();
  let total=0;
  for(const button of letters)button.setAttribute('aria-pressed',String(button.dataset.initial===initial));
  for(const {section,entries} of sections){
   let count=0;
   for(const {item,name} of entries){
    item.hidden=!name.startsWith(initial.toLowerCase())||!name.includes(query);
    if(!item.hidden)count++;
   }
   section.hidden=!count;
   $('h3 span',section).textContent=count;
   total+=count;
  }
  $('#vendor-status').textContent=!total?'Tiada padanan. Cuba nama lain.':query||initial?`${total} nama ditemui`:'';
 }
 for(const button of letters)button.addEventListener('click',()=>{field.value='';filter(button.dataset.initial);});
 field.addEventListener('input',()=>filter());
 $('#vendor-reset').addEventListener('click',()=>{field.value='';filter();field.focus();});
 tools.hidden=false;
 filter();
}
const motion=matchMedia('(prefers-reduced-motion: reduce)');let scheduled=false;
function parallax(){scheduled=false;for(const el of $$('.parallax-image')){const rect=el.parentElement.getBoundingClientRect();const offset=motion.matches?0:Math.max(-14,Math.min(14,(innerHeight/2-rect.top-rect.height/2)*.035));el.style.setProperty('--parallax',`${offset}px`);}}
addEventListener('scroll',()=>{if(!scheduled&&!motion.matches){scheduled=true;requestAnimationFrame(parallax);}},{passive:true});
motion.addEventListener('change',parallax);parallax();
