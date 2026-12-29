const V='hk4';
const SHELL=['./','index.html','data.js','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.pathname.indexOf('/story/')>=0){
    // audio chunks: cache first, they only change when the file name changes
    e.respondWith(caches.open(V).then(async c=>{
      const hit=await c.match(req);
      if(hit)return hit;
      try{
        const r=await fetch(req);
        if(r&&r.ok)c.put(req,r.clone());
        return r;
      }catch(err){
        return hit||Response.error();
      }
    }));
    return;
  }
  // pages and shell: network first, cache only when offline
  e.respondWith(fetch(req).then(r=>{
    if(r&&r.ok){const cp=r.clone();caches.open(V).then(c=>c.put(req,cp))}
    return r;
  }).catch(()=>caches.match(req).then(hit=>hit||caches.match('index.html'))));
});
