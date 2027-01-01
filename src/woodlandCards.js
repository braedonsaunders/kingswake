import * as T from 'three/webgpu'
import {attribute,int,storage,vec3} from 'three/tsl'
import {pool} from './webgpu/stageStore.js'

// A patch carries just one transform and one culling sphere for 32 plants.
// The stage tests each patch against both depth pyramids. Neighbours
// stay together in the upload so a small ridge can hide a whole patch.
const size=32
function patch(source,g=new T.BufferGeometry()){
 const n=source.attributes.position.count
 for(const [name,a] of Object.entries(source.attributes)){
  if(a.isInstancedBufferAttribute)continue
  const values=new Float32Array(size*a.array.length)
  for(let j=0;j<size;j++)values.set(a.array,j*a.array.length)
  g.setAttribute(name,new T.BufferAttribute(values,a.itemSize))
 }
 const lane=new Float32Array(size*n),index=source.index.array,indices=[]
 for(let j=0;j<size;j++){
  lane.fill(j,j*n,(j+1)*n)
  for(const i of index)indices.push(i+j*n)
 }
 g.setAttribute('lane',new T.BufferAttribute(lane,1))
 g.setIndex(indices)
 // The stage transforms this unit sphere to the patch's world bounds.
 const r=1/Math.sqrt(3)
 g.boundingBox=new T.Box3(new T.Vector3(-r,-r,-r),new T.Vector3(r,r,r))
 return g
}

// Sort only the upload. Ground edits, regrowth and the axe keep their
// original indices. Air tiles also keep their prefix of low plants.
function cells(root,detail,s,trees){
 const order=new Uint32Array(root.count),p=root.array
 const spread=x=>(x&1)|((x&2)<<1)|((x&4)<<2)|((x&8)<<3)|((x&16)<<4)
 const bin=(x,centre)=>Math.min(31,Math.max(0,16+(x-centre)*16/s.radius))
 for(let i=0;i<order.length;i++){
  const x=spread(bin(p[i*4],s.center.x)),z=spread(bin(p[i*4+2],s.center.z))
  order[i]=((x+2*z)<<16)+i
 }
 order.sort()
 const matrix=new T.Matrix4(),matrices=new Float32Array(Math.ceil(order.length/size)*16)
 for(let a=0;a<order.length;a+=size){
  let west=Infinity,east=-Infinity,top=-Infinity,bottom=Infinity,north=Infinity,south=-Infinity
  for(let j=a;j<Math.min(order.length,a+size);j++){
   const k=(order[j]&65535)*4,x=p[k],y=p[k+1],z=p[k+2],h=p[k+3],v=detail.array
   // Allow for a swaying crown, a frond leaning away from a boot,
   // and the portrait leaning back as the eye rises.
   const w=trees?Math.abs(v[k+1])*.64+h+1.4:Math.hypot(v[k],v[k+1])+h*1.22+.54
   west=Math.min(west,x-w);east=Math.max(east,x+w)
   north=Math.min(north,z-w);south=Math.max(south,z+w)
   bottom=Math.min(bottom,y-(trees?h*.31+1.4:.52));top=Math.max(top,y+1.22*h)
  }
  const r=Math.hypot(east-west,top-bottom,south-north)*.5
  matrix.makeScale(r,r,r).setPosition((west+east)*.5,(top+bottom)*.5,(north+south)*.5)
  matrix.toArray(matrices,a/size*16)
 }
 return {order,matrices}
}

