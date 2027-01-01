// Coll Business Solutions LLC: website request form handler (Cloudflare Worker, free plan).
//
// The "Request a free mockup" form on websites.html posts here. Each request is checked and then
// emailed to the company inbox by our own Google script (google-script/, in the company's Google account),
// with Resend (free plan) as the backup if Google doesn't answer. Nothing is stored here.
//
//   POST /api/lead    {name, business, phone, email, city, website, needs[], message, hp, t}
//   GET  /api/health  {ok:true, email:true|false}   email:false = no way to send is set up
//   POST /api/check   {url}   Orbi's website checkup (src/check.js)
//
// Settings (wrangler.toml [vars]): GOOGLE_FORM_URL (the Google script), LEAD_TO and LEAD_FROM (the Resend backup).
// Secret (set by .github/workflows/leads-worker.yml): RESEND_API_KEY.
//
// If neither can send, the API answers 503 and the page falls back to opening
// the visitor's email app with the request filled in, so no request is lost.

import { check } from './check.js';
import { leadEmail } from './mail.js';

export { leadEmail };

const SITE_ORIGINS = ['https://collbusinesssolutions.com', 'https://www.collbusinesssolutions.com'];
const NEEDS = ['New website', 'Redo my website', 'Bid app', 'AI phone assistant', 'Coll Timeclock', 'Cleanroom Control', 'Not sure yet'];
const LIMITS = { name: 80, business: 120, phone: 40, email: 254, city: 80, website: 300, message: 2000 };

export function allowedOrigin(origin, env = {}) {
  if (!origin) return '';
  const extra = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (SITE_ORIGINS.includes(origin) || extra.includes(origin)) return origin;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return origin;
  return '';
}

function clean(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
}

// Checks a request. Returns {spam:true}, {error:'...'} or {lead:{...}}.
export function checkLead(body) {
  if (!body || typeof body !== 'object') return { error: 'Please fill out the form.' };
  // Spam traps: a hidden field people never see, and a form sent faster than a person can type.
  if (clean(body.hp, 200)) return { spam: true };
  const t = Number(body.t);
  if (Number.isFinite(t) && t >= 0 && t < 3000) return { spam: true };

  const lead = {};
  for (const [k, max] of Object.entries(LIMITS)) lead[k] = clean(body[k], max);
  lead.email = lead.email.toLowerCase();
  lead.needs = (Array.isArray(body.needs) ? body.needs : []).map(x => clean(x, 40)).filter(x => NEEDS.includes(x));

  if (!lead.name) return { error: 'Please enter your name.' };
  if (!lead.business) return { error: 'Please enter your business name.' };
  if (!lead.phone && !lead.email) return { error: 'Please enter a phone number or an email address.' };
  if (lead.email && !/^[^\s@<>()",;]+@[^\s@<>()",;]+\.[a-z0-9-]{2,}$/i.test(lead.email)) return { error: 'Please check your email address.' };
  if (lead.phone && lead.phone.replace(/\D/g, '').length < 7) return { error: 'Please check your phone number.' };
  if (/https?:\/\//i.test(lead.message) && (lead.message.match(/https?:\/\//gi) || []).length > 2) return { spam: true };
  return { lead };
}

function json(status, body, origin) {
  const h = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
  if (origin) Object.assign(h, { 'access-control-allow-origin': origin, vary: 'Origin' });
  return new Response(JSON.stringify(body), { status, headers: h });
}

// Hands the request to our Google script. True only when it says the email was sent.
async function viaGoogle(lead, env) {
  if (!env.GOOGLE_FORM_URL) return false;
  try {
    const res = await fetch(env.GOOGLE_FORM_URL, {
      method: 'POST', headers: { 'content-type': 'text/plain;charset=utf-8' }, body: JSON.stringify(lead), signal: AbortSignal.timeout(20000)
    });
    const j = await res.json();
    if (j && j.ok === true) return true;
    console.log('Google script refused the request', res.status, j && j.error);
  } catch (e) { console.log('Google script unreachable', String(e)); }
  return false;
}

export default {
  async fetch(request, env = {}, ctx) {
    const url = new URL(request.url);
    const origin = allowedOrigin(request.headers.get('origin'), env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: origin ? {
        'access-control-allow-origin': origin, 'access-control-allow-methods': 'POST, GET, OPTIONS',
        'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', vary: 'Origin'
      } : {} });
    }

    if (url.pathname === '/api/health' && request.method === 'GET') {
      return json(200, { ok: true, email: !!(env.GOOGLE_FORM_URL || env.RESEND_API_KEY), google: !!env.GOOGLE_FORM_URL }, origin);
    }

    if (url.pathname === '/api/check' && request.method === 'POST') {
      if (!origin) return json(403, { ok: false, error: 'Not allowed.' }, '');
      if (Number(request.headers.get('content-length') || 0) > 2000) return json(413, { ok: false, error: 'badurl' }, origin);
      if (env.CHECK_LIMIT) {
        try { if (!(await env.CHECK_LIMIT.limit({ key: request.headers.get('cf-connecting-ip') || 'x' })).success) return json(429, { ok: false, error: 'busy' }, origin); } catch { /* never block a visitor over this */ }
      }
      let b;
      try { b = await request.json(); } catch { return json(400, { ok: false, error: 'badurl' }, origin); }
      const r = await check(b);
      return json(r.status, r.body, origin);
    }

    if (url.pathname === '/api/lead' && request.method === 'POST') {
      if (request.headers.get('origin') && !origin) return json(403, { ok: false, error: 'Not allowed.' }, '');
      const len = Number(request.headers.get('content-length') || 0);
      if (len > 20000) return json(413, { ok: false, error: 'That message is too long.' }, origin);
      let body;
      try { body = await request.json(); } catch { return json(400, { ok: false, error: 'Please fill out the form.' }, origin); }

      const r = checkLead(body);
      if (r.spam) return json(200, { ok: true }, origin); // look normal to bots
      if (r.error) return json(400, { ok: false, error: r.error }, origin);

      if (await viaGoogle(r.lead, env)) return json(200, { ok: true }, origin);
      if (!env.RESEND_API_KEY) return json(503, { ok: false, error: 'email_not_set_up' }, origin);
      const mail = leadEmail(r.lead, new Date().toLocaleString('en-US', { timeZone: 'America/Denver', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }));
      const payload = {
        from: env.LEAD_FROM || 'Coll Website <onboarding@resend.dev>',
        to: [env.LEAD_TO || 'collbusinesssolutions@gmail.com'],
        subject: mail.subject, text: mail.text, html: mail.html
      };
      if (r.lead.email) payload.reply_to = r.lead.email;
      let sent = false;
      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
          body: JSON.stringify(payload)
        });
        sent = res.ok;
        if (!res.ok) console.log('Resend refused the email', res.status, await res.text());
      } catch (e) { console.log('Resend unreachable', String(e)); }
      if (!sent) return json(503, { ok: false, error: 'email_failed' }, origin);
      return json(200, { ok: true }, origin);
    }

    return json(404, { ok: false, error: 'Not found.' }, origin);
  }
};
