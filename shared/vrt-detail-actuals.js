/* vrt-detail-actuals.js v1.0（2026-12-11）
   「預算與實績分析」→ 手動精算（數量 × 單價）用的細項實績讀取。只讀、不寫任何平台資料。
   來源（都是各平台既有的雲端讀取，沒有新後端）：
   ・GA-EXP 一般費用（smartBucket tool=expense, m:YYYY-MM:general）：工廠電費度數、工廠城市水、宿舍水電、耗材、診所藥費
   ・GA-EXP PROFILES_DB（profilesLoad, key fuel:genRefill）：發電機柴油進油
   ・GAS 巡檢 水桶（smartBucket tool=waterdrum, m:YYYY-MM）：飲用水桶數與金額
   規則：沒有資料就是「沒有」（null），不當 0；登記不齊的月份不拿來當歷史基準；同一列從不同 Excel 版本重複匯入只算一次；
   日期在今天之後的紀錄不算實績。
   v1.1（2026-12-11）加 loadProd：VRT PROD 雲端（smartBucket，只用 GET 讀）——排單車縫量、車縫產出、裁剪、Final QC 退修、
   成品入庫／出庫（FG）、換針、換零件、零件採購金額。沒有的月份回 null，不當 0。
   v1.2（2026-12-11）加 loadFuel：GA-EXP 燃油管理（GET mobilityRead module=fuel，只讀）——發電機、叉車、司機車輛每月耗油公升與發電機運轉時數。
   運輸模組帶進來的列（備註 Transport:）不算；同一筆只算一次；今天之後的不算；沒有紀錄的月份回 null。 */
