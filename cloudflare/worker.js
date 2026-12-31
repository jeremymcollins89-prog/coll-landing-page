// Runs only when the address isn't an exact file. Does what GitHub Pages did: folders show their index.html,
// /games works like /games.html, and anything else is a "not found" page.
const file = (env, url, path) => { const u = new URL(url); u.pathname = path; u.search = ''; return u; };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'www.collbusinesssolutions.com') { url.hostname = 'collbusinesssolutions.com'; url.protocol = 'https:'; return Response.redirect(url.href, 301); }
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405, headers: { allow: 'GET, HEAD' } });
    const get = p => env.ASSETS.fetch(new Request(file(env, url, p), request));
    const p = url.pathname;
    if (/\.(mp4|webm|mp3|m4a|ogg|wav)$/i.test(p)) { const r = await get(p); if (r.status !== 404) return media(request, r); }
    if (p.endsWith('/')) { const r = await get(p + 'index.html'); if (r.status !== 404) return r; }
    else if (!/\.[a-z0-9]{1,8}$/i.test(p)) {
      const r = await get(p + '.html'); if (r.status !== 404) return r;
      const d = await get(p + '/index.html');
      if (d.status !== 404) { url.pathname = p + '/'; return Response.redirect(url.href, 301); }
    }
    return new Response(NOT_FOUND, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } });
  }
};

// iPhones and iPads only play video and sound a server can send in pieces, which Cloudflare's plain files don't do.
export async function media(request, r) {
  const headers = new Headers(r.headers); headers.set('accept-ranges', 'bytes');
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || '');
  if (r.status !== 200 || request.method !== 'GET' || !m || (!m[1] && !m[2])) return new Response(r.body, { status: r.status, headers });
  const all = new Uint8Array(await r.arrayBuffer()), size = all.length;
  const from = m[1] ? +m[1] : Math.max(0, size - +m[2]), to = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  if (from >= size || from > to) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
  headers.set('content-range', `bytes ${from}-${to}/${size}`); headers.set('content-length', String(to - from + 1));
  return new Response(all.subarray(from, to + 1), { status: 206, headers });
}

const NOT_FOUND = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Coll Business Solutions LLC</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#111417;color:#fff;font:18px/1.6 system-ui,sans-serif;text-align:center;padding:24px}h1{margin:0 0 8px;font-size:34px}p{color:#C3C9C6;margin:0 0 24px}a{display:inline-block;padding:14px 26px;border-radius:12px;background:#F2B33D;color:#1B1406;font-weight:700;text-decoration:none}</style></head><body><main><h1>That page isn't here</h1><p>It may have moved. The home page has links to everything.</p><a href="/">Go to the home page</a></main></body></html>`;
