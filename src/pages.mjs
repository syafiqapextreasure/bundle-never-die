import { heroCarousel } from './carousels.mjs';
import { readFileSync } from 'node:fs';
import { event, albums, faq, vendors } from './data.mjs';
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const base='public/assets/';
const manifest=JSON.parse(readFileSync(base+'asset-manifest.json','utf8'));
export function img(name,alt,cls='',priority=false,sizes='(max-width: 760px) 100vw, min(48vw, 900px)',eager=priority){
 if(name==='brand-masthead')return `<img class="${cls}" src="/assets/brand-masthead.svg" width="672" height="144" alt="${esc(alt)}" ${priority?'fetchpriority="high"':'loading="lazy" decoding="async"'}>`;
 const src='/assets/'+name+'.webp';
 const asset=manifest[name];
 const variants=(asset?.variants||[]).map(v=>`${v.src} ${v.width}w`);
 const tag=`<img class="${cls}" src="${src}" ${asset?`width="${asset.width}" height="${asset.height}"`:''} ${variants.length?`srcset="${variants.join(', ')}" sizes="${sizes}"`:''} alt="${esc(alt)}" loading="${eager?'eager':'lazy'}" decoding="async" ${priority?'fetchpriority="high"':''}>`;
 if(priority)return tag.replace(' decoding="async"','');
 if(eager)return tag;
 // Native lazy loading can start several screens ahead on slow connections.
 // Keep responsive markup available to non-scripted visitors and crawlers.
 // Reserve the original aspect ratio without hiding linked images' accessible names.
 const blank=asset?` src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${asset.width}' height='${asset.height}'/%3E"`:'';
 return tag.replace(' src=', blank+' data-src=').replace(' srcset=', ' data-srcset=')+`<noscript>${tag}</noscript>`;
}
export const icon=name=>`<img class="icon icon-${name}" src="/assets/icon-${name}.webp" width="${manifest[`icon-${name}`].width}" height="${manifest[`icon-${name}`].height}" alt="" aria-hidden="true">`;
const arrow='<span aria-hidden="true" class="arrow">↗</span>';
export const button=(label,href,outline=false,extra='')=>`<a class="button${outline?' button-outline':''}" href="${esc(href)}" ${href.startsWith('http')?'target="_blank" rel="noopener noreferrer"':''} ${extra}>${label}<span aria-hidden="true" class="arrow">→</span></a>`;
const titleArt=(level,name,text,cls='')=>`<h${level} class="art-heading ${cls}"><span class="sr-only">${text}</span><img src="/assets/${name}.svg" width="${manifest[name].width}" height="${manifest[name].height}" class="display-lettering" ${level===1?'fetchpriority="high"':'loading="lazy"'} alt="" decoding="async"></h${level}>`;
const heading=(s,id='')=>`<h2 class="section-title"${id?` id="${id}"`:''}>${s}</h2>`;
const breadcrumb=label=>`<div class="breadcrumb"><a href="/">Utama</a><span aria-hidden="true">/</span><span>${label}</span></div>`;
export function header(page){
 const links=[['/','Utama'],['/tentang','Tentang'],['/program','Program'],['/sorotan','Sorotan'],['/komuniti','Komuniti']];
 return `<a class="skip-link" href="#main">Terus ke kandungan</a><header class="site-header ${page==='/'?'home-header':''}">
 <div class="nav-row"><button class="menu-toggle" aria-expanded="false" aria-controls="main-nav"><span aria-hidden="true">☰</span> Menu</button><nav id="main-nav" aria-label="Navigasi utama">${links.map(([p,l])=>`<a href="${p}"${page===p?' aria-current="page"':''}>${l}</a>`).join('')}</nav>${button('Muat turun poster (PDF)','/downloads/bundle-neverdie-vol-09-2027.pdf',false,'download type="application/pdf"')}</div>
 <div class="masthead"><a class="brand" href="/" aria-label="Bundle Neverdie Festival — halaman utama">${img('brand-masthead','Bundle Neverdie Festival','wordmark',true)}</a><p class="brand-subtitle">Kulim Bundle Vintage Neverdie</p>${page==='/'?'<span class="edition-stamp">VOL. 09</span>':''}</div>
 ${page==='/'?`<div class="category-line">BUNDLE & VINTAGE <i>│</i> HUB KOMUNITI <i>│</i> GAYA HIDUP</div>`:''}
 <div class="event-strip ${page==='/'?'hero-event-strip':''}">${page==='/'?img('logo-skull','Artwork Bundle Neverdie Festival','skull-logo',true):'<span class="edition-label">VOL. 09</span>'}<span class="event-date">1 & 2 MEI 2027</span><a href="${event.map}" target="_blank" rel="noopener noreferrer" class="venue">Kompleks Sukan KHTP,<br>Kulim, Kedah ${arrow}</a>${page==='/'?'<span class="coming-stamp">COMING SOON</span>':''}</div>
 </header>`;
}
export function closing(label='KITA JUMPA LAGI DI',link='/program',buttonLabel='Lihat program 2027'){
 return `<section class="closing red-panel"><div><p class="eyebrow">${label}</p><h2>VOL. 09</h2></div><div class="closing-info"><strong>1 & 2 MEI 2027</strong><p>${icon('pin')} ${event.venue}</p></div>${button(buttonLabel,link,true,link.endsWith('.ics')?'download':'')}</section>`;
}
export function footer(){return `<footer class="site-footer"><a href="/" class="footer-brand">${img('brand-masthead','Bundle Neverdie Festival','')}</a><p>Bebas. Bersama komuniti.</p><div class="footer-links"><a href="${event.group}" target="_blank" rel="noopener noreferrer">Facebook Brotherhood ${arrow}</a><a href="${event.page}" target="_blank" rel="noopener noreferrer">Halaman Facebook ${arrow}</a><a href="#top">Kembali ke atas ↑</a></div><small>© ${new Date().getFullYear()} Bundle Neverdie Festival</small></footer>`;}
const countries='<em>Thailand <b>•</b> Indonesia <b>•</b> Jepun <b>•</b> dan negara lain</em>';
function media(){return `<section class="media-section" id="media">${heading('LIPUTAN MEDIA')}<div class="press-grid"><article class="paper-card press-card"><p class="eyebrow">MYNEWSHUB <b>•</b> 2024</p>${img('press-2024','Suasana jualan bundle yang dipaparkan dalam liputan Mynewshub 2024')}<h3>Trend Festival Pakaian Bundle, Vintaj Semakin Popular, Angkat Nama Malaysia Di Mata Dunia</h3><a class="text-link" aria-label="Baca artikel MyNewsHub tentang festival pakaian bundle" href="https://www.mynewshub.tv/2024/07/trend-festival-pakaian-bundle-vintaj-semakin-popular-angkat-nama-malaysia-di-mata-dunia/" target="_blank" rel="noopener noreferrer">Baca artikel ${arrow}</a></article><article class="paper-card press-card"><p class="eyebrow">KITA REPORTERS <b>•</b> 22 OGOS 2025</p>${img('press-2025','Kolaj peniaga dan acara Bundle Never Die Returns, liputan 2025')}<h3>Perlukan festival bundle peringkat kebangsaan! Peniaga semakin ramai di Bundle Never Die Returns!</h3><a class="text-link" aria-label="Lihat keratan Kita Reporters tentang Bundle Never Die Returns" href="__KITA_ARTICLE__" target="_blank" rel="noopener noreferrer">Lihat keratan ${arrow}</a></article></div></section>`;}
function fuji(){return `<article class="fuji-feature">${img('fuji-sorotan','Poster Bundle Never Die di hadapan Gunung Fuji, Jepun')}<div><span class="tag">SOROTAN PROMOSI</span><h2>DARI KAKI<br>GUNUNG FUJI</h2><p>Poster Bundle Never Die dibawa ke Jepun — satu kenangan promosi komuniti di kaki Gunung Fuji.</p><p class="story-footnote">JEJAK KOMUNITI <span aria-hidden="true">✦</span> JEPUN</p></div></article>`;}
function vendorPreview(compact=false){
 const names=['Cikgu Nasir','Bundle Station','Pipers.my','Apai Jitra','ND Bundle','Crossover','Muck Seed','The Paklong Bundlerians','Life Style Bundle','Wandotco','Wak Jamili','Edie Clockwork'];
 return `<section class="vendor-card paper-card" id="vendor">${heading('KOMUNITI VENDOR 2026')}<span class="tag">ARKIB 2026</span><p class="italic">Sebahagian komuniti vendor 2026</p><ol class="vendor-preview">${names.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>${button('Lihat senarai penuh 2026','/komuniti#direktori')}</section>`;
}
function vendorSection(names){
 return `<section class="directory-list"><h3>Senarai vendor <span>${names.length}</span></h3>
 <ol>${names.map((name,i)=>`<li value="${i+1}"><span aria-hidden="true">${String(i+1).padStart(3,'0')}</span><b>${esc(name)}</b></li>`).join('')}</ol></section>`;
}

