import * as T from 'three/webgpu'
import {attribute,positionWorld,varying} from 'three/tsl'
import {lampBurns} from '../lamplit.js'

// The library index changes when its high detail pages arrive. Cut each
// prototype once from that version, never once per barrel or chair.
const cuts=new WeakMap(),materials=new WeakMap()
function cut(g,[start,count]){
 let set=cuts.get(g.index)
 if(!set)cuts.set(g.index,set=new Map())
 if(set.has(start))return set.get(start)
 const ids=g.index.array.subarray(start,start+count)
 let low=Infinity,high=-Infinity
 for(const id of ids){low=Math.min(low,id);high=Math.max(high,id)}
 const out=new T.BufferGeometry()
 for(const [key,a] of Object.entries(g.attributes)){
  const values=a.array.subarray(low*a.itemSize,(high+1)*a.itemSize)
  out.setAttribute(key,new T.BufferAttribute(values,a.itemSize,a.normalized))
 }
 out.setIndex(new T.BufferAttribute(ids.map(id=>id-low),1))
 out.computeBoundingBox()
 set.set(start,out)
 return out
}

function material(source){
 if(materials.has(source))return materials.get(source)
 const m=source.clone(),kw=source.kw
 // Light the wick when the lamplighter reaches it, just as in Goods.
 const wick=attribute('goodsTrait','vec4').w.greaterThan(0)
 m.kw={...kw,glow:args=>kw.glow(args).mul(varying(wick.select(lampBurns(positionWorld),1)))}
 materials.set(source,m)
 return m
}

export function stageGoods(stage,mesh,quality){
 const fine=quality==='high'?.72:quality==='low'?1.7:1
 const handles=[],rows=[],groups=new Map(),m=material(mesh.material)
 for(const [i,name] of mesh.names.entries()){
  if(!groups.has(name))groups.set(name,[])
  groups.get(name).push(i)
 }
 const matrix=new T.Matrix4(),tint=mesh._colorsTexture.image.data,poses=mesh._matricesTexture.image.data
 function unload(){
  for(const h of handles)h.remove()
  handles.length=0
 }
 function build(){
  unload()
  for(const ids of groups.values()){
   const matrices=new Float32Array(ids.length*16),colours=new Float32Array(ids.length*3)
   for(const [j,i] of ids.entries()){
    matrix.fromArray(poses,i*16).premultiply(mesh.matrixWorld).toArray(matrices,j*16)
    colours.set(tint.subarray(i*4,i*4+3),j*3)
   }
   const parts=mesh.lods[ids[0]].map(range=>cut(mesh.geometry,range))
   const bounds=new T.Box3()
   for(const g of parts)bounds.union(g.boundingBox)
   const radius=bounds.getBoundingSphere(new T.Sphere()).radius
   const levels=parts.map((geometry,j)=>({
    object:{geometry,material:m},until:radius/(fine*Math.sqrt([.0036,.00022,.0000022][j])),
    shadowUntil:j<2?.00001*(j+1):Infinity
   }))
   const h=stage.crowd(parts[0],m,matrices,{levels,colours,shadow:mesh.castShadow})
   handles.push(h)
   for(const [j,i] of ids.entries()){
    rows[i]={h,j}
    if(mesh.broken?.has(i))h.show(false,j,1)
   }
  }
 }
 let alive=true
 const changed=()=>queueMicrotask(()=>{if(alive)build()})
 mesh.geometry.addEventListener('dispose',changed)
 build()
 const handle={
  show(i,on){const {h,j}=rows[i];h.show(on,j,1)},
  remove(){
   alive=false;mesh.geometry.removeEventListener('dispose',changed)
   unload();delete mesh.stageGoods
  }
 }
 mesh.stageGoods=handle
 return handle
}
