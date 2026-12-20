/* VRT swipe-tabs v1.2 (2026-11-11)  https://saintdou-weng.github.io/ac-admin/shared/swipe-tabs.js
   Swipe left / right (finger, mouse drag, trackpad, or the ← → keys) to move to the next / previous tab of the page.
   One file for every VRT system. It only LISTENS and then presses the page's own tab, exactly as a tap would:
   - never calls preventDefault on touches, never changes styles, data or storage;
   - ignores gestures on form fields, canvases (signatures, maps), anything that scrolls sideways (wide tables,
     scrolling tab bars, carousels), text being selected, pinch / multi-touch, and edge "back" swipes;
   - ignores period switches (day / week / month / year), language switches and location filters;
   - does nothing when it cannot tell which tab is the current one.
   Opt out for an element and everything inside it with  data-noswipe . */
(function (root) {
  'use strict';
  if (root.VRTSwipeTabs) return;

  var CONTAINERS = '[role=tablist],nav,.nav,.seg,.sec-sw,.tabs,.tab-bar,.tabbar,.tab-nav,.nav-tabs,.main-tabs,.view-tabs,.hub-tabs,.ptabs,.od-tabs,.module-tabs-inner,.exp-nav,.tabs-inner,.tab-wrap,.tabs-wrap,.stab-nav';
  var DATA = ['data-tab', 'data-page', 'data-view', 'data-p', 'data-route', 'data-section'];
  var ITEM = 'button,a,[role=tab],[onclick],[data-tab],[data-page],[data-view],[data-p],[data-route],[data-section],.tab,.tab-btn,.tab-item';
  var TAB_TOKEN = /^(?:(?:[a-z]+-)?[psmv]?tab(?:-btn|-item|-active|-inactive)?|nav-btn)$/i;
  var ACTIVE = /(^|[\s_-])(on|active|act|sel|selected|current|cur|pri)$/;
  var NOT_TABS = /(period|pn-pt|month|year|week|lang|loc-tab|loc_tab|zone|ztab|filter|sort|pager|page-nav|pagination|theme|palette)/i;
  var WORDS = /^(日|週|周|月|季|年|半月|天|本期|今日|每日|每週|每周|每月|每季|每年|自訂|自定|daily|weekly|monthly|quarterly|yearly|annual|custom|day|week|month|quarter|year|today|d|w|h|m|q|y|c|all|ថ្ងៃ|សប្ដាហ៍|ខែ|ឆ្នាំ|中|中文|繁中|zh|en|eng|english|km|kh|ខ្មែរ|ក|\d{1,2}月|20\d\d(年)?|全部)$/i;
  var SKIP_TARGET = 'input,textarea,select,option,[contenteditable=""],[contenteditable=true],canvas,video,audio,iframe,[draggable=true],[data-noswipe],.leaflet-container,.map,.sig,.signature,.sigpad,input[type=range]';

  function visible(el) {
    if (!el || !el.getClientRects().length) return false;
    var r = el.getBoundingClientRect();
    return r.width > 4 && r.height > 4;
  }
  function label(el) { return (el.textContent || '').replace(/[\u{1F000}-\u{1FAFF}☀-➿️‍]/gu, '').replace(/\s+/g, ' ').trim(); }
  function isActive(el) {
    if (el.getAttribute('aria-selected') === 'true' || el.getAttribute('aria-current')) return true;
    var c = (el.getAttribute('class') || '').split(/\s+/);
    for (var i = 0; i < c.length; i++) if (c[i] && (ACTIVE.test(c[i]) || c[i] === 'tab-active')) return true;
    return false;
  }
  function leavesPage(el) {
    if (el.tagName === 'A') {
      var h = el.getAttribute('href') || '';
      if (el.target === '_blank' || (h && h.charAt(0) !== '#' && !/^javascript:/i.test(h))) return true;
    }
    return /location\.|window\.open|history\.back/.test(el.getAttribute('onclick') || '');
  }
  /* what kind of button this is: tabs of one row share it, the "add / save / export" buttons next to them do not */
  function signature(el) {
    var oc = el.getAttribute('onclick');
    if (oc) { var m = /^[\s;]*([\w.$]+)/.exec(oc); return 'fn:' + (m ? m[1] : oc.slice(0, 12)); }
    for (var i = 0; i < DATA.length; i++) if (el.hasAttribute(DATA[i])) return 'data:' + DATA[i];
    var c = (el.getAttribute('class') || '').split(/\s+/).filter(function (t) { return t && !ACTIVE.test(t) && !/^tab-(in)?active$/.test(t); }).sort();
    return 'cls:' + el.tagName + '.' + c.join('.');
  }
  /* a password gate, dialog or overlay is lying on top of this element */
  function covered(el, doc) {
    var win = doc.defaultView, c = el.getBoundingClientRect(), x = c.left + c.width / 2, y = c.top + c.height / 2, vw = win.innerWidth, vh = win.innerHeight;
    if (x <= 0 || y <= 0 || x >= vw || y >= vh) return false;
    var top = doc.elementFromPoint(x, y);
    if (!top || el.contains(top) || top.contains(el)) return false;
    for (var p = top; p && p.nodeType === 1; p = p.parentElement) {
      if (p.contains(el)) return false;
      var pos = win.getComputedStyle(p).position;
      if (pos === 'fixed' || pos === 'absolute') { var r = p.getBoundingClientRect(); if (r.width >= vw * 0.7 && r.height >= vh * 0.5) return true; }
    }
    return false;
  }
  /* every usable tab row in this document: [{bar, items, index}] */
  function groups(doc) {
    var out = [], seen = [];
    var bars = Array.prototype.slice.call(doc.querySelectorAll(CONTAINERS));
    /* also rows whose children are plainly tabs, whatever the wrapper is called */
    Array.prototype.forEach.call(doc.querySelectorAll('[class*="tab"],[class*="nav-btn"]'), function (el) {
      var p = el.parentElement; if (!p || bars.indexOf(p) >= 0) return;
      var c = (el.getAttribute('class') || '').split(/\s+/);
      for (var i = 0; i < c.length; i++) if (TAB_TOKEN.test(c[i])) { bars.push(p); return; }
    });
    bars.forEach(function (bar) {
      if (seen.indexOf(bar) >= 0 || !visible(bar)) return; seen.push(bar);
      if (bar.closest('[data-noswipe]') || NOT_TABS.test(bar.getAttribute('class') || '') || NOT_TABS.test(bar.id || '')) return;
      if (bar.closest('aside,.rail,.sidebar,.mobile-nav,footer,dialog,[role=dialog]')) return;   /* main navigation is not a tab row */
      var cand = Array.prototype.filter.call(bar.querySelectorAll(ITEM), function (el) {
        if (!visible(el) || el.disabled || leavesPage(el)) return false;
        for (var p = el.parentElement; p && p !== bar; p = p.parentElement) if (p.matches(ITEM) || p.matches(CONTAINERS)) return false;   /* top level of this row only */
        return !NOT_TABS.test(el.getAttribute('class') || '');
      });
      var act = cand.filter(isActive);
      if (act.length !== 1) return;                                                  /* cannot tell the current tab → leave it alone */
      var sig = signature(act[0]);
      var items = cand.filter(function (el) { return el.tagName === act[0].tagName && signature(el) === sig; });
      if (items.length < 2 || items.length > 14) return;
      var words = items.filter(function (el) { return WORDS.test(label(el)); }).length;
      if (words >= items.length - 1) return;                                          /* a period / language switch */
      /* a row (it may wrap), not a vertical list */
      var a = items[0].getBoundingClientRect(), b = items[1].getBoundingClientRect();
      if (Math.abs(b.left - a.left) < 6 && b.top >= a.bottom - 2) return;
      if (covered(act[0], doc)) return;
      for (var k = 0; k < out.length; k++) if (out[k].items[0] === items[0]) return;     /* same row found through its wrapper */
      out.push({ bar: bar, items: items, index: items.indexOf(act[0]) });
    });
    return out;
  }
  /* inside something that scrolls sideways by itself (wide table, scrolling tab bar, carousel) → never ours */
  function scrollsSideways(el, doc) {
    for (var p = el; p && p.nodeType === 1 && p !== doc.documentElement && p !== doc.body; p = p.parentElement) {
      if (p.scrollWidth > p.clientWidth + 8) {
        var ox = (doc.defaultView.getComputedStyle(p).overflowX || '');
        if (ox === 'auto' || ox === 'scroll') return true;
      }
    }
    return false;
  }
  /* the page itself can still slide that way (wider than the screen, or zoomed in with two fingers) → the gesture belongs to the page.
     At the page's own left / right end there is nothing left to slide, so the tab switches there. */
  function pageCanPan(doc, dir) {
    var win = doc.defaultView, se = doc.scrollingElement || doc.documentElement, vv = win.visualViewport;
    if (vv && vv.scale > 1.02) return true;                                           /* zoomed in */
    var max = se.scrollWidth - (vv ? vv.width : se.clientWidth);
    if (max <= 24) return false;
    var x = vv ? vv.pageLeft : se.scrollLeft; return dir > 0 ? x < max - 2 : x > 2;
  }
  function blocked(target, doc, finger) {
    if (!target || target.nodeType !== 1) target = target && target.parentElement;
    if (!target) return true;
    var hit = target.closest(SKIP_TARGET);
    if (hit) {
      /* a finger sliding across a plain, unfocused field or drop-down does nothing in the browser, so it may switch tabs;
         a mouse drag there selects text, and a focused field is being edited → leave those alone */
      var plain = finger && hit === target.closest('input,select') && hit !== doc.activeElement && !hit.closest('[data-noswipe]') &&
        !/^(range|file|color)$/i.test(hit.getAttribute('type') || '');
      if (!plain) return true;
    }
    return scrollsSideways(target, doc);
  }
  /* dir: +1 next (finger moves left), -1 previous. y: where the gesture started (viewport px). */
  function move(doc, dir, y) {
    var gs = groups(doc).map(function (g) { g.top = g.bar.getBoundingClientRect().top; return g; })
      .sort(function (a, b) { return b.top - a.top; });                            /* nearest row above the finger first */
    var above = gs.filter(function (g) { return g.top <= y + 4; });
    var order = above.length ? above : gs.slice().reverse().slice(0, 1);
    for (var i = 0; i < order.length; i++) {
      var g = order[i], next = g.items[g.index + dir];
      if (!next) continue;                                                          /* at the end of this row → try the row above it */
      try {
        next.click();
        var bar = g.bar, r = next.getBoundingClientRect(), br = bar.getBoundingClientRect();
        if (bar.scrollWidth > bar.clientWidth + 4) bar.scrollLeft += (r.left + r.width / 2) - (br.left + br.width / 2);
      } catch (e) {}
      return true;
    }
    /* no tab row here, or already at its first / last tab: the page that holds this frame gets the swipe (same site only),
       like pages inside pages on a phone. Not while a field of this page is being filled in: an extra swipe must
       never push a half-typed form away. */
    var ae = doc.activeElement;
    if (gs.length && ae && ae.matches && ae.matches('input,textarea,select,[contenteditable=""],[contenteditable=true]')) return false;
    try {
      var w = doc.defaultView, fe = w.frameElement;
      if (fe && fe.ownerDocument && fe.ownerDocument.__vrtSwipe) return move(fe.ownerDocument, dir, fe.getBoundingClientRect().top + y);
    } catch (e) {}
    /* 2026-11-23 Paul：滑到最後一個分頁不要停 → 循環。沒有別排可以接手、也沒有外層頁面可以接手時，
       最靠近手指的那一排從最後一個繞回第一個（或第一個繞到最後一個）。 */
    for (var q = 0; q < order.length; q++) {
      var g2 = order[q], n2 = g2.items.length;
      if (n2 < 3 || g2.index < 0) continue;
      var wrapTo = dir > 0 ? (g2.index === n2 - 1 ? g2.items[0] : null) : (g2.index === 0 ? g2.items[n2 - 1] : null);
      if (!wrapTo) continue;
      try { wrapTo.click(); var b2 = g2.bar; if (b2.scrollWidth > b2.clientWidth + 4) b2.scrollLeft = dir > 0 ? 0 : b2.scrollWidth; } catch (e) {}
      return true;
    }
    return false;
  }

  function attach(doc) {
    if (!doc || doc.__vrtSwipe || !doc.documentElement) return false;
    doc.__vrtSwipe = true;
    /* a sideways swipe that the page has nothing to scroll with must not be taken by the browser as "go back / forward"
       (Chrome, Edge, Android). Has no effect on scrolling inside the page. iPhone's own edge-of-screen swipe cannot be switched off. */
    try { doc.documentElement.style.overscrollBehaviorX = 'none'; } catch (e) {}
    var win = doc.defaultView, t = null, lastAt = 0;
    function fire(dir, y) { var now = Date.now(); if (now - lastAt < 350) return false; var ok = move(doc, dir, y); if (ok) lastAt = now; return ok; }

    /* finger */
    doc.addEventListener('touchstart', function (e) {
      t = null; if (e.touches.length !== 1) return;
      var p = e.touches[0], W = win.innerWidth;
      if (p.clientX < 22 || p.clientX > W - 22) return;                              /* leave the browser's own edge swipe alone */
      if (blocked(e.target, doc, true)) return;
      t = { x: p.clientX, y: p.clientY, at: Date.now(), sx: win.scrollX, sy: win.scrollY, pan: [pageCanPan(doc, -1), 0, pageCanPan(doc, 1)] };
    }, { passive: true, capture: true });
    doc.addEventListener('touchmove', function (e) { if (t && e.touches.length !== 1) t = null; }, { passive: true, capture: true });
    doc.addEventListener('touchcancel', function () { t = null; }, { passive: true, capture: true });
    doc.addEventListener('touchend', function (e) {
      var s = t; t = null; if (!s || e.touches.length) return;
      var p = e.changedTouches[0], dx = p.clientX - s.x, dy = p.clientY - s.y, dt = Date.now() - s.at;
      if (dt > 700 || Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 2.2) return;
      if (Math.abs(win.scrollY - s.sy) > 12 || Math.abs(win.scrollX - s.sx) > 12) return;   /* the page itself moved: it was a scroll */
      if (s.pan[dx < 0 ? 2 : 0]) return;                                              /* the page had room to slide that way when the finger went down */
      fire(dx < 0 ? 1 : -1, s.y);
    }, { passive: true, capture: true });

    /* mouse: press, drag sideways, release */
    var m = null;
    doc.addEventListener('mousedown', function (e) {
      m = null; if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      if (blocked(e.target, doc)) return;
      m = { x: e.clientX, y: e.clientY, at: Date.now() };
    }, true);
    doc.addEventListener('mouseup', function (e) {
      var s = m; m = null; if (!s) return;
      var dx = e.clientX - s.x, dy = e.clientY - s.y, dt = Date.now() - s.at;
      if (dt > 900 || Math.abs(dx) < 110 || Math.abs(dx) < Math.abs(dy) * 2.5) return;
      var sel = ''; try { sel = String(win.getSelection ? win.getSelection() : ''); } catch (x) {}
      if (sel.replace(/\s/g, '').length) return;                                      /* the person was selecting text */
      if (fire(dx < 0 ? 1 : -1, s.y)) {
        /* the drag must not also count as a click on whatever is under the pointer */
        var eat = function (ev) { ev.stopPropagation(); ev.preventDefault(); };
        doc.addEventListener('click', eat, true); setTimeout(function () { doc.removeEventListener('click', eat, true); }, 60);
      }
    }, true);

    /* trackpad two-finger sideways swipe / tilt wheel */
    var w = { sum: 0, sumY: 0, last: 0, y: 0, lock: 0, skip: false };
    doc.addEventListener('wheel', function (e) {
      if (e.ctrlKey || Math.abs(e.deltaX) < Math.abs(e.deltaY) * 1.5) return;
      var now = Date.now(); if (now < w.lock) return;
      if (now - w.last > 320) { w.sum = 0; w.sumY = 0; w.y = e.clientY; w.skip = blocked(e.target, doc) || pageCanPan(doc, e.deltaX > 0 ? 1 : -1); }
      w.last = now; if (w.skip) return;
      w.sum += e.deltaX; w.sumY += Math.abs(e.deltaY);
      if (Math.abs(w.sum) > 160 && w.sumY < 80) { var d = w.sum > 0 ? 1 : -1; w.sum = 0; w.lock = now + 800; fire(d, w.y); }
    }, { passive: true, capture: true });
    return true;
  }

  /* keyboard ← / → on a computer: same as a swipe, for whatever page is showing (also the page inside a frame).
     Only when nobody is typing or using a control that needs the arrows itself, and the page has nothing to slide sideways. */
  var KEY_BUSY = 'input,textarea,select,option,[contenteditable=""],[contenteditable=true],video,audio,[role=slider],[role=listbox],[role=menu],[role=menubar],[role=grid],[role=tree],[role=radiogroup],[role=spinbutton],[role=combobox],[data-noswipe]';
  function deepest(win) {
    try {
      var best = null, area = 0, fs = win.document.querySelectorAll('iframe');
      for (var i = 0; i < fs.length; i++) {
        var r = fs[i].getBoundingClientRect(); if (r.width < 200 || r.height < 200 || !fs[i].getClientRects().length) continue;
        var cs = win.getComputedStyle(fs[i]); if (cs.visibility === 'hidden' || cs.pointerEvents === 'none') continue;
        try { if (!fs[i].contentDocument || !fs[i].contentDocument.body) continue; } catch (e) { continue; }
        if (r.width * r.height > area) { area = r.width * r.height; best = fs[i]; }
      }
      return best ? deepest(best.contentWindow) : win;
    } catch (e) { return win; }
  }
  function keys(doc, hostOnly) {
    if (!doc || doc.__vrtKeys) return; doc.__vrtKeys = true;
    var last = 0;
    doc.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.isComposing) return;
      var dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!dir) return;
      var ae = doc.activeElement;
      if (ae && ae.closest && ae.closest(KEY_BUSY)) return;
      if (ae && ae !== doc.body && scrollsSideways(ae, doc)) return;
      var now = Date.now(); if (now - last < 250) return;
      var w = deepest(doc.defaultView), d = w.document;
      if (hostOnly && d === doc) return;                                              /* the VRT OS home page itself has no tabs to move */
      try { var a2 = d.activeElement; if (a2 && a2.closest && a2.closest(KEY_BUSY)) return; } catch (x) {}
      if (pageCanPan(doc, dir) || pageCanPan(d, dir)) return;
      if (move(d, dir, w.innerHeight)) last = now;
    }, false);
  }

  /* attach to a window and every same-site frame inside it, now and as frames come and go */
  function sweep(win, skipSelf) {
    try { if (!skipSelf) attach(win.document); keys(win.document, skipSelf); for (var i = 0; i < win.frames.length; i++) sweep(win.frames[i], false); } catch (e) {}
  }
  function watch(win, skipSelf) { sweep(win, skipSelf); return win.setInterval(function () { sweep(win, skipSelf); }, 800); }

  root.VRTSwipeTabs = { attach: attach, sweep: sweep, watch: watch, groups: groups, move: move, blocked: blocked, version: '1.2' };
  /* a page that includes this file gets it for itself and its frames; the VRT OS shell sets data-host to keep its own home page out */
  var me = document.currentScript, host = me && me.getAttribute('data-host') === 'shell';
  var start = function () { watch(root, host); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window);

