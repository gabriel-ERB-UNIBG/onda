/* Onda service worker: makes the app open instantly and work offline. Songs live in IndexedDB, not here. */
const V='onda-v10';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(req,res)=>{if(res&&(res.ok||res.type==='opaque')){const c=res.clone();caches.open(V).then(x=>x.put(req,c))}return res};
const timeout=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms))]);
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===self.location.origin){
  if(r.mode==='navigate'){e.respondWith(timeout(fetch(r.url,{cache:'no-store'}),3500).then(res=>put('./index.html',res)).catch(()=>caches.match('./index.html')));return}
  e.respondWith(caches.match(r).then(m=>{const f=fetch(r).then(res=>put(r,res)).catch(()=>m);return m||f}));return}
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)||/(^|\.)(mzstatic\.com|dzcdn\.net|coverartarchive\.org|archive\.org)$/.test(u.hostname)){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>put(r,res))))}
});
