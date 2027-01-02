// City masonry shares the harbour stage, lamps and market stock. Batches
// have local origins so that small copper fittings survive a long voyage.
import * as T from 'three'
import {anchorCivic,anchorSeats,hillMill,wardReserved} from '../../shared/anchorWards.js'
import {otherCivic} from '../../shared/otherWards.js'
import {lotById,lotCleared,lotExcluded,lotRevision} from '../../shared/lots.js'
import {districtAt} from '../../shared/lotDistricts.js'
import {lotBase} from '../../shared/lotPlan.js'
import {roadAt,spans} from '../../shared/roads.js'
import {stallsOpen} from '../../shared/attend.js'
import {Mason,pigments} from '../portsMason.js'
import {millSails} from '../portsCivic.js'
import {atmosphere} from '../portsAir.js'
import {sceneStage} from '../webgpu/stage.js'
import {solid,stageSet} from '../webgpu/stageGoods.js'
import {newGround} from '../newGround.js'
import {drawCivic,landmark} from './civic.js'

const {floor,ceil,hypot,abs}=Math
const size=80,key=(i,j)=>i+4096*j
const survey=new Map()
for(const o of [...anchorCivic,...otherCivic]){
 const i=floor(o.x/size),j=floor(o.z/size),k=key(i,j)
 if(!survey.has(k))survey.set(k,{i,j,works:[],long:false})
 const b=survey.get(k)
 b.works.push(o)
 if(o.kind==='wall'||o.kind==='arch'||o.kind==='bastion')b.long=true
}

// Alternate sides by chainage. Neither the survey sample spacing nor a
// boundary between two blocks changes which side carries a lantern.
export function standards(i,j){
 const x=(i+.5)*size,z=(j+.5)*size,out=[]
 for(const s of spans(x,z,size/2+6)){
  if(!s.on||s.bridge)continue
  const step=s.r>2?23:29,c=s.dx/s.long,t=s.dz/s.long
  for(let n=ceil((s.at-9)/step);n*step+9<s.at+s.long;n++){
   const u=n*step+9-s.at,side=n%2?1:-1,d=(s.r+1.07)*side
   const X=s.u+c*u+t*d,Z=s.v+t*u-c*d
   if(floor(X/size)!==i||floor(Z/size)!==j)continue
   const ward=districtAt(X,Z)
   if(!ward?.paved||lotExcluded(X,Z,.5)||lotCleared(X,Z,.45)||wardReserved(X,Z,1))continue
   const street=roadAt(X,Z,2)
   if(!street||street.road!==s.road||street.edge<.87)continue
   if(out.some(o=>(o.x-X)**2+(o.z-Z)**2<25))continue
   out.push({kind:'lamp',x:X,z:Z,yaw:Math.atan2(-c*side,-t*side),w:.68,
    city:ward.city,colour:ward.colour,flag:s.r>2&&n%5===0})
  }
 }
 return out
}

