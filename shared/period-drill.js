/* VRT period-drill v1.3 (2026-12-14: 按鈕跟語言切換) v1.2 (2026-12-14: 不加總期初/剩餘/結存欄；多數是 0 的欄不優先) v1.0 (2026-12-02)  https://saintdou-weng.github.io/ac-admin/shared/period-drill.js
   Paul 第 9 項：所有分頁的月／年都要像車縫、上下櫃那樣——按月份卡會列出明細，三層以上，有列表、歷史、圖表，可以連續往下滑。
   一個檔給所有平台（由 swipe-tabs.js 自動帶進來）：
   - 找畫面上有「日期」欄的表格，在表格上方加一顆小按鈕「📅 月／年明細」；
   - 按下去：第 1 層＝年份＋每月卡片（筆數、合計、長條圖）→ 第 2 層＝那個月每天（圖＋列表）→ 第 3 層＝那天的每一筆 → 「↗ 開原本的」回到頁面自己的卡片；
   - 月份那層往下滑會接著出現前一個月，不用一直按返回；
   - 只讀畫面上的表格，不改資料、不存東西、不刪東西。
   關閉：網址加 ?pd=off，或在元素上加 data-nopd。 */
(function (w, d) {
  'use strict';
  if (w.VRTPeriodDrill || /[?&]pd=off/.test(location.search)) return;
  var LG = function () { var l = (d.documentElement.lang || '') + ' ' + (localStorage.getItem('lang') || localStorage.getItem('ac_lang') || ''); return /km/.test(l) ? 'km' : /en/i.test(l) && !/zh/.test(l) ? 'en' : 'zh'; };
  var T = function (zh, en, km) { var l = LG(); return l === 'en' ? en : l === 'km' ? (km || en) : zh; };
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function parseDate(t) {
    t = String(t || '').trim(); if (!t) return '';
    var m = t.match(/(20\d\d)[-/.年](\d{1,2})[-/.月](\d{1,2})/); if (m) return ok(+m[1], +m[2], +m[3]);
    m = t.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](20\d\d)\b/); if (m) return +m[2] > 12 ? ok(+m[3], +m[1], +m[2]) : ok(+m[3], +m[2], +m[1]); /* dd/mm/yyyy (Cambodia) */
    m = t.match(/\b(\d{1,2})[- ]([A-Za-z]{3})[a-z]*[- ,]+(20\d\d)\b/); if (m && MON[m[2].toLowerCase()]) return ok(+m[3], MON[m[2].toLowerCase()], +m[1]);
    return '';
  }
  function ok(y, mo, da) { return mo >= 1 && mo <= 12 && da >= 1 && da <= 31 ? y + '-' + pad(mo) + '-' + pad(da) : ''; }
  function num(t) { t = String(t || '').replace(/[,$៛\s]/g, '').replace(/[%]$/, ''); if (!/^-?\d+(\.\d+)?$/.test(t)) return null; var v = +t; return isFinite(v) ? v : null; }
  function cellsOf(tr) { return [].slice.call(tr.children).filter(function (c) { return /^(TD|TH)$/.test(c.tagName); }); }
  function txt(c) { return (c && (c.innerText || c.textContent) || '').replace(/\s+/g, ' ').trim(); }
  function headOf(tb) {
    var h = tb.tHead && tb.tHead.rows.length ? tb.tHead.rows[tb.tHead.rows.length - 1] : null;
    if (!h) { var f = tb.rows[0]; if (f && cellsOf(f).every(function (c) { return c.tagName === 'TH'; })) h = f; }
    return h ? cellsOf(h).map(txt) : [];
  }
  function bodyRows(tb) { var out = []; [].forEach.call(tb.tBodies.length ? tb.tBodies : [tb], function (b) { [].forEach.call(b.rows, function (r) { if (r.parentNode.tagName !== 'THEAD' && cellsOf(r).some(function (c) { return c.tagName === 'TD'; })) out.push(r); }); }); return out; }
  function analyse(tb) {
    var rows = bodyRows(tb); if (rows.length < 3) return null;
    var head = headOf(tb), sample = rows.slice(0, 40), ncol = Math.max.apply(null, sample.map(function (r) { return cellsOf(r).length; }));
    if (ncol < 2) return null;
    var best = -1, bestHit = 0;
    for (var c = 0; c < ncol; c++) {
      var hit = 0; sample.forEach(function (r) { if (parseDate(txt(cellsOf(r)[c]))) hit++; });
      var bonus = /日期|date|ថ្ងៃ|day|time|時間/i.test(head[c] || '') ? 2 : 0;
      if (hit + bonus > bestHit) { bestHit = hit + bonus; best = c; }
    }
    if (best < 0 || bestHit < Math.max(3, sample.length * 0.6)) return null;
    var vcol = -1, vscore = 0;
    for (c = 0; c < ncol; c++) {
      if (c === best) continue;
      var n = 0, nz = 0; sample.forEach(function (r) { var v = num(txt(cellsOf(r)[c])); if (v != null) { n++; if (v) nz++; } });
      var hd = head[c] || '';
      if (/^(#|no\.?|序|id|工號|編號|電話|phone|tel)$/i.test(hd) || /工號|編號|ID\b|電話|phone|序號/i.test(hd)) continue;
      var sc = (n + nz) / 2 / sample.length + (/金額|amount|total|合計|總|費|cost|price|qty|數量|人數|count|\$|usd|km|里程|時數|hours|收到|發出|入庫|出庫|產量|件數|pcs|received|issued/i.test(hd) ? 0.6 : 0);
      /* 2026-12-14 I60：期初、剩餘、結存這類「餘額」欄加總沒有意義，不拿來當合計 */
      if (/期初|剩餘|結存|餘額|庫存量|balance|opening|remain|on ?hand/i.test(hd)) sc -= 1;
      if (n >= sample.length * 0.6 && sc > vscore) { vscore = sc; vcol = c; }
    }
    return { dcol: best, vcol: vcol, head: head, ncol: ncol };
  }
  /* ---------- drawer ---------- */
  var CSS = '.pd-btn{display:inline-flex;align-items:center;gap:4px;border:1px solid rgba(79,70,229,.35);background:rgba(238,242,255,.9);color:#3730a3;border-radius:999px;padding:3px 10px;font:600 12px system-ui,sans-serif;cursor:pointer;margin:4px 0}' +
    '.pd-bar{display:flex;justify-content:flex-end}' +
    '.pd-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(2,6,23,.5);display:flex;align-items:flex-end;justify-content:center;font-family:system-ui,"Microsoft JhengHei",sans-serif}' +
    '.pd-box{background:#f8fafc;color:#0f172a;width:min(860px,100%);max-height:92vh;border-radius:16px 16px 0 0;display:flex;flex-direction:column;box-shadow:0 -10px 40px rgba(0,0,0,.3)}' +
    '@media(min-width:760px){.pd-ov{align-items:center}.pd-box{border-radius:16px}}' +
    '.pd-hd{display:flex;gap:6px;align-items:center;padding:10px 12px;border-bottom:1px solid #e2e8f0}.pd-hd b{flex:1;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.pd-hd button,.pd-bc button{border:1px solid #cbd5e1;background:#fff;border-radius:9px;padding:5px 10px;font:inherit;cursor:pointer;color:#0f172a}' +
    '.pd-bc{overflow:auto;padding:10px 12px 24px}.pd-note{font-size:12px;color:#64748b;margin:2px 0 8px}' +
    '.pd-yrs{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px}.pd-yrs button.on{background:#4f46e5;color:#fff;border-color:#4f46e5}' +
    '.pd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:7px}' +
    '.pd-card{background:#fff;border:1.5px solid #e2e8f0;border-radius:12px;padding:8px 10px;cursor:pointer;text-align:left}.pd-card:hover{border-color:#4f46e5}.pd-card b{display:block;font-size:13px;color:#3730a3}.pd-card .v{font-size:19px;font-weight:800}.pd-card small{color:#64748b;font-size:11px}' +
    '.pd-ch{display:flex;align-items:flex-end;gap:2px;height:90px;border-bottom:1px solid #cbd5e1;margin:6px 0 10px}.pd-ch i{flex:1;background:#6366f1;border-radius:3px 3px 0 0;min-height:2px;cursor:pointer;position:relative}.pd-ch i:hover{background:#4338ca}' +
    '.pd-tw{overflow:auto;max-height:46vh;border:1px solid #e2e8f0;border-radius:10px;background:#fff}.pd-tw table{border-collapse:collapse;width:100%;font-size:12.5px}.pd-tw th,.pd-tw td{border-bottom:1px solid #eef2f7;padding:6px 8px;text-align:left;white-space:nowrap}.pd-tw th{background:#f1f5f9;position:sticky;top:0}' +
    '.pd-tw tr.go{cursor:pointer}.pd-tw tr.go:hover td{background:#eef2ff}' +
    '.pd-sec{border-bottom:2px dashed #cbd5e1;padding-bottom:12px;margin-bottom:12px}.pd-sh{font-weight:800;color:#4f46e5;margin:6px 0}' +
    '[data-theme=dark] .pd-box,.dark .pd-box{background:#0f172a;color:#e2e8f0}[data-theme=dark] .pd-card,[data-theme=dark] .pd-tw,[data-theme=dark] .pd-hd button,[data-theme=dark] .pd-bc button{background:#1e293b;color:#e2e8f0;border-color:#334155}[data-theme=dark] .pd-tw th{background:#1e293b}';
  function css() { if (d.getElementById('pd-css')) return; var s = d.createElement('style'); s.id = 'pd-css'; s.textContent = CSS; (d.head || d.documentElement).appendChild(s); }
  function fmt(v) { return v == null ? '' : Math.abs(v) >= 100 ? Math.round(v).toLocaleString('en-US') : (Math.round(v * 100) / 100).toLocaleString('en-US'); }
  function collect(tb, A) {
    return bodyRows(tb).map(function (r) { var cs = cellsOf(r); var dt = parseDate(txt(cs[A.dcol])); if (!dt) return null; return { d: dt, v: A.vcol >= 0 ? num(txt(cs[A.vcol])) : null, cells: cs.map(txt), tr: r }; }).filter(Boolean)
      .sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
  }
  function group(rows, len) { var m = {}; rows.forEach(function (r) { var k = r.d.slice(0, len); (m[k] = m[k] || []).push(r); }); return m; }
  function sum(a) { var s = 0, n = 0; a.forEach(function (r) { if (r.v != null) { s += r.v; n++; } }); return n ? s : null; }
  function chart(keys, M, onPick) {
    var vals = keys.map(function (k) { var s = sum(M[k]); return s != null ? s : M[k].length; }), mx = Math.max.apply(null, vals.concat([1]));
    var h = '<div class="pd-ch">' + keys.map(function (k, i) { return '<i data-k="' + k + '" title="' + k + ' · ' + fmt(vals[i]) + '" style="height:' + Math.max(2, vals[i] / mx * 100) + '%"></i>'; }).join('') + '</div>';
    return h;
  }
  function open(tb, A) {
    css();
    var rows = collect(tb, A); if (!rows.length) return;
    var vh = A.vcol >= 0 ? (A.head[A.vcol] || T('合計', 'Total', 'សរុប')) : '';
    var ov = d.createElement('div'); ov.className = 'pd-ov'; ov.setAttribute('data-noswipe', '');
    ov.innerHTML = '<div class="pd-box"><div class="pd-hd"><button data-a="back" style="display:none">↩</button><b></b><button data-a="x">✕</button></div><div class="pd-bc"></div></div>';
    d.body.appendChild(ov);
    var bc = ov.querySelector('.pd-bc'), hb = ov.querySelector('.pd-hd b'), back = ov.querySelector('[data-a=back]'), stack = [];
    function close() { ov.remove(); d.removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') { if (stack.length > 1) pop(); else close(); } }
    d.addEventListener('keydown', esc);
    ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('[data-a=x]')) close(); else if (e.target.closest('[data-a=back]')) pop(); });
    function push(fn) { stack.push(fn); fn(); back.style.display = stack.length > 1 ? '' : 'none'; bc.scrollTop = 0; }
    function pop() { stack.pop(); var f = stack[stack.length - 1]; if (f) f(); back.style.display = stack.length > 1 ? '' : 'none'; bc.onscroll = null; }
    var Y = group(rows, 4), years = Object.keys(Y).sort().reverse(), curY = years[0];
    function listTable(rs, withDate) {
      return '<div class="pd-tw"><table><tr>' + A.head.map(function (h) { return '<th>' + E(h) + '</th>'; }).join('') + (A.head.length ? '' : rows[0].cells.map(function (_, i) { return '<th>' + (i + 1) + '</th>'; }).join('')) + '</tr>' +
        rs.map(function (r) { var i = rows.indexOf(r); return '<tr class="go" data-i="' + i + '">' + r.cells.map(function (c) { return '<td>' + E(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
    }
    function bindRows(el) { el.querySelectorAll('tr.go').forEach(function (tr) { tr.onclick = function () { var r = rows[+tr.dataset.i]; push(function () { L4(r); }); }; }); }
    function L1() {
      bc.onscroll = null;
      var M = group(Y[curY], 7), ms = Object.keys(M).sort();
      hb.textContent = '📅 ' + curY + ' · ' + T('每月', 'By month', 'តាមខែ');
      bc.innerHTML = '<div class="pd-note">' + T('以目前表格上的 ', 'From the ', 'ពី ') + rows.length + T(' 筆計算（頁面切到「年」或「全部」可看更長的歷史）。點月份看每天，點長條也可以。', ' rows in this table (switch the page to Year / All for longer history). Tap a month for its days.', ' ជួរ') + '</div>' +
        (years.length > 1 ? '<div class="pd-yrs">' + years.map(function (y) { return '<button data-y="' + y + '" class="' + (y === curY ? 'on' : '') + '">' + y + ' · ' + Y[y].length + '</button>'; }).join('') + '</div>' : '') +
        chart(ms, M) +
        '<div class="pd-grid">' + ms.slice().reverse().map(function (m) { var s = sum(M[m]); return '<button class="pd-card" data-m="' + m + '"><b>' + m + '</b><div class="v">' + (s != null ? fmt(s) : M[m].length) + '</div><small>' + M[m].length + T(' 筆', ' rows', ' ជួរ') + (s != null ? ' · ' + E(vh) : '') + '</small></button>'; }).join('') + '</div>';
      bc.querySelectorAll('[data-y]').forEach(function (b) { b.onclick = function () { curY = b.dataset.y; L1(); }; });
      bc.querySelectorAll('[data-m],.pd-ch i').forEach(function (b) { b.onclick = function () { var k = b.dataset.m || b.dataset.k; push(function () { L2(k); }); }; });
    }
    var allMonths = Object.keys(group(rows, 7)).sort().reverse();
    function monthSection(m) {
      var mr = rows.filter(function (r) { return r.d.slice(0, 7) === m; }), D = group(mr, 10), ds = Object.keys(D).sort(), s = sum(mr);
      var el = d.createElement('section'); el.className = 'pd-sec'; el.dataset.m = m;
      el.innerHTML = '<div class="pd-sh">▼ ' + m + ' · ' + mr.length + T(' 筆', ' rows', ' ជួរ') + (s != null ? ' · ' + E(vh) + ' ' + fmt(s) : '') + '</div>' + chart(ds, D) +
        '<div class="pd-tw" style="max-height:30vh;margin-bottom:8px"><table><tr><th>' + T('日期', 'Date', 'ថ្ងៃ') + '</th><th>' + T('筆數', 'Rows', 'ជួរ') + '</th>' + (A.vcol >= 0 ? '<th>' + E(vh) + '</th>' : '') + '</tr>' +
        ds.slice().reverse().map(function (k) { var sv = sum(D[k]); return '<tr class="go" data-d="' + k + '"><td><b>' + k + '</b></td><td>' + D[k].length + '</td>' + (A.vcol >= 0 ? '<td>' + fmt(sv) + '</td>' : '') + '</tr>'; }).join('') + '</table></div>';
      el.querySelectorAll('[data-d],.pd-ch i').forEach(function (b) { b.onclick = function () { var k = b.dataset.d || b.dataset.k; push(function () { L3(k); }); }; });
      return el;
    }
    function L2(m) {
      var i0 = allMonths.indexOf(m), hi = i0;
      hb.textContent = '📅 ' + m + ' · ' + T('每天', 'By day', 'តាមថ្ងៃ');
      bc.innerHTML = '<div class="pd-note">' + T('往下滑會接著出現前一個月。點一天看那天每一筆。', 'Scroll down for the previous month. Tap a day for its rows.', '') + '</div>';
      bc.appendChild(monthSection(m));
      var endEl = d.createElement('div'); endEl.className = 'pd-note'; endEl.style.textAlign = 'center'; bc.appendChild(endEl);
      function more() { if (hi >= allMonths.length - 1) { endEl.textContent = '— ' + T('沒有更早的資料', 'No earlier data', '') + ' —'; return; } hi++; bc.insertBefore(monthSection(allMonths[hi]), endEl); }
      more();
      bc.onscroll = function () { if (bc.scrollTop + bc.clientHeight > bc.scrollHeight - 200) more(); var cur = [].filter.call(bc.querySelectorAll('.pd-sec'), function (s) { return s.offsetTop - bc.scrollTop < 80; }).pop(); if (cur) hb.textContent = '📅 ' + cur.dataset.m + ' · ' + T('每天', 'By day', 'តាមថ្ងៃ'); };
    }
    function L3(day) {
      bc.onscroll = null;
      var rs = rows.filter(function (r) { return r.d === day; }), s = sum(rs);
      hb.textContent = '📅 ' + day + ' · ' + rs.length + T(' 筆', ' rows', ' ជួរ');
      bc.innerHTML = (s != null ? '<div class="pd-note">' + E(vh) + T(' 合計 ', ' total ', ' សរុប ') + '<b>' + fmt(s) + '</b></div>' : '') + listTable(rs) + '<div class="pd-note">' + T('點一筆看完整內容，或回到頁面自己的卡片。', 'Tap a row for full details or to open it on the page.', '') + '</div>';
      bindRows(bc);
    }
    function L4(r) {
      bc.onscroll = null;
      hb.textContent = '🔎 ' + r.d;
      var cs = r.cells, h = A.head;
      bc.innerHTML = '<div class="pd-tw"><table>' + cs.map(function (c, i) { return '<tr><th>' + E(h[i] || ('#' + (i + 1))) + '</th><td style="white-space:normal">' + E(c) + '</td></tr>'; }).join('') + '</table></div>' +
        '<p><button data-a="orig">↗ ' + T('開原本的（頁面自己的卡片）', 'Open on the page', 'បើកនៅទំព័រ') + '</button></p>';
      var b = bc.querySelector('[data-a=orig]'); b.onclick = function () { close(); try { r.tr.scrollIntoView({ block: 'center' }); } catch (_) {} var t = r.tr.querySelector('[onclick],a,button') || r.tr; try { t.click(); } catch (_) {} r.tr.style.outline = '2px solid #6366f1'; setTimeout(function () { r.tr.style.outline = ''; }, 2500); };
    }
    push(L1);
  }
  /* ---------- scan ---------- */
  function scan() {
    [].forEach.call(d.querySelectorAll('table'), function (tb) {
      if (tb.__pd || tb.closest('[data-nopd],.pd-ov,.acpl-wrap,#sec-drill,.sec-drill,.ov,.modal,dialog,[role=dialog]')) return;
      if (!tb.offsetParent) return;
      var A = analyse(tb); if (!A) return;
      tb.__pd = 1;
      var bar = d.createElement('div'); bar.className = 'pd-bar'; bar.setAttribute('data-nopd', ''); bar.setAttribute('data-no-i18n', '');
      var b = d.createElement('button'); b.type = 'button'; b.className = 'pd-btn'; b.textContent = '📅 ' + T('月／年明細', 'Month / year detail', 'លម្អិតខែ/ឆ្នាំ');
      b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); var A2 = analyse(tb) || A; open(tb, A2); };
      bar.appendChild(b);
      var host = tb.parentNode, anchor = tb;
      while (host && host !== d.body && host.children.length === 1 && /auto|scroll/.test(getComputedStyle(host).overflowX)) { anchor = host; host = host.parentNode; }
      if (host) host.insertBefore(bar, anchor);
    });
  }
  var timer = null;
  function later() { clearTimeout(timer); timer = setTimeout(function () { try { css(); scan(); } catch (_) {} }, 1200); }
  /* 2026-12-14 I64：切換語言時按鈕字跟著換 */
  function relabel() { [].forEach.call(d.querySelectorAll('.pd-btn'), function (b) { b.textContent = '📅 ' + T('月／年明細', 'Month / year detail', 'លម្អិតខែ/ឆ្នាំ'); }); }
  function start() { try { new MutationObserver(relabel).observe(d.documentElement, { attributes: true, attributeFilter: ['lang'] }); } catch (_) {} later(); try { new MutationObserver(later).observe(d.body, { childList: true, subtree: true }); } catch (_) {} }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
  w.VRTPeriodDrill = { version: '1.0', scan: scan, open: function (tb) { var A = analyse(tb); if (A) open(tb, A); } };
})(window, document);
