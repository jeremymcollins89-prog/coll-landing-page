// Coll Plan3D — Electron main process
// Coll Business Solutions LLC
const { app, BrowserWindow, ipcMain, dialog, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFile } = require('child_process');
const DxfParser = require('dxf-parser');

// Several windows can be open at once (compare projects side by side). `win` is the window last used: the menu
// and dialogs go to whichever window is in front.
let win;
const wins = new Set();
const ownerOf = (e) => (e && e.sender && BrowserWindow.fromWebContents(e.sender)) || BrowserWindow.getFocusedWindow() || win;
function send(action) { const w = BrowserWindow.getFocusedWindow() || win; if (w) w.webContents.send('menu', action); }

function buildMenu() {
  const tpl = [
    {
      label: 'File',
      submenu: [
        { label: 'Import Plan (DXF, DWG, Image)…', accelerator: 'CmdOrCtrl+I', click: () => send('import') },
        { label: 'Open Project…', accelerator: 'CmdOrCtrl+O', click: () => send('open') },
        { label: 'Open Sample Cleanroom', click: () => send('sample') },
        { type: 'separator' },
        { label: 'Save Project', accelerator: 'CmdOrCtrl+S', click: () => send('save') },
        { label: 'Save Project As…', accelerator: 'CmdOrCtrl+Shift+S', click: () => send('saveas') },
        { type: 'separator' },
        { label: 'Export Walkthrough (.html)…', accelerator: 'CmdOrCtrl+E', click: () => send('export-html') },
        { label: 'Export 3D Model (.glb)…', click: () => send('export-glb') },
        { label: 'Export Parts List (.csv)…', click: () => send('export-parts') },
        { label: 'Plan Sheet (PDF)…', accelerator: 'CmdOrCtrl+P', click: () => send('sheet') },
        { label: 'Add Ceiling Drawing…', click: () => send('ceiling') },
        { label: 'Save 3D Model for Revit (IFC)…', click: () => send('export-ifc') },
        { label: 'Save for AutoCAD (DWG / DXF)…', accelerator: 'CmdOrCtrl+D', click: () => send('export-cad') },
        { type: 'separator' },
        { label: 'New Blank Plan', accelerator: 'CmdOrCtrl+N', click: () => send('new') },
        { label: 'New Window (compare projects)', accelerator: 'CmdOrCtrl+Shift+N', click: () => createWindow() },
        { type: 'separator' },
        { role: 'quit' }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { label: 'Undo', accelerator: 'CmdOrCtrl+Z', click: () => send('undo') },
        { label: 'Redo', accelerator: 'CmdOrCtrl+Y', click: () => send('redo') },
        { type: 'separator' },
        { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { label: 'Plan Editor', accelerator: 'F1', click: () => send('view-2d') },
        { label: 'Split', accelerator: 'F2', click: () => send('view-split') },
        { label: '3D Walkthrough', accelerator: 'F3', click: () => send('view-3d') },
        { label: 'Build in 3D', accelerator: 'F4', click: () => send('view-build') },
        { label: 'Zoom to Fit', accelerator: 'CmdOrCtrl+0', click: () => send('fit') },
        { type: 'separator' },
        { role: 'togglefullscreen' },
        { role: 'toggleDevTools' }
      ]
    },
    {
      label: 'Help',
      submenu: [
        { label: 'Quick Guide', click: () => send('help') },
        { label: 'Check for updates…', click: () => checkUpdates(true) },
        { label: 'About Coll Plan3D', click: () => dialog.showMessageBox(BrowserWindow.getFocusedWindow() || win, {
          type: 'info', title: 'About Coll Plan3D',
          message: 'Coll Plan3D ' + app.getVersion(),
          detail: 'Floor plan to 3D walkthrough.\nColl Business Solutions LLC\ncollbusinesssolutions@gmail.com\n\nDWG files are read and saved with GNU LibreDWG (GPLv3), included as separate programs. See Help → Credits.'
        }) },
        { label: 'Credits', click: () => dialog.showMessageBox(BrowserWindow.getFocusedWindow() || win, {
          type: 'info', title: 'Credits', message: 'Coll Plan3D is built with the help of free software. Thank you to the people who make it.',
          detail: CREDITS, buttons: ['OK', 'Open the LibreDWG license and source notes']
        }).then(r => { if (r.response === 1) { const L = findLibreDwg(); const f = L && path.join(L.dir, 'README.txt'); if (f && fs.existsSync(f)) shell.openPath(f); else shell.openExternal('https://www.gnu.org/software/libredwg/'); } }) }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(tpl));
}

function createWindow(openFile) {
  const prev = BrowserWindow.getFocusedWindow() || win;
  const w = new BrowserWindow({
    width: 1520, height: 960, minWidth: 980, minHeight: 640,
    backgroundColor: '#14191c',
    title: 'Coll Plan3D',
    icon: path.join(__dirname, 'renderer', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });
  // a new window opens a little down and right of the one in front, so both show
  if (prev && !prev.isDestroyed() && !prev.isMaximized()) { const [x, y] = prev.getPosition(); w.setPosition(x + 36, y + 36); }
  wins.add(w); win = w;
  w.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  if (openFile) w.webContents.once('did-finish-load', () => w.webContents.send('open-path', openFile));
  w.on('focus', () => { win = w; });
  w.on('close', (e) => {
    // Ask the window whether there are unsaved changes. If it doesn't answer quickly
    // (page broken, crashed or still loading), close anyway so the app never hangs or lingers.
    if (w.__allowClose) return;
    e.preventDefault();
    if (w.__closeAsked) return;
    w.__closeAsked = true;
    const wc = w.webContents;
    if (wc.isCrashed() || wc.isLoading() || !w.__rendererReady) return forceClose(w);
    w.__closeTimer = setTimeout(() => { if (!w.__dialogOpen) forceClose(w); }, 2500);
    wc.send('menu', 'request-close');
  });
  w.on('closed', () => { wins.delete(w); if (win === w) win = [...wins].pop() || null; });
  w.webContents.on('render-process-gone', () => { w.__rendererReady = false; });
  return w;
}

function forceClose(w) {
  if (!w || w.isDestroyed()) return;
  clearTimeout(w.__closeTimer);
  w.__allowClose = true;
  w.close();
}

// Renderer says it is up and running (3D libraries loaded)
ipcMain.on('renderer-ready', (e) => { const w = BrowserWindow.fromWebContents(e.sender); if (w) w.__rendererReady = true; });
// Renderer is showing the "unsaved changes" question: wait for the person's answer
ipcMain.on('close-dialog', (e, open) => {
  const w = BrowserWindow.fromWebContents(e.sender); if (!w) return;
  w.__dialogOpen = !!open;
  if (open) clearTimeout(w.__closeTimer);
});
// Renderer answered "don't close" (Cancel)
ipcMain.on('close-cancelled', (e) => { const w = BrowserWindow.fromWebContents(e.sender); if (w) { clearTimeout(w.__closeTimer); w.__closeAsked = false; w.__dialogOpen = false; } });
ipcMain.handle('confirm-close', (e) => forceClose(BrowserWindow.fromWebContents(e.sender)));

// ---------- File loading ----------
const IMAGE_EXT = ['.png', '.jpg', '.jpeg', '.bmp', '.webp', '.gif'];

function flattenDxf(dxf) {
  const segs = [];
  const layers = {};
  const blocks = dxf.blocks || {};
  function add(x1, y1, x2, y2, layer) {
    if (!isFinite(x1) || !isFinite(y1) || !isFinite(x2) || !isFinite(y2)) return;
    if (Math.hypot(x2 - x1, y2 - y1) < 1e-9) return;
    segs.push([x1, y1, x2, y2, layer]);
    layers[layer] = (layers[layer] || 0) + 1;
  }
  const texts = [], roomTexts = [];
  // For ceiling drawings: closed rectangles and block outlines (light fixtures, FFUs) and short labels
  const rects = [], labels = [];
  // Every block placed in the drawing (doors, windows, pass-thrus …): where it is, which way it faces,
  // and its own outline and arcs in block units, so the importer can recognise doors and their swing.
  const blocksPlaced = [], localCache = {}, arcsLoose = [];
  function blockLocal(bl) {
    if (localCache[bl.name]) return localCache[bl.name];
    const bx = (bl.position && bl.position.x) || 0, by = (bl.position && bl.position.y) || 0;
    let x0 = 1e18, y0 = 1e18, x1 = -1e18, y1 = -1e18; const arcs = [];
    const ext = (x, y) => { if (!isFinite(x) || !isFinite(y)) return; x -= bx; y -= by; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
    for (const e of bl.entities || []) {
      try {
        if (e.vertices) for (const v of e.vertices) ext(v.x || 0, v.y || 0);
        if (e.type === 'ARC' || e.type === 'CIRCLE') {
          const c = e.center || {}, r = e.radius || 0;
          if (e.type === 'ARC') {
            const a0 = e.startAngle || 0, a1 = e.endAngle != null ? e.endAngle : Math.PI * 2;
            ext(c.x + r * Math.cos(a0), c.y + r * Math.sin(a0)); ext(c.x + r * Math.cos(a1), c.y + r * Math.sin(a1));
            arcs.push({ x: (c.x || 0) - bx, y: (c.y || 0) - by, r, a0, a1 });
          }
        }
      } catch (err) { /* skip */ }
    }
    return (localCache[bl.name] = { box: x0 <= x1 ? { x0, y0, x1, y1 } : null, arcs, text: (bl.entities || []).filter(e => (e.type === 'TEXT' || e.type === 'MTEXT') && e.text).map(e => String(e.text)).join(' ').slice(0, 80) });
  }
  function rectFrom(i0, layer, name, kind) {
    const n = segs.length - i0; if (n < 3) return;
    let x0 = 1e18, y0 = 1e18, x1 = -1e18, y1 = -1e18;
    for (let i = i0; i < segs.length; i++) { const q = segs[i]; x0 = Math.min(x0, q[0], q[2]); x1 = Math.max(x1, q[0], q[2]); y0 = Math.min(y0, q[1], q[3]); y1 = Math.max(y1, q[1], q[3]); }
    if (rects.length < 20000) rects.push({ cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0, layer, name: name || '', kind, si: i0, sn: n });
  }
  function walk(entities, xf, depth, parentLayer) {
    if (!entities || depth > 6) return;
    for (const e of entities) {
      let layer = e.layer || parentLayer || '0';
      if (layer === '0' && parentLayer) layer = parentLayer;
      const T = (p) => xf(p.x || 0, p.y || 0);
      try {
        if ((e.type === 'TEXT' || e.type === 'MTEXT') && typeof e.text === 'string' && e.text.startsWith('COLLPLAN3D')) {
          // project data saved by Coll Plan3D's DWG / DXF export
          texts.push({ layer, text: e.text.trim() });
        } else if ((e.type === 'TEXT' || e.type === 'MTEXT') && typeof e.text === 'string') {
          const t = e.text.replace(/\\[A-Za-z][^;]*;/g, '').replace(/[{}]/g, '').trim();
          const p = e.startPoint || e.position;
          if (t && t.length <= 16 && p && labels.length < 20000) { const q = T(p); labels.push({ x: q[0], y: q[1], text: t, layer }); }
          // longer labels too (room names like "GOWNING 101"), with their height, for naming the rooms
          if (t && t.length <= 48 && p && roomTexts.length < 20000) { const q = T(p), q2 = T({ x: (p.x || 0), y: (p.y || 0) + (e.textHeight || e.height || 0) }); roomTexts.push({ x: q[0], y: q[1], text: t.replace(/\\P/g, ' ').replace(/\s+/g, ' '), h: Math.hypot(q2[0] - q[0], q2[1] - q[1]), layer }); }
        } else if (e.type === 'ARC' && depth === 0 && e.center && e.radius > 0 && arcsLoose.length < 20000) {
          // door swings drawn straight on the sheet (not as a door block)
          const c = T(e.center), a0 = e.startAngle || 0, a1 = e.endAngle != null ? e.endAngle : a0;
          arcsLoose.push({ x: c[0], y: c[1], r: e.radius, a0, a1, layer });
        } else if (e.type === 'SOLID' && e.points && e.points.length >= 3) {
          // a filled shape (walls drawn solid): its outline, so its two long sides pair up as a wall
          const P = e.points.map(T), o = P.length === 4 ? [P[0], P[1], P[3], P[2]] : P;
          for (let i = 0; i < o.length; i++) { const a2 = o[i], b2 = o[(i + 1) % o.length]; add(a2[0], a2[1], b2[0], b2[1], layer); }
        } else if (e.type === 'LINE' && e.vertices && e.vertices.length >= 2) {
          const a = T(e.vertices[0]), b = T(e.vertices[1]);
          add(a[0], a[1], b[0], b[1], layer);
        } else if ((e.type === 'LWPOLYLINE' || e.type === 'POLYLINE') && e.vertices) {
          const v = e.vertices.filter(p => p && isFinite(p.x));
          const i0 = segs.length;
          for (let i = 0; i + 1 < v.length; i++) {
            const a = T(v[i]), b = T(v[i + 1]);
            add(a[0], a[1], b[0], b[1], layer);
          }
          if ((e.shape || e.closed) && v.length > 2) {
            const a = T(v[v.length - 1]), b = T(v[0]);
            add(a[0], a[1], b[0], b[1], layer);
          }
          const closed = (e.shape || e.closed) || (v.length > 3 && Math.hypot(v[0].x - v[v.length - 1].x, v[0].y - v[v.length - 1].y) < 1e-6);
          if (closed && (segs.length - i0 === 4)) rectFrom(i0, layer, '', 'pline');
        } else if (e.type === 'INSERT' && blocks[e.name]) {
          const bl = blocks[e.name];
          const bx = (bl.position && bl.position.x) || 0, by = (bl.position && bl.position.y) || 0;
          const sx = e.xScale || 1, sy = e.yScale || 1;
          const r = (e.rotation || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
          const px = (e.position && e.position.x) || 0, py = (e.position && e.position.y) || 0;
          const cols = Math.max(1, e.columnCount || 1), rows = Math.max(1, e.rowCount || 1);
          for (let ci = 0; ci < cols; ci++) for (let ri = 0; ri < rows; ri++) {
            const ox = ci * (e.columnSpacing || 0), oy = ri * (e.rowSpacing || 0);
            const inner = (x, y) => {
              const lx = (x - bx) * sx + ox, ly = (y - by) * sy + oy;
              return xf(px + lx * c - ly * s, py + lx * s + ly * c);
            };
            const i0 = segs.length;
            walk(bl.entities, inner, depth + 1, layer);
            rectFrom(i0, layer, e.name, 'block');
            if (depth <= 1 && blocksPlaced.length < 20000) {
              const L = blockLocal(bl);
              if (L.box) {
                const o = inner(bx, by), ax = inner(bx + 1, by), ay = inner(bx, by + 1);
                blocksPlaced.push({ name: e.name, layer, o, u: [ax[0] - o[0], ax[1] - o[1]], v: [ay[0] - o[0], ay[1] - o[1]], box: L.box, arcs: L.arcs, text: L.text, si: i0, sn: segs.length - i0 });
              }
            }
          }
        }
      } catch (err) { /* skip bad entity */ }
    }
  }
  walk(dxf.entities, (x, y) => [x, y], 0, null);
  const insunits = (dxf.header && dxf.header.$INSUNITS) || 0;
  return { segs, layers, insunits, texts, rects, labels, roomTexts, blocks: blocksPlaced, arcs: arcsLoose };
}

/* Hatches (walls drawn filled, "poché"): dxf-parser skips HATCH, so their boundaries are read straight from the
   DXF text (top level only). Returns [[x1, y1, x2, y2, layer]]: the outline of each boundary. */
function dxfHatchSegs(text) {
  const out = [], L = text.split(/\r?\n/), n = L.length;
  let i = 0, inEnt = false;
  while (i + 1 < n) {
    const c = L[i].trim(), v = (L[i + 1] || '').trim();
    if (c === '0' && v === 'SECTION' && (L[i + 3] || '').trim() === 'ENTITIES') { inEnt = true; i += 4; continue; }
    if (inEnt && c === '0' && v === 'ENDSEC') break;
    if (!inEnt || c !== '0' || v !== 'HATCH') { i += 2; continue; }
    // one HATCH: read its group codes up to the next entity
    const G = []; i += 2;
    while (i + 1 < n && L[i].trim() !== '0') { G.push([+L[i].trim(), (L[i + 1] || '').trim()]); i += 2; }
    let layer = '0', k = 0; for (const [g, val] of G) if (g === 8) { layer = val; break; }
    while (k < G.length && G[k][0] !== 91) k++;
    if (k >= G.length) continue;
    const paths = +G[k][1]; k++;
    const num = () => +G[k++][1];
    try {
      for (let pth = 0; pth < paths && k < G.length; pth++) {
        while (k < G.length && G[k][0] !== 92) k++; const flag = num();
        if (flag & 2) {
          // polyline boundary: 72 has-bulge, 73 closed, 93 count, then 10/20 (42)
          let bulge = 0, closed = 1, cnt = 0; while (k < G.length && G[k][0] !== 93) { if (G[k][0] === 72) bulge = +G[k][1]; if (G[k][0] === 73) closed = +G[k][1]; k++; }
          cnt = num(); const pts = [];
          for (let j = 0; j < cnt && k < G.length; j++) { while (k < G.length && G[k][0] !== 10) k++; const x = num(); const y = +G[k++][1]; if (bulge && k < G.length && G[k][0] === 42) k++; pts.push([x, y]); }
          for (let j = 0; j + 1 < pts.length; j++) out.push([pts[j][0], pts[j][1], pts[j + 1][0], pts[j + 1][1], layer]);
          if (closed && pts.length > 2) out.push([pts[pts.length - 1][0], pts[pts.length - 1][1], pts[0][0], pts[0][1], layer]);
        } else {
          // edge boundary: 93 edges; 72 = 1 line (10 20 11 21); other edge kinds skipped
          while (k < G.length && G[k][0] !== 93) k++; const ne = num();
          for (let j = 0; j < ne && k < G.length; j++) {
            while (k < G.length && G[k][0] !== 72) k++; const type = num();
            if (type === 1) { const get = (code) => { while (k < G.length && G[k][0] !== code) k++; return num(); }; const x1 = get(10), y1 = get(20), x2 = get(11), y2 = get(21); out.push([x1, y1, x2, y2, layer]); }
          }
        }
        while (k < G.length && G[k][0] !== 97) k++; if (k < G.length) { const ns = num(); k += ns; }
      }
    } catch (err) { /* a hatch we can't follow is skipped */ }
    if (out.length > 200000) break;
  }
  return out;
}

function findOdaConverter() {
  const roots = [process.env['ProgramFiles'], process.env['ProgramFiles(x86)'], 'C:\\Program Files', 'C:\\Program Files (x86)'].filter(Boolean);
  for (const r of roots) {
    const oda = path.join(r, 'ODA');
    try {
      for (const d of fs.readdirSync(oda)) {
        if (/^ODAFileConverter/i.test(d)) {
          const exe = path.join(oda, d, 'ODAFileConverter.exe');
          if (fs.existsSync(exe)) return exe;
        }
      }
    } catch (e) { /* not installed here */ }
  }
  return null;
}

// Run the free ODA File Converter on one file. type: 'DXF' or 'DWG'; version like 'ACAD2018'.
function odaConvert(file, type, version) {
  return new Promise((resolve) => {
    const exe = findOdaConverter();
    if (!exe) return resolve({ error: 'nodwg' });
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'plan3d-'));
    const inDir = path.join(tmp, 'in'), outDir = path.join(tmp, 'out');
    fs.mkdirSync(inDir); fs.mkdirSync(outDir);
    const base = path.basename(file);
    fs.copyFileSync(file, path.join(inDir, base));
    execFile(exe, [inDir, outDir, version || 'ACAD2018', type, '0', '1', base], { timeout: 120000, windowsHide: true }, () => {
      const out = path.join(outDir, base.replace(/\.[^.]+$/, '.' + type.toLowerCase()));
      if (fs.existsSync(out)) resolve({ path: out, tmp });
      else resolve({ error: type === 'DWG' ? 'dwgsavefail' : 'dwgfail' });
    });
  });
}
// Help → Credits
const CREDITS = [
  'GNU LibreDWG 0.15, by Reini Urban and the LibreDWG contributors. Reads and saves AutoCAD DWG files. Free software under the GNU General Public License v3; it ships as separate programs, with its license, in the resources\\libredwg folder. Source code: https://collbusinesssolutions.com/plan3d-app/build-deps/libredwg-0.15.tar.xz and https://www.gnu.org/software/libredwg/',
  'three.js, by the three.js authors. The 3D view. MIT License.',
  'PDF.js, by Mozilla. Opens PDF plan sheets. Apache License 2.0.',
  'Electron, by the OpenJS Foundation and contributors. The desktop app itself. MIT License.',
  'ODA File Converter, by the Open Design Alliance, is used for DWG files when you have installed it. It is not included.'
].join('\n\n');

/* ---------- Built-in DWG support: LibreDWG (GPLv3, https://www.gnu.org/software/libredwg/) ----------
   dwg2dxf / dxf2dwg ship with the app as separate programs in resources/libredwg (see LICENSE.txt there).
   Used when ODA File Converter isn't installed; ODA, when present, is preferred for the newest DWG versions. */
function findLibreDwg() {
  const exe = process.platform === 'win32' ? '.exe' : '';
  // installed: resources/libredwg next to resources/app; developing: plan3d-app/libredwg
  const dirs = [process.env.PLAN3D_LIBREDWG, process.resourcesPath && path.join(process.resourcesPath, 'libredwg'), path.join(__dirname, '..', 'libredwg'), path.join(__dirname, 'libredwg')].filter(Boolean);
  for (const d of dirs) {
    const r = path.join(d, 'dwg2dxf' + exe), w = path.join(d, 'dxf2dwg' + exe);
    if (fs.existsSync(r) && fs.existsSync(w)) return { dir: d, dwg2dxf: r, dxf2dwg: w };
  }
  return null;
}
function runTool(exe, args) {
  return new Promise((resolve) => {
    execFile(exe, args, { timeout: 180000, windowsHide: true, cwd: path.dirname(exe), maxBuffer: 64 * 1024 * 1024 }, (err, stdout, stderr) => resolve({ err, stdout: String(stdout || ''), stderr: String(stderr || '') }));
  });
}
// DWG → DXF with LibreDWG
async function libreRead(file) {
  const L = findLibreDwg(); if (!L) return { error: 'nodwg' };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'plan3d-'));
  const out = path.join(tmp, 'drawing.dxf');
  await runTool(L.dwg2dxf, ['-y', '-o', out, file]);
  return fs.existsSync(out) && fs.statSync(out).size > 200 ? { path: out, tmp } : { error: 'dwgfail' };
}
// DXF → DWG (AutoCAD 2000 format, which every AutoCAD version opens) with LibreDWG, then read it back to make sure it's good
async function libreWrite(dxfFile, outDwg) {
  const L = findLibreDwg(); if (!L) return { error: 'nodwg' };
  try { fs.unlinkSync(outDwg); } catch (e) { /* not there */ }
  // LibreDWG wants an AutoCAD 2000 DXF laid out like its own drawings: rebuild ours on its empty template
  let src = dxfFile;
  try {
    const tpl = [path.join(L.dir, 'template-r2000.dxf'), path.join(__dirname, 'libredwg', 'template-r2000.dxf')].find(p => fs.existsSync(p));
    if (tpl) {
      const { toR2000 } = require('./dxf2000.js');
      src = dxfFile.replace(/\.dxf$/i, '') + '-r2000.dxf';
      fs.writeFileSync(src, toR2000(fs.readFileSync(dxfFile, 'latin1'), fs.readFileSync(tpl, 'latin1')), 'latin1');
    }
  } catch (e) { src = dxfFile; }
  await runTool(L.dxf2dwg, ['-y', '--as', 'r2000', '-o', outDwg, src]);
  if (!fs.existsSync(outDwg) || fs.statSync(outDwg).size < 1000) return { error: 'dwgsavefail' };
  const back = await libreRead(outDwg);
  if (back.error) return { error: 'dwgsavefail' };
  try {
    const d = new DxfParser().parseSync(fs.readFileSync(back.path, 'utf8'));
    if (!d || !d.entities || !d.entities.length) return { error: 'dwgsavefail' };
  } catch (e) { return { error: 'dwgsavefail' }; }
  return { path: outDwg };
}

async function convertDwg(file) {
  if (findOdaConverter()) {
    const r = await odaConvert(file, 'DXF', 'ACAD2018');
    if (!r.error) return { dxfPath: r.path };
  }
  const r = await libreRead(file);
  return r.error ? r : { dxfPath: r.path };
}

// ---------- IFC (from Revit, ArchiCAD and other BIM programs) ----------
// Reads walls, doors, windows, rooms, ceilings and columns with web-ifc. Each element comes back as its
// footprint (convex hull, plan feet: x east, y south) with its bottom and top heights, grouped by level.
let ifcApi = null;
/* web-ifc gives geometry in the file's own length unit (mm, feet, inches …): feet per unit, from IfcUnitAssignment. */
const SI_PREFIX = { EXA: 1e18, PETA: 1e15, TERA: 1e12, GIGA: 1e9, MEGA: 1e6, KILO: 1e3, HECTO: 1e2, DECA: 10, DECI: 0.1, CENTI: 0.01, MILLI: 0.001, MICRO: 1e-6, NANO: 1e-9 };
const enumVal = (v) => (v && (v.value != null ? v.value : v)) || '';

/* Feet per model length unit, from the file's IfcUnitAssignment (web-ifc returns geometry in model units). */
function lengthToFt(api, model) {
  const toMetres = (id, depth) => {
    if (id == null || depth > 4) return null;
    const u = api.GetLine(model, id);
    if (!u) return null;
    if (String(enumVal(u.UnitType)).toUpperCase() !== 'LENGTHUNIT') return null;
    if (u.Name && String(enumVal(u.Name)).toUpperCase() === 'METRE' && u.ConversionFactor == null) {
      return SI_PREFIX[String(enumVal(u.Prefix)).toUpperCase()] || 1;
    }
    if (u.ConversionFactor) { // e.g. foot = 0.3048 × metre
      const mw = api.GetLine(model, u.ConversionFactor.value);
      const val = mw && mw.ValueComponent && +enumVal(mw.ValueComponent);
      const base = mw && mw.UnitComponent ? toMetres(mw.UnitComponent.value, depth + 1) : 1;
      if (val > 0 && base > 0) return val * base;
    }
    const nm = String(enumVal(u.Name)).toLowerCase();
    if (/foot|feet/.test(nm)) return 0.3048;
    if (/inch/.test(nm)) return 0.0254;
    return null;
  };
  try {
    const ids = api.GetLineIDsWithType(model, require('web-ifc').IFCUNITASSIGNMENT);
    for (let i = 0; i < ids.size(); i++) {
      const ua = api.GetLine(model, ids.get(i));
      for (const u of ua.Units || []) { const m = toMetres(u.value, 0); if (m) return m * 3.280839895; }
    }
  } catch (e) { /* fall through */ }
  return 3.280839895; // IFC's default unit is the metre
}

function hull2(pts) {
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 1e-12) lo.pop(); lo.push(p); }
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 1e-12) up.pop(); up.push(p); }
  up.pop(); lo.pop(); return lo.concat(up);
}
async function loadIfc(file) {
  const W = require('web-ifc');
  if (!ifcApi) { ifcApi = new W.IfcAPI(); ifcApi.SetWasmPath(path.dirname(require.resolve('web-ifc')) + path.sep, true); await ifcApi.Init(); }
  const api = ifcApi;
  const m = api.OpenModel(new Uint8Array(fs.readFileSync(file)), { COORDINATE_TO_ORIGIN: false });
  try {
    const FT = lengthToFt(api, m);
    const str = (v) => (v && v.value != null ? String(v.value) : '');
    const kinds = {};
    const add = (code, k) => { if (code != null) kinds[code] = k; };
    add(W.IFCWALL, 'wall'); add(W.IFCWALLSTANDARDCASE, 'wall'); add(W.IFCWALLELEMENTEDCASE, 'wall'); add(W.IFCCURTAINWALL, 'wall');
    add(W.IFCDOOR, 'door'); add(W.IFCDOORSTANDARDCASE, 'door'); add(W.IFCWINDOW, 'window'); add(W.IFCWINDOWSTANDARDCASE, 'window');
    add(W.IFCSPACE, 'space'); add(W.IFCCOVERING, 'covering'); add(W.IFCCOLUMN, 'column'); add(W.IFCCOLUMNSTANDARDCASE, 'column');
    add(W.IFCBUILDINGELEMENTPROXY, 'proxy'); add(W.IFCFLOWTERMINAL, 'terminal'); add(W.IFCLIGHTFIXTURE, 'light'); add(W.IFCAIRTERMINAL, 'terminal');
    // levels, and which level each element sits on
    const storeys = [], where = {};
    const sIds = api.GetLineIDsWithType(m, W.IFCBUILDINGSTOREY);
    for (let i = 0; i < sIds.size(); i++) { const L = api.GetLine(m, sIds.get(i)); storeys.push({ id: sIds.get(i), name: str(L.LongName) || str(L.Name) || ('Level ' + (i + 1)) }); }
    const rel = (type, from, to) => { const ids = api.GetLineIDsWithType(m, type); for (let i = 0; i < ids.size(); i++) { const L = api.GetLine(m, ids.get(i)); const s = L[from] && L[from].value; for (const e of (L[to] || [])) if (e && e.value != null && s != null) where[e.value] = s; } };
    rel(W.IFCRELCONTAINEDINSPATIALSTRUCTURE, 'RelatingStructure', 'RelatedElements');
    rel(W.IFCRELAGGREGATES, 'RelatingObject', 'RelatedObjects');
    // walk up to a level (an element may be in a space, or part of an assembly)
    const sSet = new Set(storeys.map(s => s.id));
    const levelOf = (id) => { let k = id; for (let n = 0; n < 8 && k != null; n++) { if (sSet.has(k)) return k; k = where[k]; } return null; };
    // Coll Plan3D's own project, if this file was saved by Coll Plan3D
    let embedded = '';
    try {
      const ps = api.GetLineIDsWithType(m, W.IFCPROPERTYSET);
      for (let i = 0; i < ps.size(); i++) {
        const L = api.GetLine(m, ps.get(i));
        if (str(L.Name) !== 'CollPlan3D_Project') continue;
        const parts = (L.HasProperties || []).map(h => api.GetLine(m, h.value)).filter(p => /^Data\d+$/.test(str(p.Name))).sort((a, b) => +str(a.Name).slice(4) - +str(b.Name).slice(4));
        embedded = parts.map(p => str(p.NominalValue)).join('');
      }
    } catch (e) { embedded = ''; }
    const els = [];
    const streamed = new Set();
    const take = (mesh) => {
      const id = mesh.expressID; if (streamed.has(id)) return; streamed.add(id);
      const code = api.GetLineType(m, id), kind = kinds[code]; if (!kind) return;
      const pts = []; let y0 = 1e18, y1 = -1e18;
      for (let i = 0; i < mesh.geometries.size(); i++) {
        const pg = mesh.geometries.get(i), g = api.GetGeometry(m, pg.geometryExpressID);
        const v = api.GetVertexArray(g.GetVertexData(), g.GetVertexDataSize()), T = pg.flatTransformation;
        for (let k = 0; k < v.length; k += 6) {
          const x = v[k], y = v[k + 1], z = v[k + 2];
          const X = T[0] * x + T[4] * y + T[8] * z + T[12], Y = T[1] * x + T[5] * y + T[9] * z + T[13], Z = T[2] * x + T[6] * y + T[10] * z + T[14];
          pts.push([X, Z]); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); // raw; scaled to feet below
        }
        if (g.delete) g.delete();
      }
      if (!pts.length) return;
      const L = api.GetLine(m, id);
      const pdt = kind === 'covering' ? str(L.PredefinedType) : '';
      if (kind === 'covering' && pdt && !/CEILING/i.test(pdt)) return;
      els.push({ id, kind, level: levelOf(id), hull: hull2(pts), y0, y1, name: str(L.LongName) || str(L.Name), num: kind === 'space' ? str(L.Name) : '', type: str(L.ObjectType) });
    };
    api.StreamAllMeshes(m, take);
    const extra = [W.IFCSPACE, W.IFCCOVERING].filter(c => c != null);
    try { api.StreamAllMeshesWithTypes(m, extra, take); } catch (e) { /* older files: no spaces */ }
    // web-ifc sometimes returns the file's own units and sometimes metres. Measure it: a wall's extrusion
    // depth (or a door's / window's stated height) in file units against the height of its 3D shape.
    const ratios = [];
    const extrusionDepth = (L) => {
      try {
        const shp = L.Representation && api.GetLine(m, L.Representation.value);
        for (const r of (shp && shp.Representations) || []) {
          const rep = api.GetLine(m, r.value);
          for (const it of rep.Items || []) {
            const item = api.GetLine(m, it.value);
            if (item && item.Depth != null && item.ExtrudedDirection) {
              const dir = api.GetLine(m, item.ExtrudedDirection.value), d = dir && dir.DirectionRatios && dir.DirectionRatios.map(v => +(v.value != null ? v.value : v));
              if (d && Math.abs(d[2]) > 0.999) return +(item.Depth.value != null ? item.Depth.value : item.Depth);
            }
          }
        }
      } catch (e) { /* not an extrusion */ }
      return 0;
    };
    for (const e of els) {
      if (ratios.length >= 25) break;
      const span = e.y1 - e.y0; if (!(span > 0)) continue;
      const L = api.GetLine(m, e.id);
      let D = 0;
      if (e.kind === 'wall') D = extrusionDepth(L);
      else if ((e.kind === 'door' || e.kind === 'window') && L.OverallHeight) D = +(L.OverallHeight.value != null ? L.OverallHeight.value : L.OverallHeight);
      if (D > 0) ratios.push(span / D);
    }
    let K = 3.280839895; // feet per unit of what web-ifc returned: metres for well-formed files
    if (ratios.length) {
      ratios.sort((a, b) => a - b);
      const r = ratios[ratios.length >> 1];
      K = FT / r; // r = returned units per file unit
    }
    const q = (v) => Math.round(v * K * 384) / 384;
    for (const e of els) { e.hull = e.hull.map(p => [q(p[0]), q(p[1])]); e.y0 *= K; e.y1 *= K; }
    // level heights from the floor of the walls on each level
    for (const s of storeys) {
      const ws = els.filter(e => e.level === s.id && e.kind === 'wall');
      s.walls = ws.length; s.doors = els.filter(e => e.level === s.id && e.kind === 'door').length;
      s.floor = ws.length ? Math.min(...ws.map(e => e.y0)) : 0;
    }
    storeys.sort((a, b) => a.floor - b.floor);
    return { kind: 'ifc', name: path.basename(file, path.extname(file)), path: file, storeys, els, embedded, schema: api.GetModelSchema ? api.GetModelSchema(m) : '' };
  } finally { api.CloseModel(m); }
}

