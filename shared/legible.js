/* VRT legible v1.0 (2026-11-27)  https://saintdou-weng.github.io/ac-admin/shared/legible.js
   Paul 11/27：所有平台「字要搭配背景跟卡片等顏色要清楚，帶 3D 微浮現感」。
   一支檔案給所有 VRT 平台（由 swipe-tabs.js / vrt-theme-v1.js 自動載入），只改「看起來」，不碰資料、不碰功能：
   1. 字不清楚就加深（或在深色底上加亮）：算每段字跟它底色的對比，不夠（小字 4.5、大字 3.2）就沿原本的色相調到夠；
      狀態色（綠／橘／紅）保留顏色，只是變深一點。底是漸層或圖片的不動（判斷不了）。
   2. 卡片微浮：沒有陰影的卡片／KPI 加一層很淡的陰影和上緣亮邊；可點的卡片滑過去浮起 1px。原本有陰影的不動。
   3. 輸入框提示字（placeholder）加深到看得清楚。
   關掉：<html data-legible="off">。換主題（深／淺）會重算。 */
(function(g){
'use strict';
if(g.VRTLegible)return;var D=document;
function off(){return D.documentElement.getAttribute('data-legible')==='off'}
function rgb(s){var m=String(s).match(/rgba?\(([^)]+)\)/);if(!m)return null;var a=m[1].split(/[,\s\/]+/).filter(Boolean).map(Number);return {r:a[0],g:a[1],b:a[2],a:a.length>3?a[3]:1}}
function lum(c){function f(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)}
function cr(a,b){var A=lum(a),B=lum(b);return (Math.max(A,B)+.05)/(Math.min(A,B)+.05)}
function over(f,b){return {r:f.r*f.a+b.r*(1-f.a),g:f.g*f.a+b.g*(1-f.a),b:f.b*f.a+b.b*(1-f.a)}}
var BG=new WeakMap();
function bgOf(el){var layers=[],e=el;for(;e&&e.nodeType===1;e=e.parentElement){if(BG.has(e)){var c0=BG.get(e);if(c0===null)return null;layers.push({r:c0.r,g:c0.g,b:c0.b,a:1});break}
    var cs=getComputedStyle(e);if(cs.backgroundImage&&cs.backgroundImage!=='none')return null;var c=rgb(cs.backgroundColor);if(c&&c.a>0){layers.push(c);if(c.a>=.95)break}}
  var base={r:255,g:255,b:255};for(var i=layers.length-1;i>=0;i--)base=over(layers[i],base);return base}
function mix(c,t,k){return {r:c.r+(t.r-c.r)*k,g:c.g+(t.g-c.g)*k,b:c.b+(t.b-c.b)*k}}
function fixColor(fg,bg,need){var dark=lum(bg)<.22,t=dark?{r:255,g:255,b:255}:{r:10,g:16,b:30},k=0,c=fg;while(k<1&&cr(c,bg)<need){k+=.08;c=mix(fg,t,Math.min(1,k))}return 'rgb('+Math.round(c.r)+','+Math.round(c.g)+','+Math.round(c.b)+')'}
var busy=false,timer=null,obs=null;
/* v1.2（Paul 12/02：員工卡、分頁很慢）：以前畫面任何一點變動就把整頁每段字重算一次（大頁一次 0.5–3 秒，卡片一張張長出來時一直重算）。
   改成只算「新長出來／有變的那一塊」；換主題、第一次才整頁算。 */
var ROOTS=null,FULL=true;
function pass(){if(off()||busy)return;busy=true;BG=new WeakMap();var full=FULL,roots=full?[D.body]:[...(ROOTS||[])].filter(function(r){return r&&r.isConnected});FULL=false;ROOTS=null;
  if(!full){roots=roots.filter(function(r){for(var p=r.parentElement;p;p=p.parentElement)if(roots.indexOf(p)>=0)return false;return true})}
  if(!roots.length){busy=false;return}
  var nt=D.createElement('style');nt.textContent='*,*::before,*::after{transition:none!important}';
  try{(D.head||D.documentElement).appendChild(nt);/* 有 color 過場動畫的字，拿掉舊修正時算到的還是舊顏色，會漏修 → 重算這一下先停過場 */
    var i,ri,todo=[],cnt=0,seen=new Set();for(ri=0;ri<roots.length;ri++){var R=roots[ri];var old=R.querySelectorAll?R.querySelectorAll('[data-lg]'):[];for(i=0;i<old.length;i++){old[i].style.removeProperty('color');old[i].removeAttribute('data-lg')}if(R.hasAttribute&&R.hasAttribute('data-lg')){R.style.removeProperty('color');R.removeAttribute('data-lg')}}void D.body.offsetHeight;
    for(ri=0;ri<roots.length;ri++){var w=D.createTreeWalker(roots[ri],NodeFilter.SHOW_TEXT),n;
    while((n=w.nextNode())&&cnt<7000){if(n.nodeValue.trim().length<1)continue;var el=n.parentElement;if(!el||seen.has(el))continue;seen.add(el);if(/^(SCRIPT|STYLE|OPTION|NOSCRIPT|TEXTAREA|CANVAS|svg|text|tspan)$/i.test(el.tagName))continue;
      if(!el.offsetParent&&getComputedStyle(el).position!=='fixed')continue;cnt++;var cs=getComputedStyle(el);if(cs.webkitBackgroundClip==='text'||cs.backgroundClip==='text')continue;
      var fg=rgb(cs.color);if(!fg)continue;var bg=bgOf(el);if(!bg)continue;var f=over(fg,bg),fs=parseFloat(cs.fontSize)||14,big=fs>=18||(fs>=15&&parseInt(cs.fontWeight,10)>=700),need=big?3.2:4.5;
      if(cr(f,bg)<need)todo.push([el,fixColor(f,bg,need)])}}
    for(i=0;i<todo.length;i++){todo[i][0].style.setProperty('color',todo[i][1],'important');todo[i][0].setAttribute('data-lg','1')}
    lift()}catch(e){}
  try{void D.body.offsetHeight;nt.remove()}catch(e){}
  if(obs)obs.takeRecords();busy=false}
var CARD='.card,.kpi,.mcard,.stat,.stat-card,.panel,.tile,.box,.wl,.it,.sec,.section,[class*="card"],[class*="kpi"]';
function lift(){var dark=lum(rgb(getComputedStyle(D.body).backgroundColor)||{r:255,g:255,b:255})<.22;D.documentElement.classList.toggle('lg-dark',dark);
  var a=D.querySelectorAll(CARD),n=0;for(var i=0;i<a.length&&n<500;i++){var e=a[i];if(e.classList.contains('lg3d')||!e.offsetParent)continue;var r=e.getBoundingClientRect();if(r.width<110||r.height<36||r.width>innerWidth*1.2)continue;
    var cs=getComputedStyle(e);if(cs.boxShadow!=='none')continue;var b=rgb(cs.backgroundColor);if(!b||b.a<.5)continue;if(parseFloat(cs.borderTopLeftRadius)<3)continue;n++;e.classList.add('lg3d');if(cs.cursor==='pointer'||e.hasAttribute('onclick')||e.tagName==='A')e.classList.add('lg3d-h')}}
function css(){if(D.getElementById('vrt-legible-css'))return;var s=D.createElement('style');s.id='vrt-legible-css';
  s.textContent='.lg3d{box-shadow:inset 0 1px 0 rgba(255,255,255,.75),0 1px 2px rgba(15,23,42,.07),0 8px 16px -8px rgba(15,23,42,.20)}'+
   '.lg-dark .lg3d{box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 1px 2px rgba(0,0,0,.35),0 10px 18px -10px rgba(0,0,0,.6)}'+
   '.lg3d-h{transition:transform .16s ease,box-shadow .16s ease}.lg3d-h:hover{transform:translateY(-1px);box-shadow:inset 0 1px 0 rgba(255,255,255,.8),0 2px 4px rgba(15,23,42,.08),0 14px 22px -10px rgba(15,23,42,.26)}'+
   'html:not(.lg-dark) input::placeholder,html:not(.lg-dark) textarea::placeholder{color:#64748b;opacity:1}html.lg-dark input::placeholder,html.lg-dark textarea::placeholder{color:#a3adbd;opacity:1}'+
   '@media print{.lg3d,.lg3d-h{box-shadow:none!important;transform:none!important}}@media (prefers-reduced-motion:reduce){.lg3d-h{transition:none}.lg3d-h:hover{transform:none}}';
  (D.head||D.documentElement).appendChild(s)}
function later(ms){clearTimeout(timer);timer=setTimeout(function(){(g.requestIdleCallback||function(f){setTimeout(f,1)})(pass,{timeout:1200})},ms)}
function start(){if(off())return;css();later(500);setTimeout(function(){FULL=true;later(0)},2200);
  try{obs=new MutationObserver(function(recs){if(busy)return;ROOTS=ROOTS||new Set();for(var k=0;k<recs.length;k++){var r=recs[k];if(r.type==='attributes'){if(r.target===D.body){FULL=true}else ROOTS.add(r.target)}else{for(var j=0;j<r.addedNodes.length;j++){var x=r.addedNodes[j];ROOTS.add(x.nodeType===1?x:r.target)}}}if(ROOTS.size>400)FULL=true;later(350)});obs.observe(D.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','data-theme']});
    new MutationObserver(function(){FULL=true;later(300)}).observe(D.documentElement,{attributes:true,attributeFilter:['data-theme','class']})}catch(e){}}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
g.VRTLegible={version:'1.2.0',run:function(){FULL=true;pass()}};
})(window);
/* v1.1（Paul 11/29）照片永遠是正常顏色：深色主題用 invert 反相、外層 iframe 也可能再反相，
   有的頁面照片被反了兩次、三次，看起來像底片。這裡逐張算「上面疊了幾層 invert」，單數層才替照片再反一次。
   員工、機台、物品…所有 <img> 與 background-image 照片都適用；照片本身原有的濾鏡（灰階、模糊）不動。 */