export function community(){
 const letters=[...new Set(vendors.map(name=>name[0].toUpperCase()))].sort();
 return `<main id="main" class="community-page">${breadcrumb('Komuniti')}
 <section class="vendor-intro">
  <div><span class="tag">KULIM &nbsp; ★ &nbsp; ARKIB 2026</span>
   <h1>Komuniti <em>Vendor</em></h1>
   <p>Kenali peniaga yang membawa koleksi bundle dan vintage mereka ke Bundle Neverdie Festival 2026 di Kulim.</p>
  </div>
  <figure><img src="/kenangan/p125.jpg" width="1280" height="853" alt="Tiga sahabat berbual di gerai pakaian bundle" fetchpriority="high"></figure>
 </section>
 <section id="direktori">
  <div class="directory-head"><h2>Direktori vendor</h2><a href="/downloads/vendor-2026.txt" download>Muat turun senarai <span aria-hidden="true">↓</span></a></div>
  <div id="vendor-tools" hidden>
   <div class="vendor-search"><label for="vendor-search">Cari vendor</label><input type="search" id="vendor-search" placeholder="Taip nama vendor" autocomplete="off"><button type="button" id="vendor-reset">Set semula</button></div>
   <div class="initials" role="group" aria-label="Tapis mengikut huruf pertama">
    ${['',...letters].map(letter=>`<button type="button" data-initial="${letter}" aria-pressed="${!letter}">${letter||'Semua'}</button>`).join('')}
   </div>
   <p role="status" id="vendor-status"></p>
  </div>
  ${vendorSection(vendors)}
 </section>
 <div class="join-community"><h2>Sertai komuniti</h2>${button('Facebook Brotherhood',event.group)}</div>
 ${closing()}</main>`;
}

