/* VRT platform apps v20261218.3 — adds the app manifest and one "📲 安裝 App" entry
   inside each platform's own 3D menu. No business data access, no service worker,
   no caching: the platform keeps working exactly as before. Remove the script line to undo. */
(()=>{'use strict';
const w=window,d=document;
if(w.VRTAppInstall)return;
const APPS={
 'ac-hra-portal':{name:'HRA Portal',lang:'ac_hra_lang',menu:'fiber'},
 'ac-gascheck':{name:'GASCheck',lang:'gc_lang',menu:'fiber'},
 'ac-gas-sec':{name:'SEC',lang:'sec_lang',menu:'fiber'},
 'ac-hra-pay':{name:'HRA-PAY',lang:'hrpay_lang',menu:'fiber'},
 'ac-ga-exp':{name:'GA-EXP',lang:'',menu:'fiber'},
 'vrt-prod':{name:'PROD',lang:'',menu:'fiber'},
 'ac-audit':{name:'Audit',lang:'ac_audit_lang',menu:'fiber'}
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
async function install(){
 if(standalone()){toast(T('你現在就在 '+app.name+' App 裡','You are already in the '+app.name+' app'));return}
 if(deferred){const e=deferred;deferred=null;try{await e.prompt();await e.userChoice}catch(_){help()}return}
 help();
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
function place(){
 const x=d.getElementById('vfh-dialog');
 if(x||d.querySelector('[data-fiber-home]')){
  if(x&&!x.querySelector('.vrt-app-inst')){const row=x.querySelector('.vfh-actions');if(row)row.before(section())}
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
w.VRTAppInstall={version:'20261218.3',install,get ready(){return !!deferred}};
})();
