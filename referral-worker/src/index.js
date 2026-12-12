// Invite-a-friend referral server for Coll Business Solutions games.
// Cloudflare Workers + D1 (free plan). Coll Business Solutions LLC.
//
// How it works:
//   1. Every player gets a short invite code per game        POST /api/ref/register {game, device}
//   2. A friend installs from the invite link; on first open
//      their game sends the code it read from Google Play      POST /api/ref/claim    {game, device, code}
//   3. When the friend reaches the qualifying level, the
//      friend gets a welcome gift and the inviter earns one    POST /api/ref/qualify  {game, device, level}
//   4. The inviter's game picks up the rewards it has earned   POST /api/ref/collect  {game, device}
//
// Also serves the games' Hall of Fame leaderboards: see src/scores.js (POST /api/score/...).
//
// "device" is a SHA-256 hash of the game's own Android ID, made on the phone. The raw ID never leaves the phone.
// A reinstall on the same phone gives the same hash, so nobody can farm rewards by reinstalling.

import { handleScores } from './scores.js';
import { handleDuels } from './duels.js';

export const GAMES = new Set(['cc', 'gg', 'dz']);
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I
const DEVICE_RE = /^[a-f0-9]{64}$/;
const CODE_RE = /^[A-Z2-9]{6}$/;
const NEW_PLAYER_WINDOW_MS = 3 * 24 * 3600 * 1000; // a claim only counts for a player who joined in the last 3 days

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
  'access-control-max-age': '86400'
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...CORS } });
}

export function cleanGame(g) { return typeof g === 'string' && GAMES.has(g) ? g : null; }
export function cleanDevice(d) { return typeof d === 'string' && DEVICE_RE.test(d) ? d : null; }
export function cleanCode(c) {
  if (typeof c !== 'string') return null;
  const s = c.trim().toUpperCase();
  return CODE_RE.test(s) ? s : null;
}

export function newCode(rand = crypto.getRandomValues.bind(crypto)) {
  const b = new Uint8Array(6);
  rand(b);
  let s = '';
  for (const x of b) s += CODE_CHARS[x % CODE_CHARS.length];
  return s;
}

async function getCodeRow(db, game, device) {
  return db.prepare('SELECT code, created FROM codes WHERE game = ? AND device = ?').bind(game, device).first();
}

async function register(db, game, device, now) {
  const have = await getCodeRow(db, game, device);
  if (have) return { code: have.code, created: have.created };
  for (let i = 0; i < 6; i++) {
    const code = newCode();
    try {
      await db.prepare('INSERT INTO codes (game, device, code, created) VALUES (?, ?, ?, ?)').bind(game, device, code, now).run();
      return { code, created: now };
    } catch (e) {
      // another request made this player's code at the same moment, or the code was taken: look again / retry
      const again = await getCodeRow(db, game, device);
      if (again) return { code: again.code, created: again.created };
    }
  }
  throw new Error('could not make a code');
}

async function stats(db, game, code, max) {
  const r = await db.prepare(
    "SELECT SUM(CASE WHEN status = 'qualified' AND credited = 1 THEN 1 ELSE 0 END) AS earned, " +
    "SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending " +
    'FROM referrals WHERE game = ? AND code = ?').bind(game, code).first();
  const earned = Number(r && r.earned) || 0;
  return { earned, pending: Number(r && r.pending) || 0, max, left: Math.max(0, max - earned) };
}

