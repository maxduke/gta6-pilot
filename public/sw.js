const cacheName="vi-pilot-0.9.0"
const mapCache="vi-pilot-maps-1"
const appFiles=['./','./index.html','./style.css','./guide.mjs','./atlas.mjs','./app.js','./coast.svg','./story.mjs','./library.mjs','./manifest.webmanifest','./icon-192.png','./icon-512.png']
const mapFiles=['./region.webp','./world.webp','./leonida.webp']
// Maps have a separate revision. Never replace the running app if a map download fails.
async function refreshBundle(forceMaps=false){
  const [cache,maps]=await Promise.all([caches.open(cacheName),caches.open(mapCache)])
  const pendingMaps=[]
  for(const path of mapFiles){
    if(forceMaps||!await maps.match(path,{ignoreSearch:true}))pendingMaps.push(path)
  }
  if(pendingMaps.length)await maps.addAll(pendingMaps.map(path=>new Request(path,{cache:'reload'})))
  await cache.addAll(appFiles.map(path=>new Request(path,{cache:'reload'})))
}
self.addEventListener('install',event=>event.waitUntil(refreshBundle(false)))
self.addEventListener('message',event=>{
  if(event.data==='activate')event.waitUntil(self.skipWaiting())
  if(event.data==='refresh' && event.ports[0]){
    const reply=ok=>event.ports[0].postMessage(ok)
    event.waitUntil(refreshBundle(true).then(()=>reply(true),()=>reply(false)))
  }
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys()
    await Promise.all(keys.filter(k=>k.startsWith('vi-pilot-')&&k!==cacheName&&k!==mapCache).map(k=>caches.delete(k)))
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url)
  if(event.request.method!=='GET'||url.origin!==location.origin)return
  event.respondWith((async()=>{
    const app=await caches.open(cacheName)
    const hit=await app.match(event.request,{ignoreSearch:true})
    if(hit)return hit
    const maps=await caches.open(mapCache)
    return await maps.match(event.request,{ignoreSearch:true})||fetch(event.request)
  })())
})
