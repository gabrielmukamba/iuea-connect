// IUEA Connect service worker.
// When you publish a big update and want everyone to refresh their saved copy, change the number below (v1 -> v2).
const CACHE="iuea-connect-v2";
const PRECACHE=["./","index.html","about.html","community.html","members.html","discover.html","resources.html","apply.html","contact.html","documentary.html","install.html","privacy.html","offline.html","style.css","extra.css","more.css","home.css","documentary.css","discover.css","app.js","firebase.js","discover.js","manifest.json","images/iuea-logo.png","icons/icon-192.png","icons/icon-512.png"];

self.addEventListener("install",e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    await Promise.allSettled(PRECACHE.map(u=>c.add(u)));   // a missing file never blocks the install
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

// Pages, scripts and styles: always try the internet first so updates appear straight away; use the saved copy if offline or very slow.
async function networkFirst(req,ms){
  const cache=await caches.open(CACHE);
  try{
    const res=await withTimeout(fetch(req),ms);
    if(res&&res.ok)cache.put(req,res.clone());
    return res;
  }catch{
    const hit=await cache.match(req);
    if(hit)return hit;
    if(req.mode==="navigate"){const off=await cache.match("offline.html");if(off)return off}
    return fetch(req);
  }
}

// Images and icons: show the saved copy instantly and refresh it quietly.
async function staleWhileRevalidate(req){
  const cache=await caches.open(CACHE);
  const hit=await cache.match(req);
  const net=fetch(req).then(res=>{if(res&&res.ok)cache.put(req,res.clone());return res}).catch(()=>null);
  return hit||(await net)||Response.error();
}

self.addEventListener("fetch",e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=="GET")return;                              // posting messages etc. always goes straight to the internet
  if(url.origin!==self.location.origin)return;               // Firebase, Gemini, Cloudinary, BBC and Google are never saved
  if(req.headers.has("range")||url.pathname.includes("/videos/"))return;   // the documentary video is streamed, not saved
  const isImg=/\.(png|jpe?g|webp|gif|svg|ico)$/i.test(url.pathname);
  e.respondWith(isImg?staleWhileRevalidate(req):networkFirst(req,req.mode==="navigate"?5000:3000));
});