export function cards(stage,capacity){
 const slots=pool(capacity,'forest patches'),templates=new Map()
 const buffer=new T.StorageBufferAttribute(capacity*size*2,4)
 const plants=storage(buffer,'vec4').toReadOnly()
 function read({stem:batch,matrix}){
  const lane=attribute('lane','float'),i=int(batch.x.add(lane).mul(2))
  const stem=plants.element(i).toVar(),spray=plants.element(i.add(1)).toVar()
  // Positions are planted in world space. Return a point relative to the
  // patch so the stage can use the same transform in both passes.
  const local=(p,offset)=>{
   let v=matrix?p.sub(matrix.element(3).xyz):p
   if(offset)v=v.add(offset)
   return lane.lessThan(batch.y).select(matrix?v.div(matrix.element(0).x):v,vec3(0))
  }
  return {stem,spray,local}
 }
 function warm(geometry,material){
  const key=geometry.attributes.position
  if(!templates.has(key))templates.set(key,patch(geometry))
  stage.warm(templates.get(key),material,{kind:'moves'})
 }
 function add(mesh){
  const {geometry:g,material}=mesh,{attributes:a,boundingSphere:s}=g
  const root=a.stem||a.stand,detail=a.spray||a.portrait
  const shape=templates.get(a.position),n=Math.ceil(root.count/size),first=slots.take(n)
  let levels
  if(mesh.boughs){
   const {geometry:g,material:m}=mesh.boughs
   const branches=templates.get(g.attributes.position)
   levels=[{object:[{geometry:shape,material},{geometry:branches,material:m}]}]
  }
  // Cull skyline strips in groups of 32 too. Otherwise every stand on a
  // kilometre sheet draws whenever even one corner peeks over the ridge.
  const clumps=a.stem||mesh.treeCards?cells(root,detail,s,!!mesh.treeCards):null
  const matrices=clumps?.matrices??new Float32Array(n*16),stem=new Float32Array(n*4)
  const pose=new T.Matrix4().makeScale(s.radius,s.radius,s.radius).setPosition(s.center)
  for(let j=0;j<n;j++){
   if(!clumps)pose.toArray(matrices,j*16)
   stem[4*j]=(first+j)*size
   stem[4*j+1]=size
  }
  let handle,shadow,version=-1,active=-1
  function sync(visible){
   if(version!==root.version){
    const start=first*size*8,v=buffer.array
    for(let k=0,j=start;k<root.count;k++,j+=8){
     const i=clumps?(clumps.order[k]&65535)*4:k*4
     v[j]=root.array[i];v[j+1]=root.array[i+1];v[j+2]=root.array[i+2];v[j+3]=root.array[i+3]
     v[j+4]=detail.array[i];v[j+5]=detail.array[i+1];v[j+6]=detail.array[i+2];v[j+7]=detail.array[i+3]
    }
    buffer.addUpdateRange(start,root.count*8)
    buffer.needsUpdate=true
    version=root.version
   }
   if(shadow!==mesh.castShadow){
    shadow=mesh.castShadow
    const old=handle
    handle=stage.crowd(shape,material,matrices,{kind:'moves',shadow,stem,levels})
    old?.remove()
    active=-1
   }
   const count=visible&&mesh.visible?g.instanceCount:0
   if(active===count)return
   // Bring up one stem in each clump before the next, so a streamed
   // meadow still fills in all over rather than sweeping across a tile.
   if(a.stem&&count){
    const last=Math.min(root.count-(n-1)*size,Math.floor(count/n))
    stem[(n-1)*4+1]=last
    for(let i=0;i<n-1;i++)stem[i*4+1]=Math.ceil((count-last-i)/(n-1))
    handle.field('stem',stem)
    handle.count(n)
    active=count
    return
   }
   // Only the last patch in a growing tile can be partly visible.
   const end=Math.ceil(count/size)
   if(end){
    const from=Math.max(0,Math.min(end-1,Math.ceil(active/size)-1))
    for(let i=from;i<end;i++)stem[i*4+1]=Math.min(size,count-i*size)
    handle.field('stem',stem.subarray(from*4,end*4),from)
   }
   handle.count(end)
   active=count
  }
  return {sync,first:first*size,remove(){handle?.remove();slots.give(first,n)}}
 }
 // A projected shadow multiplies the soil after the opaque stage.
 // All the tiles share one quad. Only its list of patches changes.
 function shadows(root,tiles,material,corners){
  const quad=new T.BufferGeometry().setIndex([0,1,2,2,1,3]).setAttribute('position',corners)
  const g=patch(quad,new T.InstancedBufferGeometry())
  const row=new T.InstancedBufferAttribute(new Float32Array(capacity*2),2)
  g.setAttribute('shadowRow',row)
  const mesh=new T.Mesh(g,material)
  mesh.name=material.name;mesh.renderOrder=1;mesh.frustumCulled=false
  root.add(mesh)
  const clip=new T.Matrix4(),view=new T.Frustum(),owners=[]
  mesh.onBeforeRender=(_,scene,camera)=>{
   view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem)
   let n=0,k=0,changed=false
   for(const t of tiles.values()){
    if(!t.shadow||!view.intersectsSphere(t.sphere))continue
    const count=t.trees.instanceCount
    if(!count)continue
    const end=n+Math.ceil(count/size)
    if(owners[k]!==t||t.drawn!==count)changed=true
    if(changed){
     for(let i=n;i<end;i++){
      const j=(i-n)*size
      row.setXY(i,t.batch.first+j,Math.min(size,count-j))
     }
     t.drawn=count;owners[k]=t
    }
    n=end;k++
   }
   owners.length=k
   if(changed){row.addUpdateRange(0,n*2);row.needsUpdate=true}
   g.instanceCount=n
  }
 }
 return {read,warm,add,shadows,dispose(){buffer.dispose()}}
}
