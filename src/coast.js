import {flameOf} from '../shared/torches.js'
import {uniform} from 'three/tsl'
import {atTitle} from './landing.js'
import {uploadedVertices} from './webgpu/staticBuffers.js'
import {weatherAt} from '../shared/skies.js'
import {roadMap} from './roads.js'
import * as T from 'three/webgpu'
import {mineRock,shaftSky} from './webgpu/mineRock.js'
import {bankGround,bankOrigin,bankGeometry,landingBanks} from './bank.js'
import {shoreGrid} from './shoreGrid.js'
import {square,bandHeight} from '../shared/lakeside.js'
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

// The player can dig while a tile is being made. Take the heights here,
// then send the remaining work to the same worker throughout the voyage.
function coastBuilder(land,n,edge){
 if(!land?.snapshot||typeof Worker==='undefined')return
 const waiting=new Map()
 let worker,ready=false,serial=0
 function stop(){
  worker?.terminate()
  land.onStamp=land.onSheet=land.onDrop=land.onWoods=land.onNoWoods=null
  ready=false
  for(const request of waiting.values())request.failed=true
  waiting.clear()
 }
 try{
  worker=new Worker(new URL('./coastWorker.js',import.meta.url),{type:'module'})
  worker.onerror=worker.onmessageerror=stop
  worker.onmessage=({data})=>{
   if(data.ready){ready=true;return}
   waiting.get(data.id).mesh=data.mesh
   waiting.delete(data.id)
  }
  worker.postMessage({survey:land.snapshot(),n,edge})
  land.onSheet=sheet=>worker.postMessage({sheet})
  land.onDrop=drop=>worker.postMessage({drop})
  land.onWoods=woods=>worker.postMessage({woods})
  land.onNoWoods=noWoods=>worker.postMessage({noWoods})
  land.onStamp=(tx,ty,w,h,c,f,tile)=>worker.postMessage({tile:[tx,ty,w,h,c.slice(),f.slice(),tile]})
 }catch{stop()}
 const send=grid=>{
  if(!ready||waiting.size>=8)return
  const id=++serial,request={sent:performance.now()}
  // Keep the small height grid until the reply so a failed worker can
  // finish on the same budget as the first tiles at startup.
  worker.postMessage({id,...grid})
  waiting.set(id,request)
  return request
 }
 send.queued=()=>waiting.size
 send.dispose=stop
 return send
}

