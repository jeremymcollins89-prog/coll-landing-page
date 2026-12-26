'use strict';
/* Waypoint: map, satellite view, search, directions, GPS navigation. No API keys.
   Map: OpenFreeMap. Imagery: Esri. Search: Photon + US Census, Nominatim backup. Routes: Valhalla, OSRM backup. Nearby: Overpass. */
const STYLES={day:'https://tiles.openfreemap.org/styles/liberty',night:'https://tiles.openfreemap.org/styles/dark'};
const SAT='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const PHOTON='https://photon.komoot.io',VALHALLA='https://valhalla1.openstreetmap.de/route',NOMINATIM='https://nominatim.openstreetmap.org/search',OSRM='https://router.project-osrm.org/route/v1/driving/';
const OVERPASS='https://overpass-api.de/api/interpreter',CENSUS='https://geocoding.geo.census.gov/geocoder/locations/onelineaddress';
const NEAR=[['Gas','amenity','fuel'],['Food','amenity','restaurant|fast_food'],['Coffee','amenity','cafe'],['Groceries','shop','supermarket'],['Parking','amenity','parking']];

const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k,d){try{return JSON.parse(localStorage.getItem('waypoint.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('waypoint.'+k,JSON.stringify(v))}catch{}}};
const S={mode:'explore',me:null,sat:store.get('sat',false),night:store.get('night',false),voice:store.get('voice',true),
  travel:'auto',avoid:store.get('avoid',{hwy:false,toll:false}),place:null,from:null,to:null,routes:[],sel:0,target:'dest',nav:null,follow:false};

/* ---------- geometry (metres) ---------- */
const R=6371008.8,rad=Math.PI/180;
function dist(a,b){const x=(b[0]-a[0])*rad*Math.cos((a[1]+b[1])/2*rad),y=(b[1]-a[1])*rad;return Math.hypot(x,y)*R}
function bearing(a,b){return (Math.atan2((b[0]-a[0])*Math.cos((a[1]+b[1])/2*rad),b[1]-a[1])/rad+360)%360}
function cumulate(c){const o=[0];for(let i=1;i<c.length;i++)o.push(o[i-1]+dist(c[i-1],c[i]));return o}
function snap(route,p,near){
  const c=route.coords,k=Math.cos(p[1]*rad);let best={off:1/0};
  const scan=(a,b)=>{for(let i=a;i<b;i++){
    const ax=(c[i][0]-p[0])*k,ay=c[i][1]-p[1],dx=(c[i+1][0]-c[i][0])*k,dy=c[i+1][1]-c[i][1],L=dx*dx+dy*dy;
    const t=L?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/L)):0,off=Math.hypot(ax+t*dx,ay+t*dy)*rad*R;
    if(off<best.off)best={off,i,t}}};
  // Look just ahead first, so a road that crosses itself doesn't jump the progress.
  if(near!=null){let e=near;while(e<c.length-1&&route.cum[e]-route.cum[near]<1500)e++;scan(Math.max(0,near-3),e)}
  if(best.off>40)scan(0,c.length-1);
  const {i,t}=best;
  return {off:best.off,i,at:route.cum[i]+t*(route.cum[i+1]-route.cum[i]),pt:[c[i][0]+t*(c[i+1][0]-c[i][0]),c[i][1]+t*(c[i+1][1]-c[i][1])],brg:bearing(c[i],c[i+1])};
}
function along(route,d){let i=0;while(i<route.cum.length-2&&route.cum[i+1]<d)i++;const a=route.coords[i],b=route.coords[i+1],s=route.cum[i+1]-route.cum[i],t=s?Math.min(1,(d-route.cum[i])/s):0;return {pt:[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])],brg:bearing(a,b)}}
function decode6(s){const o=[];let i=0,la=0,lo=0;const n=()=>{let r=0,sh=0,b;do{b=s.charCodeAt(i++)-63;r|=(b&31)<<sh;sh+=5}while(b>=32);return r&1?~(r>>1):r>>1};while(i<s.length){la+=n();lo+=n();o.push([lo/1e6,la/1e6])}return o}
const fmtDist=m=>{const ft=m*3.28084;if(ft<1000)return Math.max(0,Math.round(ft/50)*50)+' ft';const mi=m/1609.344;return (mi<10?mi.toFixed(1):Math.round(mi))+' mi'};
const sayDist=m=>{const mi=m/1609.344;if(mi<.19)return Math.max(50,Math.round(m*3.28084/50)*50)+' feet';if(mi<.38)return 'a quarter mile';if(mi<.7)return 'half a mile';if(mi<1.25)return 'one mile';return Math.round(mi)+' miles'};
const fmtTime=s=>{const m=Math.max(1,Math.round(s/60));return m<60?m+' min':Math.floor(m/60)+' hr'+(m%60?' '+m%60+' min':'')};
const clock=s=>new Date(Date.now()+s*1000).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});

