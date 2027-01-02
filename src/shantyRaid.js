// A single clock drives the camera, the lifts and the fall of the houses.
// Never take the tiller away. A player can turn or paddle under the shot.
import {Group,Vector3,Quaternion,MathUtils} from 'three'
import {atShanty,fishingMark,raidSeconds} from '../shared/shanty.js'
import {seeded} from '../shared/rules.js'
import {startFrame} from '../shared/start.js'
import {siteById} from '../shared/sites.js'
import {jollyBoat} from './shipwright.js'
import {boulder} from './backwoods.js'
import {stock} from './props.js'
import {Mason} from './portsMason.js'
import {burning,blaze} from './flames.js'
import {taken} from '../shared/settle/shantyFolk.js'
import {roleOf} from '../shared/settle/kit.js'

const {sin,cos,max,PI,hypot}=Math,{smoothstep:ease,lerp}=MathUtils
const shot=new Vector3(),turn=new Quaternion()
let frame
const bay=()=>frame??=startFrame()
const bore={x:-35499,z:4884.65}
export function atRaid(g){
 const q=g.walker
 return g.w?.shanty?.phase==='raid'&&q&&atShanty(g.p)&&hypot(q.x-fishingMark.x,q.z-fishingMark.z)<900
}
export function hillAt(t){
 const arrive=1-ease(t,9,26),away=max(0,t-38)
 const o=bay().at(148*arrive-6,37+arrive*29)
 return {x:o.x+away*away*1.5,z:o.z,yaw:lerp(2.63,PI/2,ease(t,20,39)),
  lift:31+40*arrive+.58*sin(t*.7)+away*2.7,passageTime:max(0,t-34)}
}
export function raidCamera(g,c){
 if(!atRaid(g))return false
 const t=g.w.time-g.w.shanty.at
 const k=ease(t,0,2)*(1-ease(t,raidSeconds-3,raidSeconds))
 const {at}=bay(),shore=at(0,10),ship=hillAt(t)
 const lens=c.fov
 turn.copy(c.quaternion)
 if(t>=3&&t<11){
  // Look down the surveyed throat from the west. This is the same
  // straight stretch of rock the canoe will pass through on the way out.
  const d=33-(t-3)*1.13
  c.position.set(bore.x-.87*d,3.6+.38*(t-3),bore.z-.49*d)
  c.lookAt(bore.x,5.3,bore.z)
  c.fov=47
  return true
 }
 const reverse=ease(t,44,49),follow=t<3?0:(1-ease(t,17,24)*.74)*(1-reverse)
 const pull=at(8,152)
 // A second witness can still be ashore when the minute runs out.
 // Keep them clear of interiors, or pull back if a canoe races in.
 const cutback=1-ease(hypot(g.walker.x-shore.x,g.walker.z-shore.z),80,141)
 shot.set(pull.x,4.2,pull.z)
 c.position.lerp(shot,cutback*k)
 // From either thwart, clear the other paddler's head. Rise and settle
 // with the lens, leaving the real seat untouched for the return.
 const row=g.walker.row
 if(row&&(g.walker.seat||g.players?.some(o=>o.id!==g.p.id&&o.travel?.row===row)))c.position.y+=1.25*k*(1-cutback)
 const drift=at(0,55)
 const height=t<3?9:lerp(9,ship.lift+23,follow)
 c.lookAt(lerp(drift.x,ship.x,follow),height,lerp(drift.z,ship.z,follow))
 c.quaternion.slerp(turn,1-k)
 c.fov=lerp(lens,t<3?46:lerp(50,34,ease(t,18,26)*(1-ease(t,34,39))+reverse),k)
 return true
}

