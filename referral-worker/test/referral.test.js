import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker, { handle, cleanCode, cleanDevice, newCode } from '../src/index.js';

// A tiny stand-in for Cloudflare D1 on top of Node's built-in SQLite.
function fakeD1() {
  const db = new DatabaseSync(':memory:');
  db.exec(fs.readFileSync(new URL('../migrations/0001_init.sql', import.meta.url), 'utf8'));
  db.exec(fs.readFileSync(new URL('../migrations/0002_scores.sql', import.meta.url), 'utf8'));
  db.exec(fs.readFileSync(new URL('../migrations/0003_duels.sql', import.meta.url), 'utf8'));
  return {
    prepare(sql) {
      let args = [];
      const st = {
        bind(...a) { args = a; return st; },
        async first() { return db.prepare(sql).get(...args) ?? null; },
        async all() { return { results: db.prepare(sql).all(...args) }; },
        async run() { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; }
      };
      return st;
    }
  };
}

const dev = n => n.toString(16).padStart(64, '0');
const env = () => ({ DB: fakeD1(), MAX_REWARDED: '2', QUALIFY_LEVEL: '3' });
const call = (e, action, body, now) => handle(new Request('https://w.dev/api/ref/' + action, {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body)
}), e, now).then(r => r.json());

test('input checks', () => {
  assert.equal(cleanCode(' abc234 '), 'ABC234');
  assert.equal(cleanCode('ABC10O'), null);
  assert.equal(cleanDevice(dev(1)), dev(1));
  assert.equal(cleanDevice('xyz'), null);
  assert.match(newCode(), /^[A-Z2-9]{6}$/);
});

test('register gives one stable code per player per game', async () => {
  const e = env();
  const a = await call(e, 'register', { game: 'cc', device: dev(1) });
  const b = await call(e, 'register', { game: 'cc', device: dev(1) });
  assert.match(a.code, /^[A-Z2-9]{6}$/);
  assert.equal(a.code, b.code);
  assert.equal(a.qualifyLevel, 3);
  const other = await call(e, 'register', { game: 'gg', device: dev(1) });
  assert.notEqual(other.code, undefined);
});

test('bad requests are refused', async () => {
  const e = env();
  assert.equal((await call(e, 'register', { game: 'xx', device: dev(1) })).error, 'bad game or device');
  assert.equal((await call(e, 'register', { game: 'cc', device: 'nope' })).error, 'bad game or device');
  const r = await handle(new Request('https://w.dev/api/health'), e);
  assert.equal((await r.json()).ok, true);
});

test('full flow: claim, qualify at level 3, inviter collects once', async () => {
  const e = env();
  const { code } = await call(e, 'register', { game: 'cc', device: dev(1) });
  const c = await call(e, 'claim', { game: 'cc', device: dev(2), code });
  assert.equal(c.ok, true);
  assert.equal((await call(e, 'qualify', { game: 'cc', device: dev(2), level: 2 })).ok, false);
  const q = await call(e, 'qualify', { game: 'cc', device: dev(2), level: 3 });
  assert.equal(q.ok, true); assert.equal(q.welcome, true); assert.equal(q.inviterCredited, true);
  const again = await call(e, 'qualify', { game: 'cc', device: dev(2), level: 5 });
  assert.equal(again.already, true);
  const col = await call(e, 'collect', { game: 'cc', device: dev(1) });
  assert.equal(col.n, 1); assert.equal(col.earned, 1);
  assert.equal((await call(e, 'collect', { game: 'cc', device: dev(1) })).n, 0);
});

test('no self-invites, no double claims, wrong game codes fail', async () => {
  const e = env();
  const { code } = await call(e, 'register', { game: 'cc', device: dev(1) });
  assert.equal((await call(e, 'claim', { game: 'cc', device: dev(1), code })).reason, 'own code');
  assert.equal((await call(e, 'claim', { game: 'gg', device: dev(2), code })).reason, 'unknown code');
  await call(e, 'claim', { game: 'cc', device: dev(2), code });
  const second = await call(e, 'claim', { game: 'cc', device: dev(2), code });
  assert.equal(second.already, true);
});

test('only new players can be claimed', async () => {
  const e = env();
  const { code } = await call(e, 'register', { game: 'cc', device: dev(1) }, 1000);
  await call(e, 'register', { game: 'cc', device: dev(3) }, 1000);
  const late = await call(e, 'claim', { game: 'cc', device: dev(3), code }, 1000 + 4 * 24 * 3600 * 1000);
  assert.equal(late.reason, 'not a new player');
});

test('inviter rewards stop at the cap, but friends still get their gift', async () => {
  const e = env(); // cap 2
  const { code } = await call(e, 'register', { game: 'dz', device: dev(1) });
  for (const n of [2, 3, 4]) {
    await call(e, 'claim', { game: 'dz', device: dev(n), code });
    const q = await call(e, 'qualify', { game: 'dz', device: dev(n), level: 9 });
    assert.equal(q.welcome, true);
    assert.equal(q.inviterCredited, n < 4);
  }
  const col = await call(e, 'collect', { game: 'dz', device: dev(1) });
  assert.equal(col.n, 2); assert.equal(col.left, 0);
});

test('CORS preflight and unknown routes', async () => {
  const e = env();
  const pre = await worker.fetch(new Request('https://w.dev/api/ref/claim', { method: 'OPTIONS' }), e);
  assert.equal(pre.status, 204);
  assert.equal(pre.headers.get('access-control-allow-origin'), '*');
  const nf = await worker.fetch(new Request('https://w.dev/nope'), e);
  assert.equal(nf.status, 404);
});
