import {hutFloors} from '../shared/iceRig.js'
import * as T from 'three'
import {cleat,furniture,limit,storeysOf} from '../shared/workshop.js'
import {panelHearths} from '../shared/cookFire.js'
import {buildersOf} from '../shared/stores.js'
import {fittings} from './peoples/fittings.js'
import {Mason} from './portsMason.js'
import {burning} from './flames.js'
import {yard} from './shipwright.js'
import {lookingAt} from './buildRemove.js'
import {furnish} from './furnishings.js'
import {buildGhost} from './buildGhost.js'
import {needSurface} from './surfaces.js'

const brickwork=kind=>kind==='kiln'||kind==='pot'||kind==='still'

// A piece on its own, for the catalogue and the floor plan.
export function model(kind,lit=true,builders,wall=0,piece=null){
 if(brickwork(kind))needSurface('brick')
 const b=new Mason()
 b.style=fittings(builders)
 furnish(b,kind,piece,wall)
 const root=b.finish(yard()),fires=lit?flames(b.fx):[]
 if(fires.length)root.add(burning(fires))
 root.userData.dims=[furniture[kind].w,Math.max(.06,furniture[kind].h),furniture[kind].d]
 return root
}
const flames=fx=>Object.entries(fx).flatMap(([kind,list])=>list.map(([x,y,z,r,h=0])=>[kind,x,y,z,r,h]))
// The halos also feed the lighting map. Upstairs and downstairs share it.
export function roomFires(fx){
 const fires=flames(fx)
 for(const f of fires)if(f[0]==='halo')f[4]*=f[4]>=3.4?.84:.62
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
 const sq=new T.BufferGeometry().setFromPoints([new T.Vector3(-.5,0,-.5),new T.Vector3(.5,0,-.5),new T.Vector3(.5,0,.5),new T.Vector3(-.5,0,.5),new T.Vector3(-.5,0,-.5)])
 const edge=new T.Line(sq,lineMat);edge.renderOrder=87
 const room=new T.Line(sq,roomMat);room.renderOrder=86
 piece.add(pad,edge,front)
 root.add(piece,room)
 root.visible=false
 return {root,piece,pad,edge,front,room,padMat,lineMat,frontMat,holo,mesh:null,kind:''}
}

