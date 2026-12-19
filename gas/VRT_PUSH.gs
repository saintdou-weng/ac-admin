/* VRT_PUSH v1 — App notifications (Web Push) for the VRT platform apps.
 *
 * Paste this file into a platform's Apps Script project unchanged, then add:
 *   1) as the first line inside doGet:
 *        try { var __pa = e && e.parameter && e.parameter.action; if (String(__pa || '').indexOf('push_') === 0) return vrtPushHandle_(e, __pa); } catch (_) {}
 *   2) as the first line inside the platform's Telegram send / edit functions:
 *        try { vrtPushFromTelegram_(chatId, text); } catch (_) {}
 *   3) the platform settings below (VRT_PUSH_CFG_). user() returning {role:'any'}
 *      means the platform has no personal login: every subscriber gets everything.
 *
 * Nothing else changes: Telegram keeps sending exactly as before. Pushes carry no
 * content; the phone asks this script for the newest item with its own secret.
 * The VAPID key pair is created here on first use and never leaves Script Properties.
 */
var VRT_PUSH_CFG_ = {
  platform: 'GA-EXP',
  home: 'https://saintdou-weng.github.io/ac-ga-exp/index.html',
  // session token -> {name, role} or null (platform's own login check)
  user: function (session) { try { var u = verifySession(session); return u ? { name: u.name || '', role: u.role || '' } : null; } catch (_) { return null; } },
  // who gets "waiting for you" items
  rolesFor: { verify: ['verifier', 'owner'], approve: ['approver', 'owner'] }
};

var VB0_ = BigInt(0), VB1_ = BigInt(1), VB2_ = BigInt(2), VB3_ = BigInt(3), VB4_ = BigInt(4), VB8_ = BigInt(8);
var VRT_PUSH_KINDS_ = ['pending', 'done', 'summary'];

/* ---------- small byte helpers (GAS bytes are signed) ---------- */
function vpU8_(a) { var o = []; for (var i = 0; i < a.length; i++) o.push(a[i] & 255); return o; }
function vpS8_(a) { return a.map(function (b) { return b > 127 ? b - 256 : b; }); }
function vpB64u_(u8) { return Utilities.base64EncodeWebSafe(vpS8_(u8)).replace(/=+$/, ''); }
function vpUtf8_(s) { return vpU8_(Utilities.newBlob(s).getBytes()); }
function vpHex_(u8) { return u8.map(function (b) { return (b < 16 ? '0' : '') + b.toString(16); }).join(''); }
function vpBig_(u8) { return u8.length ? BigInt('0x' + vpHex_(u8)) : VB0_; }
function vpBytes_(n, len) { var h = n.toString(16); while (h.length < len * 2) h = '0' + h; var o = []; for (var i = 0; i < len; i++) o.push(parseInt(h.substr(i * 2, 2), 16)); return o; }
function vpSha256_(u8) { return vpU8_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, vpS8_(u8))); }
function vpHmac_(key, msg) { return vpU8_(Utilities.computeHmacSha256Signature(vpS8_(msg), vpS8_(key))); }

