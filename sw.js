/* Udon Native PWA shell. Only first-party static files are cached.
   Live database requests and OpenStreetMap tiles are always network requests. */
const VERSION='udon-native-shell-merchant-publish-v12';
const BASE=self.registration.scope;
const shell=new URL('index.html',BASE).href;
const staticFiles=['manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png'].map(x=>new URL(x,BASE).href);
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{const cache=await caches.open(VERSION);await cache.addAll([shell,...staticFiles]);await self.skipWaiting()})());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('udon-native-shell-')&&key!==VERSION)await caches.delete(key);await self.clients.claim()})());
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(BASE))return;
  if(req.mode==='navigate'){
    const url=new URL(req.url);
    if(![new URL(BASE).pathname,new URL('index.html',BASE).pathname].includes(url.pathname))return;
    event.respondWith((async()=>{const cache=await caches.open(VERSION);try{const res=await fetch(req,{cache:'no-cache'});if(res.ok&&res.type==='basic')await cache.put(shell,res.clone());return res}catch(e){return (await cache.match(shell))||Response.error()}})());
  }else if(staticFiles.includes(req.url)){
    event.respondWith((async()=>{const cache=await caches.open(VERSION);const saved=await cache.match(req);if(saved)return saved;const res=await fetch(req);if(res.ok)await cache.put(req,res.clone());return res})());
  }
});