async function loadAny(file) {
  const ext = path.extname(file).toLowerCase();
  const name = path.basename(file, ext);
  try {
    if (IMAGE_EXT.includes(ext)) {
      const buf = fs.readFileSync(file);
      const mime = ext === '.jpg' ? 'image/jpeg' : 'image/' + ext.slice(1);
      return { kind: 'image', name, path: file, dataUrl: 'data:' + mime + ';base64,' + buf.toString('base64') };
    }
    if (ext === '.pdf') return { kind: 'pdf', name, path: file, data: fs.readFileSync(file).toString('base64') };
    if (ext === '.ifc') return await loadIfc(file);
    if (ext === '.rvt' || ext === '.rfa' || ext === '.rte') return { kind: 'error', code: 'revit', name, ext };
    if (ext === '.plan3d' || ext === '.json') {
      return { kind: 'project', name, path: file, json: fs.readFileSync(file, 'utf8') };
    }
    let dxfFile = file;
    if (ext === '.dwg') {
      const r = await convertDwg(file);
      if (r.error) return { kind: 'error', code: r.error, name, path: file };
      dxfFile = r.dxfPath;
    } else if (ext !== '.dxf') {
      return { kind: 'error', code: 'unsupported', name, ext };
    }
    const text = fs.readFileSync(dxfFile, 'utf8');
    const parser = new DxfParser();
    const dxf = parser.parseSync(text);
    const flat = flattenDxf(dxf);
    try { for (const q of dxfHatchSegs(text)) { if (Math.hypot(q[2] - q[0], q[3] - q[1]) < 1e-9) continue; flat.segs.push(q); flat.layers[q[4]] = (flat.layers[q[4]] || 0) + 1; } } catch (e) { /* no hatches */ }
    return { kind: 'dxf', name, path: file, ...flat };
  } catch (err) {
    return { kind: 'error', code: 'read', name, message: String(err && err.message || err) };
  }
}

