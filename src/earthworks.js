import {newGround} from './newGround.js'
import {earthGuide} from './earthGuide.js'
import * as T from 'three/webgpu'
import {heading} from '../shared/rules.js'
import {treadwheel} from './treadwheel.js'
import {Mason,pigments,tau} from './portsMason.js'
import {hash} from './timbers.js'
import {mineSurface,undergroundStream,seep,wetLine} from './webgpu/mineRock.js'
import {trackAt,trackDistance,freightAt} from '../shared/mineWorks.js'
import {mineCrew} from './mineCrew.js'
import {chambers} from './mineChambers.js'
import {inPool} from '../shared/mineWater.js'
import {square,strokeLow,strokeHigh} from '../shared/lakeside.js'
import {eyes} from '../shared/posture.js'

// From the lip a digger can still be standing in daylight and looking
// straight into darkness. The bottom may be beyond the reach of a spade.
export function overCut(chart,q){
 if(!q||q.pitch>.5||q.deck||q.row||q.cave||!chart.map?.size)return false
 const dx=Math.sin(q.yaw),dz=-Math.cos(q.yaw)
 for(let i=0;i<=6;i++){
  const x=q.x+i*.65*dx,z=q.z+i*.65*dz
  if(!chart.map.has(square(x,z)))continue
  const ground=chart.source.height(x,z)
  if(q.pitch<=-.15&&chart.height(x,z)<ground-.42)return true
  // A tunnel leaves the summit where it was. Look for the opening at
  // chest height so a belt lantern catches the face from outside.
  if(ground>q.y+1.5&&chart.density(x,q.y+1.3,z)>.05)return true
 }
 return false
}

// Foot collision tests the centre of the body. The whole near rectangle
// must fit, even when looking straight up or leaning off a ladder.
export function mineEye(chart,camera,q){
 const p=camera.position
 if(!q||q.cave||!chart.map?.has(square(p.x,p.z)))return false
 const ground=chart.source.height(p.x,p.z)
 const head=q.y+eyes(q)
 if(head>ground+1&&p.y>ground+1&&p.y>chart.height(p.x,p.z)+.55)return false
 const sample=(x,y,z)=>chart.density(x,y,z)
 const delta=Math.hypot(p.x-q.x,p.y-head,p.z-q.z)
 if(!q.swim&&delta>.12&&delta<12&&sample(q.x,head,q.z)>0){
  for(let d=.1;d<delta;d+=.1){
   const t=d/delta
   if(sample(q.x+(p.x-q.x)*t,head+(p.y-head)*t,q.z+(p.z-q.z)*t)<=0){
    p.set(q.x,head,q.z);break
   }
  }
 }
 let room=sample(p.x,p.y,p.z)
 // A fall, a vault or the end of a ladder can leave the smoothed eye on
 // the far side of a thin ceiling. Start again on the player's side.
 if(room<.08&&!q.swim){
  for(const h of [head,q.y+(head-q.y)*.68,q.y+.28]){
   const d=sample(q.x,h,q.z)
   if(d>room){p.set(q.x,h,q.z);room=d}
   if(room>.26)break
  }
 }
 const radius=Math.hypot(1,Math.tan(camera.fov*Math.PI/360)*Math.hypot(camera.aspect,1))
 camera.near=Math.min(camera.near,.07,.12/radius)
 // Surface nets round the corners of a stroke. Leave space for that
 // rounding as well as the near rectangle and the bob of a step.
 const margin=.25
 for(let i=0;i<5&&room<margin-.001;i++){
  const {x,y,z}=p,h=.07
  const a=sample(x+h,y,z)-sample(x-h,y,z)
  const b=sample(x,y+h,z)-sample(x,y-h,z)
  const c=sample(x,y,z+h)-sample(x,y,z-h)
  const k=Math.min(.3,margin-room)/(Math.hypot(a,b,c)||1)
  const d=sample(x+k*a,y+k*b,z+k*c)
  if(d<=room)break
  p.set(x+k*a,y+k*b,z+k*c);room=d
 }
 return p.y<ground-.2
}

