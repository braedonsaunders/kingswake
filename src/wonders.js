import {enqueue,PRI} from './streamQueue.js'

// Several sites share one builder module. Fetch it just before the first
// one comes into view. The site generator itself stays synchronous.
const books=new Map()
function register(names,load){
 const book={load}
 for(const name of names.split(' '))books.set(name,book)
}
register('nightglass',()=>import('./siteNightglass.js'))
register('ferrymen',()=>import('./siteNarrows.js'))
register('camp',()=>import('./siteCamp.js'))
register('music',()=>import('./siteMusic.js'))
register('gullrock duchesnay wasi sisters',()=>import('./sitesEast.js'))
register('haven',()=>import('./siteHaven.js'))
register('lavase sturgeon gold fraser wisps',()=>import('./sitesIsles.js'))
register('mine brigade',()=>import('./sitesDeep.js'))
register('balloon',()=>import('./siteBalloons.js'))
register('curio',()=>import('./curios.js'))
register('fleche',()=>import('./siteArchery.js'))
register('grand voices crater lots notice',()=>import('./sitesManitou.js'))
register('livery motor hangar',()=>import('./stables.js'))
register('homestead limekiln posthouse',()=>import('./wayside.js'))
register('land',()=>import('./land.js'))
register('settle',()=>import('./settle/index.js'))

export function buildersFor(name){
 const book=books.get(name)
 if(!book.module&&!book.pending){
  book.pending=enqueue({priority:PRI.NEAR,run:book.load}).then(module=>book.module=module,e=>{
   book.pending=null
   console.warn('Loading site '+name,e)
  })
 }
 return book.module
}

export async function loadBuilder(name){
 const book=books.get(name)
 if(!book)return null
 return book.module??=await book.load()
}