ipcMain.handle('open-file', async (e, which) => {
  const filters = which === 'project'
    ? [{ name: 'Plan3D Project', extensions: ['plan3d', 'json'] }]
    : which === 'ceiling'
    ? [{ name: 'Ceiling drawings', extensions: ['dxf', 'dwg', 'png', 'jpg', 'jpeg', 'bmp', 'webp'] }, { name: 'All files', extensions: ['*'] }]
    : [
        { name: 'Floor plans', extensions: ['dxf', 'dwg', 'ifc', 'rvt', 'pdf', 'png', 'jpg', 'jpeg', 'bmp', 'webp', 'plan3d'] },
        { name: 'AutoCAD', extensions: ['dxf', 'dwg'] },
        { name: 'Revit / BIM (IFC)', extensions: ['ifc', 'rvt'] },
        { name: 'Images and PDFs', extensions: ['pdf', 'png', 'jpg', 'jpeg', 'bmp', 'webp'] },
        { name: 'All files', extensions: ['*'] }
      ];
  const r = await dialog.showOpenDialog(ownerOf(e), { properties: ['openFile'], filters });
  if (r.canceled || !r.filePaths[0]) return null;
  return loadAny(r.filePaths[0]);
});

ipcMain.handle('load-path', (e, p) => loadAny(p));

