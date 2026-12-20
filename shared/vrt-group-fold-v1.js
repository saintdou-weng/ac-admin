/* VRT grouped section controls; opt-in to subpages only.
   html[data-vrt-group-fold], view[data-vrt-fold-root="stable-view"],
   section[data-vrt-fold-kind="filter|cards|photos|charts|list|settings"].
   No record reads, mutations, network requests, or form/event rewrites. */
(function(){
'use strict';
const D=document,H=D.documentElement;
if(!H.hasAttribute('data-vrt-group-fold')||window.VRTGroupFold||new URLSearchParams(location.search).has('qr'))return;
const ROOT=H.hasAttribute('data-vrt-group-fold-auto')?'[data-vrt-fold-root],.page[id^="p-"]':'[data-vrt-fold-root]';
const SKIP='dialog,[role="dialog"],form,.modal,.mask,.drawer,nav,[data-vrt-no-fold],[data-sec-no-fold],[aria-modal="true"],[contenteditable="true"]';
const S={
 settings:'.settings-panel,.settings-card,.config-panel,.config-card',
 filter:'.filter-panel,.filter-bar,.filters,.filter-row,.vrt-ff-wrap,.vrt-ff-details',
 photos:'.vpp,.photo-gallery,.photos-panel,.photo-panel,[id^="gal-"]',
 cards:'.grid:has(>.kpi),.kpis,.kpi-grid,.stats-grid,.summary-row,.stat-cards,.summary-cards,.emp-cards',
 charts:'.grid:has(> .card canvas),.chart-grid,.charts,.charts-row,.chart-wrap:has(canvas),.card:has(canvas)',
 list:'.tw:has(table),.table-wrap:has(table),.tbl-wrap:has(table),.inv-table-wrap:has(table),.table-scroll:has(table),.vrt-period-table'
};
const ORDER=['filter','cards','photos','charts','list','settings'];
const LABEL={
 filter:['篩選','Filters','តម្រង'],cards:['統計卡片','Summary cards','កាត'],photos:['照片','Photos','រូបថត'],charts:['圖表','Charts','ក្រាប'],list:['列表','Lists','បញ្ជី'],settings:['設定','Settings','ការកំណត់'],
 allOpen:['全部展開','Expand all','បើកទាំងអស់'],allClose:['全部收起','Collapse all','បិទទាំងអស់'],bar:['顯示區塊','Visible sections','ផ្នែកបង្ហាញ']
};
const STYLE='.vrt-gf-collapsed{display:none!important}.vrt-gf-filter .vrt-ff-bar,button.vrt-fold-toggle:has(+[data-vrt-gf-owned]),button.vrt-fold-toggle:has(+.vrt-gf-head+[data-vrt-gf-owned]){display:none!important}.vrt-gf-global,.vrt-gf-head{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:5px 0 8px;padding:5px 8px;border:1px solid #648197;border-radius:9px;background:#1d3649;color:#edf8ff;box-sizing:border-box;grid-column:1/-1;min-width:0}.vrt-gf-head{justify-content:space-between}.vrt-gf-head>span{font:700 13px system-ui;overflow-wrap:anywhere;flex:1;min-width:0}.vrt-gf-global button,.vrt-gf-head button,.sec-local-field-fold{border:1px solid #a2b4c4;border-radius:7px;background:#eaf0f7;color:#173044;font:700 12px system-ui;min-height:34px;padding:4px 9px;cursor:pointer;white-space:nowrap;max-width:100%}.sec-local-field-fold{min-height:29px;padding:3px 6px;margin:0 0 4px}.vrt-gf-global button:focus-visible,.vrt-gf-head button:focus-visible,.sec-local-field-fold:focus-visible{outline:2px solid #58b2f1;outline-offset:1px}.vrt-gf-global button:disabled{opacity:.55;cursor:default}.sec-fold-field-hidden>:not(label):not(.sec-local-field-fold){display:none!important}.sec-fold-field-hidden{align-self:start}@media print{.vrt-gf-global,.vrt-gf-head,.sec-local-field-fold{display:none!important}}';
const dictionary=k=>LABEL[k][/^en/i.test(H.lang)?1:/^(km|kh)/i.test(H.lang)?2:0];
const mem=new Map(), cache=new WeakMap(), tracked=new Set(), legacy=new WeakMap();
let seq=0, pending=false,booted=false;
function key(root){
 const route=location.hash.replace(/^#\/?/,'').split(/[?&]/)[0].slice(0,140);
 const tab=new URLSearchParams(location.search).get('tab')||'';
 const view=root.getAttribute('data-vrt-fold-root')||root.id;
 return 'vrt_group_fold_v1:'+location.pathname+'|'+view+'|'+route+'|'+tab.slice(0,100);
}
function read(k){
 if(mem.has(k))return mem.get(k);
 let s={};
 try{const x=JSON.parse(localStorage.getItem(k)||'{}');for(const n of ORDER)if(typeof x?.[n]==='boolean')s[n]=x[n];}catch(_){}
 mem.set(k,s);return s;
}
function save(k,s){mem.set(k,s);try{localStorage.setItem(k,JSON.stringify(s));}catch(_){}}
function eligible(x,root){
 return x.closest(ROOT)===root&&!x.closest(SKIP)&&!x.querySelector('form,dialog,[role="dialog"],[contenteditable="true"]')&&!x.closest('iframe,.vrt-gf-global,.vrt-gf-head')&&!x.matches('tr,th,td,button,input,select,textarea,[hidden]');
}
function choose(root){
 const picked=new Map();
 function add(kind,selector,explicit){
   for(const x of root.querySelectorAll(selector)){
     if(!eligible(x,root)||picked.has(x)||[...picked.keys()].some(n=>n.contains(x)||x.contains(n)))continue;
     if(!explicit&&x.hasAttribute('data-vrt-fold-kind'))continue;
     if(!explicit&&kind==='charts'&&x.querySelector('table,input:not([type="checkbox"]),select,textarea'))continue;
     picked.set(x,kind);
   }
 }
 for(const k of ORDER)add(k,'[data-vrt-fold-kind="'+k+'"]',true);
 if(!root.hasAttribute('data-vrt-fold-explicit'))for(const k of ['settings','filter','photos','charts','list','cards'])add(k,S[k],false);
 return new Map([...picked].sort(([a],[b])=>a===b?0:a.compareDocumentPosition(b)&4?-1:1));
}
function words(zh,en,km){return /^en/i.test(H.lang)?en:/^(km|kh)/i.test(H.lang)?km:zh;}
function make(tag,cls,text){const e=D.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
function title(root,n){
 const spec=root.querySelector('[data-vrt-fold-kind="'+n+'"][data-vrt-fold-label]');
 return spec?.getAttribute('data-vrt-fold-label')||dictionary(n);
}
function toolbar(root){
 let row=root.querySelector(':scope > .vrt-gf-global');if(row)return row;
 row=make('div','vrt-gf-global');row.setAttribute('role','group');root.prepend(row);
 for(const k of ['allOpen','allClose']){const b=make('button',null,dictionary(k));b.type='button';b.dataset.vrtGfButton=k;b.onclick=()=>change(root,k);row.append(b);}
 return row;
}
function change(root,n){
 const o=cache.get(root);if(!o)return;
 const next={...read(o.key)};
 if(n==='allOpen'||n==='allClose'){for(const k of ORDER)next[k]=n==='allClose';}
 else if(ORDER.includes(n))next[n]=!next[n];else return;
 save(o.key,next);paint(root);
 if(n==='allOpen'||n==='charts')requestAnimationFrame(()=>{for(const v of root.querySelectorAll('canvas'))if(v.getClientRects().length){try{window.Chart?.getChart?.(v)?.resize()}catch(_){}}});
}
function release(el){
 el.classList.remove('vrt-gf-collapsed','vrt-gf-filter');el.removeAttribute('data-vrt-gf-owned');
 if(legacy.get(el))el.classList.add('vrt-fold-hidden');legacy.delete(el);
}
function dispose(root){
 const prev=cache.get(root);if(prev)for(const el of prev.picked.keys())release(el);
 for(const h of root.querySelectorAll('.vrt-gf-head,.vrt-gf-global'))h.remove();
 cache.delete(root);tracked.delete(root);
}
function paint(root){
 tracked.add(root);
 const picked=choose(root), prev=cache.get(root), k=key(root), s=read(k), groups=new Map();
 for(const [el,n] of picked){
   if(!groups.has(n))groups.set(n,[]);
   groups.get(n).push(el);
 }
 if(prev)for(const [el,n] of prev.picked)if(picked.get(el)!==n)release(el);
 for(const el of root.querySelectorAll('.vrt-gf-head[data-vrt-gf-group]'))if(!groups.has(el.dataset.vrtGfGroup))el.remove();
 if(!groups.size){root.querySelector(':scope > .vrt-gf-global')?.remove();cache.set(root,{key:k,picked});return;}
 const row=toolbar(root);row.setAttribute('aria-label',dictionary('bar'));
 for(const [n,els] of groups){
   const first=els[0];let h=[...root.querySelectorAll('.vrt-gf-head[data-vrt-gf-group]')].find(x=>x.dataset.vrtGfGroup===n);
   if(!h){h=make('div','vrt-gf-head');h.dataset.vrtGfGroup=n;h.append(make('span'));const x=make('button');x.type='button';h.append(x);}
   const previous=first.previousElementSibling;
   const anchor=previous?.matches('[data-vrt-fold-toggle],.vrt-fold-toggle')?previous:first;
   if(h.nextElementSibling!==anchor)anchor.before(h);
   const label=title(root,n);if(h.firstChild.textContent!==label)h.firstChild.textContent=label;
   const b=h.lastChild, hidden=!!s[n], action=hidden?words('▼ 展開','▼ Expand','▼ បើក'):words('▲ 收起','▲ Collapse','▲ បិទ');
   if(b.textContent!==action)b.textContent=action;
   b.setAttribute('aria-label',action+' '+label);b.setAttribute('aria-expanded',String(!hidden));b.dataset.vrtGfButton=n;b.onclick=()=>change(root,n);
   const ids=[];
   for(const el of els){
     if(!legacy.has(el))legacy.set(el,el.classList.contains('vrt-fold-hidden'));
     el.setAttribute('data-vrt-gf-owned','');el.classList.remove('vrt-fold-hidden');el.classList.toggle('vrt-gf-collapsed',hidden);
     if(n==='filter'){
       el.classList.add('vrt-gf-filter');el.classList.remove('vrt-ff-closed');
       el.querySelectorAll('.vrt-ff-closed').forEach(x=>x.classList.remove('vrt-ff-closed'));
     }
     if(!el.id)el.id='vrt-gf-part-'+(++seq);ids.push(el.id);
   }
   b.setAttribute('aria-controls',ids.join(' '));
 }
 for(const n of ['allOpen','allClose']){
   const b=row.querySelector('[data-vrt-gf-button="'+n+'"]');
   if(b.textContent!==dictionary(n))b.textContent=dictionary(n);
   b.disabled=![...groups.keys()].some(g=>n==='allOpen'?s[g]:!s[g]);
 }
 cache.set(root,{key:k,picked});
}
function refresh(){
 if(pending)return;
 pending=true;requestAnimationFrame(()=>{pending=false;
   for(const r of tracked)if(!r.isConnected||!r.matches(ROOT)||r.closest(SKIP))dispose(r);
   D.querySelectorAll(ROOT).forEach(r=>{if(!r.closest(SKIP)&&!r.hidden&&r.getClientRects().length)paint(r);})});
}
function boot(){
 if(booted)return;booted=true;
 const st=D.createElement('style');st.textContent=STYLE;D.head.append(st);
 new MutationObserver(events=>{
   if(events.some(e=>!e.target.closest?.('.vrt-gf-global,.vrt-gf-head')&&(e.type==='attributes'?e.attributeName==='data-vrt-fold-root' || e.attributeName==='data-vrt-fold-kind' || e.target.matches(ROOT+', [role="tabpanel"], [role="tab"], html') || (e.attributeName==='class'&&e.target.hasAttribute('data-vrt-gf-owned')&&e.target.classList.contains('vrt-fold-hidden')): [...e.addedNodes,...e.removedNodes].some(n=>n.nodeType===1&&!n.matches('.vrt-gf-global,.vrt-gf-head,.sec-local-field-fold')))))refresh();
 }).observe(H,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','style','class','aria-selected','lang','data-vrt-fold-root','data-vrt-fold-kind','data-vrt-fold-explicit']});
 D.addEventListener('click',e=>{if(e.target.closest?.('[role="tab"],.tab,[data-tab],[data-view]'))refresh()},true);
 window.addEventListener('hashchange',refresh);window.addEventListener('popstate',refresh);
 refresh();
}
window.VRTGroupFold={refresh};

if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();

/* Shared responsive controls; keep original handlers and permissions. */
(()=>{const d=document;const src='https://saintdou-weng.github.io/ac-admin/shared/psj-inline-controls-v1.js?v=20261220.inline1';if(!d.querySelector('script[src*="/psj-inline-controls-v1.js"]')){const s=d.createElement('script');s.src=src;d.head.append(s);}})();
if (window.top===window.self && !/^\/psjgas\//i.test(location.pathname) && !new URLSearchParams(location.search).has('qr')) {
/* Shared responsive controls; keep original handlers and permissions. */
(()=>{const d=document;const src='https://saintdou-weng.github.io/ac-admin/shared/psj-compact-tools-v1.js?v=20261220.inline1';if(!d.querySelector('script[src*="/psj-compact-tools-v1.js"]')){const s=d.createElement('script');s.src=src;d.head.append(s);}})();
}
