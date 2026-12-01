// Signing Day service worker: network-first for the game page (always get updates), cache fallback for offline play
const CACHE="signing-day-v22";
const ASSETS=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const url=new URL(e.request.url);
  const isPage=e.request.mode==="navigate"||url.pathname.endsWith("/")||url.pathname.endsWith(".html");
  e.respondWith(caches.open(CACHE).then(async c=>{
    if(isPage){
      try{const r=await Promise.race([fetch(e.request,{cache:"no-store"}),new Promise((_,rej)=>setTimeout(()=>rej("timeout"),5000))]);
        if(r&&r.ok){c.put(e.request,r.clone());return r;}}catch(err){}
      return (await c.match(e.request,{ignoreSearch:true}))||(await c.match("index.html"))||fetch(e.request);}
    const hit=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r;}).catch(()=>hit);
    return hit||net;
  }));
});
