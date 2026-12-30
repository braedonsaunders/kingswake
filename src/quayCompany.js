import * as T from 'three'
import {quayWatch,quayLife,marketWatch,marketLife} from '../shared/quayLife.js'
import {seeded} from '../shared/rules.js'
import {outfit} from './wardrobe.js'
import {makeDog} from './dog.js'
import {strideOf} from './throng.js'

const {abs,min}=Math
const plans=new WeakMap()

function join(s,q,site,throng,detail){
 if(q.as==='dog'){
  const dog=makeDog({name:'Wharf dog',coat:0xb06834,collar:0x983928,seed:7,size:.88})
  site.root.add(dog.group)
  return {dog,leave(){dog.group.removeFromParent();dog.dispose()}}
 }
 const rnd=seeded(q.seed),as=q.as,look=outfit(as,rnd)
 const size=as==='lad'||as==='lass'||as==='cub'?.74:.94+rnd()*.11
 if(q.job==='police'){look.top=0x253442;look.bottom=0x222936}
 if(q.job==='speech'){look.style=1;look.second=0x63352e}
 let hat=null
 if(q.job==='police')hat={name:'peaked',tint:0x202b3d}
 else if(q.job==='speech')hat={name:'topper',tint:0x34251c}
 else if(as==='docker'&&q.seed%3)hat={name:'tuque',tint:q.seed%2?0x953b29:0x2e3946}
 const hand=throng.add({as,look,size,hat,detail})
 hand.talk={place:s.id,id:q.id,kind:as,activity:q.job,seed:q.seed}
 hand.offset=rnd()*6
 return hand
}

// The skiffs pull against the wall. Lead each painter from its thwart
// through both moving hands, using the same baked poses as the crowd.
function painters(site,lines){
 const mesh=new T.InstancedMesh(new T.CylinderGeometry(.017,.017,1,5),new T.MeshStandardMaterial({color:0xb38d5e}),lines.length*2)
 mesh.frustumCulled=false;mesh.count=0
 site.root.add(mesh)
 const up=new T.Vector3(0,1,0),a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),m=new T.Object3D()
 function span(p,q){
  m.position.addVectors(p,q).multiplyScalar(.5)
  m.scale.y=d.subVectors(p,q).length()
  m.quaternion.setFromUnitVectors(up,d.normalize())
  m.updateMatrix()
  mesh.setMatrixAt(mesh.count++,m.matrix)
 }
 function draw(s,throng){
  mesh.count=0
  for(const q of lines){
   const w=q.hand
   if(!w||w.far>72||!throng.palm(w,1,a)||!throng.palm(w,-1,b))continue
   const c=Math.cos(w.a),n=Math.sin(w.a)
   for(const v of [a,b])v.set(w.x-s.x+c*v.x+n*v.z,w.y+v.y,w.z-s.z-n*v.x+c*v.z)
   span(q.tie,a)
   span(a,b)
  }
  mesh.visible=mesh.count>0
  if(mesh.visible)mesh.instanceMatrix.needsUpdate=true
 }
 return {draw,leave(){
  mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose()
 }}
}

// Beyond eight metres, sample the pavement every quarter second of
// the walk. The phase keeps both clients on the same slope and spreads
// height queries across frames even when the walkers arrive together.
function roadHeight(q,chart,d,t){
 const p=q.pose
 if(d<64)return chart.height(p.x,p.z)+.065
 if(!(t>=q.start&&t<q.end)){
  const phase=q.seed%13/13,start=(Math.floor(t*4+phase)-phase)/4
  const point=q.point??={}
  q.y0=start===q.end?q.y1:quayLife(q,start,point)?chart.height(point.x,point.z):chart.height(p.x,p.z)
  q.start=start;q.end=start+.25
  q.y1=quayLife(q,q.end,point)?chart.height(point.x,point.z):q.y0
 }
 return q.y0+(q.y1-q.y0)*(t-q.start)*4+.065
}

// Throng stops drawing Low crowds at 84 m. Keep the routes on the
// same clock, but stop asking for their clothes and feet past that.
function period(d,low,hand){
 if(hand?.far>145&&hand.shown)return .18
 if(low)return d<49?0:d<484?1/24:d<1600?1/15:1/8
 return d<144?0:d<900?1/30:d<3600?1/18:1/10
}