ipcMain.handle('load-sample', (e, which) => {
  const name = which === 'house' ? 'Sample house' : 'Sample cleanroom';
  const p = path.join(__dirname, 'samples', name + '.plan3d');
  return { kind: 'project', name, path: null, json: fs.readFileSync(p, 'utf8') };
});

ipcMain.handle('save-project', async (e, json, current, suggested) => {
  let p = current;
  if (!p) {
    const r = await dialog.showSaveDialog(ownerOf(e), {
      defaultPath: path.join(app.getPath('documents'), (suggested || 'Floor plan') + '.plan3d'),
      filters: [{ name: 'Plan3D Project', extensions: ['plan3d'] }]
    });
    if (r.canceled || !r.filePath) return null;
    p = r.filePath;
  }
  fs.writeFileSync(p, json, 'utf8');
  keepBackup(p, json);
  return p;
});

/* ---------- Earlier saves: every save also keeps a copy (the last 10 per project file), so a project that was
   changed or saved over by mistake can be brought back with File → Restore an earlier save. They live in the app's
   own data folder, one folder per project file. ---------- */
function backupDir(p) {
  const key = require('crypto').createHash('sha1').update(path.resolve(p).toLowerCase()).digest('hex').slice(0, 12);
  return path.join(app.getPath('userData'), 'backups', path.basename(p).replace(/\.[^.]+$/, '').replace(/[^\w .-]+/g, '_').slice(0, 60) + '-' + key);
}
function listBackups(p) {
  try { const d = backupDir(p); return fs.readdirSync(d).filter(f => /\.plan3d$/.test(f)).sort().reverse().map(f => { const st = fs.statSync(path.join(d, f)); return { file: path.join(d, f), at: st.mtimeMs, size: st.size }; }); }
  catch (e) { return []; }
}
function keepBackup(p, json) {
  try {
    const d = backupDir(p); fs.mkdirSync(d, { recursive: true });
    const L = listBackups(p);
    if (L.length && L[0].size === Buffer.byteLength(json, 'utf8') && fs.readFileSync(L[0].file, 'utf8') === json) return; // nothing changed since the last one
    fs.writeFileSync(path.join(d, new Date().toISOString().replace(/[:.]/g, '-') + '.plan3d'), json, 'utf8');
    for (const old of listBackups(p).slice(10)) { try { fs.unlinkSync(old.file); } catch (e) { /* next time */ } }
  } catch (e) { /* saving the project itself worked; the copy is a bonus */ }
}
ipcMain.handle('list-backups', (e, p) => p ? listBackups(p).map(b => ({ file: b.file, at: b.at, size: b.size })) : []);
ipcMain.handle('read-backup', (e, p, file) => {
  // only a file this app made for this project
  const ok = p && listBackups(p).some(b => b.file === file); if (!ok) return null;
  try { return fs.readFileSync(file, 'utf8'); } catch (err) { return null; }
});

