/* Same-origin PSJ platform shells. Moves no business form, field, sync or authentication.
   20261220.top1 (Paul 12/20): palette, music, interface and effects live behind ONE settings icon in the
   page's own top bar; home and search sit beside it. The floating music box, floating home/PSJERP dock and
   a Report Reference bar that never scrolls away are hidden once the top bar has them. */
(() => {
'use strict';
const d=document,h=d.documentElement,u=new URL(location.href),site=u.pathname.split('/')[1].toLowerCase();
if(window.top!==window.self||u.searchParams.has('qr')||u.searchParams.has('embed')||d.getElementById('psjCompactToolsCss'))return;
const routes={
 'ac-admin': {host:'#mtop',find:'admin'},
 'ac-audit': {host:'.head .head-tools,.top .head-tools,.head-tools,.header .tools,.head,.header',fx:'#vhs-local-fx,#vrt-page-motion'},
 'ac-ga-exp':{host:'header.plat .h-actions,header.plat,.topbar,.header,.hdr,header',fx:'#ga-fx-v1'},
 'ac-gas-sec':{host:'.portal-hdr .ph-right,[data-sec-module-toolbar],[data-sec-order-dock],.hdr-top .hdr-right,.portal-hdr,.topbar .tools,.header,.topbar,.hdr,header',fx:'#sv-settings'},
 'ac-gascheck':{host:'.hdr .hdr-r,.topbar:has(.lgp),[data-gas-dock-anchor],.hdr,.header,.topbar,header',fx:'#gv-settings',pal:'#gc-theme-btn'},
 'ac-hra-portal':{host:'.portal-hdr .ph-right,.header-main .header-actions,.top-in .brand-row:has(.lang),.header .h-stats:has(#lbZh),.topbar .lgp+div,.portal-hdr,.header .tools,.topbar,.hdr,.header,header',fx:'#hv-control'},
 'ac-hra-pay':{host:'[data-hrpay-toolbar],header .hright,.top-in .brand-row:has(.lang),.header .tools,.header,.topbar,.hdr,header',fx:'#pv-settings,#hv-control,#vrt-page-motion,#vmMore'},
 'psjhr':{host:'header.top',find:'personnel',fx:'#vrt-page-motion,#hv-control',pal:'#tintBtn'},
 'psjerp':{host:'header.top',find:'#searchBtn',fx:'#vrt-page-motion,#vmMore',pal:'#themeBtn'},
 'psjgas':{host:'header.topbar',find:'[data-action=command]',fx:'#vrt-page-motion',pal:'.topbar .ga-theme-trigger'},
 'vrt-acc-flow-cost':{host:'[data-acc-top-tools]',find:'[data-acc-tool=search]',fx:'[data-acc-tool=fx]',pal:'[data-acc-tool=palette]'},
 'vrt-prod':{host:'.hdr-links,.hdr .tools,.hdr,.topbar,.header,header',fx:'[data-vrt-effects-switch],#vrt-page-motion',pal:'#tintBtn'}
};
const cfg=routes[site];if(!cfg)return;
/* Module pages whose own top bar uses another class still get the tools in that bar, not floating. */
if(!/^(?:ac-admin|psjhr|psjerp|psjgas|vrt-acc-flow-cost)$/.test(site))cfg.host+=',.tbar,.hd .hd-in,.top .top-in,.ph .hdr';
const loc={
 pal:['調色盤','Color palette','ក្ដារពណ៌'],fx:['特效','Effects','បែបផែន'],find:['搜尋','Search','ស្វែងរក'],
 tools:['頁面工具','Page tools','ឧបករណ៍ទំព័រ'],
 set:['設定：背景、音樂、介面、特效','Settings: background, music, look, effects','ការកំណត់៖ ផ្ទៃខាងក្រោយ តន្ត្រី រូបរាង បែបផែន'],
 look:['背景與介面','Background & look','ផ្ទៃខាងក្រោយ និងរូបរាង'],music:['音樂','Music','តន្ត្រី'],
 on:['開','ON','បើក'],off:['關','OFF','បិទ'],pick:['選台','Choose','ជ្រើស'],home:['平台首頁','Main portal','ទំព័រដើម'],
 rr:['Report Reference','Report Reference','Report Reference'],close:['關閉','Close','បិទ'],motion:['切換動畫','Card transition','បែបផែនប្តូរកាត']
};
const glyph={
 find:'<circle cx="10.5" cy="10.5" r="5.8"/><path d="m15 15 4.4 4.4"/>',
 home:'<path d="M4 11.2 12 4.5l8 6.7M6.5 9.5V19h4.2v-5h2.6v5h4.2V9.5"/>',
 fx:'<path d="M11 3v14m-7-7h14M6 5l10 10M6 15 16 5m3 12v5m-2.5-2.5h5"/>',
 pal:'<path d="M12 3a9 9 0 1 0 0 18h1.4a1.8 1.8 0 0 0 1.3-3.1c-.7-.7-.1-1.9.9-1.9h2.2A3.2 3.2 0 0 0 21 12a9 9 0 0 0-9-9Z"/><circle cx="7.6" cy="11.6" r="1.15" fill="#db4887" stroke="none"/><circle cx="10.1" cy="7.7" r="1.2" fill="#f09317" stroke="none"/><circle cx="14.4" cy="7.4" r="1.2" fill="#32a66a" stroke="none"/><circle cx="17.6" cy="10.4" r="1.2" fill="#318de5" stroke="none"/>'
};
const selectors = {
 pal:cfg.pal ? cfg.pal.split(',') : [],
 fx:cfg.fx ? cfg.fx.split(',') : []
};
if(!/^(?:ac-admin|psjgas|ac-gascheck|vrt-acc-flow-cost)$/.test(site))selectors.pal.unshift('#vpBtn');
const exists=(s)=>s&&d.querySelector(s);
const first=list=>list.map(exists).find(Boolean);
const text=k=>loc[k][/^en/i.test(h.lang)?1:/^(km|kh)/i.test(h.lang)?2:0];
const style=d.createElement('style');style.id='psjCompactToolsCss';
style.textContent=`
.psj-shared-tools{display:inline-flex!important;flex:0 0 auto!important;flex-flow:row nowrap!important;align-items:center!important;gap:3px!important;white-space:nowrap!important;min-width:0!important;margin-inline-start:4px!important;vertical-align:middle}
.psj-shared-tools>button{display:inline-grid!important;place-items:center!important;box-sizing:border-box!important;width:32px!important;height:32px!important;min-width:32px!important;min-height:32px!important;flex:none!important;margin:0!important;padding:0!important;background:#eef5fc!important;color:#1f456a!important;border:1px solid #9cb1c8!important;border-radius:8px!important;cursor:pointer}
.psj-shared-tools>button[hidden],html body .psj-shared-tools>button.psj-tool-ghost,html body .psj-compact-native:not(#psj-compact-native-sentinel){display:none!important}
.psj-shared-tools>button svg{display:block;width:18px;height:18px;pointer-events:none}
.psj-shared-tools>button:focus-visible{outline:2px solid #2563eb;outline-offset:2px}
.psj-shared-tools>button[aria-pressed=true],.psj-shared-tools>button[aria-expanded=true]{background:#dbeafe!important;border-color:#2563eb!important}
header.top .psj-global-search-closed{display:none!important}
html[data-psj-compact-row] header.top .psj-shared-tools{order:3}
html[data-psj-compact-row] #psjCompactHomeSettings{position:relative;margin:0;flex:none}
html[data-psj-compact-row] #psjCompactHomeSettings summary{list-style:none;display:grid;place-items:center;width:30px;height:30px;box-sizing:border-box;border:1px solid #9cb1c8;border-radius:8px;color:#1f456a;background:#eef5fc;cursor:pointer}
html[data-psj-compact-row] #psjCompactHomeSettings summary::-webkit-details-marker{display:none}
html[data-psj-compact-row] #psjCompactHomeSettings>div{position:absolute;z-index:30;right:0;top:calc(100% + 5px);padding:8px;border:1px solid #9cb1c8;border-radius:8px;background:#eef5fc;color:#172c40;box-shadow:0 3px 15px #213a5260}
html[data-psj-compact-row] #psjCompactHomeSettings:not([open])>div,html[data-psj-compact-row] #psjCompactHomeSettings[hidden]{display:none!important}
html[data-psj-compact-row] #psjCompactHomeSettings select{font:inherit;max-width:160px}
html[data-psj-compact-row] #hdWrap .hd-compact[data-psj-hds-proxy]{display:none!important}
@media(max-width:600px){
 html[data-psj-compact-row] header.top{gap:3px!important;min-height:42px!important;padding:4px 6px!important;align-items:center}
 html[data-psj-compact-row] header.top #langSw{display:inline-flex!important;order:-1;margin:0!important;gap:1px!important;flex:none!important}
 html[data-psj-compact-row] header.top #langSw button{padding:4px 5px!important;min-height:30px!important;white-space:nowrap}
 html[data-psj-compact-row] header.top #menuBtn{order:-2;min-width:34px!important;padding:0 4px!important}
 html[data-psj-compact-row] header.top #cloudBadge{order:4;min-width:0!important;max-width:43px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-inline:0;padding-inline:4px}
 html[data-psj-compact-row] header.top #piiBtn{order:5}
 html[data-psj-compact-row] header.top #modeBadge,html[data-psj-compact-row] header.top>.user-chip{display:none!important}
 html[data-psj-compact-row] header.top .psj-shared-tools{margin-inline-start:0!important;gap:2px!important}
 html[data-psj-compact-row] header.top .psj-shared-tools>button{width:29px!important;height:30px!important;min-width:29px!important;min-height:30px!important}
 html[data-psj-compact-row] #psjCompactHomeSettings summary{width:29px}
 html[data-psj-compact-row] header.top .search{order:8}
 html[data-psj-compact-row] body[data-finance-pilot] header.top #langSw{order:-2}
 html[data-psj-compact-row] body[data-finance-pilot] header.top #menuBtn{order:-1}
 html[data-psj-compact-row] body[data-finance-pilot] header.top #psjFinImport{order:4}
}
html body header.topbar:has(>.psj-shared-tools) .psj-shared-tools{margin-inline-start:auto!important}
.psj-shared-tools>a[data-psj-compact-tool]{display:inline-grid!important;place-items:center!important;box-sizing:border-box!important;width:32px!important;height:32px!important;min-width:32px!important;flex:none!important;margin:0!important;padding:0!important;background:#eef5fc!important;color:#1f456a!important;border:1px solid #9cb1c8!important;border-radius:8px!important;text-decoration:none!important}
.psj-shared-tools>a[data-psj-compact-tool][hidden]{display:none!important}
.psj-shared-tools>a[data-psj-compact-tool] svg{display:block;width:18px;height:18px;pointer-events:none}
@media(max-width:600px){html[data-psj-compact-row] header.top .psj-shared-tools>a[data-psj-compact-tool]{width:29px!important;height:30px!important;min-width:29px!important}}
#psjSetPanel{position:fixed;z-index:2147483200;box-sizing:border-box;width:min(268px,calc(100vw - 16px));max-height:calc(100dvh - 16px);overflow:auto;padding:6px;border:1px solid #9cb1c8;border-radius:10px;background:#eef5fc;color:#172c40;box-shadow:0 6px 22px #213a5259;font:600 13px/1.25 system-ui,-apple-system,"Segoe UI","Noto Sans TC",sans-serif}
#psjSetPanel[hidden]{display:none!important}
#psjSetPanel .psr{display:flex;align-items:center;gap:6px;margin:0 0 4px}
#psjSetPanel .psr:last-child{margin-bottom:0}
#psjSetPanel .psr>button,#psjSetPanel .psr>a{flex:1;display:flex;align-items:center;gap:8px;box-sizing:border-box;min-height:40px;padding:6px 10px;border:1px solid #b9cadb;border-radius:8px;background:#fff;color:#172c40;font:inherit;text-align:start;text-decoration:none;cursor:pointer}
#psjSetPanel .psr>button.pss{flex:0 0 auto;padding:6px 9px}
#psjSetPanel .psr i{font-style:normal;width:20px;text-align:center;flex:none}
#psjSetPanel .psr b{margin-inline-start:auto;font-size:11px;padding:2px 7px;border-radius:999px;background:#dbe5ef;color:#1f456a}
#psjSetPanel .psr b.on{background:#1f8a4c;color:#fff}
#psjSetPanel .psr>button:focus-visible,#psjSetPanel .psr>a:focus-visible,#psjSetPanel select:focus-visible{outline:2px solid #2563eb;outline-offset:1px}
#psjSetPanel select{flex:1;min-height:36px;font:inherit;border:1px solid #b9cadb;border-radius:8px;background:#fff;color:#172c40;padding:4px 6px}
#psjSetPanel .psl{flex:none;font-size:12px;color:#3c5873;padding-inline:4px}
html[data-psj-tools-on] .psj-shared-lang#vrtLangSw{position:static!important;transform:none!important;top:auto!important;left:auto!important;display:inline-flex!important;flex:none!important;margin:0 2px!important;opacity:1!important}
html[data-psj-tools-on] body>a.vrt-badge,html[data-psj-tools-music] #vmBox,html[data-psj-tools-home] #vrtReturnDock,html[data-psj-tools-rr] #vrtRRRow{display:none!important}
@media print{.psj-shared-tools,#psjSetPanel{display:none!important}}`;
d.head.append(style);
const dock=d.createElement('div');dock.className='psj-shared-tools';dock.dataset.noswipe='';dock.dataset.fx='off';dock.dataset.vt='off';dock.setAttribute('role','group');
const prev={};
const tools=new Map();
const panel=d.createElement('div');panel.id='psjSetPanel';panel.hidden=true;panel.dataset.noswipe='';panel.dataset.fx='off';panel.dataset.vt='off';panel.dataset.noI18n='1';panel.setAttribute('role','dialog');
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
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+glyph[k]+'</svg>';
function proxy(k){
 if(tools.has(k))return tools.get(k);
 let b;
 if(k==='home'){b=d.createElement('a');b.dataset.psjCompactTool=k;b.innerHTML=svg('home');tools.set(k,b);dock.prepend(b);return b;}
 b=d.createElement('button');b.type='button';b.dataset.psjCompactTool=k==='set'?'pal':k;b.innerHTML=svg(k==='set'?'pal':k);
 /* The effects proxy stays in the bar but out of sight: pages that hook its click (PROD opens its own effects sheet) keep working when the settings panel uses it. */
 if(k==='fx')b.className='psj-tool-ghost';
 if(k==='set'){b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','psjSetPanel');}
 b.addEventListener('click',ev=>{
   ev.stopPropagation();
   if(k==='set'){panel.hidden?openPanel(b):closePanel();return;}
   const n=prev[k];if(!n?.isConnected)return;
   if(k==='find'){find(n,b);return;}
   n.click();schedule();
 });
 tools.set(k,b);dock.append(b);return b;
}
/* ---- one settings icon: background, music, look and effects ---- */
const music=()=>d.getElementById('vmSw');
function lookAction(anchor){
 const n=prev.pal;
 if(window.vrtPalette?.open&&(!n||/^(?:vpBtn|gc-theme-btn)$/.test(n.id))){window.vrtPalette.open(anchor);return;}
 if(n?.isConnected)n.click();else window.vrtPalette?.open?.(anchor);
}
function fxAction(){
 const n=prev.fx;if(!n?.isConnected)return;
 const ghost=tools.get('fx');if(ghost&&n.id!=='vmMore'){ghost.click();return;}
 if(n.id==='vmMore'){const p=d.getElementById('vmPanel');if(p?.hidden)n.click();requestAnimationFrame(()=>p?.querySelector('[data-fx]')?.scrollIntoView({block:'center'}));return;}
 n.click();schedule();
}
function musicPick(anchor){
 const more=d.getElementById('vmMore'),sw=music();
 if(more)more.click();else if(sw)sw.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true}));
 /* With the music box hidden, place its panel under the settings icon unless the page style already pins it. */
 requestAnimationFrame(()=>{const p=d.getElementById('vmPanel');if(!p||p.hidden||d.getElementById('vrt-ui-standard-12'))return;const r=anchor.getBoundingClientRect(),w=p.offsetWidth||264;p.style.top=Math.max(8,Math.min(innerHeight-(p.offsetHeight||300)-8,r.bottom+6))+'px';p.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';});
}
function erpLink(){
 const a=d.querySelector('#vrtReturnDock [data-vrt-erp]'),href=a?.href||(site==='vrt-prod'?'https://saintdou-weng.github.io/PSJERP/':'');if(!href)return null;
 const visible=[...d.querySelectorAll('a[href*="/PSJERP/"]')].some(x=>x!==a&&!x.closest('#vrtReturnDock,.vrt-return-footer,#psjSetPanel')&&x.getClientRects().length&&x.getBoundingClientRect().top<160);
 return visible?null:href;
}
function row(){const r=d.createElement('div');r.className='psr';panel.append(r);return r;}
function rowBtn(r,icon,label,fn,state){const b=d.createElement('button');b.type='button';const i=d.createElement('i');i.textContent=icon;const s=d.createElement('span');s.textContent=label;b.append(i,s);if(state!==undefined){const t=d.createElement('b');t.textContent=state?text('on'):text('off');if(state)t.className='on';b.append(t);b.setAttribute('aria-pressed',String(!!state));}b.onclick=e=>{e.stopPropagation();fn(b);};r.append(b);return b;}
function drawPanel(anchor){
 panel.replaceChildren();panel.setAttribute('aria-label',text('set'));
 if(prev.pal||window.vrtPalette?.open)rowBtn(row(),'🎨',text('look'),()=>{closePanel();lookAction(anchor);});
 const sw=music();
 if(sw){const r=row(),on=sw.getAttribute('aria-checked')==='true';
  rowBtn(r,'♪',text('music'),()=>{sw.click();setTimeout(()=>{if(!panel.hidden)drawPanel(anchor)},120);},on);
  const pk=d.createElement('button');pk.type='button';pk.className='pss';pk.textContent='▾ '+text('pick');pk.onclick=e=>{e.stopPropagation();closePanel();musicPick(anchor);};r.append(pk);}
 if(prev.fx){const st=prev.fx.getAttribute('aria-pressed')??(prev.fx.getAttribute('role')==='switch'?prev.fx.getAttribute('aria-checked'):null),toggle=st!==null&&site!=='vrt-prod';rowBtn(row(),'✦',text('fx'),()=>{if(toggle){fxAction();setTimeout(()=>{if(!panel.hidden)drawPanel(anchor)},120);}else{closePanel();fxAction();}},toggle?st==='true':undefined);}
 const hs=site==='psjhr'&&h.hasAttribute('data-psj-compact-row')&&d.querySelector('#hdWrap [data-hd-effect]');
 if(hs){const r=row(),l=d.createElement('span');l.className='psl';l.textContent=text('motion');const sel=d.createElement('select');sel.innerHTML=hs.innerHTML;sel.value=hs.value;sel.setAttribute('aria-label',text('motion'));sel.onchange=()=>{const live=d.querySelector('#hdWrap [data-hd-effect]');if(live&&[...live.options].some(o=>o.value===sel.value)){live.value=sel.value;live.dispatchEvent(new Event('change',{bubbles:true}));}};r.append(l,sel);}
 if(window.VRTReportRef?.open)rowBtn(row(),'📑',text('rr'),()=>{closePanel();window.VRTReportRef.open();});
 const erp=erpLink();if(erp){const r=row(),a=d.createElement('a');a.href=erp;a.innerHTML='<i>🏢</i><span>PSJERP ↗</span>';r.append(a);}
}
function place(anchor){const r=anchor.getBoundingClientRect(),w=panel.offsetWidth||268;panel.style.top=Math.min(r.bottom+6,Math.max(8,innerHeight-panel.offsetHeight-8))+'px';panel.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';}
function openPanel(anchor){drawPanel(anchor);if(!panel.isConnected)d.body.append(panel);panel.hidden=false;place(anchor);anchor.setAttribute('aria-expanded','true');panel.querySelector('button,a,select')?.focus({preventScroll:true});}
function closePanel(){if(panel.hidden)return;panel.hidden=true;const b=tools.get('set');if(b){b.setAttribute('aria-expanded','false');}}
d.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!tools.get('set')?.contains(e.target))closePanel();},true);
window.addEventListener('resize',()=>closePanel(),{passive:true});
window.addEventListener('scroll',e=>{if(!panel.hidden&&!(e.target instanceof Node&&panel.contains(e.target)))closePanel();},{passive:true,capture:true});
function origin(k,n,b){
 const old=prev[k];
 if(old!==n&&old){
   old.classList.remove('psj-compact-native');
   if(k==='find'&&cfg.find==='personnel')old.parentElement?.classList.remove('psj-global-search-closed');
 }
 if(n&&old!==n){
  if(k==='find'&&cfg.find==='personnel'&&n.parentElement){n.parentElement.classList.add('psj-global-search-closed');b?.setAttribute('aria-expanded','false');}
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
function flag(name,on){if(h.hasAttribute(name)!==on)h.toggleAttribute(name,on);}
function homeInfo(host){
 const ret=d.querySelector('#vrtReturnDock [data-vrt-home]');if(!ret)return {href:'',covered:false};
 let path='';try{path=new URL(ret.href).pathname}catch(_){}
 const inTop=[...d.querySelectorAll('a[href]')].some(a=>{if(a.closest('#vrtReturnDock,.vrt-return-footer,.psj-shared-tools,#psjSetPanel'))return false;let u;try{u=new URL(a.getAttribute('href'),location.href)}catch(_){return false}if(u.pathname!==path)return false;if(!a.getClientRects().length)return false;return host.contains(a)||a.getBoundingClientRect().top<120;});
 return {href:ret.href,covered:inTop};
}
function rrStuck(){
 const r=d.getElementById('vrtRRRow');if(!r||!window.VRTReportRef?.open)return false;
 if(h.hasAttribute('data-psj-tools-rr'))return true;
 const se=d.scrollingElement||h;return se.scrollHeight<=innerHeight+2&&r.getClientRects().length>0;
}
/* 20261222: compact tab rows never compress labels; sticky offsets follow the actual header. */
const fitCss=d.createElement('style');fitCss.id='psjAdaptiveTabs20261222';
fitCss.textContent=`
@media(max-width:760px){
[data-psj-fit-tab-row]{display:flex!important;flex-flow:row nowrap!important;align-items:stretch!important;max-width:100%!important;min-width:0!important;overflow-x:auto!important;scrollbar-width:thin;gap:4px!important}
[data-psj-fit-tab-row]>:is(button,a)[data-vrt-menu-key]{flex:0 0 auto!important;width:auto!important;min-width:max-content!important;max-width:none!important;white-space:nowrap!important;line-height:1.25!important;height:auto!important;padding:6px 10px!important;letter-spacing:normal!important}
[data-psj-fit-sticky]{top:var(--psj-header-height,57px)!important;max-width:100%!important}
[data-psj-fit-tools]{max-width:100%!important;min-width:0!important;flex-wrap:wrap!important;gap:3px!important}
[data-psj-fit-tools] .psj-shared-tools{margin-inline-start:0!important;gap:3px!important}
[data-psj-fit-tools] .psj-shared-tools>button,[data-psj-fit-tools] .psj-shared-tools>a{width:28px!important;height:28px!important;min-width:28px!important;min-height:28px!important;padding:0!important;flex:none!important}
}
`;d.head.append(fitCss);
let fitHeader=null,fitObserver=null;
function fitMeasure(){if(!fitHeader)return;const height=Math.ceil(fitHeader.getBoundingClientRect().height)+'px';if(h.style.getPropertyValue('--psj-header-height')!==height)h.style.setProperty('--psj-header-height',height)}
function fitLayout(host){if(!host)return;const header=host.closest('header,.header,.hdr,.portal-hdr,.topbar,.hra-lite-header,.head')||d.querySelector('header,.topbar,.hdr,.header');
if(host!==header&&getComputedStyle(host).display.includes('flex')&&!host.hasAttribute('data-psj-fit-tools'))host.setAttribute('data-psj-fit-tools','');
if(header&&header!==fitHeader){fitObserver?.disconnect();fitHeader=header;fitObserver=typeof ResizeObserver==='function'?new ResizeObserver(fitMeasure):null;fitObserver?.observe(header)}fitMeasure();
const fixed=header&&['sticky','fixed'].includes(getComputedStyle(header).position);
for(const row of d.querySelectorAll('[data-vrt-menu-order]')){const tabs=[...row.children].filter(x=>x.matches('button[data-vrt-menu-key],a[data-vrt-menu-key]'));if(tabs.length<2||!tabs.every(x=>x.matches('.tab,.tab-active,.tab-inactive,.tab-btn,[role=tab],[id^="tab-"],[id^="tb-"]')))continue;
if(getComputedStyle(row).display.includes('grid')||getComputedStyle(row).flexDirection==='column')continue;if(!row.hasAttribute('data-psj-fit-tab-row'))row.setAttribute('data-psj-fit-tab-row','');
if(fixed&&!header.contains(row)){for(const p of [row,row.parentElement])if(p&&p!==header&&getComputedStyle(p).position==='sticky'&&parseFloat(getComputedStyle(p).top)>0)p.setAttribute('data-psj-fit-sticky','')}}
if(fixed&&site==='ac-ga-exp')for(const p of d.querySelectorAll('.recv-v3912-actions'))if(getComputedStyle(p).position==='sticky')p.setAttribute('data-psj-fit-sticky','');
}
window.addEventListener('resize',fitMeasure,{passive:true});
let queued=false,hiddenTries=0;
function refresh(){
 queued=false;
 const hosts=cfg.host.split(',').flatMap(s=>[...d.querySelectorAll(s)]).filter(el=>!el.closest('dialog,.modal,[hidden]'));
 /* A header inside a closed tab is not drawn; prefer one the person can see. */
 const host=hosts.find(el=>el.getClientRects().length)||hosts[0];fitLayout(host);
 const p={pal:first(selectors.pal),fx:first(selectors.fx),find:searchNative()};
 if(site==='psjgas'&&!p.fx&&window.VRTMotionPreferences?.save){
  p.fx=d.querySelector('#gas-layout-dock button:first-child')||d.getElementById('psj-local-motion-trigger');
  if(!p.fx&&host){p.fx=d.createElement('button');p.fx.type='button';p.fx.id='psj-local-motion-trigger';p.fx.hidden=true;p.fx.addEventListener('click',()=>window.VRTMotionPreferences.save(!window.VRTMotionPreferences.enabled()));d.body.append(p.fx);}
  const state=String(window.VRTMotionPreferences.enabled());if(p.fx&&p.fx.getAttribute('aria-pressed')!==state)p.fx.setAttribute('aria-pressed',state);
 }
 const hasSet=!!(p.pal||p.fx||music()||window.vrtPalette?.open);
 if(!host||!(hasSet||p.find)){dock.remove();closePanel();for(const k of ['pal','fx','find'])origin(k,null,tools.get(k));flag('data-psj-tools-on',false);flag('data-psj-tools-music',false);flag('data-psj-tools-home',false);flag('data-psj-tools-rr',false);return;}
 if(dock.parentElement!==host){
  const pivot=p.find?.parentElement===host?p.find:null;
  if(pivot)host.insertBefore(dock,pivot);else if(site==='ac-ga-exp'&&host.matches('.h-actions'))host.prepend(dock);else host.append(dock);
 }
 if(dock.getAttribute('aria-label')!==text('tools'))dock.setAttribute('aria-label',text('tools'));
 /* If a page's own styles keep the bar out of sight, leave its original floating controls alone so nothing becomes unreachable. */
 const shown=dock.offsetWidth>0&&dock.offsetHeight>0&&getComputedStyle(dock).visibility!=='hidden';
 if(!shown){closePanel();for(const k of ['pal','fx','find'])origin(k,null,tools.get(k));flag('data-psj-tools-on',false);flag('data-psj-tools-music',false);flag('data-psj-tools-home',false);flag('data-psj-tools-rr',false);if(!dock.childElementCount){proxy('set');proxy('fx');proxy('find');}if(hiddenTries++<5)setTimeout(schedule,1500);return;}
 hiddenTries=0;
 for(const k of ['pal','fx'])origin(k,p[k]||null,null);
 const sb=proxy('set');if(sb.hidden===hasSet)sb.hidden=!hasSet;
 if(sb.title!==text('set')){sb.title=text('set');sb.setAttribute('aria-label',text('set'));}
 const gx=proxy('fx');if(gx.hidden===!!p.fx)gx.hidden=!p.fx;if(gx.title!==text('fx')){gx.title=text('fx');gx.setAttribute('aria-label',text('fx'));}
 const fb=proxy('find');if(fb.hidden===!!p.find)fb.hidden=!p.find;
 if(fb.title!==text('find')){fb.title=text('find');fb.setAttribute('aria-label',text('find'));}
 origin('find',p.find||null,fb);
 if(p.find instanceof HTMLButtonElement&&fb.disabled!==p.find.disabled)fb.disabled=p.find.disabled;
 /* home: only where a floating return dock exists and the top bar has no home link yet */
 const hi=homeInfo(host),hb=proxy('home'),showHome=!!hi.href&&!hi.covered;
 if(hb.hidden===showHome)hb.hidden=!showHome;
 if(showHome&&hb.getAttribute('href')!==hi.href)hb.setAttribute('href',hi.href);
 if(hb.title!==text('home')){hb.title=text('home');hb.setAttribute('aria-label',text('home'));}
 if(dock.firstChild!==hb)dock.prepend(hb);
 flag('data-psj-tools-home',!!hi.href);
 flag('data-psj-tools-on',true);
 /* PROD's floating language switch joins the same top bar instead of floating over the title. */
 const ls=d.getElementById('vrtLangSw');if(ls&&(ls.parentElement===d.body||ls.classList.contains('psj-shared-lang'))&&ls.parentElement!==host){ls.classList.add('psj-shared-lang');host.insertBefore(ls,dock);}
 flag('data-psj-tools-music',!!music());
 flag('data-psj-tools-rr',rrStuck());
 dedupe(p);
 const hd=d.querySelector('#hdWrap [data-hd-effect]');if(site==='psjhr'&&hd)hd.closest('.hd-compact')?.setAttribute('data-psj-hds-proxy','');
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(refresh);}}
function start(){
 new MutationObserver(schedule).observe(d.body,{childList:true,subtree:true});
 new MutationObserver(schedule).observe(h,{attributes:true,attributeFilter:['lang']});
 window.addEventListener('vrt-motion-change',schedule);
 new MutationObserver(schedule).observe(d.body,{subtree:true,attributes:true,attributeFilter:['aria-pressed','aria-checked']});
 d.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!panel.hidden){e.preventDefault();closePanel();tools.get('set')?.focus({preventScroll:true});return;}
  if(e.key==='Escape'&&cfg.find==='personnel'&&prev.find?.parentElement&&!prev.find.parentElement.classList.contains('psj-global-search-closed')){e.preventDefault();find(prev.find,tools.get('find'));}
 });
 refresh();
}
if(d.body)start();else d.addEventListener('DOMContentLoaded',start,{once:true});
})();

/* Shared responsive controls; keep original handlers and permissions. */
(()=>{const d=document;const src='https://saintdou-weng.github.io/ac-admin/shared/psj-inline-controls-v1.js?v=20261220.inline1';if(!d.querySelector('script[src*="/psj-inline-controls-v1.js"]')){const s=d.createElement('script');s.src=src;d.head.append(s);}})();