export function home(){return `<main id="main" class="home-page">
 <h1 class="sr-only">Bundle Neverdie Festival Vol. 09, 1 & 2 Mei 2027 di Kulim, Kedah</h1>
 ${heroCarousel(img)}
 <section class="purpose" id="komuniti"><p class="eyebrow ruled">BUNDLE NEVERDIE FESTIVAL</p>${titleArt(2,'title-purpose','DARI KOMUNITI, UNTUK KOMUNITI.','purpose-art')}<p>Pertemuan tahunan komuniti bundle dan vintage. Kembali untuk volume kesembilan.</p><div class="purpose-grid"><article>${icon('group')}<h3>HUB BUNDLE & VINTAGE</h3><p>Membantu peniaga memasarkan barangan bundle dan vintage serta bertemu pelanggan dan pengumpul.</p></article><article>${icon('handshake')}<h3>ACARA BERSAMA<br>BROTHERHOOD</h3><p>Digerakkan melalui kerjasama dan usaha bersama komuniti bundle dan vintage.</p></article><article><img class="icon icon-independent" src="/assets/icon-independent.svg" width="64" height="64" alt="" aria-hidden="true"><h3>TANPA PENAJA</h3><p>Tanpa tajaan mana-mana pihak. Acara ini digerakkan melalui usaha bersama komuniti, untuk menyokong peniaga dan mengeratkan persaudaraan bundle.</p></article></div></section>
 <section class="home-program">${titleArt(2,'title-home-program','PROGRAM & SOROTAN','section-title')}<div class="home-program-grid"><article class="event-ticket paper-card"><p class="eyebrow">AKAN DATANG <b>•</b> VOL. 09</p><h3>Kulim Bundle<br>Vintage Neverdie</h3><p class="ticket-date">${icon('calendar')}1 & 2 MEI 2027</p><p>${icon('pin')}Kompleks Sukan KHTP,<br>Kulim, Kedah</p>${button('Simpan tarikh','/downloads/bundle-neverdie-2027.ics',false,'download')}<small>Butiran program akan diumumkan.</small></article>${[['JUALAN BUNDLE<br>& VINTAGE','program-caps','Pilihan pakaian bundle dan vintage daripada peniaga komuniti.'],['RUANG PENIAGA','international-03','Platform untuk peniaga kecil dan pengumpul memperluas jaringan.'],['PERTEMUAN<br>KOMUNITI','international-01','Berkumpul, berkongsi cerita dan meraikan minat yang sama.']].map(([t,p,c])=>`<a class="program-mini" href="/program"><h3 class="red-panel">${t}</h3>${img(p,t.replaceAll('<br>',' '),'',false,'(max-width: 760px) 44vw, min(21vw, 405px)')}<p>${c}</p></a>`).join('')}</div></section>
 <section class="home-history">${titleArt(2,'title-history','JEJAK KOMUNITI','section-title')}<div class="history-pair"><article><p class="eyebrow">SOROTAN TERDAHULU</p><h3>DARI KAKI GUNUNG FUJI</h3><a href="/sorotan#jejak">${img('fuji-home','Poster Bundle Never Die di Jepun')}</a><p>Poster Bundle Never Die di Jepun.</p></article><article><p class="eyebrow">IMBAS KEMBALI <b>•</b> 2026</p><h3>BUNDLE NEVERDIE 2026</h3><a href="/sorotan#acara-lepas">${img('community-2026','Foto berkumpulan Bundle Neverdie 2026')}</a><p>Kenangan bersama komuniti di Bundle Neverdie 2026.</p></article></div></section>
 ${media()}<section class="home-closing red-panel"><h2>SETAHUN SEKALI.<br>KOMUNITI SELAMANYA.</h2><div><strong>1 & 2 MEI 2027</strong><p>${icon('pin')} ${event.venue}</p></div>${button('Simpan tarikh','/downloads/bundle-neverdie-2027.ics',true,'download')}</section></main>`;}

