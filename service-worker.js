// IUEA Connect service worker: offline pages + push notifications.
// When you publish a big update and want everyone to refresh their saved copy, change the number below (v3 -> v4).
const CACHE="iuea-connect-v3";
const PRECACHE=["./","index.html","about.html","community.html","members.html","discover.html","resources.html","apply.html","contact.html","documentary.html","install.html","privacy.html","offline.html","style.css","extra.css","more.css","home.css","documentary.css","discover.css","ui.css","chat.css","app.js","firebase.js","discover.js","manifest.json","images/iuea-logo.png","icons/icon-192.png","icons/icon-512.png"];

self.addEventListener("install",e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    await Promise.allSettled(PRECACHE.map(u=>c.add(u)));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate",e=>{
  e.waitUntil((async()=>{
    for(const k of await caches.keys())if(k!==CACHE&&k.startsWith("iuea-connect-"))await caches.delete(k);
    await self.clients.claim();
  })());
});

const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error("slow")),ms))]);
async function networkFirst(req,ms){
  const cache=await caches.open(CACHE);
  try{const res=await withTimeout(fetch(req),ms);if(res&&res.ok)cache.put(req,res.clone());return res}
  catch{
    const hit=await cache.match(req);if(hit)return hit;
    if(req.mode==="navigate"){const off=await cache.match("offline.html");if(off)return off}
    return fetch(req);
  }
}
async function staleWhileRevalidate(req){
  const cache=await caches.open(CACHE);
  const hit=await cache.match(req);
  const net=fetch(req).then(res=>{if(res&&res.ok)cache.put(req,res.clone());return res}).catch(()=>null);
  return hit||(await net)||Response.error();
}
self.addEventListener("fetch",e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=="GET"||url.origin!==self.location.origin)return;
  if(req.headers.has("range")||url.pathname.includes("/videos/"))return;
  const isImg=/\.(png|jpe?g|webp|gif|svg|ico)$/i.test(url.pathname);
  e.respondWith(isImg?staleWhileRevalidate(req):networkFirst(req,req.mode==="navigate"?5000:3000));
});

// ----- Push notifications -----
self.addEventListener("push",e=>{
  let p={};try{p=e.data?e.data.json():{}}catch{p={}}
  const n=p.notification||{},d=p.data||{};
  const title=d.title||n.title||"IUEA Connect",body=d.body||n.body||"You have a new notification.";
  const scope=self.registration.scope;
  const ios=/iphone|ipad|ipod/i.test(self.navigator.userAgent);
  e.waitUntil((async()=>{
    const wins=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    // If the app is open in front of the person, no pop-up is needed (iPhone always needs one).
    if(!ios&&wins.some(w=>w.visibilityState==="visible"&&w.focused))return;
    await self.registration.showNotification(title,{body,icon:scope+"icons/icon-192.png",badge:scope+"icons/icon-192.png",tag:d.tag||"iuea",renotify:true,data:{url:d.url||"community.html#chat"}});
  })());
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  const target=new URL((e.notification.data&&e.notification.data.url)||"./",self.registration.scope).href;
  e.waitUntil((async()=>{
    const wins=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    for(const w of wins){
      if(w.url.startsWith(self.registration.scope)){await w.focus();try{if("navigate" in w)await w.navigate(target)}catch{}return}
    }
    await self.clients.openWindow(target);
  })());
});