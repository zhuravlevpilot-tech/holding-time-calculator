const prefix='aviation-analytics-cl850-pilot-v1:'+self.registration.scope+':';
const cache=prefix+'115407466-cl850-pilot1';
const assets=['./','./index.html','./aviation-analytics.js','./pilot-ui.js','./manifest.webmanifest','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png','./offline-calculator.html'];
const urls=new Set(assets.map(a=>new URL(a,self.registration.scope).href));
const path=new URL(self.registration.scope).pathname;
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(prefix)&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 // The probe must ALWAYS reach the actual network, never the SW cache or navigation fallback.
 if(u.pathname===path+'network-check.txt')return;
 const home=e.request.mode==='navigate'&&(u.pathname===path||u.pathname===path+'index.html');
 if(!home&&!urls.has(u.href))return;
 e.respondWith(caches.open(cache).then(async c=>{const r=await c.match(e.request);if(r)return r;if(home){const fallback=await c.match('./index.html');if(fallback)return fallback;}return fetch(e.request);}));
});
