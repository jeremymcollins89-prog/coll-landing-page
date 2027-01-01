// Makes google-script/Code.gs (what's pasted into the Google Apps Script project) from receiver.js + ../src/mail.js.
//   node google-script/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const at = f => new URL(f, import.meta.url);
export const code = () => readFileSync(at('receiver.js'), 'utf8') + '\n/* ===== The emails (from src/mail.js) ===== */\n' + readFileSync(at('../src/mail.js'), 'utf8').replace(/^export /gm, '');
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split(/[\\/]/).pop())) writeFileSync(at('Code.gs'), code());
