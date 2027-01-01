/* Coll Business Solutions LLC: website request receiver (Google Apps Script web app).
 * Lives in the collbusinesssolutions@gmail.com account as the project "Coll website requests".
 * The website's form handler (leads-worker) checks each request and posts it here; this emails it to
 * the inbox and sends the visitor "We got your request!". Made by leads-worker/google-script/build.mjs. */
var INBOX = 'collbusinesssolutions@gmail.com';
var MAX_PER_HOUR = 20;   // so a spammer can't flood the inbox
var MAX_PER_DAY = 60;

function doGet() { return json_({ ok: true, service: 'coll-website-requests' }); }

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) || '';
    if (!raw || raw.length > 20000) return json_({ ok: false, error: 'bad_request' });
    var d = JSON.parse(raw), lead = {};
    if (!d || typeof d !== 'object') return json_({ ok: false, error: 'bad_request' });
    var max = { name: 80, business: 120, phone: 40, email: 254, city: 80, website: 300, message: 2000 };
    Object.keys(max).forEach(function (k) { lead[k] = clean_(d[k], max[k]); });
    lead.needs = (Array.isArray(d.needs) ? d.needs : []).slice(0, 8).map(function (x) { return clean_(x, 40); }).filter(Boolean);
    if (lead.email && !/^[^\s<>"',;]+@[^\s<>"',;]+\.[A-Za-z0-9-]{2,}$/.test(lead.email)) lead.email = '';
    if (!lead.name || (!lead.phone && !lead.email)) return json_({ ok: false, error: 'invalid' });
    if (!underLimit_()) return json_({ ok: false, error: 'busy' });

    var mail = leadEmail(lead, Utilities.formatDate(new Date(), 'America/Denver', 'EEE, MMM d, h:mm a'));
    var opts = { to: INBOX, subject: mail.subject, body: mail.text, htmlBody: mail.html, name: 'Coll Website' };
    if (lead.email) opts.replyTo = lead.email;
    MailApp.sendEmail(opts);

    try {                                             // the visitor's confirmation, once every 6 hours per address
      if (lead.email && !mail.ad && lead.email !== INBOX) {
        var cache = CacheService.getScriptCache(), key = 'ty_' + Utilities.base64EncodeWebSafe(lead.email).slice(0, 200);
        if (!cache.get(key)) {
          var t = thanksEmail(lead);
          MailApp.sendEmail({ to: lead.email, subject: t.subject, body: t.text, htmlBody: t.html, name: 'Coll Business Solutions LLC', replyTo: INBOX });
          cache.put(key, '1', 21600);
        }
      }
    } catch (err2) { console.error(err2); }
    return json_({ ok: true });
  } catch (err) { console.error(err); return json_({ ok: false, error: 'server' }); }
}

function underLimit_() {
  var lock = LockService.getScriptLock();
  try { lock.waitLock(5000); } catch (e) { return false; }
  try {
    var cache = CacheService.getScriptCache(), now = new Date();
    var hk = 'h_' + Utilities.formatDate(now, 'UTC', 'yyyyMMddHH'), dk = 'd_' + Utilities.formatDate(now, 'UTC', 'yyyyMMdd');
    var h = Number(cache.get(hk) || 0), dd = Number(cache.get(dk) || 0);
    if (h >= MAX_PER_HOUR || dd >= MAX_PER_DAY) return false;
    cache.put(hk, String(h + 1), 3700);
    cache.put(dk, String(dd + 1), 21600);
    return true;
  } finally { lock.releaseLock(); }
}

function clean_(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
