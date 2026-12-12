import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { handle } from '../src/index.js';
import { cleanName, defaultName } from '../src/scores.js';

function fakeD1() {
  const db = new DatabaseSync(':memory:');
  for (const f of ['0001_init.sql', '0002_scores.sql', '0003_duels.sql']) db.exec(fs.readFileSync(new URL('../migrations/' + f, import.meta.url), 'utf8'));
  return { prepare(sql) { let args = []; const st = {
    bind(...a) { args = a; return st; },
    async first() { return db.prepare(sql).get(...args) ?? null; },
    async all() { return { results: db.prepare(sql).all(...args) }; },
    async run() { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; } }; return st; } };
}
const pl = n => n.toString(16).padStart(64, 'a');
const NOW = Date.parse('2026-12-11T05:00:00Z');
const call = (e, action, body, now = NOW) => handle(new Request('https://w.dev/api/score/' + action, {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ game: 'cc', ...body })
}), e, now).then(r => r.json());

test('names: default, clean, and blocked words', () => {
  const p = pl(7);
  assert.match(defaultName(p), /^[A-Za-z]+\d{2}$/);
  assert.equal(cleanName('  Jeremy  C. ', p), 'Jeremy C.');
  assert.equal(cleanName('FUCKer', p), defaultName(p));
  assert.equal(cleanName('<b>x</b>', p), 'bxb');
  assert.equal(cleanName('a', p), defaultName(p));
});

test('submit keeps the best score and ranks players', async () => {
  const e = { DB: fakeD1() };
  await call(e, 'submit', { player: pl(1), board: 'best', score: 1500 });
  await call(e, 'submit', { player: pl(2), board: 'best', score: 650 });
  let r = await call(e, 'submit', { player: pl(3), board: 'best', score: 18124, name: 'Jeremy' });
  assert.deepEqual(r.me, { rank: 1, score: 18124 });
  r = await call(e, 'submit', { player: pl(3), board: 'best', score: 900 });
  assert.equal(r.me.score, 18124, 'a lower score never replaces a higher one');
  const top = await call(e, 'top', { player: pl(2), board: 'best' });
  assert.deepEqual(top.entries.map(x => [x.rank, x.name, x.score, x.me]), [[1, 'Jeremy', 18124, false], [2, defaultName(pl(1)), 1500, false], [3, defaultName(pl(2)), 650, true]]);
  assert.deepEqual(top.me, { rank: 3, score: 650 });
  assert.equal(top.total, 3);
});

test('daily board is per day and only accepts today', async () => {
  const e = { DB: fakeD1() };
  assert.equal((await call(e, 'submit', { player: pl(1), board: 'daily', score: 100, day: '2026-12-10' })).ok, true);
  assert.equal((await call(e, 'submit', { player: pl(1), board: 'daily', score: 100, day: '2026-12-01' })).error, 'bad day');
  assert.equal((await call(e, 'submit', { player: pl(1), board: 'daily', score: 100 })).error, 'bad day');
  const other = await call(e, 'top', { player: pl(1), board: 'daily', day: '2026-12-11' });
  assert.equal(other.entries.length, 0);
});

test('bad input is refused', async () => {
  const e = { DB: fakeD1() };
  assert.equal((await call(e, 'submit', { player: 'nope', board: 'best', score: 5 })).error, 'bad player');
  assert.equal((await call(e, 'submit', { player: pl(1), board: 'weird', score: 5 })).error, 'bad board');
  assert.equal((await call(e, 'submit', { player: pl(1), board: 'best', score: 99999999 })).error, 'bad score');
  assert.equal((await call(e, 'submit', { player: pl(1), board: 'best', score: -3 })).error, 'bad score');
});

test('rename', async () => {
  const e = { DB: fakeD1() };
  await call(e, 'submit', { player: pl(1), board: 'endless', score: 2000 });
  const r = await call(e, 'name', { player: pl(1), name: 'Cat Boss' });
  assert.equal(r.name, 'Cat Boss');
  const top = await call(e, 'top', { player: pl(1), board: 'endless' });
  assert.equal(top.entries[0].name, 'Cat Boss');
  assert.equal(top.name, 'Cat Boss');
});