/* ---------- map ---------- */
const last=store.get('view',{c:[-104.99,39.74],z:10});
try{if(!document.createElement('canvas').getContext('webgl2'))throw 0}catch{$('toast').textContent='This browser can’t draw the map. Turn on hardware acceleration, or open it in Chrome.';$('toast').hidden=false}
const map=new maplibregl.Map({container:'map',style:STYLES[S.night?'night':'day'],center:last.c,zoom:last.z,attributionControl:false,maxPitch:70});
map.addControl(new maplibregl.AttributionControl({compact:true}),'bottom-left');
setTimeout(()=>document.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'),6000); // the (i) button keeps the credits one tap away
map.touchZoomRotate.enableRotation();
map.on('moveend',()=>{if(S.mode!=='nav'){const c=map.getCenter();store.set('view',{c:[c.lng,c.lat],z:map.getZoom()})}});
const paint0=new Map();
map.on('style.load',()=>{paint0.clear();if(S.night)brighten();setupLayers();applySat();drawRoutes()});
function brighten(){ // The stock night style is nearly black; lift roads and labels so they read at a glance.
  for(const l of map.getStyle().layers){
    if(l.type==='line'&&l['source-layer']==='transportation'&&!/rail|path|pier/.test(l.id))map.setPaintProperty(l.id,'line-color',/casing/.test(l.id)?'#22302b':/motorway/.test(l.id)?'#8a7440':/major/.test(l.id)?'#5f706a':'#3d4a45');
    else if(l.type==='symbol'&&l.layout?.['text-field']){map.setPaintProperty(l.id,'text-color','#d3dcd8');map.setPaintProperty(l.id,'text-halo-color','#0c0c0c');map.setPaintProperty(l.id,'text-halo-width',1.4)}
    else if(l.id==='water')map.setPaintProperty(l.id,'fill-color','#12283a');
  }
}
function setupLayers(){
  const layers=map.getStyle().layers,first=layers.find(l=>l.type==='line'||l.type==='symbol')?.id,road=layers.findLastIndex(l=>l.type==='line'&&l['source-layer']==='transportation'),sym=layers.find((l,i)=>i>road&&l.type==='symbol')?.id; // above every road, under the names
  if(!map.getSource('sat'))map.addSource('sat',{type:'raster',tiles:[SAT],tileSize:256,maxzoom:19,attribution:'Imagery &copy; Esri, Maxar, Earthstar Geographics'});
  map.addLayer({id:'wp-sat',type:'raster',source:'sat',layout:{visibility:'none'}},first);
  map.addSource('route',{type:'geojson',data:{type:'FeatureCollection',features:[]}});
  const w=n=>['interpolate',['linear'],['zoom'],8,n*.5,14,n,18,n*2];
  const lay={'line-cap':'round','line-join':'round'};
  map.addLayer({id:'wp-alt',type:'line',source:'route',filter:['!',['get','on']],layout:lay,paint:{'line-color':'#6f7f8f','line-width':w(7),'line-opacity':.85}},sym);
  map.addLayer({id:'wp-case',type:'line',source:'route',filter:['get','on'],layout:lay,paint:{'line-color':'#fff','line-width':w(12)}},sym);
  map.addLayer({id:'wp-line',type:'line',source:'route',filter:['get','on'],layout:lay,paint:{'line-color':'#1656c9','line-width':w(8)}},sym);
}
function applySat(){
  if(!map.getLayer('wp-sat'))return;
  map.setLayoutProperty('wp-sat','visibility',S.sat?'visible':'none');
  for(const l of map.getStyle().layers){
    if(l.id.startsWith('wp-'))continue;
    const set=(p,v)=>{const k=l.id+'|'+p;if(!paint0.has(k))paint0.set(k,map.getPaintProperty(l.id,p));map.setPaintProperty(l.id,p,S.sat?v:paint0.get(k))};
    if(l.type==='fill'||l.type==='fill-extrusion'||l.type==='raster'){
      if(!paint0.has(l.id))paint0.set(l.id,l.layout?.visibility||'visible');
      map.setLayoutProperty(l.id,'visibility',S.sat?'none':paint0.get(l.id));
    }else if(l.type==='line')set('line-opacity',l['source-layer']==='transportation'?.3:0);
    else if(l.type==='symbol'&&l.layout?.['text-field']&&!/shield/.test(l.id)){set('text-color','#fff');set('text-halo-color','#0c1512');set('text-halo-width',1.6)}
  }
  const b=$('layerBtn');b.setAttribute('aria-pressed',S.sat);b.setAttribute('aria-label',S.sat?'Switch to map view':'Switch to satellite view');b.lastElementChild.textContent=S.sat?'Map':'Satellite';
}
function applyNight(){document.body.classList.toggle('night',S.night);$('nightBtn').setAttribute('aria-pressed',S.night)}
$('layerBtn').onclick=()=>{S.sat=!S.sat;store.set('sat',S.sat);applySat()};
$('nightBtn').onclick=()=>{S.night=!S.night;store.set('night',S.night);applyNight();map.setStyle(STYLES[S.night?'night':'day'],{diff:false})};
$('voiceBtn').onclick=()=>{S.voice=!S.voice;store.set('voice',S.voice);$('voiceBtn').setAttribute('aria-pressed',S.voice);if(!S.voice)self.speechSynthesis?.cancel()};
let mapErr=0;map.on('error',e=>{if(!navigator.onLine&&Date.now()-mapErr>3e4){mapErr=Date.now();toast('No signal. Parts of the map may be missing.')}});

let toastT;function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,4500)}
function sheet(html){const e=$('sheet');e.innerHTML=html;e.scrollTop=0}
new ResizeObserver(()=>{const wide=innerWidth>=760;document.documentElement.style.setProperty('--sheet',wide?'0px':$('sheet').offsetHeight+'px')}).observe($('sheet'));
function setMode(m){S.mode=m;document.body.dataset.mode=m;$('top').classList.remove('pick')}
function pad(){return innerWidth>=760?{top:60,bottom:60,left:430,right:90}:{top:60,bottom:$('sheet').offsetHeight+55,left:40,right:70}}

