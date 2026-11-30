/* ls-guard.js v1（2026-11-30，Paul：瀏覽器空間才剛開始就說不夠，以後照片資料一直來怎麼辦）
   原因：localStorage 整個網域（saintdou-weng.github.io 所有平台共用）只有約 5MB；IndexedDB 依硬碟空間，這台筆電約 11GB。
   生產平台的大量資料本來就放 IndexedDB，所以從沒滿過；滿的是其他平台放在 localStorage 的東西。
   這支做三件事，都不刪資料：
   ① 「備份」類的鍵（名字有 backup／_before_／conflict_backup）搬進 IndexedDB 保險箱 vrt_ls_vault，搬好才從 localStorage 拿掉。
   ② 任何頁面存 localStorage 時如果空間滿了，先把備份類搬走再存一次（以前會直接失敗）。
   ③ 頁面要讀已經搬走的備份時，照樣讀得到（開頁先把保險箱讀進記憶體）。
   載入：ac-admin/shared/swipe-tabs.js（Admin OS、GASCheck、GA-EXP、SEC、HRA、PSJGA…）與 vrt-prod/vrt-theme-v1.js。 */
(function(G){'use strict';
if(G.VRTLsVault)return;
var LS;try{LS=G.localStorage}catch(_){return}if(!LS||!G.indexedDB)return;
var SP=Storage.prototype,_set=SP.setItem,_get=SP.getItem,_rm=SP.removeItem;
var BACKUP=/(backup|_before_|conflict_backup)/i,DBN='vrt_ls_vault',MEM={},dbp=null;
function db(){return dbp||(dbp=new Promise(function(res,rej){var q=indexedDB.open(DBN,1);q.onupgradeneeded=function(){q.result.createObjectStore('kv')};q.onsuccess=function(){res(q.result)};q.onerror=function(){rej(q.error)}}))}
function put(k,v){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction('kv','readwrite');t.objectStore('kv').put({v:v,at:new Date().toISOString()},k);t.oncomplete=function(){res(true)};t.onerror=function(){rej(t.error)}})})}
function all(){return db().then(function(d){return new Promise(function(res){var o={},c=d.transaction('kv').objectStore('kv').openCursor();c.onsuccess=function(){var r=c.result;if(r){o[r.key]=r.value&&r.value.v;r.continue()}else res(o)};c.onerror=function(){res(o)}})})}
/* 搬一個鍵：先寫進保險箱，確定寫好才從 localStorage 拿掉 */
function move(k){var v=_get.call(LS,k);if(v==null)return Promise.resolve(0);return put(k,v).then(function(){MEM[k]=v;_rm.call(LS,k);return v.length})}
function backupKeys(){var a=[];for(var i=0;i<LS.length;i++){var k=LS.key(i);if(k&&BACKUP.test(k))a.push(k)}return a}
function sweep(){return backupKeys().reduce(function(p,k){return p.then(function(n){return move(k).then(function(m){return n+m}).catch(function(){return n})})},Promise.resolve(0))}
/* ② 存的時候空間滿了：同步先試，失敗就丟出原本的錯（呼叫的頁面照舊處理），同時背景把備份搬走並重存一次 */
SP.setItem=function(k,v){if(this!==LS)return _set.call(this,k,v);try{return _set.call(this,k,v)}catch(e){if(!/quota/i.test(String(e&&(e.name+e.message)))){throw e}
  var self=this,val=String(v);sweep().then(function(n){try{_set.call(self,k,val);console.info('[ls-guard] 空間滿 → 搬走備份 '+Math.round(n/1024)+'KB，已重存 '+k)}catch(e2){if(!BACKUP.test(k))return;move(k)}});
  if(BACKUP.test(k)){put(k,val).then(function(){MEM[k]=val});return}throw e}};
/* ③ 讀已經搬進保險箱的備份 */
SP.getItem=function(k){var v=_get.call(this,k);if(v==null&&this===LS&&Object.prototype.hasOwnProperty.call(MEM,k))return MEM[k];return v};
var ready=all().then(function(o){for(var k in o)MEM[k]=o[k];return sweep()}).then(function(n){if(n)console.info('[ls-guard] 備份搬進 IndexedDB：'+Math.round(n/1024)+'KB');return n}).catch(function(e){console.warn('[ls-guard]',e);return 0});
G.VRTLsVault={ready:ready,get:function(k){return MEM[k]},keys:function(){return Object.keys(MEM)},sweep:sweep,
  usage:function(){var t=0;for(var i=0;i<LS.length;i++){var k=LS.key(i);t+=(k.length+(_get.call(LS,k)||'').length)}return {localStorageKB:Math.round(t*2/1024)}}};
})(window);
