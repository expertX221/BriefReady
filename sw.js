const cache="briefready-v4-01";
self.addEventListener("install",e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(["/","/assets/app.js","/icon.svg","/manifest.webmanifest"]))));
self.addEventListener("activate",e=>e.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(names=>Promise.all(names.filter(k=>k.startsWith("briefready-v4-")&&k!==cache).map(k=>caches.delete(k))))])));
self.addEventListener("fetch",e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=="GET"||u.origin!==location.origin||u.search||!(u.pathname==="/"||u.pathname.startsWith("/assets/")||u.pathname==="/manifest.webmanifest"||u.pathname==="/icon.svg"))return;
 e.respondWith((async()=>{
 const c=await caches.open(cache);
 try{const r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone()).catch(()=>{});return r}
 catch{return await c.match(e.request)||Response.error()}
 })())
});