/* ---------- location ---------- */
const meEl=document.createElement('div');meEl.className='me';meEl.innerHTML='<i></i>';
const meMk=new maplibregl.Marker({element:meEl,rotationAlignment:'map',pitchAlignment:'map'});
let watch=null,centred=false,wantLoc=false;
function startWatch(){
  if(!navigator.geolocation){toast('This browser has no location support.');return}
  if(watch!=null)return;
  watch=navigator.geolocation.watchPosition(p=>{
    const c=p.coords;onFix({pt:[c.longitude,c.latitude],acc:c.accuracy,spd:c.speed||0,hdg:c.heading!=null&&!isNaN(c.heading)&&c.speed>1?c.heading:null});
  },e=>{
    if(e.code===1){navigator.geolocation.clearWatch(watch);watch=null}
    if(wantLoc||S.nav){wantLoc=false;toast(e.code===1?'Location is turned off for this site. Allow it in your browser settings, then tap the arrow again.':'Can’t get your location yet. Still trying.')}
  },{enableHighAccuracy:true,maximumAge:2000,timeout:20000});
}
function onFix(f,sim){
  if(S.nav?.sim&&!sim)return;
  S.me=f;
  if(S.nav){navFix(f);return}
  meMk.setLngLat(f.pt).addTo(map);
  if(wantLoc||(!centred&&S.mode==='explore'&&!S.place)){map.flyTo({center:f.pt,zoom:Math.max(map.getZoom(),14),duration:900});wantLoc=false}
  centred=true;
  if(S.mode==='route'&&!S.from&&!S.routes.length&&!S.loading)getRoutes();
}
$('locBtn').onclick=()=>{
  if(S.nav){S.follow=true;navCam();return}
  if(S.me)map.flyTo({center:S.me.pt,zoom:Math.max(map.getZoom(),15),bearing:0,pitch:0});else{wantLoc=true;toast('Finding you…')}
  startWatch();
};

/* ---------- search ---------- */
async function getJSON(u,o={},ms=12000){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(u,{...o,signal:c.signal});if(!r.ok)throw Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(t)}}
function photonPlace(f){const p=f.properties,st=[p.housenumber,p.street].filter(Boolean).join(' ');const name=p.name||st||p.city||p.county||'Dropped pin';
  return {name,addr:[p.name?st:'',p.city||p.county,[p.state,p.postcode].filter(Boolean).join(' ')].filter((x,i,a)=>x&&x!==name&&a.indexOf(x)===i).join(', '),pt:f.geometry.coordinates}}
