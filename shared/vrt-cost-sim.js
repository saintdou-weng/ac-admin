/* VRT 全平台預算模擬核心 vrt-cost-sim.js v1.0.0（2026-12-11）
   規格：ac-admin/VRT_COST_SIMULATION.md。同一份程式給 Admin OS「預算與實績分析」、各平台的「預算模擬與實績比對」入口，
   以及日後 GAS 月初自動建立預算用（ES5、不碰 DOM、不寫任何原始資料）。

   資料（全部是「彙總」，沒有個人資料）：
   · fc[ym]  = PSJERP W_CCS450 製造費用 20 科目（USD；ERP 逐步入帳，月初偏低）
   · lab[ym] = HRA-PAY 實發 [DL人數, DL工資, IDL人數, IDL工資, OFF人數, OFF工資, 1=實發/0=估算]
   · acc[ym] = 會計 factory exp [帳列總薪資, 直接人工, 製造費用]（財務最終數）
   · plat[ym][key] = 各平台已知金額（例如 GA-EXP 採購／費用；只做「平台已知」比對，不與 ERP 相加）

   原則（Paul 指令 2026-12-11）：
   1. 基準用過去 3／6／12 個月，每個項目各自回測，選誤差最小的視窗；資料不足就標「無法推算」，不當成 0。
   2. 月初預算一旦保存不可覆蓋（由頁面寫入雲端 doc.sim，寫一次）。
   3. 月中：已知實績逐步增加，月底預測＝max(已知, 預算)，不因月初實績偏低就判定費用下降。
   4. 月底：財務最終數（會計 factory exp）進來後做最終比對；財務有、工廠查不到的部分獨立列「未掌握費用」，不分攤。
   5. 每月自動回測歷史誤差，偏差係數（限 ±15%）修正下月預算。
   6. 去重：ERP「間接人工（帳列）」已含在 HRA 薪資，不再加；GA-EXP 採購與 ERP 科目是同一筆錢，只比對不相加。 */
