// The website checkup: opens the home page a visitor gives us, once, and looks for the things that bring in calls.
// Only the findings are returned, never the page itself, so this can't be used to browse through us.
const UA = 'Mozilla/5.0 (compatible; OrbiSiteCheck/1.0; +https://collbusinesssolutions.com)';
const MAX = 1500000;

export function siteUrl(input) {
  let s = String(input || '').trim().slice(0, 300);
  if (!s || /\s/.test(s)) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s) || /^[a-z0-9.-]+:\d/i.test(s)) s = 'https://' + s;
  let u; try { u = new URL(s); } catch { return null; }
  const h = u.hostname.toLowerCase();
  if (!/^https?:$/.test(u.protocol) || u.username || u.password || (u.port && u.port !== '80' && u.port !== '443')) return null;
  // public names only: no IP addresses, no internal names
  if (!/^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/.test(h) || /\.(local|localhost|internal|lan|home|corp|test|example|invalid|onion|arpa)$/.test(h)) return null;
  u.hash = ''; return u;
}

async function open(u) {
  const t0 = Date.now(), stop = AbortSignal.timeout(9000);
  for (let i = 0; i < 6; i++) {
    const r = await fetch(u.href, { redirect: 'manual', signal: stop, headers: { 'user-agent': UA, accept: 'text/html,*/*;q=0.5', 'accept-language': 'en-US,en' } });
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { const n = siteUrl(new URL(r.headers.get('location'), u).href); if (!n) return { error: 'unreachable' }; u = n; continue; }
    if (!r.ok) return { error: r.status === 401 || r.status === 403 || r.status === 429 || r.status === 503 ? 'blocked' : r.status === 404 ? 'missing' : 'unreachable' };
    if (!/html/i.test(r.headers.get('content-type') || '')) return { error: 'nothtml' };
    const rd = r.body.getReader(), dec = new TextDecoder(); let html = '', n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; n += value.length; html += dec.decode(value, { stream: true }); if (n > MAX) { rd.cancel(); break; } }
    return { u, html, ms: Date.now() - t0 };
  }
  return { error: 'unreachable' };
}

const strip = h => h.replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
const plain = h => strip(h).replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&#?\w+;/g, ' ').replace(/\s+/g, ' ').trim();
const meta = (h, n) => { const m = h.match(new RegExp(`<meta[^>]+(?:name|property)=["']?${n}["']?[^>]*>`, 'i')); const c = m && m[0].match(/content=("([^"]*)"|'([^']*)')/i); return c ? (c[2] || c[3] || '').trim() : ''; };

// Reads a page and returns the findings. Each: [id, good?, what was found]
export function inspect(html, href, ms, year = new Date().getUTCFullYear()) {
  const u = new URL(href), body = strip(html), text = plain(html), f = [];
  const title = plain((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || ''), desc = meta(html, 'description');
  const links = [...body.matchAll(/<a\b[^>]*href=("([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/a>/gi)].map(m => ({ h: (m[2] || m[3] || '').trim(), t: plain(m[4]) }));
  const ld = [...html.matchAll(/<script[^>]+ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]).join(' ');
  const inner = new Set(links.map(l => { try { const x = new URL(l.h, u); return x.host.replace(/^www\./, '') === u.host.replace(/^www\./, '') && !/\.(pdf|jpe?g|png|webp)$/i.test(x.pathname) ? x.pathname.replace(/\/$/, '') : ''; } catch { return ''; } }).filter(Boolean));
  const thin = text.length < 350; // built by scripts in the browser: some things can't be seen from here
  const has = (id, ok, note) => f.push({ id, ok: !!ok, note });
  has('secure', u.protocol === 'https:', '');
  has('phone', /<meta[^>]+viewport/i.test(html), '');
  has('title', title.length >= 10 && !/^(home|homepage|welcome|index|untitled|my site|my wordpress)\b.{0,6}$/i.test(title), title.slice(0, 90));
  has('desc', desc.length >= 40, '');
  if (!thin) {
    has('call', links.some(l => /^tel:/i.test(l.h)), '');
    has('form', /<form\b/i.test(body.replace(/<form\b[^>]*(search|role=["']?search)[\s\S]*?<\/form>/gi, '')) || links.some(l => /quote|estimate|contact|book|request|schedul/i.test(l.t + ' ' + l.h)) || /jotform|typeform|housecallpro|getjobber|formspree/i.test(html), '');
    has('pages', inner.size >= 5, String(inner.size));
    has('words', text.split(' ').length >= 200, '');
  }
  has('local', /LocalBusiness|"@type"\s*:\s*"[A-Za-z]*(Business|Contractor|Service|Store|Restaurant|Plumber|Electrician)"|PostalAddress/i.test(ld), '');
  has('speed', ms < 2500, (ms / 1000).toFixed(1));
  const ys = [...text.matchAll(/(?:©|copyright|\(c\))\s*(?:\d{4}\s*[-–]\s*)?(20\d\d)/gi)].map(m => +m[1]);
  if (ys.length) has('fresh', Math.max(...ys) >= year - 1, String(Math.max(...ys)));
  if (/<meta[^>]+name=["']?robots["']?[^>]+noindex/i.test(html)) has('hidden', false, '');
  return { host: u.host.replace(/^www\./, ''), thin, score: f.filter(x => x.ok).length, of: f.length, findings: f };
}

export async function check(body) {
  const u = siteUrl(body && body.url);
  if (!u) return { status: 400, body: { ok: false, error: 'badurl' } };
  try {
    let r = await open(u).catch(() => ({ error: 'unreachable' }));
    if (r.error === 'unreachable' && u.protocol === 'https:' && !/^https:/i.test(String(body.url))) { const p = new URL(u.href); p.protocol = 'http:'; r = await open(p).catch(() => ({ error: 'unreachable' })); }
    if (r.error) return { status: 200, body: { ok: false, error: r.error } };
    return { status: 200, body: { ok: true, ...inspect(r.html, r.u.href, r.ms) } };
  } catch { return { status: 200, body: { ok: false, error: 'unreachable' } }; }
}