let jp=0;
function census(q){ // The Census geocoder knows most US house numbers; it only answers cross-site through a script tag.
  return new Promise(res=>{const cb='wpCensus'+ ++jp,s=document.createElement('script'),end=v=>{clearTimeout(t);self[cb]=()=>{};s.remove();res(v)};
    const t=setTimeout(()=>end([]),7000);
    self[cb]=d=>end((d?.result?.addressMatches||[]).map(m=>{const [a,...r]=m.matchedAddress.split(', ');const tc=x=>x.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase());
      return {name:tc(a),addr:tc(r[0]||'')+', '+r.slice(1).join(' '),pt:[m.coordinates.x,m.coordinates.y]}}));
    s.onerror=()=>end([]);s.src=CENSUS+'?benchmark=Public_AR_Current&format=jsonp&callback='+cb+'&address='+encodeURIComponent(q);document.head.append(s)});
}
let seq=0,deb,list=[];
async function search(q,submit){
  const n=++seq,c=S.me?{lng:S.me.pt[0],lat:S.me.pt[1]}:map.getCenter();
  const ll=q.match(/^\s*(-?\d+\.\d+)[,\s]+(-?\d+\.\d+)\s*$/);
  if(ll)return show([{name:ll[1]+', '+ll[2],addr:'Coordinates',pt:[+ll[2],+ll[1]]}]);
  const jobs=[getJSON(`${PHOTON}/api?q=${encodeURIComponent(q)}&limit=8&lang=en&lat=${c.lat.toFixed(3)}&lon=${c.lng.toFixed(3)}`).then(d=>d.features.map(photonPlace))];
  if(/^\d+\s+\S.{6,}/.test(q))jobs.push(census(q));
  const r=await Promise.allSettled(jobs);if(n!==seq)return;
  const exact=r[1]?.value||[],down=r[0].status==='rejected';let ph=r[0].value||[];
  if(down&&!exact.length){
    if(!submit)return show([],'Suggestions are down right now. Finish typing and press Enter to search.');
    // Backup search. Its rules forbid search-as-you-type, so it only runs on Enter.
    try{const v=.6,d=await getJSON(`${NOMINATIM}?format=jsonv2&limit=8&q=${encodeURIComponent(q)}&viewbox=${c.lng-v},${c.lat+v},${c.lng+v},${c.lat-v}`);if(n!==seq)return;
      ph=d.map(x=>{const a=x.display_name.split(', '),k=/^\d+$/.test(a[0])?2:1;return {name:x.name||a.slice(0,k).join(' '),addr:a.slice(k,k+4).join(', '),pt:[+x.lon,+x.lat]}})}
    catch{if(n===seq)show([],'Search isn’t answering. Check your signal and try again.');return}
  }
  show([...exact.slice(0,3),...ph],exact.length+ph.length?'':'Nothing found. For a house address, include the city or ZIP code.');
}
const ICON={pin:'<path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.300"/>',home:'<path d="m3 11 9-8 9 8M5.500 9.500V20h13V9.500"/>',work:'<path d="M3 8h18v12H3zM9 8V4h6v4"/>',star:'<path d="m12 3 2.700 5.800 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.800z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',me:'<circle cx="12" cy="12" r="3.500"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
function show(items,msg){
  list=items;const e=$('results');e.hidden=false;document.body.classList.add('searching');
  e.innerHTML=items.map((p,i)=>`<li><button type="button" data-i="${i}">${svg(p.icon||'pin')}<span class="t"><b>${esc(p.name)}</b><small>${esc(p.addr)}</small></span>${S.me&&p.pt?`<small>${fmtDist(dist(S.me.pt,p.pt))}</small>`:''}</button></li>`).join('')+(msg?`<li class="msg">${esc(msg)}</li>`:'');
}
function suggestions(){
  const h=store.get('home'),w=store.get('work'),o=[];
  if(S.target==='from')o.push({name:'My location',addr:'Use GPS',icon:'me',me:true});
  if(S.target==='home'||S.target==='work')return show([],'Type the address for '+(S.target==='home'?'Home':'Work')+'.');
  o.push(h?{...h,name:'Home',addr:h.name+(h.addr?', '+h.addr:''),icon:'home'}:{name:'Home',addr:'Tap to set',icon:'home',set:'home'});
  o.push(w?{...w,name:'Work',addr:w.name+(w.addr?', '+w.addr:''),icon:'work'}:{name:'Work',addr:'Tap to set',icon:'work',set:'work'});
  o.push(...store.get('saved',[]).map(p=>({...p,icon:'star'})),...store.get('recent',[]).map(p=>({...p,icon:'clock'})));
  show(o);
}
function closeSearch(){seq++;clearTimeout(deb);$('results').hidden=true;document.body.classList.remove('searching');$('q').blur();$('top').classList.remove('pick')}
function openSearch(t){S.target=t;$('top').classList.add('pick');$('q').value='';$('q').placeholder={from:'Start from…',dest:'Search a place or address',home:'Your home address',work:'Your work address'}[t];$('q').focus();suggestions()}
function resetTarget(){S.target='dest';$('q').placeholder='Search a place or address'}
$('q').onfocus=()=>{if(!$('q').value)suggestions();else search($('q').value)};
$('q').oninput=()=>{const v=$('q').value;$('clearQ').hidden=!v;clearTimeout(deb);seq++;if(v.trim().length<3){suggestions();return}deb=setTimeout(()=>search(v.trim()),350)};
$('clearQ').onclick=()=>{$('q').value='';$('clearQ').hidden=true;resetTarget();clearNear();if(S.mode==='place')explore();$('q').focus()};
$('searchForm').onsubmit=async e=>{e.preventDefault();clearTimeout(deb);const v=$('q').value.trim();if(!v)return;await search(v,true);if(list[0]&&!$('results').hidden)$('results').querySelector('button')?.focus()};
$('results').onclick=e=>{const b=e.target.closest('button');if(b)choose(list[b.dataset.i])};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('results').hidden){closeSearch();resetTarget()}});
document.addEventListener('pointerdown',e=>{if(!$('results').hidden&&!e.target.closest('#top')){closeSearch();resetTarget()}});
function choose(p){
  if(p.set)return openSearch(p.set);
  const t=S.target;closeSearch();resetTarget();
  if(t==='home'||t==='work'){store.set(t,{name:p.name,addr:p.addr,pt:p.pt});toast((t==='home'?'Home':'Work')+' saved');return S.mode==='route'?0:showPlace(p)}
  if(!p.me&&!['home','work','star'].includes(p.icon)){const clean={name:p.name,addr:p.addr,pt:p.pt};store.set('recent',[clean,...store.get('recent',[]).filter(r=>dist(r.pt,p.pt)>20)].slice(0,12))}
  if(S.mode==='route'){if(t==='from')S.from=p.me?null:p;else S.to=p;return getRoutes(true)}
  showPlace(p);
}

