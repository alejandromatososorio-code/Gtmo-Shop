const V="gs-v7",SHELL=["./","index.html","css/styles.css","js/config.js","js/tema.js","js/util.js","js/iconos.js","js/cuenta.js","js/auth.js","js/pedido.js","js/shell.js","js/app.js","manifest.webmanifest","img/icon.svg"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
/* Red primero: siempre se descarga la versión nueva; la copia guardada solo sirve si no hay internet.
   Así los cambios (p. ej. js/config.js con Supabase) llegan a todos sin tener que subir de versión a mano. */
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);
if(r.method!=="GET"||u.origin!==location.origin||u.pathname.startsWith("/admin")||(u.pathname.startsWith("/api/")&&!/(catalogo|img\/[\w-]+)$/.test(u.pathname)))return;
e.respondWith(fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(V).then(h=>h.put(r,c))}return x}).catch(()=>caches.match(r).then(m=>m||caches.match("index.html"))))});
