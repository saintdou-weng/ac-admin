/* 動效 motion-fx.js v1（2026-11-30，Paul：卡片加上這三個效果）
   ① 傾斜卡片：滑鼠在卡片上移動時，卡片依滑鼠位置做 3D 傾斜，最大 8 度、透視 1000px、放大 1.02 倍；滑鼠離開 300ms 平滑復位。
      只在有滑鼠的電腦上作用（手機用手指時不傾斜，避免誤觸；按下變色仍由 card-fx.js 負責）。系統設定「減少動態」時不作用。
   ② 吸頂導航：頁面往下捲超過 80px，上方標題列固定在頂部、上下各縮 8px（約 80→64px），背景變半透明加 12px 毛玻璃和細陰影，過渡 200ms。
      深色標題列用半透明深色，淺色用半透明白色，文字對比不變。
   ③ 平滑滾動：點頁內目錄連結（href="#章節"）時，600ms 平滑捲到該章節，預留上方標題列的高度（至少 64px）；
      捲動時自動把目前所在章節的目錄連結標亮。網址路由用的 #（例如 #tools、#/xxx，頁面上沒有對應章節的）不攔。
   不改資料、不改功能；只加 class 與 inline transform，離開就還原。
   載入：ac-admin/shared/swipe-tabs.js（Admin OS、GASCheck、GA-EXP、SEC、HRA、PSJGA…）與 vrt-prod/vrt-theme-v1.js（生產平台）順帶載入。 */
(function(G){
'use strict';
if(G.VRTMotionFx)return;G.VRTMotionFx={v:1};
var D=document,W=G;
var reduce=W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=W.matchMedia&&W.matchMedia('(hover:hover) and (pointer:fine)').matches;

var css=D.createElement('style');css.id='motion-fx-css';
css.textContent=[
'.mfx-stuck{position:sticky!important;top:0!important;z-index:40!important;-webkit-backdrop-filter:blur(12px) saturate(1.2);backdrop-filter:blur(12px) saturate(1.2);box-shadow:0 1px 0 rgba(15,23,42,.06),0 4px 14px rgba(15,23,42,.08)!important}',
'.mfx-stuck.mfx-light{background:rgba(255,255,255,.72)!important}',
'.mfx-stuck.mfx-dark{background:rgba(15,23,42,.72)!important}',
'.mfx-hdr{transition:padding .2s ease,background-color .2s ease,box-shadow .2s ease,min-height .2s ease}',
'a.mfx-on{font-weight:800!important;color:var(--acc,var(--accent,#0e7490))!important;box-shadow:inset 0 -2px 0 currentColor}',
'@media (prefers-reduced-motion:reduce){.mfx-hdr{transition:none}}'
].join('\n');
(D.head||D.documentElement).appendChild(css);

/* ── ① 傾斜卡片 ── */
var CARD='.card,.kpi,.stat-card,.it,.tile,.mod-card,.module-card,.home-card,.deck-card,.gr-r,.gu-r,.kc,.mc,[class*="-card"],[class*="card-"],[data-card]';
var EXC='table,thead,tbody,tr,td,th,select,input,textarea,nav,header,.topbar,.tabs,.ov,.gr-ov,dialog,.modal,[data-no-tilt]';
function tiltTarget(el){if(!el||!el.closest)return null;var c=el.closest(CARD);if(!c||c.closest(EXC)&&!c.matches('.gr-r,.gu-r'))return null;
  var r=c.getBoundingClientRect();if(r.width<90||r.height<44||r.width>720||r.height>560)return null;/* 太大的面板傾斜很怪，不套 */
  return c}
var cur=null,raf=0,lastE=null;
function reset(c){if(!c)return;c.style.transition='transform .3s ease';c.style.transform=c.__mfxT||'';setTimeout(function(){if(c!==cur){c.style.transition=c.__mfxTr||'';c.style.willChange=''}},320)}
function apply(){raf=0;if(!cur||!lastE)return;var r=cur.getBoundingClientRect();var px=(lastE.clientX-r.left)/r.width-.5,py=(lastE.clientY-r.top)/r.height-.5;
  px=Math.max(-.5,Math.min(.5,px));py=Math.max(-.5,Math.min(.5,py));
  var ry=px*16,rx=-py*16;/* ±0.5 × 16 = 最大 8 度 */
  cur.style.transform='perspective(1000px) rotateX('+rx.toFixed(2)+'deg) rotateY('+ry.toFixed(2)+'deg) scale(1.02)'}
if(fine&&!reduce){
  D.addEventListener('mousemove',function(e){var c=tiltTarget(e.target);if(c!==cur){if(cur)reset(cur);cur=c;if(c){if(c.__mfxT==null){c.__mfxT=c.style.transform||'';c.__mfxTr=c.style.transition||''}
      /* 卡片本來就有動畫 transform（例如輪播、拖曳）就不套 */
      var t=getComputedStyle(c).transform;if(t&&t!=='none'&&!c.__mfxOn&&!/perspective/.test(c.style.transform)){var m=t.match(/matrix\(([^)]+)\)/);if(!m||m[1].split(',').map(Number).some(function(v,i){return Math.abs(v-[1,0,0,1,0,0][i])>.001})){cur=null;return}}
      c.__mfxOn=1;c.style.transition='transform .08s ease-out';c.style.willChange='transform';c.style.transformStyle='preserve-3d'}}
    lastE=e;if(cur&&!raf)raf=requestAnimationFrame(apply)},{passive:true});
  D.addEventListener('mouseleave',function(){if(cur){reset(cur);cur=null}},true);
  W.addEventListener('blur',function(){if(cur){reset(cur);cur=null}});
  D.addEventListener('scroll',function(){if(cur){reset(cur);cur=null}},{passive:true,capture:true});
}

/* ── ② 吸頂導航 ── */
function lum(c){var m=String(c).match(/rgba?\(([^)]+)\)/);if(!m)return 1;var a=m[1].split(',').map(parseFloat);if(a.length>3&&a[3]<.15)return -1;return (0.299*a[0]+0.587*a[1]+0.114*a[2])/255}
function findHdr(){var cands=D.querySelectorAll('body>header,body>.topbar,body>.top,body>.hd,body>.app-header,body>.page-header,body>nav.top,main>header,body>div>header:first-child,.topbar,header');
  for(var i=0;i<cands.length;i++){var h=cands[i],r=h.getBoundingClientRect();if(r.top>40||r.height<28||r.height>240||r.width<W.innerWidth*.6)continue;if(h.closest('.ov,.gr-ov,dialog,.modal'))continue;return h}return null}
