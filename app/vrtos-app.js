/* PSJ OS app helper (2026-12-18, Paul: Admin OS + PSJERP + PSJHR + PSJGAS in one installable app).
   - On Admin OS pages: registers the app service worker and keeps the install prompt for 設定 → 📲 安裝 App.
   - On any platform opened from a PSJ OS app tile (marked ?vrtos=1, kept for that tab only): shows a small ⌂ on the right edge back to the app start page.
     Opened any other way (e.g. HR staff opening PSJHR) nothing is shown.
   No data is read, stored online, cached or deleted. */
(function(){
 'use strict';
 if(window.VRTOSApp)return;
 var HOME='/ac-admin/app/';
 var mq=function(m){try{return matchMedia('(display-mode: '+m+')').matches}catch(e){return false}};
 var standalone=function(){return mq('standalone')||mq('fullscreen')||mq('minimal-ui')||mq('window-controls-overlay')||navigator.standalone===true};
 var onAdmin=location.pathname.indexOf('/ac-admin/')===0;
 var deferred=null,listeners=[],installing=false;
 function emit(){listeners.forEach(function(f){try{f(api)}catch(e){}})}
 function zhUI(){var l='';try{l=localStorage.getItem('ac_admin_lang')||''}catch(e){}return l!=='en'}

 /* --- service worker + install prompt (Admin OS only) --- */
 /* 只有通過 Admin OS 門鎖的裝置才掛上安裝檔：別人打開網址也裝不了 PSJ OS（Paul 2026-12-18：Admin OS、PSJERP、PSJGAS 只有他能進）。 */
 var GATE_KEY='vrt_admin_os_open',GATE_H='f065b43108b2d9766e5aff7f77a79f99575d34f6c2cb001b368686098ed75433';
 function gateOpen(){try{return localStorage.getItem(GATE_KEY)===GATE_H}catch(e){return false}}
 function linkManifest(){
  if(!onAdmin||!gateOpen()||document.querySelector('link[rel="manifest"]'))return;
  var m=document.createElement('link');m.rel='manifest';m.href='/ac-admin/app/manifest.webmanifest';document.head.appendChild(m);
  var a=document.createElement('link');a.rel='apple-touch-icon';a.href='/ac-admin/app/icons/apple-touch-icon.png';document.head.appendChild(a);
 }
 linkManifest();if(onAdmin){addEventListener('resize',linkManifest);addEventListener('storage',linkManifest)}
 if(onAdmin){
  addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;emit()});
  addEventListener('appinstalled',function(){deferred=null;toast(zhUI()?'✓ PSJ OS 已安裝，可從桌面／主畫面打開':'✓ PSJ OS installed');emit()});
  if('serviceWorker' in navigator&&!/[?&]nosw=1/.test(location.search)){
   var reg=function(){navigator.serviceWorker.register('/ac-admin/app-sw.js',{scope:'/ac-admin/'}).catch(function(){})};
   if(document.readyState==='complete')reg();else addEventListener('load',reg);
  }
 }

 function toast(msg){
  var d=document.createElement('div');d.textContent=msg;d.setAttribute('role','status');
  d.style.cssText='position:fixed;left:50%;bottom:calc(70px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483000;background:#15334d;color:#fff;font:600 14px/1.4 system-ui,"Microsoft JhengHei",sans-serif;padding:10px 16px;border-radius:12px;box-shadow:0 6px 18px #0005;max-width:90vw;text-align:center';
  document.body.appendChild(d);setTimeout(function(){d.remove()},3800);
 }

 function help(){
  var old=document.getElementById('vrtosHelp');if(old){old.remove();return}
  var ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),android=/Android/.test(ua),edge=/Edg\//.test(ua);
  var rows=ios?[
    ['iPhone / iPad（Safari）','按下方「分享」⬆️ →「加入主畫面」→「新增」','Share ⬆️ → Add to Home Screen → Add']
   ]:android?[
    ['Android（Chrome）','按右上角 ⋮ →「安裝應用程式」或「加入主畫面」→「安裝」','⋮ menu → Install app / Add to Home screen → Install']
   ]:[
    [edge?'電腦 Edge':'電腦 Chrome',edge?'網址列右邊的 ⊕「安裝」圖示；或 … 選單 →「應用程式」→「將此網站安裝為應用程式」':'網址列右邊的「安裝」圖示 🖥⬇；或 ⋮ 選單 →「投放、儲存及分享」→「安裝頁面為應用程式」',edge?'Install icon at the right of the address bar, or … → Apps → Install this site as an app':'Install icon at the right of the address bar, or ⋮ → Cast, save and share → Install page as app']
   ];
  var box=document.createElement('div');box.id='vrtosHelp';box.setAttribute('role','dialog');box.setAttribute('aria-label','安裝 PSJ OS');
  box.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#0b1d3399;display:flex;align-items:center;justify-content:center;padding:16px';
  var card='<div style="background:#f7f9fb;color:#172c3e;max-width:430px;width:100%;border-radius:16px;box-shadow:0 14px 40px #0008;padding:18px;font:14px/1.5 system-ui,&quot;Microsoft JhengHei&quot;,sans-serif">'+
   '<div style="display:flex;gap:12px;align-items:center;margin-bottom:10px"><img src="/ac-admin/app/icons/icon-192.png" alt="" style="width:52px;height:52px;border-radius:13px"><div><b style="font-size:17px;color:#15334d">安裝 PSJ OS App</b><br><small style="color:#617486">Admin OS · PSJERP · PSJHR · PSJGAS</small></div></div>'+
   '<p style="margin:0 0 8px">這個瀏覽器沒有直接跳出安裝視窗，請照下面做一次：</p>'+
   rows.map(function(r){return '<div style="background:#fff;border:1px solid #cfd9e2;border-radius:10px;padding:9px 11px;margin:6px 0"><b style="color:#20735c">'+r[0]+'</b><br>'+r[1]+'<br><small style="color:#617486">'+r[2]+'</small></div>'}).join('')+
   '<p style="margin:8px 0 0;color:#617486;font-size:12.5px">已經裝過的話，直接從桌面／主畫面的太空站圖示打開。</p>'+
   '<div style="text-align:right;margin-top:12px"><button type="button" style="font:700 14px system-ui;padding:9px 18px;border-radius:10px;border:1px solid #15334d;background:#15334d;color:#fff;cursor:pointer">知道了 OK</button></div></div>';
  box.innerHTML=card;
  box.addEventListener('click',function(e){if(e.target===box||e.target.tagName==='BUTTON')box.remove()});
  document.body.appendChild(box);box.querySelector('button').focus();
 }

 var api={
  get ready(){return gateOpen()&&(!!deferred||typeof navigator.install==='function')},
  get installed(){return standalone()},
  onChange:function(f){listeners.push(f)},
  install:async function(){
   if(!gateOpen()){toast(zhUI()?'請先解鎖 Admin OS':'Unlock Admin OS before installing');return}
   if(standalone()){toast(zhUI()?'你現在就在 PSJ OS App 裡':'You are already in the PSJ OS app');return}
   if(installing)return;
   linkManifest();
   var e=deferred;
   if(!e&&typeof navigator.install!=='function'){
    if(!/Android/i.test(navigator.userAgent))return help();
    toast(zhUI()?'Chrome 目前沒有提供 PSJ OS 安裝提示':'Chrome has not offered the PSJ OS install prompt');return;
   }
   installing=true;
   if(e)deferred=null;
   try{
    if(e){
     var shown=await e.prompt();
     await (shown&&shown.outcome?shown:e.userChoice);
    }else{await navigator.install()}
   }catch(err){
    if(!err||err.name!=='AbortError')toast(zhUI()?'瀏覽器沒有完成安裝':'The browser did not complete installation');
   }finally{installing=false;emit()}
  }
 };
 window.VRTOSApp=api;

 /* --- ⌂ back to the app start page (installed app window only) --- */
 /* App 裡點進 PSJERP／PSJHR／PSJGAS 時，Android 會用 App 內的小瀏覽器開（不在 App 範圍內），
    所以改由入口頁帶 ?vrtos=1 標記這個分頁；PSJHR 等平台自己打開時沒有這個標記，就不會出現 ⌂（Paul 2026-12-19）。 */
 try{var u=new URL(location.href);if(u.searchParams.get('vrtos')==='1'){try{sessionStorage.setItem('vrtos_app','1')}catch(e){}
  u.searchParams.delete('vrtos');history.replaceState(history.state,'',u.pathname+(u.search||'')+u.hash)}}catch(e){}
 function homeButton(){
  var flag=null;try{flag=sessionStorage.getItem('vrtos_app')}catch(e){}
  if(flag!=='1'||location.pathname.indexOf(HOME)===0||document.getElementById('vrtosHome'))return;
  var a=document.createElement('a');a.id='vrtosHome';a.href=HOME;a.textContent='⌂';a.title='PSJ OS 首頁';a.setAttribute('aria-label','PSJ OS 首頁 · App home');
  a.style.cssText='position:fixed;right:0;top:56%;z-index:2147482000;width:30px;height:44px;display:flex;align-items:center;justify-content:center;text-decoration:none;font:700 19px/1 system-ui;color:#fff;background:#15334dd9;border:1px solid #ffffff55;border-right:0;border-radius:12px 0 0 12px;box-shadow:-2px 3px 10px #0004;-webkit-tap-highlight-color:transparent';
  document.body.appendChild(a);
 }
 if(document.body)homeButton();else document.addEventListener('DOMContentLoaded',homeButton);
})();
