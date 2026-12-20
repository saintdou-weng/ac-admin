/* VRT platform apps v20261220.direct1 — adds the app manifest and one "📲 安裝 App" entry
   inside each platform's own 3D menu. No business data access, no service worker,
   no caching: the platform keeps working exactly as before. Remove the script line to undo. */
(()=>{'use strict';
const w=window,d=document;
if(w.VRTAppInstall)return;
const APPS={
 'ac-hra-portal':{name:'HRA Portal',lang:'ac_hra_lang',menu:'fiber',push:{gas:()=>'https://script.google.com/macros/s/AKfycbya4jZG7YixRmumt9vKA-5Cv92jP8fi_o4toiU-8J2exQCYBhBsLOtN4kX9hoKqzp12/exec',session:()=>'open',login:''}},
 'ac-gascheck':{name:'GASCheck',lang:'gc_lang',menu:'fiber',push:{gas:()=>'https://script.google.com/macros/s/AKfycbzRsf_DuYJu0kXxqefR8qbLWhO7uz2flCY7jkPQQ73ZMwptcHDwrtJnhBQFwxG_EM3v/exec',session:()=>'open',login:''}},
 'ac-gas-sec':{name:'SEC',lang:'sec_lang',menu:'fiber',push:{gas:()=>'https://script.google.com/macros/s/AKfycbyxBN_t2AfxTPQ3AYdt7Jxl3pNiJV17H1T0pub4SR8GBgDH47WnDn9JF556KSxUiIU-/exec',session:()=>'open',login:''}},
 'ac-hra-pay':{name:'HRA-PAY',lang:'hrpay_lang',menu:'fiber',push:{gas:()=>'https://script.google.com/macros/s/AKfycbwmmRduvOe5RdnR_iALwEIi_6lQaTq4SXH88jmoIjiHwTsTrW5qnlPTr8PSmOT7C2rdGg/exec',session:()=>'open',login:''}},
 'ac-ga-exp':{name:'GA-EXP',lang:'',menu:'fiber',push:{
   gas:()=>{try{return (w.GA&&GA.gasUrl&&GA.gasUrl())||''}catch(_){return ''}},
   session:()=>{try{return (w.GA&&GA.cfg&&GA.cfg().session)||''}catch(_){return ''}},
   login:'procurement.html'}},
 'vrt-prod':{name:'PROD',lang:'',menu:'fiber',push:{gas:()=>'https://script.google.com/macros/s/AKfycbxKAEMe1Y2bYH2qQkCQclJQljA8-nxgmE-lbbpqbmByzconjC5IjcJJwS8INVytEtvv/exec',session:()=>'open',login:''}},
 'ac-audit':{name:'Audit',lang:'ac_audit_lang',menu:'fiber',push:{gas:()=>'https://script.google.com/macros/s/AKfycbxOXfNmyfqZI6f9Uc__hxcmuiQt-QowkULw23GggAKM6nZ1mQ8DcOx5rwxa7d0obpIf/exec',session:()=>'open',login:''}}
};
const seg=location.pathname.split('/')[1],app=APPS[seg];
if(!app)return;
const base='/'+seg+'/app/';
function lang(){let v='';try{v=String((app.lang&&localStorage.getItem(app.lang))||d.documentElement.lang||'')}catch(_){}v=v.toLowerCase();return v.startsWith('en')?1:v.startsWith('km')||v.startsWith('kh')?2:0}
const T=(zh,en,km)=>[zh,en,km||en][lang()];
if(!d.querySelector('link[rel="manifest"]')){const l=d.createElement('link');l.rel='manifest';l.href=base+'manifest.webmanifest';d.head.append(l)}
if(!d.querySelector('link[rel="apple-touch-icon"]')){const l=d.createElement('link');l.rel='apple-touch-icon';l.href=base+'icons/apple-touch-icon.png';d.head.append(l)}
let deferred=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});
addEventListener('appinstalled',()=>{deferred=null;toast(T('已安裝 '+app.name+' App','Installed '+app.name+' app'))});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: minimal-ui)').matches||navigator.standalone===true;
function toast(msg){const t=d.createElement('div');t.textContent=msg;t.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483000;background:#2b3a4a;color:#fff;padding:10px 16px;border-radius:10px;font:600 14px/1.4 system-ui,sans-serif;box-shadow:0 6px 20px #0004;max-width:86vw;text-align:center';d.body.append(t);setTimeout(()=>t.remove(),3200)}
function help(){
 let x=d.getElementById('vrt-app-help');if(x)x.remove();
 x=d.createElement('dialog');x.id='vrt-app-help';
 x.style.cssText='max-width:420px;width:90vw;border:0;border-radius:14px;padding:18px 18px 14px;background:#fbfcfe;color:#1c2b3a;font:14px/1.6 system-ui,sans-serif;box-shadow:0 12px 40px #0005';
 const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua),android=/Android/.test(ua);
 const steps=ios?[T('用 Safari 開這一頁','Open this page in Safari'),T('按下方「分享」⬆️','Tap Share ⬆️'),T('選「加入主畫面」','Choose "Add to Home Screen"')]
  :android?[T('按 Chrome 右上角 ⋮','Tap ⋮ at the top right of Chrome'),T('選「安裝應用程式」或「加到主畫面」','Choose "Install app" or "Add to Home screen"'),T('按「安裝」','Tap Install')]
  :[T('看網址列右邊的安裝圖示 ⊕（Chrome / Edge）','Look for the install icon ⊕ at the right of the address bar (Chrome / Edge)'),T('或按 ⋮ →「投放、儲存及分享」→「安裝網頁為應用程式」','Or ⋮ → Cast, save and share → Install page as app'),T('按「安裝」','Click Install')];
 x.innerHTML='<b style="font-size:16px"></b><ol style="margin:10px 0 8px;padding-left:20px"></ol><p style="margin:0 0 10px;color:#5b6b7b;font-size:12.5px"></p><div style="text-align:right"><button type="button" style="border:1px solid #c8d3df;background:#eef3f8;color:#1c2b3a;border-radius:9px;padding:7px 16px;font-weight:700;cursor:pointer"></button></div>';
 x.querySelector('b').textContent='📲 '+T('安裝 '+app.name+' App','Install '+app.name+' app');
 for(const s of steps){const li=d.createElement('li');li.textContent=s;x.querySelector('ol').append(li)}
 x.querySelector('p').textContent=T('裝好後資料、密碼、背景和按鈕設定都沿用，不用重新下載。','Your data, password and look settings carry over — nothing is downloaded again.');
 const b=x.querySelector('button');b.textContent=T('知道了','OK');b.onclick=()=>x.close();
 x.addEventListener('close',()=>x.remove());
 d.body.append(x);try{x.showModal()}catch(_){x.setAttribute('open','')}
}
let installing=false;
async function install(){
 if(standalone()){toast(T('這個 App 已安裝','This app is already installed'));return}
 if(installing)return;
 const e=deferred;
 const native=typeof navigator.install==='function';
 if(!e&&!native){
  if(!/Android/i.test(navigator.userAgent))return help();
  toast(inApp()?T('Telegram 內這個視窗未提供 App 安裝','This Telegram window cannot install apps'):T('Chrome 目前沒有提供安裝提示','Chrome has not offered an install prompt.'));
  return;
 }
 installing=true;
 if(e)deferred=null; // Chrome's captured event is single use.
 try{
  if(e){
   const shown=await e.prompt(); // Call before awaiting anything else, while the tap is active.
   await (shown&&shown.outcome?shown:e.userChoice);
  }else{
   await navigator.install(); // Native Web Install, only where the browser exposes it.
  }
 }catch(err){
  if(err?.name!=='AbortError')toast(T('瀏覽器沒有完成安裝','The browser did not complete installation'));
 }finally{installing=false}
}
function section(){
 const s=d.createElement('section');s.className='vrt-app-inst';s.dataset.vrtSurfaceIgnore='1';
 s.style.cssText='margin:12px 0 6px;padding:10px 12px;border:1px dashed #9fb3c6;border-radius:10px;display:flex;align-items:center;gap:10px;flex-wrap:wrap';
 const i=d.createElement('img');i.src=base+'icons/icon-192.png';i.alt='';i.width=36;i.height=36;i.style.cssText='border-radius:9px;flex:none';
 const t=d.createElement('div');t.style.cssText='flex:1;min-width:140px;font-size:12.5px;line-height:1.45';
 const h=d.createElement('b');h.textContent=T(app.name+' App','App · '+app.name);h.style.cssText='display:block;font-size:13.5px';
 t.append(h,d.createTextNode(T('手機、電腦都能裝，資料不用重下載','Phone or computer; data is not downloaded again')));
 const b=d.createElement('button');b.type='button';b.textContent='📲 '+T('安裝 App','Install app');
 b.style.cssText='flex:none;border:1px solid #9fb3c6;background:#eaf2fb;color:#1c2b3a;border-radius:9px;padding:7px 14px;font-weight:700;cursor:pointer';
 b.onclick=e=>{e.preventDefault();e.stopPropagation();install()};
 s.append(i,t,b);return s
}
/* ---- App notifications (Web Push). Only for apps with a push config. ---- */
const PKEY='vrt_push_'+seg, KINDS=[['pending',T('待我核','Waiting for me')],['done',T('已核／退回','Approved / returned')],['summary',T('摘要','Summaries')]];
const inApp=()=>{const u=navigator.userAgent||'';return !!(w.TelegramWebview||w.TelegramWebviewProxy||/Telegram|FBAN|FBAV|Instagram|Line\/|; wv\)/.test(u))};
const chromeLink=()=>/Android/.test(navigator.userAgent)?'intent://'+location.host+location.pathname+location.search+'#Intent;scheme=https;package=com.android.chrome;end':'';
const pushOk=()=>'serviceWorker' in navigator&&'PushManager' in w&&'Notification' in w;
if(app.push&&w.VRTAppPush===undefined)w.VRTAppPush={state:()=>pState()};
function pState(){try{return JSON.parse(localStorage.getItem(PKEY)||'null')}catch(_){return null}}
function pSave(v){try{v?localStorage.setItem(PKEY,JSON.stringify(v)):localStorage.removeItem(PKEY)}catch(_){}}
const tmo=(p,ms,code)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error(code)),ms))]);
async function pGet(params){const g=app.push.gas();if(!g)throw new Error('NO_GAS');const u=g+'?'+new URLSearchParams(params);return tmo(fetch(u,{cache:'no-store'}).then(r=>r.json()),25000,'CLOUD_TIMEOUT')}
async function pReg(){const reg=await tmo(navigator.serviceWorker.register(base+'push-sw.js',{scope:base}),15000,'SW_TIMEOUT');if(reg.active)return reg;const wk=reg.installing||reg.waiting;if(!wk)return reg;await tmo(new Promise((res,rej)=>{wk.addEventListener('statechange',()=>{if(wk.state==='activated')res();if(wk.state==='redundant')rej(new Error('SW_FAIL'))});if(wk.state==='activated')res()}),15000,'SW_TIMEOUT');return reg}
async function pCfg(st){try{const c=await caches.open('vrt-push-v1');
  await c.put(new Request(base+'cfg'),new Response(JSON.stringify({gas:app.push.gas(),id:st.id,secret:st.secret,name:app.name,home:location.origin+location.pathname,since:Date.now()-60000})))}catch(_){}}
