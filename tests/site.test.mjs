import test from 'node:test';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {readFile,stat,mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,dirname,join,relative} from 'node:path';
import {pathToFileURL} from 'node:url';
import worker from '../src/worker.mjs';
import {routes} from '../src/data.mjs';
import {albums,vendors} from '../src/data.mjs';
const env={ASSETS:{async fetch(request){const url=new URL(request.url);const file='dist/'+(url.pathname==='/'?'index.html':url.pathname.slice(1)+(url.pathname.includes('.')?'':'.html'));try{return new Response(request.method==='HEAD'?null:await readFile(file),{headers:{'content-type':file.endsWith('.html')?'text/html':'application/octet-stream'}});}catch{return new Response(await readFile('dist/404.html'),{status:404,headers:{'content-type':'text/html'}});}}}};
const request=(path,options={})=>worker.fetch(new Request('https://festival.example'+path,options),env);

test('directory file is downloadable with a canonical signal to Komuniti',async()=>{
 const res=await request('/downloads/vendor-2026.txt');
 assert.equal(res.headers.get('Link'),'<https://festival.example/komuniti>; rel="canonical"');
 assert.match(await res.text(),/Cikgu Nasir/);
});

test('responsive slides, declared image sizes and verified venue address',async()=>{
 for(const path of routes){
  const html=await (await request(path)).text();
  assert.match(html,/rel="preload" href="\/assets\/newspaper-paper.webp" as="image"/);
  for(const [tag] of html.matchAll(/<img [^>]+>/g)){
   assert.match(tag,/width="\d+"/);
   assert.match(tag,/height="\d+"/);
   assert.match(tag,/alt="/);
  }
  if(path==='/')assert.equal((html.match(/<figure class="hero-slide"[^>]*><img [^>]*srcset=[^>]*loading="eager"/g)||[]).length,3);
  if(path==='/program'){
   assert.match(html,/19, Jalan Hi-tech 1, Kulim Hi-tech Park, 09000 Kulim/);
   assert.match(html,/"postalCode":"09000"/);
   assert.match(html,/href="\/downloads\/bundle-neverdie-2027.ics"\s+download/);
  }
 }
});

test('festival actions emit only allowlisted event names and never send search text',async()=>{
 const actions=[],handlers=[];
 const document={querySelector:()=>null,querySelectorAll:()=>[],addEventListener(type,fn){if(type==='click')handlers.push(fn)}};
 const window={gtag:(...args)=>actions.push(args)};
 runInNewContext((await readFile('dist/app.js','utf8')).replace("import './carousels.js';",''),{
  window,document,matchMedia:()=>({matches:true,addEventListener(){}}),addEventListener(){}
 });
 const links=new Set();
 for(const path of routes){
  for(const [,href] of (await (await request(path)).text()).matchAll(/<a [^>]*href="([^"]+)"/g))links.add(href.replaceAll('&amp;','&'));
 }
 for(const href of links){
  const target={closest:()=>({getAttribute:()=>href,textContent:'sample private search'})};
  for(const fn of handlers)fn({target});
 }
 assert.deepEqual(actions.sort(),['calendar_click','community_group_click','directions_click','directory_download_click','festival_page_click','poster_click'].map(x=>['event',x]));
});

test('GA4 is installed once on every production HTML page, including 404, and absent from previews',async()=>{
 for(const route of [...routes,'/missing']){
  const response=await worker.fetch(new Request('https://www.bundleneverdie.com'+route),env);
  const html=await response.text();
  assert.equal((html.match(/https:\/\/www.googletagmanager.com\/gtag\/js\?id=G-ZWP1RDB3S9/g)||[]).length,1);
  assert.equal((html.match(/gtag\('config', 'G-ZWP1RDB3S9'\)/g)||[]).length,1);
  assert.match(html,/<head><!-- Google tag/);
  assert.ok(html.indexOf("gtag('config'")<html.indexOf('googletagmanager.com'));
 }
 for(const origin of ['http://127.0.0.1:4173','https://preview.workers.dev']){
  const html=await (await worker.fetch(new Request(origin+'/'),{...env,SITE_URL:'https://www.bundleneverdie.com'})).text();
  assert.ok(!html.includes('googletagmanager.com'));assert.ok(!html.includes('G-ZWP1RDB3S9'));
 }
});

test('analytics flushes on load or early interaction exactly once',async()=>{
 const html=await (await worker.fetch(new Request('https://www.bundleneverdie.com/'),env)).text();
 const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 for(const first of ['load','pointerdown','keydown','visibilitychange','pagehide','timeout']){
  const tags=[],handlers=new Map();
  const events={addEventListener:(type,cb)=>handlers.set(type,cb),removeEventListener:type=>handlers.delete(type)};
  const context={...events,document:{...events,head:{append:tag=>tags.push(tag)},createElement:()=>({})},
   setTimeout:cb=>handlers.set('timeout',cb),clearTimeout:()=>handlers.delete('timeout')};
  context.window=context;
  runInNewContext(script,context);
  assert.equal(tags.length,0);
  context.gtag('event','poster_click');
  assert.deepEqual(Array.from(context.dataLayer,x=>x[0]),['js','config','event']);
  handlers.get(first)();
  for(const cb of [...handlers.values()])cb();
  assert.equal(tags.length,1);
  assert.equal(tags[0].src,'https://www.googletagmanager.com/gtag/js?id=G-ZWP1RDB3S9');
 }
});

test('production uses HTTPS www with path/query-preserving redirects and consistent discovery URLs',async()=>{
 for(const origin of ['https://bundleneverdie.com','http://bundleneverdie.com','http://www.bundleneverdie.com']){
  const response=await worker.fetch(new Request(origin+'/galeri?album=tour&utm_source=facebook'),env);
  assert.equal(response.status,301);
  assert.equal(response.headers.get('location'),'https://www.bundleneverdie.com/galeri?album=tour&utm_source=facebook');
 }
 const prodRequest=path=>worker.fetch(new Request('https://www.bundleneverdie.com'+path),{...env,SITE_URL:'https://bundleneverdie.com'});
 const html=await (await prodRequest('/tentang')).text();
 assert.match(html,/rel="canonical" href="https:\/\/www.bundleneverdie.com\/tentang"/);
 const xml=await (await prodRequest('/sitemap.xml')).text();
 assert.equal((xml.match(/<loc>https:\/\/www.bundleneverdie.com\//g)||[]).length,routes.length);
 assert.match(await (await prodRequest('/robots.txt')).text(),/Sitemap: https:\/\/www.bundleneverdie.com\/sitemap.xml/);
});

test('Worker boots without build-time content files',async()=>{
 const sandbox=await mkdtemp(join(tmpdir(),'neverdie-worker-'));
 const originalCwd=process.cwd();
 const sourceRoot=resolve('src');const visited=new Set();
 async function copyModule(file){
  if(visited.has(file))return;visited.add(file);
  const code=await readFile(file,'utf8');const target=join(sandbox,relative(sourceRoot,file));
  await mkdir(dirname(target),{recursive:true});await writeFile(target,code);
  for(const match of code.matchAll(/(?:from\s*|import\s*)['"](\.[^'"]+\.mjs)['"]/g))await copyModule(resolve(dirname(file),match[1]));
 }
 try {
  await copyModule(resolve('src/worker.mjs'));
  process.chdir(sandbox);
  const isolated=await import(pathToFileURL(join(sandbox,'worker.mjs')).href);
  const response=await isolated.default.fetch(new Request('https://festival.example/sitemap.xml'),{});
  assert.equal(response.status,200);assert.match(await response.text(),/\/galeri<\/loc>/);
 }finally{process.chdir(originalCwd);await rm(sandbox,{recursive:true,force:true});}
});
test('six pages have unique metadata, one H1 and runtime canonical URLs',async()=>{const titles=new Set();for(const route of routes){const res=await request(route);assert.equal(res.status,200);const html=await res.text();assert.equal((html.match(/<h1\b/g)||[]).length,1);assert.ok(html.includes(`rel="canonical" href="https://festival.example${route}"`));assert.ok(!html.includes('__SITE_ORIGIN__'));assert.ok(html.includes('lang="ms"'));titles.add(html.match(/<title>(.*?)<\/title>/)[1]);}assert.equal(titles.size,routes.length);});
test('header has only five intended links; galleries entered through Sorotan',async()=>{for(const route of routes){const html=await (await request(route)).text();const nav=html.match(/<nav id="main-nav"[\s\S]*?<\/nav>/)[0];assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['/','/tentang','/program','/sorotan','/komuniti']);if(!['/sorotan','/galeri'].includes(route))assert.ok(!/href="\/galeri/.test(html));}assert.match(await (await request('/sorotan')).text(),/href="\/galeri\?album=komuniti"/);});
test('old html and slash URLs redirect without losing query parameters',async()=>{for(const path of ['/tentang.html','/tentang/','/index.html']){const res=await request(path+'?x=1');assert.equal(res.status,301);assert.equal(new URL(res.headers.get('location')).pathname,path==='/index.html'?'/':'/tentang');assert.equal(new URL(res.headers.get('location')).search,'?x=1');}});
test('all referenced local HTML and CSS resources exist',async()=>{const refs=new Set();for(const file of ['index.html','tentang.html','program.html','sorotan.html','galeri.html','komuniti.html']){const html=await readFile('dist/'+file,'utf8');for(const match of html.matchAll(/(?:src|href|poster)="(\/[^"#?]*)(?:[^" ]*)"/g))refs.add(match[1]);for(const match of html.matchAll(/(\/assets\/[^ ,"<>]+\.webp)/g))refs.add(match[1]);}for(const file of ['styles.css','refinements.css','book.css','community.css','fonts/fonts.css']){const css=await readFile('dist/'+file,'utf8');for(const match of css.matchAll(/url\(['"]?(\/[^)'" ]+)/g))refs.add(match[1]);}for(const path of refs){if(routes.includes(path))continue;await assert.doesNotReject(stat('dist'+path),path);}});
test('sitemap lists every clean route and robots names sitemap',async()=>{const xml=await (await request('/sitemap.xml')).text();assert.equal((xml.match(/<url>/g)||[]).length,routes.length);assert.ok(!xml.includes('.html'));assert.match(await(await request('/robots.txt')).text(),/Sitemap: https:\/\/festival.example\/sitemap.xml/);});
test('event facts, date-only schema and calendar are consistent',async()=>{const html=await(await request('/program')).text();const schemas=JSON.parse(html.match(/application\/ld\+json">(.*?)<\/script>/)[1]);const e=schemas.find(s=>s['@type']==='Event');assert.equal(e.startDate,'2027-05-01');assert.equal(e.endDate,'2027-05-02');assert.match(e.name,/09/);assert.equal(e.location.address.addressLocality,'Kulim');assert.ok(!e.offers);const ics=await readFile('dist/downloads/bundle-neverdie-2027.ics','utf8');assert.match(ics,/DTEND;VALUE=DATE:20270503/);assert.match(ics,/DTSTART;VALUE=DATE:20270501/);});
test('404, unsupported methods and HEAD have correct behavior',async()=>{assert.equal((await request('/missing')).status,404);assert.equal((await request('/',{method:'POST'})).status,405);const res=await request('/tentang',{method:'HEAD'});assert.equal(res.status,200);assert.equal(await res.text(),'');assert.equal(res.headers.get('x-content-type-options'),'nosniff');});
test('custom domain overrides canonical origin and archive year is 2026',async()=>{const res=await worker.fetch(new Request('https://preview.workers.dev/tentang'),{...env,SITE_URL:'https://custom.example'});const html=await res.text();assert.match(html,/rel="canonical" href="https:\/\/custom.example\/tentang"/);assert.match(html,/KOMUNITI VENDOR 2026/);assert.ok(!html.includes('pelan tapak'));});

test('Buku Kenangan supports large albums and existing Sorotan links',async()=>{
 const html=await (await request('/galeri?album=komuniti')).text();
 const highlights=await (await request('/sorotan')).text();
 assert.ok(albums.komuniti.length>=80);
 assert.match(html,/Buku Kenangan/);
 assert.doesNotMatch(html,/WhatsApp|Cadangan acara|Padanan kukuh|semakan.html/);
 const data=JSON.parse(html.match(/id="book-data">(.*?)<\/script>/)[1]);
 assert.deepEqual(data.albums,albums);
 for(const id of ['komuniti','tour','returns','antarabangsa']){
  assert.ok(highlights.includes('/galeri?album='+id));
  assert.ok(data.albums[id].length);
 }
 assert.ok(albums.returns.some(x=>x.src==='/assets/tour-02.webp'));
 assert.ok(!albums.tour.some(x=>x.src==='/assets/tour-02.webp'));
});
test('documentary photographs are not repeated across sections on the same page',async()=>{
 const photoNames=new Set(['home-vendors','home-denim','home-hunt','community-2026','program-racks','program-caps','press-2024','press-2025',...Array.from({length:6},(_,i)=>`international-0${i+1}`),...Array.from({length:6},(_,i)=>`tour-0${i+1}`)]);
 for(const name of ['index','tentang','program','sorotan']){
  const html=await readFile(`dist/${name}.html`,'utf8');
  const scripted=html.replace(/<noscript>[\s\S]*?<\/noscript>/g,'');
  const photos=[...scripted.matchAll(/<img[^>]*\bsrc="\/assets\/([^"/]+)\.webp"/g)].map(x=>x[1]).filter(x=>photoNames.has(x));
  assert.equal(photos.length,new Set(photos).size,`${name} repeats a photograph`);
 }
});
test('unique gallery media have working previews, captions and full files',async()=>{
 const files=Object.values(albums).flat();
 assert.equal(new Set(files.map(x=>x.src)).size,files.length);
 assert.equal(files.filter(x=>x.duration).length,5);
 for(const x of files){
  assert.ok(x.title&&x.cat&&x.y>=0&&x.y<=100);
  assert.equal(Boolean(x.duration),x.src.endsWith('.mp4'));
  for(const path of [x.thumb,x.src]){
   assert.match(path,/^\/(assets|kenangan)\/[a-z0-9-]+\.(jpg|webp|mp4)$/);
   assert.ok((await stat('public'+path)).size>0);
  }
 }
});

test('Komuniti shows a single alphabetical 2026 directory with a matching download',async()=>{
 const html=await (await request('/komuniti')).text();
 const file=await readFile('dist/downloads/vendor-2026.txt','utf8');
 assert.match(html,/ARKIB 2026/);
 assert.equal((html.match(/class="directory-list"/g)||[]).length,1);
 assert.doesNotMatch(html+file,/Nama tambahan dalam rekod tapak|Sesetengah nama mungkin|Senarai utama/i);
 assert.ok(vendors.includes('Acap') && vendors.includes('Cikgu Nasir'));
 const rows=[...html.matchAll(/<li value="(\d+)"><span aria-hidden="true">(\d+)<\/span><b>(.*?)<\/b>/g)];
 assert.deepEqual(rows.map(m=>m.slice(1)),vendors.map((name,i)=>[String(i+1),String(i+1).padStart(3,'0'),name]));
 assert.deepEqual(file.trim().split('\n').slice(3),[...vendors].sort((a,b)=>a.localeCompare(b,'ms')));
 assert.match(await (await request('/tentang')).text(),/href="\/komuniti#direktori"/);
});
test('all headers download the Vol. 09 poster and six headings are vector assets',async()=>{
 const pdf='/downloads/bundle-neverdie-vol-09-2027.pdf';
 assert.equal((await readFile('dist'+pdf)).subarray(0,5).toString(),'%PDF-');
 const titles=new Set();
 for(const path of routes){
  const html=await (await request(path)).text();
  assert.ok(html.includes(`href="${pdf}"  download type="application/pdf"`));
  for(const [,src] of html.matchAll(/src="(\/assets\/title-[a-z-]+\.svg)"/g)){
   titles.add(src);
   assert.match(await readFile('dist'+src,'utf8'),/<path /);
  }
 }
 assert.equal(titles.size,6);
});

test('mobile delivery prioritises the first screen and preserves no-script photos',async()=>{
 for(const path of routes){
  const html=await (await request(path)).text();
  assert.match(html,/newspaper-paper-tile\.webp" as="image" media="\(max-width:760px\)"/);
  assert.equal(html.includes('src="/carousels.js"'),path==='/');
  assert.match(html,/\.nav-row nav\.is-open/);
  assert.equal(html.includes('.program-rows{'),path==='/program');
  assert.equal(html.includes('.book-top{'),path==='/galeri');
  if(path==='/tentang')assert.match(html,/\.route-tentang \.closing/);
  if(path==='/komuniti')assert.match(html,/rel="preload" as="image" href="\/kenangan\/p125.jpg"/);
  assert.doesNotMatch(html,/swapunicode-range|rel="stylesheet"/);
  for(const [,src] of html.matchAll(/href="(\/fonts\/[^"]+-core\.woff2)"/g))assert.ok((await stat('dist'+src)).size);
  for(const [,src] of html.matchAll(/ data-src="([^"]+)"/g))assert.ok(html.includes(` src="${src}"`));
 }
});