ipcMain.handle('export-file', async (e, { data, name, ext }) => {
  const r = await dialog.showSaveDialog(ownerOf(e), {
    defaultPath: path.join(app.getPath('documents'), (name || 'Walkthrough') + '.' + ext),
    filters: [{ name: ext === 'html' ? 'Web page' : ext === 'csv' ? 'Spreadsheet (CSV)' : ext === 'ifc' ? 'IFC for Revit / BIM' : ext === 'jpg' ? 'Picture (JPEG)' : ext === 'mp4' || ext === 'webm' ? 'Video' : '3D model (glTF binary)', extensions: [ext] }]
  });
  if (r.canceled || !r.filePath) return null;
  if (typeof data === 'string') fs.writeFileSync(r.filePath, data, 'utf8');
  else fs.writeFileSync(r.filePath, Buffer.from(data));
  return r.filePath;
});

// Floor plan → AutoCAD drawing. The renderer makes the DXF; the DWG is made from it with ODA File Converter if it's
// installed (any DWG version), otherwise with the built-in LibreDWG (AutoCAD 2000 format).
const DWG_VERSIONS = ['ACAD2018', 'ACAD2013', 'ACAD2010', 'ACAD2007', 'ACAD2004', 'ACAD2000'];
ipcMain.handle('has-dwg-converter', () => ({ oda: !!findOdaConverter(), builtin: !!findLibreDwg() }));
ipcMain.handle('export-cad', async (e, { dxf, name, format, version }) => {
  const dwg = format === 'dwg';
  if (dwg && !findOdaConverter() && !findLibreDwg()) return { error: 'nodwg' };
  const filters = dwg ? [{ name: 'AutoCAD Drawing (DWG)', extensions: ['dwg'] }] : [{ name: 'AutoCAD DXF', extensions: ['dxf'] }];
  const r = await dialog.showSaveDialog(ownerOf(e), { defaultPath: path.join(app.getPath('documents'), (name || 'Floor plan') + (dwg ? '.dwg' : '.dxf')), filters });
  if (r.canceled || !r.filePath) return null;
  let out = r.filePath;
  try {
    if (!dwg) { fs.writeFileSync(out, dxf, 'latin1'); return { path: out }; }
    if (!/\.dwg$/i.test(out)) out += '.dwg';
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'plan3d-'));
    const src = path.join(tmp, path.basename(out).replace(/\.dwg$/i, '.dxf'));
    fs.writeFileSync(src, dxf, 'latin1');
    if (findOdaConverter()) {
      const c = await odaConvert(src, 'DWG', DWG_VERSIONS.includes(version) ? version : 'ACAD2018');
      if (!c.error) { fs.copyFileSync(c.path, out); return { path: out, by: 'oda' }; }
    }
    const w = await libreWrite(src, out);
    if (w.error) return { error: w.error };
    return { path: out, by: 'builtin' };
  } catch (err) {
    return { error: 'write', message: String(err && err.message || err) };
  }
});

