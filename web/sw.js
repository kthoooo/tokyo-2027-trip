const cacheKey='tokyo-v5-0-20261224';
const mediaCacheKey='tokyo-media-v1';
const maxMediaEntries=160;
const disneyImgs=['frozen-v47','soaring-v47','tower-v47','indiana-v47','center-v47','gondola-v47','toystory-v47','electricrailway','raging-v47','leagues','searider-v47','peterpan','tinkerbell','steamer','jasmine','mermaidtheater','flounder','scuttle-v47','fortress','bigcity','sindbad-v49','rapunzel','caravan','turtletalk','jellyfish','blowfish','whirlpool'].map(x=>'./disney/'+x+'.webp');
const v49Media=['shop-01-v49','shop-02-v49','shop-03-v49','shop-04-v49','shop-07-v49','shop-08-v49','shop-09-v49','shop-11-v49','shop-14-v49','shop-17-v49','shop-18-v49','shop-21-v49','shop-22-v49','tori-momo-v49','tori-pot-v49','tsukiji-kanno-don-v49','tsukiji-kanno-front-v49','tsukiji-kanno-counter-v49','maccha-parfait-v49','eggbaby-pudding-v49'].map(x=>'./media/'+x+'.webp');
const files=['./','./index.html','./style.css','./v3.css','./v4.css','./v42.css','./v43.css','./v44.css','./v45.css','./v46.css','./v47.css','./v48-mobile.css','./v49.css','./v5.css','./itinerary.js','./details-data.js','./disney-data.js','./joypolis-data.js','./shopping-data.js','./shopping.js','./state.js','./v2.js','./v3.js','./v5.js','./push-ui.js','./ui.js','./gallery.js','./phrases.js','./vault.js','./features.js','./detail.js','./app.js','./maps.js','./extras.js','./sync.js','./tokyo-cover.jpg','./media/hero-day-v46-1920.webp','./media/hero-night-v46-1920.webp','./media/hero-day-v46-mob-1080.webp','./media/hero-night-v46-mob-1080.webp','./media/ch-day1-v47-1080.webp','./media/ch-day2-v47-1080.webp','./media/ch-day3-v47-1080.webp','./media/ch-day4-v47-1080.webp','./media/hotel-randor-w10.webp','./manifest.webmanifest','./icon.png','./small.png',...disneyImgs,...v49Media];
const externalImageHosts=new Set(['thumb.wikimedia.org','upload.wikimedia.org']);

async function trimCache(name,limit){
 const cache=await caches.open(name);
 const keys=await cache.keys();
 while(keys.length>limit){await cache.delete(keys.shift())}
}

self.addEventListener('install',ev=>ev.waitUntil((async()=>{
 const cache=await caches.open(cacheKey);
 await Promise.all(files.map(async path=>{
  const r=await fetch(path,{cache:'reload'});
  if(!r.ok||r.redirected||(path==='./'&&!(await r.clone().text()).includes('id="dayTabs"')))throw Error('offline');
  await cache.put(path,r);
 }));await self.skipWaiting();
})()));
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{
 for(const k of await caches.keys())if((k.startsWith('tokyo-v2-')||k.startsWith('tokyo-v3-')||k.startsWith('tokyo-v4-')||k.startsWith('tokyo-v5-'))&&k!==cacheKey)await caches.delete(k);
 try{
  const mc=await caches.open(mediaCacheKey);
  const oldHero=/\/media\/hero-(day|night)(?:-(?:qhd|4k))?\.webp$/i;
  for(const req of await mc.keys()){
   const u=new URL(req.url);
   if(u.origin===location.origin&&oldHero.test(u.pathname))await mc.delete(req);
  }
 }catch{}
 await self.clients.claim();
})()));
self.addEventListener('fetch',ev=>{
 const req=ev.request;
 if(req.method!=='GET')return;
 const u=new URL(req.url);
 if(u.pathname.startsWith('/api/push/')||u.pathname==='/api/shopping-checks')return;
 const isOwnMedia=u.origin===location.origin&&(/^\/api\/media\/[a-f0-9-]{36}$/.test(u.pathname)||/^\/(media|disney)\/[\w-]+\.webp$/.test(u.pathname));
 const isExtImg=externalImageHosts.has(u.hostname)&&(req.destination==='image'||/\.(jpe?g|png|webp)$/i.test(u.pathname));
 if(isOwnMedia||isExtImg){
  ev.respondWith((async()=>{
   const cache=await caches.open(mediaCacheKey);
   const cached=await cache.match(req);
   if(cached)return cached;
   try{
    const res=await fetch(req);
    if(res&&(res.ok||res.type==='opaque')){
     await cache.put(req,res.clone());
     trimCache(mediaCacheKey,maxMediaEntries).catch(()=>{});
    }
    return res;
   }catch{
    return cached||new Response('',{status:504});
   }
  })());
  return;
 }
 if(u.origin!==location.origin||!files.includes('.'+u.pathname))return;
 ev.respondWith((async()=>{
  const cache=await caches.open(cacheKey);
  if(req.mode==='navigate'){
   try{const res=await fetch(req);if(res.ok)return res}catch{}
  }
  return (await cache.match(u.pathname))||fetch(req);
 })());
});

// V5.0 Web Push: real background departure alerts & deep-link notification click
self.addEventListener('push',ev=>{
 let data={title:'도쿄 2027 · 중요 이동 알림',body:'예정된 이동 출발 15분 전입니다.',url:'./#plan',tag:'tokyo-dep'};
 if(ev.data){
  try{data={...data,...ev.data.json()}}catch{try{data.body=ev.data.text()}catch{}}
 }
 ev.waitUntil(self.registration.showNotification(data.title,{
  body:data.body,
  icon:'./small.png',
  badge:'./small.png',
  tag:data.tag||'tokyo-dep',
  renotify:false,
  data:{url:data.url||'./#plan',itemId:data.itemId||'',day:data.day||null}
 }));
});

self.addEventListener('notificationclick',ev=>{
 ev.notification.close();
 const targetUrl=new URL(ev.notification.data?.url||'./#plan',self.location.origin).href;
 ev.waitUntil((async()=>{
  const all=await clients.matchAll({type:'window',includeUncontrolled:true});
  for(const c of all){
   if(c.url.startsWith(self.location.origin)&&'focus' in c){
    await c.focus();
    if('navigate' in c)try{await c.navigate(targetUrl)}catch{}
    return;
   }
  }
  if(clients.openWindow)await clients.openWindow(targetUrl);
 })());
});
