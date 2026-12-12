// Hall of Fame leaderboards for Coll Business Solutions games. Coll Business Solutions LLC.
//   POST /api/score/submit {game, player, board, score, day?, name?, cat?}  keeps each player's best
//   POST /api/score/top    {game, player, board, day?}                      top 50 + your rank
//   POST /api/score/name   {game, player, name}                             change your display name
export const BOARDS = new Set(['best', 'daily', 'endless']);
const PLAYER_RE = /^[a-f0-9]{64}$/;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_SCORE = 2000000;
const BAD = ['fuck','shit','bitch','cunt','nigg','fag','dick','cock','pussy','whore','slut','rape','nazi','hitler','porn','sex','penis','vagina','retard','kkk'];
const ADJ = ['Whisker','Purr','Fluffy','Sneaky','Sunny','Turbo','Tiny','Mighty','Sleepy','Zoomy','Cosmic','Lucky','Fuzzy','Jolly','Snowy','Spicy'];
const NOUN = ['Paws','Tail','Mittens','Biscuit','Noodle','Pounce','Meow','Tabby','Nugget','Bean','Pickle','Muffin','Socks','Pudding','Waffle','Whiskers'];

export function cleanPlayer(p) { return typeof p === 'string' && PLAYER_RE.test(p) ? p : null; }
export function defaultName(player) {
  const n = parseInt(player.slice(0, 8), 16) >>> 0;
  return ADJ[n % ADJ.length] + NOUN[(n >>> 4) % NOUN.length] + String(10 + (n >>> 8) % 90);
}
export function cleanName(name, player) {
  if (typeof name !== 'string') return defaultName(player);
  let s = name.normalize('NFKC').replace(/[^\p{L}\p{N} _.\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
  const flat = s.toLowerCase().replace(/[^a-z]/g, '').replace(/0/g, 'o');
  if (s.length < 2 || BAD.some(b => flat.includes(b))) return defaultName(player);
  return s;
}
function cleanCat(c) { return typeof c === 'string' && /^[a-z_]{2,20}\|[a-z]{2,12}\|[a-z]{2,12}$/.test(c) ? c : ''; }
function dayOf(board, day, now) {
  if (board !== 'daily') return '';
  if (typeof day !== 'string' || !DAY_RE.test(day)) return null;
  const t = Date.parse(day + 'T12:00:00Z');
  if (!(Math.abs(t - now) < 40 * 3600 * 1000)) return null; // only today's (any time zone)
  return day;
}

export async function ensurePlayer(db, game, player, name, cat, now) {
  const have = await db.prepare('SELECT name, cat FROM players WHERE game = ? AND player = ?').bind(game, player).first();
  if (!have) {
    const nm = name ? cleanName(name, player) : defaultName(player);
    await db.prepare('INSERT OR IGNORE INTO players (game, player, name, cat, created) VALUES (?, ?, ?, ?, ?)').bind(game, player, nm, cleanCat(cat), now).run();
    return { name: nm };
  }
  const c = cleanCat(cat);
  if (c && c !== have.cat) await db.prepare('UPDATE players SET cat = ? WHERE game = ? AND player = ?').bind(c, game, player).run();
  return { name: have.name };
}

async function myRank(db, game, board, day, player) {
  const mine = await db.prepare('SELECT score FROM scores WHERE game = ? AND board = ? AND day = ? AND player = ?').bind(game, board, day, player).first();
  if (!mine) return null;
  const above = await db.prepare('SELECT COUNT(*) AS n FROM scores WHERE game = ? AND board = ? AND day = ? AND score > ?').bind(game, board, day, mine.score).first();
  return { rank: (Number(above && above.n) || 0) + 1, score: mine.score };
}

export async function handleScores(action, body, db, game, now, json) {
  const player = cleanPlayer(body.player);
  if (!player) return json({ error: 'bad player' }, 400);

  if (action === 'name') {
    await ensurePlayer(db, game, player, body.name, body.cat, now);
    const nm = cleanName(body.name, player);
    await db.prepare('UPDATE players SET name = ? WHERE game = ? AND player = ?').bind(nm, game, player).run();
    return json({ ok: true, name: nm });
  }

  const board = typeof body.board === 'string' && BOARDS.has(body.board) ? body.board : null;
  if (!board) return json({ error: 'bad board' }, 400);
  const day = dayOf(board, body.day, now);
  if (day === null) return json({ error: 'bad day' }, 400);

  if (action === 'submit') {
    const score = Math.floor(Number(body.score));
    if (!(score > 0 && score <= MAX_SCORE)) return json({ error: 'bad score' }, 400);
    const p = await ensurePlayer(db, game, player, body.name, body.cat, now);
    await db.prepare(
      'INSERT INTO scores (game, board, day, player, score, updated) VALUES (?, ?, ?, ?, ?, ?) ' +
      'ON CONFLICT (game, board, day, player) DO UPDATE SET score = excluded.score, updated = excluded.updated WHERE excluded.score > scores.score')
      .bind(game, board, day, player, score, now).run();
    return json({ ok: true, name: p.name, me: await myRank(db, game, board, day, player) });
  }

  if (action === 'top') {
    const rows = await db.prepare(
      'SELECT s.player, s.score, p.name, p.cat FROM scores s LEFT JOIN players p ON p.game = s.game AND p.player = s.player ' +
      'WHERE s.game = ? AND s.board = ? AND s.day = ? ORDER BY s.score DESC, s.updated ASC LIMIT 50').bind(game, board, day).all();
    const list = (rows && rows.results) || [];
    let rank = 0, prev = null;
    const entries = list.map((r, i) => { if (r.score !== prev) { rank = i + 1; prev = r.score; } return { rank, name: r.name || defaultName(r.player), cat: r.cat || '', score: r.score, me: r.player === player }; });
    const total = await db.prepare('SELECT COUNT(*) AS n FROM scores WHERE game = ? AND board = ? AND day = ?').bind(game, board, day).first();
    const me = await myRank(db, game, board, day, player);
    const pl = await db.prepare('SELECT name FROM players WHERE game = ? AND player = ?').bind(game, player).first();
    return json({ entries, me, total: Number(total && total.n) || 0, name: pl ? pl.name : defaultName(player) });
  }
  return json({ error: 'not found' }, 404);
}