function shoreTileJob(chart,mat,x,z,size,n,net,send){
 const step=size/n,m=n+3,count=(n+1)**2+net.edge.length
 const samples=new Float32Array(m*m)
 const near=step<=8,land=(chart.source||chart).country
 let high=-Infinity,j=-1,build,request,shore
 return function work(until){
  if(request&&!request.failed){
   if(request.mesh)return {mesh:request.mesh,canCast:size<=256}
   // A silent worker must never hold the loading screen indefinitely.
   if(performance.now()-request.sent<1500)return null
   request.failed=true
  }
  if(land)land.coarse=step>2
  try{
   for(;j<=n+1;j++){
    let k=(j+1)*m
    const v=z+step*j
    for(let i=-1;i<=n+1;i++,k++){
     const h=near?chart.height(x+step*i,v):chart.fast(x+step*i,v)
     if(h>high)high=h
     samples[k]=h
     // The worker knows the soils but not the lake outline. The last
     // height lookup already measured this point against that outline.
     if(near&&h<7&&land?.lastEdge<28){
      shore??=new Uint8Array(m*m)
      shore[k]=Math.round((28-land.lastEdge)*8)
     }
    }
    if(((j+1)&3)===3&&j<n+1&&performance.now()>until){j++;return null}
   }
   const deep=high< -4
   if(deep&&size>32)return {mesh:null,canCast:false}
   if(!build){
    const grid={samples,shore,x,z,size,deep}
    if(!deep&&!request&&send){
     request=send(grid)
     if(request)return null
    }
    build=shoreGrid(land,n,net.edge,grid)
   }
   const out=build(until)
   if(!out)return null
   if(!deep)return {mesh:out,canCast:size<=256}
   const {vs,ns,a,b}=out,geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(vs,3))
   geo.setAttribute('normal',new T.BufferAttribute(ns,3))
   geo.setAttribute('surface',new T.BufferAttribute(net.surface??=Float32Array.from({length:count*2},(_,i)=>i%2),2))
   geo.setAttribute('groundA',new T.BufferAttribute(a,4,true))
   geo.setAttribute('groundB',new T.BufferAttribute(b,4,true))
   geo.setIndex(new T.BufferAttribute(net.indices,1))
   geo.computeBoundingSphere()
   const mesh=new T.Mesh(geo,mat)
   mesh.onAfterRender=uploadedVertices
   mesh.layers.set(1)
   mesh.position.set(x,0,z);mesh.updateMatrix();mesh.matrixAutoUpdate=false
   mesh.receiveShadow=true
   return {mesh,canCast:false}
  }finally{if(land)land.coarse=false}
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
 const stride=new T.Vector2()
 roads.uniforms.stride={value:stride}
 let pastX,pastZ
 const mat=mineRock(shoreMaterial(firepit,roads,sky),null,undefined,false),show=landTiles(scene,renderer,n,net,firepit,roads,sky)
 // A reverse face is the inside of solid rock. Keep it opaque even
 // while the next stroke or a change of stance moves the eye.
 const lights=Array.from({length:8},()=>new T.Vector4()),skyEnd=shaftSky()
 const sight=uniform(0)
 const dug=mineRock(shoreMaterial(firepit,roads,sky),null,sight),rock=mineRock(null,lights,sight)
 const send=coastBuilder((chart.source||chart).country,n,net.edge)
 const root=new T.Group()
 root.userData.mineKeep=true
 // Empty layouts wait for idle time after landing. A single point
 // indexed three times prepares the bank in the first opaque pass
 // without drawing a pixel. The first stroke can be underfoot.
 const layout=bankGeometry(new Float32Array(3),new Float32Array(3),new Float32Array(2),new Uint8Array(4),new Uint8Array(4),[0,0,0])
 const sample=new T.Mesh(layout,dug)
 sample.frustumCulled=false;sample.castShadow=sample.receiveShadow=true
 sample.onAfterRender=(r,s,c)=>{if(r.late?.on&&!r.late.all&&!c.sunEye&&!r._compilationPromises)sample.visible=false}
 root.add(sample)
 // Where the loaded stone ends, a long dark shaft must disappear
 // into shadow before it can reach the clear colour of the sky.
 const dark=new T.Mesh(new T.SphereGeometry(39,16,12),skyEnd.mat)
 dark.visible=false;root.add(dark)
 root.name='Canadian Shield';root.matrixAutoUpdate=false;root.matrixWorldAutoUpdate=false
 scene.add(root);root.updateMatrixWorld(true)
 // Dug banks have their own topology. The deep floor follows the
 // diver's camera layer. Only these need individual draws.
 const attach=m=>{
  m.visible=false
  if(!m.isObject3D)return
  root.add(m);m.updateMatrixWorld(true);m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false
 }
 const place=m=>{m.updateMatrix();m.matrixWorldAutoUpdate=true;m.updateMatrixWorld(true);m.matrixWorldAutoUpdate=false}
 const store=new Map(),draw=[]
 let arriving
 let far=12288,stream
 const lod=quality==='high'?.88:quality==='low'?.46:.56
 const edge=quality==='high'?1.35:quality==='low'?1.6:1.7,close=quality==='high'?18:quality==='low'?14:20
 let cx=Infinity,cz=Infinity,revision=0,budget=0,pending=false,urgent=false,lastVersion=0,spade=false,rush=0,strokes=0
 const span=8192
 // Laser ground that arrives after a tile was built over the old chart
 // has it built again. The old one stays in sight until then.
 const country=(chart.source||chart).country,arrived=[]
 if(country)country.onInland=sheet=>arrived.push(sheet)
 function renew(){
  const under=(x,z,size)=>arrived.some(s=>x<=s.x+2320&&x+size>=s.x-16&&z<=s.z+2320&&z+size>=s.z-16)
  for(const [key,tile] of store){
   const [x,z,size]=key.split(':').map(Number)
   if(!under(x,z,size))continue
   if(tile.bank){root.remove(tile.mesh);tile.bank.dispose();store.delete(key);continue}
   tile.renew=null;tile.sharp=undefined
   if(tile.job)tile.job=shoreTileJob(chart,mat,x,z,size,n,net,stream)
   else tile.stale=true
  }
  for(const key of relief.keys()){
   const [x,z]=key.split(':').map(Number)
   if(under(x,z,span))relief.delete(key)
  }
  arrived.length=0
  pending=true
 }
 // A jump can outrun even the outer ring. Stretch a 16 by 16 survey
 // across the ordinary lattice until the worker supplies the full grid.
 // Soil and slope still come from the same survey as the final surface.
 const relief=new Map(),small=topology(16)
 function outline(x,z){
  const key=x+':'+z
  if(relief.has(key))return relief.get(key)
  const {mesh}=shoreTileJob(chart,mat,x,z,span,16,small,null)(Infinity)
  if(mesh){
   const packed=new Uint32Array(((n+1)**2+net.edge.length)*4)
   const src=mesh.packed,heights=new Float32Array(src.buffer),out=new Float32Array(packed.buffer)
   for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    const u=i*16/n,v=j*16/n,a=Math.min(15,Math.floor(u)),b=Math.min(15,Math.floor(v))
    const k=4*(j*(n+1)+i),p=4*(b*17+a),q=4*(Math.round(v)*17+Math.round(u))
    const l=heights[p]+(heights[p+4]-heights[p])*(u-a)
    const r=heights[p+68]+(heights[p+72]-heights[p+68])*(u-a)
    out[k]=l+(r-l)*(v-b)
    packed[k+1]=src[q+1];packed[k+2]=src[q+2];packed[k+3]=src[q+3]
   }
   for(let i=0;i<net.edge.length;i++){
    const k=((n+1)**2+i)*4,p=net.edge[i]*4
    packed.copyWithin(k,p,p+4);out[k]-=58
   }
   mesh.packed=packed
  }
  relief.set(key,mesh)
  return mesh
 }
 let eyeX,eyeZ,altitude=0
 function freshen(tile,x,z,size){
  if(performance.now()>budget){pending=true;return}
  tile.renew??=shoreTileJob(chart,mat,x,z,size,n,net,stream)
  const out=tile.renew(budget)
  if(!out){pending=true;return}
  if(tile.mesh?.isObject3D){root.remove(tile.mesh);tile.mesh.geometry.dispose()}
  tile.mesh=out.mesh;tile.canCast=out.canCast;tile.renew=null;tile.stale=false
  if(out.mesh)attach(out.mesh)
 }
 function visit(x,z,size){
  const dx=Math.max(0,x-cx,cx-x-size),dz=Math.max(0,z-cz,cz-z-size)
  const dist=dx*dx+dz*dz
  const key=x+':'+z+':'+size
  let tile=store.get(key)
  const edits=size===16?chart.map?.get(square(x,z)):null
  if(!edits&&tile?.bank){
   root.remove(tile.mesh);tile.bank.dispose();store.delete(key);tile=null
  }
  const stamp=edits&&edits.length*16+(chart.map.has(square(x+16,z))?1:0)+(chart.map.has(square(x-16,z))?2:0)+(chart.map.has(square(x,z-16))?4:0)+(chart.map.has(square(x,z+16))?8:0)
  // Ground that has been dug since. What was there stays in sight until the new
  // shape is ready, and what lies underfoot does not wait for its turn.
  if(edits&&(!tile||stamp!==tile.revision||tile.layer!==layer||tile.below!==below)){
   if(performance.now()>(dist<900?strokes:budget)){
    pending=true;if(dist<14400)urgent=true
    if(!tile?.mesh||arriving?.has(square(x,z)))return false
   }else{
    const bank=tile?.bank||bankGround(chart,dug,x,z,origin,rock),mesh=bank.update(edits,layer,below)
    if(!tile?.bank&&tile?.mesh?.geometry){root.remove(tile.mesh);tile.mesh.geometry.dispose()}
    if(tile?.bank)place(mesh);else attach(mesh)
    tile={bank,mesh,layer,below,canCast:true,revision:stamp,last:revision};store.set(key,tile)
   }
  }
  if(tile?.job){
   if(tile.last===revision)return false
   tile.last=revision
   if(performance.now()<=budget){
    const out=tile.job(budget)
    if(out){tile.job=null;tile.mesh=out.mesh;tile.canCast=out.canCast;if(out.mesh)attach(out.mesh)}
   }
   if(tile.job){pending=true;if(dist<14400)urgent=true;return false}
  }
  if(!tile){
   if(performance.now()>budget){pending=true;if(dist<14400)urgent=true;return false}
   const job=shoreTileJob(chart,mat,x,z,size,n,net,stream)
   const out=job(budget)
   if(out){
    tile={mesh:out.mesh,canCast:out.canCast,revision:stamp,last:revision};store.set(key,tile)
    if(out.mesh)attach(out.mesh)
   }else{
    tile={mesh:null,job,canCast:false,revision:stamp,last:revision};store.set(key,tile)
    pending=true;if(dist<14400)urgent=true;return false
   }
  }
  if(tile.stale&&!tile.bank)freshen(tile,x,z,size)
  tile.last=revision
  tile.distance=dist
  return tile
 }
 // The four calls above a split already checked the jobs and edits.
 // Keep their tiles in hand instead of looking them up a second time.
 function select(tile,x,z,size){
  const ax=Math.max(0,x-eyeX,eyeX-x-size),az=Math.max(0,z-eyeZ,eyeZ-z-size)
  if(ax*ax+az*az>far*far)return
  const dist=tile.distance
  // Only split 32 m leaves down to 16 m when terrain edits exist in that square,
  // or when somebody stands there with a spade: then it is ready before they dig.
  const hasEdit=size===32&&chart.map&&(chart.map.has(square(x,z))||chart.map.has(square(x+16,z))||chart.map.has(square(x,z+16))||chart.map.has(square(x+16,z+16)))||size===32&&spade&&dist<64
  // Walls and ledges keep their edges further out, and near by they are
  // drawn every quarter of a metre.
  tile.sharp??=size<=128&&!!country?.ragged?.(x,z,size)
  const reach=size*lod*(tile.sharp?edge:1),near=dist+altitude*altitude
  if(size>32&&near<reach*reach||size===32&&tile.sharp&&near<close*close||hasEdit&&dist<3600){
   const s=size/2
   const u=cx<x+s?0:s,v=cz<z+s?0:s
   // A deeper subtree cannot draw until its three neighbours exist.
   // Complete that level before spending any more of the frame on it.
   const a=visit(x+u,z+v,s),b=visit(x+s-u,z+v,s)
   const c=visit(x+u,z+s-v,s),d=visit(x+s-u,z+s-v,s)
   if(a&&b&&c&&d){
    select(a,x+u,z+v,s)
    select(b,x+s-u,z+v,s)
    select(c,x+u,z+s-v,s)
    select(d,x+s-u,z+s-v,s)
    return
   }
  }
  if(tile.mesh){
   if(tile.bank)arriving?.delete(square(x,z))
   tile.mesh.castShadow=tile.canCast&&dist<1440000
   if(!tile.bank||!draw.includes(tile.mesh))draw.push(tile.mesh)
  }
 }
 // Parents and their siblings can still be in flight after a landing.
 // Never depend on the surface quadtree for the walls around the eye.
 let below=false,layer=0,origin=bankOrigin(0,0)
 function banks(x,z,radius){
  const X=Math.floor(x/16)*16,Z=Math.floor(z/16)*16
  for(let r=0;r<=Math.ceil(radius/16);r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
   if(Math.max(Math.abs(i),Math.abs(j))!==r)continue
   const u=X+i*16,v=Z+j*16
   if(!chart.map.has(square(u,v)))continue
   const d=Math.hypot(Math.max(0,u-x,x-u-16),Math.max(0,v-z,z-v-16))
   if(d>radius)continue
   const m=visit(u,v,16)?.mesh
   if(m&&!draw.includes(m))draw.push(m)
  }
 }
 function refresh(x,z,initial=false,up=0,digging=false,approach=null,mine=false,bow=null){
  // Travel between frames, even when no tile needs refreshing. The tiles below
  // measure from the last time they were laid out, which is another place.
  if(pastX!==undefined)stride.set(Math.abs(x-pastX),Math.abs(z-pastZ))
  pastX=x;pastZ=z
  // Sample the passing shower even when we have just arrived.
  const now=sky.drift.value
  roads.uniforms.rutWet.value=Math.max(sky.rain.value,.8*weatherAt(now-66,x,z).rain,.42*weatherAt(now-132,x,z).rain)
  const tx=approach?.x??x,tz=approach?.z??z
  if(arrived.length)renew()
  const height=approach?0:Math.max(0,up-chart.fast(x,z)-30)
  const next=chart.map?.size?Math.floor(up/bandHeight):0
  if(mine!==below||layer!==next){pending=true;below=mine;layer=next}
  // A step from a gallery to its shaft need not change any tiles.
  // Keep the aperture current even when the terrain can be reused.
  if(mine){
   dark.position.set(x,up,z)
   const {hole}=skyEnd
   hole.w=0
   // Only light the top of a shaft open all the way to its collar.
   if(up< -36)for(const e of chart.map.get(square(x,z))||[]){
    if(!e.box||Math.abs(e.x-x)>e.box||Math.abs(e.z-z)>e.box||e.hi<up||e.lo>up)continue
    const rim=chart.source.height(e.x,e.z)
    if(rim>0&&chart.height(e.x,e.z)<up)hole.set(e.x,rim,e.z,e.box)
    break
   }
  }
  if(!pending&&chart.version===lastVersion&&spade===digging&&Math.abs(tx-cx)+Math.abs(tz-cz)+Math.abs(height-altitude)+Math.abs(x-eyeX)+Math.abs(z-eyeZ)<7)return show.align()
  if(chart.version!==lastVersion)rush=performance.now()+900
  spade=digging
  roads.update(x,z)
  const camp=chart.camps?.find(c=>Math.abs(c.x-x)<180&&Math.abs(c.z-z)<180)
  if(camp)firepit.set(camp.x,camp.z,Math.cos(camp.facing),Math.sin(camp.facing))
  else firepit.set(1e5,1e5,1,0)
  lastVersion=chart.version;far=12288+Math.min(1,up/1100)*8192
  // A long jump during play still has to fit in a frame. Keep streaming
  // from the coarse outline. Only an explicit first draw may block.
  eyeX=x;eyeZ=z;cx=tx;cz=tz;altitude=height;revision++;pending=false
  const until=performance.now()
  // Somebody is waiting to see what their spade did.
  const preview=atTitle(),allowance=preview?2:renderer?.late?.people?12:240
  strokes=until+(initial?allowance:8)
  stream=initial&&!preview?null:send
  budget=until+(initial||preview?allowance:until<rush?6:urgent?3.5:2)
  urgent=false
  for(const mesh of draw)mesh.visible=false
  draw.length=0
  // Stay close enough for sub-millimetre vertices.
  if(chart.map?.size&&Math.max(Math.abs(cx-origin.x),Math.abs(cz-origin.z))>1152){
   origin=bankOrigin(cx,cz)
   for(const [key,tile] of store)if(tile.bank){
    root.remove(tile.mesh);tile.bank.dispose();store.delete(key)
   }
  }
  if(chart.map?.has(square(x,z))&&up<chart.source.height(x,z)+.3){
   const deadline=strokes
   strokes=Infinity
   banks(x,z,7)
   strokes=deadline
  }
  dark.visible=mine
  arriving=null
  refresh.waitingForBanks=false
  if(mine){
   banks(x,z,64)
   for(const mesh of draw)mesh.visible=true
   // A long passage may cross hundreds of banks without a surface refresh.
   for(const [key,tile] of store)if(tile.bank&&tile.last<revision-7){
    root.remove(tile.mesh);tile.bank.dispose();store.delete(key)
   }
   return
  }
  // A bank drawn underneath a coarse ancestor still has a lid on it.
  // Count only the leaves actually selected in place of those parents.
  if(renderer.late?.people&&!preview&&!approach&&!height&&chart.map?.size){
   const end=budget
   budget=Math.max(budget,strokes)
   arriving=landingBanks(chart.map,x,z,span,visit)
   budget=end
  }
  // Finish the skyline before spending a frame under one tree. The
  // outer ring has a whole tile of travel in which to arrive. Keep these
  // coarse grids for the return trip, even after their children retire.
  const visible=[],ring=[]
  for(let i=Math.floor((x-far)/span)-1;i<=Math.floor((x+far)/span)+1;i++){
   for(let j=Math.floor((z-far)/span)-1;j<=Math.floor((z+far)/span)+1;j++){
    const u=i*span,v=j*span
    const r=Math.hypot(Math.max(0,u-x,x-u-span),Math.max(0,v-z,z-v-span))
    if(r>far+span)continue
    const list=r<=far?visible:ring
    list.push({u,v,d:Math.hypot(Math.max(0,u-cx,cx-u-span),Math.max(0,v-cz,cz-v-span))})
   }
  }
  visible.sort((a,b)=>a.d-b.d)
  for(const p of visible)p.ready=visit(p.u,p.v,span)
  // Don't wait for the worker to finish each parent before sending
  // the next child. All eight requests can serve the same landing.
  if(approach){
   for(let s=span/2;s>=32;s/=2)visit(Math.floor(cx/s)*s,Math.floor(cz/s)*s,s)
   for(let s=span/2;s>=32;s/=2){
    const u=Math.floor(cx/(2*s))*2*s,v=Math.floor(cz/(2*s))*2*s
    visit(u,v,s);visit(u+s,v,s)
    visit(u,v+s,s);visit(u+s,v+s,s)
   }
  }
  // Keep the near tiles under the camera and request their successors
  // before crossing a tile boundary at speed.
  if(bow&&!approach){
   const dx=bow.x-x,dz=bow.z-z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/32))
   // A parent needs all four children. Only visit a sibling group
   // when the course has entered it. Stop at the first shared ancestor.
   const prepare=(u,v,pu,pv)=>{
    for(let s=32;s<span;s*=2){
     const a=Math.floor(u/(2*s))*2*s,b=Math.floor(v/(2*s))*2*s
     if(pu>=a&&pu<a+2*s&&pv>=b&&pv<b+2*s)break
     visit(a,b,s);visit(a+s,b,s);visit(a,b+s,s);visit(a+s,b+s,s)
    }
   }
   // A dock may be to one side of the keel. Include the nearest
   // landing on this heading in distance order, within the same budget.
   let near=Infinity,port
   for(const p of chart.ports||[]){
    const u=p.landX-x,v=p.landZ-z,d=u*u+v*v
    if(d>=near||d>dx*dx+dz*dz||u*dx+v*dz<=0)continue
    if((u*dz-v*dx)**2>180**2*(dx*dx+dz*dz))continue
    port=p;near=d
   }
   for(let i=0;i<=n&&performance.now()<budget;i++){
    if(port&&near<=i*i*1024){prepare(port.landX,port.landZ);port=null}
    const u=x+dx*i/n,v=z+dz*i/n
    prepare(u,v,i?u-dx/n:undefined,i?v-dz/n:undefined)
   }
  }
  for(const {u,v,ready} of visible){
   if(ready){
    relief.delete(u+':'+v)
    select(ready,u,v,span)
   }else if(!preview&&!renderer.late?.all){
    const mesh=outline(u,v)
    if(mesh)draw.push(mesh)
   }
  }
  if(!initial&&up>60){
   for(const {u,v} of ring)visit(u,v,span)
  }
  for(const mesh of draw)mesh.visible=true
  show(draw)
  refresh.waitingForBanks=!!arriving?.size
  if(approach||!pending||store.size>400){
   const cut=revision-(pending?24:7)
   for(const [key,tile] of store){
    if(key.endsWith(':'+span))continue
    // A turn can leave an unfinished branch far behind the new one.
    if(tile.last>=cut&&(!tile.job||tile.last===revision))continue
    if(tile.bank){root.remove(tile.mesh);tile.bank.dispose()}
    else if(tile.mesh?.geometry){root.remove(tile.mesh);tile.mesh.geometry.dispose()}
    store.delete(key)
   }
  }
 }
 let darkSince,lastLit
 const glows=new Map()
 refresh.light=(lamp,builds,eye,now,wick,time)=>{
  if(lastLit===undefined||now-lastLit>.3)darkSince=now
  lastLit=now
  lights[0].set(lamp.position.x,lamp.position.y,lamp.position.z,lamp.intensity*.32)
  let i=1,lit=lamp.intensity>0
  const list=[],dt=Math.min(.1,Math.max(0,now-(add.at??now)));add.at=now
  // The nearest seven lights of a gallery reach its rock. One round a bend
  // still lights the wall this side of it, so it fades out and never blinks.
  function add(x,y,z,power=10,far=14){
   const dx=x-eye.x,dy=y-eye.y,dz=z-eye.z,d=Math.hypot(dx,dy,dz)
   if(d<far)list.push({x,y,z,power,d,dx,dy,dz})
  }
  if(wick)add(wick.x,wick.y,wick.z,4.6)
  for(const b of builds){
   if(!b.done||Math.abs(b.y-eye.y)>30||Math.abs(b.x-eye.x)>31||Math.abs(b.z-eye.z)>31)continue
   if(b.kind==='lamp')add(b.x,b.y+1.89,b.z,10,30)
   if(b.kind==='torch'&&!(b.doused>time)){const f=flameOf(b);add(f.x,f.y,f.z,11+Math.sin(now*9+b.id)*.5+Math.sin(now*23+b.id*3)*.35,30)}
   if(b.furniture)for(const f of b.furniture)if(f.kind==='lamp')add(f.x,b.y+1.22,f.z)
  }
  list.sort((a,b)=>a.d-b.d)
  for(const l of list){
   const key=l.x.toFixed(1)+l.y.toFixed(1)+l.z.toFixed(1);let o=glows.get(key)
   if(!o)glows.set(key,o={k:0,due:0})
   if(now>=o.due||now<o.seen){o.due=now+.2+l.d*.01;o.open=l.d<9||!chart.ray(eye,{x:l.dx,y:l.dy,z:l.dz},l.d-.35)}
   const fresh=!(now-o.seen<1);o.seen=now
   const want=o.open&&i<lights.length?1:0;o.k=fresh?want:o.k+(want-o.k)*(1-Math.exp(-6*dt))
   if(o.k<.01||i===lights.length)continue
   if(l.d<7)lit=true
   lights[i++].set(l.x,l.y,l.z,l.power*o.k)
  }
  if(glows.size>60)for(const [k,o] of glows)if(now-o.seen>5)glows.delete(k)
  if(lit)darkSince=now
  const underground=T.MathUtils.smoothstep(chart.source.height(eye.x,eye.z)-eye.y,.2,2.25)
  sight.value=underground*Math.max(0,Math.min(1,(now-darkSince-1.4)/3))
  for(;i<lights.length;i++)lights[i].w=0
  return underground
 }
 refresh.dispose=send?.dispose
 if(import.meta.env?.VITE_DIAG)refresh.resolution=(x,z)=>{
  for(let n=32;n<=span;n*=2){
   const t=store.get(Math.floor(x/n)*n+':'+Math.floor(z/n)*n+':'+n)
   if(t&&!t.job&&!t.stale)return n
  }
  return null
 }
 refresh.stats=()=>({pending,chunks:store.size,visible:draw.length,workers:send?.queued()||0,banks:arriving?.size||0})
 return refresh
}
