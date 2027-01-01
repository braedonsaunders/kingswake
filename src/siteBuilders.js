import {prepareLandmark,landmarkIds} from './settle/landmarks.js'
import {enqueue,PRI} from './streamQueue.js'

// What draws each sort of place. It is fetched just before the first of that
// sort comes into view. The generator it hands over stays synchronous.
const books=new Map(Object.entries({
 balloon:()=>import('./siteBalloons.js'),
 fleche:()=>import('./siteArchery.js'),
 livery:()=>import('./stables.js'),
 roadside:()=>import('./settle/roadside.js'),
 settle:()=>import('./settle/index.js')
}).map(([name,load])=>[name,{load}]))

for(const id of landmarkIds)books.set(id,{async load(){
 const [module]=await Promise.all([books.get('roadside').load(),prepareLandmark(id)])
 return module
}})

export function buildersFor(name,id){
 const book=books.get(name==='roadside'&&books.has(id)?id:name)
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
 // The offline bake walks the whole lake in one pass.
 if(name==='roadside')await Promise.all(landmarkIds.map(prepareLandmark))
 return book.module??=await book.load()
}
