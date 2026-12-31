/* Permite usar la app sin conexión. Con internet siempre busca la versión nueva */
const CACHE='escape-rooms-4';
const BASE=['./','index.html','estilos.css','faro.js','aventuras.js','aventuras-b.js','aventuras-2.js','misiones.js','retos.js','motor.js','manifest.webmanifest','app/icono-192.png'];
const LETRAS='https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,700;1,700&family=Lexend:wght@400;500;600;700&display=swap';
const esLetra=u=>/fonts\.(googleapis|gstatic)\.com$/.test(new URL(u).hostname);
const guarda=async(q,r)=>{if(r.ok){const c=await caches.open(CACHE);await c.put(q,r.clone())}return r};

self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(BASE.map(u=>new Request(u,{cache:'reload'})));
  try{const r=await fetch(LETRAS),t=await r.clone().text();await c.put(LETRAS,r);await c.addAll([...t.matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1]))}catch(_){}
  self.skipWaiting();
})()));
/* Solo borra cachés antiguas de esta app: otras webs pueden compartir dominio */
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('escape-rooms-')&&k!==CACHE)await caches.delete(k);await clients.claim()})()));

self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET')return;
  const suya=new URL(q.url).origin===location.origin;if(!suya&&!esLetra(q.url))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),ya=await c.match(q,{ignoreSearch:suya});
    if(!suya&&ya)return ya;
    const red=fetch(q).then(r=>guarda(q,r));
    if(!ya)return red;
    /* Si la red falla o tarda más de 3 segundos, se usa lo guardado */
    return Promise.race([red.catch(()=>ya),new Promise(s=>setTimeout(s,3000,ya))]);
  })());
});
