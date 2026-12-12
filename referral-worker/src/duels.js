// Friend Duels for Coll Business Solutions games. Coll Business Solutions LLC.
//   POST /api/duel/create {game, player, seed, score, trace?, ref?, parent?, name?, cat?}  -> {code}
//   POST /api/duel/get    {game, player, code}                                         -> the duel and its results
//   POST /api/duel/play   {game, player, code, score, name?, cat?}                     -> keeps your best try
//   POST /api/duel/mine   {game, player}                                               -> your last 25 duels
import { cleanPlayer, ensurePlayer, defaultName } from './scores.js';

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_RE = /^[A-Z2-9]{6}$/;
const MAX_SCORE = 2000000;

export function cleanDuelCode(c) { if (typeof c !== 'string') return null; const s = c.trim().toUpperCase(); return CODE_RE.test(s) ? s : null; }
function newDuelCode() { const b = new Uint8Array(6); crypto.getRandomValues(b); let s = ''; for (const x of b) s += CODE_CHARS[x % CODE_CHARS.length]; return s; }
function cleanTrace(t, score) {
  if (!Array.isArray(t)) return '[]';
  const out = [];
  for (const v of t.slice(0, 180)) { const n = Math.floor(Number(v)); if (!(n >= 0 && n <= score)) return '[]'; out.push(n); }
  for (let i = 1; i < out.length; i++) if (out[i] < out[i - 1]) out[i] = out[i - 1];
  return JSON.stringify(out);
}
const okScore = s => { const n = Math.floor(Number(s)); return n >= 0 && n <= MAX_SCORE ? n : null; };

async function names(db, game, ids) {
  const map = {};
  for (const id of ids) {
    if (map[id]) continue;
    const p = await db.prepare('SELECT name, cat FROM players WHERE game = ? AND player = ?').bind(game, id).first();
    map[id] = { name: p ? p.name : defaultName(id), cat: p ? p.cat : '' };
  }
  return map;
}

async function view(db, game, code, me) {
  const d = await db.prepare('SELECT * FROM duels WHERE code = ? AND game = ?').bind(code, game).first();
  if (!d) return null;
  const rows = ((await db.prepare('SELECT player, score FROM duel_plays WHERE code = ? ORDER BY score DESC, created ASC LIMIT 30').bind(code).all()) || {}).results || [];
  const nm = await names(db, game, [d.creator, ...rows.map(r => r.player)]);
  const plays = rows.filter(r => r.player !== d.creator).map(r => ({ name: nm[r.player].name, cat: nm[r.player].cat, score: r.score, me: r.player === me }));
  let trace = []; try { trace = JSON.parse(d.trace); } catch (e) {}
  return {
    code: d.code, seed: d.seed, created: d.created, ref: d.ref, parent: d.parent, trace,
    creator: { name: nm[d.creator].name, cat: nm[d.creator].cat, score: d.score, me: d.creator === me },
    plays, mine: plays.find(p => p.me) || null
  };
}

export async function handleDuels(action, body, db, game, now, json) {
  const player = cleanPlayer(body.player);
  if (!player) return json({ error: 'bad player' }, 400);

  if (action === 'create') {
    const score = okScore(body.score), seed = Math.floor(Number(body.seed));
    if (score === null || !(seed > 0 && seed < 2 ** 31)) return json({ error: 'bad duel' }, 400);
    await ensurePlayer(db, game, player, body.name, body.cat, now);
    const ref = typeof body.ref === 'string' && /^[A-Z2-9]{6}$/.test(body.ref) ? body.ref : '';
    const parent = cleanDuelCode(body.parent) || '';
    for (let i = 0; i < 6; i++) {
      const code = newDuelCode();
      try {
        await db.prepare('INSERT INTO duels (code, game, creator, seed, score, trace, ref, parent, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
          .bind(code, game, player, seed, score, cleanTrace(body.trace, score), ref, parent, now).run();
        return json({ ok: true, code });
      } catch (e) { /* code taken: try another */ }
    }
    return json({ error: 'could not make a duel' }, 500);
  }

  if (action === 'get' || action === 'play') {
    const code = cleanDuelCode(body.code);
    if (!code) return json({ error: 'bad code' }, 400);
    if (action === 'play') {
      const score = okScore(body.score);
      if (score === null) return json({ error: 'bad score' }, 400);
      const d = await db.prepare('SELECT creator FROM duels WHERE code = ? AND game = ?').bind(code, game).first();
      if (!d) return json({ error: 'no duel' }, 404);
      if (d.creator !== player) {
        await ensurePlayer(db, game, player, body.name, body.cat, now);
        await db.prepare(
          'INSERT INTO duel_plays (code, player, score, created, updated) VALUES (?, ?, ?, ?, ?) ' +
          'ON CONFLICT (code, player) DO UPDATE SET score = excluded.score, updated = excluded.updated WHERE excluded.score > duel_plays.score')
          .bind(code, player, score, now, now).run();
      }
    }
    const v = await view(db, game, code, player);
    return v ? json(v) : json({ error: 'no duel' }, 404);
  }

  if (action === 'mine') {
    const made = ((await db.prepare('SELECT code, created FROM duels WHERE game = ? AND creator = ? ORDER BY created DESC LIMIT 25').bind(game, player).all()) || {}).results || [];
    const played = ((await db.prepare('SELECT p.code, p.updated AS created FROM duel_plays p JOIN duels d ON d.code = p.code WHERE d.game = ? AND p.player = ? ORDER BY p.updated DESC LIMIT 25').bind(game, player).all()) || {}).results || [];
    const codes = [...made, ...played].sort((a, b) => b.created - a.created).map(r => r.code).filter((c, i, a) => a.indexOf(c) === i).slice(0, 25);
    const duels = [];
    for (const c of codes) { const v = await view(db, game, c, player); if (v) { delete v.trace; duels.push(v); } }
    return json({ duels });
  }
  return json({ error: 'not found' }, 404);
}