/* ---------- places ---------- */
const pin=new maplibregl.Marker({color:'#d4351c'});
function explore(){setMode('explore');S.place=null;S.routes=[];drawRoutes();pin.remove();sheet('');$('q').value='';$('clearQ').hidden=true}
function showPlace(p,fly=true){
  setMode('place');S.place=p;pin.setLngLat(p.pt).addTo(map);$('q').value=p.name;$('clearQ').hidden=false;
  const on=store.get('saved',[]).some(r=>dist(r.pt,p.pt)<15);
  sheet(`<button class="x" data-a="close" aria-label="Close">&times;</button><h1>${esc(p.name)}</h1><p>${esc([p.addr,S.me?fmtDist(dist(S.me.pt,p.pt))+' away':''].filter(Boolean).join(' · '))}</p>
  <div class="row"><button class="btn main" data-a="dir">Directions</button><button class="btn" data-a="save" aria-pressed="${on}">${on?'Saved':'Save'}</button><button class="btn" data-a="home">Set as Home</button></div>`);
  if(fly)map.flyTo({center:p.pt,zoom:Math.max(map.getZoom(),15),offset:innerWidth>=760?[150,0]:[0,-60],duration:900});
}
async function dropPin(pt){
  const p={name:'Dropped pin',addr:pt[1].toFixed(5)+', '+pt[0].toFixed(5),pt};showPlace(p,false);
  try{const d=await getJSON(`${PHOTON}/reverse?lat=${pt[1]}&lon=${pt[0]}&lang=en`),f=d.features[0];if(f&&S.place===p){const r=photonPlace(f);showPlace({name:r.name,addr:r.addr,pt},false)}}catch{}
}
map.on('contextmenu',e=>{if(S.mode!=='nav')dropPin([e.lngLat.lng,e.lngLat.lat])});
let press;map.on('touchstart',e=>{clearTimeout(press);if(e.points.length===1&&S.mode!=='nav')press=setTimeout(()=>dropPin([e.lngLat.lng,e.lngLat.lat]),600)});
for(const ev of['touchend','touchcancel','touchmove','movestart'])map.on(ev,()=>clearTimeout(press));
map.on('click',e=>{
  if(S.mode==='nav')return;
  const box=[[e.point.x-8,e.point.y-8],[e.point.x+8,e.point.y+8]];
  if(S.mode==='route'){const f=map.getLayer('wp-alt')&&map.queryRenderedFeatures(box,{layers:['wp-alt']})[0];if(f)pickRoute(f.properties.n);return}
  const f=map.queryRenderedFeatures(box).find(f=>f.sourceLayer==='poi'&&f.properties.name);
  if(f)showPlace({name:f.properties['name:en']||f.properties.name,addr:String(f.properties.subclass||f.properties.class||'').replace(/_/g,' '),pt:f.geometry.type==='Point'?f.geometry.coordinates.slice():[e.lngLat.lng,e.lngLat.lat]},false);
  else if(S.mode==='place')explore();
});
let near=[],nearSeq=0;function clearNear(){nearSeq++;near.forEach(m=>m.remove());near=[]}
$('chips').innerHTML=NEAR.map((n,i)=>`<button type="button" data-n="${i}">${n[0]}</button>`).join('');
$('chips').onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;const [label,k,v]=NEAR[b.dataset.n];clearNear();const n=nearSeq;toast('Looking for '+label.toLowerCase()+'…');
  const c=map.getCenter(),here=[c.lng,c.lat];
  try{
    const ask=r=>getJSON(OVERPASS,{method:'POST',body:new URLSearchParams({data:`[out:json][timeout:20];nwr[${k}~"^(${v})$"](around:${r},${here[1].toFixed(5)},${here[0].toFixed(5)});out center 150;`})},25000);
    let d=await ask(6000);if(!d.elements.length)d=await ask(30000);
    if(n!==nearSeq)return;
    const found=d.elements.map(x=>{const t=x.tags||{};return {name:t.name||t.brand||label,addr:[[t['addr:housenumber'],t['addr:street']].filter(Boolean).join(' '),t.opening_hours].filter(Boolean).join(' · '),pt:[x.lon??x.center.lon,x.lat??x.center.lat]}}).sort((a,b)=>dist(here,a.pt)-dist(here,b.pt)).slice(0,30);
    if(!found.length)return toast('None found within about 20 miles of here.');
    $('toast').hidden=true;
    near=found.map(p=>{const el=document.createElement('button');el.className='poi';el.setAttribute('aria-label',p.name);el.onclick=ev=>{ev.stopPropagation();showPlace(p,false)};return new maplibregl.Marker({element:el}).setLngLat(p.pt).addTo(map)});
    const bd=new maplibregl.LngLatBounds(here,here);found.slice(0,8).forEach(p=>bd.extend(p.pt));map.fitBounds(bd,{padding:pad(),maxZoom:15});
  }catch{if(n===nearSeq)toast('Nearby search is busy. Try again in a moment.')}
};

