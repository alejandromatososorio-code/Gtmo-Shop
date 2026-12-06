const V="gs-v4",SHELL=["./","index.html","css/styles.css","js/config.js","js/util.js","js/cuenta.js","js/auth.js","js/pedido.js","js/shell.js","js/app.js","manifest.webmanifest","img/icon.svg"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==location.origin||u.pathname.startsWith("/admin")||(u.pathname.startsWith("/api/")&&!/catalogo$/.test(u.pathname)))return;
const net=()=>fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(V).then(h=>h.put(r,c))}return x});
if(/catalogo(\.json)?$/.test(u.pathname))e.respondWith(net().catch(()=>caches.match(r)));
else e.respondWith(caches.match(r).then(m=>m||net().catch(()=>caches.match("index.html"))))});
