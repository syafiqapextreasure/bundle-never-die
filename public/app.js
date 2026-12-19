const $=(s,p=document)=>p.querySelector(s);
const $$=(s,p=document)=>[...p.querySelectorAll(s)];
function loadPhoto(img,offscreen=false){
 if(!img.dataset.src)return;
 img.loading='eager';
 if(offscreen)img.fetchPriority='low';
 if(img.dataset.srcset)img.srcset=img.dataset.srcset;
 img.src=img.dataset.src;
 img.removeAttribute('data-src');
 img.removeAttribute('data-srcset');
}
const pending=$$('img[data-src]');
if(pending.length && 'IntersectionObserver' in window && !document.documentElement.dataset.capture){
 const nearby=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting,boundingClientRect} of entries)if(isIntersecting){
   loadPhoto(target,boundingClientRect.top>=innerHeight);nearby.unobserve(target);
  }
 },{rootMargin:'380px 0px'});
 pending.forEach(img=>nearby.observe(img));
 addEventListener('beforeprint',()=>pending.forEach(img=>loadPhoto(img)));
}else pending.forEach(img=>loadPhoto(img));
const menu=$('.menu-toggle'),nav=$('#main-nav');
function closeMenu(){nav?.classList.remove('is-open');menu?.setAttribute('aria-expanded','false');}
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('is-open',open);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('is-open')){closeMenu();menu.focus();}});
document.addEventListener('click',e=>{if(!e.target.closest('.nav-row'))closeMenu();});
for(const dialog of $$('dialog')){
 $('.close-dialog',dialog)?.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
}
const tools=$('#vendor-tools');
if(tools){
 const field=$('#vendor-search'), letters=$$('[data-initial]',tools);
 const section=$('.directory-list');
 const entries=$$('li',section).map(item=>({item,name:$('b',item).textContent.toLowerCase()}));
 function filter(initial=''){
  const query=field.value.trim().toLowerCase();
  let total=0;
  for(const button of letters)button.setAttribute('aria-pressed',String(button.dataset.initial===initial));
  for(const {item,name} of entries){
   item.hidden=!name.startsWith(initial.toLowerCase())||!name.includes(query);
   if(!item.hidden)total++;
  }
  section.hidden=!total;
  $('h3 span',section).textContent=total;
  $('#vendor-status').textContent=!total?'Tiada padanan. Cuba nama lain.':query||initial?`${total} nama ditemui`:'';
 }
 for(const button of letters)button.addEventListener('click',()=>{field.value='';filter(button.dataset.initial);});
 field.addEventListener('input',()=>filter());
 $('#vendor-reset').addEventListener('click',()=>{field.value='';filter();field.focus();});
 tools.hidden=false;
 filter();
}
// Count intent only. Never send link text, vendor queries, identities or outbound URLs.
const festivalActions=new Map([
 ['/downloads/bundle-neverdie-vol-09-2027.pdf','poster_click'],
 ['/downloads/bundle-neverdie-2027.ics','calendar_click'],
 ['/downloads/vendor-2026.txt','directory_download_click'],
 ['https://www.google.com/maps/search/?api=1&query=Kompleks+Sukan+KHTP+Kulim+Kedah','directions_click'],
 ['https://www.facebook.com/groups/296109614676375/','community_group_click'],
 ['https://www.facebook.com/profile.php?id=100063553256783','festival_page_click']
]);
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href]');
 const action=link&&festivalActions.get(link.getAttribute('href'));
 if(action&&!e.defaultPrevented&&typeof window.gtag==='function'){
  window.gtag('event',action);
 }
});
const motion=matchMedia('(prefers-reduced-motion: reduce)');let scheduled=false;
const moving=$$('.parallax-image');
function parallax(){scheduled=false;for(const el of moving){const rect=el.parentElement.getBoundingClientRect();const offset=motion.matches?0:Math.max(-14,Math.min(14,(innerHeight/2-rect.top-rect.height/2)*.035));el.style.setProperty('--parallax',`${offset}px`);}}
if(moving.length)addEventListener('scroll',()=>{if(!scheduled&&!motion.matches){scheduled=true;requestAnimationFrame(parallax);}},{passive:true});
motion.addEventListener('change',parallax);
if(moving.length)requestAnimationFrame(parallax);