/* ---------- routes ---------- */
const TYPES={1:'go',2:'go',3:'go',4:'end',5:'end',6:'end',7:'go',8:'go',9:'slight',10:'turn',11:'sharp',12:'u',13:'u-',14:'sharp-',15:'turn-',16:'slight-',17:'go',18:'slight',19:'slight-',20:'slight',21:'slight-',22:'go',23:'slight',24:'slight-',25:'go',26:'round',27:'round',37:'slight',38:'slight-'};
const TURN={go:'<path d="M12 21V4M6 10l6-6 6 6"/>',slight:'<path d="M9 21v-8l7-8M9.500 4.500H17V12"/>',turn:'<path d="M7 21v-9a2 2 0 0 1 2-2h10M14 5l5 5-5 5"/>',sharp:'<path d="M7 21V5l10 10M17 8v7h-7"/>',u:'<path d="M7 21V9a5 5 0 0 1 10 0v8M13 13.500l4 4 4-4"/>',round:'<circle cx="12" cy="11" r="4.500"/><path d="M12 21v-5.500M15.500 8l4.500-4.500M15.500 3.500H20V8"/>',end:'<path d="M6 21V4h12l-3 4 3 4H6"/>'};
const turnSvg=t=>{const l=t.endsWith('-');return `<svg viewBox="0 0 24 24" aria-hidden="true"${l?' style="transform:scaleX(-1)"':''}>${TURN[l?t.slice(0,-1):t]||TURN.go}</svg>`};
function finish(r){r.cum=cumulate(r.coords);r.len=r.cum.at(-1);let t=r.time;for(const s of r.steps){s.at=r.cum[Math.min(s.i,r.cum.length-1)];s.left=t;t-=s.time}
  const by={};r.steps.forEach(s=>{if(s.street)by[s.street]=(by[s.street]||0)+s.dist});r.via=Object.entries(by).sort((a,b)=>b[1]-a[1])[0]?.[0]||'';return r}
