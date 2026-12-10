/* vrt-detail-actuals.js v1.0（2026-12-11）
   「預算與實績分析」→ 手動精算（數量 × 單價）用的細項實績讀取。只讀、不寫任何平台資料。
   來源（都是各平台既有的雲端讀取，沒有新後端）：
   ・GA-EXP 一般費用（smartBucket tool=expense, m:YYYY-MM:general）：工廠電費度數、工廠城市水、宿舍水電、耗材、診所藥費
   ・GA-EXP PROFILES_DB（profilesLoad, key fuel:genRefill）：發電機柴油進油
   ・GAS 巡檢 水桶（smartBucket tool=waterdrum, m:YYYY-MM）：飲用水桶數與金額
   規則：沒有資料就是「沒有」（null），不當 0；登記不齊的月份不拿來當歷史基準；同一列從不同 Excel 版本重複匯入只算一次；
   日期在今天之後的紀錄不算實績。 */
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
    var seen = {}, dup = 0, skipped = 0, future = 0, unknownArea = 0, o = { power: { q: 0, a: 0, n: 0, qn: 0 }, water: { q: 0, a: 0, n: 0, qn: 0 }, dorm_power: { q: 0, a: 0, n: 0, qn: 0 }, dorm_water: { q: 0, a: 0, n: 0, qn: 0 }, sup: { a: 0, n: 0 }, drug: { a: 0, n: 0 }, drinkwater: { a: 0, n: 0 } };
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
  function addMonth(m, d) { var y = +m.slice(0, 4), mo = +m.slice(5, 7) - 1 + d, x = new Date(Date.UTC(y, mo, 1)); return x.toISOString().slice(0, 7); }

  g.VRTDETAIL = { load: load, _agg: { aggExpense: aggExpense, aggWater: aggWater, dieselRows: dieselRows, median: median } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
