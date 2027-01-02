// Country work follows A's lot sheets. Only the fields and verge furniture
// live here. Houses, rooms, families and shops remain on the common plan.
import * as T from 'three'
import {lotExcluded,lotRevision,lotsNear} from '../../shared/lots.js'
import {lotLocal,lotWorld} from '../../shared/lotPlan.js'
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

// Wear the working places down into the ground. The water end of the
// ferry walk clears reeds, without changing the bank or adding a pier.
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
    put('axle',p);put('wheel',p)
    // A short shaft runs straight into the mill wall. At a distant
    // wheel the gearing is out in the stream on its own trestle.
    const {x,z}=lotLocal(l,p.x,p.z),r=hypot(x,z)
    const length=r*(1-min(l.w/(2*abs(x)),l.d/(2*abs(z))))+.08
    if(length>1.4&&length<7&&p.y>land.height(l.x,l.z)+.16)put('shaft',{...p,length})
   }
   frontage(worn,l,p)
  }else if(l.kind==='inn'){
   const p=innVerge(land,l,(x,z)=>!nearbyGrove(land,x,z,1.63).length)
   if(p)put('inn',p)
   frontage(worn,l,p)
  }else if(l.kind==='boathouse'){
   const p=ferrySite(land,l,(x,z,yaw,y)=>freeBank(land,x,z,1.95,lotExcluded)&&
    [-1,1].every(f=>abs(land.height(x+f*1.1*cos(yaw),z-f*1.1*sin(yaw))-y)<.75))
   if(p)put('landing',p)
   frontage(worn,l,p)
  }else frontage(worn,l)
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
  if(worn.spots.length)plans.push(worn)
  yards=plans
  live=items.filter(o=>o.name!=='wheel')
  wheels=items.filter(o=>o.name==='wheel')
  dirty=true
 }
 function update(camera,g,dt=0){
  const eye=camera.position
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
    if(name==='oats'&&(now==='Winter'||now==='Autumn'))continue
    if(name==='stook'&&now!=='Autumn'||name==='cock'&&now==='Winter')continue
    place(name+(farForms.has(name)?far:''),p,size,roll,0,name==='oats'&&now==='Spring'?.55:1)
    if(name==='trunk'&&month>=5&&month<=10){
     place((month===5?'flowers':'leaves')+far,p,size,roll)
     if(!far&&month===9)place('fruit',p,size,roll)
    }
   }
   for(const [name,{meshes}] of pools)if(name!=='wheel')flush(meshes)
  }
  const wheel=pools.get('wheel')
  if(wheel)for(const m of wheel.meshes)m.count=0
  for(const {p} of wheels)if(distance(p,eye)<=reach-32)
   place('wheel',p,1,0,now==='Winter'?0:g.w.time*.51)
  if(pools.has('wheel'))flush(pools.get('wheel').meshes)
 }
 function dispose(){
  farms.dispose()
  root.removeFromParent()
  for(const {meshes} of pools.values())for(const m of meshes)m.dispose()
  for(const parts of models.values())for(const [,geometry] of parts)geometry.dispose()
  palette?.appleBark?.dispose();palette?.straw.map.dispose();palette?.straw.dispose()
  models.clear();pools.clear()
 }
 return {update,dispose}
}
