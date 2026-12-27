const PREFIX = 'g450-holding-' + self.registration.scope + '-';
const CACHE = PREFIX + 'v4.0-icons-2-ui-1'+'-analytics-v1';
const scope = new URL(self.registration.scope);
const canonical = new URL('index.html', scope).href;
const pages = new Set([scope.pathname, new URL('index.html',scope).pathname, new URL('G450_Holding_Time_Calculator_v3_8_TEST.html',scope).pathname]);
const ASSETS = ['./','./index.html','./manifest.webmanifest','./aviation-analytics.js','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install', event => {event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(path => new Request(new URL(path,scope),{cache:'reload'})))).then(() => self.skipWaiting()));});
self.addEventListener('activate', event => {event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));});
self.addEventListener('fetch', event => {
  if(event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if(url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  if(url.pathname.endsWith('/network-check.txt')||url.pathname.endsWith('/analytics-frame.html')) return;
  if(pages.has(url.pathname)){
    event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(event.request,{cache:'reload'});if(response.ok){try{await cache.put(canonical,response.clone());}catch(_){}}return response;}catch(error){const saved=await cache.match(canonical);if(saved)return saved;throw error;}})());return;
  }
  event.respondWith((async()=>{const cache=await caches.open(CACHE);const saved=await cache.match(event.request);if(saved)return saved;const response=await fetch(event.request);if(response.ok){try{await cache.put(event.request,response.clone());}catch(_){}}return response;})());
});
