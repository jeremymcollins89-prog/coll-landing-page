import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { handle } from '../src/index.js';

function fakeD1() {
  const db = new DatabaseSync(':memory:');
  for (const f of ['0001_init.sql', '0002_scores.sql', '0003_duels.sql']) db.exec(fs.readFileSync(new URL('../migrations/' + f, import.meta.url), 'utf8'));
  return { prepare(sql) { let args = []; const st = {
    bind(...a) { args = a; return st; },
    async first() { return db.prepare(sql).get(...args) ?? null; },
    async all() { return { results: db.prepare(sql).all(...args) }; },
    async run() { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; } }; return st; } };
}
const pl = n => n.toString(16).padStart(64, 'b');
const call = (e, action, body, now = 1000) => handle(new Request('https://w.dev/api/duel/' + action, {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ game: 'cc', ...body })
}), e, now).then(r => r.json());

test('create, play, best try kept, results for both players', async () => {
  const e = { DB: fakeD1() };
  const c = await call(e, 'create', { player: pl(1), name: 'Jeremy', seed: 12345, score: 1240, trace: [0, 100, 90, 400, 1240], ref: 'ABC234' });
  assert.match(c.code, /^[A-Z2-9]{6}$/);
  let g = await call(e, 'get', { player: pl(2), code: c.code.toLowerCase() });
  assert.equal(g.seed, 12345); assert.equal(g.creator.name, 'Jeremy'); assert.equal(g.creator.score, 1240);
  assert.deepEqual(g.trace, [0, 100, 100, 400, 1240], 'trace never goes down');
  assert.equal(g.ref, 'ABC234'); assert.equal(g.mine, null);
  g = await call(e, 'play', { player: pl(2), code: c.code, score: 900, name: 'Ben' });
  assert.equal(g.mine.score, 900);
  g = await call(e, 'play', { player: pl(2), code: c.code, score: 700 });
  assert.equal(g.mine.score, 900, 'a worse try does not replace the best');
  g = await call(e, 'play', { player: pl(2), code: c.code, score: 1300 });
  assert.equal(g.mine.score, 1300);
  await call(e, 'play', { player: pl(1), code: c.code, score: 5000 });
  g = await call(e, 'get', { player: pl(1), code: c.code });
  assert.equal(g.creator.me, true); assert.equal(g.creator.score, 1240, "the creator can't change their own score");
  assert.deepEqual(g.plays.map(p => [p.name, p.score]), [['Ben', 1300]]);
  const m1 = await call(e, 'mine', { player: pl(1) }), m2 = await call(e, 'mine', { player: pl(2) });
  assert.equal(m1.duels.length, 1); assert.equal(m2.duels.length, 1); assert.equal(m2.duels[0].mine.score, 1300);
  assert.equal(m1.duels[0].trace, undefined);
});

test('bad input', async () => {
  const e = { DB: fakeD1() };
  assert.equal((await call(e, 'create', { player: pl(1), seed: 0, score: 10 })).error, 'bad duel');
  assert.equal((await call(e, 'create', { player: pl(1), seed: 5, score: -1 })).error, 'bad duel');
  assert.equal((await call(e, 'get', { player: pl(1), code: 'nope' })).error, 'bad code');
  assert.equal((await call(e, 'get', { player: pl(1), code: 'ABCDEF' })).error, 'no duel');
  const c = await call(e, 'create', { player: pl(1), seed: 7, score: 100, trace: [0, 999] });
  assert.deepEqual((await call(e, 'get', { player: pl(1), code: c.code })).trace, [], 'a trace above the score is dropped');
});
