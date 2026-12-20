/* VRT section-fold v1.0 — display preferences only; no business records are written.
   A separate button controls a section. The original cards, navigation, forms and events stay intact. */
(function(){
'use strict';
if(window.VRTSectionFold)return;
const D=document, KEY='vrt_section_fold_v1:', SEL='[data-vrt-fold],.kpis,.stats,.stats-grid,.summary-row,.ga-kpis,.sgrid,div.cards:has(>.kpi),.tbl-wrap,.table-wrap,.inv-table-wrap,.chart-grid,.charts,.charts-row,.ga-charts,.chart-box:has(canvas),.module-grid,.emp-cards';
const scope=()=>D.querySelector('#ga-content')||D.querySelector('#page')||D.querySelector('main')||D.querySelector('#main')||(/^\/(?:vrt-prod|ac-hra-portal|ac-hra-pay|ac-gascheck|ac-gas-sec|ac-ga-exp|ac-audit)\//i.test(location.pathname)?D.body:null);
const excluded='form,dialog,[role=dialog],#drawer,#modal,.drawer,.modal,nav,.rail,.sidebar,.toolbar,.filters,.emp-multi,[data-vrt-no-fold],details';
function read(k){try{return localStorage.getItem(KEY+k)==='1'}catch(_){return false}}
function save(k,v){try{localStorage.setItem(KEY+k,v?'1':'0')}catch(_){}}
const label=(zh,en,km)=>/^zh/i.test(D.documentElement.lang)?zh:/^km/i.test(D.documentElement.lang)?km:en;
const route=()=>location.pathname+'|'+(location.hash.slice(1).split('/')[0]||'home')+'|'+(new URLSearchParams(location.search).get('tab')||'');
function kind(el){return el.matches('.kpis,.stats,.stats-grid,.summary-row,.ga-kpis,.sgrid,div.cards:has(>.kpi)')?'summary':el.matches('.tbl-wrap,.table-wrap,.inv-table-wrap')?'list':el.matches('.chart-grid,.charts,.charts-row,.ga-charts,.chart-box:has(canvas)')?'chart':el.matches('.emp-cards')?'profiles':el.matches('.module-grid')?'modules':'section'}
function name(el){return el.dataset.vrtFoldLabel||({summary:label('統計卡片','Summary cards','កាតសង្ខេប'),list:label('明細列表','Records','បញ្ជីលម្អិត'),chart:label('圖表','Charts','ក្រាប'),profiles:label('員工卡片','Employee cards','កាតបុគ្គលិក'),modules:label('功能卡片','Module cards','កាតមុខងារ'),section:label('內容','Content','មាតិកា')})[kind(el)]}
function set(el,btn,key,closed){
 el.classList.toggle('vrt-fold-hidden',closed);btn.setAttribute('aria-expanded',String(!closed));btn.textContent=(closed?'▸ ':'▾ ')+name(el)+' · '+(closed?label('展開','Expand','បើក'):label('收起','Collapse','បិទ'));
 if(!el.id)el.id='vrt-fold-'+(++seq);btn.setAttribute('aria-controls',el.id);btn.dataset.vrtFoldKey=key;
}
let seq=0,queued=false,observer,root;
function scan(){queued=false;const host=scope();if(!host)return;if(root!==host){observer?.disconnect();root=host;observer?.observe(root,{childList:true,subtree:true});}
 const seen={};const candidates=[...host.querySelectorAll(SEL)].filter(el=>!el.closest(excluded)&&!el.closest('[contenteditable=true]')&&!el.matches('[data-vrt-fold-toggle]')&&!el.classList.contains('hd-src-hidden')&&!el.matches('button,a,input,select,textarea')&&!el.parentElement.closest(SEL)&&!el.querySelector('input:not([type=checkbox]),textarea,select,[contenteditable=true]')&&(!el.matches('.summary-row')||el.children.length>1));
 for(const el of candidates){
  const t=kind(el),ancestor=el.parentElement.closest('[id]:not([id^=vrt-fold-])'),zone=ancestor?.id||'root',bucket=zone+':'+t,i=seen[bucket]=(seen[bucket]||0)+1;const explicit=el.dataset.vrtFold||(!/^vrt-fold-/.test(el.id)?el.id:'');const key=route()+'|'+(explicit||bucket+':'+i);
  let btn=el.previousElementSibling;if(!btn?.matches('[data-vrt-fold-toggle]')){btn=D.createElement('button');btn.type='button';btn.className='vrt-fold-toggle';btn.dataset.vrtFoldToggle='1';el.before(btn)}
  btn.onclick=e=>{e.stopPropagation();const next=btn.getAttribute('aria-expanded')==='true';save(key,next);set(el,btn,key,next);if(!next&&kind(el)==='chart')requestAnimationFrame(()=>{try{for(const cv of el.querySelectorAll('canvas'))window.Chart?.getChart?.(cv)?.resize()}catch(_){}})};
  const closed=read(key);if(btn.dataset.vrtFoldKey!==key||btn.getAttribute('aria-expanded')!==String(!closed)||!btn.textContent.includes(name(el)))set(el,btn,key,closed);
 }
 for(const btn of host.querySelectorAll('[data-vrt-fold-toggle]')){const nx=btn.nextElementSibling;if(!nx?.matches(SEL)||nx.classList.contains('hd-src-hidden'))btn.remove();}
}
function schedule(){if(queued)return;queued=true;requestAnimationFrame(scan)}
function boot(){if(!D.getElementById('vrt-fold-css')){const s=D.createElement('style');s.id='vrt-fold-css';s.textContent='.vrt-fold-hidden{display:none!important}.vrt-fold-toggle{display:flex;align-items:center;justify-content:flex-start;gap:4px;grid-column:1/-1;width:max-content;max-width:100%;min-height:32px;padding:4px 10px;margin:6px 0;border:1px solid var(--line,#94a3b8);border-radius:8px;background:transparent;color:inherit;font:inherit;font-size:12px;cursor:pointer;touch-action:manipulation;text-align:left;box-shadow:none!important}.vrt-fold-toggle:focus-visible{outline:2px solid #2563eb;outline-offset:2px}.vrt-fold-toggle:has(+[hidden]),.vrt-fold-toggle:has(+[style*="display:none"]),.vrt-fold-toggle:has(+[style*="display: none"]){display:none!important}';D.head.appendChild(s)}observer=new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.matches?.('[data-vrt-fold-toggle]'))))schedule()});scan();if(!root)observer.observe(D.body,{childList:true,subtree:true})}
window.VRTSectionFold={refresh:schedule};window.addEventListener('hashchange',schedule);window.addEventListener('popstate',schedule);
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
/* Shared responsive controls; keep original handlers and permissions. */
(()=>{const d=document;const src='https://saintdou-weng.github.io/ac-admin/shared/psj-inline-controls-v1.js?v=20261220.inline1';if(!d.querySelector('script[src*="/psj-inline-controls-v1.js"]')){const s=d.createElement('script');s.src=src;d.head.append(s);}})();