(function (g) {
  'use strict';
  if (g.VRTDETAIL) return;
  var GAEXP = 'https://script.google.com/macros/s/AKfycbxPTXdEhjb4vhAxO-fQYYLnt_m4BZNkVsPiYVmyUzA-kxgr_b4VMC9yayXQCOS7xYYWAQ/exec';
  var GASCHECK = 'https://script.google.com/macros/s/AKfycbzRsf_DuYJu0kXxqefR8qbLWhO7uz2flCY7jkPQQ73ZMwptcHDwrtJnhBQFwxG_EM3v/exec';
  var CONSUMABLE = { toilet: 1, cleaning: 1, stationery: 1, paper: 1, mask: 1 };
  var cache = {};

  function num(v) { var n = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(/,/g, '')); return isFinite(n) ? n : null; }
  function low(s) { return String(s == null ? '' : s).toLowerCase(); }
  function todayPP() { return new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10); }
  async function jget(url) {
    if (cache[url]) return cache[url];
    var p = (async function () {
      var c = typeof AbortController !== 'undefined' ? new AbortController() : null, t = setTimeout(function () { if (c) c.abort(); }, 40000);
      try { var r = await fetch(url + (url.indexOf('?') < 0 ? '?' : '&') + '_t=' + Date.now(), { signal: c && c.signal, redirect: 'follow', cache: 'no-store' }); if (!r.ok) throw Error('HTTP ' + r.status); return await r.json(); }
      finally { clearTimeout(t); }
    })();
    cache[url] = p; p.catch(function () { delete cache[url]; });
    return p;
  }
  function dataOf(d) { return d && d.data && typeof d.data === 'object' ? d.data : d || {}; }

  /* ── GA-EXP 一般費用 ── */
  function utilKind(r) {
    var s = low([r.sourceSheet, r.category, r.categoryLabel, r.expenseCategory].join(' '));
    if (/electric|電費|电费|edc/.test(s)) return 'electric';
    if (/(^|[^a-z])water|水費|水费/.test(s) && !/drink/.test(s)) return 'water';
    return '';
  }
  function area(r) { var s = low([r.item, r.dept, r.location, r.purpose].join(' ')); if (/factory|工廠|工厂/.test(s)) return 'factory'; if (/expat|foreign|外籍|local|本地|staff ?house|dorm|宿舍/.test(s)) return 'dorm'; return ''; }
  function cat(r) { return low(r.category || r.expenseCategory); }
  function usdAmount(r) { var c = String(r.currency || 'USD').toUpperCase(); if (c && c !== 'USD' && c !== '$') return null; return num(r.amount) ?? num(r.estAmount); }
  /* 同一列從不同檔案版本重複匯入：以 工作表＋列號＋日期＋金額（＋品項）判定同一筆，檔名不算 */
  function dedupeKey(r) {
    if (r.sourceRow != null && r.sourceSheet) return [low(r.sourceSheet).replace(/\s+/g, ''), r.sourceRow, r.date, usdAmount(r), low(r.item)].join('|');
    return 'id:' + (r.recordId || r._fp || JSON.stringify([r.date, r.item, r.amount, r.qty]));
  }
  function aggExpense(records, today) {
    var seen = {}, dup = 0, skipped = 0, future = 0, unknownArea = 0, o = { power: { q: 0, a: 0, n: 0, qn: 0 }, water: { q: 0, a: 0, n: 0, qn: 0 }, dorm_power: { q: 0, a: 0, n: 0, qn: 0 }, dorm_water: { q: 0, a: 0, n: 0, qn: 0 }, sup: { a: 0, n: 0 }, drug: { a: 0, n: 0 }, drinkwater: { a: 0, n: 0 }, waste: { a: 0, n: 0 } };
    (records || []).forEach(function (x) {
      var r = x && x.row || x; if (!r || r.deleted || r._del) return;
      if (String(r.date || '') > today) { future++; return; }
      var k = dedupeKey(r); if (seen[k]) { dup++; return; } seen[k] = 1;
      var a = usdAmount(r); if (a == null) { skipped++; return; }
      var u = utilKind(r), ar = area(r), c = cat(r), q = num(r.consumption);
      if (u) {
        if (!ar) { unknownArea++; return; }
        var key = (ar === 'dorm' ? 'dorm_' : '') + (u === 'electric' ? 'power' : 'water');
        var b = o[key]; b.a += a; b.n++; if (q != null && q > 0) { b.q += q; b.qn++; }
      } else if (CONSUMABLE[c]) { o.sup.a += a; o.sup.n++; }
      else if (c === 'clinic') { o.drug.a += a; o.drug.n++; }
      else if (c === 'drinkwater') { o.drinkwater.a += a; o.drinkwater.n++; }
      else if (c === 'waste') { o.waste.a += a; o.waste.n++; }
    });
    return { items: o, dup: dup, skipped: skipped, future: future, unknownArea: unknownArea };
  }

  /* ── 水桶（GAS 巡檢）── */
  function aggWater(records, today) {
    var q = 0, a = 0, n = 0, future = 0, noRate = 0;
    (records || []).forEach(function (r) {
      if (!r || r._deleted === true) return;
      var d = String(r.date || ''); if (!d) return; if (d > today) { future++; return; }
      var rate = num(r.exchangeRate); var fq = num(r.fQty) || 0, sq = num(r.sQty) || 0, riel = (num(r.fTtl) || 0) + (num(r.sTtl) || 0);
      if (!(fq + sq > 0)) return;
      n++; q += fq + sq; if (rate > 0) a += riel / rate; else noRate++;
    });
    return { q: n ? q : null, a: n && !noRate ? a : null, n: n, future: future, noRate: noRate };
  }

  /* ── 柴油進油 ── */
  function dieselRows(profiles) {
    var c = profiles && profiles['fuel:genRefill'], seen = {}, out = [];
    ((c && c.records) || []).forEach(function (r) {
      if (!r || r.deleted || !/^\d{4}-\d{2}-\d{2}$/.test(r.date) || !(Number(r.liters) > 0)) return;
      var k = r.date + '_' + Number(r.liters); if (!seen[k] || String(r.updatedAt || '') > String(seen[k].updatedAt || '')) seen[k] = r;
    });
    Object.keys(seen).forEach(function (k) { out.push(seen[k]); });
    return { rows: out, updatedAt: c && c.updatedAt || '' };
  }

  function median(a) { a = a.filter(function (x) { return x > 0; }).sort(function (x, y) { return x - y; }); if (!a.length) return null; var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }

  /* months：要讀的月份（歷史基準月＋目標月）。回傳 {months:{YYYY-MM:{exp,water,complete,count}}, diesel, notes, errors} */
  async function load(months, opt) {
    opt = opt || {}; var today = opt.today || todayPP(), errors = [], notes = [];
    months = (months || []).filter(function (m) { return /^\d{4}-\d{2}$/.test(m) && m + '-01' <= today; });
    var out = { months: {}, diesel: null, errors: errors, notes: notes, today: today };
    var man = null, wman = null;
    try { man = dataOf(await jget(GAEXP + '?action=smartManifest&tool=expense')); } catch (e) { errors.push('GA-EXP 清單讀取失敗：' + (e.message || e)); }
    try { wman = dataOf(await jget(GASCHECK + '?action=smartManifest&tool=waterdrum')); } catch (e) { errors.push('水桶清單讀取失敗：' + (e.message || e)); }
    var counts = (man && man.counts) || {}, last12 = [];
    var tm = months.slice().sort().pop() || today.slice(0, 7);
    Object.keys(counts).forEach(function (k) { var m = (k.match(/^m:(\d{4}-\d{2}):general$/) || [])[1]; if (m && m < tm && m >= addMonth(tm, -14)) last12.push(counts[k]); });
    var med = median(last12);
    await Promise.all(months.map(async function (m) {
      var o = out.months[m] = { count: counts['m:' + m + ':general'] || 0, typical: med, complete: false, exp: null, water: null };
      o.complete = !!(med && o.count >= med * 0.5);
      if (o.count) { try { var d = dataOf(await jget(GAEXP + '?action=smartBucket&tool=expense&bucket=' + encodeURIComponent('m:' + m + ':general'))); o.exp = aggExpense(d.records, today); } catch (e) { errors.push('GA-EXP ' + m + ' 讀取失敗'); } }
      var wc = wman && wman.counts && wman.counts['m:' + m];
      if (wc) { try { var w = dataOf(await jget(GASCHECK + '?action=smartBucket&tool=waterdrum&bucket=' + encodeURIComponent('m:' + m))); o.water = aggWater(w.records, today); } catch (e) { errors.push('水桶 ' + m + ' 讀取失敗'); } }
    }));
    try { var p = dataOf(await jget(GAEXP + '?action=profilesLoad')); out.diesel = dieselRows(p.profiles || {}); } catch (e) { errors.push('柴油進油讀取失敗：' + (e.message || e)); }
    return out;
  }
  /* ── VRT PROD（只讀 GET；查狀態用 ?action=status，從不 POST）── */
  var PROD = 'https://script.google.com/macros/s/AKfycbxKAEMe1Y2bYH2qQkCQclJQljA8-nxgmE-lbbpqbmByzconjC5IjcJJwS8INVytEtvv/exec';
  async function pool(tasks, n) { var i = 0; async function run() { while (i < tasks.length) { var t = tasks[i++]; await t(); } } await Promise.all(Array.from({ length: Math.min(n, tasks.length) }, run)); }
  async function bucket(tool, key, base) {
    var d = await jget((base || PROD) + '?action=smartBucket&tool=' + tool + '&bucket=' + encodeURIComponent(key));
    if (d && d.ok === false) { if (/not.?found|no such|missing|不存在/i.test(String(d.error || d.message || ''))) return null; throw Error(String(d.error || d.message || '讀取失敗')); }
    var x = dataOf(d); return Array.isArray(x.records) ? x.records : null;
  }
  function uniq(rows, keyFn) { var m = new Map(); (rows || []).forEach(function (r) { if (!r || r.deleted) return; var k = keyFn(r); if (k == null || k === '') k = JSON.stringify(r); m.set(k, r); }); return Array.from(m.values()); }
  function day(v) { var s = String(v || '').slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ''; }
  var cutDaily = function (r) { return r.src !== 'ref' && r.src !== 'summary' && !/^(Weekly Report|Monthly Summary|Summary)$/.test(String(r.lineNo || '')) && (num(r.pieces) || 0) > 0; };
  var isPurchase = function (x) { var t = String(x.type || 'PURCHASE').toUpperCase(); return t !== 'OUT' && t !== 'ISSUE' && t !== 'CONSUME'; };
  var invKey = function (x) { var v = x.invoiceNo || x.invoice || ''; if (!v) { var r = String(x.remark || ''), m = r.match(/\bInv\.?\s*#?\s*([A-Za-z0-9][\w\-\/]*)/i) || r.match(/\b([A-Z]{1,6}-\d{3,})\b/); v = m ? m[1] : ''; } return String(v).toUpperCase().replace(/\s+/g, '').replace(/\(\d+\)$/, ''); };
  /* 與 PROD 機修摘要同一規則：同一發票＋料號＋數量的 IN 列是對帳單那筆的重複，只算一次 */
  function purchaseLines(txns) {
    var xs = txns.filter(isPurchase), pool2 = new Map(), dk = function (x) { var i = invKey(x); return i ? i + '|' + String(x.partNo || '').toUpperCase().trim() + '|' + (num(x.qty) || 0) : ''; }, isIn = function (x) { return String(x.type || '').toUpperCase() === 'IN'; };
    xs.forEach(function (x) { if (isIn(x)) return; var k = dk(x); if (k) pool2.set(k, (pool2.get(k) || 0) + 1); });
    if (!pool2.size) return xs;
    return xs.filter(function (x) { if (!isIn(x)) return true; var k = dk(x), n = k ? pool2.get(k) || 0 : 0; if (n > 0) { pool2.set(k, n - 1); return false; } return true; });
  }
  /* 回傳 {months:{YYYY-MM:{plan,sew,cut,qc,needle,part,buy,fgIn,fgOut}}, fgMonths, errors, today}；每項 null＝沒有資料 */
  async function loadProd(months, opt) {
    opt = opt || {}; var today = opt.today || todayPP(), errors = [];
    months = (months || []).filter(function (m) { return /^\d{4}-\d{2}$/.test(m) && m + '-01' <= today; }).sort();
    var out = { months: {}, errors: errors, today: today, fgRead: [] }, tasks = [];
    function err(t) { return function (e) { errors.push(t + '：' + (e.message || e)); }; }
    months.forEach(function (m) {
      var o = out.months[m] = { plan: null, sew: null, cut: null, qc: null, needle: null, part: null, buy: null, fgIn: null, fgOut: null, fgOpen: null };
      tasks.push(function () { return bucket('prodplan', 'm:' + m).then(function (rs) { if (!rs) return; var a = rs.filter(function (r) { return r && !r.deleted && String(r.month || '').slice(0, 7) === m; }); if (a.length) o.plan = { q: a.reduce(function (s, r) { return s + (num(r.sewingQty) || num(r.orderQty) || 0); }, 0), n: a.length }; }).catch(err('排單 ' + m)); });
      tasks.push(function () { return bucket('sewing', 'm:' + m).then(function (rs) { if (!rs) return; var fut = 0, last = ''; var a = uniq(rs, function (r) { return r.id; }).filter(function (r) { var d = day(r.date); if (!d || d.slice(0, 7) !== m) return false; if (d > today) { fut++; return false; } if (d > last) last = d; return true; });
        if (!a.length) return; var days = {}; a.forEach(function (r) { days[r.date] = 1; });
        o.sew = { q: a.reduce(function (s, r) { return s + (num(r.pieces) || 0); }, 0), n: a.length, days: Object.keys(days).length, last: last, future: fut, att: a.reduce(function (s, r) { return s + (num(r.attendedMinutes) || 0); }, 0), prod: a.reduce(function (s, r) { return s + (num(r.producedMinutes) || 0); }, 0) }; }).catch(err('車縫 ' + m)); });
      tasks.push(function () { return bucket('cutting', 'm:' + m).then(function (rs) { if (!rs) return; var a = uniq(rs, function (r) { return r.id; }).filter(function (r) { var d = day(r.date); return d && d.slice(0, 7) === m && d <= today && cutDaily(r); }); if (a.length) o.cut = { q: a.reduce(function (s, r) { return s + (num(r.pieces) || 0); }, 0), n: a.length }; }).catch(err('裁剪 ' + m)); });
      tasks.push(function () { return bucket('qc', 'm:' + m).then(function (rs) { if (!rs) return; var a = uniq(rs.filter(function (r) { return r && !r._vrtEntity; }), function (r) { return r.id; }).filter(function (r) { var d = day(r.date); return d && d.slice(0, 7) === m && d <= today && (num(r.inspected) || 0) > 0; });
        if (a.length) { var ins = a.reduce(function (s, r) { return s + (num(r.inspected) || 0); }, 0), rej = a.reduce(function (s, r) { return s + (num(r.rejected) || 0); }, 0); o.qc = { ins: ins, rej: rej, n: a.length, rate: ins ? rej / ins * 100 : null }; } }).catch(err('Final QC ' + m)); });
      ['needle', 'part'].forEach(function (k) { tasks.push(function () { return bucket('spareparts', 'p:maint_' + k + '_' + m).then(function (rs) { if (!rs) return; var a = uniq(rs.map(function (r) { return r && r._vrtValue ? r._vrtValue : r; }), function (r) { return r.id; }).filter(function (r) { var d = day(r.date); return d && d.slice(0, 7) === m && d <= today; }); if (a.length) o[k] = { q: a.reduce(function (s, r) { return s + (num(r.qty) || 0); }, 0), n: a.length }; }).catch(err((k === 'needle' ? '換針 ' : '換零件 ') + m)); }); });
      tasks.push(function () { return bucket('spareparts', 'm:' + m).then(function (rs) { if (!rs) return; var tx = uniq(rs.filter(function (r) { return r && !r._vrtEntity; }), function (r) { return r.id; }), a = purchaseLines(tx).filter(function (x) { var d = day(x.date); return d && d.slice(0, 7) === m && d <= today; }); if (!a.length) return; var amt = 0, miss = 0; a.forEach(function (x) { var v = num(x.amount); if (v == null) { var q = num(x.qty), p = num(x.unitPrice); v = q != null && p != null ? q * p : null; } if (v == null) miss++; else amt += v; }); o.buy = { a: Math.round(amt * 100) / 100, n: a.length, missing: miss }; }).catch(err('零件採購 ' + m)); });
    });
    /* 成品：FG 每筆依第一個業務日期分區，入庫月與出貨月可能在不同區 → 讀最早月份到今天的每個月份區 */
    if (months.length) tasks.push(async function () {
      try {
        var man = dataOf(await jget(PROD + '?action=smartManifest&tool=fg')), keys = Object.keys((man && man.counts) || {}).filter(function (k) { var x = (k.match(/^m:(\d{4}-\d{2})$/) || [])[1]; return x && x >= months[0]; }).sort(), rows = [];
        await pool(keys.map(function (k) { return function () { return bucket('fg', k).then(function (rs) { if (rs) { rows = rows.concat(rs); out.fgRead.push(k); } }); }; }), 3);
        rows = uniq(rows, function (r) { return r.id; });
        /* 同 FG 頁 dedupFG：客戶|PO|自編單號|款|色|碼|SKU|箱|收貨日|出貨日|PCS 完全相同只算一次（重複匯入會有不同 id）；
           同一筆先入庫後補出貨日 → 舊的未出貨版本不再重算入庫 */
        var fk = function (r, ship) { return [r.customer, r.po, r.orderNo, r.styleNo, r.color, r.size, r.sku, r.carton, r.receiveDate, ship ? r.shipmentDate : '', r.pcs].map(function (v) { return v == null ? '' : String(v); }).join('|'); };
        var n0 = rows.length; rows = uniq(rows, function (r) { return fk(r, true); });
        var shipped = {}; rows.forEach(function (r) { if (day(r.shipmentDate)) shipped[fk(r, false)] = 1; });
        rows = rows.filter(function (r) { return day(r.shipmentDate) || !shipped[fk(r, false)]; });
        out.fgDup = n0 - rows.length;
        /* 同 FG 頁 isInbound：有自編單號／成衣類別／金額的才是入庫單；月初庫存報表（Monthly FG Stock Report as of …）
           沒有收貨日，匯入時被補成匯入當天 → 那是庫存快照，不是入庫，改當「期初成品」 */
        var isIn = function (r) { return !!(r.orderNo || r.garmentType || Number(r.amount) > 0); };
        var MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
        var asOf = function (src) { var x = String(src || '').match(/as of\s+([A-Za-z]{3})[a-z]*[-\s.\/]+(\d{1,2})[-\s.,\/]+(\d{4})/i); if (!x || !MON[x[1].toLowerCase()]) return ''; var mm = MON[x[1].toLowerCase()], dd = +x[2]; return x[3] + '-' + (mm < 10 ? '0' : '') + mm + '-' + (dd < 10 ? '0' : '') + dd; };
        var snaps = {}; out.fgStockRows = 0;
        rows.forEach(function (r) { if (isIn(r) || day(r.shipmentDate)) return; var a = asOf(r.src); if (!a) return; out.fgStockRows++; var msg = String(r.src).split('›')[0].trim(), imp = String(r.importedAt || r.receiveDate || '').slice(0, 10);
          var s = snaps[msg] || (snaps[msg] = { asOf: a, imports: {} }); var b = s.imports[imp] || (s.imports[imp] = { q: 0, n: 0 }); b.q += num(r.pcs) || 0; b.n++; });
        /* 每份報表只取最後一次匯入，避免同一份報表匯入兩次 */
        var opening = {}; Object.keys(snaps).forEach(function (k) { var s = snaps[k], last = Object.keys(s.imports).sort().pop(), b = s.imports[last]; var d = s.asOf, m = d.slice(0, 7);
          if (+d.slice(8) > 3) { var dt = new Date(d + 'T00:00:00Z'); if (dt.getUTCDate() >= 28) { var nx = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 1)); if ((nx - dt) / 864e5 <= 1) m = nx.toISOString().slice(0, 7); else return; } else return; }
          var o = opening[m] || (opening[m] = { q: 0, n: 0, asOf: d, reports: 0 }); o.q += b.q; o.n += b.n; o.reports++; });
        months.forEach(function (m) { var o = out.months[m], inn = 0, ni = 0, sh = 0, ns = 0; rows.forEach(function (r) { var p = num(r.pcs) || 0, rd = day(r.receiveDate), sd = day(r.shipmentDate); if (isIn(r) && rd && rd.slice(0, 7) === m && rd <= today) { inn += p; ni++; } if (sd && sd.slice(0, 7) === m && sd <= today) { sh += p; ns++; } }); if (ni) o.fgIn = { q: inn, n: ni }; if (ns) o.fgOut = { q: sh, n: ns }; if (opening[m]) o.fgOpen = opening[m]; });
      } catch (e) { errors.push('成品 FG：' + (e.message || e)); }
    });
    await pool(tasks, 4);
    return out;
  }
  /* HRA-PAY 薪資（只讀 GET）：每月 m:YYYY-MM:p0..p7，每列一位員工的實發明細。只取合計，不留個人資料。
     加班 = col30 加班/假日合計（平日加班、夜間加班、週日、假日、夜班）；獎金 = col24；獎勵金 col13、達標 col11 另列。
     特別加班（hrpay_ot_bonus type=special）是另發現金的另一張表，不在薪資表裡；畫面把兩者相加當加班費，沒有重疊。 */
  var HRPAY = 'https://script.google.com/macros/s/AKfycbwmmRduvOe5RdnR_iALwEIi_6lQaTq4SXH88jmoIjiHwTsTrW5qnlPTr8PSmOT7C2rdGg/exec';
  function hrCls(d) { d = String(d || '').toLowerCase().replace(/[​\s]+/g, ' ').trim();
    if (/clean|guard|secur|driver|admin|nurse|doctor|export|lab office|^pc$|account|\bhr\b|cook|canteen|office|gardener|import|purchas|merchand|electric/.test(d)) return 'OFF';
    if (/line|sample|supervisor garment|supervisor napkin|training|service in garment|maker|sewer|sewing/.test(d) && !/machin|mechanic/.test(d)) return 'DL'; return 'IDL'; }
  async function loadHra(months) {
    var errors = [], out = { months: {}, errors: errors };
    months = (months || []).filter(function (m) { return /^\d{4}-\d{2}$/.test(m); }).sort();
    if (!months.length) return out;
    var man, sp;
    try { man = dataOf(await jget(HRPAY + '?action=smartManifest&tool=hrpay_payroll')); } catch (e) { errors.push('HRA-PAY 薪資：' + (e.message || e)); return out; }
    try { sp = dataOf(await jget(HRPAY + '?action=smartManifest&tool=hrpay_ot_bonus')); } catch (e) { sp = null; }
    var keys = Object.keys((man && man.counts) || {}), tasks = [];
    months.forEach(function (m) {
      var ks = keys.filter(function (k) { return new RegExp('^m:' + m + ':p\\d+$').test(k); }).sort();
      var o = out.months[m] = { pay: null, special: null };
      if (ks.length) tasks.push(async function () {
        var rows = [];
        try { await pool(ks.map(function (k) { return function () { return bucket('hrpay_payroll', k, HRPAY).then(function (rs) { if (rs) rows = rows.concat(rs); }); }; }), 3); }
        catch (e) { errors.push('HRA-PAY 薪資 ' + m + '：' + (e.message || e)); return; }
        var seen = {}, a = { staff: 0, ot: 0, otN: 0, bonus: 0, bonusN: 0, incentive: 0, achieve: 0, otBy: { DL: 0, IDL: 0, OFF: 0 }, ids: [], joinN: 0, joinKnown: 0, nssfN: 0 };
        rows.forEach(function (rec) { var r = rec && rec.row; if (!rec || rec.deleted || !r || r.id == null || rec.kind && rec.kind !== 'payroll') return; var id = String(r.id); if (seen[id]) return; seen[id] = 1; a.staff++; a.ids.push(id); var jy = joinYm(r); if (jy) { a.joinKnown++; if (jy === m) a.joinN++; } if ((num(r.nssf) || 0) > 0) a.nssfN++;
          var ot = num(r.otTotal); if (ot == null) ot = (num(r.nightWork) || 0) + (num(r.holidayPay) || 0) + (num(r.regOT) || 0) + (num(r.nightOT) || 0) + (num(r.sundayPay) || 0);
          if (ot) { a.ot += ot; a.otN++; a.otBy[hrCls(r.dept)] += ot; }
          var b = num(r.bonus) || 0; if (b) { a.bonus += b; a.bonusN++; } a.incentive += num(r.incentive) || 0; a.achieve += num(r.achieve) || 0; });
        if (a.staff) { ['ot', 'bonus', 'incentive', 'achieve'].forEach(function (k) { a[k] = Math.round(a[k] * 100) / 100; }); Object.keys(a.otBy).forEach(function (k) { a.otBy[k] = Math.round(a.otBy[k]); }); o.pay = a; }
      });
      if (sp && sp.counts && sp.counts['m:' + m]) tasks.push(function () { return bucket('hrpay_ot_bonus', 'm:' + m, HRPAY).then(function (rs) {
        var a = uniq((rs || []).filter(function (r) { return r && r.type === 'special' && String(r.year) + '-' + ('0' + r.month).slice(-2) === m; }), function (r) { return r._syncId; });
        if (a.length) o.special = { a: Math.round(a.reduce(function (s, r) { return s + (num(r.expense) || 0); }, 0) * 100) / 100, h: a.reduce(function (s, r) { return s + (num(r.hour) || 0); }, 0), n: a.length }; }).catch(function (e) { errors.push('特別加班 ' + m + '：' + (e.message || e)); }); });
    });
    await pool(tasks, 2);
    return out;
  }
  /* 到職日：薪資表 Excel 格子標「到職日期 / Join date」，Excel 日期序號 */
  function joinYm(r) {
    var v = r && (r.joinDate || r.join_date), c = r && r._excel && r._excel.cells;
    if (v == null && c) Object.keys(c).some(function (k) { var x = c[k]; if (x && /join date|到職日期/i.test(String(x.label || ''))) { v = x.v; return true; } return false; });
    if (v == null || v === '') return null;
    if (typeof v === 'number' || /^\d{5}(\.\d+)?$/.test(String(v))) { var n = +v; if (n < 20000 || n > 80000) return null; return new Date((n - 25569) * 864e5).toISOString().slice(0, 7); }
    var t = String(v).match(/^(\d{4})[-/](\d{1,2})/); return t ? t[1] + '-' + ('0' + t[2]).slice(-2) : null;
  }
  function addMonth(m, d) { var y = +m.slice(0, 4), mo = +m.slice(5, 7) - 1 + d, x = new Date(Date.UTC(y, mo, 1)); return x.toISOString().slice(0, 7); }


  /* ── GA-EXP 燃油管理（發電機／叉車／司機車輛）── */
  function hoursOf(v) {
    var t = String(v == null ? '' : v).trim(), m = t.match(/^(\d+):([0-5]\d)(?::([0-5]\d))?$/);
    if (m) return +m[1] + (+m[2]) / 60 + (m[3] ? +m[3] / 3600 : 0);
    var n = num(t); return n != null && n >= 0 ? n : null;
  }
  /* 司機車輛分交通車／公司車：GA-EXP 燃油沒有車種欄，先看車牌、再看司機名（不分大小寫）。
     依 2026-12 雲端資料：交通車 2X-5804 Sok、2R-4306 Heang、2Z-4901 Hong；公司車 2CL-4937／2A-7681 Tola、2C-2458 Sarun。
     對不上的歸「未分類」，畫面另外列出，不硬塞。 */
  var BUS_PLATES = { '2X5804': 1, '2R4306': 1, '2R4308': 1, '2Z4901': 1 }, CAR_PLATES = { '2CL4937': 1, '2A7681': 1, '2C2458': 1 };
  var BUS_DRIVERS = { sok: 1, heang: 1, hong: 1 }, CAR_DRIVERS = { tola: 1, sarun: 1 };
  function plateKey(p) { return String(p == null ? '' : p).toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function vehicleKind(r) {
    var p = plateKey(r.plate); if (BUS_PLATES[p]) return 'bus'; if (CAR_PLATES[p]) return 'car';
    var d = low(r.driver).trim().split(/\s+/)[0]; if (BUS_DRIVERS[d]) return 'bus'; if (CAR_DRIVERS[d]) return 'car'; return 'unk';
  }
  function aggFuel(records, months, today) {
    var want = {}, out = {}, seen = {}, future = 0, transport = 0;
    months.forEach(function (m) { want[m] = 1; });
    (records || []).forEach(function (r) {
      if (!r || r.deleted || r._deleted || !/^\d{4}-\d{2}-\d{2}$/.test(r.date || '')) return;
      var cat = r.cat; if (cat !== 'generator' && cat !== 'forklift' && cat !== 'driver') return;
      if (/^Transport:/i.test(r.remarks || '')) { transport++; return; }
      var l = num(r.liters); if (!(l > 0)) return;
      var id = r.id || [cat, r.date, r.machine || r.forklift || r.plate || '', l].join('|'); if (seen[id]) return; seen[id] = 1;
      if (r.date > today) { future++; return; }
      var m = r.date.slice(0, 7); if (!want[m]) return;
      var o = out[m] || (out[m] = { gen: null, fork: null, drv: null, bus: null, car: null, unk: null }), k = cat === 'generator' ? 'gen' : cat === 'forklift' ? 'fork' : 'drv';
      var x = o[k] || (o[k] = { q: 0, n: 0, h: 0, hn: 0 });
      x.q += l; x.n++;
      if (k === 'gen') { var h = hoursOf(r.hours); if (h != null && h > 0) { x.h += h; x.hn++; } }
      if (k === 'drv') {
        var v = vehicleKind(r), y = o[v] || (o[v] = { q: 0, n: 0, km: 0, kmn: 0, plates: {} }), km = num(r.km);
        y.q += l; y.n++; if (km > 0) { y.km += km; y.kmn++; }
        var pl = plateKey(r.plate) || low(r.driver).trim() || '?'; y.plates[pl] = (y.plates[pl] || 0) + l;
      }
    });
    return { months: out, future: future, transport: transport };
  }
  async function loadFuel(months) {
    var today = todayPP(), errors = [], recs = [];
    try { var d = dataOf(await jget(GAEXP + '?action=mobilityRead&module=fuel&lite=1')); recs = Array.isArray(d.records) ? d.records : []; }
    catch (e) { errors.push('GA-EXP 燃油：' + (e.message || e)); }
    var a = aggFuel(recs, months, today);
    return { months: a.months, future: a.future, transport: a.transport, total: recs.length, errors: errors, today: today };
  }
  /* ── GASCheck EHS 廢棄物收運（只讀 GET smartManifest／smartBucket，回傳不包 data）──
     一筆 gate／waste 紀錄 = 一趟（同 EHS 頁「收料趟數」）。內部回收（internal/recycle）是場內秤重，不算清運趟。 */
  var EHS = 'https://script.google.com/macros/s/AKfycbzRsf_DuYJu0kXxqefR8qbLWhO7uz2flCY7jkPQQ73ZMwptcHDwrtJnhBQFwxG_EM3v/exec';
  function aggWaste(records, today) {
    var seen = {}, out = { n: 0, kg: 0, sup: {}, last: '', future: 0, recycleKg: 0, recycleN: 0 };
    (records || []).forEach(function (r) {
      if (!r || r.deleted || r._deleted) return; var d = day(r.date); if (!d) return;
      var waste = r.sourceType === 'waste' || r.module === 'gate', rec = !waste && (r.module === 'internal' || r.sourceType === 'recycle');
      if (!waste && !rec) return;
      var id = r.id || [d, r.supplier, r.weight_kg, r.total_kg, r.time_in].join('|'); if (seen[id]) return; seen[id] = 1;
      if (d > today) { out.future++; return; }
      if (rec) { out.recycleN++; out.recycleKg += num(r.total_kg) || num(r.weight_kg) || 0; return; }
      var kg = num(r.weight_kg) || 0, s = String(r.supplier || '—').trim() || '—';
      out.n++; out.kg += kg; if (d > out.last) out.last = d;
      var x = out.sup[s] || (out.sup[s] = { n: 0, kg: 0 }); x.n++; x.kg += kg;
    });
    return out;
  }
  async function loadEhs(months) {
    var today = todayPP(), errors = [], out = { months: {}, errors: errors, today: today, has: {} };
    months = (months || []).filter(function (m) { return /^\d{4}-\d{2}$/.test(m) && m + '-01' <= today; }).sort();
    var man;
    try { man = dataOf(await jget(EHS + '?action=smartManifest&tool=ehs')); } catch (e) { errors.push('GASCheck EHS：' + (e.message || e)); return out; }
    var hs = (man && man.hashes) || {};
    Object.keys(hs).forEach(function (k) { var m = (k.match(/^m:(\d{4}-\d{2})/) || [])[1]; if (m) out.has[m] = 1; });
    await pool(months.map(function (m) { return function () {
      var ks = Object.keys(hs).filter(function (k) { return k === 'm:' + m || k.indexOf('m:' + m + '~') === 0; });
      if (!ks.length) return Promise.resolve();
      var rows = [];
      return pool(ks.map(function (k) { return function () { return bucket('ehs', k, EHS).then(function (rs) { if (rs) rows = rows.concat(rs); }); }; }), 2)
        .then(function () { var a = aggWaste(rows.filter(function (r) { return day(r && r.date).slice(0, 7) === m; }), today); out.months[m] = a; })
        .catch(function (e) { errors.push('EHS ' + m + '：' + (e.message || e)); });
    }; }), 3);
    return out;
  }

  /* ── SEC 通勤交通（只讀 GET smartManifest／smartBucket，回傳包在 data）──
     car = 公司車派遣（趟、公里、司機、車牌）；shuttle = 員工交通車每日每車上下班載客。bucket 夾帶機車照片很重，
     只讀選定月份，每個 bucket 只留需要的欄位，用 bucket hash 存在本機，hash 沒變就不再下載。 */
  var SEC = 'https://script.google.com/macros/s/AKfycbyxBN_t2AfxTPQ3AYdt7Jxl3pNiJV17H1T0pub4SR8GBgDH47WnDn9JF556KSxUiIU-/exec';
  function secSlim(rs) {
    var car = [], sh = [];
    (rs || []).forEach(function (r) {
      if (!r || r._deleted || r.deleted) return; var d = day(r.date); if (!d) return;
      if (r._k === 'car') car.push([r.id || '', d, plateKey(r.plate), String(r.driver || '').trim(), num(r.km) || 0]);
      else if (r._k === 'shuttle' && !r.monthly) sh.push([r.id || '', d, plateKey(r.plate), String(r.driver || '').trim(), num(r.am) || 0, num(r.pm) || 0]);
    });
    return { car: car, sh: sh };
  }
  function aggSec(slims, month, today) {
    var seen = {}, car = { n: 0, km: 0, kmMiss: 0, drivers: {}, plates: {} }, sh = { rows: 0, days: {}, am: 0, pm: 0, plates: {} }, future = 0;
    slims.forEach(function (s) {
      (s.car || []).forEach(function (x) { var k = 'c|' + (x[0] || x.join('|')); if (seen[k]) return; seen[k] = 1; if (x[1].slice(0, 7) !== month) return; if (x[1] > today) { future++; return; }
        car.n++; if (x[4] > 0) car.km += x[4]; else car.kmMiss++; if (x[3]) car.drivers[x[3].toLowerCase()] = 1; var p = x[2] || '?'; var y = car.plates[p] || (car.plates[p] = { n: 0, km: 0 }); y.n++; y.km += x[4] || 0; });
      (s.sh || []).forEach(function (x) { var k = 's|' + (x[0] || x.join('|')); if (seen[k]) return; seen[k] = 1; if (x[1].slice(0, 7) !== month) return; if (x[1] > today) { future++; return; }
        if (!(x[4] || x[5])) return; sh.rows++; sh.days[x[1]] = 1; sh.am += x[4]; sh.pm += x[5]; var p = x[2] || '?'; sh.plates[p] = (sh.plates[p] || 0) + 1; });
    });
    car.drivers = Object.keys(car.drivers).length; sh.days = Object.keys(sh.days).length;
    return { car: car, shuttle: sh, future: future };
  }
  async function loadSec(month) {
    var today = todayPP(), errors = [], out = { month: month, errors: errors, today: today, data: null, buckets: 0, cached: 0 };
    if (!/^\d{4}-\d{2}$/.test(month || '') || month + '-01' > today) return out;
    var man;
    try { man = dataOf(await jget(SEC + '?action=smartManifest&tool=commute')); } catch (e) { errors.push('SEC 通勤交通：' + (e.message || e)); return out; }
    var hs = (man && man.hashes) || {}, ks = Object.keys(hs).filter(function (k) { return k === 'm:' + month || k.indexOf('m:' + month + '~') === 0; }).sort(), slims = [];
    out.buckets = ks.length; out.updatedAt = man && man.updatedAt;
    if (!ks.length) return out;
    var ls = null; try { ls = g.localStorage; } catch (e) { ls = null; }
    await pool(ks.map(function (k) { return function () {
      var ck = 'vrt_sec_slim_v1|' + k + '|' + hs[k];
      if (ls) { try { var c = JSON.parse(ls.getItem(ck) || 'null'); if (c && c.car) { slims.push(c); out.cached++; return Promise.resolve(); } } catch (e) { } }
      return bucket('commute', k, SEC).then(function (rs) { var s = secSlim(rs); slims.push(s);
        if (ls) { try { Object.keys(ls).filter(function (x) { return x.indexOf('vrt_sec_slim_v1|' + k + '|') === 0; }).forEach(function (x) { ls.removeItem(x); }); ls.setItem(ck, JSON.stringify(s)); } catch (e) { } } })
        .catch(function (e) { errors.push('SEC ' + k + '：' + (e.message || e)); });
    }; }), 3);
    if (slims.length) out.data = aggSec(slims, month, today);
    if (slims.length < ks.length) out.partial = true;
    return out;
  }

  /* ── 期初在製品（WIP）推算：PROD 裁剪減車縫，只讀 ──
     月初 WIP ≈ 前 N 個月內有裁剪的每張 PO：Σ max(0, 累計裁剪 − 累計車縫產出)。PO 用大寫去空白比對，
     車縫 PO 對不到時用最長的裁剪 PO 前綴（例 672501 → 6725）。SAMPLE 單、Summary／週報列不算。
     窗口外更早裁的布、裁剪損耗都不在內，所以是「推算」，不是盤點數。 */
  function poKey(v) { return String(v == null ? '' : v).toUpperCase().replace(/\s+/g, ''); }
  function wipCalc(cutRows, sewRows, before) {
    var cut = {}, sew = {}, cutN = 0, sewN = 0, sample = 0;
    uniq(cutRows, function (r) { return r.id; }).forEach(function (r) { var d = day(r.date); if (!d || d >= before || !cutDaily(r)) return; var p = poKey(r.po); if (!p) return; if (/SAMPLE/.test(p)) { sample++; return; } cut[p] = (cut[p] || 0) + (num(r.pieces) || 0); cutN++; });
    var cps = Object.keys(cut).sort(function (a, b) { return b.length - a.length; }), unmatched = 0, unmatchedQ = 0;
    uniq(sewRows, function (r) { return r.id; }).forEach(function (r) { var d = day(r.date); if (!d || d >= before) return; var q = num(r.pieces) || 0; if (!(q > 0) || /^(Weekly Report|Monthly Summary|Summary)$/.test(String(r.lineNo || '')) || r.src === 'summary') return;
      var p = poKey(r.po); if (!p || /SAMPLE/.test(p)) return;
      if (!cut[p]) { var hit = null; for (var i = 0; i < cps.length; i++) { if (cps[i].length >= 4 && p.indexOf(cps[i]) === 0) { hit = cps[i]; break; } } if (!hit) { unmatched++; unmatchedQ += q; return; } p = hit; }
      sew[p] = (sew[p] || 0) + q; sewN++; });
    var w = 0, open = 0, over = 0;
    Object.keys(cut).forEach(function (p) { var x = cut[p] - (sew[p] || 0); if (x > 0) { w += x; open++; } else if (x < 0) over++; });
    return { q: w, pos: Object.keys(cut).length, open: open, over: over, cutN: cutN, sewN: sewN, unmatched: unmatched, unmatchedQ: unmatchedQ, sample: sample };
  }
  async function loadWip(month, back) {
    var errors = [], out = { month: month, errors: errors, months: [], missing: [] }; back = back || 4;
    if (!/^\d{4}-\d{2}$/.test(month || '')) return out;
    var ms = []; for (var i = back; i >= 1; i--) ms.push(addMonth(month, -i)); out.months = ms;
    var cutR = [], sewR = [], tasks = [];
    ms.forEach(function (m) {
      tasks.push(function () { return bucket('cutting', 'm:' + m).then(function (rs) { if (rs) cutR = cutR.concat(rs); else out.missing.push('裁剪 ' + m); }).catch(function (e) { errors.push('裁剪 ' + m + '：' + (e.message || e)); }); });
      tasks.push(function () { return bucket('sewing', 'm:' + m).then(function (rs) { if (rs) sewR = sewR.concat(rs); else out.missing.push('車縫 ' + m); }).catch(function (e) { errors.push('車縫 ' + m + '：' + (e.message || e)); }); });
    });
    await pool(tasks, 4);
    if (!errors.length && cutR.length) out.wip = wipCalc(cutR, sewR, month + '-01');
    return out;
  }

  g.VRTDETAIL = { load: load, loadProd: loadProd, loadHra: loadHra, loadFuel: loadFuel, loadEhs: loadEhs, loadSec: loadSec, loadWip: loadWip, _agg: { joinYm: joinYm, aggWaste: aggWaste, secSlim: secSlim, aggSec: aggSec, wipCalc: wipCalc, vehicleKind: vehicleKind, aggFuel: aggFuel, hoursOf: hoursOf, purchaseLines: purchaseLines, aggExpense: aggExpense, aggWater: aggWater, dieselRows: dieselRows, median: median } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
