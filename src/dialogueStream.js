// Streams per-place dialogue, job prose, finds, land-stop stories, echoes, and
// port realm prose on approach (~400 m) or immediately on demand, caching each
// immutable shard in memory for the rest of the session.
import {buildTalk} from '../shared/settle/kit.js'
import {hydrateLandSite} from '../shared/landSites.js'
import {addPlaces,jobById} from '../shared/jobs.js'
import {sites} from '../shared/sites.js'
import {realmHashes,hydrateRealmPort} from '../shared/realm.js'
import {checkStale} from './asset.js'

const inflight=new Map(),done=new Set(),queue=[]
let active=0
const MAX_PREFETCH=4
export const streamStats={loaded:0,bytes:0,prefetch:0,demand:0}

function fetchShard(url){
 const prev=inflight.get(url)
 if(prev)return prev
 const job=fetch(url).then(async r=>{
  checkStale(r)
  if(!r.ok)throw Error('Stream '+r.status+': '+url)
  const text=await r.text()
  streamStats.loaded++;streamStats.bytes+=text.length
  return JSON.parse(text)
 }).finally(()=>inflight.delete(url))
 inflight.set(url,job)
 return job
}

function enqueue(fn){
 if(active<MAX_PREFETCH){
  active++
  Promise.resolve().then(fn).catch(()=>{}).finally(()=>{active--;if(queue.length)enqueue(queue.shift())})
 }else if(queue.length<48){
  queue.push(fn)
 }
}

export function hydrateSettleSite(site,d){
 const place=site?.settle
 if(!place||!d)return
 place.text=d.text||'';site.line=place.text
 for(const p of place.people||[]){
  if(d.lines?.[p.id])p.lines=d.lines[p.id]
 }
 for(const f of place.finds||[]){
  if(d.finds?.[f.id]!=null)f.text=d.finds[f.id]
 }
 if(Array.isArray(d.jobs)){
  place.jobs=d.jobs
  addPlaces([place])
 }
 place._loaded=true
 for(const m of site.marks||[]){
  if(m.personId){
   const p=(place.people||[]).find(o=>o.id===m.personId)
   if(p)m.talk=buildTalk(place,p)
  }else if(m._find){
   m.read=[m._find.label,m._find.text];delete m._slim
  }
 }
}

export async function ensureSiteText(site,prefetch=false){
 if(!site)return false
 if(site.settle){
  const p=site.settle
  if(!p._h||p._loaded)return true
  const url=`/assets/stream/s.${p.id}.${p._h}.json`
  if(done.has(url))return true
  if(prefetch)streamStats.prefetch++;else streamStats.demand++
  const d=await fetchShard(url)
  hydrateSettleSite(site,d);done.add(url)
  return true
 }
 if(site.land){
  const t=site.land
  if(!t._h||t._loaded)return true
  const url=`/assets/stream/l.${t.id}.${t._h}.json`
  if(done.has(url))return true
  if(prefetch)streamStats.prefetch++;else streamStats.demand++
  const d=await fetchShard(url)
  hydrateLandSite(site,d);done.add(url)
  return true
 }
 return true
}

export function prefetchSiteText(site){
 const h=site?.settle?._h||site?.land?._h
 const loaded=site?.settle?._loaded||site?.land?._loaded
 if(!h||loaded)return
 const prefix=site.settle?'s':'l',id=site.settle?site.settle.id:site.land.id
 const url=`/assets/stream/${prefix}.${id}.${h}.json`
 if(done.has(url)||inflight.has(url))return
 enqueue(()=>ensureSiteText(site,true))
}

let settleSiteById=null
export function ensurePlaceById(placeId){
 if(!settleSiteById)settleSiteById=new Map(sites.filter(s=>s.settle).map(s=>[s.settle.id,s]))
 const site=settleSiteById.get(placeId)
 return site?ensureSiteText(site):Promise.resolve(false)
}

export function hydratePlayerJobs(book){
 if(!book)return Promise.resolve()
 const places=new Set()
 for(const id of [...Object.keys(book.open||{}),...Object.keys(book.done||{})]){
  const j=jobById(id)
  if(j?._slim&&j._place)places.add(j._place)
 }
 return Promise.all([...places].map(id=>ensurePlaceById(id).catch(()=>{})))
}

export async function ensureEchoText(e,prefetch=false){
 if(!e||!e._h||e._loaded)return true
 const url=`/assets/stream/e.${e.id}.${e._h}.json`
 if(done.has(url))return true
 if(prefetch)streamStats.prefetch++;else streamStats.demand++
 const d=await fetchShard(url)
 e.text=d.text||'';e.more=d.more||'';e.from=d.from||[];e._loaded=true
 done.add(url)
 return true
}

export function prefetchEchoText(e){
 if(!e?._h||e._loaded)return
 const url=`/assets/stream/e.${e.id}.${e._h}.json`
 if(done.has(url)||inflight.has(url))return
 enqueue(()=>ensureEchoText(e,true))
}

export async function ensurePortText(portId,prefetch=false){
 if(!portId||!realmHashes?.[portId])return true
 const url=`/assets/stream/r.${portId}.${realmHashes[portId]}.json`
 if(done.has(url))return true
 if(prefetch)streamStats.prefetch++;else streamStats.demand++
 const d=await fetchShard(url)
 hydrateRealmPort(portId,d);done.add(url)
 return true
}

export function prefetchPortText(portId){
 if(!portId||!realmHashes?.[portId])return
 const url=`/assets/stream/r.${portId}.${realmHashes[portId]}.json`
 if(done.has(url)||inflight.has(url))return
 enqueue(()=>ensurePortText(portId,true))
}
