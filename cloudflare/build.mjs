// Gathers the public site into _site/ for Cloudflare. Same files the GitHub build published; source folders stay out.
import { cpSync, rmSync, mkdirSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const root = new URL('..', import.meta.url).pathname, out = join(root, '_site');
// previews/ = private client mockups, published separately. The Brood installer pieces are downloaded from the repository.
const SKIP = new Set(['.git', '.github', '.gitignore', '.wrangler', '_site', 'node_modules', 'previews', 'cloudflare', 'downloads/brood/setup', 'downloads/brood/android']);
rmSync(out, { recursive: true, force: true }); mkdirSync(out);
for (const f of readdirSync(root)) if (!SKIP.has(f)) cpSync(join(root, f), join(out, f), { recursive: true, filter: s => !SKIP.has(s.slice(root.length)) && !/(^|\/)(node_modules|\.git|\.wrangler)(\/|$)/.test(s.slice(root.length)) });
// GitHub Pages let any page read these files (the Brood updater and the apps do), so keep that.
if (!existsSync(join(out, '_headers'))) writeFileSync(join(out, '_headers'), '/*\n  Access-Control-Allow-Origin: *\n  X-Content-Type-Options: nosniff\n');
let n = 0, big = []; (function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f), s = statSync(p); if (s.isDirectory()) walk(p); else { n++; if (s.size > 25 * 1024 * 1024) big.push(p); } } })(out);
if (big.length) { console.error('Too big for Cloudflare (25 MiB limit):', big); process.exit(1); }
console.log(n + ' files ready');