var H=null,orig=null,stuck=false,tick=false;
function setupHdr(){H=findHdr();if(!H||H.__mfx)return;H.__mfx=1;var cs=getComputedStyle(H);
  orig={pt:parseFloat(cs.paddingTop)||0,pb:parseFloat(cs.paddingBottom)||0,pos:cs.position};
  /* 本來不固定、又很高（超過 120px）的標題列不硬釘在上面，免得又佔空間 */
  if(!/sticky|fixed/.test(cs.position)&&H.getBoundingClientRect().height>120){H=null;return}
  var bg=cs.backgroundColor,L=lum(bg);if(L<0){var p=H.parentElement;while(p&&L<0){L=lum(getComputedStyle(p).backgroundColor);p=p.parentElement}if(L<0)L=lum(getComputedStyle(D.body).backgroundColor)}
  H.classList.add('mfx-hdr',L>=0&&L<.45?'mfx-dark':'mfx-light');onScroll()}
function onScroll(){tick=false;if(!H)return;var y=W.scrollY||D.documentElement.scrollTop||0,on=y>80;if(on===stuck)return;stuck=on;
  if(on){H.classList.add('mfx-stuck');if(H.getBoundingClientRect().height>=64){H.style.paddingTop=Math.max(2,orig.pt-8)+'px';H.style.paddingBottom=Math.max(2,orig.pb-8)+'px'}}
  else{H.classList.remove('mfx-stuck');H.style.paddingTop='';H.style.paddingBottom=''}}
W.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});

/* ── ③ 平滑滾動 + 目前章節標亮 ── */
function hdrOff(){var h=H&&H.getBoundingClientRect();var v=h&&(getComputedStyle(H).position==='sticky'||getComputedStyle(H).position==='fixed'||stuck)?h.height:0;return Math.max(64,Math.round(v))}
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function smoothTo(y){if(reduce){W.scrollTo(0,y);return}var s=W.scrollY,d=y-s,t0=null,dur=600;if(Math.abs(d)<2)return;
  function step(ts){if(t0==null)t0=ts;var k=Math.min(1,(ts-t0)/dur);W.scrollTo(0,s+d*ease(k));if(k<1)requestAnimationFrame(step)}requestAnimationFrame(step)}
function targetOf(a){var h=a.getAttribute('href')||'';if(h.length<2||h.charAt(0)!=='#'||h.charAt(1)==='/'||h.charAt(1)==='!')return null;var id=decodeURIComponent(h.slice(1));var el=D.getElementById(id)||D.querySelector('[name="'+id.replace(/"/g,'')+'"]');if(!el)return null;if(!el.offsetParent&&getComputedStyle(el).position!=='fixed')return null;return el}
D.addEventListener('click',function(e){if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey)return;var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;var el=targetOf(a);if(!el)return;
  e.preventDefault();var y=el.getBoundingClientRect().top+W.scrollY-hdrOff()-4;smoothTo(Math.max(0,y));try{history.replaceState(null,'',a.getAttribute('href'))}catch(_){}mark(a.getAttribute('href'))},false);
var links=[],io=null,vis={};
function mark(href){links.forEach(function(a){a.classList.toggle('mfx-on',a.getAttribute('href')===href)})}
function setupSpy(){if(!('IntersectionObserver' in W))return;var all=[].slice.call(D.querySelectorAll('a[href^="#"]')).filter(function(a){return targetOf(a)});
  /* 至少 2 個連結指向頁內章節才算目錄 */
  if(all.length<2)return;links=all;if(io)io.disconnect();vis={};
  io=new IntersectionObserver(function(es){es.forEach(function(x){vis[x.target.id]=x.isIntersecting?x.boundingClientRect.top:null});
    var best=null,bt=1e9;Object.keys(vis).forEach(function(id){var t=vis[id];if(t!=null&&Math.abs(t-hdrOff())<bt){bt=Math.abs(t-hdrOff());best=id}});if(best)mark('#'+best)},{rootMargin:'-64px 0px -55% 0px',threshold:0});
  links.forEach(function(a){var el=targetOf(a);if(el&&el.id)io.observe(el)})}

function boot(){setupHdr();setupSpy();
  /* 頁面是動態畫出來的：內容變了再找一次（節流） */
  var t=0;try{new MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){if(!H||!D.contains(H)){H=null;stuck=false;setupHdr()}setupSpy()},400)}).observe(D.body,{childList:true,subtree:true})}catch(_){}}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot);else boot();
G.VRTMotionFx.smoothTo=smoothTo;
})(window);