(function(g){var D=g.document;if(!D||g.__photoFix)return;g.__photoFix=1;var RE=/invert\(\s*(1|100%)/,tm=0,busy=0;
function frameInv(){var c=0,w=g;try{while(w!==w.parent){var fe=w.frameElement;if(!fe)break;var p=w.parent,n=fe;while(n&&n.nodeType===1){if(RE.test(p.getComputedStyle(n).filter||''))c++;n=n.parentElement}w=p}}catch(e){}return c}
function pass(){busy=1;try{var base=frameInv(),cache=new Map();var anc=function(n){var c=0,chain=[];while(n&&n.nodeType===1){if(cache.has(n)){c+=cache.get(n);break}chain.push(n);n=n.parentElement}
   for(var i=chain.length-1;i>=0;i--){var x=chain[i];var own=RE.test(g.getComputedStyle(x).filter||'')&&!x.__pfx?1:0;c+=own;cache.set(x,c-(i>0?0:0))}return c};
  var els=D.querySelectorAll('img,[style*="background-image"]');for(var i=0;i<els.length&&i<1500;i++){var el=els[i];if(el.tagName!=='IMG'&&!/url\(/.test(el.getAttribute('style')||''))continue;if(el.hasAttribute('data-nofix'))continue;
   var c=base+anc(el.parentElement);var cur=el.style.getPropertyValue('filter');var want=c%2?'invert(1) hue-rotate(180deg)':'';
   if(want){if(cur!==want){el.style.setProperty('filter',want,'important');el.__pfx=1}}else if(el.__pfx||RE.test(g.getComputedStyle(el).filter||'')){el.style.setProperty('filter','none','important');el.__pfx=1}}}catch(e){}busy=0}
function later(ms){clearTimeout(tm);tm=setTimeout(function(){(g.requestIdleCallback||function(f){setTimeout(f,1)})(pass,{timeout:800})},ms)}
function start(){later(300);setTimeout(function(){later(0)},1500);try{new MutationObserver(function(recs){if(busy)return;/* v1.2：動畫一直改 style 不再觸發整頁照片重算；只看照片、主題、反相相關變動 */for(var k=0;k<recs.length;k++){var r=recs[k],t=r.target;if(r.type==='childList'){for(var j=0;j<r.addedNodes.length;j++){var x=r.addedNodes[j];if(x.nodeType===1&&(x.tagName==='IMG'||(x.querySelector&&x.querySelector('img,[style*="background-image"]'))||/background-image/.test(x.getAttribute&&x.getAttribute('style')||''))){later(250);return}}}else if(t.tagName==='IMG'||t===D.documentElement||t===D.body||r.attributeName==='data-theme'||(r.attributeName==='style'&&/invert|background-image/.test(t.getAttribute('style')||''))||(r.attributeName==='class'&&t.children&&t.children.length&&t.querySelector('img'))){later(250);return}}}).observe(D.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','src','data-theme']});
  if(g.parent!==g){try{new MutationObserver(function(){later(150)}).observe(g.parent.document.documentElement,{attributes:true,subtree:true,attributeFilter:['class','style','data-theme','data-dark']})}catch(e){}}g.addEventListener('storage',function(){later(200)})}catch(e){}}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();g.VRTPhotoFix={run:pass};
})(window);

/* 2026-12-15 I64：高棉文小於 12px 時放大到 12px（只在畫面語言是高棉文時；切回中/英就還原）。
   PROD 頁面已由 vrt-theme-v1.js 做，這裡給其他平台（PSJHR、HRA、GA、Security、GASCheck、Audit、Admin OS、PSJERP、PSJGAS）。
   只改字的大小，不動資料。關掉：網址加 ?nofix=1。 */
(function(g){try{
  var d=g.document;if(!d||g.__vrtKmFs||/[?&]nofix=/.test(location.search))return;
  if(d.querySelector('script[src*="vrt-theme-v1.js"]'))return;g.__vrtKmFs=1;
  var KM=/[ក-៿]/,on=false,t=0;
  function isKm(){var l=(d.documentElement.lang||'').toLowerCase();return l==='km'||l.indexOf('km-')===0}
  function fix(){var w=d.createTreeWalker(d.body,NodeFilter.SHOW_TEXT),n,c=0;while((n=w.nextNode())&&c<6000){c++;var e=n.parentElement;if(!e||e.__kmfs||!KM.test(n.nodeValue))continue;e.__kmfs=1;var fs=parseFloat(getComputedStyle(e).fontSize);if(fs&&fs<12){e.setAttribute('data-kmfs',e.style.fontSize||'');e.style.fontSize='12px';on=true}}}
  function undo(){if(!on)return;d.querySelectorAll('[data-kmfs]').forEach(function(e){e.style.fontSize=e.getAttribute('data-kmfs')||'';e.removeAttribute('data-kmfs')});var w=d.createTreeWalker(d.body,NodeFilter.SHOW_ELEMENT),e;while((e=w.nextNode()))if(e.__kmfs)e.__kmfs=0;on=false}
  function run(){clearTimeout(t);t=setTimeout(function(){if(isKm())fix();else undo()},500)}
  function boot(){if(!d.body)return;run();new MutationObserver(function(){if(on||isKm())run()}).observe(d.body,{childList:true,subtree:true,characterData:true});new MutationObserver(run).observe(d.documentElement,{attributes:true,attributeFilter:['lang']})}
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
}catch(e){}})(window);
