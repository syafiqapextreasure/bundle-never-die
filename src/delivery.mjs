import {readFile} from 'node:fs/promises';
import postcss from 'postcss';

// Keep uncommon characters on the original full faces. The small WOFF2 files
// contain the same outlines, metrics, hinting and layout features for site text.
const coreRange='U+0020-007E,U+00A0,U+00A9,U+00B7,U+2013-2014,U+2018-2019,U+201C-201D,U+2022,U+2026,U+2191-2193,U+2197';
function fontCSS(css){
 const subset=css.match(/@font-face\s*\{[^}]*\}/g)
  .filter(rule=>/roboto-serif-condensed-0\.ttf|Caveat\.ttf|(?:oswald|libre-baskerville)-[\w-]+-latin\.woff2/.test(rule))
  .map(rule=>rule.replace(/unicode-range:[^;]*;/,'').replace(/\.(?:ttf|woff2)\) format\([^)]+\)/,'-core.woff2) format("woff2")').replace('}',`unicode-range:${coreRange};}`));
 // Don't ask the same face for an arrow it does not include.
 const fallback=css.replace(/@font-face\s*\{[^}]*?Bodoni Moda[^}]*\}/g,'').replaceAll('U+2191, U+2193, ','')
   .replace(/(@font-face\s*\{[^}]*?(?:Caveat|roboto-serif)[^}]*?)\}/g,
     '$1 unicode-range:U+0080-00FF,U+0100-1FFF,U+2000-218F,U+2198-25B5,U+25B7-25FF,U+2700-FFFF;}');
 return fallback+'\n'+subset.join('\n');
}
const styles=Object.fromEntries(await Promise.all(['fonts/fonts','styles','refinements','community','book'].map(async name=>{
 let css=await readFile('public/'+name+'.css','utf8');
 if(name==='fonts/fonts'||name==='book')css=fontCSS(css);
 return [name,css.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').trim()];
})));
// Strip only rules that require an absent class. Keep unclassified rules,
// dynamic menu states, negations, pseudo-elements and all album styles.
const shared=postcss.parse(styles.styles+'\n'+styles.refinements);
function sharedCSS(path,markup){
 const classes=new Set(['is-open','route-'+(path==='/'?'home':path.slice(1))]);
 for(const [,list] of markup.matchAll(/\bclass="([^"]*)"/g)){
  for(const name of list.split(/\s+/))classes.add(name);
 }
 const sheet=shared.clone();
 sheet.walkRules(rule=>{
  const used=rule.selectors.filter(selector=>{
   if(/:(?:has|is|where)\(|\\/.test(selector))return true;
   const required=selector.replace(/:not\([^()]*\)/g,'');
   return [...required.matchAll(/\.([a-zA-Z_-][\w-]*)/g)].every(([,name])=>classes.has(name));
  });
  if(used.length)rule.selectors=used;
  else rule.remove();
 });
 sheet.walkAtRules('media',rule=>{if(!rule.nodes.length)rule.remove()});
 return sheet.toString();
}
export function paint(path,content,markup){
 const css=[styles['fonts/fonts'],sharedCSS(path,markup)];
 if(path==='/galeri')css.push(styles.book);
 if(path==='/komuniti')css.push(styles.community);
 const fonts=['oswald-normal-400-latin','libre-baskerville-normal-400-latin'];
 if(['/komuniti','/sorotan','/galeri'].includes(path))fonts.push('roboto-serif-condensed-0');
 if(path==='/tentang')fonts.push('libre-baskerville-italic-400-latin');
 const preloads=fonts.map(name=>`<link rel="preload" as="font" href="/fonts/${name}-core.woff2" type="font/woff2" crossorigin>`).join('');
 const hero=content.match(/<img [^>]*?src="(\/(?:assets|kenangan)\/[^"]+\.(?:webp|jpg))"[^>]*?fetchpriority="high"[^>]*>/);
 const responsive=hero?.[0].match(/srcset="[^"]+" sizes="[^"]+"/)?.[0]||'';
 const photo=hero?`<link rel="preload" as="image" href="${hero[1]}" ${responsive.replace('srcset=', 'imagesrcset=').replace(' sizes=', ' imagesizes=')} fetchpriority="high">`:'';
 const masthead='<link rel="preload" href="/assets/brand-masthead.svg" as="image" fetchpriority="high">';
 const book=path==='/galeri'?'<link rel="preload" as="image" href="/assets/buku-kenangan.webp"><link rel="preload" as="font" href="/fonts/Caveat-core.woff2" type="font/woff2" crossorigin>':'';
 const paper='<link rel="preload" href="/assets/newspaper-paper-tile.webp" as="image" media="(max-width:760px)" fetchpriority="high"><link rel="preload" href="/assets/newspaper-paper.webp" as="image" media="(width > 760px)" fetchpriority="high">';
 return `${photo}${masthead}${preloads}${paper}${book}<style>${css.join('\n')}</style><noscript><style>img[data-src]{display:none!important}</style></noscript>`;
}
