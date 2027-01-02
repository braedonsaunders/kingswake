import {profile} from './kits/profile.js'
import {green} from './countryGreen.js'
import {stages,stageHeight,ferryLots,stageSlip} from '../../shared/countryFerries.js'
// Country work follows A's lot sheets. Only the fields and verge furniture
// live here. Houses, rooms, families and shops remain on the common plan.
import * as T from 'three'
import {lotExcluded,lotRevision,lotsNear} from '../../shared/lots.js'
import {lotBase,lotWorld} from '../../shared/lotPlan.js'
import {bridges} from '../../shared/roads.js'
import {nearbyGrove} from '../../shared/grove.js'
import {calendar} from '../../shared/season.js'
import {fields,milestones,freeBank,millBank,innVerge} from '../../shared/countryFields.js'
import {wheelSite,ferrySite} from '../../shared/countryPlaces.js'
import {newGround} from '../newGround.js'
import {pigments} from '../portsMason.js'
import {straw} from '../farmYard.js'
import {fruitBark} from './countryTrees.js'
import {arrange,farmScene} from './countryYards.js'
import {model} from './countryCraft.js'

const {PI,atan2,abs,hypot,sin,cos,min,max,floor}=Math
const reach=222
const turning=new Set(['wheel','froth','sails'])
const farForms=new Set(['snake','stook','oats','cock','trunk'])
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const approaches=bridges.filter(b=>b.long>=18&&!b.fork).map(b=>
 [b.p[0],b.p.at(-1)].map(([x,,z])=>({x,z})))

function* cropland(chart,land,lot,put){
 const ground=p=>({...p,y:chart.height(p.x,p.z)})
 const clear=(p,r)=>!nearbyGrove(land,p.x,p.z,r+3).some(q=>distance(q,p)<r+q.radius)
 for(const plot of fields(land,lot,lotExcluded)){
  yield
  if(!plot)continue
  const {w,d,at,crop}=plot
  function rail(start,end){
   const a=ground(start),b=ground(end),dx=b.x-a.x,dz=b.z-a.z
   if(abs(a.y-b.y)>.98)return
   const p={x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2,yaw:atan2(-dz,dx)}
   // Break the rail at a glacial erratic instead of running through it.
   if(clear(p,.32)&&clear(a,.45)&&clear(b,.45))put('snake',p,1,atan2(b.y-a.y,3))
  }
  // The breaks in the rails are on the house side.
  for(let i=0;i<w;i++){
   if(i!==floor(w/2))rail(at(i,0),at(i+1,0))
   rail(at(i,d),at(i+1,d))
  }
  for(let j=0;j<d;j++){
   for(const i of [0,w])rail(at(i,j),at(i,j+1))
   yield
  }
  const gate=ground(at(floor(w/2)+.5,0))
  if(freeBank(land,gate.x,gate.z,2,lotExcluded))put('gate',gate)
  const heap=ground(at(w-.51,.51))
  if(clear(heap,1.15))put('stones',heap,.7)
  if(crop==='orchard'){
   const cols=floor(w/2),rows=floor(d/2)
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const p=ground(at((i+.5)*w/cols,(j+.5)*d/rows))
    p.yaw+=i*2.42+j*4.7
    if(clear(p,1.05))put('trunk',p,.71+.1*sin(i*42+j*7+lot.seed))
   }
   const hive=ground(at(.35,.4))
   if(clear(hive,.62))put('skep',hive)
  }else if(crop==='pasture'){
   for(let i=1;i<w;i+=2){
    const p=ground(at(i,d-.85))
    if(clear(p,1.08))put('cock',p,.72+.12*cos(i))
   }
  }else{
   for(let j=0;j<d;j++){
    for(let i=0;i<w;i++){
     const p=ground(at(i+.5,j+.5))
     if(!j&&i===floor(w/2))continue
     if(!j&&!i&&clear(p,1.5))put('plough',{...p,yaw:p.yaw+.22})
     else if(j&&i%2&&j%2&&clear(p,1))put('stook',p)
     if(i&&j&&i<w-1&&j<d-1)put('oats',p)
    }
    yield
   }
  }
 }
}