const score=[
 [0,'horn',.64],[2.4,'thunder-far',.9],[4.8,'creak',.9],[6.16,'thunder-near',1],[6.5,'iceboom',1],[7.2,'wood',.85],
 [9,'splash',1],[11.4,'horn',.93],[15,'bell-alarm',.8],[17,'creak',.66],[18.2,'bell-alarm',1],
 [21,'thunder-near',.86],[22.8,'wood',.94],[24,'bell-alarm',.72],[25,'iceboom',.78],[27.5,'wood',1],
 [29,'thunder-far',.85],[32,'horn',.68],[34.5,'gate',.88],[37,'creak',.87],[40,'gate',1],[42,'iceboom',.56],[46,'thunder-far',.54]
]
function breach(root,palette){
 const gap=new Group(),rocks=[]
 gap.position.set(bore.x,0,bore.z)
 gap.rotation.y=-2.085
 root.add(gap)
 const rnd=seeded(41)
 // A slanting shelf of pink granite continues the two banks. Deep
 // cracks follow the bedding. The lip splits before the flanks move.
 const bed=[[-10,2,14,11],[-6,4,10,13],[0,2,13,14],[7,3,15,11],[11,5,10,10],
  [-8,8,12,6],[-3,8,10,5],[5,7,12,4],[9,9,8,2]]
 for(let i=0;i<29;i++){
  const b=new Mason(),[x,y,w,h]=bed[i]||[rnd()*21-10,1+8*rnd(),2+4*rnd(),1+3*rnd()]
  const z=i<bed.length?rnd()*1.9:2+rnd()*3,tilt=-.25+rnd()*.14
  boulder(b,0,0,0,w,h,i<bed.length?9:4,{seed:i,a:rnd()*.39,moss:i%5?.03:.14,tint:[0xbf9a84,0xbe9c90,0xa88179,0xaa9a8d][i%4],fine:2})
  const slab=b.finish(palette)
  gap.add(slab)
  rocks.push({slab,x,y,z,tilt,dx:x*.41+4*rnd()-2,dy:rnd()*9+3,dz:rnd()*15-7})
 }
 const ray=new Mason()
 // Black at the core, white at the split. The forks take different
 // paths through the face and meet at the same point above the throat.
 for(let i=0;i<7;i++){
  const pts=Array.from({length:31},(_,j)=>{
   const k=1-j/30,r=i?k*k*1.7:.16
   return [.54*j+sin(13*i+j*2)*r,j*.97,5.15+j*.5+cos(i+2*j)*r]
  })
  ray.tube('plain',0x070414,pts,i?.079:.32,7)
  ray.tube('fire',0xc7dffc,pts.map(([x,y,z])=>[x+(i?.08:.33),y,z]),i?.041:.077,5)
 }
 for(let i=0;i<11;i++){
  const a=i*2.4
  ray.tube('fire',0xeae5ff,Array.from({length:7},(_,j)=>[cos(a)*j*.95,sin(a)*j*.76+.32*sin(j+i),6.42+.18*j]),t=>.085*(1-t)+.012,5)
 }
 const stroke=ray.finish(palette)
 stroke.position.y=3.6
 gap.add(stroke)
 const dust=burning(Array.from({length:9},(_,i)=>['smoke',(i-4)*2.25,0,3,3+.4*(i%3),.2]))
 gap.add(dust)
 return t=>{
  gap.visible=t>=3&&t<11
  if(!gap.visible)return
  stroke.visible=t>5.36&&t<7.28
  stroke.rotation.y=.045*sin(t*30)
  dust.visible=t>6.21
  for(const {slab,x,y,z,tilt,dx,dy,dz} of rocks){
   const a=max(0,t-6.15-Math.abs(x)*.043)
   slab.position.set(x+dx*a,y+dy*a-6*a*a,z+dz*a)
   slab.rotation.set(a*dz*.3,a*dx,tilt+.7*a)
  }
 }
}
function launches(g,root){
 const rnd=seeded(174),{at,yaw}=bay(),b=new Mason()
 jollyBoat(b,null)
 const goods=b.goods.splice(0),model=b.finish(g.sites.palette)
 const line=new Mason(),axis=new Vector3(0,1,0),d=new Vector3()
 line.tube('plain',0x382b24,[[0,0,0],[0,1,0]],.057,5)
 const tackle=line.finish(g.sites.palette)
 // Like the procession, these witnesses are in the journal's cast.
 // The population driver dresses, poses and retires both seats.
 const actors=[],seat=(id,as,seed)=>({id,key:'journal.shanty.watch.'+id,as,
  seed,role:'visitor',visit:true,mobile:true,detail:4,at:{}})
 const boats=Array.from({length:24},(_,i)=>{
  const row=i%3,lane=Math.floor(i/3),u=(lane-3.5)*10+row*2.2
  const hull=model.clone()
  hull.add(stock(goods))
  const fall=tackle.clone()
  root.add(hull,fall)
  const hand={...seat('guard'+i,'guard',174+i),people:'dwarf'}
  const p=taken[i]
  const as=p&&(p.age<16?p.sex==='f'?'lass':'lad':roleOf(p))
  const guest=p&&{...seat(p.id,as,522+i),name:p.name,kid:p.age<16,size:p.age<16?.7+(p.age-7)*.03:1}
  const slot={x:(row-1)*4.5,z:(lane-3.5)*5.75}
  return {hand,guest,hull,fall,u,row,slot,delay:rnd()*1.5}
 })
 function update(t,ship){
  actors.length=0
  if(!g.jobCast||g.jobCast===actors)g.jobCast=actors
  for(const {hand,guest,hull,fall,u,row,slot,delay} of boats){
   // Three files of eight inside the double doors. Lower to the lake,
   // fan out for the landing and winch the loaded launches back aboard.
   const away=ease(t-delay,12,19),back=ease(t-delay,32,40),k=away-back
   hull.visible=k>0
   fall.visible=k>0&&k<1
   if(!hull.visible)continue
   const march=1-ease(t,17,25),v=49+row*6+delay+march*32
   const p=at(u+march*26,v),a=lerp(-ship.yaw,-yaw+PI*ease(t-delay,28,32),k)
   const topX=ship.x+slot.x*cos(ship.yaw)-slot.z*sin(ship.yaw)
   const topZ=ship.z+slot.x*sin(ship.yaw)+slot.z*cos(ship.yaw)
   const x=lerp(topX,p.x,k),z=lerp(topZ,p.z,k)
   const y=lerp(ship.lift-4,g.seaWave?.(x,z,g.clock)||0,k)
   if(fall.visible){
    fall.position.set(x,y+.12,z)
    d.set(topX-x,ship.lift-y-3.4,topZ-z)
    fall.scale.y=d.length()
    fall.quaternion.setFromUnitVectors(axis,d.normalize())
   }
   hull.position.set(x,y-.5,z)
   hull.rotation.set(.04*cos(t+u),a,.047*sin(t*2+delay),'YXZ')
   Object.assign(hand.at,{x,y:y-.23,z,a:-a,clip:'idle',run:t+delay})
   actors.push(hand)
   if(guest&&t>29+delay){
    Object.assign(guest.at,{x:x+sin(a),y:y-.21,z:z+cos(a),a:-a,clip:'crouch',run:t+delay})
    actors.push(guest)
   }
  }
 }
 return {update,drop(){if(g.jobCast===actors)delete g.jobCast}}
}
export function raidEffects(g,u){
 const root=new Group()
 root.visible=false
 root.name='The night at Shanty Bay'
 const crack=breach(root,g.sites.palette)
 const fleet=launches(g,root)
 const {at}=bay(),site=siteById.get('shanty-bay')
 const fires=site.settle.buildings.map((b,i)=>{
  const pos=at(b.x,b.z),h=site.y+b._y
  const fire=burning(blaze(0,0,0,8,10+b.ruin*5,{n:9,smoke:4+b.ruin*3,halo:13}))
  root.add(fire)
  return {fire,pos,h,hit:21+(i*11%17)*.39}
 })
 g.scene.add(root)
 let prev
 function update(t){
  root.visible=true
  for(const [at,key,v] of score)if(at>(prev??t-.4)&&at<=t)g.sound?.play(key,v)
  prev=t
  crack(t)
  fleet.update(t,hillAt(t))
  const pulse=max(1-Math.abs(t-6.24)*3,1-Math.abs(t-21.22)*4,1-Math.abs(t-25)*4)
  if(pulse>0)u.flash.value=max(u.flash.value,pulse*.85)
  for(const {fire,pos,h,hit} of fires){
   const fade=ease(t,hit,hit+1.8)*(1-ease(t,40+(hit-21),54))
   fire.visible=fade>0
   fire.position.set(pos.x,h-12*(1-fade),pos.z)
  }
 }
 return {update,dispose(){
  fleet.drop()
  root.removeFromParent()
  const done=new Set()
  root.traverse(o=>{
   if(o.release)return o.release()
   if(o.geometry&&!o.isGoods&&!o.geometry.userData.shared&&!done.has(o.geometry)){o.geometry.dispose();done.add(o.geometry)}
  })
 }}
}
