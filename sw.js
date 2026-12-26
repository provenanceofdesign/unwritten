// Offline cache: app shell first, fonts as they load. Bump V to ship an update.
const V='unwritten-v155',SHELL=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&/^unwritten-/.test(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Network first. Only a good answer is kept: a "not found" or server error page never replaces the stored app, and opening Un³ then uses the stored one.
const kept=q=>caches.match(q,{ignoreSearch:true}).then(h=>h||(q.mode==='navigate'?caches.match('./index.html'):undefined));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 if(u.origin===location.origin){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put(e.request,c)).catch(()=>{}));return r}return kept(e.request).then(h=>h||r)}).catch(()=>kept(e.request).then(h=>h||Response.error())));return}
 if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r})))});
