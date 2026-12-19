const cacheKey='tokyo-v2-20261219-a';
const files=['./','./index.html','./style.css','./itinerary.js','./state.js','./ui.js','./app.js','./maps.js','./extras.js','./sync.js','./tokyo-cover.jpg','./manifest.webmanifest','./icon.png','./small.png'];
self.addEventListener('install',ev=>ev.waitUntil((async()=>{
 const cache=await caches.open(cacheKey);
 await Promise.all(files.map(async path=>{
 const r=await fetch(path,{cache:'reload'});
 if(!r.ok||r.redirected||(path==='./'&&!(await r.clone().text()).includes('id="dayTabs"')))throw Error('offline');
 await cache.put(path,r);
 }));await self.skipWaiting();
})()));
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('tokyo-v2-')&&k!==cacheKey)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',ev=>{
 const u=new URL(ev.request.url);
 if(u.origin!==location.origin||ev.request.method!=='GET'||!files.includes('.'+u.pathname))return;
 ev.respondWith((async()=>{
 const cache=await caches.open(cacheKey);
 if(ev.request.mode==='navigate'){
 try{const res=await fetch(ev.request);if(res.ok)return res}catch{}
 }
 return (await cache.match(u.pathname))||fetch(ev.request);
 })());
});
