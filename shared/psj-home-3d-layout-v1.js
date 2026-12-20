/* Existing 3D and navigation blocks: visual order + visibility, scoped to each home and device. */
(()=>{
 'use strict';
 const w=window,d=document,seg=location.pathname.split('/')[1].toLowerCase();
 const rules={
  'ac-hra-portal':['[data-hra-home-grid]','.vfh','.hra-home-edit'],
  'ac-hra-pay':['[data-hra-home-grid]','.vfh','.hra-home-edit'],
  'ac-gascheck':['.mod-grid[data-gas-home-grid]','.vfh','.gas-home-order-panel'],
  'ac-ga-exp':['.grid[data-gas-home-grid]','.vfh','.gas-home-order-panel'],
  'ac-audit':['[data-vrt-home-nav="audit"]','#audit-cube-3d','#vrt-home-card-order-panel-audit']
 };
 const rule=rules[seg];
 if(!rule||w.top!==w||d.getElementById('psj-home-3d-layout-css')||new URLSearchParams(location.search).has('qr'))return;
 const key='psj_home_3d_layout_v1:'+seg;
 function read(){
  try{const v=JSON.parse(localStorage.getItem(key)||'{}');return {cardsFirst:v?.cardsFirst===true,scene:v?.scene!==false,cards:typeof v?.cards==='boolean'?v.cards:null};}
  catch(_){return {cardsFirst:false,scene:true,cards:null};}
 }
 let state=read();
 const lang=()=>/^en/i.test(d.documentElement.lang)?1:/^(km|kh)/i.test(d.documentElement.lang)?2:0;
 const t=(a,b,c)=>[a,b,c][lang()];
 const text=(e,s)=>{if(e.textContent!==s)e.textContent=s};
 const origins=new WeakMap(),controls=new WeakMap();let current=null,cardHead=null,fallback=null;
 const css=d.createElement('style');
 css.id='psj-home-3d-layout-css';
 css.textContent=`
 .psj-home-3d-layout{display:flex;flex-wrap:wrap;align-items:center;gap:5px;flex:1 1 100%;min-width:0;max-width:100%;padding:5px 0;border-top:1px solid #8a9aaa55}
 .psj-home-3d-layout>small{width:100%;font:600 12px/1.3 system-ui}
 .psj-home-3d-layout button{box-sizing:border-box;min-height:34px;padding:3px 8px;border:1px solid #8299ac;border-radius:7px;cursor:pointer;background:var(--surface,#edf5ff);color:var(--ink,#16364f);font:600 12px/1.3 system-ui;max-width:100%;white-space:normal}
 .psj-home-3d-layout button:disabled{opacity:.45;cursor:default}
 [data-psj-home-scene-hidden]{display:none!important}
 .psj-home-3d-slot{display:contents}
 .psj-home-layout-fallback[hidden],.psj-home-layout-fallback-pane[hidden]{display:none!important}
 @media print{.psj-home-3d-layout{display:none!important}}
 `;
 d.head.append(css);
 function persist(){try{localStorage.setItem(key,JSON.stringify(state))}catch(_){}}
 function store(){persist();sync();}
 function collapseControl(scene){
  return scene.shadowRoot?.querySelector('button.head[aria-expanded]')||scene.querySelector('button[aria-controls="vfh-curtain-body"]');
 }
 function styleScene(v){
  const toggle=collapseControl(v);
  if(!state.scene&&toggle?.getAttribute('aria-expanded')==='true')toggle.click();
  if(v.hasAttribute('data-psj-home-scene-hidden')===state.scene)v.toggleAttribute('data-psj-home-scene-hidden',!state.scene);
 }
 function editor(p){
  if(controls.has(p))return controls.get(p);
  const row=d.createElement('section');row.className='psj-home-3d-layout';row.dataset.vrtSurfaceIgnore='1';row.dataset.noswipe='1';
  row.dataset.fx='off';row.dataset.vt='off';
  const title=d.createElement('small');row.append(title);
  function button(action,fn){
   const b=d.createElement('button');b.type='button';b.dataset.homeLayoutAction=action;
   b.addEventListener('click',e=>{e.stopPropagation();fn();});row.append(b);return b;
  }
  const swap=button('order',()=>{state.cardsFirst=!state.cardsFirst;store()});
  const show=button('scene',()=>{state.scene=!state.scene;store()});
  const fold=button('fold',()=>{
   const v=d.querySelector(rule[1]),c=v&&collapseControl(v);
   if(!state.scene||!c)return;
   c.click();sync();
  });
  const cards=button('cards',()=>{const b=cardsControl();if(b){b.click();sync();}});
  p.prepend(row);
  const m={row,title,swap,show,fold,cards};controls.set(p,m);return m;
 }
 function cardsControl(){
  for(const head of d.querySelectorAll('.vhs-head')){
   const label=head.firstElementChild?.textContent?.trim();
   if(['雙欄功能選單','Two-column modules','ម៉ឺនុយមុខងារ'].includes(label))return head.querySelector('button[aria-expanded]');
  }
  return null;
 }
 function fallbackTo(bar){
  if(fallback?.trigger.isConnected)return fallback;
  const trigger=d.createElement('button');trigger.type='button';trigger.className='psj-home-layout-fallback';
  const pane=d.createElement('div');pane.className='psj-home-layout-fallback-pane';pane.id='psj-home-layout-fallback-pane';pane.hidden=true;
  trigger.setAttribute('aria-controls',pane.id);trigger.setAttribute('aria-expanded','false');
  trigger.onclick=()=>{pane.hidden=!pane.hidden;trigger.setAttribute('aria-expanded',String(!pane.hidden));sync();};
  bar.append(trigger);bar.after(pane);return fallback={trigger,pane};
 }
 function sync(){
  const scene=d.querySelector(rule[1]),pane=d.querySelector(rule[2]),grids=[...d.querySelectorAll(rule[0])];
  if(!scene||!grids.length||!scene.parentNode)return;
  let pos=origins.get(scene);
  if(!pos){
   if(current&&!current.slot.querySelector(rule[1])){current.slot.remove();current.marker.remove();}
   const marker=d.createComment('original home 3D location'),slot=d.createElement('div');slot.className='psj-home-3d-slot';
   scene.before(marker,slot);slot.append(scene);pos={marker,slot};origins.set(scene,pos);current=pos;
   scene.addEventListener('click',queue);
  }
  const {marker,slot}=pos,last=grids[grids.length-1];
  if(state.cardsFirst){if(last.nextElementSibling!==slot)last.after(slot);}
  else if(marker.nextElementSibling!==slot)marker.after(slot);
  styleScene(scene);
  const b=cardsControl();
  if(b){
   const shown=b.getAttribute('aria-expanded')==='true';
   if(cardHead!==b){cardHead=b;if(state.cards!==null&&state.cards!==shown)b.click();}
   const cur=b.getAttribute('aria-expanded')==='true';
   if(state.cards!==cur){state.cards=cur;persist();}
  }
  const nativeToggle=pane?.classList.contains('hra-home-edit')?d.querySelector('.hra-home-order>button'):pane?.previousElementSibling;
  const nativeVisible=!!(nativeToggle?.getClientRects().length||pane?.open);
  const bar=d.getElementById('vhs-bar');
  if(bar&&(!nativeVisible||fallback)){
   const f=fallbackTo(bar);
   if(f.trigger.hidden!==Boolean(nativeVisible&&f.pane.hidden))f.trigger.hidden=Boolean(nativeVisible&&f.pane.hidden);
   text(f.trigger,t('首頁調整','Home layout','រៀបចំទំព័រដើម'));
  }
  const ctl=[pane&&editor(pane),fallback&&editor(fallback.pane)].filter(Boolean);
  const control=collapseControl(scene),expanded=control?.getAttribute('aria-expanded')==='true';
  for(const m of ctl){
   text(m.title,t('首頁區塊（本機記憶）','Home sections (saved on this device)','ផ្នែកទំព័រដើម (រក្សាទុកលើឧបករណ៍នេះ)'));
   text(m.swap,state.cardsFirst?t('⇅ 雙欄在上','⇅ Cards first','⇅ កាតនៅលើ'):t('⇅ 3D 在上','⇅ 3D first','⇅ 3D នៅលើ'));
   m.swap.title=t('互換 3D 與雙欄選單順序','Swap 3D and card menu order','ប្ដូរលំដាប់ 3D និងកាត');
   text(m.show,state.scene?t('隱藏 3D','Hide 3D','លាក់ 3D'):t('顯示 3D','Show 3D','បង្ហាញ 3D'));
   text(m.fold,expanded?t('收起 3D','Collapse 3D','បិទ 3D'):t('展開 3D','Expand 3D','បើក 3D'));
   m.fold.disabled=!state.scene||!control;
   m.cards.disabled=!b;
   text(m.cards,state.cards!==false?t('收起雙欄','Collapse cards','បិទកាត'):t('展開雙欄','Expand cards','បើកកាត'));
  }
 }
 let pending=0;function queue(){if(!pending)pending=requestAnimationFrame(()=>{pending=0;sync()});}
 new MutationObserver(records=>{
  if(records.some(r=>!r.target.closest?.('.psj-home-3d-layout')&&((r.type==='attributes'&&(r.attributeName!=='class'||r.target.matches?.(rule[0]+',.hra-home-order,.gas-home-order,.vrt-home-card-order,.vhs-head'))) ||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1))))queue();
 }).observe(d.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['lang','hidden','open','aria-expanded','data-vfh-collapsed','class']});
 d.addEventListener('click',e=>{if(e.target.closest?.('.vfh'))queue();},true);
 w.addEventListener('storage',e=>{if(e.key===key){state=read();cardHead=null;queue();}});
 sync();
})();
