/* Glow Studio: keeps the recognition models and backgrounds on the phone after the first download.
   Models and backgrounds: from the phone first (they only change with a new cache name).
   The page itself: from the internet first, so improvements arrive at once; from the phone when offline. */
const MODELS='gs-mp-2',PAGES='gs-page-1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==MODELS&&k!==PAGES)await caches.delete(k);
  await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(/\/(mp|bg)\//.test(u.pathname)){
    e.respondWith((async()=>{const c=await caches.open(MODELS),hit=await c.match(r,{ignoreSearch:true});if(hit)return hit;
      const res=await fetch(r);if(res.ok&&res.status===200&&/\/bg\//.test(u.pathname))c.put(r,res.clone()).catch(()=>{});return res})());return}
  e.respondWith((async()=>{try{const res=await fetch(r);if(res.ok){const c=await caches.open(PAGES);c.put(r,res.clone()).catch(()=>{})}return res}
    catch(err){const hit=await caches.match(r,{ignoreSearch:true});if(hit)return hit;throw err}})())});