export function about(){return `<main id="main" class="about-page">${breadcrumb('Tentang')}
 <section class="about-story"><div><span class="tag">CERITA BUNDLE NEVERDIE</span>${titleArt(1,'title-about','DARI PERKONGSIAN KE PERTEMUAN.','about-art')}<p class="story-lead">Bundle Neverdie Festival membuka ruang untuk peniaga memasarkan barangan bundle dan vintage. Daripada perkongsian dalam talian hingga pertemuan di acara, hubungan komuniti menjadi nadi festival ini.</p></div><figure class="torn-photo">${img('international-01','Tiga sahabat bertemu di gerai vintage','parallax-image',true)}<figcaption>Bertemu kerana minat yang sama.</figcaption></figure><p class="story-byline">Digerakkan bersama <strong>Bundle Group (Brotherhood)</strong>, melalui kerjasama komuniti, tanpa tajaan mana-mana pihak.</p></section>
 <section class="social-section">${heading('DUA SALURAN, SATU KOMUNITI.')}<div class="social-grid"><article class="paper-card social-card">${img('facebook-group-avatar','Artwork kumpulan Bundle Never Die Brotherhood','avatar',false,'(max-width: 760px) 81px, 17vw')}<div><h3><span class="facebook-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14.3 21v-8.2h2.8l.4-3.2h-3.2v-2c0-.9.3-1.5 1.6-1.5h1.7V3.2c-.3 0-1.3-.2-2.5-.2-2.5 0-4.2 1.5-4.2 4.3v2.4H8.1v3.2h2.8V21z"/></svg></span> Bundle Never Die<br>(brotherhood)</h3><p class="eyebrow">KUMPULAN FACEBOOK • PERSENDIRIAN</p><p class="italic">Ruang komuniti untuk berhubung dan berkongsi minat bundle & vintage.</p>${button('Sertai kumpulan',event.group)}</div></article><article class="paper-card social-card">${img('facebook-page-avatar','Artwork halaman Kulim bundle never die','avatar')}<div><h3><span class="facebook-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14.3 21v-8.2h2.8l.4-3.2h-3.2v-2c0-.9.3-1.5 1.6-1.5h1.7V3.2c-.3 0-1.3-.2-2.5-.2-2.5 0-4.2 1.5-4.2 4.3v2.4H8.1v3.2h2.8V21z"/></svg></span> Kulim bundle<br>never die</h3><p class="eyebrow">HALAMAN FACEBOOK</p><p class="italic">Ikuti cerita, foto dan perkembangan komuniti Bundle Neverdie.</p>${button('Ikuti halaman',event.page)}</div></article></div></section>
 <section class="international-section"><h2>SAHABAT MERENTAS SEMPADAN.</h2><p class="country-line">${countries}</p><p class="italic">Terima kasih kepada sahabat dari luar negara yang hadir menyokong acara dan komuniti bundle kita.</p><div class="international-triptych">${[['international-02','Sahabat memilih pakaian bundle'],['international-03','Dua pengunjung bersama baju vintage'],['international-05','Dua sahabat menunjukkan koleksi mereka']].map(([p,a])=>`<figure>${img(p,a)}</figure>`).join('')}</div><p class="italic">Sokongan yang menyatukan minat, cerita dan persahabatan.</p>${button('Lihat sorotan antarabangsa','/sorotan#antarabangsa')}</section>
 <div class="about-bottom">${vendorPreview(true)}<article class="tour-card paper-card"><h2>KOMUNITI DALAM<br>PERJALANAN</h2><span class="tag">BUNDLE NEVERDIE FESTIVAL TOUR</span><p class="eyebrow">ALOR SETAR, KEDAH • DISEMBER 2025</p>${img('tour-06','Tiga sahabat di Tour Alor Setar Disember 2025')}<p class="italic">Kenangan pertemuan, peniaga dan sahabat di Alor Setar.</p>${button('Lihat sorotan tour 2025','/sorotan#tour-2025')}</article></div>
 ${closing()}</main>`;}