(function(G){
'use strict';
var VERSION='1.0.0';
/* key, 平台, 中文, English, 來源, 推算方式 driver, 群組 */
var ITEMS=[
 ['pay_dl','hra','直接人工薪資 DL','Direct labour pay (DL)','lab:1','dl','labour'],
 ['pay_idl','hra','間接人工薪資 IDL','Indirect labour pay (IDL)','lab:3','idl','labour'],
 ['pay_off','hra','行政後勤薪資 OFF','Office & support pay (OFF)','lab:5','off','labour'],
 ['nssf','hra','社保 NSSF（公司負擔）','NSSF (company share)','fc','pay','overhead'],
 ['employee_benefit','hra','福利・獎金','Benefits & bonus','fc','head','overhead'],
 ['meal','hra','伙食','Meals','fc','activity','overhead'],
 ['medical','hra','醫療・藥品','Medical & medicine','fc','head','overhead'],
 ['utilities','gas','水電','Water & electricity','fc','activity','overhead'],
 ['gasoline','gas','柴油・油料','Diesel & fuel','fc','activity','overhead'],
 ['security','gas','保全','Security service','fc','fixed','overhead'],
 ['rent','gas','租金（工廠・宿舍・車）','Rent (factory, house, car)','fc','fixed','overhead'],
 ['supplies','gaexp','文具・日常・清潔用品','Office, daily & cleaning supplies','fc','head','overhead'],
 ['misc_purchase','gaexp','雜項採購','Miscellaneous purchases','fc','head','overhead'],
 ['repairs','gaexp','修繕維護・機修零件','Repairs & machine parts','fc','line','overhead'],
 ['postage','gaexp','郵電快遞','Postage & courier','fc','fixed','overhead'],
 ['taxi','gaexp','交通計程車','Taxi & transport','fc','activity','overhead'],
 ['printing_markers','prod','印刷・馬克','Printing & markers','fc','activity','overhead'],
 ['freight','erp','運費','Freight','fc','activity','overhead'],
 ['insurance','erp','保險','Insurance','fc','fixed','overhead'],
 ['taxes_licences','erp','稅捐規費・驗廠','Taxes, licences & audits','fc','fixed','overhead'],
 ['depreciation','erp','折舊','Depreciation','fc','last','overhead'],
 ['mfg_overhead','erp','其他製造費用','Other manufacturing overhead','fc','activity','overhead']
];
var PLATFORMS={hra:['HRA／PSJHR','HRA / PSJHR'],gas:['GAS／PSJGAS','GAS / PSJGAS'],gaexp:['GAS EXP','GAS EXP'],prod:['PROD','PROD'],erp:['PSJERP','PSJERP']};
var DRIVER_TXT={dl:['DL 人數','DL headcount'],idl:['IDL 人數','IDL headcount'],off:['OFF 人數','OFF headcount'],head:['總人數','Total headcount'],
 activity:['人數 × 工作天','Headcount × workdays'],line:['組數（DL÷30）','Lines (DL ÷ 30)'],pay:['薪資預算 × 社保率','Pay budget × NSSF rate'],fixed:['固定（歷史月均）','Fixed (monthly average)'],last:['最近一個月水準','Latest month level']};
var WINDOWS=[3,6,12], PER_LINE=30, BIAS_MIN=0.85, BIAS_MAX=1.15, BACKTEST=6;

function pad(n){return (n<10?'0':'')+n;}
function addM(ym,k){var y=+ym.slice(0,4),m=+ym.slice(5)-1+k;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+'-'+pad(m+1);}
function num(v){return v===''||v==null||!isFinite(Number(v))?null:Number(v);}
function sum(a){var s=0;for(var i=0;i<a.length;i++)s+=a[i]||0;return s;}
function avg(a){return a.length?sum(a)/a.length:null;}
function workdays(ym,holidays){var y=+ym.slice(0,4),m=+ym.slice(5)-1,d=new Date(Date.UTC(y,m,1)),n=0;
 while(d.getUTCMonth()===m){var w=d.getUTCDay(),iso=d.toISOString().slice(0,10);if(w!==0&&!(holidays&&holidays[iso]))n++;d.setUTCDate(d.getUTCDate()+1);}return n;}
function daysIn(ym){return new Date(Date.UTC(+ym.slice(0,4),+ym.slice(5),0)).getUTCDate();}

/* data: {fc:{ym:{cat:v}}, lab:{ym:[...]}, acc:{ym:[..]}, plat:{ym:{key:v}}, holidays:{iso:1}}  opt: {today:'YYYY-MM-DD'} */
function Sim(data,opt){
 var S=this;opt=opt||{};S.fc=data.fc||{};S.lab=data.lab||{};S.acc=data.acc||{};S.plat=data.plat||{};S.hol=data.holidays||{};
 S.today=opt.today||new Date(Date.now()+7*3600000).toISOString().slice(0,10);S.curYm=S.today.slice(0,7);
 S._closed={};var ms=Object.keys(S.fc).filter(function(m){return /^\d{4}-\d{2}$/.test(m);}).sort();
 /* 月份「已結」：不是本月、ERP 總額不低於前 3 個月平均 80%、而且（月份過了 12 號以上）——否則視為入帳中 */
 ms.forEach(function(m,i){var t=S.fcTotal(m),p=i>=3?avg([ms[i-1],ms[i-2],ms[i-3]].map(function(k){return S.fcTotal(k);})):null;
  var old=m<S.curYm&&!(addM(m,1)===S.curYm&&+S.today.slice(8,10)<12);
  S._closed[m]=old&&t>0&&!(p&&t<0.8*p);});
 S._bt={};
}
Sim.prototype.fcTotal=function(m){var o=this.fc[m];if(!o)return 0;var t=0;for(var k in o)if(k!=='indirect_labor')t+=Number(o[k])||0;return t;};
Sim.prototype.closed=function(m){return !!this._closed[m];};
Sim.prototype.labOk=function(m){var a=this.lab[m];return !!(a&&Number(a[6]||1)===1&&num(a[0])!=null&&num(a[0])>0);};
Sim.prototype.drivers=function(m){var a=this.lab[m];if(!a||!(num(a[0])>0))return null;var dl=+a[0],idl=+(a[2]||0),off=+(a[4]||0),h=dl+idl+off,d=workdays(m,this.hol);
 return {dl:dl,idl:idl,off:off,head:h,days:d,activity:h*d,line:dl/PER_LINE,pay:(+a[1]||0)+(+a[3]||0)+(+a[5]||0)};};
/* 實績（ERP／HRA 已入帳到目前為止） */
Sim.prototype.actual=function(m,k){var it=this.item(k);if(!it)return null;
 if(it[4].indexOf('lab:')===0){if(!this.labOk(m))return null;return num(this.lab[m][+it[4].slice(4)]);}
 var o=this.fc[m];return o?num(o[k]):null;};
Sim.prototype.item=function(k){for(var i=0;i<ITEMS.length;i++)if(ITEMS[i][0]===k)return ITEMS[i];return null;};
/* 某月份能不能當基準：已結＋人力資料齊 */
Sim.prototype.baseOk=function(m,k){var it=this.item(k);if(it[4].indexOf('lab:')===0)return this.labOk(m)&&m<this.curYm;return this.closed(m)&&!!this.drivers(m);};
Sim.prototype.baseMonths=function(target,k,w){var out=[],m=addM(target,-1),guard=0;while(out.length<w&&guard<30){if(this.baseOk(m,k))out.push(m);m=addM(m,-1);guard++;}return out;};
function dval(t,d){if(!d)return null;switch(t){case 'dl':return d.dl;case 'idl':return d.idl;case 'off':return d.off;case 'head':return d.head;case 'activity':return d.activity;case 'line':return d.line;case 'pay':return d.pay;default:return 1;}}
/* 單一項目在某一視窗下的原始推算（不含偏差修正）；plan＝當月預計驅動值 */
Sim.prototype.rawEstimate=function(target,k,w,plan){var it=this.item(k),t=it[5],ms=this.baseMonths(target,k,w),S=this;
 var vals=ms.map(function(m){return S.actual(m,k);}).filter(function(v){return v!=null;});
 if(ms.length<Math.min(3,w)||!vals.length)return null;
 if(vals.every(function(v){return !v;}))return {v:null,zero:true,n:ms.length,months:ms};
 if(t==='fixed')return {v:avg(vals),n:ms.length,months:ms,rate:null};
 if(t==='last')return {v:S.actual(ms[0],k),n:1,months:[ms[0]],rate:null};
 var rates=ms.map(function(m){var a=S.actual(m,k),dv=dval(t,S.drivers(m));return a==null||!dv?null:a/dv;}).filter(function(r){return r!=null;});
 if(!rates.length)return null;var rate=avg(rates),pv=dval(t,plan);if(pv==null)return null;
 return {v:rate*pv,n:rates.length,months:ms,rate:rate,driver:pv};};
/* 回測：用目標月之前的資料推算、跟已結實績比 → 各視窗 MAPE 與偏差 */
Sim.prototype.backtest=function(k,uptoYm){var key=k+'|'+uptoYm;if(this._bt[key])return this._bt[key];var S=this,res={},m=addM(uptoYm,-1),tests=[],g=0;
 while(tests.length<BACKTEST&&g<24){if(S.baseOk(m,k)&&S.actual(m,k)>0)tests.push(m);m=addM(m,-1);g++;}
 WINDOWS.forEach(function(w){var errs=[],ratios=[];tests.forEach(function(tm){var e=S.rawEstimate(tm,k,w,S.drivers(tm));var a=S.actual(tm,k);if(e&&e.v>0&&a>0){errs.push(Math.abs(a-e.v)/a);ratios.push(a/e.v);}});
  res[w]={mape:errs.length?avg(errs):null,bias:ratios.length?avg(ratios):null,n:errs.length};});
 var best=null;WINDOWS.forEach(function(w){var r=res[w];if(r.n>=3&&(best==null||r.mape<res[best].mape-0.005||(Math.abs(r.mape-res[best].mape)<=0.005&&w===6)))best=w;});
 res.best=best||6;return this._bt[key]=res;};
/* 當月初始預算（模擬）：plan 可覆蓋 {head,dl,idl,off,days}；回傳每項 {v, window, bias, mape, basis} */
Sim.prototype.plan=function(target,over){over=over||{};var S=this,last=null,m=addM(target,-1),g=0;while(!last&&g<6){if(S.labOk(m))last=S.drivers(m);m=addM(m,-1);g++;}
 if(!last)return null;var d={dl:num(over.dl)!=null?+over.dl:last.dl,idl:num(over.idl)!=null?+over.idl:last.idl,off:num(over.off)!=null?+over.off:last.off,days:num(over.days)!=null?+over.days:workdays(target,S.hol)};
 d.head=d.dl+d.idl+d.off;d.activity=d.head*d.days;d.line=d.dl/PER_LINE;d.from=g?addM(target,-g):null;d.pay=null;return d;};
Sim.prototype.budget=function(target,over){var S=this,P=S.plan(target,over);if(!P)return null;var out={plan:P,items:{},ver:VERSION};
 var order=ITEMS.slice().sort(function(a,b){return (a[5]==='pay')-(b[5]==='pay');});
 order.forEach(function(it){var k=it[0];var bt=S.backtest(k,target),w=bt.best,e;
  if(it[5]==='pay'){var pay=sum(['pay_dl','pay_idl','pay_off'].map(function(x){return out.items[x]&&out.items[x].v||0;}));P.pay=pay||null;}
  e=S.rawEstimate(target,k,w,P);
  if(!e){out.items[k]={v:null,status:'nodata',window:w};return;}
  if(e.zero){out.items[k]={v:null,status:'noaccount',window:w,n:e.n};return;}
  var b=bt[w]&&bt[w].bias,bias=b&&bt[w].n>=3?Math.min(BIAS_MAX,Math.max(BIAS_MIN,b)):1;
  /* 季節調整：去年同月實績 ÷ 當時回推 差 10% 以上（例如 12 月年終、4 月新年）才套用，限 0.7–1.5 */
  var ly=addM(target,-12),season=1;if(S.baseOk(ly,k)){var le=S.rawEstimate(ly,k,w,S.drivers(ly)),la=S.actual(ly,k);if(le&&le.v>0&&la>=1000&&Math.abs(la-le.v)>=500){var f=la/le.v;if(Math.abs(f-1)>0.1)season=Math.min(1.5,Math.max(0.7,f));}}
  out.items[k]={v:Math.round(e.v*bias*season),raw:Math.round(e.v),window:w,bias:Math.round(bias*1000)/1000,season:Math.round(season*1000)/1000,mape:bt[w]&&bt[w].mape,n:e.n,months:e.months,rate:e.rate,driver:e.driver,status:'ok'};});
 out.total=sum(ITEMS.map(function(it){return out.items[it[0]].v||0;}));
 out.labour=sum(['pay_dl','pay_idl','pay_off'].map(function(x){return out.items[x].v||0;}));out.overhead=out.total-out.labour;return out;};
/* 完整度：closed / partial / none */
Sim.prototype.completeness=function(m,k,budgetV){var a=this.actual(m,k);var it=this.item(k);
 if(it[4].indexOf('lab:')===0)return a==null?{s:'none',p:0}:{s:'closed',p:1};
 if(this.closed(m))return {s:'closed',p:1};if(a==null||a===0)return {s:'none',p:0};
 var p=budgetV>0?Math.min(1,a/budgetV):null;return {s:'partial',p:p};};
/* 一個月份的完整比對。init＝月初已保存預算（doc.sim[ym]），沒有就用回推模擬並標註 */
Sim.prototype.analyse=function(m,init,over){var S=this,est=S.budget(m,over),rows=[],hasInit=!!(init&&init.items);
 var actD=S.drivers(m)||null;
 ITEMS.forEach(function(it){var k=it[0],ib=hasInit?num(init.items[k]):(est&&est.items[k]?est.items[k].v:null),cur=est&&est.items[k]||{};
  var a=S.actual(m,k),c=S.completeness(m,k,ib),pk=S.plat[m]&&num(S.plat[m][k]);
  var known=a;if(pk!=null&&(known==null||pk>known))known=pk;
  var fc=c.s==='closed'?a:(ib==null?known:Math.max(known||0,ib));
  var final=c.s==='closed'?a:null,base=final!=null?final:null,v=base!=null&&ib!=null?base-ib:null;
  var r={k:k,plat:it[1],zh:it[2],en:it[3],driver:it[5],group:it[6],init:ib,initSrc:hasInit?'saved':'backcast',known:known,erp:a,platKnown:pk,forecast:fc,final:final,finalSrc:final!=null?'erp_closed':null,
   v:v,vp:v!=null&&ib?v/ib:null,comp:c,window:cur.window,bias:cur.bias,mape:cur.mape,n:cur.n,status:cur.status||'nodata'};
  r.reason=S.reason(r,m,init,actD);r.next=S.next(r,m);rows.push(r);});
 var sumBy=function(f,g){return sum(rows.filter(function(r){return !g||r.group===g;}).map(function(r){return r[f]||0;}));};
 var accRow=S.acc[m]||null,finS=accRow?num(accRow[0]):null,finO=accRow?num(accRow[2]):null;
 var erpO=S.fc[m]?S.fcTotal(m):null;
 var T={init:sumBy('init'),known:sumBy('known'),forecast:sumBy('forecast'),final:null,
  labour:{init:sumBy('init','labour'),known:sumBy('known','labour'),forecast:sumBy('forecast','labour'),fin:finS},
  overhead:{init:sumBy('init','overhead'),known:sumBy('known','overhead'),forecast:sumBy('forecast','overhead'),fin:finO,erp:erpO},
  unknown:finO!=null&&erpO!=null?finO-erpO:null,dupExcluded:S.fc[m]?num(S.fc[m].indirect_labor):null};
 if(finS!=null&&finO!=null)T.final=finS+finO;
 var done=rows.filter(function(r){return r.comp.s==='closed';}).length,some=rows.filter(function(r){return r.comp.s==='partial';}).length;
 return {ym:m,rows:rows,T:T,hasInit:hasInit,initAt:hasInit?init.at:null,est:est,drivers:actD,plan:hasInit&&init.plan?init.plan:est&&est.plan,
  completeness:{closed:done,partial:some,none:rows.length-done-some,total:rows.length},finance:!!accRow,ver:VERSION};};
Sim.prototype.reason=function(r,m,init,actD){var zh=[],en=[],P=init&&init.plan||(this.plan(m)||{});
 if(r.status==='noaccount'){return ['ERP 此科目歷史都是 0（費用記在別的科目或未入帳），無法推算','Always 0 in the ERP (booked elsewhere or not booked) — cannot estimate'];}
 if(r.init==null)return ['歷史資料不足，無法推算','Not enough history to estimate'];
 if(r.comp.s==='none')return ['本月尚未入帳；月底預測暫用預算','Not booked yet this month; forecast uses the budget'];
 if(r.comp.s==='partial'){var p=r.comp.p!=null?Math.round(r.comp.p*100):null;zh.push('入帳中'+(p!=null?'（約 '+p+'%）':'')+'，月初偏低屬正常，不判定費用下降');en.push('Still being booked'+(p!=null?' (~'+p+'%)':'')+' — low early-month figures are normal');
  if(r.platKnown!=null&&r.erp!=null&&r.platKnown>r.erp){zh.push('平台已知 $'+Math.round(r.platKnown).toLocaleString('en-US')+' 高於 ERP 已入帳');en.push('Platform-known $'+Math.round(r.platKnown).toLocaleString('en-US')+' exceeds ERP booked');}
  return [zh.join('；'),en.join('; ')];}
 if(r.v==null)return ['',''];
 var dt=r.driver,pv=dval(dt,P),av=dval(dt,actD);
 if(dt!=='fixed'&&dt!=='last'&&pv&&av!=null&&dt!=='pay'){var vol=r.init*(av/pv-1),rate=r.v-vol,lbl=DRIVER_TXT[dt];
  zh.push(lbl[0]+' '+fmtD(pv)+'→'+fmtD(av)+'，量的影響 '+sgn(vol));zh.push('單價／用量影響 '+sgn(rate));
  en.push(lbl[1]+' '+fmtD(pv)+'→'+fmtD(av)+', volume effect '+sgn(vol));en.push('rate / usage effect '+sgn(rate));}
 else if(dt==='pay'){zh.push('隨薪資總額與社保費率變動');en.push('Moves with total pay and the NSSF rate');}
 else {zh.push('固定性費用，差異來自合約、單價或一次性支出');en.push('Fixed-type cost; variance comes from contract, price or one-off spend');}
 if(Math.abs(r.vp||0)<0.05){zh.unshift('與預算相符（±5% 內）');en.unshift('In line with budget (within ±5%)');}
 return [zh.join('；'),en.join('; ')];};
function fmtD(v){return v==null?'—':Math.abs(v)>=100?Math.round(v).toLocaleString('en-US'):(Math.round(v*10)/10).toString();}
function sgn(v){return (v>=0?'+$':'−$')+Math.round(Math.abs(v)).toLocaleString('en-US');}
Sim.prototype.next=function(r,m){if(r.status==='noaccount')return ['請會計確認此費用記在哪個科目','Ask accounting which account this cost is booked to'];
 if(r.comp.s!=='closed')return ['月底入帳完成後再判斷','Judge after month-end booking'];
 if(r.vp==null)return ['',''];var prev=addM(m,-1),pa=this.actual(prev,r.k),pb=this.budget(prev),pv=pb&&pb.items[r.k]&&pb.items[r.k].v;
 var same=pa!=null&&pv&&((pa-pv)/pv)*(r.vp)>0&&Math.abs((pa-pv)/pv)>0.1;
 if(Math.abs(r.vp)>0.1&&same)return [(r.vp>0?'連續 2 個月高於預算':'連續 2 個月低於預算')+'，下月偏差係數會自動修正；請查原因（單價、用量或入帳時間）',(r.vp>0?'Over':'Under')+' budget 2 months in a row — next month\'s bias factor adjusts automatically; check price, usage or booking timing'];
 if(Math.abs(r.vp)>0.1)return ['單月差異超過 10%，先查是否一次性或入帳時間差','Over 10% this month — check for one-offs or booking timing'];
 return ['維持現行基準','Keep the current basis'];};
/* 預算準確度歷史：每個已結月份用「當時可得資料」回推預算，跟實績比 */
Sim.prototype.accuracy=function(endYm,n){var S=this,out=[],m=addM(endYm,-1),g=0;n=n||12;
 while(out.length<n&&g<36){if(S.closed(m)&&S.labOk(m)){var b=S.budget(m);if(b){var act=sum(ITEMS.map(function(it){return b.items[it[0]].v!=null?(S.actual(m,it[0])||0):0;})),bud=sum(ITEMS.map(function(it){return b.items[it[0]].v||0;}));
   out.push({ym:m,budget:bud,actual:act,err:act?(act-bud)/act:null});}}m=addM(m,-1);g++;}
 return out.reverse();};
Sim.prototype.trend=function(endYm,n){var S=this,out=[];for(var i=n-1;i>=0;i--){var m=addM(endYm,-i);out.push({ym:m,erp:S.fc[m]?S.fcTotal(m):null,lab:S.labOk(m)?sum([1,3,5].map(function(x){return +S.lab[m][x]||0;})):null,fin:S.acc[m]?num(S.acc[m][2]):null,finS:S.acc[m]?num(S.acc[m][0]):null,closed:S.closed(m)});}return out;};

G.VRTSIM={VERSION:VERSION,ITEMS:ITEMS,PLATFORMS:PLATFORMS,DRIVER_TXT:DRIVER_TXT,WINDOWS:WINDOWS,make:function(d,o){return new Sim(d,o);},workdays:workdays,addM:addM,daysIn:daysIn};
})(typeof globalThis!=='undefined'?globalThis:this);
