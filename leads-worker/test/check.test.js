import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';
import { siteUrl, inspect } from '../src/check.js';
const SITE = 'https://collbusinesssolutions.com';
const post = (path, body, env = {}, origin = SITE) => worker.fetch(new Request('https://w.dev' + path, { method: 'POST', headers: { 'content-type': 'application/json', ...(origin ? { origin } : {}) }, body: JSON.stringify(body) }), env);
test('checkup: only our site can use it, and it slows down heavy use', async () => {
  assert.equal((await post('/api/check', { url: 'a.com' }, {}, 'https://evil.example')).status, 403);
  assert.equal((await post('/api/check', { url: 'a.com' }, {}, '')).status, 403);
  assert.equal((await post('/api/check', { url: 'localhost' })).status, 400);
  assert.equal((await post('/api/check', { url: 'a.com' }, { CHECK_LIMIT: { limit: async () => ({ success: false }) } })).status, 429);
});
test('checkup addresses: public websites only', () => {
  for (const x of ['acmeroofing.com', 'https://www.acme.com/x', 'http://a.co']) assert.ok(siteUrl(x), x);
  for (const x of ['localhost', '127.0.0.1', 'http://169.254.169.254/', 'http://[::1]/', '10.0.0.1:80', 'ftp://a.com', 'a.internal', 'http://u:p@a.com', 'a.com:8080', '2130706433', 'my site', '', 'file:///etc/passwd']) assert.equal(siteUrl(x), null, x);
});
test('checkup reads a page', () => {
  const words = 'word '.repeat(220);
  const good = `<title>Acme Roofing | Denver roof repair</title><meta name="viewport" content="x"><meta name="description" content="Roof repair and replacement in Denver and Aurora, free estimates."><script type="application/ld+json">{"@type":"RoofingContractor"}</script><a href="tel:303">Call</a>${[1, 2, 3, 4, 5].map(i => `<a href="/s${i}">S</a>`).join('')}<form></form><p>${words}</p>© 2026 Acme`;
  const a = inspect(good, 'https://acme.com/', 600, 2026); assert.equal(a.score, a.of, JSON.stringify(a.findings.filter(x => !x.ok)));
  const b = inspect(`<title>Home</title><p>${words}</p>copyright 2019`, 'http://www.acme.com/', 4000, 2026);
  assert.equal(b.score, 1); assert.equal(b.host, 'acme.com');
  assert.ok(inspect('<title>x</title><div id="root"></div>', 'https://a.com/', 100).thin);
});