// Plan sheet → PDF: render the sheet HTML in a hidden window and print it at the sheet's paper size
ipcMain.handle('export-pdf', async (e, { html, name, w, h }) => {
  const r = await dialog.showSaveDialog(ownerOf(e), {
    defaultPath: path.join(app.getPath('documents'), (name || 'Floor plan') + '.pdf'),
    filters: [{ name: 'PDF', extensions: ['pdf'] }]
  });
  if (r.canceled || !r.filePath) return null;
  const tmp = path.join(os.tmpdir(), 'plan3d-sheet-' + Date.now() + '.html');
  fs.writeFileSync(tmp, html, 'utf8');
  const pw = new BrowserWindow({ show: false, webPreferences: { sandbox: true } });
  pw.__allowClose = true;
  try {
    await pw.loadFile(tmp);
    const pdf = await pw.webContents.printToPDF({ pageSize: { width: w, height: h }, printBackground: true, margins: { marginType: 'none' }, preferCSSPageSize: true });
    fs.writeFileSync(r.filePath, pdf);
    return r.filePath;
  } finally {
    pw.destroy();
    try { fs.unlinkSync(tmp); } catch (err) { /* already gone */ }
  }
});

ipcMain.handle('get-assets', () => {
  // three.js ships inside the app (renderer/vendor) so the installed app never depends on node_modules for 3D
  const rd = (f) => fs.readFileSync(path.join(__dirname, 'renderer', 'vendor', f), 'utf8');
  return {
    three: rd('three.min.js'),
    orbit: rd('OrbitControls.js'),
    post: rd('post.js'),
    exporter: rd('GLTFExporter.js'),
    viewer: fs.readFileSync(path.join(__dirname, 'renderer', 'viewer.js'), 'utf8')
  };
});

