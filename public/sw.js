const cacheName="vi-pilot-0.8.1"
const files=['./','./index.html','./style.css','./guide.mjs','./atlas.mjs','./app.js','./coast.svg','./region.webp','./world.webp','./story.mjs','./library.mjs','./leonida.webp','./manifest.webmanifest','./icon-192.png','./icon-512.png']
// addAll replaces the whole offline bundle together, keeping the old copy on failure.
async function refreshBundle(){
  const cache=await caches.open(cacheName)
  await cache.addAll(files.map(path=>new Request(path,{cache:'reload'})))
}
self.addEventListener('install',event=>event.waitUntil(refreshBundle()))
self.addEventListener('message',event=>{
  if(event.data==='activate')event.waitUntil(self.skipWaiting())
  if(event.data==='refresh' && event.ports[0]){
    const reply=ok=>event.ports[0].postMessage(ok)
    event.waitUntil(refreshBundle().then(()=>reply(true),()=>reply(false)))
  }
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys()
    await Promise.all(keys.filter(k=>k.startsWith('vi-pilot-')&&k!==cacheName).map(k=>caches.delete(k)))
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url)
  if(event.request.method!=='GET'||url.origin!==location.origin)return
  event.respondWith(caches.open(cacheName).then(async cache=>
    await cache.match(event.request,{ignoreSearch:true})||fetch(event.request)))
})