// A view can only leave a tunnel through a cut that meets the original
// surface. Bound each possible opening, including cuts on a slope, then
// test the cone from the eye to that opening against intervening rock.
export function mineView(chart){
 const came=newGround((chart.source||chart).country,100,500)
 let openings=new WeakMap()
 const look=new T.Frustum(),projection=new T.Matrix4(),point=new T.Vector3()
 let key,version,doors=[]
 const exit=e=>{
  if(openings.has(e))return openings.get(e)
  let low=chart.source.height(e.x,e.z),high=low
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,h=chart.source.height(e.x+e.r*Math.cos(a),e.z+e.r*Math.sin(a))
   low=Math.min(low,h);high=Math.max(high,h)
  }
  const lo=Math.max(low-.4,e.lo??e.y-e.r),hi=Math.min(high+.4,e.hi??e.y+e.r)
  // A break under the lake admits water, not a view of the trees.
  const hole=lo>hi||high<-.05&&chart.source.water?.(e.x,e.z)?null:new T.Sphere(new T.Vector3(e.x,(lo+hi)/2,e.z),Math.hypot(e.r,(hi-lo)/2)+.25)
  openings.set(e,hole)
  return hole
 }
 return camera=>{
  const p=camera.position,k=square(p.x,p.z)
  if(came()){openings=new WeakMap();key=null}
  if(key!==k||version!==chart.version){
   key=k;version=chart.version;doors=[]
   const seen=new Set()
   for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
    const cuts=chart.map.get(square(p.x+i*16,p.z+j*16))
    if(cuts)for(const e of cuts){
     if(e.fill||seen.has(e))continue
     seen.add(e)
     // The last visible stroke of a long gallery is still underground.
     // Only an actual breach inside the loaded stone can reveal the lake.
     const door=exit(e)
     if(door)doors.push(door)
    }
   }
  }
  camera.updateMatrixWorld()
  look.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem)
  for(const door of doors){
   if(!look.intersectsSphere(door)||p.distanceTo(door.center)>door.radius+36)continue
   const distance=p.distanceTo(door.center)
   if(distance<=door.radius)return false
   let shut=false
   for(let d=.45;d<distance;d+=.45){
    const t=d/distance,r=t*door.radius+.1
    if(r>1.3)break
    const {x,y,z}=point.lerpVectors(p,door.center,t)
    if(chart.density(x,y,z)<-r){shut=true;break}
   }
   if(!shut)return false
  }
  return true
 }
}

// Fit the cutting guide to the local tangent, even on a wall or the
// ceiling of an excavated room. The spade has a full surface of its own.
export function gauge(scene,t){
 const preview=earthGuide(scene,t)
 const group=new T.Group()
 group.userData.mineKeep=true
 const ring=new T.Mesh(new T.RingGeometry(.984,1,72),new T.MeshBasicMaterial({color:0xf6d897,transparent:true,opacity:.82,depthWrite:false,side:T.DoubleSide}))
 const ticks=new Float32Array(24*6)
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,k=i%6===0?.83:.93
  ticks.set([k*Math.sin(a),k*Math.cos(a),0,Math.sin(a),Math.cos(a),0],i*6)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(ticks,3))
 const arms=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xffeac2,transparent:true,opacity:.75,depthWrite:false}))
 group.add(ring,arms)
 const normal=new T.Vector3(),unit=new T.Vector3(0,0,1)
 scene.add(group)
 return game=>{
  const {p}=game
  const covered=game.digBlocked&&game.digAt&&game.land?.mineRails?.some(t=>trackDistance(t,game.digAt.x,game.digAt.z,game.digAt.y)<game.digAt.r+.65)
  preview(game,covered)
  group.visible=false
  if(covered||game.clean||p.rung||game.mode!=='play'||p.tool!=='drill'&&p.tool!=='pick'||game.swim||!game.digAt)return
  const hit=t.ray({x:p.x,y:p.y+1.4,z:p.z},heading(p.yaw,p.pitch),5.7)
  if(!hit)return
  const {x,y,z}=hit,d=.18
  normal.set(t.density(x+d,y,z)-t.density(x-d,y,z),t.density(x,y+d,z)-t.density(x,y-d,z),t.density(x,y,z+d)-t.density(x,y,z-d)).normalize()
  group.position.set(x,y,z).addScaledVector(normal,.095)
  group.quaternion.setFromUnitVectors(unit,normal)
  group.scale.setScalar(game.digAt.r)
  ring.material.color.setHex(game.digBlocked?0xff6e56:0xffda8d)
  group.visible=true
 }
}