ipcMain.handle('open-path', (e, p) => shell.openPath(p));
// ---------- Equipment from Revit families (.rfa): their type table (PartAtom XML) holds sizes and specs ----------
ipcMain.handle('read-rfa', async (e) => {
  const r = await dialog.showOpenDialog(ownerOf(e), { properties: ['openFile'], filters: [{ name: 'Revit family', extensions: ['rfa'] }] });
  if (r.canceled || !r.filePaths[0]) return null;
  try {
    const CFB = require('cfb');
    const c = CFB.read(fs.readFileSync(r.filePaths[0]), { type: 'buffer' });
    const e = CFB.find(c, 'PartAtom');
    if (!e || !e.content) return { error: 'This Revit family has no type table (PartAtom) to read sizes from.' };
    return { name: path.basename(r.filePaths[0]), xml: Buffer.from(e.content).toString('utf8') };
  } catch (err) { return { error: 'Couldn\u2019t read that file: ' + (err && err.message || err) }; }
});
// Equipment added from Revit families, kept for every project on this computer
const equipFile = () => path.join(app.getPath('userData'), 'equipment.json');
// Saved buildings (cleanrooms, warehouses …) for inserting into other projects, in this computer's library.
const bldFile = () => path.join(app.getPath('userData'), 'buildings.json');
ipcMain.handle('bld-lib', () => { try { return JSON.parse(fs.readFileSync(bldFile(), 'utf8')); } catch (e) { return []; } });
ipcMain.handle('bld-lib-save', (e, list) => { try { fs.writeFileSync(bldFile(), JSON.stringify(list || [])); return true; } catch (err) { return false; } });
ipcMain.handle('equip-lib', () => { try { return JSON.parse(fs.readFileSync(equipFile(), 'utf8')); } catch (e) { return []; } });
ipcMain.handle('equip-lib-save', (e, list) => { try { fs.writeFileSync(equipFile(), JSON.stringify(list || [], null, 1)); return true; } catch (err) { return false; } });

