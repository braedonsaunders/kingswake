// Resolves static public/ paths to immutable content-hashed URLs (/v/<hash>/...)
// filled in at build time by tools/assetPlugin.mjs. In dev and node tests this
// map stays empty and paths pass through unchanged.
const hashes=/*__KW_ASSETS__*/{}

export function asset(url){
 if(typeof url!=='string'||!url.startsWith('/')||url.startsWith('/v/'))return url
 const h=hashes[url]
 return h?`/v/${h}${url}`:url
}

export function rawAsset(url){
 if(typeof url!=='string')return url
 return url.replace(/^\/v\/[A-Za-z0-9_-]{8,16}(?=\/)/,'')
}

export function prefixHashes(prefix){
 const out={}
 for(const [k,v] of Object.entries(hashes))if(k.startsWith(prefix))out[k]=v
 return out
}

// Guard against a release arriving while the page is open: a missing chunk or
// streamed file returns 404 with X-Kingswake so the player can reload cleanly.
let onVersionMismatch
export function watchVersion(cb,reconnecting){
 let notified=false
 onVersionMismatch=()=>{
  // While the server is down a missing script is expected. Replacing
  // the reconnect screen would stop it checking for the new release.
  if(notified||reconnecting?.())return
  notified=true
  cb()
 }
 if(typeof window==='undefined')return
 window.addEventListener('vite:preloadError',e=>{
  e.preventDefault()
  notifyStale()
 })
}
export function checkStale(res){
 if(res?.status===404&&res.headers?.get?.('x-kingswake'))notifyStale()
 return res
}
export function notifyStale(){
 onVersionMismatch?.()
}
