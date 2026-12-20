/* Same-origin PSJ platform shells. Moves no business form, field, sync or authentication. */
(() => {
'use strict';
const d=document,h=d.documentElement,u=new URL(location.href),site=u.pathname.split('/')[1].toLowerCase();
if(window.top!==window.self||u.searchParams.has('qr')||u.searchParams.has('embed')||d.getElementById('psjCompactToolsCss'))return;
const routes={
 'ac-admin': {host:'#mtop',find:'admin'},
 'ac-audit': {host:'.top .head-tools,.head-tools,.header',fx:'#vhs-local-fx,#vrt-page-motion'},
 'ac-ga-exp':{host:'header.plat .h-actions,header.plat,.topbar,.header,.hdr,header',fx:'#ga-fx-v1'},
 'ac-gas-sec':{host:'.portal-hdr,[data-sec-module-toolbar],[data-sec-order-dock],.header,.topbar,.hdr,header',fx:'#sv-settings'},
 'ac-gascheck':{host:'.hdr .hdr-r,[data-gas-dock-anchor],.hdr,.header,.topbar,header',fx:'#gv-settings',pal:'#gc-theme-btn'},
 'ac-hra-portal':{host:'.portal-hdr,.header,.topbar,.hdr,header',fx:'#hv-control'},
 'ac-hra-pay':{host:'.header,.topbar,.hdr,header',fx:'#hv-control,#vrt-page-motion,#vmMore'},
 'psjhr':{host:'header.top',find:'personnel',fx:'#vrt-page-motion,#hv-control',pal:'#tintBtn'},
 'psjerp':{host:'header.top',find:'#searchBtn',fx:'#vrt-page-motion,#vmMore',pal:'#themeBtn'},
 'psjgas':{host:'header.topbar',find:'[data-action=command]',fx:'#vrt-page-motion',pal:'.topbar .ga-theme-trigger'},
 'vrt-prod':{host:'.hdr-links,.hdr,.topbar,.header,header',fx:'[data-vrt-effects-switch],#vrt-page-motion',pal:'#tintBtn'}
};
const cfg=routes[site];if(!cfg)return;
const loc={
 pal:['調色盤','Color palette','ក្ដារពណ៌'],fx:['特效','Effects','បែបផែន'],find:['搜尋','Search','ស្វែងរក'],
 tools:['頁面工具','Page tools','ឧបករណ៍ទំព័រ']
};
const glyph={
 find:'<circle cx="10.5" cy="10.5" r="5.8"/><path d="m15 15 4.4 4.4"/>',
 fx:'<path d="M11 3v14m-7-7h14M6 5l10 10M6 15 16 5m3 12v5m-2.5-2.5h5"/>',
 pal:'<path d="M12 3a9 9 0 1 0 0 18h1.4a1.8 1.8 0 0 0 1.3-3.1c-.7-.7-.1-1.9.9-1.9h2.2A3.2 3.2 0 0 0 21 12a9 9 0 0 0-9-9Z"/><circle cx="7.6" cy="11.6" r="1.15" fill="#db4887" stroke="none"/><circle cx="10.1" cy="7.7" r="1.2" fill="#f09317" stroke="none"/><circle cx="14.4" cy="7.4" r="1.2" fill="#32a66a" stroke="none"/><circle cx="17.6" cy="10.4" r="1.2" fill="#318de5" stroke="none"/>'
};
const selectors = {
 pal:cfg.pal ? cfg.pal.split(',') : [],
 fx:cfg.fx ? cfg.fx.split(',') : []
};
if(site!=='ac-admin'&&site!=='psjgas'&&site!=='ac-gascheck')selectors.pal.unshift('#vpBtn');
const exists=(s)=>s&&d.querySelector(s);
const first=list=>list.map(exists).find(Boolean);
const text=k=>loc[k][/^en/i.test(h.lang)?1:/^(km|kh)/i.test(h.lang)?2:0];
const style=d.createElement('style');style.id='psjCompactToolsCss';
style.textContent=`
.psj-shared-tools{display:inline-flex!important;flex:0 0 auto!important;flex-flow:row nowrap!important;align-items:center!important;gap:3px!important;white-space:nowrap!important;min-width:0!important;margin-inline-start:4px!important;vertical-align:middle}
.psj-shared-tools>button{display:inline-grid!important;place-items:center!important;box-sizing:border-box!important;width:32px!important;height:32px!important;min-width:32px!important;min-height:32px!important;flex:none!important;margin:0!important;padding:0!important;background:#eef5fc!important;color:#1f456a!important;border:1px solid #9cb1c8!important;border-radius:8px!important;cursor:pointer}
.psj-shared-tools>button[hidden],.psj-compact-native{display:none!important}
.psj-shared-tools>button svg{display:block;width:18px;height:18px;pointer-events:none}
.psj-shared-tools>button:focus-visible{outline:2px solid #2563eb;outline-offset:2px}
.psj-shared-tools>button[aria-pressed=true],.psj-shared-tools>button[aria-expanded=true]{background:#dbeafe!important;border-color:#2563eb!important}
header.top .psj-global-search-closed{display:none!important}
html body header.topbar:has(>.psj-shared-tools) .psj-shared-tools{margin-inline-start:auto!important}
@media print{.psj-shared-tools{display:none!important}}`;
d.head.append(style);
const dock=d.createElement('div');dock.className='psj-shared-tools';dock.dataset.noswipe='';dock.dataset.fx='off';dock.dataset.vt='off';dock.setAttribute('role','group');
const prev={};
const tools=new Map();
function searchNative(){
 if(cfg.find==='personnel')return d.querySelector('header.top .search > #gsearch');
 if(cfg.find==='admin')return d.querySelector('#side .sfind > #find')&&d.querySelector('#mmenu');
 return exists(cfg.find);
}
function find(n,b){
 if(cfg.find==='personnel'){
   const box=n.parentElement,opening=box.classList.contains('psj-global-search-closed');
   box.classList.toggle('psj-global-search-closed',!opening);b.setAttribute('aria-expanded',String(opening));
   if(opening)n.focus();else b.focus({preventScroll:true});
 }else if(cfg.find==='admin'){
   if(!d.body.classList.contains('menu'))n.click();
   d.querySelector('#find')?.focus({preventScroll:true});
 }else n.click();
}
function proxy(k){
 if(tools.has(k))return tools.get(k);
 const b=d.createElement('button');b.type='button';b.dataset.psjCompactTool=k;
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round">'+glyph[k]+'</svg>';
 b.addEventListener('click',ev=>{
   ev.stopPropagation();const n=prev[k];if(!n?.isConnected)return;
   if(k==='find'){find(n,b);return;}
   if(k==='pal'&&n.id==='vpBtn'&&window.vrtPalette?.open){window.vrtPalette.open(b);return;}
   if(k==='fx'&&n.id==='vmMore'){
     const panel=d.getElementById('vmPanel');if(panel?.hidden)n.click();
     requestAnimationFrame(()=>panel?.querySelector('[data-fx]')?.scrollIntoView({block:'center'}));return;
   }
   n.click();schedule();
 });
 tools.set(k,b);dock.append(b);return b;
}
function origin(k,n,b){
 const old=prev[k];
 if(old!==n&&old){
   old.classList.remove('psj-compact-native');
   if(k==='find'&&cfg.find==='personnel')old.parentElement?.classList.remove('psj-global-search-closed');
 }
 if(n&&old!==n){
  if(k==='find'&&cfg.find==='personnel'&&n.parentElement){n.parentElement.classList.add('psj-global-search-closed');b.setAttribute('aria-expanded','false');}
  else if(!(k==='find'&&cfg.find==='admin'))n.classList.add('psj-compact-native');
 }
 prev[k]=n;
}
function dedupe(proxies){
 for(const el of d.querySelectorAll('#gas-layout-dock button,[data-sec-module-toolbar] button,[data-sec-order-dock] button,.vrt-compact-order>button,[data-hra-layout-dock] button')){
  if(el.closest('dialog')||el.closest('.psj-shared-tools'))continue;
  const label=el.getAttribute('aria-label')||el.title||el.textContent.trim();
  const kind=/^(?:[🎨✦⚙]\s*)?(?:調色盤|Palette|Color palette|ក្ដារពណ៌)$/.test(label)?'pal':/^(?:[✦⚙]\s*)?(?:特效|FX|Effects|បែបផែន)(?:\s*✓)?$/.test(label)?'fx':'';
  if(kind&&proxies[kind]&&el!==proxies[kind])el.classList.add('psj-compact-native');
 }
}
let queued=false;
function refresh(){
 queued=false;
 const host=cfg.host.split(',').flatMap(s=>[...d.querySelectorAll(s)]).find(el=>!el.closest('dialog,.modal,[hidden]'));
 const p={pal:first(selectors.pal),fx:first(selectors.fx),find:searchNative()};
 if(site==='psjgas'&&!p.fx&&window.VRTMotionPreferences?.save)p.fx=d.querySelector('#gas-layout-dock button:first-child');
 const paired=Object.values(p).some(Boolean);
 if(!host||!paired){dock.remove();for(const k of Object.keys(prev))origin(k,null,tools.get(k));return;}
 if(dock.parentElement!==host){
  const pivot=p.find?.parentElement===host?p.find:null;
  if(pivot)host.insertBefore(dock,pivot);else if(site==='ac-ga-exp'&&host.matches('.h-actions'))host.prepend(dock);else host.append(dock);
 }
 if(dock.getAttribute('aria-label')!==text('tools'))dock.setAttribute('aria-label',text('tools'));
 for(const k of ['pal','fx','find']){
  const n=p[k]||null,b=proxy(k);
  if(b.hidden===!!n)b.hidden=!n;
  const phrase=text(k);
  if(b.title!==phrase){b.title=phrase;b.setAttribute('aria-label',phrase);}
  origin(k,n,b);if(n instanceof HTMLButtonElement&&b.disabled!==n.disabled)b.disabled=n.disabled;
  const pressed=n?.getAttribute('aria-pressed');
  if(pressed!==null&&pressed!==undefined&&b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed);
 }
 dedupe(p);
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(refresh);}}
function start(){
 new MutationObserver(schedule).observe(d.body,{childList:true,subtree:true});
 new MutationObserver(schedule).observe(h,{attributes:true,attributeFilter:['lang']});
 new MutationObserver(schedule).observe(d.body,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
 d.addEventListener('keydown',e=>{if(e.key==='Escape'&&cfg.find==='personnel'&&prev.find?.parentElement&&!prev.find.parentElement.classList.contains('psj-global-search-closed')){e.preventDefault();find(prev.find,tools.get('find'));}});
 refresh();
}
if(d.body)start();else d.addEventListener('DOMContentLoaded',start,{once:true});
})();