export function passing(s,site,throng,chart,eye,time,quality){
 const low=quality==='low',reach=low?84:145
 let plan=plans.get(site)
 if(!plan){
  plan=quayWatch(s,site.shops)
  for(const q of plan)q.pose={}
  plan.lines=plan.filter(q=>q.tie)
  plans.set(site,plan)
 }
 for(const q of plan){
  const p=q.pose,dt=time-q.last
  // Spread the distant updates. The route itself always uses lake time,
  // even on the first frame after a player arrives by ferry.
  if(dt>=0&&dt<q.period&&abs(eye.x-q.ex)+abs(eye.z-q.ez)<4)continue
  const visible=quayLife(q,time,p),dx=p.x-eye.x,dz=p.z-eye.z,d=dx*dx+dz*dz
  q.ex=eye.x;q.ez=eye.z;q.last=time
  q.period=period(d,low,q.hand)
  if(!visible||d>(q.job==='clerk'?42**2:reach*reach)){
   if(q.hand){q.hand.leave();site.people.delete(q.id);q.hand=null}
   q.period=.24+q.seed%11*.007
   continue
  }
  if(!q.hand){
   // Keep the instanced figure until the player can see the face.
   q.hand=join(s,q,site,throng,low?2:3)
   site.people.set(q.id,q.hand)
  }
  const {dog}=q.hand
  if(dog){
   dog.group.position.set(p.x-s.x,p.y,p.z-s.z)
   dog.group.rotation.y=p.a
   dog.update(time,min(.1,abs(dt)||.016),p.speed,{joy:1},Math.sqrt(d))
  }else{
   if(q.road)p.y=roadHeight(q,chart,d,time)
   q.hand.put(p.x,p.y,p.z,p.a,p.clip,strideOf(q.hand,p.clip,p.run),p.prop)
  }
 }
 if(plan.lines.some(q=>q.hand)){
  if(!plan.ropes){
   plan.ropes=painters(site,plan.lines)
   site.people.set('painters',plan.ropes)
  }
  plan.ropes.draw(s,throng)
 }else if(plan.ropes){
  plan.ropes.leave();site.people.delete('painters');plan.ropes=null
 }
}

const markets=new WeakMap()
function thief(site){
 const dog=makeDog({name:'Market dog',coat:0x573621,points:0x311e17,patch:.39,collar:0x304c59,seed:13,size:1.04})
 const links=new T.InstancedMesh(new T.CapsuleGeometry(.05,.115,3,7),new T.MeshStandardMaterial({color:0xa3432e}),4)
 links.position.set(-.013,-.074,-.208)
 links.frustumCulled=false
 dog.bones.head.add(links)
 site.root.add(dog.group)
 const segment=new T.Object3D()
 function bite(n,time){
  links.visible=n>0
  if(!n)return
  const sway=.12*Math.sin(time*12)
  let x=0,y=0
  for(let i=0;i<n;i++){
   const angle=i===0?Math.PI/2:i===1?.47+sway:i===2?-.21+sway:-.58+sway
   const dx=.103*Math.sin(angle),dy=-.103*Math.cos(angle)
   segment.position.set(x+dx,y+dy,-.015*i)
   segment.rotation.z=angle
   segment.updateMatrix()
   links.setMatrixAt(i,segment.matrix)
   if(i>0){x+=dx*2;y+=dy*2}
   else x+=dx
  }
  links.count=n;links.instanceMatrix.needsUpdate=true
 }
 return {dog,bite,leave(){
  links.geometry.dispose();links.material.dispose();links.dispose()
  dog.group.removeFromParent();dog.dispose()
 }}
}

export function marketCompany(s,site,throng,chart,eye,time,quality){
 const low=quality==='low'
 const square=s.squares.find(q=>q.ward===4)
 if(!square)return
 let watch=markets.get(site)
 if(!watch){watch=marketWatch(square);markets.set(site,watch)}
 const dx=eye.x-square.x,dz=eye.z-square.z
 if(square.plot.gone||dx*dx+dz*dz>80**2){
  if(site.market.size){
   for(const q of watch)q.hand=null
   for(const hand of site.market.values())hand.leave()
   site.market.clear()
  }
  return
 }
 for(const q of watch){
  const p=q.pose,dt=time-q.last
  if(dt>=0&&dt<q.period)continue
  q.last=time
  if(!marketLife(q,time,p)){
   if(q.hand){q.hand.leave();site.market.delete(q.id);q.hand=null}
   q.period=.26
   continue
  }
  const x=square.x+p.x,z=square.z+p.z,d=(p.x-dx)**2+(p.z-dz)**2
  q.period=period(d,low,q.hand)
  if(!q.hand){
   q.hand=q.as==='dog'?thief(site):join(s,q,site,throng,low?2:3)
   site.market.set(q.id,q.hand)
  }
  if(!q.y||x!==q.lastX||z!==q.lastZ){
   q.y=chart.height(x,z)+(q.job==='speech'?.52:.065)
   q.lastX=x;q.lastZ=z
  }
  const {dog}=q.hand
  if(dog){
   dog.group.position.set(x-s.x,q.y,z-s.z)
   dog.group.rotation.y=p.a
   dog.update(time,min(.1,abs(dt)||.016),p.speed,{graze:+p.eating,joy:p.links?1:.35},Math.sqrt(d))
   q.hand.bite(p.links,time)
  }else q.hand.put(x,q.y,z,p.a,p.clip,strideOf(q.hand,p.clip,p.run),p.prop)
 }
}