function b64u(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const r=atob(s),o=new Uint8Array(r.length);for(let i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o}
async function pOn(msg,fresh){
 if(inApp()){msg(T('Telegram 內建瀏覽器不能開通知，請用 Chrome 或安裝好的 App 打開這頁再按開啟','Telegram\'s built-in browser cannot show notifications; open this page in Chrome or the installed app'),chromeLink(),T('用 Chrome 打開','Open in Chrome'));return false}
 if(!pushOk()){msg(T('這個瀏覽器不支援通知，請從安裝好的 App 打開','Notifications are not supported here; open the installed app'));return false}
 const ses=app.push.session();
 if(!ses){msg(T('請先到採購中心登入一次，之後不用再登','Log in once in Procurement first'),app.push.login);return false}
 const perm=await Notification.requestPermission();
 if(perm!=='granted'){msg(T('通知權限沒開，要在瀏覽器設定裡允許','Notification permission is off in browser settings'));return false}
 msg(T('設定中…','Setting up…'));
 const reg=await pReg();
 const k=await pGet({action:'push_key'});if(!k.ok)throw new Error(k.error||'KEY');
 let sub=await reg.pushManager.getSubscription();
 if(sub&&fresh){try{await sub.unsubscribe()}catch(_){}sub=null}
 if(sub){const cur=sub.options&&sub.options.applicationServerKey;const want=b64u(k.key);
  if(cur&&new Uint8Array(cur).join()!==want.join()){await sub.unsubscribe();sub=null}}
 if(!sub)sub=await tmo(reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(k.key)}),20000,'SUBSCRIBE_TIMEOUT');
 const r=await pGet({action:'push_sub',session:ses,ep:sub.endpoint,kinds:KINDS.map(x=>x[0]).join(',')});
 if(!r.ok){if(r.error==='NO_LOGIN'){msg(T('登入已過期，請到採購中心再登入一次','Login expired; log in again in Procurement'),app.push.login);return false}throw new Error(r.error)}
 const old=pState();if(fresh&&old&&old.id&&old.id!==r.id)try{await pGet({action:'push_unsub',id:old.id,secret:old.secret})}catch(_){}
 const st={id:r.id,secret:r.secret,kinds:r.kinds,role:r.role,name:r.name};pSave(st);await pCfg(st);return true}
