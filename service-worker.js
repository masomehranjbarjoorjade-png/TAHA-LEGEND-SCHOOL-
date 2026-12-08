const CACHE_NAME="taha-legend-school2-pwa-v6";
const ROOT=new URL("./",self.registration.scope);
const HOME=new URL("./index.html",self.registration.scope).href;
const ASSETS=["./","./index.html","./manifest.webmanifest","./icon.svg","./icon-192.svg","./icon-512.svg","./stage.html","./curriculum.html","./hamyar-bank.js"].map(p=>new URL(p,self.registration.scope).href);

self.addEventListener("install",event=>{
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache=>cache.addAll(ASSETS))
      .then(()=>self.skipWaiting())
  );
});

self.addEventListener("activate",event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(
        keys.filter(key=>key.startsWith("taha-")&&key!==CACHE_NAME)
          .map(key=>caches.delete(key))
      ))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin||!url.pathname.startsWith(ROOT.pathname))return;

  if(request.mode==="navigate"){
    event.respondWith(
      fetch(request)
        .then(response=>{
          if(response&&response.ok)caches.open(CACHE_NAME).then(cache=>cache.put(request,response.clone()));
          return response;
        })
        .catch(()=>caches.match(request).then(cached=>cached||caches.match(HOME)))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached=>cached||fetch(request).then(response=>{
      if(response&&response.ok)caches.open(CACHE_NAME).then(cache=>cache.put(request,response.clone()));
      return response;
    }))
  );
});
