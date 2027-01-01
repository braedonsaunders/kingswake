import {roomKeys,lockers} from '../shared/workshop.js'
import {ours} from '../shared/clans.js'

// A packed locker carries its own manifest. It is not a second source
// of supplies, nor is it poured into a possibly full hold or pack.
export function packFitting(p,f){
 p.stores??={}
 p.stores[f.kind]=(p.stores[f.kind]||0)+1
 if(lockers[f.kind]&&(Object.values(f.goods||{}).some(Boolean)||Object.keys(f.rack||{}).length)){
  ;(p.packedFittings??=[]).push({kind:f.kind,goods:f.goods,rack:f.rack,lay:f.lay})
 }
}
export function unpackFitting(p,f,stores){
 if(!lockers[f.kind])return
 const i=stores?p.packedFittings?.findIndex(q=>q.kind===f.kind):-1
 Object.assign(f,i>=0?p.packedFittings.splice(i,1)[0]:{goods:{},lay:[],rack:{}})
}
export function returnFittings(world,p,s,all=false){
 const returned=new Map()
 for(const key of roomKeys){
  const list=s[key]
  if(!list)continue
  for(let i=list.length-1;i>=0;i--){
   const f=list[i]
   if(f.id<0||!all&&(!f.maker||ours(f.maker,p)))continue
   const owner=f.maker&&f.maker!==p.id?Object.values(world.people).find(o=>o.id===f.maker):p
   if(!owner)continue
   for(const c of world.helms?.values()||[])if(c.deck?.seated?.id===f.id)delete c.deck.seated
   packFitting(owner,f);list.splice(i,1)
   returned.set(owner,(returned.get(owner)||0)+1)
  }
  if(all&&!list.some(f=>f.id>=0))delete s[key]
 }
 for(const [o,n] of returned)world.msg(s.name+' · '+n+' returned to stores with their contents.','page',o.id)
}
