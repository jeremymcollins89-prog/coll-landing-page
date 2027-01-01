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

/* ===== The emails (from src/mail.js) ===== */
// The two request emails: the one Jeremy gets, and the "We got your request!" one the visitor gets.
// Plain functions with no imports: google-script/build.mjs copies this file into the Google script,
// so both senders (Google first, Resend as the backup) make the same email.

const SITE_URL = 'https://collbusinesssolutions.com';
const FONT = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}

// Ads sent through the form (an email address or link typed as the city, or a link and nothing picked).
// They still arrive, labelled, and never get a confirmation email.
function looksLikeAd(lead) {
  return /@|https?:|www\./i.test(lead.city) || (/https?:\/\/|www\./i.test(lead.message) && !lead.needs.length);
}

function shell(preheader, inner, foot) {
  return '<div style="display:none;max-height:0;overflow:hidden">' + esc(preheader) + '</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F1F2EF"><tr><td align="center" style="padding:20px 10px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#FFFFFF;border-radius:18px;overflow:hidden;' + FONT + '">' +
    '<tr><td style="background:#111417;padding:18px 26px;border-bottom:4px solid #F2B33D"><table role="presentation" cellpadding="0" cellspacing="0"><tr>' +
    '<td style="padding-right:12px"><img src="' + SITE_URL + '/brand/coll-apple-touch-icon.png" width="36" height="36" alt="" style="display:block;border-radius:9px"></td>' +
    '<td style="' + FONT + 'color:#FFFFFF;font-size:16px;font-weight:700">Coll Business Solutions <span style="color:#A9B0AE;font-weight:400">LLC</span></td></tr></table></td></tr>' +
    '<tr><td style="padding:28px 26px 26px;' + FONT + 'color:#1C1F1E">' + inner + '</td></tr>' +
    '<tr><td style="background:#F7F8F5;padding:16px 26px;' + FONT + 'color:#5B6260;font-size:13px;line-height:1.5">' + foot + '</td></tr></table></td></tr></table>';
}

function button(href, label, main) {
  return '<a href="' + esc(href) + '" style="display:inline-block;margin:0 8px 8px 0;padding:13px 22px;border-radius:11px;font-size:16px;font-weight:700;text-decoration:none;' +
    (main ? 'background:#F2B33D;color:#111417;border:1px solid #F2B33D' : 'background:#FFFFFF;color:#1C1F1E;border:1px solid #B9BFBC') + '">' + esc(label) + '</a>';
}