export function streetWorks({scene,chart,renderer,quality}){
 const stage=renderer?.gpu?sceneStage(scene,renderer):null
 const {palette}=pigments(),land=chart.source||chart,changed=newGround(land.country,180,1100)
 const live=new Map(),queue=[],marks=[...anchorSeats.map(s=>s.hall),hillMill]
 let lastX=Infinity,lastZ=Infinity,revision=-1
 function remove(a){
  if(!a)return
  a.set?.remove()
  a.root.removeFromParent()
  a.root.traverse(m=>{
   if(m.isGoods)return
   if(m.release)m.release()
   else if(!m.geometry?.userData.shared)m.geometry?.dispose()
  })
 }
 function build(b){
  const {x,z,near,q}=b,m=new Mason(),root=new T.Group()
  root.position.set(x,0,z)
  let mill
  if(q){
   const y=lotBase(chart,q),a=m.at(0,y,0,q.yaw)
   const axle=landmark(a,q,near)
   if(q.id===hillMill){
    const frame=new T.Group()
    frame.rotation.y=q.yaw
    root.add(frame)
    mill=millSails({l:{dye:q.colour},d:{lots:[{type:'monument',y,z:0}]},root:frame},palette)
    mill.name='High-Anchor • the ridge mill'
    mill.position.set(0,y+axle,3.61)
   }
  }else{
   const list=b.lamps?standards(b.i,b.j):b.works
   for(const o of list){
    if(lotExcluded(o.x,o.z,o.w/2))continue
    const y=land.height(o.x,o.z)
    if(o.kind==='lamp'&&y<.25)continue
    const a=m.at(o.x-x,y,o.z-z,o.yaw)
    drawCivic(a,o,0)
    if(near&&!b.lamps)drawCivic(a,o,1)
   }
  }
  const {covers,wares,...fx}=m.fx,body=m.finish(palette)
  root.add(body,...atmosphere(fx))
  const open=wares?.finish(palette),shut=covers?.finish(palette)
  if(open)root.add(open)
  if(shut)root.add(shut)
  root.updateMatrixWorld(true)
  const still=[],goods=[]
  body.traverse(o=>{
   if(o.userData.goods)goods.push(o)
   if(solid(o))still.push(o)
  })
  const set=stage&&stageSet(stage,quality,still,goods)
  set?.show(false)
  return {root,set,open,shut,mill,near}
 }
 function plan(x,z,invalid,revisionChanged){
  queue.length=0
  const wanted=new Set()
  function want(id,s,X,Z,r,near){
   if((X-x)**2+(Z-z)**2>r*r)return
   wanted.add(id)
   let b=live.get(id)
   if(!b){b={...s,x:X,z:Z};live.set(id,b)}
   const dist=hypot(X-x,Z-z),detail=dist<near+(b.current?.near?20:0)
   if(invalid?.(X-size/2,Z-size/2,size)||revisionChanged&&(s.lamps||s.q!==b.q))b.dirty=true
   if(b.near!==detail||b.dirty){
    remove(b.next);b.next=null;b.near=detail;b.q=s.q
   }
   if(!b.next&&(!b.current||b.current.near!==detail||b.dirty)){
    b.dist=dist+(s.lamps?25:0)
    queue.push(b)
   }
  }
  for(const [k,s] of survey)want(k,s,(s.i+.5)*size,(s.j+.5)*size,s.long?1900:240,175)
  for(const id of marks){
   const q=lotById(id)
   if(q)want(id,{q},q.x,q.z,2300,105)
  }
  for(let i=floor((x-190)/size);i<=floor((x+190)/size);i++)
  for(let j=floor((z-190)/size);j<=floor((z+190)/size);j++){
   want('l'+key(i,j),{i,j,lamps:true},(i+.5)*size,(j+.5)*size,190,0)
  }
  for(const [id,b] of live)if(!wanted.has(id)){
   remove(b.next);remove(b.current);live.delete(id)
  }
  queue.sort((a,b)=>b.dist-a.dist)
 }
 function update(camera,g){
  const {x,z}=camera.position,invalid=changed()
  if(invalid||revision!==lotRevision||abs(x-lastX)>24||abs(z-lastZ)>24){
   plan(x,z,invalid,revision!==lotRevision)
   revision=lotRevision;lastX=x;lastZ=z
  }
  const until=performance.now()+.55
  while(queue.length&&performance.now()<until){
   const b=queue.pop()
   b.next=build(b);b.dirty=false
  }
  const day=stallsOpen(g.w?.time??550)
  for(const b of live.values()){
   if(b.next&&(!b.next.set||b.next.set.ready)){
    remove(b.current)
    b.current=b.next;b.next=null
    scene.add(b.current.root);b.current.set?.show(true)
   }
   const a=b.current
   if(a?.mill)a.mill.rotation.z=-.29*g.clock+.15*Math.cos(g.clock*.51)
   if(a?.open)a.open.visible=day
   if(a?.shut)a.shut.visible=!day
  }
 }
 function dispose(){
  for(const b of live.values()){remove(b.next);remove(b.current)}
  live.clear();queue.length=0
 }
 return {update,dispose}
}
