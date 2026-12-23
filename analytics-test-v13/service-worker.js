const prefix='aviation-analytics-test-v13:'+self.registration.scope+':';
const cache=prefix+'115407466';
const assets=['./','./index.html','./aviation-analytics.js','./test-ui.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./sample.txt'];
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(prefix)&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;e.respondWith(caches.open(cache).then(async c=>{const r=await c.match(e.request);if(r)return r;if(e.request.mode==='navigate'){const p=new URL(self.registration.scope).pathname;if(u.pathname===p||u.pathname===p+'index.html'){const home=await c.match('./index.html');if(home)return home;}}return fetch(e.request)}))});