async function pOff(){const st=pState();try{const reg=await navigator.serviceWorker.getRegistration(base);const sub=reg&&await reg.pushManager.getSubscription();if(sub)await sub.unsubscribe()}catch(_){}
 if(st)try{await pGet({action:'push_unsub',id:st.id,secret:st.secret})}catch(_){}pSave(null)}
function pushSection(){
 const s=d.createElement('section');s.className='vrt-app-push';s.dataset.vrtSurfaceIgnore='1';
 s.style.cssText='margin:0 0 8px;padding:10px 12px;border:1px dashed #9fb3c6;border-radius:10px;font-size:12.5px;line-height:1.5';
 const top=d.createElement('div');top.style.cssText='display:flex;align-items:center;gap:10px;flex-wrap:wrap';
 const t=d.createElement('div');t.style.cssText='flex:1;min-width:140px';
 const h=d.createElement('b');h.style.cssText='display:block;font-size:13.5px';h.textContent='🔔 '+T('App 通知','App notifications');
 const sub=d.createElement('span');t.append(h,sub);
 const btn=d.createElement('button');btn.type='button';btn.style.cssText='flex:none;border:1px solid #9fb3c6;background:#eaf2fb;color:#1c2b3a;border-radius:9px;padding:7px 14px;font-weight:700;cursor:pointer';
 top.append(t,btn);const opts=d.createElement('div');opts.style.cssText='display:flex;gap:12px;flex-wrap:wrap;margin-top:6px';
 const note=d.createElement('div');note.style.cssText='margin-top:6px;color:#5b6b7b';
 s.append(top,opts,note);
 const msg=(text,link,label)=>{note.textContent=text||'';if(link){const a=d.createElement('a');a.href=link;a.textContent=' → '+(label||T('前往','Go'));a.style.fontWeight='700';note.append(a)}};
 function render(){const st=pState();opts.innerHTML='';
  sub.textContent=st?T('已開：核可、摘要會跳通知；群組對話照舊在 Telegram','On: approvals and summaries pop up here; group chat stays in Telegram'):T('核可、摘要可以在這台裝置跳通知','Get approvals and summaries as notifications on this device');
  btn.textContent=st?T('關閉','Turn off'):T('開啟','Turn on');
  if(!st)return;
  KINDS.forEach(([k,label])=>{const l=d.createElement('label');l.style.cssText='display:flex;align-items:center;gap:4px;cursor:pointer';
   const c=d.createElement('input');c.type='checkbox';c.checked=(st.kinds||[]).indexOf(k)>=0;
   c.onchange=async()=>{const cur=pState();if(!cur)return;const ks=KINDS.map(x=>x[0]).filter(x=>x===k?c.checked:(cur.kinds||[]).indexOf(x)>=0);
    try{const r=await pGet({action:'push_set',id:cur.id,secret:cur.secret,kinds:ks.join(',')});if(r.ok){cur.kinds=r.kinds;pSave(cur);msg(T('已更新','Saved'))}else msg(T('沒存到，請再試一次','Not saved, try again'))}catch(_){msg(T('連不上雲端','Cloud not reachable'))}};
   l.append(c,d.createTextNode(label));opts.append(l)});
  const tb=d.createElement('button');tb.type='button';tb.textContent=T('送一則測試','Send a test');tb.style.cssText='border:1px solid #c8d3df;background:#fff;border-radius:8px;padding:3px 10px;cursor:pointer';
  tb.onclick=async()=>{tb.disabled=true;msg(T('送出中…','Sending…'));
   const good=r=>r&&r.ok&&r.code>=200&&r.code<300,stale=r=>r&&(r.error==='NO_SUB'||r.code===404||r.code===410||r.code===403);
   try{let cur=pState(),r=await pGet({action:'push_test',id:cur.id,secret:cur.secret});
    if(stale(r)){msg(T('這台裝置的通知訂閱過期了，自動重新訂閱中…','This device\'s subscription expired; renewing…'));
     if(await pOn(msg,true)){cur=pState();r=await pGet({action:'push_test',id:cur.id,secret:cur.secret})}}
    msg(good(r)?T('已送出，幾秒內會跳通知','Sent; it should pop up in a few seconds'):T('沒送成功（'+(r&&(r.code||r.error))+'），請按「關閉」再「開啟」一次','Failed ('+(r&&(r.code||r.error))+'); turn off and on again'))}
   catch(err){msg(T('沒送成功（'+String(err&&err.message||err)+'）','Failed'))}
   tb.disabled=false;render()};
  opts.append(tb)}
 btn.onclick=async e=>{e.preventDefault();e.stopPropagation();btn.disabled=true;
  try{if(pState()){await pOff();msg(T('已關閉','Turned off'))}else if(await pOn(msg))msg(T('已開啟','Turned on'))}catch(err){const c=String(err&&err.message||err);msg(T('沒開成功（','Could not turn on (')+c+T('），請再按一次；還是不行就把畫面截圖給我','). Please try again.'))}
  btn.disabled=false;render()};
 render();if(pState()&&pushOk())navigator.serviceWorker.getRegistration(base).then(r=>r&&r.update()).catch(()=>{});if(inApp()&&!pState())msg(T('在 Telegram 裡打開的頁面不能開通知，請用 Chrome 或安裝好的 App','Pages opened inside Telegram cannot turn on notifications; use Chrome or the installed app'),chromeLink(),T('用 Chrome 打開','Open in Chrome'));return s}
function place(){
 const x=d.getElementById('vfh-dialog');
 if(x||d.querySelector('[data-fiber-home]')){
  if(x&&!x.querySelector('.vrt-app-inst')){const row=x.querySelector('.vfh-actions');if(row){row.before(section());if(app.push)row.before(pushSection())}}
 }else{
  const p=d.getElementById('vpPanel');
  if(!p||p.hidden)return;
  const look=p.querySelector('.psj-look'),is3d=!!look&&/3D/.test(look.querySelector('h4')?.textContent||''),have=p.querySelector('.vrt-app-inst');
  if(!is3d){have?.remove();return}
  if(!have){const f=p.querySelector('.psj-foot');f?f.before(section()):p.append(section())}
 }
}
let queued=false;
const mo=new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;place()})});
function start(){mo.observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','open']});place()}
d.body?start():d.addEventListener('DOMContentLoaded',start);
w.VRTAppInstall={version:'20261220.direct1',install,get ready(){return !!deferred}};
})();
