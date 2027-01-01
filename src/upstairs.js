import {cleat} from '../shared/workshop.js'
import {Mason} from './portsMason.js'
import {burning} from './flames.js'
import {yard} from './shipwright.js'
import {furnish} from './furnishings.js'
import {release,roomFires} from './workshopArt.js'
import {lift} from '../shared/joinery.js'

// What people have carried up the stairs. Everything within a few rooms of each
// other is one object, made again when somebody moves a chair.
const size=12,near=56,rest=.3
export function upstairs(scene){
 const cells=new Map()
 let due=0
 const drop=(k,c)=>{scene.remove(c.root);release(c.root);cells.delete(k)}
 return function update(g,eye){
  if(g.clock<due&&due-g.clock<=rest)return
  due=g.clock+rest
  const want=new Map()
  for(const b of g.w.province.builds)if(b.upper&&Math.hypot(b.x-eye.x,b.z-eye.z)<near+size){
   const i=Math.floor(b.x/size),j=Math.floor(b.z/size),k=i+','+j
   if(!want.has(k))want.set(k,{x:(i+.5)*size,z:(j+.5)*size,y:b.y,list:[],key:''})
   const c=want.get(k);for(const l in b.upper)for(const f of b.upper[l]){const wall=cleat(b,f,l);c.list.push([f,b.y-c.y+lift*l+.004,wall]);c.key+=f.id+'.'+f.rev+':'+wall+' '}
  }
  // One stretch of rooms at a time, the nearest first.
  let next=null,best=Infinity
  for(const [k,c] of want){const old=cells.get(k),d=Math.hypot(c.x-eye.x,c.z-eye.z);if(old)old.root.visible=d<near;if(d<near&&old?.key!==c.key&&d<best){best=d;next=[k,c]}}
  for(const [k,c] of cells)if(!want.get(k)?.list.length)drop(k,c)
  if(!next||!next[1].list.length)return
  const [k,c]=next,m=new Mason();if(cells.has(k))drop(k,cells.get(k))
  for(const [f,y,wall] of c.list)furnish(m.at(f.x-c.x,y,f.z-c.z,f.r*Math.PI/2),f.kind,f,wall)
  const root=m.finish(yard()),fires=roomFires(m.fx)
  if(fires.length)root.add(burning(fires))
  root.name='Furniture upstairs';root.position.set(c.x,c.y,c.z);root.updateMatrixWorld(true);scene.add(root);cells.set(k,{root,key:c.key})
 }
}