// A hollow log and a walking beam. On the same sleepers the upgrade
// carries a chain of little scoops. Both turns disappear into the case.
function pumpModel(chain){
 const {palette}=pigments(),b=new Mason(),drive=new Mason(),rod=new Mason()
 const wood=0x644331,rim=0xb68150,iron=0x322d2b
 for(const f of [-1,1]){
  b.box('oak',wood,chain?-.22:0,-.16,f*.22,chain?1.03:.62,.28,.14)
  b.box('oak',rim,.03,.12,f*.22,.49,.067,.151)
 }
 if(chain){
  for(const f of [-1,1]){
   b.box('oak',wood,f*.177,.18,0,.08,1.04,.46)
   b.beam('oak',rim,[-.21,.13,f*.22],[-.48,.77,0],.083,.09)
   rod.box('oak',wood,0,-.23,f*.134,.033,1.45,.033)
   for(let i=0;i<6;i++){
    const y=.22*i-.16
    rod.box('oak',rim,0,y,f*.134,.26,.036,.151)
    rod.box('oak',wood,0,y+.027*f,f*.194,.26,.092,.034)
   }
  }
  b.box('oak',wood,0,.12,0,.45,.132,.52)
  b.box('oak',rim,0,1.04,0,.46,.231,.51)
  b.tube('oak',wood,[[-.74,1,0],[.31,1,0]],.069,10)
  treadwheel(drive,0,0,0,.466,.36)
 }else{
  b.round('oak',wood,0,.12,0,.182,.79,.15,10)
  for(const h of [.21,.68,.866])b.round('plain',iron,0,h,0,.19-.034*h,.044,.19-.034*h,10)
  for(const f of [-1,1])b.box('oak',rim,.174,.15,f*.081,.068,1.06,.064)
  b.tube('plain',iron,[[.17,1.17,-.15],[.17,1.17,.15]],.034,8)
  drive.box('oak',wood,-.39,-.034,0,1.015,.068,.089)
  drive.tube('oak',rim,[[-.87,0,-.174],[-.87,0,.174]],.037,9)
  rod.round('oak',rim,0,-.42,0,.04,.42,.04,7)
 }
 const h=chain?.952:.59
 b.box('oak',wood,.39,h,0,.49,.055,.25)
 for(const f of [-1,1])b.box('oak',rim,.39,h+.051,f*.112,.49,.09,.037)
 const root=b.finish(palette),lever=drive.finish(palette),piston=rod.finish(palette)
 root.add(lever,piston)
 return {root,move(t){
  if(chain){
   lever.position.set(-.48,1,0)
   lever.rotation.x=-t*.16
   piston.position.y=t*.021%.22
  }else{
   lever.position.set(.17,1.17,0)
   lever.rotation.z=.22+.35*Math.sin(t)
   piston.position.y=1.17-.17*Math.sin(lever.rotation.z)
  }
 }}
}

// The lake surface stays above the roof. Only cuts intersecting a
// connected pool get a patch of water, clipped by the rock itself.
// Measure the shelf against the density field once. The same mesh
// follows a falling waterline as a pump uncovers more of the bed.
function streamBed(chart,e,pool){
 const river=e.discovery==='river',wide=river?7:6,long=river?12:6
 const g=new T.PlaneGeometry(wide,long,wide*6,long*6).rotateX(-Math.PI/2)
 const p=g.attributes.position,bed=new Float32Array(p.count)
 const cuts=chart.map.get(square(e.x,e.z)).filter(o=>inPool(pool,chart.cutId(o)))
 for(let j=0;j<p.count;j++){
  const x=e.x+p.getX(j),z=e.z+p.getZ(j)
  let low=e.lo
  for(const c of cuts){
   const dx=x-c.x,dz=z-c.z
   if(dx*dx+dz*dz<c.r*c.r)low=Math.min(low,c.dx===undefined?c.lo:c.y+c.dx*dx+c.dz*dz)
  }
  bed[j]=Math.max(low,chart.floor(x,e.lo-.13,z))
 }
 // Average the light lost through the deeper drop, keeping the
 // actual waterline sharp. A submerged cliff has no square steps.
 const deep=new Float32Array(bed.length),stride=wide*6+1
 for(let j=0;j<bed.length;j++){
  let sum=0,total=0
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
   const h=bed[j+a+b*stride]
   if(h===undefined)continue
   const w=(3-Math.abs(a))*(3-Math.abs(b))
   sum+=Math.min(h,e.lo)*w;total+=w
  }
  deep[j]=sum/total
 }
 g.setAttribute('shelf',new T.BufferAttribute(deep,1))
 g.setAttribute('bed',new T.BufferAttribute(bed,1))
 return g
}

