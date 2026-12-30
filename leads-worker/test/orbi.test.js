import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';
import { readAnswer, readChat, redact, systemPrompt } from '../src/orbi.js';
import { siteUrl, inspect } from '../src/check.js';
const SITE = 'https://collbusinesssolutions.com';
const post = (path, body, env = {}, origin = SITE) => worker.fetch(new Request('https://w.dev' + path, { method: 'POST', headers: { 'content-type': 'application/json', ...(origin ? { origin } : {}) }, body: JSON.stringify(body) }), env);
const hi = { messages: [{ role: 'user', text: 'do you do websites for bakeries?' }], page: 'web' };

test('answers through the AI, with buttons pulled out', async () => {
  let got; const r = await post('/api/chat', hi, { AI: { run: async (m, o) => { got = o; return { choices: [{ message: { content: 'Yes, **we do**.\n[[mock]] [[nope]]' } }] }; } } });
  assert.deepEqual(await r.json(), { ok: true, text: 'Yes, **we do**.', buttons: ['mock'] });
  assert.equal(got.messages[0].role, 'system');
});
test('second model covers for the first, and no AI means 503', async () => {
  let n = 0; const r = await post('/api/chat', hi, { AI: { run: async () => { if (!n++) throw new Error('x'); return { response: 'Sure.' }; } } });
  assert.equal((await r.json()).text, 'Sure.');
  assert.equal((await post('/api/chat', hi, {})).status, 503);
  assert.equal((await post('/api/chat', hi, { AI: { run: async () => { throw new Error('limit'); } } })).status, 503);
});
test('only our site can use it, and it slows down heavy use', async () => {
  assert.equal((await post('/api/chat', hi, {}, 'https://evil.example')).status, 403);
  assert.equal((await post('/api/chat', hi, {}, '')).status, 403);
  assert.equal((await post('/api/check', { url: 'a.com' }, { CHECK_LIMIT: { limit: async () => ({ success: false }) } })).status, 429);
});
test('made-up prices, phones, emails and links are refused', () => {
  for (const t of ['About $500 a month.', 'Around 2,000 dollars.', 'Call 303-555-0100.', 'Email bob@x.com', 'See https://evil.example/x', '']) assert.equal(readAnswer(t), null, t);
  assert.ok(readAnswer('It is $9.99 a month. Email collbusinesssolutions@gmail.com.'));
  assert.equal(readAnswer('See [this](https://x.example)').text, 'See this');
});
test('contact details never reach the AI', () => {
  assert.equal(redact('im pat@x.com or (303) 555-0199'), 'im [email] or [phone]');
  assert.equal(readChat({ messages: [{ role: 'assistant', text: 'x' }] }).error, 'bad');
  assert.ok(!/\$(?!9\.99)/.test(systemPrompt('web')));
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
