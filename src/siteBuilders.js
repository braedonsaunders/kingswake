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
