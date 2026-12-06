/* VRT liquid sidebar and page interaction, 20261206.1. Presentation only. */
(()=>{'use strict';
const d=document,H=d.documentElement,site=location.pathname.split('/')[1]?.toLowerCase();
if(window.VRTLiq20261206)return;window.VRTLiq20261206=1;
const cfg=({psjhr:['#rail','#nav','#nav a[href]','#nav a.on,#nav a[aria-current=page]'],psjerp:['#rail','#nav','#nav a[href]','#nav a.on,#nav a[aria-current=page]'],psjgas:['#ga-sidebar','#ga-sidebar','#ga-sidebar .nav-btn','#ga-sidebar .nav-btn.active'], 'ac-admin':['#side','#menu','#menu .it','#menu .it.on']})[site];
const css=d.createElement('style');css.id='vrt-liquid-interaction-v1';
css.textContent=`
@media(hover:hover) and (pointer:fine){:is(button:not(:disabled),a.btn,[role=button]:not([aria-disabled=true])):not(#osGraphHome *):not(.vfh *):not([role=switch]):hover{translate:0 -2px;scale:1.035;filter:drop-shadow(0 3px 3px #14283c28)}}
@media(prefers-reduced-motion:reduce){:is(button,a.btn,[role=button]){translate:none!important;scale:none!important}}
.vrt-liquid-shell{background:linear-gradient(155deg,rgba(255,255,255,.65),rgba(167,186,207,.25) 45%,rgba(255,255,255,.38))!important;backdrop-filter:blur(20px) saturate(1.25);border:1px solid #fff9!important;border-radius:0 22px 22px 0!important;color:#172c40!important}
.vrt-liquid-shell .brand,.vrt-liquid-shell .sfind{background:transparent!important}
.vrt-liquid-nav{isolation:isolate}.vrt-liquid-nav.vrt-liquid-relative{position:relative}
.vrt-liquid-nav .vrt-liquid-pill{position:absolute;z-index:0;pointer-events:none;box-sizing:border-box;border:1px solid #ffffffd9;border-radius:999px;background:linear-gradient(155deg,#ffffff99,#a1bed64a 52%,#ffffff44);box-shadow:inset 0 1px 2px #fff,inset 0 -3px 7px #173a5626,0 4px 12px #183b582e;transform-origin:center;backdrop-filter:blur(5px)}
.vrt-liquid-nav .vrt-liquid-item{position:relative;z-index:1;background:transparent!important;box-shadow:none!important;border-radius:999px!important;color:#19364b!important;transition:translate .16s ease,scale .16s ease!important}
.vrt-liquid-nav .vrt-liquid-item:is(.on,.active,[aria-current=page]){background:transparent!important;color:#102e48!important;font-weight:750}
@media(hover:hover){.vrt-liquid-nav .vrt-liquid-item:hover{translate:0 -2px;scale:1.035;filter:drop-shadow(0 2px 4px #123a5830)}}
.vrt-liquid-nav .vrt-liquid-item:focus-visible{outline:2px solid #197eaa;outline-offset:-2px}
@media(prefers-color-scheme:dark){html[data-theme=dark] .vrt-liquid-shell{background:linear-gradient(155deg,#263b52d9,#101a2adb)!important;color:#e8f4ff!important}html[data-theme=dark] .vrt-liquid-nav .vrt-liquid-item{color:#e8f4ff!important}}
@media print{.vrt-liquid-pill{display:none!important}}
`;d.head.append(css);
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let root=null, shell=null,pill=null,rect=null,anim=null,queued=false,clicked=null;
function move(){queued=false;if(!cfg)return;let sh=d.querySelector(cfg[0]),r=d.querySelector(cfg[1]);if(!sh||!r)return;if(root!==r){root=r;rect=null;clicked=null}shell=sh;sh.classList.add('vrt-liquid-shell');r.classList.add('vrt-liquid-nav');if(getComputedStyle(r).position==='static')r.classList.add('vrt-liquid-relative');for(const b of d.querySelectorAll(cfg[2]))b.classList.add('vrt-liquid-item');
if(!pill||!r.contains(pill)){pill=d.createElement('span');pill.className='vrt-liquid-pill';pill.setAttribute('aria-hidden','true');r.prepend(pill)}
let target=clicked?.isConnected?clicked:d.querySelector(cfg[3]);if(!target||!target.getClientRects().length){pill.hidden=true;return}let a=target.getBoundingClientRect(),b=r.getBoundingClientRect(),next={x:a.left-b.left+r.scrollLeft-r.clientLeft,y:a.top-b.top+r.scrollTop-r.clientTop,w:a.width,h:a.height};if(next.w<1||next.h<1){pill.hidden=true;return}
pill.hidden=false;if(rect&&['x','y','w','h'].every(k=>Math.abs(rect[k]-next[k])<.5))return;
let old=rect;rect=next;anim?.cancel();Object.assign(pill.style,{left:next.x+'px',top:next.y+'px',width:next.w+'px',height:next.h+'px'});if(old&&!reduced()&&pill.animate){const dx=old.x-next.x,dy=old.y-next.y,stretch=Math.min(1.7,1+Math.abs(dy)/Math.max(100,next.h*5));anim=pill.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+old.w/next.w+','+old.h/next.h+')'},{offset:.52,transform:'translate('+dx*.28+'px,'+dy*.28+'px) scale(.98,'+stretch+')'},{offset:.82,transform:'translate(0,0) scale(1.035,.94)'},{transform:'translate(0,0) scale(1,1)'}],{duration:430,easing:'cubic-bezier(.22,.8,.22,1)'});}}
function ask(){if(queued)return;queued=true;requestAnimationFrame(move)}
let down=null;d.addEventListener('pointerdown',e=>{if(e.button>0)return;let el=e.target.closest?.('button,a.btn,[role=button],'+(cfg?cfg[2]:'a.btn'));if(!el||el.matches(':disabled,[aria-disabled=true],[role=switch]')||el.closest('#osGraphHome,.vfh,input,textarea,select'))return;down={el,x:e.clientX,y:e.clientY,id:e.pointerId}},{capture:true,passive:true});
d.addEventListener('pointerup',e=>{let a=down;down=null;if(!a||a.id!==e.pointerId||Math.hypot(e.clientX-a.x,e.clientY-a.y)>9||reduced()||!a.el.isConnected)return;a.el.animate?.([{scale:1},{scale:1.085,translate:'0 -2px'},{scale:.99},{scale:1}],{duration:310,easing:'ease-out'})},{capture:true,passive:true});d.addEventListener('pointercancel',()=>down=null,{passive:true});
if(cfg){d.addEventListener('click',e=>{const a=e.target.closest?.(cfg[2]);if(!a)return;clicked=a;ask();setTimeout(()=>{clicked=null;ask()},500)},true);d.addEventListener('scroll',ask,true);addEventListener('resize',ask);addEventListener('hashchange',()=>{clicked=null;ask()});new MutationObserver(rs=>{if(rs.some(r=>r.target!==pill&&(!r.target.classList?.contains('vrt-liquid-item')||r.attributeName==='class')&&!(r.type==='childList'&&[...r.addedNodes].every(x=>x===pill)&&!r.removedNodes.length)))ask()}).observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','aria-current','aria-selected']});ask()}
})();