// Wear the working places into the ground without changing the bank.
function frontage(worn,l,p){
 const door=lotWorld(l,0,l.d/2+1)
 worn.spots.push({...door,r:1.3})
 worn.lines.push({a:door,b:l.road,width:.65,wear:.91})
 if(!p)return
 worn.spots.push({...p,r:l.kind==='boathouse'?2.65:1.96})
 if(l.kind==='inn'){
  const a=lotWorld(l,0,l.d/2+l.set-4)
  worn.lines.push({a,b:p,width:.65,wear:.91})
 }
}

function* survey(chart,land,eye,put,yards,worn){
 for(const p of milestones(land,eye.x,eye.z,reach,lotExcluded))put('stone'+p.n,p)
 yield
 for(const ends of approaches){
  if(!ends.some(p=>distance(p,eye)<reach+64))continue
  const gap=l=>min(...ends.map(p=>distance(p,l)))
  const home=ends.flatMap(p=>lotsNear(p.x,p.z,64)).filter(l=>l.tier<2&&l.kind==='house'&&gap(l)<=64)
   .sort((a,b)=>gap(a)-gap(b)||a.seed-b.seed)[0]
  if(!home||distance(home,eye)>reach)continue
  for(const f of [-1,1]){
   const {yaw}=home,u=f*(home.w/2+2.6),v=home.d/2+.75
   const x=home.x+u*cos(yaw)+v*sin(yaw),z=home.z-u*sin(yaw)+v*cos(yaw)
   const y=chart.height(x,z)
   if(!freeBank(land,x,z,1.2,lotExcluded)||y<(land.still(x,z)??0)+.4)continue
   put('keeper',{x,z,y,yaw})
   break
  }
  yield
 }
 for(const p of stages){
  if(distance(p,eye)>reach||lotExcluded(p.x,p.z,10))continue
  put('stage',{...p,y:stageHeight})
  const {x,z}=p.shelter
  put('shelter',{x,z,y:chart.height(x,z),yaw:p.yaw})
  worn.spots.push({...p,r:2.2},{x,z,r:2.26})
  worn.lines.push({a:p.road,b:p,width:.96,wear:.98},{a:p,b:p.shelter,width:.65,wear:.88})
 }
 const lots=lotsNear(eye.x,eye.z,reach).filter(l=>l.tier<2&&['farm','mill','boathouse','inn','smithy','chapel'].includes(l.kind))
 lots.sort((a,b)=>distance(eye,a)-distance(eye,b))
 for(const l of lots){
  if(l.kind==='farm'){
   if(distance(l,eye)<155){
    const yard=yield* arrange(chart,l)
    yards.push(yard)
    for(const p of yard.places)if(p.kind==='shade')put('shade',p,1.89)
   }
   yield* cropland(chart,land,l,put)
  }
  else if(l.kind==='mill'){
   const p=millBank(land,l,wheelSite(land,l))
   if(p){
    const {length,...hub}=p
    put('shaft',p)
    put('axle',hub)
    put('wheel',{...hub,length:1},1.53)
    const head={...hub,yaw:p.yaw+(p.flow<0?PI:0)}
    put('race',head);put('froth',head)
   }else{
    // The end of a hipped or sideways roof cannot carry the spindle.
    // Brace it below the eaves, beyond the overhang and above the door.
    const {eave}=profile(l),y=lotBase(land,l)+eave+1.31
    const scale=min(l.w/16,(eave-1.24)/7.6,.84)
    const hub={...lotWorld(l,0,l.d/2+1.81),yaw:l.yaw,y}
    put('windshaft',hub)
    put('sails',hub,scale)
   }
   // Load grain off the front path, never in the open doorway.
   loading:for(const v of [4,7,10,13])for(const f of [-1,1]){
    const q=lotWorld(l,f*(l.w/2+2.8),l.d/2+v)
    const y=chart.height(q.x,q.z)
    if(y<.45||!freeBank(land,q.x,q.z,2.42,lotExcluded)||nearbyGrove(land,q.x,q.z,2.5).length)continue
    const sacks=lotWorld({...q,yaw:l.yaw},-f*1.85,.5),sy=chart.height(sacks.x,sacks.z)
    if(abs(y-sy)>.34||[2,-2,4].some(t=>{
     const pt=lotWorld({...q,yaw:l.yaw},0,t)
     return abs(chart.height(pt.x,pt.z)-y)>.25||!freeBank(land,pt.x,pt.z,1,lotExcluded)
    }))continue
    put('grainCart',{...q,y,yaw:l.yaw},.85)
    put('sacks',{...sacks,y:sy,yaw:l.yaw})
    worn.spots.push({...q,r:3})
    break loading
   }
   frontage(worn,l,p)
  }else if(l.kind==='inn'){
   const p=innVerge(land,l,(x,z)=>!nearbyGrove(land,x,z,1.63).length)
   if(p)put('inn',p)
   frontage(worn,l,p)
  }else if(l.kind==='boathouse'){
   if(ferryLots.has(l.id)){frontage(worn,l);continue}
   const p=ferrySite(land,l,(x,z,yaw,y)=>freeBank(land,x,z,1.95,lotExcluded)&&
    [-1,1].every(f=>abs(land.height(x+f*1.1*cos(yaw),z-f*1.1*sin(yaw))-y)<.75))
   if(p)put('landing',p)
   frontage(worn,l,p)
  }else{
   frontage(worn,l)
   if(l.kind==='chapel'&&l.tier===1)yield* green(chart,l,put,worn)
  }
  yield
 }
}