async function viaValhalla(a,b,hdg){
  const o={use_highways:S.avoid.hwy?0:.5,use_tolls:S.avoid.toll?0:.5};
  const from={lon:a[0],lat:a[1]};if(hdg!=null){from.heading=Math.round(hdg);from.heading_tolerance=60}
  const q={locations:[from,{lon:b[0],lat:b[1]}],costing:S.travel,alternates:hdg!=null?0:2,units:'miles',language:'en-US'};if(S.travel==='auto')q.costing_options={auto:o};
  const d=await getJSON(VALHALLA+'?json='+encodeURIComponent(JSON.stringify(q)),{},15000);
  return [d.trip,...(d.alternates||[]).map(x=>x.trip)].map(t=>{const L=t.legs[0];return finish({coords:decode6(L.shape),time:t.summary.time,steps:L.maneuvers.map(m=>({i:m.begin_shape_index,type:TYPES[m.type]||'go',text:m.instruction,say:m.verbal_pre_transition_instruction||m.instruction,alert:m.verbal_transition_alert_instruction||m.instruction,street:m.street_names?.[0]||'',dist:m.length*1609.344,time:m.time}))})});
}
async function viaOSRM(a,b){
  const d=await getJSON(`${OSRM}${a};${b}?overview=false&steps=true&geometries=geojson&alternatives=true`,{},15000);if(d.code!=='Ok')throw Error(d.code);
  return d.routes.map(r=>{const coords=[],steps=r.legs[0].steps.map(s=>{
    const i=Math.max(0,coords.length-1),m=s.maneuver,g=s.geometry.coordinates;coords.push(...(coords.length?g.slice(1):g));
    const mod=m.modifier||'',left=mod.includes('left')?'-':'',rd=s.name||s.ref||'',on=rd?' onto '+rd:'';
    const type=m.type==='arrive'?'end':/round|rotary/.test(m.type)?'round':mod==='uturn'?'u-':mod.includes('slight')||/ramp|fork|merge/.test(m.type)?'slight'+left:mod.includes('sharp')?'sharp'+left:/left|right/.test(mod)?'turn'+left:'go';
    const side=mod.includes('left')?'left':'right';
    const text=m.type==='arrive'?'You have arrived':m.type==='depart'?'Start'+(rd?' on '+rd:''):type==='round'?`At the roundabout, take exit ${m.exit||1}${on}`:mod==='uturn'?'Make a U-turn'+on:/ramp/.test(m.type)?`Take the ramp on the ${side}${on}`:m.type==='fork'?`Keep ${side}${on}`:m.type==='merge'?'Merge'+on:type==='go'?'Continue'+on:`${mod.includes('slight')?'Bear':'Turn'} ${mod.replace('slight ','')}${on}`;
    return {i,type,text,say:text,alert:text,street:rd,dist:s.distance,time:s.duration}});
    return finish({coords,time:r.duration,steps})});
}
async function fetchRoutes(a,b,hdg){try{return await viaValhalla(a,b,hdg)}catch(e){if(S.travel!=='auto'||S.avoid.hwy||S.avoid.toll)throw e;return viaOSRM(a,b)}}
let rseq=0;
async function getRoutes(fresh){
  const n=++rseq;setMode('route');const a=S.from?.pt||S.me?.pt;if(fresh){S.routes=[];S.sel=0;drawRoutes()}
  pin.setLngLat(S.to.pt).addTo(map);
  if(!a){startWatch();wantLoc=true;routeSheet('Waiting for your location. You can also tap From and type a start.');return}
  S.loading=true;routeSheet('Finding routes…');let err='';
  try{const r=await fetchRoutes(a,S.to.pt);if(n!==rseq)return;S.routes=r;S.sel=0}
  catch(e){if(n!==rseq)return;S.routes=[];err=/HTTP 400/.test(e.message)?'No route found between those places for this way of travelling.':'The route service isn’t answering. Try again in a moment.'}
  S.loading=false;routeSheet(err);drawRoutes();fit();
}
function fit(){const r=S.routes[S.sel];if(!r)return;const b=new maplibregl.LngLatBounds();S.routes.forEach(x=>x.coords.forEach(c=>b.extend(c)));map.fitBounds(b,{padding:pad(),bearing:0,pitch:0,duration:800})}
function pickRoute(i){S.sel=+i;routeSheet('');drawRoutes()}
function drawRoutes(){map.getSource('route')?.setData({type:'FeatureCollection',features:S.routes.map((r,n)=>({type:'Feature',properties:{n,on:n===S.sel},geometry:{type:'LineString',coordinates:r.coords}}))})}
function routeSheet(msg){
  const r=S.routes[S.sel],T=[['auto','Drive'],['bicycle','Bike'],['pedestrian','Walk']];
  sheet(`<button class="x" data-a="back" aria-label="Close directions">&times;</button>
  <div class="ends"><button data-a="from"><small>From</small><b>${esc(S.from?.name||'My location')}</b></button><button data-a="to"><small>To</small><b>${esc(S.to.name)}</b></button></div>
  <div class="modes">${T.map(([k,l])=>`<button data-t="${k}" aria-pressed="${S.travel===k}">${l}</button>`).join('')}</div>
  ${S.travel==='auto'?`<div class="opts"><label><input type="checkbox" data-v="hwy"${S.avoid.hwy?' checked':''}>Avoid highways</label><label><input type="checkbox" data-v="toll"${S.avoid.toll?' checked':''}>Avoid tolls</label></div>`:''}
  ${msg?`<p role="status">${esc(msg)}</p>`:''}
  ${r?`<div class="alts">${S.routes.map((x,i)=>`<button data-r="${i}" aria-pressed="${i===S.sel}"><b>${fmtTime(x.time)}</b><small>${fmtDist(x.len)}${x.via?' via '+esc(x.via):''}</small></button>`).join('')}</div>
  <div class="row"><button class="btn main" data-a="go">Start</button><button class="btn" data-a="sim">Preview drive</button></div>
  <ol id="steps">${r.steps.map(s=>`<li>${turnSvg(s.type)}<span>${esc(s.text)}${s.dist>5?`<small>${fmtDist(s.dist)}</small>`:''}</span></li>`).join('')}</ol>`:''}`);
}
$('sheet').onchange=e=>{const k=e.target.dataset.v;if(k){S.avoid[k]=e.target.checked;store.set('avoid',S.avoid);getRoutes(true)}};
$('sheet').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.t){S.travel=d.t;return getRoutes(true)}
  if(d.r)return pickRoute(d.r);
  const p=S.place;
  ({close:explore,back(){rseq++;S.loading=false;S.routes=[];drawRoutes();const t=S.to;S.from=null;showPlace(t)},from:()=>openSearch('from'),to:()=>openSearch('dest'),
    dir(){S.to=p;S.from=null;clearNear();getRoutes(true)},
    save(){const s=store.get('saved',[]),i=s.findIndex(r=>dist(r.pt,p.pt)<15);if(i>=0)s.splice(i,1);else s.unshift({name:p.name,addr:p.addr,pt:p.pt});store.set('saved',s);showPlace(p,false)},
    home(){store.set('home',{name:p.name,addr:p.addr,pt:p.pt});toast('Home saved')},
    go:()=>startNav(false),sim:()=>startNav(true),end:endNav,done:endNav})[d.a]?.();
};

