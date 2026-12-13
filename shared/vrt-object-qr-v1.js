/* VRT object QR: local generation, only stable object identity, no business data in QR. */
(function(g,d){'use strict';if(g.VRTObjectQR)return;
const types=new Set(['asset','purchase-item','machine','equipment','style','fabric','accessory','parts','employee','cctv','fire','medicine','facility','gate-pass','category']);
const valid=v=>typeof v==='string'&&v.length>0&&v.length<=180&&!/[\x00-\x1f\x7f]/.test(v);
function token(kind,id){id=String(id??'');if(!types.has(kind)||!valid(id))throw Error('Invalid QR identity');return encodeURIComponent(kind)+'|'+encodeURIComponent(id)}
function parse(s){try{const a=String(s).split('|');if(a.length!==2)return null;const kind=decodeURIComponent(a[0]),id=decodeURIComponent(a[1]);return types.has(kind)&&valid(id)?{kind,id}:null}catch(_){return null}}
function exact(rows,id,key=x=>x.key){const matches=rows.filter(r=>String(key(r)??'')===String(id));return matches.length===1?matches[0]:null}
function url(kind,id,base=location.origin+location.pathname){const u=new URL(base);if(u.origin!==location.origin)throw Error('Invalid QR origin');u.search='';u.hash='qr='+token(kind,id);return u.href}
let pending;
function load(){if(typeof g.qrcode==='function')return Promise.resolve();if(!pending)pending=new Promise((res,rej)=>{const s=d.createElement('script');s.src='https://saintdou-weng.github.io/ac-ga-exp/shared/qrcode.min.js';s.onload=()=>typeof g.qrcode==='function'?res():rej(Error('QR library unavailable'));s.onerror=()=>rej(Error('QR library unavailable'));d.head.appendChild(s)}).catch(e=>{pending=null;throw e});return pending}
/* QR print selection is in-memory and independent of business records. */
const printSelection=new Map();let pageList=null;
/* A page may register the QR items it currently lists, so the QR window can select all of them at once. */
function setPageList(fn){pageList=typeof fn==='function'?fn:null;}
function pageItems(){try{return (pageList&&pageList()||[]).filter(x=>x&&x.link&&x.id!=null);}catch(e){return []}}
function checkedLink(link){const u=new URL(link);if(u.origin!==location.origin||u.protocol!=='https:'||!u.hash.startsWith('#qr=')||!parse(u.hash.slice(4)))throw Error('Invalid QR label link');return u.href;}
function selectLabel(link,id,name=''){const href=checkedLink(link);printSelection.set(href,{link:href,id:String(id),name:String(name||'')});return printSelection.size;}
function unselectLabel(link){printSelection.delete(checkedLink(link));return printSelection.size;}
function selectedLabels(){return Array.from(printSelection.values(),x=>({...x}));}
function labelImage(link){const q=g.qrcode(0,'M');q.addData(unescape(encodeURIComponent(checkedLink(link))));q.make();return q.createDataURL(6,24);}
async function printLabels(labels=selectedLabels()){
 const rows=Array.from(labels||[]).map(x=>({link:checkedLink(x.link),id:String(x.id),name:String(x.name||'')}));
 if(!rows.length)throw Error('請先選擇 QR / Select QR labels first');
 const w=g.open('','_blank');if(!w)throw Error('請允許開啟列印視窗 / Allow print window');
 try{
 const doc=w.document;doc.title='VRT QR labels';const style=doc.createElement('style');
 style.textContent='@page{size:A4;margin:10mm}*{box-sizing:border-box}body{font:14px system-ui,sans-serif;color:#111;background:#fff;margin:10px}.toolbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}.grid{display:grid;grid-template-columns:repeat(var(--cols,4),minmax(0,1fr));gap:2mm;max-width:190mm}.label{break-inside:avoid;border:1px dashed #aaa;padding:2mm;text-align:center;overflow-wrap:anywhere}.label img{display:block;width:var(--qrsize,28mm);max-width:100%;height:auto;margin:0 auto 1mm;image-rendering:pixelated}.label strong,.label small{display:block}.label small{font-size:10px}.label button{margin-top:3px}@media print{body{margin:0}.toolbar,.label button{display:none!important}.grid{max-width:none}.label{border-color:#ddd}}';
 doc.head.appendChild(style);
 const toolbar=doc.createElement('div');toolbar.className='toolbar';
 const grid=doc.createElement('div');grid.className='grid';
 const heading=doc.createElement('strong');heading.textContent='VRT QR 標籤 / Labels · '+rows.length;
 const makeSelect=(label,values,def)=>{const wrap=doc.createElement('label');wrap.textContent=label+' ';const s=doc.createElement('select');for(const v of values){const o=doc.createElement('option');o.value=v;o.textContent=v;s.append(o)}s.value=def;wrap.append(s);return wrap};
 const cols=makeSelect('每列 / Columns',[2,3,4,5,6],4),size=makeSelect('尺寸 / Size (mm)',[22,28,35,45],28);
 const layout=()=>{const n=Number(cols.querySelector('select').value),s=Number(size.querySelector('select').value),max=Math.floor((190-(n-1)*2)/n-5);grid.style.setProperty('--cols',n);grid.style.setProperty('--qrsize',Math.min(s,max)+'mm')};
 cols.querySelector('select').onchange=layout;size.querySelector('select').onchange=layout;layout();
 const print=doc.createElement('button');print.type='button';print.textContent='列印 / Print';print.disabled=true;print.onclick=()=>w.print();
 toolbar.append(heading,cols,size,print);doc.body.append(toolbar,grid);
 await load();if(w.closed)return;
 for(const x of rows){const cell=doc.createElement('div');cell.className='label';const img=doc.createElement('img');img.alt='QR '+x.id;img.src=labelImage(x.link);const id=doc.createElement('strong');id.textContent=x.id;cell.append(img,id);if(x.name){const name=doc.createElement('small');name.textContent=x.name;cell.append(name)}const remove=doc.createElement('button');remove.type='button';remove.textContent='移除 / Remove';remove.onclick=()=>{cell.remove();heading.textContent='VRT QR 標籤 / Labels · '+grid.children.length;print.disabled=!grid.children.length};cell.append(remove);grid.append(cell)}
 await Promise.all([...grid.querySelectorAll('img')].map(im=>im.decode?im.decode():Promise.resolve()));print.disabled=!grid.children.length;
 }catch(e){try{const p=w.document.createElement('p');p.textContent=e.message;w.document.body.append(p)}catch(_){}throw e}
}
async function show(link,id,name=''){const u=new URL(link);if(u.origin!==location.origin||!/^https:$/.test(u.protocol))throw Error('Invalid QR link');await load();const q=g.qrcode(0,'M');q.addData(unescape(encodeURIComponent(u.href)));q.make();const src=q.createDataURL(6,24);
const ov=d.createElement('dialog');ov.style.cssText='width:min(360px,90vw);max-width:90vw;border:1px solid #94a3b8;border-radius:14px;padding:16px;text-align:center;background:#fff;color:#17233b';const title=d.createElement('strong');title.textContent=String(id);const img=d.createElement('img');img.src=src;img.alt='QR '+id;img.style.cssText='display:block;width:min(240px,75vw);height:auto;margin:12px auto;image-rendering:pixelated';const a=d.createElement('a');a.href=src;a.download='VRT-QR-'+String(id).replace(/[^a-z0-9_-]/gi,'_')+'.gif';a.textContent='下載 / Download QR';a.style.cssText='display:block;margin:8px';const b=d.createElement('button');b.type='button';b.textContent='關閉 / Close';b.onclick=()=>ov.close();const choose=d.createElement('button');choose.type='button';const batch=d.createElement('button');batch.type='button';const paint=()=>{const on=printSelection.has(checkedLink(link));choose.textContent=on?'取消列印選取 / Unselect':'加入列印 / Select for print';batch.textContent='列印已選 / Print selected ('+printSelection.size+')';batch.disabled=!printSelection.size;};choose.onclick=()=>{const href=checkedLink(link);if(printSelection.has(href))unselectLabel(href);else selectLabel(href,id,name);paint();};batch.onclick=()=>printLabels().catch(e=>g.alert(e.message));paint();const all=d.createElement('button');all.type='button';const clear=d.createElement('button');clear.type='button';clear.textContent='清除選取 / Clear';
const paintAll=()=>{const items=pageItems();all.hidden=!items.length;const on=items.length&&items.every(x=>{try{return printSelection.has(checkedLink(x.link))}catch(e){return true}});const many=items.length>300&&!on;all.disabled=many;all.textContent=many?'本頁全選 ('+items.length+') 太多，請先搜尋縮小 / Too many, filter first (max 300)':(on?'取消本頁全選 / Unselect page':'本頁全選 / Select all on page')+' ('+items.length+')';clear.hidden=!printSelection.size;};
all.onclick=()=>{const items=pageItems(),on=items.every(x=>{try{return printSelection.has(checkedLink(x.link))}catch(e){return true}});for(const x of items){try{on?unselectLabel(x.link):selectLabel(x.link,x.id,x.name)}catch(e){}}paint();paintAll();};
clear.onclick=()=>{printSelection.clear();paint();paintAll();};
choose.addEventListener('click',paintAll);paintAll();
for(const x of [choose,all,batch,clear,b])x.style.cssText='display:block;width:100%;margin:6px 0;padding:8px;border-radius:9px;border:1px solid #94a3b8;background:#f8fafc;color:#17233b;font:inherit';
ov.append(title,img,a,choose,all,batch,clear,b);ov.addEventListener('close',()=>ov.remove(),{once:true});d.body.appendChild(ov);ov.showModal()}
g.VRTObjectQR={token,parse,exact,url,show,selectLabel,unselectLabel,selectedLabels,printLabels,setPageList};
})(window,document);