// when: the time to show, already written out, such as "Fri, Jan 1, 8:20 AM".
function leadEmail(lead, when) {
  const ad = looksLikeAd(lead);
  const orbi = /\n*\(Sent through Orbi on ([^)]*)\)\s*$/.exec(lead.message);
  const message = orbi ? lead.message.slice(0, orbi.index).trim() : lead.message;
  const from = orbi ? 'Orbi, the guide on your website' : 'The request form on your website';
  const business = lead.business && lead.business !== 'Not given' ? lead.business : '';
  const title = business || lead.name;
  const site = /^https?:\/\//i.test(lead.website) ? lead.website : lead.website && /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(lead.website) ? 'https://' + lead.website : '';
  const digits = lead.phone.replace(/[^\d+]/g, '');
  const subject = (ad ? '[Probably an ad] ' : '') + 'New website request: ' + title + (lead.city && !ad ? ' (' + lead.city + ')' : '');

  const rows = [['Name', lead.name], ['Business', business], ['Phone', lead.phone], ['Email', lead.email], ['City', lead.city], ['Website', lead.website]]
    .filter(function (r) { return r[1]; });
  const text = rows.concat([['Wants', lead.needs.join(', ')], ['Message', message]]).filter(function (r) { return r[1]; })
    .map(function (r) { return r[0] + ': ' + r[1]; }).join('\n') + '\n\nCame from: ' + from + (when ? '\nReceived: ' + when : '') +
    (lead.email ? '\nReply to this email to write them back.' : '');

  const links = { Phone: 'tel:' + digits, Email: 'mailto:' + lead.email, 'Website': site };
  const inner =
    '<p style="margin:0 0 6px;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:' + (ad ? '#8A1C12' : '#8A5A00') + '">' + (ad ? 'Probably an ad' : 'New website request') + '</p>' +
    '<h1 style="margin:0;font-size:28px;line-height:1.2;letter-spacing:-.01em;color:#111417">' + esc(title) + '</h1>' +
    '<p style="margin:6px 0 0;font-size:16px;color:#4B5250">' + esc([business ? lead.name : '', lead.city].filter(Boolean).join(', ')) + '</p>' +
    (lead.needs.length ? '<p style="margin:18px 0 0;line-height:2.3">' + lead.needs.map(function (n) {
      return '<span style="background:#FFF1D2;color:#5E3F00;border-radius:999px;padding:7px 14px;font-size:14px;font-weight:700;margin-right:6px;white-space:nowrap">' + esc(n) + '</span>';
    }).join(' ') + '</p>' : '') +
    (ad ? '' : '<p style="margin:20px 0 0">' + (lead.phone ? button('tel:' + digits, 'Call ' + lead.phone, true) : '') +
      (lead.email ? button('mailto:' + lead.email + '?subject=' + encodeURIComponent('Your free website mockup'), 'Email ' + lead.name.split(' ')[0], !lead.phone) : '') +
      (site ? button(site, 'See their website', false) : '') + '</p>') +
    (message ? '<p style="margin:22px 0 8px;font-size:14px;font-weight:700;color:#111417">What they said</p>' +
      '<div style="background:#F7F8F5;border-left:4px solid #F2B33D;border-radius:0 10px 10px 0;padding:14px 18px;font-size:16px;line-height:1.55;white-space:pre-wrap;word-break:break-word">' + esc(message) + '</div>' : '') +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:22px">' + rows.map(function (r) {
      const v = esc(r[1]), href = !ad && links[r[0]];
      return '<tr><td style="' + FONT + 'padding:11px 14px 11px 0;border-top:1px solid #E6E8E4;font-size:14px;color:#5B6260;width:84px;vertical-align:top">' + r[0] + '</td>' +
        '<td style="' + FONT + 'padding:11px 0;border-top:1px solid #E6E8E4;font-size:15px;color:#111417;font-weight:600;word-break:break-word">' + (href ? '<a href="' + esc(href) + '" style="color:#111417">' + v + '</a>' : v) + '</td></tr>';
    }).join('') + '</table>';
  const foot = 'Came from: ' + esc(from) + (when ? '<br>Received ' + esc(when) : '') + (lead.email && !ad ? '<br>Press Reply to write ' + esc(lead.name.split(' ')[0]) + ' back.' : '');
  return { subject: subject.replace(/[\r\n]+/g, ' '), text: text, html: shell([lead.needs.join(', '), lead.phone, lead.city].filter(Boolean).join(' · '), inner, foot), ad: ad };
}

// The visitor's confirmation. It repeats only their first name, so nobody can use the form to send a stranger a message.
function thanksEmail(lead) {
  const first = /^[\p{L}'-]{1,20}$/u.test(lead.name.split(' ')[0]) ? lead.name.split(' ')[0] : '';
  const hi = first ? 'Thanks, ' + first + '!' : 'Thanks!';
  const a = 'We got your request and will get back to you within 1 business day.';
  const b = 'If you have photos of your work, a logo or a website you like, just reply to this email and send them over. They help us get your design right.';
  return {
    subject: 'We got your request!',
    text: hi + '\n\n' + a + '\n\n' + b + '\n\nColl Business Solutions LLC\n' + SITE_URL + '\n\nYou got this email because someone entered your address on our website. If that wasn\'t you, you can ignore it.',
    html: shell(a,
      '<h1 style="margin:0 0 14px;font-size:28px;line-height:1.2;color:#111417">' + esc(hi) + '</h1><p style="margin:0 0 14px;font-size:17px;line-height:1.55">' + a + '</p><p style="margin:0 0 22px;font-size:17px;line-height:1.55">' + b + '</p>' +
      button(SITE_URL + '/websites.html', 'Visit our website', true),
      'Coll Business Solutions LLC, Colorado<br>You got this email because someone entered your address on our website. If that wasn\'t you, you can ignore it.')
  };
}