export async function handle(request, env, now = Date.now()) {
  const url = new URL(request.url);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (url.pathname === '/api/health') return json({ ok: true, db: !!env.DB });
  if (request.method === 'POST' && url.pathname.startsWith('/api/duel/')) {
    if (!env.DB) return json({ error: 'database not set up' }, 503);
    let db2;
    try { db2 = await request.json(); } catch (e) { return json({ error: 'bad json' }, 400); }
    const dg = cleanGame(db2 && db2.game);
    if (!dg) return json({ error: 'bad game' }, 400);
    return handleDuels(url.pathname.slice('/api/duel/'.length), db2, env.DB, dg, now, json);
  }
  if (request.method === 'POST' && url.pathname.startsWith('/api/score/')) {
    if (!env.DB) return json({ error: 'database not set up' }, 503);
    let sb;
    try { sb = await request.json(); } catch (e) { return json({ error: 'bad json' }, 400); }
    const sg = cleanGame(sb && sb.game);
    if (!sg) return json({ error: 'bad game' }, 400);
    return handleScores(url.pathname.slice('/api/score/'.length), sb, env.DB, sg, now, json);
  }
  if (request.method !== 'POST' || !url.pathname.startsWith('/api/ref/')) return json({ error: 'not found' }, 404);
  if (!env.DB) return json({ error: 'database not set up' }, 503);

  let body;
  try { body = await request.json(); } catch (e) { return json({ error: 'bad json' }, 400); }
  const game = cleanGame(body && body.game);
  const device = cleanDevice(body && body.device);
  if (!game || !device) return json({ error: 'bad game or device' }, 400);
  const db = env.DB;
  const max = Math.max(0, parseInt(env.MAX_REWARDED || '10', 10) || 10);
  const qualifyLevel = Math.max(1, parseInt(env.QUALIFY_LEVEL || '3', 10) || 3);
  const action = url.pathname.slice('/api/ref/'.length);

  if (action === 'register') {
    const mine = await register(db, game, device, now);
    return json({ code: mine.code, ...(await stats(db, game, mine.code, max)), qualifyLevel });
  }

  if (action === 'claim') {
    const code = cleanCode(body.code);
    if (!code) return json({ ok: false, reason: 'bad code' });
    const owner = await db.prepare('SELECT device FROM codes WHERE game = ? AND code = ?').bind(game, code).first();
    if (!owner) return json({ ok: false, reason: 'unknown code' });
    if (owner.device === device) return json({ ok: false, reason: 'own code' });
    const existing = await db.prepare('SELECT status FROM referrals WHERE game = ? AND device = ?').bind(game, device).first();
    if (existing) return json({ ok: existing.status !== 'rejected', already: true, status: existing.status, qualifyLevel });
    // Only brand-new players can be claimed: someone who has been playing for days can't use a friend's code later.
    const mine = await getCodeRow(db, game, device);
    if (mine && now - mine.created > NEW_PLAYER_WINDOW_MS) return json({ ok: false, reason: 'not a new player' });
    await db.prepare('INSERT OR IGNORE INTO referrals (game, device, code, status, created) VALUES (?, ?, ?, ?, ?)')
      .bind(game, device, code, 'pending', now).run();
    return json({ ok: true, status: 'pending', qualifyLevel });
  }

  if (action === 'qualify') {
    const level = Number(body.level) || 0;
    const ref = await db.prepare('SELECT code, status FROM referrals WHERE game = ? AND device = ?').bind(game, device).first();
    if (!ref) return json({ ok: false, reason: 'no referral' });
    if (ref.status === 'qualified') return json({ ok: true, already: true });
    if (level < qualifyLevel) return json({ ok: false, reason: 'level too low', qualifyLevel });
    const s = await stats(db, game, ref.code, max);
    const credit = s.earned < max ? 1 : 0;
    const res = await db.prepare(
      "UPDATE referrals SET status = 'qualified', credited = ?, qualified_at = ? WHERE game = ? AND device = ? AND status = 'pending'")
      .bind(credit, now, game, device).run();
    const changed = res && res.meta ? res.meta.changes : 1;
    return json({ ok: true, welcome: changed > 0, inviterCredited: !!credit });
  }

  if (action === 'collect') {
    const mine = await getCodeRow(db, game, device);
    if (!mine) return json({ n: 0, earned: 0, pending: 0, max, left: max });
    const due = await db.prepare(
      "SELECT device FROM referrals WHERE game = ? AND code = ? AND status = 'qualified' AND credited = 1 AND collected = 0")
      .bind(game, mine.code).all();
    const rows = (due && due.results) || [];
    let n = 0;
    for (const r of rows) {
      const u = await db.prepare('UPDATE referrals SET collected = 1 WHERE game = ? AND device = ? AND collected = 0').bind(game, r.device).run();
      n += u && u.meta ? u.meta.changes : 1;
    }
    return json({ n, code: mine.code, ...(await stats(db, game, mine.code, max)) });
  }

  return json({ error: 'not found' }, 404);
}

export default {
  async fetch(request, env) {
    try { return await handle(request, env); }
    catch (e) { return json({ error: 'server error' }, 500); }
  }
};