export function program(){return `<main id="main" class="program-page">${breadcrumb('Program')}<section class="page-intro"><p class="eyebrow ruled">VOL. 09 • 2027</p>${titleArt(1,'title-program','PROGRAM FESTIVAL','intro-art')}<p>Dua hari untuk peniaga, pengumpul dan komuniti.</p><div class="program-date"><strong>${icon('calendar')}1 & 2 MEI 2027</strong><span>${icon('pin')}Kompleks Sukan KHTP,<br>Kulim, Kedah</span><span class="coming-stamp">COMING SOON</span></div></section>
 <figure class="program-hero">${img('program-racks','Dua sahabat di celah rak pakaian bundle','parallax-image',true,'min(100vw, 1920px)')}</figure>
 <section class="program-themes" id="ruang-komuniti">${heading('RUANG UNTUK KOMUNITI')}<div class="program-rows">${[['01','JUALAN BUNDLE & VINTAGE','home-hunt','Terokai barangan bundle dan vintage daripada komuniti peniaga. Setiap koleksi membawa gaya dan ceritanya sendiri.','racks-crop','BARANG LAMA, CERITA BAHARU'],['02','RUANG PENIAGA','program-caps','Ruang untuk memasarkan koleksi, bertemu pelanggan dan berkenalan dengan pengumpul yang berkongsi minat.','','KENALI PENIAGA & KOLEKSI'],['03','PERTEMUAN KOMUNITI','international-05','Bertemu sahabat, bertukar cerita dan meraikan minat yang sama. Persaudaraan terus hidup melalui setiap pertemuan.','friends-crop','MINAT YANG MENYATUKAN']].map(([n,t,p,c,cls,note])=>`<article class="program-row paper-card"><div class="program-photo ${cls}">${img(p,t,'',false,'(max-width: 760px) 94vw, (max-width: 1100px) 40vw, min(31vw, 590px)')}</div><div class="program-copy"><h3><span class="number-tag">${n}</span> <span>${t}</span></h3><p>${c}</p><p class="story-footnote">${note}</p></div></article>`).join('')}</div></section>
 <section class="schedule">${heading('JADUAL PROGRAM 2027')}<div class="schedule-grid">${['01','02'].map((n,i)=>`<article class="paper-card"><span class="tag">HARI ${n}</span><h3>${i+1} MEI 2027</h3><p class="italic"><strong>Jadual akan diumumkan.</strong></p><p>Masa dan butiran aktiviti menyusul.</p></article>`).join('')}</div>${button('Ikuti kemas kini',event.page)}</section>
 <section class="brotherhood navy-panel">${img('product-still-life','Denim, topi vintage dan penyangkut kayu')}<div><h2>ACARA BERSAMA<br>BUNDLE GROUP</h2><p class="brotherhood-sub">(BROTHERHOOD)</p><p>Digerakkan melalui kerjasama dan usaha bersama komuniti bundle dan vintage.</p><p class="italic">Tanpa tajaan mana-mana pihak.</p></div></section>
 <section class="archive-link paper-card"><div class="mini-postcards" aria-hidden="true"><span>KENANGAN</span><span>NEVERDIE</span></div><div><h2>NAK TENGOK<br>ACARA LEPAS?</h2><p>Kenangan dan cerita komuniti ada di halaman Sorotan.</p></div>${button('Terokai Sorotan','/sorotan')}</section>
 <section class="faq-section">${heading('SEBELUM KITA JUMPA')}<div class="faq-list">${faq.map(([q,a])=>`<details><summary>${q}<span aria-hidden="true">+</span></summary><p>${a}</p></details>`).join('')}</div></section>
 ${closing('JUMPA DI','/downloads/bundle-neverdie-2027.ics','Simpan tarikh')}</main>`;}

