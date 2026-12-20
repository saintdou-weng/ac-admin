/* VRT Report Reference entry (L57), 20261220.allfoot1.
   Places the native "Report Reference" button at the bottom of each supported home.
   It only links to report pages that already exist; it makes no reports itself. */
(function(w,d){'use strict';
if(w.VRTReportRef)return;
const O='https://saintdou-weng.github.io/';
const repo=(location.pathname.split('/').filter(Boolean)[0]||'').toLowerCase();
const HOMES={'ac-admin':['index.html',''],'ac-hra-portal':['hra_portal_v2.html','index.html',''],'ac-gascheck':['ac_gascheck_portal_v1.html',''],'ac-gas-sec':['index.html',''],'ac-ga-exp':['index.html',''],'ac-audit':['ac_audit_platform_v1.html','audit_hub_main.html',''],'vrt-prod':['portal_v2.html','vrt_hub_v1.html',''],'psjhr':['index.html',''],'psjgas':['index.html',''],'psjerp':['index.html','']};
const GROUP={'psjgas':['ac-ga-exp','ac-gas-sec','ac-gascheck'],'psjerp':['vrt-prod']};
/* [zh, en, km, path] */
const R={
'vrt-prod':{name:['生產 PROD','Production','ផលិតកម្ម'],items:[
 ['生產週／月報','Production weekly / monthly report','របាយការណ៍ផលិតកម្មប្រចាំសប្តាហ៍/ខែ','vrt-prod/vrt_production_weekly_report_generator_v3.html'],
 ['生產進度總表','Production progress','វឌ្ឍនភាពផលិតកម្ម','vrt-prod/production_v4.html'],
 ['IE／SMV 報告','IE & SMV report','របាយការណ៍ IE & SMV','vrt-prod/ie_smv_report_v2_1.html'],
 ['各部門人員效率','Staff efficiency by department','ប្រសិទ្ធភាពបុគ្គលិកតាមផ្នែក','vrt-prod/vrt_staff_eff_v1.html'],
 ['客戶統計','Customer statistics','ស្ថិតិអតិថិជន','vrt-prod/vrt_customer_statistics_control_center_v1.html'],
 ['每月出貨','Monthly shipping','ការដឹកជញ្ជូនប្រចាំខែ','vrt-prod/vrt_monthly_shipping_control_center_v1.html'],
 ['報告原件參考','Report source files','ឯកសារដើមរបាយការណ៍','vrt-prod/vrt_report_reference.html']]},
'psjhr':{name:['人事 PSJHR','HR (PSJHR)','ធនធានមនុស្ស PSJHR'],items:[
 ['人事首頁總覽','HR overview','ទិដ្ឋភាពទូទៅធនធានមនុស្ស','psjhr/index.html'],
 ['HRA 人力報告','HRA manpower report','របាយការណ៍កម្លាំងពលកម្ម HRA','ac-hra-portal/ac_hra_manpower_v1.html'],
 ['考勤分析','Attendance analysis','ការវិភាគវត្តមាន','ac-hra-portal/ac_hra_attendance_v1.html'],
 ['入離職報告','Onboarding & turnover','ចូល និងចេញពីការងារ','ac-hra-portal/ac_hra_onboarding_v3.html']]},
'ac-hra-portal':{name:['HRA Portal','HRA Portal','HRA Portal'],items:[
 ['人力報告','Manpower report','របាយការណ៍កម្លាំងពលកម្ម','ac-hra-portal/ac_hra_manpower_v1.html'],
 ['考勤分析','Attendance analysis','ការវិភាគវត្តមាន','ac-hra-portal/ac_hra_attendance_v1.html'],
 ['入離職報告','Onboarding & turnover','ចូល និងចេញពីការងារ','ac-hra-portal/ac_hra_onboarding_v3.html'],
 ['孕婦產假護理費','Maternity','មាតុភាព','ac-hra-portal/ac_hra_maternity_v1.html'],
 ['福利與建議','Welfare & suggestions','សុខុមាលភាព និងសំណូមពរ','ac-hra-portal/ac_hra_welfare_suggestion_v1.html'],
 ['安全與勞資關係（演習、會議）','Safety & employee relations (drills, meetings)','សុវត្ថិភាព និងទំនាក់ទំនងបុគ្គលិក','ac-hra-portal/ac_hra_safety_v1.html'],
 ['假日行事曆','Holiday calendar','ប្រតិទិនថ្ងៃឈប់សម្រាក','ac-hra-portal/ac_hra_calendar_v2.html']]},
'ac-admin':{name:['Admin OS','Admin OS','Admin OS'],items:[
 ['預算與實績分析','Budget & actual analysis','ការវិភាគថវិកា និងលទ្ធផលជាក់ស្តែង','ac-admin/apps/admin/budget_actual_analysis.html'],
 ['預算對實績','Budget vs actual','ថវិកា ធៀបនឹងជាក់ស្តែង','ac-admin/apps/admin/budget_vs_actual.html'],
 ['推算與差異分析','Forecast & variance','ការព្យាករ និងគម្លាត','ac-admin/apps/admin/forecast_variance.html'],
 ['工廠成本三方核對','Factory cost three-way check','ការផ្ទៀងផ្ទាត់ថ្លៃដើមរោងចក្រ','ac-admin/apps/admin/cost_reconciliation.html']]},
'ac-ga-exp':{name:['總務費用 GA','GA expenses','ចំណាយរដ្ឋបាលទូទៅ'],items:[
 ['費用中心','Expense center','មជ្ឈមណ្ឌលចំណាយ','ac-ga-exp/expense.html'],
 ['維修中心','Maintenance center','មជ្ឈមណ្ឌលជួសជុល','ac-ga-exp/maintenance.html'],
 ['燃油中心','Fuel center','មជ្ឈមណ្ឌលប្រេងឥន្ធនៈ','ac-ga-exp/fuel.html'],
 ['收貨報告','Receiving report','របាយការណ៍ទទួលទំនិញ','ac-ga-exp/receiving.html'],
 ['採購中心','Procurement center','មជ្ឈមណ្ឌលលទ្ធកម្ម','ac-ga-exp/procurement.html'],
 ['損壞／遺失報告','Damage / lost property report','របាយការណ៍ខូចខាត/បាត់បង់','ac-ga-exp/damage.html']]},
'ac-gas-sec':{name:['保安 Security','Security','សន្តិសុខ'],items:[
 ['進出與用電總表','Access & power summary','សង្ខេបចេញចូល និងអគ្គិសនី','ac-gas-sec/ac_sec_access_summary_v1.html'],
 ['CCTV 監控','CCTV','CCTV','ac-gas-sec/ac_sec_cctv_v2.html'],
 ['保安巡邏','Patrol','ការល្បាត','ac-gas-sec/ac_sec_patrol_v2.html'],
 ['消防設備','Fire equipment','ឧបករណ៍ពន្លត់អគ្គិភ័យ','ac-gas-sec/ac_sec_fire_v1.html'],
 ['保安出勤','Guard attendance','វត្តមានសន្តិសុខ','ac-gas-sec/ac_sec_attendance_v2.html'],
 ['通勤與機車','Commute & motorbikes','ការធ្វើដំណើរ និងម៉ូតូ','ac-gas-sec/ac_sec_commute_v2.html'],
 ['貨櫃出入','Containers','កុងតឺន័រ','ac-gas-sec/ac_sec_container_v2.html']]},
'ac-gascheck':{name:['GASCheck','GASCheck','GASCheck'],items:[
 ['溫濕度','Temperature & humidity','សីតុណ្ហភាព និងសំណើម','ac-gascheck/ac_gascheck_temperature_v2.html'],
 ['清潔','Cleaning','អនាម័យ','ac-gascheck/ac_gascheck_cleaning_v2.html'],
 ['回收／廢棄物','Recycle / waste','កាកសំណល់','ac-gascheck/ac_gascheck_ehs_v2.html'],
 ['宿舍','Dormitory','អន្តេវាសិកដ្ឋាន','ac-gascheck/ac_gascheck_dormitory_v2.html'],
 ['水桶紀錄','Water drums','ធុងទឹក','ac-gascheck/ac_gascheck_waterdrum_v2.html'],
 ['資產管理','Assets','ទ្រព្យសម្បត្តិ','ac-gascheck/ac_gascheck_asset_v2.html']]},
'ac-audit':{name:['驗廠 Audit','Audit','សវនកម្ម'],items:[
 ['報告中心','Audit report center','មជ្ឈមណ្ឌលរបាយការណ៍សវនកម្ម','ac-audit/audit_dashboard_v1.html'],
 ['年度 NC 比對','Yearly NC comparison','ការប្រៀបធៀប NC ប្រចាំឆ្នាំ','ac-audit/audit_nc_compare_v1.html'],
 ['BIG W／WSE 追蹤','BIG W / WSE tracker','តាមដាន BIG W / WSE','ac-audit/WSE_BIGW_Tracker_v7_1.html'],
 ['參考資料庫','Reference library','បណ្ណាល័យឯកសារយោង','ac-audit/external_audit_reference.html'],
 ['損壞／遺失報告','Damage / lost property report','របាយការណ៍ខូចខាត/បាត់បង់','ac-audit/vrt_damage_report.html']]}
};
const HOST={'ac-admin':'main#home','ac-audit':'main','ac-ga-exp':'body>.wrap','ac-gascheck':'body>.wrap','ac-gas-sec':'body>.wrap','ac-hra-portal':'body>.wrap','psjerp':'.app>.main','psjhr':'.app>.main','psjgas':'main#main','vrt-prod':'main,.main,#app'};
const ORDER=['vrt-prod','psjhr','ac-hra-portal','ac-admin','ac-ga-exp','ac-gas-sec','ac-gascheck','ac-audit'];
const LK={'ac-admin':['ac_admin_lang'],'ac-hra-portal':['ac_hra_lang'],'ac-gascheck':['gc_lang'],'ac-gas-sec':['sec_lang'],'ac-ga-exp':['ac_ga_exp_lang','ga_lang'],'ac-audit':['ac_audit_lang'],'vrt-prod':['vrt_lang'],'psjhr':['psjhr_lang','lang'],'psjgas':['ga_lang','psjgas_lang','lang'],'psjerp':['vrt_lang','psjerp_lang','lang']};
function lang(){for(const k of LK[repo]||[]){try{const v=localStorage.getItem(k);if(v)return /^en/i.test(v)?1:/^k[mh]/i.test(v)?2:0}catch(_){}}const h=d.documentElement.lang||'';return /^en/i.test(h)?1:/^km/i.test(h)?2:0}
const T=(a)=>a[lang()]||a[0];
function isHome(){const list=HOMES[repo];if(!list)return false;const p=location.pathname.replace(/\/+$/,'/');return list.some(f=>p===('/'+repo+'/'+f).replace(/\/+$/,'/')||p.toLowerCase()===('/'+repo+'/'+f).toLowerCase())}
function css(){if(d.getElementById('vrt-rr-css'))return;const s=d.createElement('style');s.id='vrt-rr-css';s.textContent=`
#vrtRRRow{display:flex;justify-content:center;padding:6px 8px 2px;position:relative;z-index:5}
#vrtRRRow{justify-content:flex-end;padding:6px 12px max(10px,env(safe-area-inset-bottom));z-index:auto}
#vrtRRRow:empty,#vrtRRRow[hidden],#vrtRRBtn[hidden]{display:none!important}
#vrtRRBtn{display:inline-flex;align-items:center;gap:5px;min-height:32px;padding:5px 12px;border:1px solid #8ea6bf;border-radius:999px;background:#f4f8fc;color:#172c40;font:700 12px/1.2 system-ui,sans-serif;box-shadow:0 2px 8px #14283c2e;cursor:pointer}
#vrtRRBtn:hover{background:#e4eef8}
#vrtRRDlg{position:fixed!important;inset:0!important;margin:auto!important;height:fit-content;border:1px solid #9fb3c8;border-radius:14px;padding:0;width:min(560px,94vw);max-height:84dvh;color:#172c40;background:#f8fbfe;box-shadow:0 18px 50px #0b1a2a55}
#vrtRRDlg::backdrop{background:#0b1a2a66}
#vrtRRDlg .rr-hd{position:sticky;top:0;display:flex;align-items:center;gap:8px;padding:12px 14px;background:#172c40!important;color:#fff!important;font:700 15px system-ui;z-index:1}
#vrtRRDlg .rr-hd span{flex:1;color:#fff!important;font:700 15px system-ui!important;background:none!important}#vrtRRDlg .rr-hd button{border:0!important;background:#ffffff26!important;color:#fff!important;box-shadow:none!important;border-radius:8px;min-width:32px;min-height:30px;font:700 14px system-ui;cursor:pointer}
#vrtRRDlg .rr-body{padding:10px 14px 16px;overflow:auto}
#vrtRRDlg h3{margin:12px 0 6px;font:700 13px system-ui;color:#3c5873}
#vrtRRDlg a{display:flex!important;flex-direction:column;gap:1px;padding:9px 11px;margin:5px 0;border:1px solid #c4d3e2;border-radius:10px;background:#fff;color:#172c40;text-decoration:none;font:650 14px system-ui}
#vrtRRDlg a small{color:#5a7189;font:500 11.5px system-ui}
#vrtRRDlg a:hover{border-color:#6f8fae;background:#eef4fa}
#vrtRRDlg details summary{cursor:pointer;font:700 13px system-ui;color:#3c5873;margin-top:12px}
#vrtRRDlg .rr-note{font:12px system-ui;color:#5a7189;margin:4px 0 0}
@media print{#vrtRRRow,#vrtRRBtn{display:none!important}}`;d.head.append(s)}
function link(it){const a=d.createElement('a');a.href=O+it[3];a.textContent=T(it);const sm=d.createElement('small');sm.textContent=lang()===1?it[0]:it[1];a.append(sm);return a}
function open(){let dlg=d.getElementById('vrtRRDlg');if(dlg)dlg.remove();dlg=d.createElement('dialog');dlg.id='vrtRRDlg';dlg.dataset.noswipe='1';dlg.dataset.noI18n='1';
 const hd=d.createElement('div');hd.className='rr-hd';const t=d.createElement('span');t.textContent='📑 Report Reference · '+T(['報告參考','Reports','ឯកសារយោងរបាយការណ៍']);const x=d.createElement('button');x.type='button';x.textContent='✕';x.setAttribute('aria-label','Close');x.onclick=()=>dlg.close();hd.append(t,x);
 const b=d.createElement('div');b.className='rr-body';const cur=R[repo];
 const mine=GROUP[repo]||(cur?[repo]:[]);mine.forEach(k=>{const p=R[k];const h=d.createElement('h3');h.textContent=T(p.name);b.append(h);p.items.forEach(it=>b.append(link(it)))});
 const det=d.createElement('details');const sum=d.createElement('summary');sum.textContent=T(['其他平台報告','Other platforms','វេទិកាផ្សេងទៀត']);det.append(sum);
 ORDER.filter(k=>!mine.includes(k)).forEach(k=>{const p=R[k];const h=d.createElement('h3');h.textContent=T(p.name);det.append(h);p.items.forEach(it=>det.append(link(it)))});b.append(det);
 const n=d.createElement('p');n.className='rr-note';n.textContent=T(['只列出已有資料的正式報告頁；報告內容以各頁實際資料為準。','Only existing report pages are listed; each report uses that page\'s own data.','បង្ហាញតែទំព័ររបាយការណ៍ដែលមានស្រាប់ប៉ុណ្ណោះ។']);b.append(n);
 dlg.append(hd,b);d.body.append(dlg);dlg.addEventListener('close',()=>dlg.remove(),{once:true});dlg.showModal()}
let row=null,rrbtn=null,bound=false;
function mount(){
 if(!isHome())return;
 css();
 if(!row){
  rrbtn=d.createElement('button');rrbtn.type='button';rrbtn.id='vrtRRBtn';rrbtn.dataset.noswipe='1';rrbtn.dataset.noI18n='1';rrbtn.onclick=open;
  row=d.createElement('div');row.id='vrtRRRow';row.dataset.noswipe='1';row.append(rrbtn);
 }
 // ERP accounting owns the native button while its embedded finance view is active.
 if(!row.contains(rrbtn)&&rrbtn.isConnected)return;
 if(!row.contains(rrbtn))row.append(rrbtn);
 const host=(HOST[repo]&&d.querySelector(HOST[repo]))||d.querySelector('main')||d.body;
 if(w.top!==w.self){if(row.parentNode!==host)host.prepend(row);}else if(row.parentNode!==host||[...host.children].slice([...host.children].indexOf(row)+1).some(el=>!['SCRIPT','STYLE','DIALOG','NOSCRIPT','TEMPLATE'].includes(el.tagName)&&!el.hidden&&getComputedStyle(el).position!=='fixed'&&!/^psjFin/i.test(el.id))) host.append(row);
 const label='📑 Report Reference',title=T(['報告參考','Reports','ឯកសារយោងរបាយការណ៍']);
 if(rrbtn.textContent!==label)rrbtn.textContent=label;
 if(rrbtn.title!==title)rrbtn.title=title;
}
w.VRTReportRef={version:'20261220.allfoot1',open,list:R};
function start(){if(!isHome()||bound)return;bound=true;mount();let queued=false;const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;mount()})}};new MutationObserver(schedule).observe(d.body,{childList:true,subtree:true});new MutationObserver(schedule).observe(d.documentElement,{attributes:true,attributeFilter:['lang']});w.addEventListener('storage',schedule);w.addEventListener('vrt:lang',schedule)}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window,document);
