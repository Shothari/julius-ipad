const C="julius-ipad-8";
const FILES=["./","index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png",
"https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.4/FileSaver.min.js",
"https://cdnjs.cloudflare.com/ajax/libs/jszip/3.5.0/jszip.min.js"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("julius-ipad-")&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
const cached=()=>caches.match(e.request,{ignoreSearch:true});
e.respondWith(e.request.mode==="navigate"?fetch(e.request,{cache:"no-cache"}).then(r=>r.ok?r:cached().then(c=>c||r)).catch(cached):cached().then(r=>r||fetch(e.request)))});
