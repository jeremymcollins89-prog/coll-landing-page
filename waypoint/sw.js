// Network first, so updates show up right away; the saved copy is used with no signal.
const C='waypoint-v1';
const F=['./','style.css','app.js','vendor/maplibre-gl.js','vendor/maplibre-gl.css','vendor/overpass-latin-400-normal.woff2','vendor/overpass-latin-600-normal.woff2','vendor/overpass-latin-800-normal.woff2','icon.svg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('waypoint-')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(e.request,c)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
