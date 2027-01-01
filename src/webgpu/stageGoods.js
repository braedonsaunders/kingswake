import {registerPaving} from './paving.js'
import * as T from 'three/webgpu'
import {attribute,positionWorld,varying} from 'three/tsl'
import {single,whenReady} from '../props.js'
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

// Exercise the same layout as the stock shelves, including their fade,
// without staging a copy of the entire library.
export function warmGoods(stage){
 whenReady(()=>{
  const mesh=single('bench').children[0]
  if(mesh?.geometry.attributes.goodsTrait)stage.warm(mesh.geometry,material(mesh.material),{levels:[{until:1},{}]})
 })
}

function stageGoods(stage,mesh,quality){
 const fine=quality==='high'?.72:quality==='low'?1.7:1
 let visible=true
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
   if(!visible)h.show(false)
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
  item(i,on){const {h,j}=rows[i];h.show(visible&&on,j,1)},
  show(on){
   visible=on
   for(const h of handles)h.show(on)
   if(on&&mesh.broken)for(const i of mesh.broken.keys())handle.item(i,false)
  },
  remove(){
   alive=false;mesh.geometry.removeEventListener('dispose',changed)
   unload();delete mesh.stageGoods
  }
 }
 mesh.stageGoods=handle
 return handle
}

export function solid(mesh){
 return mesh.isMesh&&!mesh.isGoods&&!mesh.isInstancedMesh&&!mesh.isSkinnedMesh&&!mesh.material.transparent&&
  !mesh.material.isNodeMaterial&&!Array.isArray(mesh.material)&&mesh.geometry.attributes.position?.count>0&&mesh.geometry.index?.count!==0
}

// Keep the originals for deliberate ray tests, out of the frame walk.
// Stock can arrive after the ward. Leave its parent in place so a bench
// can still be found by someone looking for a seat.
export function stageSet(stage,quality,still,shelves,keep,pavers){
 const entries=[]
 let alive=true,visible=true
 function take(mesh,handle){
  const reused=keep?.delete(mesh)
  const cover=mesh.material?.userData?.paving&&registerPaving(stage,mesh)
  if(cover)cover(visible)
  entries.push({mesh,parent:mesh.parent,handle,cover})
  mesh.removeFromParent()
  if(!visible||reused)handle.show(visible)
 }
 for(const mesh of still)take(mesh,keep?.get(mesh)||stage.add(mesh,{shadow:mesh.castShadow,margin:mesh.material.kw?.place?1:0}))
 if(pavers)for(const mesh of pavers){
  const cover=registerPaving(stage,mesh)
  cover(visible)
  entries.push({cover})
 }
 if(shelves.length)whenReady(()=>{
  if(!alive)return
  for(const parent of shelves){
   const mesh=parent.children.find(o=>o.isGoods&&o.lods?.length)
   if(!mesh)continue
   mesh.updateWorldMatrix(true,false,true)
   take(mesh,keep?.get(mesh)||stageGoods(stage,mesh,quality))
  }
 })
 if(keep){
  for(const h of keep.values())h.remove()
  keep.clear()
 }
 return {
  get ready(){return alive&&entries.every(e=>e.handle?.ready!==false)},
  show(on){
   if(on===visible)return
   visible=on
   for(const {handle,cover} of entries){handle?.show(on);if(cover)cover(on)}
  },
  pick(visit){if(visible)for(const {mesh} of entries)if(mesh)visit(mesh)},
  remove(reuse){
   if(!alive)return
   alive=false
   for(const {mesh,parent,handle,cover} of entries){
    if(cover)cover(false)
    if(!handle)continue
    if(reuse)reuse.set(mesh,handle)
    else handle.remove()
    parent.add(mesh)
   }
  }
 }
}