export function mineWorks(scene,chart){
 const group=new T.Group(),mat=mineSurface(),rooms=chambers(scene,chart,mat.kw.lamp)
 group.userData.mineKeep=true
 scene.add(group)
 const pools=new T.InstancedMesh(new T.CircleGeometry(1,28).rotateX(-Math.PI/2),mat,512)
 const shafts=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),mat,64)
 const parts=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:0xb8b9bc,roughness:.72}),256)
 const machines=new Map(),streams=new Map(),water={}
 function spring(e,pool){
  const kind=e.discovery
  let mesh=streams.get(e)
  if(!mesh){
   const matWater=water[kind]??=undergroundStream(mat.kw,kind==='river')
   mesh=new T.Mesh(streamBed(chart,e,pool),matWater)
   mesh.userData.version=chart.version
   streams.set(e,mesh);group.add(mesh)
  }
  if(mesh.userData.version!==chart.version){
   mesh.geometry.dispose()
   mesh.geometry=streamBed(chart,e,pool)
   mesh.userData.version=chart.version
  }
  mesh.position.set(e.x,pool.level,e.z)
  mesh.visible=group.visible=true
 }
 const spray=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({color:0xdde8e4,opacity:.16,transparent:true,depthWrite:false}),480)
 const drip=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshStandardMaterial({color:0xa4c7cb,roughness:.12}),420)
 const shapes=[pools,shafts,parts,spray,drip],pose=new T.Object3D(),colour=new T.Color()
 group.add(...shapes)
 parts.setColorAt(0,colour)
 for(const mesh of shapes){
  mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 }
 function put(mesh,x,y,z,w,h,d,tint){
  if(mesh.count>=mesh.instanceMatrix.count)return
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.updateMatrix()
  if(tint)mesh.setColorAt(mesh.count,colour.setHex(tint))
  mesh.setMatrixAt(mesh.count++,pose.matrix)
 }
 return (mine,eye,time,light)=>{
  group.visible=false
  seep.value.w=wetLine.value.w=0
  mat.kw.lamp.value.set(light.position.x,light.position.y,light.position.z,light.intensity)
  rooms(eye)
  if(!mine||eye.y>14)return
  const near=o=>Math.hypot(o.x-eye.x,o.y-eye.y,o.z-eye.z)<16
  for(const mesh of shapes)mesh.count=0
  mat.kw.clock.value=time
  for(const o of streams.values())o.visible=false
  const walls=[]
  const seen=new Set()
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const cuts=chart.map.get(square(eye.x+16*i,eye.z+16*j))
   if(!cuts)continue
   for(const e of cuts){
    if(e.fill||seen.has(e)||Math.abs(e.x-eye.x)>16||Math.abs(e.z-eye.z)>16)continue
    seen.add(e)
    for(const pool of mine.pools){
     const y=pool.level
     if(y<=pool.floor+.005||Math.abs(y-eye.y)>14||!inPool(pool,chart.cutId(e)))continue
     // The anchor is above the water. Its deeper lobes carry the surface.
     if(pool.sump&&(e.discovery==='pool'||e.discovery==='river'))spring(e,pool)
     if(e.discovery==='river'&&y>e.lo-.25&&light.intensity>0){
      for(let j=0;j<112;j++){
       const t=(time*1.13+hash(j))%1,dz=-1.68+t*.74,dx=2.31*hash(j,4)-1.71
       put(spray,e.x+dx,y+.006+.043*Math.sin(t*3.14),e.z+dz,.037*(1-t),.015,.094*(1-t))
      }
     }
     if(y<=strokeLow(e)||y>=strokeHigh(e))continue
     const r=e.box|| (e.hi===undefined?Math.sqrt(Math.max(0,e.r**2-(y-e.y)**2)):e.r)
     const d=Math.hypot(e.x-eye.x,e.z-eye.z,y-eye.y)
     walls.push({x:e.x,z:e.z,y,hi:strokeHigh(e),r,d})
     if(!pool.sump)put(e.box?shafts:pools,e.x,y,e.z,r+.025,1,r+.025)
    }
   }
  }
  for(const [e,o] of streams)if(!o.visible){
   o.geometry.dispose();o.removeFromParent();streams.delete(e)
  }
  walls.sort((a,b)=>a.d-b.d)
  if(walls.length){
   wetLine.value.set(eye.x,walls[0].y,eye.z,1)
   for(const [i,wall] of mat.kw.cuts.entries()){
    const o=walls[i]||walls[0]
    wall.set(o.x,o.hi,o.z,o.r)
   }
  }
  let nearest=Infinity
  for(const l of mine.leaks){
   if(l.closed||!near(l))continue
   const {x,y,z}=l
   if(l.sealed){
    for(let i=-4;i<=4;i++)put(parts,x+i*.34,y-.15,z,.334,.14,3.1,i%2?0x825236:0x935f39)
    for(const dz of [-.82,.82])put(parts,x,y-.29,z+dz,3.08,.16,.18,0x4e3527)
   }else{
    const d=Math.hypot(x-eye.x,y-eye.y,z-eye.z)
    if(d<nearest){nearest=d;seep.value.set(x,y,z,1)}
    const pool=mine.pools.find(p=>inPool(p,l.id)),fall=Math.min(10,y-(pool?.level??y-5))
    if(fall<=0)continue
    const rush=l.wait<=0
    for(let j=0;j<(rush?6:2);j++){
     const a=j*2.56,x0=x+.16*Math.cos(a),z0=z+.15*Math.sin(a)
     for(let k=0;k<17;k++){
      const d=(k+.5)/17,u=time*8-d*7+a
      const r=(rush?.036:.012)*(1-.48*d)*(.85+.18*Math.sin(u))
      put(spray,x0+.022*d*Math.cos(u),y-d*fall,z0+.022*d*Math.sin(u),r,fall*.046,r)
     }
    }
    // Accelerate down the opening and break into a fan at the sump.
    for(let i=0;i<(rush?116:43);i++){
     const t=(time*Math.sqrt(4.9/fall)+hash(i,4))%1,offset=.11*Math.sin(i*1.7)+.23*Math.sign(Math.sin(i))
     const u=x+offset*(.68+t),v=z+.11*Math.sin(i*.67)+.09*t*t
     const r=(rush?.028:.013)*(.34+hash(i,3))
     put(drip,u,y-fall*t*t,v,r,.02+t*.11,r)
     if(i%3===0)put(spray,u,y-fall*t*t,v,r*1.54,.12+.12*t,r*1.54)
     const a=(time*2.7+hash(i,2))%1
     put(spray,x+offset+a*.36*Math.cos(i),y-fall+a*(1-a)*(.3+hash(i)),z+a*.4*Math.sin(i),r,.014,r)
    }
   }
  }
  for(const m of machines.values())m.root.visible=false
  for(const p of mine.pumps){
   if(!near(p))continue
   const key=p.x+','+p.y+','+p.z
   let m=machines.get(key)
   if(!m||m.steam!==p.steam){
    if(m){group.remove(m.root);m.root.traverse(o=>o.geometry?.dispose())}
    m=pumpModel(p.steam)
    m.steam=p.steam;m.root.position.set(p.x,p.y,p.z);m.root.rotation.y=-(p.yaw||0)
    group.add(m.root);machines.set(key,m)
   }
   m.root.visible=group.visible=true
   if(m.turn!==p.turn){m.turn=p.turn;m.until=time+1.06}
   const working=p.steam&&mine.pools.some(s=>inPool(s,p.id)&&(s.level>s.floor||mine.leaks.some(l=>!l.sealed&&!l.closed&&inPool(s,l.id))))
   m.move(working?time*11:m.until>time?(m.until-time)*6:0)
   if(working)for(let i=0;i<12;i++){
    const t=(time*1.8+hash(i))%1,r=.011+t*.013,u=.58+t*.31,v=.047*Math.sin(i*9),yaw=p.yaw||0
    put(spray,p.x+u*Math.cos(yaw)-v*Math.sin(yaw),p.y+1.016-t*t,p.z+v*Math.cos(yaw)+u*Math.sin(yaw),r,r*1.81,r)
   }
  }
  for(const mesh of shapes)if(mesh.count){
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
   group.visible=true
  }
 }
}

