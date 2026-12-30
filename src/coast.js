import {uploadedVertices} from './webgpu/staticBuffers.js'
import {weatherAt} from '../shared/skies.js'
import {roadMap} from './roads.js'
import * as T from 'three'
import {bankGround} from './bank.js'
import {dressPoint} from './ground.js'
import {square} from '../shared/lakeside.js'
import {landTiles} from './webgpu/landTiles.js'
import {shoreMaterial} from './webgpu/landGround.js'

function topology(n){
 const indices=[],edge=[],stride=n+1
 for(let i=0;i<n;i++){
  for(let j=0;j<n;j++){
   const k=i*stride+j
   indices.push(k,k+stride,k+1,k+1,k+stride,k+stride+1)
  }
 }
 for(let i=0;i<n;i++)edge.push(i)
 for(let i=0;i<n;i++)edge.push(i*stride+n)
 for(let i=0;i<n;i++)edge.push(n*stride+n-i)
 for(let i=0;i<n;i++)edge.push((n-i)*stride)
 for(let i=0;i<edge.length;i++){
  const j=(i+1)%edge.length,k=stride*stride
  indices.push(edge[i],edge[j],k+i,k+i,edge[j],k+j)
 }
 return {indices:new Uint16Array(indices),edge}
}

// Build a leaf grid incrementally so streaming a 48x48 tile while flying never
// blocks a frame. Includes a slim vertical skirt so mismatched levels never gap.
function shoreTileJob(chart,mat,x,z,size,n,net){
 const step=size/n,m=n+3,row=n+1,count=row*row+net.edge.length
 const samples=new Float32Array(m*m)
 const near=step<=8,land=(chart.source||chart).country,coarse=step>2
 let high=-Infinity,phase=0,rj=-1
 let vs,ns,a,b
 return function work(until){
  if(land)land.coarse=coarse
  if(phase===0){
   for(;rj<=n+1;rj++){
    let k=(rj+1)*m
    const v=z+step*rj
    for(let i=-1;i<=n+1;i++,k++){
     const h=near?chart.height(x+step*i,v):chart.fast(x+step*i,v)
     if(h>high)high=h
     samples[k]=h
    }
    if(((rj+1)&3)===3&&rj<n+1&&performance.now()>until){rj++;if(land)land.coarse=false;return null}
   }
   // Only a diver can see the deep floor. Keep it on the finest ring
   // so the camera can cross the waterline without rebuilding terrain.
   if(high< -4&&size>32){if(land)land.coarse=false;return {mesh:null,canCast:false}}
   vs=new Float32Array(count*3);ns=new Float32Array(count*3)
   a=new Uint8Array(4*count);b=new Uint8Array(4*count)
   phase=1;rj=0
  }
  const dy=2*step
  for(;rj<=n;rj++){
   let k=rj*row
   const v=z+step*rj
   for(let i=0;i<=n;i++,k++){
    const idx=(rj+1)*m+i+1,h=samples[idx]
    const dx=samples[idx-1]-samples[idx+1],dz=samples[idx-m]-samples[idx+m]
    const inv=1/Math.sqrt(dx*dx+dy*dy+dz*dz),k3=k*3
    vs[k3]=i*step;vs[k3+1]=h;vs[k3+2]=rj*step
    ns[k3]=dx*inv;ns[k3+1]=dy*inv;ns[k3+2]=dz*inv
    if(land)dressPoint(a,b,k,x+i*step,v,h,land,!near)
   }
   if((rj&3)===3&&rj<n&&performance.now()>until){rj++;if(land)land.coarse=false;return null}
  }
  if(land)land.coarse=false
  const drop=Math.min(58,1.4*step+.45),base=row*row
  for(let i=0;i<net.edge.length;i++){
   const e=net.edge[i],t=base+i,e3=e*3,t3=t*3
   vs[t3]=vs[e3];vs[t3+1]=vs[e3+1]-drop;vs[t3+2]=vs[e3+2]
   ns[t3]=ns[e3];ns[t3+1]=ns[e3+1];ns[t3+2]=ns[e3+2]
   if(land){
    const e4=e*4,t4=t*4
    a[t4]=a[e4];a[t4+1]=a[e4+1];a[t4+2]=a[e4+2];a[t4+3]=a[e4+3]
    b[t4]=b[e4];b[t4+1]=b[e4+1];b[t4+2]=b[e4+2];b[t4+3]=b[e4+3]
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(vs,3))
  geo.setAttribute('normal',new T.BufferAttribute(ns,3))
  geo.setAttribute('surface',new T.BufferAttribute(net.surface??=Float32Array.from({length:count*2},(_,i)=>i%2),2))
  geo.setAttribute('groundA',new T.BufferAttribute(a,4,true))
  geo.setAttribute('groundB',new T.BufferAttribute(b,4,true))
  geo.setIndex(new T.BufferAttribute(net.indices,1))
  geo.computeBoundingSphere()
  const mesh=new T.Mesh(geo,mat)
  if(high< -4)mesh.onAfterRender=uploadedVertices
  if(high< -4)mesh.layers.set(1)
  mesh.position.set(x,0,z);mesh.updateMatrix();mesh.matrixAutoUpdate=false
  mesh.receiveShadow=size<=512
  const canCast=size<=256&&high>=-4
  mesh.castShadow=false
  return {mesh,canCast}
 }
}

// Coarse parents remain live while their children stream. Reusing parent
// tiles for subsequent turns and a discard margin around the player prevents
// a burst of terrain generation when the helm swings back to the shore.
export function coasts(scene,chart,quality,sky,renderer){
 // Double vertices per tile and match the center-distance split ratio so vertex
 // spacing stays slightly finer than before with ~3x fewer terrain draw calls.
 const n=quality==='high'?64:quality==='low'?32:48
 const firepit=new T.Vector4(1e5,1e5,1,0)
 const roads=roadMap(),net=topology(n)
 roads.uniforms.rutWet={value:0}
 const mat=shoreMaterial(firepit,roads,sky),show=landTiles(scene,renderer,n,net,firepit,roads,sky)
 const root=new T.Group()
 root.name='Canadian Shield';root.matrixAutoUpdate=false;root.matrixWorldAutoUpdate=false
 scene.add(root);root.updateMatrixWorld(true)
 // Dug banks have their own topology. The deep floor follows the
 // diver's camera layer. Only these need individual draws.
 const attach=(m,bank=false)=>{
  m.visible=false
  if(!bank&&m.layers.isEnabled(0))return
  root.add(m);m.updateMatrixWorld(true);m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false
 }
 const place=m=>{m.updateMatrix();m.matrixWorldAutoUpdate=true;m.updateMatrixWorld(true);m.matrixWorldAutoUpdate=false}
 const store=new Map(),draw=[]
 let far=12288
 const lod=quality==='high'?.88:quality==='low'?.46:.56
 let cx=Infinity,cz=Infinity,revision=0,budget=0,pending=false,urgent=false,lastVersion=0,spade=false,rush=0,strokes=0
 function visit(x,z,size){
  const dx=Math.max(0,x-cx,cx-x-size),dz=Math.max(0,z-cz,cz-z-size)
  const dist=dx*dx+dz*dz
  if(dist>far*far)return true
  const key=x+':'+z+':'+size
  let tile=store.get(key)
  const edits=size===16?chart.map?.get(square(x,z)):null
  const stamp=edits&&edits.length*16+(chart.map.has(square(x+16,z))?1:0)+(chart.map.has(square(x-16,z))?2:0)+(chart.map.has(square(x,z-16))?4:0)+(chart.map.has(square(x,z+16))?8:0)
  // Ground that has been dug since. What was there stays in sight until the new
  // shape is ready, and what lies underfoot does not wait for its turn.
  if(edits&&(!tile||stamp!==tile.revision)){
   if(performance.now()>(dist<900?strokes:budget)){
    pending=true;if(dist<14400)urgent=true
    if(!tile?.mesh)return false
   }else{
    const bank=tile?.bank||bankGround(chart,mat,x,z),mesh=bank.update(edits)
    if(tile&&!tile.bank&&tile.mesh){root.remove(tile.mesh);tile.mesh.geometry.dispose()}
    if(tile?.bank)place(mesh);else attach(mesh,true)
    tile={bank,mesh,canCast:true,revision:stamp,last:revision};store.set(key,tile)
   }
  }
  if(tile&&tile.job){
   tile.last=revision
   if(performance.now()<=budget){
    const out=tile.job(budget)
    if(out){tile.job=null;tile.mesh=out.mesh;tile.canCast=out.canCast;if(out.mesh)attach(out.mesh)}
   }
   if(tile.job){pending=true;if(dist<14400)urgent=true;return false}
  }
  if(!tile){
   if(performance.now()>budget){pending=true;if(dist<14400)urgent=true;return false}
   const job=shoreTileJob(chart,mat,x,z,size,n,net)
   const out=job(budget)
   if(out){
    tile={mesh:out.mesh,canCast:out.canCast,revision:stamp,last:revision};store.set(key,tile)
    if(out.mesh)attach(out.mesh)
   }else{
    tile={mesh:null,job,canCast:false,revision:stamp,last:revision};store.set(key,tile)
    pending=true;if(dist<14400)urgent=true;return false
   }
  }
  tile.last=revision
  let show=true
  // Only split 32 m leaves down to 16 m when terrain edits exist in that square,
  // or when somebody stands there with a spade: then it is ready before they dig.
  const hasEdit=size===32&&chart.map&&(chart.map.has(square(x,z))||chart.map.has(square(x+16,z))||chart.map.has(square(x,z+16))||chart.map.has(square(x+16,z+16)))||size===32&&spade&&dist<64
  if(size>32&&dist<size*size*lod*lod||hasEdit&&dist<3600){
   const s=size/2,first=draw.length
   // The ground underfoot comes first.
   const u=cx<x+s?0:s,v=cz<z+s?0:s
   const ready=visit(x+u,z+v,s)&&visit(x+s-u,z+v,s)&&visit(x+u,z+s-v,s)&&visit(x+s-u,z+s-v,s)
   // A partially streamed set would fight its parent for depth. Only
   // swap in the children as a complete set, retaining the cached work.
   if(!ready)draw.length=first
   show=!ready
  }
  if(show&&tile.mesh){
   tile.mesh.castShadow=tile.canCast&&dist<25600
   draw.push(tile.mesh)
  }
  return true
 }
 function refresh(x,z,initial=false,up=0,digging=false){
  // Sample the passing shower even when we have just arrived.
  const now=sky.drift.value
  roads.uniforms.rutWet.value=Math.max(sky.rain.value,.8*weatherAt(now-66,x,z).rain,.42*weatherAt(now-132,x,z).rain)
  if(!pending&&chart.version===lastVersion&&spade===digging&&Math.abs(x-cx)+Math.abs(z-cz)<7)return
  if(chart.version!==lastVersion)rush=performance.now()+900
  spade=digging
  roads.update(x,z)
  const camp=chart.camps?.find(c=>Math.abs(c.x-x)<180&&Math.abs(c.z-z)<180)
  if(camp)firepit.set(camp.x,camp.z,Math.cos(camp.facing),Math.sin(camp.facing))
  else firepit.set(1e5,1e5,1,0)
  lastVersion=chart.version;far=12288+Math.min(1,up/1100)*8192
  if(Math.abs(x-cx)+Math.abs(z-cz)>2200)initial=true
  cx=x;cz=z;revision++;pending=false
  const until=performance.now()
  // Somebody is waiting to see what their spade did.
  strokes=until+(initial?240:8)
  budget=until+(initial?240:until<rush?6:urgent?3.5:2)
  urgent=false
  for(const mesh of draw)mesh.visible=false
  draw.length=0
  const span=8192
  const a=Math.floor(x/span),b=Math.floor(z/span)
  visit(a*span,b*span,span)
  for(let i=Math.floor((x-far)/span);i<=Math.floor((x+far)/span);i++)
   for(let j=Math.floor((z-far)/span);j<=Math.floor((z+far)/span);j++)if(i!==a||j!==b)visit(i*span,j*span,span)
  for(const mesh of draw)mesh.visible=true
  show(draw)
  if(!pending||store.size>400){
   const cut=revision-(pending?24:7)
   for(const [key,tile] of store){
    if(tile.last>=cut)continue
    if(tile.mesh){root.remove(tile.mesh);tile.mesh.geometry.dispose()}
    store.delete(key)
   }
  }
 }
 refresh.stats=()=>({pending,chunks:store.size,visible:draw.length})
 return refresh
}
