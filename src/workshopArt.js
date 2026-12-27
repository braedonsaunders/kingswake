import * as T from 'three'
import {furniture} from '../shared/workshop.js'
import {Mason} from './portsMason.js'
import {burning} from './flames.js'
import {yard} from './shipwright.js'
import {furnish} from './furnishings.js'

// A piece on its own, for the catalogue and the floor plan.
export function model(kind,lit=true){
 const b=new Mason()
 furnish(b,kind)
 const root=b.finish(yard()),fires=lit?flames(b.fx):[]
 if(fires.length)root.add(burning(fires))
 root.userData.dims=[furniture[kind].w,Math.max(.06,furniture[kind].h),furniture[kind].d]
 return root
}
const flames=fx=>Object.entries(fx).flatMap(([kind,list])=>list.map(([x,y,z,r,h=0])=>[kind,x,y,z,r,h]))
export function release(root){
 root.traverse(m=>{if(m.isMesh&&!m.isGoods&&!m.geometry.userData?.shared)m.geometry.dispose()})
 for(const m of [...root.children])m.release?.()
}

// Everything a crew has put in one building is a single object, made again
// when they move something.
export function drawFurniture(g){
 const scenes=new WeakMap()
 return function draw(scene,camera,province){
  if(!g.w)return
  if(!scenes.has(scene)){
   const light=new T.PointLight(0xffb060,0,5,2)
   scene.add(light)
   scenes.set(scene,{light,rooms:new Map()})
  }
  const {light,rooms}=scenes.get(scene),eye=camera.position,keep=new Set()
  let nearest=10,flame
  for(const b of (province?g.w.province:g.w).builds){
   if(!b.furniture?.length)continue
   const far=Math.hypot(b.x-eye.x,b.z-eye.z)
   if(far>60)continue
   keep.add(b.id)
   const lift=b.y+(b.joinery?.floor?.032:.004),key=lift+'|'+b.furniture.map(f=>[f.kind,f.x,f.z,f.r].join()).join('|')
   let room=rooms.get(b.id)
   if(room?.key!==key){
    if(room){scene.remove(room.root);release(room.root)}
    const m=new Mason()
    for(const f of b.furniture)furnish(m.at(f.x-b.x,0,f.z-b.z,f.r*Math.PI/2),f.kind)
    const root=m.finish(yard()),fires=flames(m.fx)
    if(fires.length)root.add(burning(fires))
    root.name='Furniture';root.position.set(b.x,lift,b.z);root.updateMatrixWorld(true)
    scene.add(root);rooms.set(b.id,room={root,key})
   }
   for(const f of b.furniture)if(furniture[f.kind].group==='Lighting'){
    const d=Math.hypot(f.x-eye.x,b.y-eye.y,f.z-eye.z)
    if(d<nearest){nearest=d;flame=[f.x,b.y+1.28,f.z]}
   }
  }
  for(const [id,{root}] of rooms)if(!keep.has(id)){scene.remove(root);release(root);rooms.delete(id)}
  if(flame)light.position.set(...flame)
  light.intensity=flame?(3.1+.19*Math.sin(8*g.clock))*(1-nearest/10):0
 }
}
