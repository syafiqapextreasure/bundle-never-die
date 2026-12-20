'use strict';
const $=id=>document.getElementById(id);
const {albums,labels}=JSON.parse($('book-data').textContent);
let event='komuniti';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const animate=(node,frames,ms,delay=0)=>{if(!motion.matches)node.animate(frames,{duration:ms,delay,easing:'cubic-bezier(.2,.72,.25,1)',fill:'backwards'})};
const viewer=$('viewer');
let list=[],current=0,source;
function openItem(i,trigger){
  if(trigger)source=trigger;
  current=(i+list.length)%list.length;
  const x=list[current],media=el(x.duration?'video':'img');
  media.src=x.src;
  if(x.duration){media.poster=x.thumb;media.controls=true;media.playsInline=true;media.preload='metadata';media.setAttribute('aria-label',x.title)}
  else media.alt=x.title;
  $('stage').replaceChildren(media);
  $('v-label').textContent=labels[event]+'  /  '+x.cat;
  $('caption').textContent=x.title;
  $('position').textContent=(current+1)+' / '+list.length;
  $('basis').textContent=x.duration?'Video · '+x.duration:'Foto';
  $('original').href=x.src;
  $('next').disabled=$('back').disabled=list.length===1;
  if(!viewer.open)viewer.showModal();
  animate(media,[{opacity:.2,transform:'scale(.965)'},{opacity:1,transform:'none'}],240);
  if(trigger&&x.duration)media.play().catch(()=>{});
}
$('close').onclick=()=>viewer.close();
viewer.onclose=()=>{$('stage').replaceChildren();source?.focus({preventScroll:true})};
$('next').onclick=()=>openItem(current+1);
$('back').onclick=()=>openItem(current-1);
viewer.onkeydown=e=>{
 if(e.target.tagName==='VIDEO')return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();openItem(current+(e.key==='ArrowRight'?1:-1))}
};
let start;
$('stage').ontouchstart=e=>{start=e.touches.length===1&&e.target.tagName==='IMG'?e.touches[0]:null};
$('stage').ontouchend=e=>{
 if(!start)return;
 const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
 if(Math.abs(dx)>50&&Math.abs(dx)>2*Math.abs(dy))openItem(current+(dx<0?1:-1));
 start=null;
};
function book(){
 const tabs=Array.from(document.querySelectorAll('[data-event]'));
 function requested(){
   const id=new URLSearchParams(location.search).get('album');
   return Object.hasOwn(albums,id)?id:'komuniti'
 }
 let subject='Semua',shown=0;
 const observer=new IntersectionObserver(entries=>{
   let order=0;
   entries.forEach(({target,isIntersecting})=>{
    if(!isIntersecting)return;
    observer.unobserve(target);
    animate(target,[{opacity:0,transform:'translateY(20px) rotate(3deg) scale(.98)'},{opacity:1,transform:'rotate(var(--turn))'}],410,Math.min(order++*46,250))
   })
 });
 const thumbnails=new IntersectionObserver(entries=>{
   for(const entry of entries){
     if(!entry.isIntersecting)continue;
     const image=entry.target;
     if(entry.boundingClientRect.top>=innerHeight)image.fetchPriority='low';
     image.src=image.dataset.thumb;
     thumbnails.unobserve(image);
   }
 },{rootMargin:'90px 0px'});
 function append(){
   const initial=shown;
   const batch=document.createDocumentFragment();
   for(;shown<Math.min(initial+10,list.length);shown++){
     const i=shown,x=list[i],card=el('button',null,'print');
     if([1,3,7].includes(i%10)&&!x.duration)card.classList.add('tape');
     const image=el('img');image.alt='';image.decoding='async';
     if(i<2)image.src=x.thumb;
     else{image.dataset.thumb=x.thumb;thumbnails.observe(image)}
     image.style.setProperty('--y',x.y+'%');
     const caption=el('span',null,'print-note');
     caption.append(el('span',x.title),el('b','No. '+String(x.number).padStart(3,'0')));
     card.append(image,caption);
     if(x.duration)card.append(el('span','▶ Video  '+x.duration,'video-tag'));
     card.onclick=()=>openItem(i,card);
     batch.append(card);
   }
   for(const card of batch.children)observer.observe(card);
   $('prints').append(batch);
   $('more').hidden=shown===list.length;
   $('progress').textContent=shown+' daripada '+list.length;
 }
 function render(turn=false){
   tabs.forEach(t=>t.setAttribute('aria-pressed',t.dataset.event===event));
   const pool=albums[event];
   pool.forEach((x,i)=>x.number=i+1);
   $('friends').textContent=event==='antarabangsa'?'Kembali ke Kulim 2026 →':'Sahabat antarabangsa →';
   $('friends').href='/galeri?album='+(event==='antarabangsa'?'komuniti':'antarabangsa')+'#buku';
   const categories=['Semua',...new Set(pool.map(x=>x.cat)),...(pool.some(x=>x.duration)?['Video']:[])];
   if(!categories.includes(subject))subject='Semua';
   $('subjects').replaceChildren(...categories.map(name=>{
      const b=el('button',name);
      b.setAttribute('aria-pressed',name===subject);
      b.onclick=()=>{subject=name;render();[...$('subjects').children].find(n=>n.textContent===name)?.focus({preventScroll:true})};
      return b
   }));
   list=pool.filter(x=>subject==='Semua'||(subject==='Video'?x.duration:x.cat===subject));
   const videos=list.filter(x=>x.duration).length;
   const counts=[list.length>videos?(list.length-videos)+' foto':'',videos?videos+' video':''].filter(Boolean);
   $('totals').textContent=(event==='antarabangsa'?labels[event]+' · ':'')+counts.join(' · ');
   thumbnails.disconnect();observer.disconnect();$('prints').replaceChildren();shown=0;append();
   if(turn)animate($('prints'),[{opacity:.4,transform:'perspective(1500px) rotateY(-8deg) translateX(18px)'},{opacity:1,transform:'none'}],430)
 }
 tabs.forEach(t=>t.onclick=()=>{
   if(event===t.dataset.event)return;
   event=t.dataset.event;subject='Semua';render(true);
   const url=new URL(location.href);
   url.searchParams.set('album',event);
   history.pushState(null,'',url)
 });
 $('more').onclick=()=>{const first=shown;append();$('prints').children[first]?.focus({preventScroll:true})};
 function restore(){
   if(viewer.open)viewer.close();
   event=requested();subject='Semua';render()
 }
 window.addEventListener('popstate',restore);
 restore()
}
book();
