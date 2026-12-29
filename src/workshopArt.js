import * as T from 'three'
import {furniture,limit} from '../shared/workshop.js'
import {Mason} from './portsMason.js'
import {burning} from './flames.js'
import {yard} from './shipwright.js'
import {furnish} from './furnishings.js'
import {buildGhost} from './buildGhost.js'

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
// The halos also feed the lighting map. Upstairs and downstairs share it.
export function roomFires(fx){
 const fires=flames(fx)
 for(const f of fires)if(f[0]==='halo')f[4]*=.62
 return fires
}
export function release(root){
 root.traverse(m=>{if(m.isMesh&&!m.isGoods&&!m.geometry.userData?.shared)m.geometry.dispose()})
 for(const m of [...root.children])m.release?.()
}

function makePlacer(){
 const root=new T.Group(),piece=new T.Group(),holo=buildGhost()
 const padMat=new T.MeshBasicMaterial({color:0x67ffe1,transparent:true,opacity:.32,depthWrite:false})
 const lineMat=new T.LineBasicMaterial({color:0x83ffcc,transparent:true,opacity:.92,depthTest:false,depthWrite:false})
 const frontMat=new T.MeshBasicMaterial({color:0x83ffcc,transparent:true,opacity:.9,depthTest:false,depthWrite:false})
 const roomMat=new T.LineBasicMaterial({color:0xffcd74,transparent:true,opacity:.78,depthTest:false,depthWrite:false})
 const unit=new T.BoxGeometry(1,.024,1)
 const pad=new T.Mesh(unit,padMat);pad.renderOrder=85
 const front=new T.Mesh(new T.BoxGeometry(.26,.032,.08),frontMat);front.renderOrder=88
 const sq=new T.BufferGeometry().setFromPoints([new T.Vector3(-.5,0,-.5),new T.Vector3(.5,0,-.5),new T.Vector3(.5,0,.5),new T.Vector3(-.5,0,.5)])
 const edge=new T.LineLoop(sq,lineMat);edge.renderOrder=87
 const room=new T.LineLoop(sq,roomMat);room.renderOrder=86
 piece.add(pad,edge,front)
 root.add(piece,room)
 root.visible=false
 return {root,piece,pad,edge,front,room,padMat,lineMat,frontMat,holo,mesh:null,kind:''}
}

// Everything a crew has put in one building is a single object, made again
// when they move something.
export function drawFurniture(g,aim){
 const scenes=new WeakMap()
 return function draw(scene,camera){
  if(!g.w)return
  if(!scenes.has(scene)){
   const light=new T.PointLight(0xffd6a2,0,5,2),placer=makePlacer()
   scene.add(light,placer.root)
   scenes.set(scene,{light,rooms:new Map(),placer})
  }
  const {light,rooms,placer}=scenes.get(scene),eye=camera.position,keep=new Set()
  let nearest=10,flame
  for(const b of g.w.province.builds){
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
    const root=m.finish(yard()),fires=roomFires(m.fx)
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
  light.intensity=flame?(1.9+.1*Math.sin(8*g.clock))*(1-.65*(g.day??0))*(1-nearest/10):0
  const p=aim?.(camera)
  if(p&&p.base){
   const b=p.base,lift=b.y+(b.joinery?.floor?.032:.004),spec=furniture[p.kind]
   if(placer.kind!==p.kind){
    if(placer.mesh){placer.piece.remove(placer.mesh);release(placer.mesh)}
    placer.mesh=model(p.kind,false)
    placer.holo.apply(placer.mesh)
    placer.piece.add(placer.mesh)
    placer.kind=p.kind
   }
   placer.holo.set({x:p.x,y:lift,z:p.z},p.error)
   const color=p.error?0xff6e56:0x67ffe1
   placer.padMat.color.setHex(color)
   placer.lineMat.color.setHex(p.error?0xff7a63:0x83ffcc)
   placer.frontMat.color.setHex(p.error?0xff7a63:0x83ffcc)
   placer.pad.scale.set(spec.w,1,spec.d);placer.pad.position.set(0,.018,0)
   placer.edge.scale.set(spec.w+.04,1,spec.d+.04);placer.edge.position.set(0,.032,0)
   placer.front.position.set(0,.036,spec.d/2+.07)
   placer.piece.position.set(p.x,lift,p.z);placer.piece.rotation.y=p.r*Math.PI/2
   const span=limit(b)*2
   placer.room.scale.set(span,1,span);placer.room.position.set(b.x,lift+.024,b.z);placer.room.rotation.y=b.r*Math.PI/2
   placer.root.visible=true
  }else{
   placer.root.visible=false
   if(placer.mesh){placer.piece.remove(placer.mesh);release(placer.mesh);placer.mesh=null;placer.kind=''}
  }
 }
}