// Furnishings within a 64 m cell share one Mason batch, rebuilt only when a
// building in that cell enters range or its pieces change.
const CELL=64
function same(a,b){
 if(!a||a.length!==b.length)return false
 for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false
 return true
}
export function drawFurniture(g){
 const scenes=new WeakMap()
 return function draw(scene,camera){
  if(!g.w)return
  if(!scenes.has(scene)){
   const light=scene.userData?.roomLamp||new T.PointLight(0xffbe74,0,12,2),placer=makePlacer()
   light.color.setHex(0xffbe74);light.distance=12
   if(!light.parent)scene.add(light)
   placer.root.userData.mineKeep=true
   scene.add(placer.root)
   scenes.set(scene,{light,placer,cells:new Map(),groups:new Map(),flame:[0,0,0],power:0})
  }
  const st=scenes.get(scene),{light,placer,cells,groups}=st,eye=camera.position
  for(const c of groups.values()){c.list.length=0;c.sig.length=0}
  let nearest=12,hasFlame=false
  const consider=(x,y,z,power)=>{
   const d=Math.hypot(x-eye.x,y-eye.y,z-eye.z)
   if(d<nearest){nearest=d;st.flame[0]=x;st.flame[1]=y;st.flame[2]=z;st.power=power;hasFlame=true}
  }
  // What is being carried to another place has left the one it had.
  const move=g.mode==='survey'&&g.survey.room?.from==='move'?g.survey.room:null,carried=move?.id,hand=move?.home
  for(const b of [...g.w.province.builds,...hutFloors(g.w.province)]){
   const dx=b.x-eye.x,dz=b.z-eye.z
   const mine=Number.isFinite(b.mine)
   if(dx*dx+dz*dz>3600||mine&&Math.abs(b.y-eye.y)>36)continue
   // Built panel fireplaces and fires on any storey cast warm light to see by.
   if(b.done&&dx*dx+dz*dz<256){
    for(const h of panelHearths(b))consider(h.x,h.y+.75,h.z,18)
    for(const s of storeysOf(b))for(const f of s.furniture||[]){
     if(brickwork(f.kind))needSurface('brick')
     if(f.kind==='brazen')consider(f.x,s.y+1.05,f.z,15)
     else if(f.kind==='pot')consider(f.x,s.y+.95,f.z,11)
     else if(furniture[f.kind].group==='Lighting')consider(f.x,s.y+1.28,f.z,7)
    }
   }
   const list=carried?b.furniture?.filter(f=>f.id!==carried||b.id!==hand):b.furniture;if(!list?.length)continue
   // A surface cell can share its map square with several galleries.
   const ci=Math.floor(b.x/CELL),cj=Math.floor(b.z/CELL),key=ci+8192*cj
   const ck=mine?key+'/'+Math.floor(b.y/8):key
   let gr=groups.get(ck)
   if(!gr)groups.set(ck,gr={cx:(ci+.5)*CELL,cz:(cj+.5)*CELL,list:[],sig:[]})
   const lift=b.y+(b.joinery?.floor?.032:.004)
   gr.list.push(b);gr.sig.push(b.id,lift,list.length,buildersOf(g.w.province,b))
   for(const f of list)gr.sig.push(f.kind,f.x,f.z,f.r,f.hung,f.rise,cleat(b,f))
  }
  let built=0
  const start=performance.now()
  for(const [ck,gr] of groups){
   if(!gr.list.length)continue
   let cell=cells.get(ck)
   if(!same(cell?.sig,gr.sig)){
    if(built&&performance.now()-start>=1.5)continue
    built++
    if(cell){scene.remove(cell.root);release(cell.root)}
    const m=new Mason()
    for(const b of gr.list){
     const lift=b.y+(b.joinery?.floor?.032:.004)
     m.style=fittings(buildersOf(g.w.province,b))
     for(const f of b.furniture)if(!(carried&&f.id===carried&&b.id===hand))furnish(m.at(f.x-gr.cx,lift,f.z-gr.cz,f.r*Math.PI/2),f.kind,f,cleat(b,f))
    }
    const root=m.finish(yard()),fires=roomFires(m.fx)
    if(fires.length)root.add(burning(fires))
    root.userData.mineKeep=Number.isFinite(gr.list[0].mine)
    root.name='Furniture';root.position.set(gr.cx,0,gr.cz);root.updateMatrixWorld(true)
    root.matrixAutoUpdate=false;for(const o of root.children)if(o.name!=='Goods')o.traverse(q=>{q.matrixAutoUpdate=false;q.matrixWorldAutoUpdate=false})
    scene.add(root);cells.set(ck,{root,sig:gr.sig.slice()})
   }
  }
  for(const [ck,cell] of cells)if(!groups.get(ck)?.list.length){scene.remove(cell.root);release(cell.root);cells.delete(ck)}
  if(hasFlame){
   light.position.set(st.flame[0],st.flame[1],st.flame[2])
   const flicker=1+.06*Math.sin(10*g.clock)+.03*Math.cos(23*g.clock)
   const fade=1-nearest/12,dark=1-.62*(g.day??0)
   const mapOff=g.lamps?.lit(st.flame[0],st.flame[1],st.flame[2])?1-.55*g.lamps.dark:1
   light.intensity=st.power*flicker*dark*fade*mapOff
  }else light.intensity=0
  const p=(g.mode==='survey'||g.fit?.on)&&!g.survey.palette&&!lookingAt(g.survey)?g.survey.room:null
  if(p&&p.base){
   const b=p.base,lift=b.y+(p.rise||0)+(b.joinery?.floor?.032:.004),spec=furniture[p.kind]
   const builders=buildersOf(g.w.province,b)
   const wall=cleat(b,p)
   if(placer.kind!==p.kind||placer.builders!==builders||placer.wall!==wall||placer.hung!==p.hung){
    placer.hung=p.hung
    placer.wall=wall
    placer.builders=builders
    if(placer.mesh){placer.piece.remove(placer.mesh);release(placer.mesh)}
    placer.mesh=model(p.kind,false,builders,wall,p.hung?{hung:true}:null)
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
   const ship=g.rooms.hull();placer.root.matrixAutoUpdate=false;if(ship)placer.root.matrix.copy(ship.matrixWorld);else placer.root.matrix.identity();placer.root.matrixWorldNeedsUpdate=true
   // Over something that stands there only the outline is shown, and not two things in one.
   placer.mesh.visible=p.error!=='Another piece is in the way'
   placer.room.visible=!b.weather
   const span=limit(b)*2
   if(b.runBelow&&p.bay){
    const [l,r,a,d]=p.bay
    placer.room.scale.set(r-l,1,d-a);placer.room.position.set((l+r)/2,lift+.024,(a+d)/2)
   }else{
    placer.room.scale.set(span,1,span);placer.room.position.set(b.x,lift+.024,b.z)
   }
   placer.room.rotation.y=b.r*Math.PI/2
   placer.root.visible=p.error!=='Already fitted'
  }else{
   placer.root.visible=false
   if(placer.mesh){placer.piece.remove(placer.mesh);release(placer.mesh);placer.mesh=null;placer.kind=''}
  }
 }
}