/* ---------- navigation ---------- */
function speak(t){if(!S.voice||!self.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';speechSynthesis.speak(u)}
let lock=null;async function wake(){try{lock=await navigator.wakeLock?.request('screen')}catch{}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.nav)wake()});
function startNav(sim){
  const r=S.routes[S.sel];if(!r)return;
  if(!sim&&S.from&&(!S.me||dist(S.me.pt,S.from.pt)>300))return toast('This route starts somewhere else. Set From to My location to navigate, or use Preview drive.');
  if(!sim&&!S.me)return toast('Waiting for your location.');
  S.nav={r,sim,i:0,said:{},off:0,step:1};S.follow=true;S.routes=[r];S.sel=0;drawRoutes();setMode('nav');$('sign').hidden=false;$('voiceBtn').setAttribute('aria-pressed',S.voice);
  meEl.className='me dir';meMk.setLngLat(r.coords[0]).addTo(map);if(!sim){startWatch();wake()}
  speak(r.steps[0].say);
  if(sim){let at=0,prev=performance.now();const len=r.len,v=Math.min(300,Math.max(15,len/90));S.nav.timer=setInterval(()=>{const n=performance.now();at=Math.min(len,at+v*(n-prev)/1000);prev=n;const p=along(r,at);onFix({pt:p.pt,acc:5,spd:r.len/r.time,hdg:p.brg},true)},250);onFix({pt:r.coords[0],acc:5,spd:0,hdg:null},true)}
  else navFix(S.me);
}
function navFix(f){
  const N=S.nav,r=N.r;if(N.done)return;
  const s=snap(r,f.pt,N.i),lim=Math.max(45,Math.min(100,f.acc*1.5));
  if(s.off>lim){
    meMk.setLngLat(f.pt);N.brg=f.hdg??N.brg;N.pt=f.pt;navCam();
    if(f.acc<100&&++N.off>=3&&!N.busy&&Date.now()-(N.tried||0)>8000)reroute(f);
    return;
  }
  N.off=0;N.i=s.i;N.brg=s.brg;N.pt=s.pt;meMk.setLngLat(s.pt);
  let k=r.steps.findIndex((x,i)=>i>0&&x.at>s.at+4);if(k<0)k=r.steps.length-1;
  const st=r.steps[k],cur=r.steps[k-1]||st,d=Math.max(0,st.at-s.at),span=st.at-cur.at||1;
  const left=(st.left||0)+(cur.time||0)*Math.min(1,d/span),end=r.len-s.at;
  if(end<25){N.done=true;clearInterval(N.timer);$('sign').hidden=true;speak('You have arrived.');sheet(`<h1>You have arrived</h1><p>${esc(S.to.name)}</p><button class="btn main" data-a="done">Done</button>`);return}
  $('signIcon').innerHTML=turnSvg(st.type);$('signDist').textContent=fmtDist(d);$('signText').textContent=st.text;
  const nx=r.steps[k+1],th=nx&&nx.at-st.at<250;$('signThen').hidden=!th;if(th)$('signThen').innerHTML='Then '+turnSvg(nx.type);
  // Speak once early and once at the turn, timed by speed.
  const now=Math.max(35,f.spd*7),early=S.travel==='auto'?Math.max(400,f.spd*35):120;
  if(d<=now){if(N.said[k]!==2){N.said[k]=2;speak(st.say)}}
  else if(d<=early&&!N.said[k]){N.said[k]=1;if(d>now*1.6)speak('In '+sayDist(d)+', '+st.alert)}
  if(!$('eta')){sheet(`<div class="navbar"><div class="speed"><span id="spd"></span><small>mph</small></div><div><strong id="eta"></strong><small id="rem"></small></div><button class="btn end" data-a="end">End</button></div>`)}
  $('spd').textContent=Math.round(f.spd*2.23694);$('eta').textContent=clock(left);$('rem').textContent=fmtTime(left)+' · '+fmtDist(end)+(N.sim?' · preview':'');
  navCam();
}
function navCam(){const N=S.nav;if(!N?.pt)return;meMk.setRotation(N.brg||0);if(!S.follow)return;
  const h=map.getContainer().clientHeight,w=innerWidth>=760;
  map.easeTo({center:N.pt,bearing:N.brg||0,pitch:55,zoom:S.travel==='auto'?16.3:17.5,offset:[w?190:0,h*.18],duration:N.sim?260:900,easing:t=>t,essential:true})}
for(const ev of['dragstart','wheel','pitchstart','zoomstart'])map.on(ev,e=>{if(S.nav&&(e.originalEvent))S.follow=false});
async function reroute(f){
  const N=S.nav;N.busy=true;N.tried=Date.now();$('signDist').textContent='Rerouting';$('signText').textContent='Finding a new way';$('signThen').hidden=true;
  try{let r;try{r=(await fetchRoutes(f.pt,S.to.pt,f.hdg))[0]}catch(e){if(f.hdg==null)throw e;r=(await fetchRoutes(f.pt,S.to.pt))[0]}
    if(S.nav!==N)return;Object.assign(N,{r,i:0,said:{},off:0});S.routes=[r];drawRoutes();speak('Rerouting. '+r.steps[0].say);
    if(S.me)navFix(S.me)}
  catch{if(S.nav===N){$('signDist').textContent='Off route';$('signText').textContent='No connection for a new route. Still trying.'}}
  finally{N.busy=false}
}
function endNav(){
  const N=S.nav;clearInterval(N?.timer);S.nav=null;self.speechSynthesis?.cancel();lock?.release?.();lock=null;$('sign').hidden=true;meEl.className='me';meMk.setRotation(0);
  if(N?.sim){S.me=null;meMk.remove();if(watch!=null){navigator.geolocation.clearWatch(watch);watch=null}centred=true;startWatch()}
  const to=S.to;explore();if(N&&!N.done){S.to=to;showPlace(to,false)}
  map.easeTo({pitch:0,bearing:0,offset:[0,0]});
}

applyNight();startWatch();
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