// One geometry per detail and distance, one instance stream per material.
// The whole survey can be replaced without replacing a GPU buffer.
export function country({scene,chart,quality}){
 const land=chart.source||chart,changed=newGround(land.country,120,800)
 const root=new T.Group(),models=new Map(),pools=new Map()
 root.name='Country roads'
 scene.add(root)
 const near=quality==='low'?23:42
 const temp=new T.Object3D()
 const farms=farmScene(root,chart)
 // A painter belongs to the boat at its slip, never to one under way.
 const ropes=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x85603d}))
 const ends=new T.BufferAttribute(new Float32Array(12*stages.length),3)
 ropes.geometry.setAttribute('position',ends)
 ropes.frustumCulled=false;ropes.visible=false;root.add(ropes)
 function moor(eye,g){
  let n=0
  for(const p of stages){
   if(distance(eye,p)>62||g.w.province?.skiffs?.[p.key]||!stageSlip(chart,p.key))continue
   const f=Math.sign(p.sideways)
   for(const d of [-1,1]){
    const a=lotWorld(p,f*1.09,d<0?3.72:7.94),b=lotWorld(p,p.sideways-.48*f,p.along+1.47*d)
    ends.setXYZ(n++,a.x,.77,a.z);ends.setXYZ(n++,b.x,.35,b.z)
   }
  }
  ropes.visible=n>0
  if(n){ropes.geometry.setDrawRange(0,n);ends.needsUpdate=true}
 }
 let yards=[]
 let palette,work,anchor,revision,season,last,live=[],wheels=[],dirty=true
 function pool(name){
  if(!pools.has(name)){
   palette??=straw(pigments().palette)
   if(name.startsWith('trunk'))palette.appleBark??=fruitBark()
   const parts=models.get(name),many=name==='snake'||name==='oats'||name==='snakeFar'||name==='oatsFar'
   const cap=many?2048:name.endsWith('Far')?512:96
   const meshes=parts.map(([key,geometry])=>{
    const m=new T.InstancedMesh(geometry,palette[key],cap)
    m.count=0;m.frustumCulled=false;m.name='Country · '+name
    m.castShadow=!name.endsWith('Far');m.receiveShadow=true
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    root.add(m)
    return m
   })
   pools.set(name,{meshes,cap})
  }
  return pools.get(name)
 }
 function place(name,p,size,roll,pitch=0,height=1){
  const {meshes,cap}=pool(name)
  if(meshes[0].count>=cap)return
  temp.position.set(p.x,p.y,p.z)
  temp.rotation.set(pitch,p.yaw,roll,'YXZ')
  temp.scale.set(p.length??size,size*height,size)
  temp.updateMatrix()
  for(const m of meshes)m.setMatrixAt(m.count++,temp.matrix)
 }
 function flush(meshes){
  for(const m of meshes){
   m.visible=m.count>0
   if(!m.visible)continue
   m.instanceMatrix.clearUpdateRanges()
   m.instanceMatrix.addUpdateRange(0,16*m.count)
   m.instanceMatrix.needsUpdate=true
  }
 }
 function* replace(eye){
  const items=[],names=new Set(),plans=[]
  const worn={id:'bank',lot:{...eye,yaw:0,set:0},spots:[],lines:[],places:[]}
  for(const _ of survey(chart,land,eye,(name,p,size=1,roll=0)=>{
   names.add(name==='shade'?'trunk':name)
   if(farForms.has(name))names.add(name+'Far')
   items.push({name,p,size,roll})
  },plans,worn))yield
  for(const name of names){
   yield* model(name,models)
   yield
  }
  if(worn.spots.length){
   // The wear map follows the nearest farm. Keep the common and ferry
   // paths in it as the traveller comes within sight of the yard.
   for(const plan of plans){
    plan.spots.push(...worn.spots)
    plan.lines.push(...worn.lines)
   }
   plans.push(worn)
  }
  yards=plans
  live=items.filter(o=>!turning.has(o.name))
  wheels=items.filter(o=>turning.has(o.name))
  dirty=true
 }
 function update(camera,g,dt=0){
  const eye=camera.position
  moor(eye,g)
  const moved=changed()
  if(!anchor||distance(anchor,eye)>42||revision!==lotRevision||moved?.(eye.x-260,eye.z-260,520)){
   anchor={x:eye.x,z:eye.z};revision=lotRevision
   work=replace(anchor)
  }
  if(work){
   const stop=performance.now()+.75
   do{if(work.next().done){work=null;break}}while(performance.now()<stop)
  }
  const {month,season:now}=calendar(g.w)
  if(yards.length)palette??=straw(pigments().palette)
  farms.visit(yards,eye,g,dt,palette,month)
  if(!live.length&&!wheels.length&&!pools.size)return
  const redraw=dirty||!last||distance(eye,last)>5||season!==month
  if(redraw){
   dirty=false;last={x:eye.x,z:eye.z};season=month
   for(const {meshes} of pools.values())for(const m of meshes)m.count=0
   for(const {name,p,size,roll} of live){
    const d=distance(p,eye)
    if(d>reach-32)continue
    const far=d>near?'Far':''
    if(name==='shade'){
     place('trunk'+far,p,size,roll)
     if(month>=5&&month<=10)place('leaves'+far,p,size,roll)
     continue
    }
    if(name==='posies'&&(month<4||month>10))continue
    if(name==='oats'&&(now==='Winter'||now==='Autumn'))continue
    if(name==='stook'&&now!=='Autumn'||name==='cock'&&now==='Winter')continue
    place(name+(farForms.has(name)?far:''),p,size,roll,0,name==='oats'&&now==='Spring'?.55:1)
    if(name==='trunk'&&month>=5&&month<=10){
     place((month===5?'flowers':'leaves')+far,p,size,roll)
     if(!far&&month===9)place('fruit',p,size,roll)
    }
   }
   for(const [name,{meshes}] of pools)if(!turning.has(name))flush(meshes)
  }
  for(const name of turning)for(const m of pools.get(name)?.meshes||[])m.count=0
  for(const item of wheels){
   const {name,p,size}=item,d=distance(p,eye)
   if(d>reach-32)continue
   const t=g.w.time,wind=name==='sails',stopped=!wind&&now==='Winter'
   if(name==='froth'){
    if(!stopped&&d<near)place(name,{...p,...lotWorld(p,0,.42*(t*2%1))},1,0)
    continue
   }
   const angle=stopped?0:t*(wind?.28:-.51*p.flow)
   place(name,p,size,wind?angle:0,wind?0:angle)
   const beat=floor(abs(angle)*8/PI)
   if(!stopped&&d<42&&item.beat!==beat&&item.beat!=null){
    if(!wind)g.sound?.emit?.('splash',{at:p,v:.23,rate:.82+.08*sin(beat),r:32})
    if(beat%4===0)g.sound?.emit?.('creak',{at:p,v:.36,rate:.76,r:42})
   }
   item.beat=beat
  }
  for(const name of turning)if(pools.has(name))flush(pools.get(name).meshes)
 }
 function dispose(){
  farms.dispose()
  ropes.geometry.dispose();ropes.material.dispose()
  root.removeFromParent()
  for(const {meshes} of pools.values())for(const m of meshes)m.dispose()
  for(const parts of models.values())for(const [,geometry] of parts)geometry.dispose()
  palette?.appleBark?.dispose();palette?.straw.map.dispose();palette?.straw.dispose()
  models.clear();pools.clear()
 }
 return {update,dispose}
}