// A whole shaft uses the same three-metre section of ladder. The last
// section ends just above the landing, where there is a handhold.
export function shaftWorks(scene){
 const group=new T.Group(),{palette}=pigments()
 group.userData.mineKeep=true;scene.add(group)
 const timber=new Mason()
 for(const s of [-1,1]){
  timber.box('oak',0x685f57,s*.295,0,0,.082,3,.088)
  for(const h of [.27,2.71]){
   timber.box('plain',0x372b24,s*.295,h,-.09,.106,.075,.31)
   timber.tube('plain',0x8b7c66,[[s*.295,h+.039,0],[s*.295,h+.039,.061]],.018,6)
  }
 }
 for(let i=0;i<10;i++){
  const h=.15+i*.3
  timber.tube('oak',0x8c7d69,[[-.347,h,.012],[.347,h,.012]],.035,12)
 }
 const section=timber.finish(palette)
 const copies=[],gear=pitGear(scene,palette)
 return (v,eye,g)=>{
  const light=gear(v,eye,g)
  let used=0
  for(const l of v.shafts||[]){
   if(Math.hypot(l.x-eye.x,l.z-eye.z)>25||l.y0>eye.y+24||l.y1<eye.y-24)continue
   const count=Math.ceil((l.y1+.77-l.y0)/3)
   for(let j=0;j<count;j++){
    const y=l.y0+3*j
    if(Math.abs(y-eye.y)>23)continue
    if(!copies[used]){const part=section.clone();group.add(part);copies.push(part)}
    const part=copies[used++]
    part.position.set(l.x+.31*Math.sin(l.yaw),y,l.z-.31*Math.cos(l.yaw))
    part.rotation.y=-l.yaw
    part.scale.y=Math.min(1,(l.y1+.77-y)/3)
    part.visible=true
   }
  }
  for(let i=used;i<copies.length;i++)copies[i].visible=false
  group.visible=used>0
  return light
 }
}