/* 2026-11-22 順帶載入 VRT 同步通知（vrt-bus.js）：來源平台更新 → 下游平台自動同步（單向）。
   每個平台都有載這支，所以掛在這裡一次到位；載入失敗不影響左右滑。 */
(function(){try{if(window.VRTBus||document.querySelector('script[src*="vrt-bus.js"]'))return;var s=document.createElement('script');s.src='https://saintdou-weng.github.io/ac-admin/shared/vrt-bus.js?v=1';s.async=true;(document.head||document.documentElement).appendChild(s);}catch(e){}})();
/* 2026-11-22 順帶載入背景色融合（tint-bridge.js）：被嵌在 PSJHR／PSJERP／PSJGA／Admin OS 裡時，跟外框選的底色融合（選粉紅就粉紅，不出白塊黑塊）。 */
(function(){try{if(window.parent===window||window.VRTTint||document.querySelector('script[src*="tint-bridge.js"]'))return;var s=document.createElement('script');s.src='https://saintdou-weng.github.io/ac-admin/shared/tint-bridge.js?v=1';s.async=true;(document.head||document.documentElement).appendChild(s);}catch(e){}})();
/* 2026-11-22 順帶載入卡片互動微變色（card-fx.js）：PSJERP、PSJHR、PSJGA、Admin OS、Audit 的可點卡片，滑鼠移入／手指按下時柔和變色。 */
(function(){try{if(window.VRTCardFx||document.querySelector('script[src*="card-fx.js"]'))return;if(!/^\/(psjhr|psjerp|psjgas|ac-admin|ac-audit)\//i.test(location.pathname))return;var s=document.createElement('script');s.src='https://saintdou-weng.github.io/ac-admin/shared/card-fx.js?v=2';s.async=true;(document.head||document.documentElement).appendChild(s);}catch(e){}})();

/* 2026-11-23 順帶載入 ♪ 音樂開關＋🎨 共用調色盤（PSJERP repo 的 music.js，一支兩用）。
   Paul：各平台上方都要有音樂開關跟調色盤。PSJERP／PSJHR／生產平台自己已經載了，這裡跳過；
   調色盤只會出現在「自己沒有調色盤」的平台（Admin OS、HRA Portal、HRA-PAY、SEC、GA-EXP、Audit），不干涉 PSJGA／GASCheck 原本的換色。
   開關位置會自動避開頁面原有的按鈕；載入失敗不影響左右滑。 */
(function(){try{if(window.__VRT_MUSIC||document.querySelector('script[src*="/PSJERP/music.js"]'))return;if(/^\/(psjhr|psjerp|vrt-prod)\//i.test(location.pathname))return;var s=document.createElement('script');s.src='https://saintdou-weng.github.io/PSJERP/music.js?v=20261213.1&h='+Math.floor(Date.now()/36e5);s.async=true;(document.head||document.documentElement).appendChild(s);}catch(e){}})();

/* 2026-11-25 Paul：Admin／GASCheck／GA-EXP／SEC 的小卡也要點了有內容（不要按假的）→ 載入 HRA 同一支大字卡 row-keynote.js。
   安全模式（data-safe）：原本點了就有功能的卡（滑鼠是手指形狀、onclick、按鈕、連結）一律不攔，只補「點了沒反應」的數字卡；
   大字卡裡會帶出同一區塊的圖表和明細表，可往下滑接同一排的下一張。 */
(function(){try{if(window.__acKeynote||document.querySelector('script[src*="row-keynote.js"]'))return;if(!/^\/(ac-admin|ac-gascheck|ac-ga-exp|ac-gas-sec)\//i.test(location.pathname))return;var s=document.createElement('script');s.src='https://saintdou-weng.github.io/ac-hra-portal/shared/row-keynote.js?v=20261210.1';s.defer=true;s.setAttribute('data-safe','1');(document.head||document.documentElement).appendChild(s);}catch(e){}})();

/* 2026-11-23 Paul：嵌在別的平台裡的分頁（例：PSJGA 裡的 CCTV、Admin OS 裡的款式卡），點開重點卡／物品頁時不要被外框的頁首、
   左側選單佔掉一半 → 卡片開著的期間，把這個分頁暫時放大到整個視窗（只改外框那個 iframe 的位置大小），關掉卡片就還原。
   只認得已知的卡片：物品頁 .gip-ov、SEC／GASCheck 重點卡 .cmp-mask／.cmp-zoom、HRA 重點卡 #kn-mask、PSJ 重點卡 .pkn-mask、PSJERP／PSJHR 的 #drawer。
   不動資料、不動各頁功能；外框不是同網域就不做。 */
(function(){try{
  var W=window;if(W.parent===W||W.__vrtFrameZoom)return;
  try{if(!W.frameElement||W.parent.location.origin!==location.origin)return;}catch(e){return;}
  W.__vrtFrameZoom=1;
  function vis(e){return e&&(e.offsetWidth||e.offsetHeight)&&getComputedStyle(e).visibility!=='hidden';}
  function isOpen(){var d=document,els=d.querySelectorAll('.gip-ov,.cmp-mask,.cmp-zoom,#kn-mask.on,.pkn-mask.on,.pkn-mask[style*="flex"],.pkn-mask[style*="block"]');
    for(var i=0;i<els.length;i++)if(vis(els[i]))return true;
    var dr=d.getElementById('drawer');return !!(dr&&!dr.hidden&&vis(dr));}
  function chain(){var out=[],w=W;try{while(w!==w.parent&&w.frameElement&&w.parent.location.origin===location.origin){out.push(w.frameElement);w=w.parent;}}catch(e){}return out;}
  var on=false;
  /* 2026-11-25 Paul：PSJGA 開了壁紙＋毛玻璃（調色盤）後，點 GASCheck 溫濕度／清潔的期間報表，整個畫面只剩背景圖。
     原因：毛玻璃把外框的卡片（含放 iframe 的 .module-workspace，overflow:hidden）加了 backdrop-filter，
     它就變成 position:fixed 的定位框 → 放大的 iframe 被它裁掉看不到。
     修正：放大期間，把 iframe 外層會「接管 fixed 定位」的屬性（transform／filter／backdrop-filter／perspective／contain／will-change／container-type）暫時關掉，關卡片就還原。 */
  var CBP=[['transform','none'],['perspective','none'],['filter','none'],['backdrop-filter','none'],['-webkit-backdrop-filter','none'],['contain','none'],['will-change','auto'],['container-type','normal']];
  function grabsFixed(cs){return (cs.transform&&cs.transform!=='none')||(cs.perspective&&cs.perspective!=='none')||(cs.filter&&cs.filter!=='none')||(cs.backdropFilter&&cs.backdropFilter!=='none')||(cs.webkitBackdropFilter&&cs.webkitBackdropFilter!=='none')||/paint|layout|strict|content/.test(cs.contain||'')||/transform|perspective|filter/.test(cs.willChange||'')||(cs.containerType&&cs.containerType!=='normal');}
  function freeAnc(f,v){
    if(!v){(f.__vzA||[]).forEach(function(x){try{x[1].forEach(function(p){if(p[1])x[0].style.setProperty(p[0],p[1],p[2]);else x[0].style.removeProperty(p[0]);});}catch(e){}});f.__vzA=null;return;}
    if(f.__vzA)return;var out=[],hw=f.ownerDocument.defaultView,root=f.ownerDocument.documentElement;
    for(var e=f.parentElement;e&&e!==root;e=e.parentElement){var cs=hw.getComputedStyle(e);if(!grabsFixed(cs))continue;
      out.push([e,CBP.map(function(p){var o=[p[0],e.style.getPropertyValue(p[0]),e.style.getPropertyPriority(p[0])];e.style.setProperty(p[0],p[1],'important');return o;})]);}
    f.__vzA=out;}
  function set(v){if(v===on)return;on=v;chain().forEach(function(f){try{
    if(v){if(f.__vz==null)f.__vz=f.getAttribute('style')||'';var hw=f.ownerDocument.defaultView;freeAnc(f,true);
      f.style.cssText=f.__vz+';position:fixed!important;left:0!important;top:0!important;width:'+hw.innerWidth+'px!important;height:'+hw.innerHeight+'px!important;max-width:none!important;max-height:none!important;min-height:0!important;z-index:9000!important;border:0!important;border-radius:0!important;margin:0!important;transform:none!important';
      var r=f.getBoundingClientRect();   /* 外框有 transform／毛玻璃時 fixed 會以它為準 → 用量到的位置補回來 */
      if(Math.abs(r.left)>1||Math.abs(r.top)>1){f.style.setProperty('left',(-r.left)+'px','important');f.style.setProperty('top',(-r.top)+'px','important');}
      f.setAttribute('data-vrt-zoom','1');}
    else{freeAnc(f,false);if(f.__vz!=null){f.setAttribute('style',f.__vz);if(!f.__vz)f.removeAttribute('style');f.__vz=null;f.removeAttribute('data-vrt-zoom');}}
  }catch(e){}});}
  var tm=0;function check(){if(tm)return;tm=setTimeout(function(){tm=0;try{set(isOpen());}catch(e){}},80);}
  function start(){try{new MutationObserver(check).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden','open']});}catch(e){}check();}
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
  W.addEventListener('pagehide',function(){try{set(false);}catch(e){}});
  try{W.parent.addEventListener('resize',function(){if(on){on=false;set(true);}});}catch(e){}
}catch(e){}})();

/* 2026-11-26 Paul：在分頁從左邊往右滑（手機「返回」）要先回到平台首頁，不要直接跳回 Telegram。
   v2：Chrome 會「跳過」頁面在使用者還沒碰畫面前自己加的瀏覽紀錄 → 改成手指第一次點畫面時才墊那一格。
   已在首頁、或嵌在框裡的頁面不處理。卡片視窗（gip）自己的返回照舊。 */
(function () {
  try {
    if (window.top !== window || window.__vrtBackHome) return; window.__vrtBackHome = 1;
    var HOME = { 'ac-gas-sec': 'index.html', 'ac-ga-exp': 'index.html', 'ac-gascheck': 'ac_gascheck_portal_v1.html', 'ac-hra-portal': 'hra_portal_v2.html', 'ac-hra-pay': 'index.html', 'ac-audit': 'audit_hub_main.html', 'ac-admin': 'index.html' };
    var url = '', armed = false;
    function homeUrl() {
      var seg = location.pathname.split('/').filter(Boolean), repo = (seg[0] || '').toLowerCase(), h = HOME[repo];
      if (!h) return '';
      var a = document.querySelector('a.tb-back[href],a[data-i="back"][href]'), u = a ? a.href : location.origin + '/' + seg[0] + '/' + h;
      var hp = new URL(u, location.href).pathname.replace(/\/$/, '/index.html'), me = location.pathname.replace(/\/$/, '/index.html');
      return hp === me ? '' : u;
    }
    function arm() {
      if (armed) return; url = homeUrl(); if (!url) return; armed = true;
      ['pointerup', 'touchend', 'click', 'keydown'].forEach(function (ev) { document.removeEventListener(ev, arm, true); });
      if (history.state && history.state.vrtHome) return;
      try { history.replaceState(Object.assign({}, history.state || {}, { vrtBase: 1 }), ''); history.pushState({ vrtHome: 1 }, ''); } catch (e) {}
    }
    window.addEventListener('popstate', function (e) { if (e.state && e.state.vrtBase && url) location.replace(url); });
    ['pointerup', 'touchend', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, arm, true); });
  } catch (e) {}
})();

/* legible：字與底色對比不足自動加深、卡片微浮（Paul 11/27）。一支檔案在 ac-admin/shared/legible.js */(function(){try{if(window.VRTLegible||document.querySelector('script[src*="legible.js"]'))return;var s=document.createElement("script");s.src="https://saintdou-weng.github.io/ac-admin/shared/legible.js?v=1.3.2";s.async=true;(document.head||document.documentElement).appendChild(s)}catch(e){}})();
/* 人員共用模組（Paul 11/29）：各平台一致的員工卡、人數→出勤名單、表格工號／姓名自動可點。一支檔案在 PSJERP/psj-links.js */(function(){try{if(window.PSJLinks||document.querySelector('script[src*="psj-links.js"]'))return;var s=document.createElement("script");s.src="https://saintdou-weng.github.io/PSJERP/psj-links.js?v=14";s.async=true;(document.head||document.documentElement).appendChild(s)}catch(e){}})();

/* 2026-11-30 Paul：卡片傾斜、吸頂導航、平滑滾動 → 共用 motion-fx.js */
(function(){try{if(window.VRTMotionFx||document.querySelector('script[src*="motion-fx.js"]'))return;var s=document.createElement('script');s.src='https://saintdou-weng.github.io/ac-admin/shared/motion-fx.js?v=1';s.defer=true;(document.head||document.documentElement).appendChild(s)}catch(_){}})();
/* 2026-11-30：請瀏覽器把本站 IndexedDB 設成「持久保存」，空間不夠時不會被瀏覽器自動清掉（各平台的大量資料都存在 IndexedDB） */
(function(){try{if(navigator.storage&&navigator.storage.persist&&!window.__vrtPersistAsked){window.__vrtPersistAsked=1;navigator.storage.persisted().then(function(p){if(!p)navigator.storage.persist()})}}catch(_){}})();

/* 2026-11-30：localStorage 空間守門（備份搬進 IndexedDB、滿了自動騰空間，不刪資料） */
(function(){try{if(window.VRTLsVault||document.querySelector('script[src*="ls-guard.js"]'))return;var s=document.createElement('script');s.src='https://saintdou-weng.github.io/ac-admin/shared/ls-guard.js?v=1';(document.head||document.documentElement).appendChild(s)}catch(_){}})();

/* 2026-12-02 第 9 項：月／年明細（period-drill）跟著 swipe-tabs 一起載入到所有平台 */
(function(){try{if(window.VRTPeriodDrill||document.querySelector('script[src*="period-drill.js"]'))return;var s=document.createElement('script');s.src='https://saintdou-weng.github.io/ac-admin/shared/period-drill.js?v=1.3';s.defer=true;(document.head||document.documentElement).appendChild(s)}catch(e){}})();


/* V20261205.8: two-direction jump for long module pages; independent of FX. */
(function(){
'use strict';
const d=document,w=window,repo=location.pathname.split('/').filter(Boolean)[0]||'';
if(!['ac-admin','ac-hra-pay','ac-hra-portal','ac-gascheck','ac-gas-sec','ac-ga-exp','ac-audit','vrt-prod'].includes(repo)||w.VRTScrollEnds)return;
w.VRTScrollEnds=true;
function boot(){
const css=d.createElement('style');css.id='vrt-scroll-ends-css';css.textContent='#vrtScrollEnds{position:fixed!important;right:max(12px,env(safe-area-inset-right))!important;bottom:calc(18px + env(safe-area-inset-bottom))!important;z-index:1500!important;display:flex;flex-direction:column;gap:1px;padding:3px;border:1px solid #7890a8;border-radius:12px;background:#20354c;box-shadow:0 3px 12px #0003;touch-action:manipulation}#vrtScrollEnds[hidden]{display:none!important}html[data-vrt-scroll-ends="1"] #tf-btn{bottom:calc(106px + env(safe-area-inset-bottom))!important;right:max(12px,env(safe-area-inset-right))!important}#vrtScrollEnds button{all:unset!important;box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;width:35px!important;height:35px!important;color:#f5faff!important;font:700 23px/1 system-ui!important;cursor:pointer!important;border-radius:8px!important;touch-action:manipulation!important}#vrtScrollEnds button:disabled{opacity:.32!important;cursor:default!important}#vrtScrollEnds button:focus-visible{outline:2px solid #a9e2ff!important}html[data-vrt-scroll-ends="1"] :is(#ui-top,#uxTop,.fx-top){display:none!important}@media print{#vrtScrollEnds{display:none!important}}';d.head.append(css);
const box=d.createElement('div');box.id='vrtScrollEnds';box.hidden=true;box.dataset.noswipe='1';box.dataset.fx='off';box.dataset.vt='off';box.setAttribute('role','group');box.setAttribute('aria-label','快速到頂／到底 · Jump to top or bottom');
const buttons=['↑','↓'].map((v,i)=>{let b=d.createElement('button');b.type='button';b.textContent=v;b.title=i?'直接到底 / Jump to bottom':'回到頂部 / Jump to top';b.setAttribute('aria-label',b.title);box.append(b);return b});d.body.append(box);
let recent=null,active=null,raf=0;const root=()=>d.scrollingElement||d.documentElement;
function visible(e){if(!e||!e.isConnected||!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>=100&&r.height>=100&&r.bottom>0&&r.top<w.innerHeight}
function max(e){return Math.max(0,e.scrollHeight-e.clientHeight)}
function long(e){return visible(e)&&max(e)>Math.max(300,e.clientHeight*.65)}
function allowed(e){if(!e||e===box||e.closest('#vrtScrollEnds,.vfh,#osGraphHome,nav,[role=tablist],textarea,select,[contenteditable=true]'))return false;return /auto|scroll|overlay/.test(getComputedStyle(e).overflowY)}
function choose(){const r=root();if(recent&&recent!==r&&allowed(recent)&&long(recent))return recent;if(long(r))return r;let best=null,score=0;for(const e of d.querySelectorAll('main,#main,#home,.main,.content,.page,.panel,.table-wrap,.table-scroll,.pt-scroll,.list-scroll,[data-scroll],.scroll')){if(allowed(e)&&long(e)){let q=e.clientWidth*e.clientHeight;if(q>score){score=q;best=e}}}return best}
function refresh(){raf=0;const r=root();if(recent&&!visible(recent))recent=null;active=choose();const modal=d.querySelector('dialog[open],.modal.show,.modal.active');const show=!!active&&!d.fullscreenElement&&!d.documentElement.dataset.vrtMenuFull&&!modal;box.hidden=!show;if(show){d.documentElement.dataset.vrtScrollEnds='1';buttons[0].disabled=active.scrollTop<=3;buttons[1].disabled=max(active)-active.scrollTop<=3;}else delete d.documentElement.dataset.vrtScrollEnds}
function ask(){if(!raf)raf=requestAnimationFrame(refresh)}
buttons.forEach((b,i)=>b.onclick=()=>{let e=active||choose();if(!e)return;let y=i?max(e):0;try{e.scrollTo({top:y,behavior:w.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}catch(_){e.scrollTop=y}ask()});
d.addEventListener('scroll',e=>{let x=e.target;if(x===d||x===w||x===d.body||x===d.documentElement)recent=root();else if(x instanceof Element&&allowed(x)&&long(x))recent=x;ask()},{capture:true,passive:true});
d.addEventListener('pointerdown',e=>{if(e.target.closest?.('#vrtScrollEnds'))return;let x=e.target instanceof Element?e.target:null;while(x&&x!==d.body){if(allowed(x)&&long(x)){recent=x;ask();return}x=x.parentElement}if(long(root()))recent=root();ask()},{capture:true,passive:true});
w.addEventListener('resize',ask,{passive:true});d.addEventListener('fullscreenchange',ask);d.addEventListener('visibilitychange',ask);
new MutationObserver(rs=>{if(rs.some(r=>!box.contains(r.target)))ask()}).observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class','open']});if(w.ResizeObserver){const ro=new ResizeObserver(ask);ro.observe(d.body);ro.observe(d.documentElement)}ask();
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();

/* VRT shared UI standard 20261205.12 */
(function(){if(window.VRTUIStandard12||document.querySelector('script[src*="vrt-ui-standard-v12.js"]'))return;var s=document.createElement('script');s.src='https://saintdou-weng.github.io/ac-admin/shared/vrt-ui-standard-v12.js?v=20261213.i59b';s.defer=true;(document.head||document.documentElement).appendChild(s)})();

/* Shared one-time page entry; existing chart replay and platform preferences stay unchanged. */
(function(w,d){if(w.VRTPageEntrance||d.querySelector('script[data-vrt-page-entrance]'))return;var s=d.createElement('script');s.src='https://saintdou-weng.github.io/ac-admin/shared/vrt-page-entrance-v1.js?v=20261214.1';s.defer=true;s.setAttribute('data-vrt-page-entrance','1');(d.head||d.documentElement).appendChild(s)})(window,document);

/* L57 native Report Reference at the supported home footer. */
(function(w,d){if(w.VRTReportRef||d.querySelector('script[src*="vrt-report-ref-v1.js"]'))return;var s=d.createElement('script');s.src='https://saintdou-weng.github.io/ac-admin/shared/vrt-report-ref-v1.js?v=20261220.allfoot1';s.defer=true;(d.head||d.documentElement).appendChild(s)})(window,document);

/* Compatible native tools, using the same no-op rule inside embedded reports. */
(function(w,d){if(w.top!==w.self||!/^\/(?:ac-admin|ac-audit|ac-ga-exp|ac-gas-sec|ac-gascheck|ac-hra-portal|ac-hra-pay|psjhr|psjerp|vrt-prod)\//i.test(location.pathname)||new URLSearchParams(location.search).has('qr')||d.querySelector('script[src*="psj-compact-tools-v1.js"]'))return;const s=d.createElement('script');s.id='psj-compact-tools-loader-v1';s.src='https://saintdou-weng.github.io/ac-admin/shared/psj-compact-tools-v1.js?v=20261220.allrow1';s.defer=true;(d.head||d.documentElement).append(s);})(window,document);
