const key='tkd-offline-v1'
const base=self.registration.scope
const assets=['./','app.webmanifest','180.png','192.png','512.png'].map(path=>new URL(path,base).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(key)
 await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 for(const name of await caches.keys())if(name.startsWith('tkd-offline-')&&name!==key)await caches.delete(name)
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const url=new URL(e.request.url)
 url.search=''
 const target=url.href===base+'index.html'?base:url.href
 if(!assets.includes(target))return
 e.respondWith((async()=>{
 const cache=await caches.open(key)
 const hit=await cache.match(target)
 if(hit)return hit
 const result=await fetch(target)
 if(result.ok)await cache.put(target,result.clone())
 return result
 })())
})
