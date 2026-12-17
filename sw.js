// Change revision on deployment to expire previously cached code and music.
const prefix='frenchie-run-'+self.registration.scope+'-'
const revision=prefix+'6.4-audio2'
self.FRENCHIE_TRACK='cartagena.mp3'
const files=['./','./index.html','./game.js','./style.css','./track.js','./manifest.webmanifest','./icon-192.png','./icon-512.png',self.FRENCHIE_TRACK]
self.addEventListener('install',e=>e.waitUntil(caches.open(revision).then(c=>c.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'}))))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==revision)await caches.delete(name)
 await clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
  const c=await caches.open(revision)
  const hit=await c.match(req,{ignoreSearch:true})
  if(!hit)return fetch(req)
  const range=req.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$/)
  if(!range)return hit
  const buf=await hit.arrayBuffer(),start=Number(range[1]),end=Math.min(buf.byteLength-1,range[2]?Number(range[2]):buf.byteLength-1)
  if(start>end)return new Response(null,{status:416})
  return new Response(buf.slice(start,end+1),{status:206,headers:{'Content-Range':'bytes '+start+'-'+end+'/'+buf.byteLength,'Content-Length':end-start+1,'Accept-Ranges':'bytes','Content-Type':hit.headers.get('Content-Type')||'audio/mpeg'}})
 })())
})