export function highlights(){return `<main id="main" class="highlights-page"><section class="page-intro"><p class="eyebrow ruled">SOROTAN KOMUNITI</p>${titleArt(1,'title-sorotan','CERITA YANG TERUS HIDUP.','intro-art')}<p>Acara lepas, wajah komuniti dan perjalanan Bundle Neverdie.</p></section><nav class="section-tabs" aria-label="Bahagian Sorotan"><a href="#acara-lepas">ACARA LEPAS</a><a href="#jejak">JEJAK KOMUNITI</a><a href="#media">LIPUTAN MEDIA</a></nav>
 <section class="event-archive" id="acara-lepas">${heading('ACARA LEPAS')}<p>Arkib acara komuniti mengikut turutan masa.</p><article class="archive-event"><div class="paper-card"><span class="tag">2026</span><h2>BUNDLE<br>NEVERDIE<br>2026</h2><p>Kenangan bersama peniaga, pengumpul dan komuniti bundle.</p>${button('Lihat galeri 2026','/galeri?album=komuniti')}</div><a class="archive-image" href="/galeri?album=komuniti">${img('community-2026','Foto komuniti Bundle Neverdie 2026','parallax-image',false)}</a></article>
 <article class="archive-event" id="tour-2025"><div class="paper-card"><span class="tag">DISEMBER 2025</span><h2>BUNDLE NEVERDIE<br>FESTIVAL TOUR</h2><h3 class="eyebrow">ALOR SETAR, KEDAH</h3><p>Kenangan tour bersama peniaga dan komuniti di Alor Setar.</p>${button('Lihat album tour 2025','/galeri?album=tour')}</div><a class="archive-image split-photo" href="/galeri?album=tour">${img('tour-06','Sahabat di Tour Alor Setar Disember 2025')}${img('tour-04','Koleksi baju band di gerai tour')}</a></article>
 <article class="archive-event returns-event" id="returns-2025"><div class="paper-card"><span class="tag">29–31 OGOS 2025</span><h2>BUNDLE<br>NEVER DIE<br>RETURNS</h2><p>Imbas kembali pertemuan peniaga, peminat vintage dan sahabat komuniti pada Ogos 2025.</p>${button('Lihat album Ogos 2025','/galeri?album=returns')}</div><a class="archive-image" href="/galeri?album=returns">${img('international-05','Pertemuan peminat koleksi vintage pada 31 Ogos 2025')}</a></article></section>
 <section class="cross-border-strip" id="antarabangsa"><div class="cross-story"><p class="eyebrow">MINAT SAMA, MERENTAS NEGARA</p><h2>SAHABAT<br>MERENTAS SEMPADAN</h2><p class="country-chips"><span>Thailand</span><span>Indonesia</span><span>Jepun</span><span>dan negara lain</span></p><p>Datang kerana koleksi, pulang dengan persahabatan. Terima kasih kepada sahabat luar negara yang hadir bersama komuniti kita.</p>${button('Lihat galeri antarabangsa','/galeri?album=antarabangsa')}</div><div class="cross-photos">${img('international-04','Peminat berkongsi koleksi vintage')}${img('international-06','Dua sahabat di pentas acara')}</div></section>
 <section id="jejak">${fuji()}</section>${media()}${closing('SETERUSNYA:')}</main>`;}


