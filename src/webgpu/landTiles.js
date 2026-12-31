import {paving} from './paving.js'
import {depth} from './landSnow.js'
import {exposure} from '../seasonView.js'
import * as T from 'three/webgpu'
import {Fn,uniform,attribute,positionPrevious,storage,uint,uintBitsToFloat,unpackSnorm2x16,unpackUnorm4x8,varyingProperty,vec3} from 'three/tsl'
import {period} from '../earth.js'
import {sceneStage} from './stage.js'
import {pool} from './stageStore.js'
import {shoreMaterial} from './landGround.js'

// Every uncut tile has the same lattice, including the skirt. Only the
// height, uphill direction and two sets of soil weights differ at a point.
// Keep these in one row of four words, shared by the sun and colour passes.
export function landTiles(scene,renderer,n,net,pit,roads,sky){
 const stage=sceneStage(scene,renderer)
 const count=(n+1)**2+net.edge.length,capacity=384
 const slots=pool(capacity,'visible land tiles')
 // A parent keeps its packed row while its children stream. Write straight
 // from that row rather than keeping another whole tile pool on the CPU.
 const data=new T.StorageBufferAttribute(1,4,Uint32Array)
 data.count=capacity*count
 const {device}=renderer.backend
 const table=device.createBuffer({size:data.count*16,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST})
 renderer.backend.get(data).buffer=table
 const field=storage(data,'uvec4').toReadOnly()
 const vertices=new Float32Array(count*3),normals=new Float32Array(count*3)
 for(let i=0;i<count;i++){
  const j=i<(n+1)**2?i:net.edge[i-(n+1)**2]
  vertices[i*3]=j%(n+1)/n-.5
  vertices[i*3+2]=Math.floor(j/(n+1))/n-.5
  normals[i*3+1]=1
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(vertices,3))
 g.setAttribute('normal',new T.BufferAttribute(normals,3))
 g.setAttribute('sampleIndex',new T.Float32BufferAttribute(Array.from({length:count},(_,i)=>i),1))
 g.setIndex(new T.BufferAttribute(net.indices,1))
 const r=1/Math.sqrt(3)
 g.boundingBox=new T.Box3(new T.Vector3(-r,-r,-r),new T.Vector3(r,r,r))
 const frost=uniform(exposure().value)
 const grid=varyingProperty('vec3'),bankNormal=varyingProperty('vec3')
 const landA=varyingProperty('vec4'),landB=varyingProperty('vec4')
 const mat=shoreMaterial(pit,roads,sky,{grid,bankNormal,landA,landB})
 mat.name='Canadian Shield'
 // Let the plants cover the expensive blends of soil and rock first.
 mat.kw.order=13
 mat.kw.groundB=landB
 mat.kw.place=({position,normal,stem,matrix})=>Fn(builder=>{
  const row=field.element(uint(stem.x.add(attribute('sampleIndex','float')))).toVar()
  const h=uintBitsToFloat(row.x),xz=position.xz.mul(stem.y),centre=matrix.element(3)
  const way=unpackSnorm2x16(row.y),up=way.dot(way).oneMinus().max(0).sqrt()
  const snow=depth(vec3(xz.x.add(centre.x),h,xz.y.add(centre.z)),up,frost.z)
  const p=vec3(xz.x,h.add(snow).sub(centre.y),xz.y).div(matrix.element(0).x)
  if(builder.material.colorWrite){
   normal.assign(vec3(way.x,up,way.y))
   bankNormal.assign(normal)
   landA.assign(unpackUnorm4x8(row.z))
   landB.assign(unpackUnorm4x8(row.w))
   const q=xz.add(stem.y.mul(.5),stem.zw)
   grid.assign(vec3(q.x,h,q.y))
   if(builder.needsPreviousData())positionPrevious.assign(p)
  }
  return p
 })()

 const shown=new Map(),paved=paving(stage,n,net.edge)
 let revision=paved.revision
 function align(mesh,t){
  const packed=paved.cover(mesh)
  if(t.packed===packed)return
  device.queue.writeBuffer(table,t.slot*count*16,packed)
  t.packed=packed
 }
 function show(mesh){
  const {x,y,z,size,radius,castShadow:shadow}=mesh
  const slot=slots.take(1),start=slot*count
  const row={slot,shadow}
  align(mesh,row)
  const pose=new T.Matrix4().makeScale(radius,radius,radius).setPosition(x+size/2,y,z+size/2)
  const wrap=T.MathUtils.euclideanModulo
  const stem=[start,size,wrap(x,period),wrap(z,period)]
  const handle=stage.crowd(g,mat,[pose],{shadow,rigid:true,stem})
  row.handle=handle
  shown.set(mesh,row)
 }
 // The quadtree hands over a whole set of siblings at once. Return the
 // old rows first, even when a long voyage replaces the entire view.
 function display(draw){
  for(const [mesh,t] of shown)if(!mesh.visible||mesh.castShadow!==t.shadow){
   t.handle.remove();slots.give(t.slot,1);shown.delete(mesh)
  }
  display.align()
  for(const mesh of draw)if(mesh.packed&&!shown.has(mesh))show(mesh)
 }
 display.align=()=>{
  if(revision===paved.revision)return
  revision=paved.revision
  for(const [mesh,t] of shown)align(mesh,t)
 }
 return display
}