/* ---------- P-256 ---------- */
var VP_P_ = BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff');
var VP_N_ = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');
var VP_A_ = VP_P_ - VB3_;
var VP_G_ = [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'),
             BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')];
function vpMod_(a, m) { var r = a % m; return r < VB0_ ? r + m : r; }
function vpInv_(a, m) { var t = VB0_, nt = VB1_, r = m, nr = vpMod_(a, m); while (nr) { var q = r / nr; var x = t - q * nt; t = nt; nt = x; x = r - q * nr; r = nr; nr = x; } return vpMod_(t, m); }
// Jacobian points [X,Y,Z]; null = infinity
function vpDbl_(p) {
  if (!p || !p[1]) return null; var P = VP_P_, X = p[0], Y = p[1], Z = p[2];
  var YY = Y * Y % P, S = VB4_ * X * YY % P, ZZ = Z * Z % P;
  var M = vpMod_(VB3_ * X * X + VP_A_ * ZZ % P * ZZ, P);
  var X3 = vpMod_(M * M - VB2_ * S, P), Y3 = vpMod_(M * (S - X3) - VB8_ * YY * YY, P), Z3 = VB2_ * Y * Z % P;
  return [X3, Y3, Z3];
}
function vpAdd_(p, q) {
  if (!p) return q; if (!q) return p; var P = VP_P_;
  var Z1Z1 = p[2] * p[2] % P, Z2Z2 = q[2] * q[2] % P;
  var U1 = p[0] * Z2Z2 % P, U2 = q[0] * Z1Z1 % P, S1 = p[1] * q[2] % P * Z2Z2 % P, S2 = q[1] * p[2] % P * Z1Z1 % P;
  if (U1 === U2) return S1 === S2 ? vpDbl_(p) : null;
  var H = vpMod_(U2 - U1, P), R = vpMod_(S2 - S1, P), HH = H * H % P, HHH = H * HH % P, V = U1 * HH % P;
  var X3 = vpMod_(R * R - HHH - VB2_ * V, P), Y3 = vpMod_(R * (V - X3) - S1 * HHH, P), Z3 = H * p[2] % P * q[2] % P;
  return [X3, Y3, Z3];
}
function vpMul_(k, pt) {
  var R = null, A = [pt[0], pt[1], VB1_];
  while (k > VB0_) { if (k & VB1_) R = vpAdd_(R, A); A = vpDbl_(A); k >>= VB1_; }
  if (!R) return null; var zi = vpInv_(R[2], VP_P_), zi2 = zi * zi % VP_P_;
  return [R[0] * zi2 % VP_P_, R[1] * zi2 % VP_P_ * zi % VP_P_];
}
// ECDSA P-256 / SHA-256 with deterministic k (RFC 6979)
function vpSign_(d, msgU8) {
  var h1 = vpSha256_(msgU8), x = vpBytes_(d, 32), e = vpMod_(vpBig_(h1), VP_N_), h = vpBytes_(e, 32);
  var V = [], K = []; for (var i = 0; i < 32; i++) { V.push(1); K.push(0); }
  K = vpHmac_(K, V.concat([0], x, h)); V = vpHmac_(K, V);
  K = vpHmac_(K, V.concat([1], x, h)); V = vpHmac_(K, V);
  for (;;) {
    V = vpHmac_(K, V); var k = vpBig_(V);
    if (k > VB0_ && k < VP_N_) {
      var R = vpMul_(k, VP_G_), r = vpMod_(R[0], VP_N_);
      if (r) { var s = vpMod_(vpInv_(k, VP_N_) * (e + r * d), VP_N_); if (s) return vpBytes_(r, 32).concat(vpBytes_(s, 32)); }
    }
    K = vpHmac_(K, V.concat([0])); V = vpHmac_(K, V);
  }
}

/* ---------- keys, store ---------- */
function vpProps_() { return PropertiesService.getScriptProperties(); }
function vrtPushKeys_() {
  var pr = vpProps_(), d = pr.getProperty('PUSH_VAPID_D'), pub = pr.getProperty('PUSH_VAPID_PUB');
  if (d && pub) return { d: BigInt('0x' + d), pub: pub };
  var seed = vpUtf8_(Utilities.getUuid() + Utilities.getUuid() + Date.now() + Math.random());
  var k = vpMod_(vpBig_(vpSha256_(seed).concat(vpSha256_(seed.concat([7])))), VP_N_ - VB1_) + VB1_;
  var Q = vpMul_(k, VP_G_), pubU8 = [4].concat(vpBytes_(Q[0], 32), vpBytes_(Q[1], 32));
  pr.setProperties({ PUSH_VAPID_D: k.toString(16), PUSH_VAPID_PUB: vpB64u_(pubU8) });
  return { d: k, pub: vpB64u_(pubU8) };
}
function vrtPushSubs_() { var o = {}; var all = vpProps_().getProperties(); Object.keys(all).forEach(function (k) { if (k.indexOf('PUSH_SUB_') === 0) { try { o[k.slice(9)] = JSON.parse(all[k]); } catch (_) {} } }); return o; }
function vrtPushSaveSub_(id, s) { vpProps_().setProperty('PUSH_SUB_' + id, JSON.stringify(s)); }
function vrtPushDelSub_(id) { vpProps_().deleteProperty('PUSH_SUB_' + id); }
function vrtPushInbox_() { try { return JSON.parse(vpProps_().getProperty('PUSH_INBOX') || '[]'); } catch (_) { return []; } }

/* ---------- send one push (no payload) ---------- */
function vrtPushSend_(sub) {
  var keys = vrtPushKeys_(), m = String(sub.ep).match(/^(https:\/\/[^\/]+)/);
  if (!m) return 0;
  var head = vpB64u_(vpUtf8_(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  var body = vpB64u_(vpUtf8_(JSON.stringify({ aud: m[1], exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://saintdou-weng.github.io/' })));
  var jwt = head + '.' + body + '.' + vpB64u_(vrtPushSign_(keys.d, head + '.' + body));
  var r = UrlFetchApp.fetch(sub.ep, { method: 'post', muteHttpExceptions: true, payload: '',
    headers: { TTL: '86400', Urgency: 'high', Authorization: 'vapid t=' + jwt + ', k=' + keys.pub } });
  return r.getResponseCode();
}
function vrtPushSign_(d, s) { return vpSign_(d, vpUtf8_(s)); }

/* ---------- classify a Telegram text ---------- */
function vrtPushClassify_(text) {
  var t = String(text || '');
  if (/Waiting\s+\S+\s+approval|待核可|待核准|待批准|待簽核|等待.{0,8}(核可|核准|批准|簽核)|Pending approval|awaiting approval/i.test(t)) return { kind: 'pending', step: 'approve' };
  if (/Waiting\s+\S+\s+review|待審查|等待.{0,8}審查|Pending review/i.test(t)) return { kind: 'pending', step: 'verify' };
  if (/Approved by|已核可|已核准|已批准|已簽核|Status:\s*Returned|Status:\s*Rejected|已退回|已駁回|已拒絕|已作廢|Voided|\bApproved\b|\bRejected\b/i.test(t)) return { kind: 'done' };
  if (/摘要|Summary|概況|Dashboard|週報|月報|日報|Report/i.test(t)) return { kind: 'summary' };
  return null;
}
function vrtPushClean_(s) { return String(s || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/[*_`\[\]]/g, '').replace(/^[\s─━—\-]+$/, '').trim(); }

/* ---------- hook: called from sendTelegramMsg / editTelegramMsg ---------- */
function vrtPushFromTelegram_(chatId, text) {
  var c = vrtPushClassify_(text); if (!c) return;
  var lines = String(text).split('\n').map(vrtPushClean_).filter(function (l) { return l && !/^[─━—\-]+$/.test(l); });
  var status = lines.filter(function (l) { return /Status|Approved by|狀態|核可|審查/i.test(l); })[0] || '';
  var ref = lines.filter(function (l) { return /Ref|PO:|單號/i.test(l); })[0] || '';
  var label = c.kind === 'pending' ? '待核' : c.kind === 'done' ? '已處理' : '摘要';
  var item = { id: Utilities.getUuid().slice(0, 8), t: Date.now(), kind: c.kind, step: c.step || '',
    title: VRT_PUSH_CFG_.platform + '・' + label + '：' + (lines[0] || '').slice(0, 60),
    body: [status, ref].filter(Boolean).join('\n').slice(0, 160) || lines.slice(1, 3).join('\n').slice(0, 160),
    url: VRT_PUSH_CFG_.home };
  var lock = LockService.getScriptLock(); try { lock.waitLock(5000); } catch (_) { return; }
  try {
    var inbox = vrtPushInbox_(), sig = item.kind + '|' + item.title + '|' + item.body;
    if (inbox.some(function (x) { return x.sig === sig && Date.now() - x.t < 10 * 60000; })) return; // same news already pushed
    item.sig = sig; inbox.unshift(item); vpProps_().setProperty('PUSH_INBOX', JSON.stringify(inbox.slice(0, 20)));
  } finally { lock.releaseLock(); }
  var subs = vrtPushSubs_();
  Object.keys(subs).forEach(function (id) {
    var s = subs[id]; if (!vrtPushWants_(s, item)) return;
    try { var code = vrtPushSend_(s); if (code === 404 || code === 410) vrtPushDelSub_(id); } catch (err) { try { gaLog_('push ' + err.message); } catch (_) {} }
  });
}
function vrtPushWants_(s, item) {
  if ((s.kinds || VRT_PUSH_KINDS_).indexOf(item.kind) < 0) return false;
  if (item.kind !== 'pending') return true;
  if (String(s.role || '') === 'any') return true;
  var roles = VRT_PUSH_CFG_.rolesFor[item.step] || [];
  return roles.indexOf(String(s.role || '').toLowerCase()) >= 0;
}

/* ---------- web actions (doGet) ---------- */
function vrtPushOut_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function vrtPushAuth_(p) { var subs = vrtPushSubs_(), s = subs[p.id]; return s && s.secret && s.secret === p.secret ? s : null; }
function vrtPushHandle_(e, action) {
  var p = (e && e.parameter) || {};
  try {
    if (action === 'push_key') return vrtPushOut_({ ok: true, key: vrtPushKeys_().pub, platform: VRT_PUSH_CFG_.platform });
    if (action === 'push_sub') {
      var u = VRT_PUSH_CFG_.user(p.session);
      if (!u) return vrtPushOut_({ ok: false, error: 'NO_LOGIN' });
      if (!/^https:\/\//.test(p.ep || '')) return vrtPushOut_({ ok: false, error: 'BAD_ENDPOINT' });
      var subs = vrtPushSubs_(), id = null;
      Object.keys(subs).forEach(function (k) { if (subs[k].ep === p.ep) id = k; });
      var kinds = String(p.kinds || VRT_PUSH_KINDS_.join(',')).split(',').filter(function (k) { return VRT_PUSH_KINDS_.indexOf(k) >= 0; });
      var s = { ep: p.ep, name: u.name, role: u.role, kinds: kinds, secret: (subs[id] && subs[id].secret) || Utilities.getUuid().replace(/-/g, ''), at: Date.now() };
      id = id || Utilities.getUuid().replace(/-/g, '').slice(0, 12);
      vrtPushSaveSub_(id, s);
      return vrtPushOut_({ ok: true, id: id, secret: s.secret, name: s.name, role: s.role, kinds: kinds });
    }
    var me = vrtPushAuth_(p);
    if (!me) return vrtPushOut_({ ok: false, error: 'NO_SUB' });
    if (action === 'push_set') {
      me.kinds = String(p.kinds || '').split(',').filter(function (k) { return VRT_PUSH_KINDS_.indexOf(k) >= 0; });
      vrtPushSaveSub_(p.id, me); return vrtPushOut_({ ok: true, kinds: me.kinds });
    }
    if (action === 'push_unsub') { vrtPushDelSub_(p.id); return vrtPushOut_({ ok: true }); }
    if (action === 'push_inbox') {
      var since = Number(p.since || 0);
      var items = vrtPushInbox_().filter(function (x) { return x.t > since && (String(x.id).indexOf('test') === 0 || vrtPushWants_(me, x)); }).slice(0, 3)
        .map(function (x) { return { id: x.id, t: x.t, kind: x.kind, title: x.title, body: x.body, url: x.url }; });
      return vrtPushOut_({ ok: true, items: items });
    }
    if (action === 'push_test') {
      var it = { id: 'test' + Date.now(), t: Date.now(), kind: 'summary', title: VRT_PUSH_CFG_.platform + '・測試通知', body: '收到這則就表示 App 通知已開好。', url: VRT_PUSH_CFG_.home, sig: 'test' + Date.now() };
      var inbox = vrtPushInbox_(); inbox.unshift(it); vpProps_().setProperty('PUSH_INBOX', JSON.stringify(inbox.slice(0, 20)));
      return vrtPushOut_({ ok: true, code: vrtPushSend_(me) });
    }
    return vrtPushOut_({ ok: false, error: 'UNKNOWN' });
  } catch (err) { return vrtPushOut_({ ok: false, error: String(err && err.message || err) }); }
}