// A straight run shares all of its sleepers, rails and fastening plates.
// Keep the cart separate so moving it does not rebuild a metre of track.
function pitGear(scene,palette){
 const root=new T.Group(),stock=new Map(),cages=new Map(),iron=0x393737,steel=0x887d70,oak=0x595149
 root.userData.mineKeep=true;scene.add(root)
 function place(name,build,x,y,z,yaw=0,height=1,variant=0,tip=0){
  let set=stock.get(name)
  if(!set){
   const m=new Mason()
   build(m,variant)
   stock.set(name,set={model:m.finish(palette),parts:[],used:0})
  }
  if(!set.parts[set.used]){const p=set.model.clone();root.add(p);set.parts.push(p)}
  const p=set.parts[set.used++]
  p.visible=true;p.position.set(x,y,z);p.rotation.set(tip,-yaw,0,'YXZ');p.scale.y=height
 }
 // The blueprint, a sleeper at a time, before anything is paid for.
 const plan=new T.Group(),bars={ties:new T.BoxGeometry(1.25,.07,.17),rail:new T.BoxGeometry(.07,.09,1.02),nose:new T.ConeGeometry(.24,.6,4)}
 const ink=new T.MeshBasicMaterial({color:0x74d0ff,transparent:true,opacity:.62,depthWrite:false,fog:false}),wrong=new T.MeshBasicMaterial({color:0xff6a4d,transparent:true,opacity:.62,depthWrite:false,fog:false})
 const marks=['ties','ties','rail','rail','nose'].map((k,i)=>{const m=new T.InstancedMesh(bars[k],ink,50);m.count=0;m.frustumCulled=false;m.renderOrder=20;plan.add(m);return m}),spot=new T.Object3D(),part=new T.Object3D();spot.add(part);spot.rotation.order='YXZ'
 const blocks=new T.InstancedMesh(new T.BoxGeometry(1,1,1),ink,130);blocks.count=0;blocks.frustumCulled=false;blocks.renderOrder=20;plan.add(blocks)
 plan.name='Track blueprint';plan.visible=false;root.add(plan)
 let drawn
 function sketch(g){
  const p=g.mode==='play'&&!g.clean&&g.trackPlan;plan.visible=!!p
  if(!p||p===drawn)return
  drawn=p
  const list=p.boxes||[];blocks.count=list.length;blocks.material=p.error?wrong:ink
  list.forEach(([x,y,z,w,h,d,yaw],i)=>{spot.position.set(x,y,z);spot.rotation.set(0,-yaw,0);part.position.set(0,0,0);part.rotation.x=0;part.scale.set(w,h,d);spot.updateMatrixWorld(true);blocks.setMatrixAt(i,part.matrixWorld)});part.scale.setScalar(1);blocks.instanceMatrix.needsUpdate=true
  if(p.boxes){for(const m of marks)m.count=0;return}
  const line=p.pts?p:{x:p.at.x,y:p.at.y,z:p.at.z,dx:Math.sin(p.at.yaw),dz:-Math.cos(p.at.yaw)},n=p.pts?p.pts.length:3
  const put=(m,i,x,y,z,turn=0)=>{part.position.set(x,y,z);part.rotation.x=turn;spot.updateMatrixWorld(true);m.setMatrixAt(i,part.matrixWorld)}
  for(let i=0;i<n;i++){
   const at=trackAt(line,i);spot.position.set(at.x,at.y+.03,at.z);spot.rotation.set(Math.atan(at.dy),-Math.atan2(at.dx,-at.dz),0)
   put(marks[0],i,0,.05,-.25);put(marks[1],i,0,.05,.25);put(marks[2],i,-.33,.17,0);put(marks[3],i,.33,.17,0)
   if(i===n-1)put(marks[4],0,0,.3,-.8,-Math.PI/2)
  }
  for(const m of marks){m.count=m===marks[4]?1:n;m.material=p.error?wrong:ink;m.instanceMatrix.needsUpdate=true}
 }
 const sides=[-1,1]
 // Hand-broken stone wedged under the ends of the sleepers. Sink
 // the wide edge into the floor so the chips never balance on a point.
 function chip(m,x,z,r,h,i){
  const b=m.at(x,0,z,i*2.4),c=[0x495770,0x39475b,0x475364,0x596774][i%4]
  const p=[-r*.23,h,r*.08]
  const edge=j=>{
   const a=j*tau/5,d=r*(.68+.5*hash(i,j))
   return [Math.sin(a)*d,-.012,Math.cos(a)*d*.74]
  }
  for(let j=0;j<5;j++){
   const a=edge(j),d=edge((j+1)%5)
   const u=[a[0]*.69,h*.53,a[2]*.69],v=[d[0]*.69,h*.53,d[2]*.69]
   b.face('rock',c,a,d,v,u,.51)
   b.face('rock',c,u,v,p)
  }
 }
 function rails(m,i){
  for(const s of sides){
   const t=hash(i,s)
   m.box('oak',t>.4?0x4b443e:0x37302c,t*.05-.025,-.055,s*.25,.98+t*.14,.14,.17)
   for(const a of sides){
    m.box('plain',0x332823,a*.33,.085,s*.25,.18,.023,.12)
    for(const k of sides)m.round('plain',iron,a*.33+k*.067,.108,s*.25,.019,.024,.017,6)
   }
   m.box('oak',0x543b28,s*.33,.108,0,.099,.065,1)
   m.box('oak',0xa47a4a,s*.33,.173,0,.076,.022,1)
   for(let j=0;j<24;j++){
    const k=50*i+j+(s>0?25:0),r=.024+.079*hash(k,7)**2
    const x=j<6?hash(k,4)*.45:.48+hash(k,8)**2*(.19+t*.32)
    chip(m,s*x,hash(k,3)-.5,r,r*(.37+.49*hash(k,5)),k)
   }
  }
 }
 function load(m){
  for(let i=0;i<21;i++){
   const x=(hash(i)-.5)*.57,z=(hash(i,4)-.5)*.61
   m.at(x,0,z,i).round('plain',i%4?0x514842:0x756650,0,.07-.32*Math.hypot(x,z),0,.091,.19,.07,5)
  }
 }
 function wagon(m){
  for(let j=-2;j<=2;j++)m.box('oak',oak,j*.146,.47,0,.143,.073,1.16)
  for(const s of sides){
   m.box('oak',0x392f2a,s*.22,.34,0,.105,.14,1.32)
   const z=s*.394
   m.tube('plain',iron,[[-.4,.341,z],[.4,.341,z]],.041)
   for(const a of sides){
    const wheel=(x,r,w,c)=>m.tube('oak',c,[[a*x,.341,z],[a*(x+w),.341,z]],r,20)
    wheel(.28,.164,.023,iron);wheel(.305,.146,.059,oak);wheel(.365,.112,.026,0x986d43);wheel(.388,.049,.026,steel)
    m.box('plain',iron,s*.371,.46,a*.41,.032,.56,.054)
    for(const h of [.58,.91])m.tube('plain',steel,[[s*.37,h,a*.41],[s*.404,h,a*.41]],.018,6)
   }
   for(let i=0;i<4;i++){
    m.box('oak',i%2?0x686359:oak,s*.329,.541+i*.11,0,.066,.106,1.14)
    m.box('oak',oak,0,.541+i*.11,s*.535,.596,.106,.063)
   }
   m.box('plain',iron,s*.337,.982,0,.088,.033,1.17)
   m.box('plain',iron,0,.982,s*.54,.61,.033,.09)
  }
 }
 function platform(m){
  for(let i=0;i<7;i++)m.box('oak',oak,0,-.058,i*.12-.17,1,.085,.117)
  for(const s of sides){
   m.box('plain',iron,s*.46,-.133,.18,.078,.077,.95)
   m.box('oak',oak,s*.46,0,.24,.08,1.82,.085)
   m.box('plain',iron,s*.46,1.66,.24,.094,.16,.102)
   m.tube('plain',steel,[[s*.46,1.77,.19],[s*.46,1.77,.307]],.021,6)
   m.box('oak',oak,s*.46,.88,.19,.081,.075,.85)
   m.beam('plain',iron,[s*.46,0,.61],[s*.46,.9,.24],.04,.04)
  }
  m.box('oak',oak,0,1.82,.24,1.02,.14,.12)
 }
 function prop(m){
  m.round('oak',0x362f28,0,0,0,.138,.13,.136,9)
  m.round('oak',oak,0,.13,0,.136,.87,.119,9)
  for(const s of sides){
   for(let j=0;j<10;j++){
    const i=j+(s>0?10:0),r=.035+.064*hash(i,71)
    chip(m,hash(i,3)*.7-.35,s*(.15+hash(i,9)*.11),r,.28*r,i)
   }
   m.box('oak',s>0?0x655d50:0x39322c,0,s>0?.944:0,0,s>0?1.6:.51,.056,.31)
   m.beam('oak',oak,[s*.091,.672,0],[s*.65,.95,0],.132,.14)
   for(const h of [.12,.85]){
    m.round('plain',iron,0,h,0,.146,.023,.146,12)
    m.tube('plain',steel,[[0,h+.012,s*.12],[0,h+.012,s*.154]],.018,6)
   }
  }
 }
 const dust=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0xb39773}),52)
 const pose=new T.Object3D(),crew=mineCrew(root)
 dust.frustumCulled=false;root.add(dust)
 return (v,eye,g)=>{
  for(const set of stock.values())set.used=0
  const near=(x,y,z)=>Math.hypot(x-eye.x,y-eye.y,z-eye.z)<26
  for(const p of v.mineProps||[])if(near(p.x,p.y,p.z))place('prop',prop,p.x,p.y,p.z,0,p.h)
  const rider=g.walker
  sketch(g)
  for(const t of v.mineRails||[]){
   if(Math.hypot(t.x-eye.x,t.z-eye.z)>t.length+30)continue
   for(let i=0;i<=t.length;i++){
    const p=trackAt(t,i)
    if(near(p.x,p.y,p.z))place('rails'+i%5,rails,p.x,p.y,p.z,Math.atan2(p.dx,-p.dz),1,i%5,Math.atan(p.dy))
   }
   const d=rider?.rung?.id===t.id?rider.rung.at:freightAt(t,g.w.time)
   const p=trackAt(t,d),{x,z}=p,yaw=Math.atan2(p.dx,-p.dz),tip=Math.atan(p.dy)
   if(near(x,p.y,z)){
    place('wagon',wagon,x,p.y,z,yaw,1,0,tip)
    if(t.freight?.loaded&&g.w.time<=t.freight.start+t.freight.duration)place('ore',load,x,p.y+.77,z,yaw)
   }
  }
  for(const l of v.shafts||[])if(l.hoist){
   let y=rider?.rung?.id===l.id?rider.y:freightAt(l,g.w.time)
   // An empty cage comes to whoever stands at either end of its shaft.
   if(rider?.rung?.id===l.id||l.freight&&g.w.time<=l.freight.start+l.freight.duration||g.players?.some(p=>p.id!==g.p.id&&p.travel?.rung?.id===l.id))cages.delete(l.id)
   else{
    const c=cages.get(l.id)??{y,at:g.clock},near=rider&&Math.hypot(rider.x-l.x,rider.z-l.z)<14,to=near?Math.abs(rider.y-l.y0)<Math.abs(rider.y-l.y1)?l.y0:l.y1:c.y,go=Math.min(.1,g.clock-c.at)*5
    c.y+=Math.max(-go,Math.min(go,to-c.y));c.at=g.clock;cages.set(l.id,c);y=c.y
   }
   if(near(l.x,y,l.z)){
    place('platform',platform,l.x,y,l.z,l.yaw)
    if(l.freight?.loaded&&g.w.time<=l.freight.start+l.freight.duration)place('ore',load,l.x,y+.05,l.z,l.yaw)
   }
   const x=l.x-.24*Math.sin(l.yaw),z=l.z+.24*Math.cos(l.yaw)
   if(Math.hypot(x-eye.x,z-eye.z)>26)continue
   for(const s of sides){
    const a=x+s*.46*Math.cos(l.yaw),b=z+s*.46*Math.sin(l.yaw)
    place('rope',m=>m.tube('hemp',0xad8559,[[0,0,0],[0,1,0]],.021),a,y+1.92,b,0,l.y1-y+.51)
    const bottom=l.y0+l.y1-y+.57,dx=.32*Math.sin(l.yaw),dz=.32*Math.cos(l.yaw)
    place('rope',null,a+dx,bottom,b-dz,0,l.y1-bottom+2.42)
    if(near(a,bottom,b))place('weight',m=>{
     m.box('rock',0x77695e,0,0,0,.217,.71,.208)
     for(const h of [.09,.55])m.box('plain',iron,0,h,0,.231,.069,.222)
    },a+dx,bottom,b-dz,l.yaw)
    if(near(a,l.y1,b))place('head',m=>{
     m.box('oak',oak,0,-.28,-.91,.14,2.96,.14)
     m.box('oak',oak,0,2.55,-.46,.16,.17,1.46)
     m.beam('oak',oak,[0,1.64,-.91],[0,2.55,.05],.1,.1)
     m.tube('oak',0xa27a51,[[-.078,2.43,-.16],[.078,2.43,-.16]],.16,16)
     m.tube('hemp',0xad8559,Array.from({length:9},(_,i)=>[0,2.43+.17*Math.sin(tau*i/16),-.16+.16*Math.cos(tau*i/16)]),.022,5)
     m.tube('plain',steel,[[-.1,2.43,-.16],[.1,2.43,-.16]],.057,10)
    },a,l.y1,b,l.yaw)
   }
  }
  for(const set of stock.values())for(let i=set.used;i<set.parts.length;i++)set.parts[i].visible=false
  dust.count=0
  const roof=g.roofDust
  if(roof&&g.clock-roof.at<2.6){
   for(let i=0;i<52;i++){
    const t=g.clock-roof.at-i*.017
    if(t<0||t>1.65)continue
    pose.position.set(roof.x+Math.sin(i*5)*(.8+t*.23),roof.y-t*t*2.8,roof.z+Math.cos(i*7)*.73)
    pose.scale.setScalar((.004+.002*(i%6))*Math.min(1,2-t));pose.updateMatrix()
    dust.setMatrixAt(dust.count++,pose.matrix)
   }
   dust.instanceMatrix.needsUpdate=true
  }
  dust.visible=dust.count>0
  return crew(v,eye,g)
 }
}