ipcMain.handle('show-in-folder', (e, p) => shell.showItemInFolder(p));
ipcMain.handle('new-window', () => { createWindow(); return true; });
ipcMain.handle('open-url', (e, u) => { if (/^https:\/\//.test(u)) shell.openExternal(u); });

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  // opening the app again (or double-clicking a project) opens it in a window of its own, so projects can be
  // compared side by side; all windows share one copy of the app (and its updates)
  app.on('second-instance', (e, argv) => {
    const f = argv.slice(1).find(a => /\.(dxf|dwg|ifc|rvt|pdf|png|jpe?g|bmp|webp|plan3d)$/i.test(a));
    createWindow(f || null).focus();
  });
}

/* ---------- Updates ----------
   Checks the download page (the same GitHub release the website links to) a few seconds after start and every
   4 hours. A newer version downloads in the background; the app then shows an Update now button. Update now
   installs it quietly and starts the new version. Only in the installed app. */
let updater = null, updateReady = null, manualCheck = false;
function sendUpdate(state) { for (const w of wins) if (!w.isDestroyed()) w.webContents.send('update', state); }
function setupUpdates() {
  // the Microsoft Store copy is updated by the Store itself
  if (!app.isPackaged || process.windowsStore) return;
  try { updater = require('electron-updater').autoUpdater; } catch (e) { return; }
  updater.autoDownload = true;
  updater.autoInstallOnAppQuit = true;
  updater.on('update-available', (i) => sendUpdate({ state: 'downloading', version: i.version, percent: 0 }));
  updater.on('download-progress', (p) => sendUpdate({ state: 'downloading', percent: Math.round(p.percent || 0) }));
  updater.on('update-downloaded', (i) => { updateReady = i.version; sendUpdate({ state: 'ready', version: i.version }); });
  updater.on('update-not-available', () => { if (manualCheck) sendUpdate({ state: 'current', version: app.getVersion() }); manualCheck = false; });
  updater.on('error', (err) => { if (manualCheck) sendUpdate({ state: 'error', message: String(err && err.message || err).slice(0, 200) }); manualCheck = false; });
  setTimeout(() => checkUpdates(false), 8000);
  setInterval(() => checkUpdates(false), 4 * 3600 * 1000);
}
function checkUpdates(manual) {
  if (!updater) { if (manual) sendUpdate({ state: 'error', message: app.isPackaged ? 'The updater could not start.' : 'Updates work in the installed app.' }); return; }
  if (updateReady) { sendUpdate({ state: 'ready', version: updateReady }); return; }
  manualCheck = !!manual;
  if (manual) sendUpdate({ state: 'checking' });
  updater.checkForUpdates().catch(() => {});
}
ipcMain.handle('check-updates', () => checkUpdates(true));
ipcMain.handle('install-update', () => {
  if (!updater || !updateReady) return false;
  for (const w of wins) w.__allowClose = true;
  setImmediate(() => updater.quitAndInstall(true, true));
  return true;
});

/* ---------- .plan3d files always show the Coll Plan3D icon and open in Coll Plan3D ----------
   The icon a file shows comes from the computer looking at it, not from the file. So every time the app starts
   (installed, on Windows) it puts its own file type back for this user: .plan3d -> Coll Plan3D, with its icon. If
   someone's "Open with... always" choice has pointed .plan3d at another program (AutoCAD, Notepad), that choice is
   cleared, for .plan3d only, so the files show and open as Coll Plan3D projects again. Nothing else is touched. */
function keepPlan3dFileType() {
  if (process.platform !== 'win32' || !app.isPackaged) return;
  const exe = process.execPath, ID = 'CollPlan3D.Project', C = 'HKCU\\Software\\Classes\\';
  const reg = (args) => new Promise(res => execFile('reg.exe', args, { windowsHide: true, timeout: 15000 }, (err, out) => res({ err, out: String(out || '') })));
  const set = (key, name, val) => reg(['add', key, ...(name ? ['/v', name] : ['/ve']), '/t', 'REG_SZ', '/d', val, '/f']);
  (async () => {
    try {
      const was = await reg(['query', C + ID + '\\DefaultIcon', '/ve']), cur = await reg(['query', C + '.plan3d', '/ve']);
      const uc = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\FileExts\\.plan3d\\UserChoice', pick = await reg(['query', uc, '/v', 'ProgId']);
      const other = !pick.err && /ProgId/i.test(pick.out) && !pick.out.includes(ID) && !/Coll Plan3D/i.test(pick.out);
      const ok = !was.err && was.out.includes(exe) && !cur.err && cur.out.includes(ID);
      if (ok && !other) return;
      await set(C + ID, null, 'Coll Plan3D project');
      await set(C + ID + '\\DefaultIcon', null, '"' + exe + '",0');
      await set(C + ID + '\\shell\\open\\command', null, '"' + exe + '" "%1"');
      await set(C + '.plan3d', null, ID);
      await set(C + '.plan3d\\OpenWithProgids', ID, '');
      if (other) await reg(['delete', uc, '/f']);
      // tell Windows the file types changed, so the icons refresh without signing out
      execFile('ie4uinit.exe', ['-show'], { windowsHide: true, timeout: 15000 }, () => {});
    } catch (e) { /* the app works without it */ }
  })();
}

app.whenReady().then(() => {
  keepPlan3dFileType();
  if (!app.hasSingleInstanceLock()) return;
  buildMenu();
  // File passed on the command line / "Open with"
  const arg = process.argv.slice(1).find(a => /\.(dxf|dwg|ifc|rvt|pdf|png|jpe?g|bmp|webp|plan3d)$/i.test(a));
  createWindow(arg || null);
  setupUpdates();
});
app.on('window-all-closed', () => app.quit());
