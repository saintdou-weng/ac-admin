/* Compact presentation only: preserve native controls, locales, storage and business actions. */
(() => {
'use strict';
const d=document,h=d.documentElement,site=location.pathname.split('/')[1].toLowerCase();
const sites=['ac-admin','ac-audit','ac-ga-exp','ac-gas-sec','ac-gascheck','ac-hra-portal','ac-hra-pay','psjhr','psjerp','psjgas','vrt-prod','vrt-acc-flow-cost'];
const params=new URLSearchParams(location.search);
if(!sites.includes(site)||params.has('qr')||d.getElementById('psjInlineControls'))return;
const chevron='.vrt-gf-head>button[data-vrt-gf-button],.sec-local-section-head>button[data-sec-fold-button],.vhs-head>button[aria-expanded],.vfh button[aria-controls="vfh-curtain-body"],button[data-gas-fold-toggle][aria-expanded],button[data-psj-inline-fold]';
const style=d.createElement('style');style.id='psjInlineControls';
style.textContent=`
html body :is(${chevron}){font-size:0!important;gap:0!important;margin-inline-start:auto!important;width:34px!important;min-width:34px!important;min-height:32px!important;padding:0!important;flex:0 0 auto!important;display:inline-grid!important;place-items:center!important}
:is(${chevron})[hidden]{display:none!important}
:is(${chevron})::after,.prod-fold-state::after,.vrt-fold-toggle::after{content:'';width:7px;height:7px;box-sizing:content-box;border:solid currentColor;border-width:0 2px 2px 0;transform:translateY(-2px) rotate(45deg);display:block;pointer-events:none}
:is(${chevron})[aria-expanded=true]::after,details[open]>summary>.prod-fold-state::after,.vrt-fold-toggle[aria-expanded=true]::after{transform:translateY(2px) rotate(225deg)}
:is(${chevron}):focus-visible{outline:2px solid #2680d7;outline-offset:1px}
.vrt-gf-head,.sec-local-section-head,.vhs-head{flex-wrap:nowrap!important;min-width:0}
.prod-fold-state{font-size:0!important;display:inline-grid!important;place-items:center;width:25px;min-width:25px;margin-inline-start:auto}
.vrt-fold-toggle:not([hidden]){box-sizing:border-box;justify-content:space-between!important;width:100%!important;min-width:0;min-height:32px;gap:8px;font-size:0!important}
.vrt-fold-toggle[data-psj-fold-name]::before{content:attr(data-psj-fold-name);font-size:12px;font-weight:700;text-align:start}
[data-psj-inline-lang]{display:inline-flex!important;min-width:0!important;max-width:100%!important;flex:0 0 auto!important;flex-wrap:nowrap!important;align-items:center!important;gap:1px!important;margin:0!important;white-space:nowrap!important}
[data-psj-inline-lang]>button{flex:0 0 auto!important;min-width:30px!important;min-height:32px!important;padding:3px 5px!important;margin:0!important;font-size:12px!important;white-space:nowrap!important}
[data-psj-inline-lang][hidden]{display:none!important}
select[data-psj-inline-lang],#psjAdminLang{width:auto!important;max-width:80px!important;min-width:50px!important;min-height:32px;font-size:12px!important;box-sizing:border-box}
[data-psj-compact-top-actions]{min-width:0!important;max-width:100%!important;box-sizing:border-box;align-items:center!important}
#psjAdminLang{background:var(--card,#fff);color:var(--ink,#203750);border:1px solid var(--line,#94a3b8);border-radius:7px;padding:3px}
#psjAdminModuleLang{position:absolute;inset:0 0 auto;display:flex;align-items:center;justify-content:flex-end;padding:0 8px;height:36px;box-sizing:border-box;background:var(--bg,#eef3fb);z-index:7}
body.athome #psjAdminModuleLang,#psjAdminModuleLang[hidden]{display:none!important}
body:not(.athome) #stage:has(>#psjAdminModuleLang)>.frame{top:36px;height:calc(100% - 36px)}
@media(min-width:901px){#psjAdminModuleLang{display:none!important}body:not(.athome) #stage:has(>#psjAdminModuleLang)>.frame{top:0;height:100%}}
@media(max-width:700px){
 [data-psj-compact-top]{box-sizing:border-box;min-width:0!important;max-width:100%!important}
 [data-psj-compact-top-actions]{flex-wrap:wrap!important;flex-shrink:1!important;gap:3px!important}
 [data-psj-compact-top-actions][data-psj-flex-ops]{display:flex!important}
 [data-psj-compact-top-actions]>[data-psj-inline-lang]{order:-10!important}
 [data-psj-compact-top-actions]>button:not([data-psj-compact-tool]){min-width:0}
 [data-psj-compact-top-actions] .psj-shared-tools{flex:0 0 auto!important;flex-basis:auto!important;width:auto!important;margin:0!important;gap:2px!important;order:-9!important}
 [data-psj-compact-top-actions] .psj-shared-tools :is(button,a)[data-psj-compact-tool]{width:32px!important;min-width:32px!important}
 [data-psj-compact-title]{display:none!important}
 [data-psj-compact-top] [data-psj-keep-logo]{font-size:0!important;min-width:0!important;white-space:normal}
 [data-psj-compact-top] [data-psj-keep-logo] svg{font-size:initial}
 [data-psj-compact-top] [data-psj-brand-size]{max-width:100%;min-width:0!important}
 html[data-psj-compact-row] header.top [data-psj-inline-lang]{order:-2!important}
 html[data-psj-compact-row] header.top .psj-shared-tools{order:3!important}
 html[data-psj-compact-row] header.top #menuBtn{order:-3!important}
 html[data-psj-compact-row] body[data-finance-pilot] header.top #langSw{order:-4!important}
 .acc-hub .header-row,.ac-header .psj-learn-controls{flex-wrap:wrap;min-width:0;max-width:100%;gap:4px}
 .ac-header .psj-learn-brand{min-width:0}
 #mtop:has(#psjAdminLang)>b{display:none!important}
 .top-in:has(#langZh) .brand:has(>h1[data-i18n=title]):not(:has(a,button)){display:none!important}
 .header-main:has(#lang-zh)>.logo+div{display:none!important}
 .header-main:has(#lang-zh) .header-actions{flex:1 1 220px!important;width:auto!important}
 .top-in:has(#langZh) .brand-row .grow{min-width:0!important}
 .portal-hdr:has(.ph-right) .ph-right{min-width:0!important;flex-wrap:wrap!important}
 .topbar:has(>.langs)>.langs{flex:0 0 auto!important}

 .ac-header .psj-learn-controls #lang{flex:0 0 auto}
}
@media print{#psjAdminModuleLang,#psjAdminLang{display:none!important}}
`;
d.head.append(style);
const top='.portal-hdr,.header-main,.top-in,.topbar,.head,.header,.hdr,.hd-in,.tbar,header,.ac-header,#mtop';
const grouping='#langSw,#vrtLangSw,.lang-sw,.lang-grp,.ga-lang,.langs,.lgp,.language-switch,.lang-switch,.lang';
const subCheck='button[data-l],button[data-lg],button[data-lang],button[data-language],button[onclick*="setLang("],button[onclick*="i18n.set("]';
const paneMap={
 'ac-hra-portal':'.portal-hdr .ph-text,.header:has(#lbZh) .h-title,.header:has(#lbZh) .h-sub,.header-main:has(#lang-zh) .subtitle,.top-in:has(#langZh) .brand p,.top-in:has(#langZh) .brand h1',
 'ac-hra-pay':'header:has(.hright) .brand p',
 'ac-gascheck':'.hdr:has(.hdr-r) .hdr-t1,.hdr:has(.hdr-r) .hdr-t2,.topbar .tb-info',
 'ac-ga-exp':'header.plat h1.plat,header.plat .h-sub',
 'ac-gas-sec':'.portal-hdr .ph-text,.hdr-top .hdr-title',
 'ac-audit':'.head .brand>small',
 'vrt-prod':'.hdr:has(.hdr-links) .hdr-title,.hdr:has(.hdr-links) .hdr-sub',
 'psjgas':'header.topbar>.breadcrumbs'
};
function admin(){
 const native=d.querySelector('#side #lang'), stage=d.getElementById('stage');if(!native||!stage)return;
 let strip=d.getElementById('psjAdminModuleLang');if(!strip){strip=d.createElement('div');strip.id='psjAdminModuleLang';stage.prepend(strip);}
 const home=d.getElementById('mtop');
 let sel=d.getElementById('psjAdminLang');if(!sel){sel=d.createElement('select');sel.id='psjAdminLang';sel.dataset.psjInlineLang='';sel.setAttribute('aria-label','語言 / Language / ភាសា');sel.innerHTML='<option value="zh">中</option><option value="en">EN</option><option value="km">ខ្មែរ</option>';sel.onchange=()=>{native.value=sel.value;native.dispatchEvent(new Event('change',{bubbles:true}));};}
 const host=d.body.classList.contains('athome')&&home?home:strip;
 if(sel.parentElement!==host){const anchor=host.querySelector('#mmenu');if(anchor)anchor.after(sel);else host.prepend(sel);}
 if(sel.value!==native.value)sel.value=native.value;
}
function mark(el,attr){if(el&&!el.hasAttribute(attr))el.setAttribute(attr,'');}
function toolbar(){
 const groups=new Set(d.querySelectorAll(grouping));
 for(const n of d.querySelectorAll('#lbZh,#lang-zh,#langZh,button[onclick="toggleLang()"]')){
  if(n.closest(top))groups.add(n.parentElement.matches(grouping)?n.parentElement:n.id?n.parentElement:n);
 }
 for(const sel of d.querySelectorAll('#accCompactLanguage,.ac-header select#lang'))groups.add(sel);
 for(const el of groups){
  const bar=el.closest(top);if(!bar||el.closest('dialog,.modal,#side,.sidebar,.drawer')||el.hasAttribute('data-acc-lang-proxied'))continue;
  if(!el.matches('select,button,#vrtLangSw')&&(el.querySelectorAll(subCheck).length<2))continue;
  mark(el,'data-psj-inline-lang');mark(bar,'data-psj-compact-top');
  const par=el.parentElement;mark(par,'data-psj-compact-top-actions');
  if(par&&getComputedStyle(par).display!=='grid')mark(par,'data-psj-flex-ops');
 }
 for(const el of d.querySelectorAll('.psj-shared-tools,[data-acc-top-tools]')){
 const par=el.parentElement;if(par&&par.closest(top)){mark(par,'data-psj-compact-top-actions');if(getComputedStyle(par).display!=='grid')mark(par,'data-psj-flex-ops');mark(par.closest(top),'data-psj-compact-top');}
 }
 if(paneMap[site])for(const el of d.querySelectorAll(paneMap[site]))if(!el.querySelector('button,a,input,svg:not([aria-hidden=true])'))mark(el,'data-psj-compact-title');
 if(site==='ac-audit')for(const el of d.querySelectorAll('.head .brand:has(svg)'))mark(el,'data-psj-keep-logo');
 if(site==='ac-hra-pay')for(const el of d.querySelectorAll('header:has(.hright) .brand h1:has(svg)'))mark(el,'data-psj-keep-logo');
 if(site==='ac-hra-portal'){
  for(const el of d.querySelectorAll('.header-main:has(#lang-zh)>.logo+div,.top-in:has(#langZh) .brand'))mark(el,'data-psj-brand-size');
 }
 if(site==='ac-admin')admin();
}
function shadowFolds(){
 for(const host of d.querySelectorAll('#audit-cube-3d,.vfh')){
  const root=host.shadowRoot,b=root?.querySelector('button.head[aria-expanded]'),tail=b?.querySelector(':scope > span:last-child');if(!tail||root.querySelector('[data-psj-compact-chevron]'))continue;
  const st=d.createElement('style');st.dataset.psjCompactChevron='';
  st.textContent='.head[aria-expanded]>span:last-child{font-size:0!important;display:inline-grid!important;place-items:center;margin-inline-start:auto;min-width:22px}.head[aria-expanded]>span:last-child::after{content:"";display:block;width:7px;height:7px;border:solid currentColor;border-width:0 2px 2px 0;transform:translateY(-2px) rotate(45deg)}.head[aria-expanded=true]>span:last-child::after{transform:translateY(2px) rotate(225deg)}';root.append(st);
 }
}
function folds(){
 shadowFolds();
 for(const b of d.querySelectorAll(`${chevron},.vrt-fold-toggle`)){
  if(!b.hasAttribute('aria-label')&&b.textContent.trim())b.setAttribute('aria-label',b.textContent.trim());
  if(b.matches('.vrt-fold-toggle')){
   const name=b.textContent.replace(/^[▸▾]\s*/, '').split(' · ')[0];
   if(name&&name!==b.dataset.psjFoldName)b.dataset.psjFoldName=name;
  }else if(b.matches('.vhs-head > button,.vfh button')){const title=b.textContent.trim();if(title&&b.getAttribute('aria-label')!==title)b.setAttribute('aria-label',title);}
 }
}
let queued=false;
function run(){queued=false;toolbar();folds();}
function queue(){if(!queued){queued=true;requestAnimationFrame(run);}}
function boot(){run();new MutationObserver(queue).observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-expanded']});new MutationObserver(queue).observe(h,{attributes:true,attributeFilter:['lang']});if(site==='ac-admin')new MutationObserver(queue).observe(d.body,{attributes:true,attributeFilter:['class']});}
if(d.body)boot();else d.addEventListener('DOMContentLoaded',boot,{once:true});
})();
