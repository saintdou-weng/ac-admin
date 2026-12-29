/* VRT one-time page entrance. Shared, presentation only, no new settings or data writes.
   FX/chart replay remains separate. Respect OS reduced motion and explicit ?fx=off.
   Animate only visible summary cards/charts, at most once per route/tab opening. */
(function(w,d){
'use strict';
if(w.VRTPageEntrance)return;
const reduce=()=>w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches;
const off=()=>reduce()||new URLSearchParams(w.location.search).get('fx')==='off';
const primary='.kpi,.kpi-card,.stat-card,.summary-card,.metric-card,.dash-card,.module-card,.cal-month-card,.stat-tile,svg.chart,.chart-wrap,.chart-container,canvas';
const candidates=primary+',.panel,.card';
const exclude='[data-fx="off"],.no-vrt-anim,[role="dialog"],.modal,.drawer,.kn-overlay,#kn-mask,.pkn-mask,.gip-ov,.modal-overlay,.modal-backdrop,[aria-modal="true"],#vmPanel,#vpPanel,header,nav,.pnav,.seg,.tabbar,.tabs,.vfh-shell,.vrt-utility-fold,table';
let gen=0,until=0,slots=new Set(),nodes=new WeakSet(),pending=0,lastRoute='',observer=null,stopTimer=0;
const isVisible=e=>{
 if(!e.isConnected||!e.getClientRects().length||e.closest(exclude))return false;
 const r=e.getBoundingClientRect();if(r.width<30||r.height<18||r.bottom<0||r.top>w.innerHeight+40||r.right<0||r.left>w.innerWidth)return false;
 const s=w.getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'&&s.position!=='fixed';
};
function signature(){
 const h=w.location.hash||'';
 const selected=[...d.querySelectorAll('[role="tab"][aria-selected="true"],.tab.active,.tab.on,.tab-btn.active,.tab-btn.on,.tabs>button.active,.tabs>button.on,.hub-tabs>button.active,.hub-tabs>button.on')].filter(e=>e.getClientRects().length&&!e.closest('.pnav,.seg,.filter-bar')).slice(0,8).map(e=>e.id||e.getAttribute('data-tab')||e.getAttribute('data-p')||e.getAttribute('onclick')||e.textContent.trim().replace(/\s+/g,' ').slice(0,60));
 return h+'|'+selected.join('|');
}
function scan(){
 pending=0;if(off()||Date.now()>until||d.hidden)return;
 let i=0,n=0;
 const found=[...d.querySelectorAll(candidates)].filter(e=>{
  if(!isVisible(e))return false;
  if(e.matches('.panel,.card')&&e.querySelector(primary))return false;
  const parent=e.parentElement?.closest(primary);
  return !(parent&&isVisible(parent));
 });
 for(const e of found){
  if(n>=18)break;
  const slot=e.tagName+'|'+(e.matches('canvas,svg.chart,.chart-wrap,.chart-container')?'chart':e.matches('.panel,.card')?'panel':'card')+'|'+i++;
  if(nodes.has(e)||slots.has(slot))continue;
  slots.add(slot);nodes.add(e);
  if(typeof e.animate!=='function')continue;
  try{
   if(e.getAnimations?.().some(a=>a.playState==='running'))continue;
   const a=e.animate([{opacity:.68,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:360,delay:Math.min(n*22,132),easing:'cubic-bezier(.2,.75,.25,1)',fill:'none'});
   a.id='vrtPageEntrance';n++;
  }catch(_){}
 }
}
function queue(){if(pending||Date.now()>until||off())return;pending=w.setTimeout(scan,80)}
function open(){
 if(off())return;
 gen++;slots=new Set();nodes=new WeakSet();until=Date.now()+6500;lastRoute=signature();
 if(observer)observer.disconnect();
 if(w.MutationObserver){observer=new MutationObserver(rs=>{if(rs.some(r=>r.addedNodes.length&&!r.target.closest?.('#kn-mask,.pkn-mask,.gip-ov,.modal-overlay,.modal-backdrop,[aria-modal="true"]')))queue()});observer.observe(d.body,{childList:true,subtree:true})}
 clearTimeout(stopTimer);const g=gen;stopTimer=w.setTimeout(()=>{if(g===gen)observer?.disconnect()},6600);
 queue();
}
function change(){const s=signature();if(s!==lastRoute){lastRoute=s;open()}}
function boot(){lastRoute=signature();open();
 w.addEventListener('hashchange',()=>w.setTimeout(change,60));
 w.addEventListener('popstate',()=>w.setTimeout(change,60));
 d.addEventListener('click',e=>{const b=e.target.closest?.('[role="tab"],.tab,.tab-btn,.tabs>button,.hub-tabs>button,[data-route]');if(!b||b.closest('.pnav,.seg,.filter-bar,table'))return;w.setTimeout(change,100)},true);
}
w.VRTPageEntrance={version:'20261214.1',open};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(window,document);