export function gallery(){
 const labels={komuniti:'Kulim 2026',tour:'Alor Setar 2025',returns:'Returns 2025',antarabangsa:'Sahabat antarabangsa'};
 const fallback=Object.entries(albums).map(([id,files])=>`<h2>${labels[id]}</h2><ul>${files.map(f=>`<li><a href="${esc(f.src)}">${esc(f.title)}</a></li>`).join('')}</ul>`).join('');
 return `<main id="main" class="gallery-page"><div id="buku">
 <div class="book-top"><h1><span class="sr-only">Buku Kenangan</span></h1>
 <div class="book-tabs" role="group" aria-label="Pilih acara">
 ${['komuniti','tour','returns'].map(id=>`<button data-event="${id}">${labels[id]}</button>`).join('')}
 </div></div>
 <div class="book-bar"><div id="subjects" role="group" aria-label="Tapis mengikut program"></div>
 <span id="totals" role="status"></span></div>
 <div id="prints"></div>
 <noscript>${fallback}</noscript>
 <div class="more-prints"><button class="button" id="more" hidden>Lihat lagi ↓</button>
 <span id="progress" aria-live="polite"></span></div>
 <nav class="book-links" aria-label="Lagi cerita komuniti"><a href="/sorotan#acara-lepas">← Sorotan acara lepas</a><a href="/galeri?album=antarabangsa#buku" id="friends">Sahabat antarabangsa →</a></nav>
 </div>${closing('JUMPA DI')}</main>
 <dialog id="viewer" aria-label="Paparan penuh">
<div class="v-head"><span id="v-label"></span><button id="close" autofocus aria-label="Tutup">×</button></div>
<div id="stage"></div>
<div class="v-controls"><button aria-label="Sebelumnya" id="back">←</button><div aria-live="polite"><strong id="caption"></strong><span id="position"></span></div><button id="next" aria-label="Seterusnya">→</button></div>
<div class="v-source"><span id="basis"></span><a id="original" target="_blank" rel="noopener">Buka fail ↗</a></div>
</dialog>
 <script type="application/json" id="book-data">${JSON.stringify({labels,albums}).replaceAll('<','\\u003c')}</script>`;
}
