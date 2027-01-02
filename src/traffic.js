import {workingShip} from './quayWork.js'
import {towScene} from './towScene.js'
import {deckTent} from './deckTent.js'
import {deck,foot,gang,living} from '../shared/icebound.js'
import {ride} from './webgpu/lakeMotion.js'
import {distantBoats} from './webgpu/placesShips.js'
import {lanternLight} from './webgpu/placesEffects.js'
import {deckLoad} from '../shared/barges.js'
import {founder,escapeTime} from '../shared/marine.js'
import {rescue} from './foundering.js'
import * as T from 'three'
import {craft,craftOf,around,whereAt,boatById} from '../shared/traffic.js'
import {makeFerries} from './ferries.js'
import {needKtx2} from './ktxStream.js'
import {whenLoaded} from './surfaces.js'
import {warmLayout} from './webgpu/warmLayout.js'
import {model,palette,silhouette,variants} from './craft.js'
import {oar,dispose} from './boatwright.js'
import {Mason} from './portsMason.js'
import {yard,canvasFor,paintFlag,sailcloth} from './shipwright.js'
import {flying} from '../shared/colours.js'
import {pipeSmoke} from './shipCompany.js'
import {burning} from './flames.js'
import {stock} from './props.js'
import {carry} from './optics.js'

// Everybody else on the water. Close to, a boat is built plank by plank and has
// people in her who row her, mend nets and look up as you go by. Further off she
// is a few hundred triangles, and at night she is a lamp and what the lake makes of it.
const {sin,cos,abs,min,max,hypot,exp,atan2,floor}=Math
const wrap=a=>atan2(sin(a),cos(a)),damp=T.MathUtils.damp,smooth=T.MathUtils.smoothstep
const dyes=[0xffffff,0xf4e6c6,0xb9654a,0xe0ab66,0x9fb6c0,0xe9dcc0,0x9c775c,0xffffff,0xd08c62].map(c=>new T.Color(c))
const cap=90,plainly=new Set(['pedlar','raft','racer'])
const heights={yawl:8.6,skiff:2.1,punt:2.4,canoe:2.2,barge:9.8,raft:8.2,racer:8.2,pedlar:5,packet:10.6,trader:15.4}

function farMaterial(){
 const m=new T.MeshStandardMaterial({name:'Distant boats',vertexColors:true,roughness:.86,side:T.DoubleSide})
 m.kw=distantBoats()
 return m
}
// A lamp a mile off is a point with a glow round it, and under it a broken
// yellow road across the water towards whoever is looking.
function lanterns(u){
 const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.attributes={...q.attributes};const site=new T.InstancedBufferAttribute(new Float32Array(cap*2*4),4).setUsage(T.DynamicDrawUsage),kind=new T.InstancedBufferAttribute(new Float32Array(cap*2),1);for(let i=0;i<cap*2;i++)kind.setX(i,i%2)
 g.setAttribute('site',site);g.setAttribute('kind',kind);g.instanceCount=0
 const m=lanternLight(u.time)
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.matrixWorldAutoUpdate=false;mesh.renderOrder=6;mesh.name='Boat lanterns';return {mesh,site,material:m}
}
// Slots are filled from the front on each visit. The rest are spare
// even if the previous frame had more boats.
function upload(attribute,count){
 attribute.clearUpdateRanges()
 attribute.addUpdateRange(0,count*attribute.itemSize)
 attribute.needsUpdate=true
}
// Laid up for the winter: nobody aboard, no lamp, and the ice holds her still.
const frozen=s=>s.laid&&!s.speed
export function makeTraffic(scene,chart,g,throng,quality,u){
 const low=quality==='low',high=quality==='high',reach=low?1500:high?3000:2300,fine=low?48:high?190:140,folk=low?12:high?46:30,close=low?2:high?9:6
 const root=new T.Group();root.name='Traffic';scene.add(root)
 const cloths=new Map(),far=new Map(),stuff=farMaterial(),lamps=lanterns(u),live=new Map();root.add(lamps.mesh)
 // Even an undefined kw property changes Three's shader key. Only
 // the dye differs from the canvas we drew behind the curtain.
 const tinted=i=>{
  let m=cloths.get(i)
  if(!m){
   const c=palette().canvas
   m=c.clone();m.defines={...c.defines}
   if(c.kw)m.kw=c.kw
   m.color.multiply(dyes[i]);cloths.set(i,m)
  }
  return m
 }
 // The oars and paddles that are really in somebody's hands.
 const shaft=(L,o)=>{const b=new Mason();oar(b,[0,0,0],[0,0,L],o);return b.batches.oak.geometry()}
 const blades={pair:[shaft(2.75,{r:.021,wide:.075}),2.75],paddle:[shaft(1.62,{r:.017,wide:.1}),1.62],sweep:[shaft(6.4,{r:.04,wide:.17}),6.4]},held={}
 for(const [k,[geo]] of Object.entries(blades)){const m=held[k]=new T.InstancedMesh(geo,yard().oak,48);m.count=0;m.frustumCulled=false;m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false;m.castShadow=!low;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.name='Oars · '+k;root.add(m)}
 function crowdOf(k){
  let m=far.get(k);if(m)return m
  const geo=silhouette(k);m=new T.InstancedMesh(geo,stuff,64);geo.setAttribute('dye',new T.InstancedBufferAttribute(new Float32Array(192),3).setUsage(T.DynamicDrawUsage));m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false;m.count=0;m.name='Far · '+k;root.add(m);far.set(k,m);return m
 }
 const crossing=towScene(root,g)
 const survivors=rescue(root,g,throng)
 const ferries=makeFerries(g,chart,throng)
 const list=[],hands=[new T.Vector3(),new T.Vector3()],P=new T.Vector3(),Q=new T.Vector3(),M=new T.Matrix4(),E=new T.Euler(),up=new T.Vector3(),sideways=new T.Vector3()
 const frustum=new T.Frustum(),ball=new T.Sphere()
 let wait=0,cx=1e9,cz=1e9
 // Hers is whoever really went, and her deck is what was really carried aboard.
 const laden=o=>deckLoad(o.line)
 // A shore sighting, only while at the signal posts. Use the traffic
 // ketches, their crews, deck cargo, sea motion and actual flown cloth.
 const escorts=[0,1].map(i=>({id:-4810-i,k:'trader',seed:17+i,post:i+1}))
 let answering
 function convoy(near,t,ex,ez){
  const job=g.p?.jobs?.open?.['salt.dawn']
  if(!job||!g.walker||g.walker.row||hypot(ex+2179,ez+9012)>31)return
  const d=g.townAt?.()
  if(d?.port.id!=='salt')return
  for(const o of escorts){
   const l=of(o),stern=o.post===2
   const at=d.world(stern?-27:24,stern?109:126)
   l.x=at.x;l.z=at.z;l.d=hypot(ex-at.x,ez-at.z);l.yaw=d.yaw-1.13;l.v=0;l.seen=t
   Object.assign(l.s,at,{speed:0,way:0,stop:true,yaw:l.yaw})
   near.push(l)
  }
 }
 function colours(l,t){
  const raised=l.o.post===2&&g.p.jobs.open['salt.dawn'].s>0
  if(!raised){
   if(l.o.post===2)answering?.flag.removeFromParent()
   return
  }
  const ship=g.p.ship,id=flying(ship)
  if(!ship?.fit)return
  if(!answering||answering.id!==id||answering.paint!==ship.fit.paint){
   if(answering){
    answering.flag.removeFromParent()
    const m=answering.cloth.mesh
    m.geometry.dispose();m.material.map.dispose();m.material.dispose()
   }
   const mat=canvasFor(ship,false,256)
   if(id)paintFlag(mat,id)
   const flag=new T.Group()
   flag.position.set(0,11.96,6.4);flag.rotation.y=-1.52
   answering={id,paint:ship.fit.paint,flag,cloth:sailcloth(flag,mat,'flag',3.6,1.9,true)}
  }
  if(answering.flag.parent!==l.rig.root)l.rig.root.add(answering.flag)
  answering.cloth.draw(t,.95,.7,1)
 }
 const of=o=>{let l=live.get(o.id);if(l&&l.o!==o&&o.line)l.o=o;if(!l)live.set(o.id,l={o,s:{},ox:0,oz:0,roll:0,shy:0,manned:false,rig:null,seen:0,wave:-99,dye:dyes[plainly.has(o.k)?0:o.line?2:(o.seed*7)%dyes.length],tint:(o.seed*7)%dyes.length,variant:o.line?laden(o):o.seed%variants[o.k],lift:o.seed%60*.1});return l}
 function strip(l){
  l.manned=false
  if(!l.rig)return
  if(l.rig.dispose){l.rig.dispose();l.rig=null;return}
  const {goods,fire,wick,quarters,root:r}=l.rig
  if(l.rig.tackle)dispose(l.rig.tackle)
  dispose(goods);fire?.geometry.dispose();wick?.geometry.dispose();quarters?.dispose()
  r.removeFromParent();l.rig=null
 }
 function winterRig(r,proto,b){
  const group=new T.Group(),lit=living(b)
  r.add(group)
  const sheet=canvasFor({fit:{crest:lit&&b.kind==='wood'?'sun':'star',paint:b.kind==='wood'?'human':'elf',sail:'yard'}},true,256)
  const tent=deckTent(group,proto.k,palette(),sheet,g.lamps)
  const lights=burning([-1,1].flatMap(i=>[['wick',i*7.13,1.04,gang+.78,.13,.2],['halo',i*7.13,1.04,gang+.78,3.6]]))
  const spark=burning([['spark',0,0,0,.25,1],['wick',0,0,0,.19,.24],['smoke',0,0,0,.37,.14]])
  group.add(lights,spark)
  const point=new T.Vector3()
  return {kind:b.kind,draw(s,t,time,day){
   const c=s.winterCamp
   tent(lit?s:{winterCamp:{...c,fighting:true}},t,day)
   lights.visible=day<.76
   if(lights.visible&&g.lamps)for(const i of [-1,1]){
    r.localToWorld(point.set(i*(foot-.27),1.04,gang+.78))
    g.lamps.move(point.x,point.y,point.z,7,1)
   }
   spark.visible=c.fuse>time
   if(spark.visible)spark.position.set(-1.19,deck+.22,5.8-(c.fuse-time)*.35)
  },dispose(){dispose(group);sheet.map.dispose();sheet.dispose()}}
 }
 function rig(l){
  const camp=l.s.winterCamp,proto=model(l.o.k,l.variant,camp?.kind),r=proto.root.clone(true);r.traverse(o=>{if(o.isMesh){if(o.userData.canvas)o.material=tinted(plainly.has(l.o.k)||l.o.line?0:l.tint);o.castShadow=!low&&o.castShadow}})
  const goods=stock(proto.goods);r.add(goods);let fire=null
  const at=[];if(proto.fire){const [x,y,z]=proto.fire;at.push(['flame',x,y,z,.9,1.1],['flame',x+.2,y,z+.1,.6,.8],['halo',x,y+.5,z,3.2])}if(proto.smoke)at.push(['smoke',...proto.smoke,proto.fire?.7:.3,proto.fire?.25:.05])
  if(at.length){fire=burning(at);r.add(fire)}
  const wick=proto.lamp?burning([['wick',proto.lamp[0],proto.lamp[1],proto.lamp[2],.03,.06],['halo',proto.lamp[0],proto.lamp[1]+.05,proto.lamp[2],1.7]]):null;if(wick)r.add(wick)
  const c=craft[l.o.k],tall=heights[l.o.k];carry(r,max(c.B*.72,tall*.3)+.3,tall,c.L*.62+.4,-.7)
  if(low)r.cullRadius=max(tall,c.L)*1.5
  root.add(r);l.rig={root:r,goods,fire,wick,proto,quarters:camp&&winterRig(r,proto,camp),square:r.getObjectByName('square'),main:r.getObjectByName('main'),fore:r.getObjectByName('fore'),stowed:r.getObjectByName('stowed')}
 }
 // Every ship that would run somebody down, with the room she takes.
 const hulls=[],knots=[]
 // Ships that lie together, or trade shots, are one thing to a man in a rowing boat:
 // he goes round the lot of them, and he makes up his mind early.
 function knot(){
  knots.length=0;const left=hulls.splice(0)
  while(left.length){
   const pack=[left.pop()]
   for(let i=0;i<pack.length;i++)for(let j=left.length;j--;){const a=pack[i],b=left[j];if(hypot(a.x-b.x,a.z-b.z)<(a.length+b.length)*.5+34)pack.push(left.splice(j,1)[0])}
   if(pack.length<2){hulls.push(pack[0]);continue}
   let x=0,z=0,r=0;for(const q of pack){x+=q.x/pack.length;z+=q.z/pack.length}for(const q of pack)r=max(r,hypot(q.x-x,q.z-z)+q.length*.5)
   knots.push({x,z,r})
  }
 }
 function give(l,dt){
  const c=craft[l.o.k],s=l.s;let push=0,px=0,pz=0,touch=false
  for(const h of knots){
   const dx=s.x+l.ox-h.x,dz=s.z+l.oz-h.z,fx=sin(s.yaw),fz=-cos(s.yaw),a=dx*fx+dz*fz,b=-dx*fz+dz*fx,R=h.r+c.B+9
   if(a>R+c.L||a<-R-110||abs(b)>R)continue
   // Whichever side her own course would have taken her.
   const home=-(s.x-h.x)*fz+(s.z-h.z)*fx,side=l.side??=home<0?-1:1,need=R-b*side;if(need<=0)continue
   const go=min(need,dt*min(9,1.4+need*.32));px+=-fz*side*go;pz+=fx*side*go;push=max(push,go/dt)
  }
  for(const h of hulls){
   const dx=s.x+l.ox-h.x,dz=s.z+l.oz-h.z;if(abs(dx)>230||abs(dz)>230)continue
   const fx=sin(h.yaw),fz=-cos(h.yaw),a=dx*fx+dz*fz,b=-dx*fz+dz*fx,half=h.length/2+c.L*.5,clear=h.beam/2+c.L*.34+1.4,v=max(0,h.speed||0),room=clear+4+v*.55
   if(a<-half-4||a>half+16+v*9||abs(b)>room)continue
   const side=b<0?-1:1,need=room-abs(b),near=a<half+3
   // Right alongside there is no time to be polite about it.
   const go=near&&abs(b)<clear?min(clear-abs(b),dt*max(9,v*1.5)):min(need,dt*min(7,1.2+need*.7))
   px+=-fz*side*go;pz+=fx*side*go;push=max(push,go/dt)
   // One knock from whoever runs into her, and then she settles. Something that
   // only lies alongside does not rock anybody.
   if(near&&abs(b)<clear+1.2){touch=true;if(!l.touch&&v>1){l.bumped=true;l.roll=min(.16,l.roll+.03+v*.012)}}
  }
  l.touch=touch
  return push?[px,pz,push]:null
 }
 let prepared=false
 function draw(dt,camera,t,time,helm){
  // A vessel leaving sight releases its last draw. Keep one empty
  // sample of each common surface for the next vessel over the horizon.
  if(!prepared&&!helm?.ashore&&g.p?.ship?.active&&g.view?.renderer.late?.all){
   prepared=true
   warmLayout(root,burning([['wick',0,0,0,.05,.1]]))
   const b=new Mason(),surfaces=palette()
   // The cabin uses the ship's own damage uniforms. It can come into
   // view well after the rest of the hull.
   const oak=g.hullOf?.(g.p.ship.id)?.getObjectByName('Ship · oak')?.material
   if(oak){surfaces.cabinOak=oak;b.box('cabinOak',0xffffff,0,0,0,1,1,1)}
   surfaces.mist=pipeSmoke
   for(const key of ['canvas','oak','deck','hull','fire','print','mist'])b.box(key,0xffffff,0,0,0,1,1,1)
   // Three includes the normal map format in the shader key. A draw
   // with the plain placeholder won't match the compressed planks.
   for(const m of [...b.finish(surfaces).children]){
    // A cold, active helm can reach these draws almost immediately.
    m.userData.approach=true
    const name=m.material.normalMap?.name
    if(!name){warmLayout(root,m);continue}
    for(const k of ['c','n']){
     const path='/materials/'+name+'.'+k+'.ktx2'
     needKtx2(path)
    }
    whenLoaded(name,()=>{
     if(m.parent!==root&&g.view?.renderer.late?.all)warmLayout(root,m)
    })
   }
  }
  const {x:ex,y:ey,z:ez}=camera.position,day=g.day??1,dark=max(1-smooth(day,.28,.62),(g.fog?.inside||0)*.7),fogged=scene.fog?.density||0
  // Up in the air everything can be seen, so there is more of it to draw.
  const R=reach*(ey>120?1.5:1)
  frustum.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  wait-=dt
  const farJump=hypot(ex-cx,ez-cz)>1500
  if((farJump||!g.shadowDue)&&(wait<0||list.more||hypot(ex-cx,ez-cz)>150)){
   // A high flyover adds a whole outer ring. The centre and scheduled
   // boats are ready this frame. Fill distant cells on the way down.
   around(chart,time,ex,ez,R,list,farJump&&(ey<=120||g.mode==='loading')?24:1)
   wait=.7;cx=ex;cz=ez
  }
  // A boat waiting by an obstruction can be outside the cell she
  // would otherwise have reached according to the timetable.
  const yields=g.p?.preview?null:g.w?.province?.yielding
  for(const id in yields){
   const at=yields[id]
   if(hypot(at.x-ex,at.z-ez)<R&&!list.some(o=>o.id===+id)){
    const o=boatById(chart,+id);if(o)list.push(o)
   }
  }
  hulls.length=0
  // The server owns detours round ships, including during a boarding
  // when the helm no longer supplies a list of enemies.
  for(const q of g.galleys?.list||[])if(q.d<2600)hulls.push({x:q.at.x,z:q.at.z,yaw:q.at.yaw+(q.at.way<0?Math.PI:0),speed:abs(q.at.speed||0),length:47,beam:15})
  if(hulls.length>1)knot();else knots.length=0
  for(const m of far.values())m.count=0
  let nl=0;const near=[],loading=[]
  for(const o of list){
   const d0=g.w?.province?.damageAtSea?.['t'+o.id]
   if(d0?.seized||d0?.plundered||d0?.sunk!=null&&time>d0.sunk+9){const l=live.get(o.id);if(l){strip(l);live.delete(o.id)}continue}
   const l=of(o);l.seen=t;l.damage=d0
   whereAt(o,escapeTime(d0,time),l.s)
   const s=l.s,c=craftOf(o),giveWay=yields?.[o.id]
   if(o.quay){
    l.x=s.x;l.z=s.z;l.yaw=s.yaw;l.time=time
    l.d=hypot(s.x-ex,s.z-ez,ey-2)
    if(l.d<(low?440:680)+(l.rig?110:0)){
     l.rig??=workingShip(l,root,g.lamps)
     const ready=l.rig.update(t,time,dt,g.seaWave,day)
     l.manned=ready&&l.d<Math.max(fine,90)&&day>.25&&d0?.sunk==null
     if(ready){if(l.d<Math.max(fine,90))loading.push(l);continue}
    }else if(l.rig)strip(l)
    if(l.d<R)far_(l,t)
    continue
   }
   if(l.rig&&l.rig.quarters?.kind!==s.winterCamp?.kind)strip(l)
   if(s.winterCamp)l.ox=l.oz=l.veer=0
   if(giveWay){
    const a=1-exp(-dt*12)
    l.gx=(l.gx??giveWay.x)+(giveWay.x-(l.gx??giveWay.x))*a
    l.gz=(l.gz??giveWay.z)+(giveWay.z-(l.gz??giveWay.z))*a
    l.ga=(l.ga??s.yaw)+wrap(giveWay.yaw-(l.ga??s.yaw))*a
    Object.assign(s,{x:l.gx,z:l.gz,yaw:l.ga,speed:giveWay.speed,way:giveWay.speed/c.v})
   }else l.gx=l.gz=l.ga=null
   if(d0?.sunk!=null)Object.assign(s,{x:d0.x,z:d0.z,yaw:d0.yaw,speed:0,way:0})
   if(o.line){const v=laden(o);if(v!==l.variant){l.variant=v;if(l.rig)strip(l)}}
   const dx=s.x+l.ox-ex,dz=s.z+l.oz-ez,d=dx*dx+dz*dz
   if(d>(R+80)**2){if(l.rig)strip(l);continue}
   // Out of the way, and back on course when it has gone by.
   if(d0?.sunk==null&&d<520*520&&(hulls.length||knots.length||l.ox||l.oz)){
    const go=s.pier||s.laid||s.head&&s.at>8&&s.at<84?null:give(l,dt)
    if(go){const nx=l.ox+go[0],nz=l.oz+go[1];if(chart.height(s.x+nx,s.z+nz)<-c.deep*.55&&chart.water(s.x+nx,s.z+nz)){l.vx=(nx-l.ox)/dt;l.vz=(nz-l.oz)/dt;l.ox=nx;l.oz=nz}l.shy=5}
    else if((l.shy-=dt)<0){const k=1-exp(-dt/13);l.vx=-l.ox*k/dt;l.vz=-l.oz*k/dt;l.ox-=l.ox*k;l.oz-=l.oz*k;if(abs(l.ox)+abs(l.oz)<.05){l.ox=l.oz=0;l.side=undefined}}else l.vx=l.vz=0
   }else l.vx=l.vz=0
   // Only a boat giving way has any sideways speed. Otherwise its
   // course and speed are already the ones on the timetable.
   let v=abs(s.speed+.01),turn=0
   if(l.vx||l.vz){
    const vx=sin(s.yaw)*(s.speed+.01)+(l.vx||0),vz=-cos(s.yaw)*(s.speed+.01)+(l.vz||0)
    v=hypot(vx,vz)
    if(v>.35)turn=wrap(atan2(vx,-vz)-s.yaw)*smooth(s.speed,.4,2)
   }
   l.veer=damp(l.veer||0,abs(turn)>2.2?0:turn*.75,1.6,dt);l.yaw=s.yaw+l.veer;l.x=s.x+l.ox;l.z=s.z+l.oz;l.v=damp(l.v??v,v,2,dt);l.d=hypot(l.x-ex,l.z-ez,(ey-2)*.8)
   if(l.d<(s.winterCamp?Math.max(fine,low?92:285):fine)+(l.rig?14:0))near.push(l);else{
    if(l.rig)strip(l)
    if(l.d<R){ball.center.set(l.x,3,l.z);ball.radius=c.L*.9;if(frustum.intersectsSphere(ball)){
     const m=crowdOf(o.k);if(m.count<64){E.set(0,-l.yaw,(frozen(s)?0:.03)*sin(t*.9+l.lift)+(o.v>3?.05*s.way:0),'YXZ');M.makeRotationFromEuler(E);const k=1+.55*smooth(l.d,350,1700);M.scale(Q.set(k,k,k));M.setPosition(l.x,frozen(s)?0:g.seaWave(l.x,l.z,t),l.z);m.setMatrixAt(m.count,M);m.geometry.attributes.dye.setXYZ(m.count++,frozen(l.s)?-1:l.dye.r,l.dye.g,l.dye.b)}}}
   }
   if(l.v>.3&&l.d<980){l.now=time;g.trails?.pass('t'+o.id,l.x,l.z,l.yaw,l.v,c.L,c.B,{past:l.past??=(age,out)=>{if(l.gx!=null){out.x=l.x-sin(l.yaw)*age*l.v;out.z=l.z+cos(l.yaw)*age*l.v}else{whereAt(o,l.now-age,out);out.x+=l.ox;out.z+=l.oz}}})}
   if(d0?.sunk==null&&(!frozen(s)||s.winterCamp)&&dark>.01&&nl<cap&&(o.seed%5||s.stop||!o.sails)){const h=l.rig?.proto.lamp||[0,o.k==='trader'?4.2:o.k==='canoe'?1.1:1.9,c.L*.4],q=cos(l.yaw),e=sin(l.yaw);for(let i=0;i<2;i++)lamps.site.setXYZW(nl*2+i,l.x+q*h[0]-e*h[2],h[1]+.05,l.z+e*h[0]+q*h[2],(o.seed%97)/97);nl++}
  }
  lamps.mesh.geometry.instanceCount=nl*2;lamps.mesh.visible=nl>0;if(nl)upload(lamps.site,nl*2);lamps.material.uniforms.power.value=dark;lamps.material.uniforms.density.value=fogged
  survivors(camera.position,time,t,near)
  convoy(near,t,ex,ez)
  crossing.show(near,t,ex,ez,of)
  close_(near,dt,camera,t,time,day);ferries.update(dt,camera,time,live,root)
  for(const [id,l] of live)if(l.seen<t-3||l.seen>t+1){strip(l);live.delete(id)}
  near.push(...loading)
  api.near=near
 }
 function close_(near,dt,camera,t,time,day){
  near.sort((a,b)=>a.d-b.d)
  // Two boats with the same idea keep off one another.
  for(let i=0;i<near.length;i++)for(let j=0;j<i;j++){const a=near[i],b=near[j];if(floor(a.o.id/8)===floor(b.o.id/8)||a.s.laid||b.s.laid)continue;const dx=a.x-b.x,dz=a.z-b.z,D=hypot(dx,dz)||1,want=(craft[a.o.k].L+craft[b.o.k].L)*.46+1.5;if(D<want){const k=min(1,want-D)*dt*1.4/D;a.ox+=dx*k;a.oz+=dz*k;b.ox-=dx*k;b.oz-=dz*k;a.shy=b.shy=2}}
  let built=g.shadowDue?1:0,people=0;for(const m of Object.values(held))m.count=0
  const byBoat=new Map()
  if(g.population?.live){
   for(const q of g.population.live.values()){
    const dh=q.person?.deckHull
    if(dh?.kind==='traffic'&&dh.oars&&q.hand?.shown){
     let list=byBoat.get(dh.id);if(!list)byBoat.set(dh.id,list=[])
     list.push(q)
    }
   }
  }
  near.forEach((l,i)=>{
   const {o,s}=l,c=craft[o.k];if(i>=close+(l.rig?1:0)){if(l.rig)strip(l);far_(l,t);return}
   if(!l.rig){if(built++){far_(l,t);return}rig(l)}
   const motion=s.winterCamp?{y:0,pitch:0,roll:0}:ride(g.seaWave,l.x,l.z,l.yaw,c.L,c.B,t),heavy=c.L>12?.55:.85
   l.roll*=exp(-dt*.7);const sail=o.k==='yawl'||o.k==='racer'||o.k==='packet'||o.k==='trader'
   const pitch=motion.pitch*heavy,roll=motion.roll*heavy*.6+(sail?-.075*s.way*(o.k==='racer'?1.9:1):0)+l.roll*sin(t*5.2),y=motion.y
   const sink=founder(l.damage,time,max(c.B*1.5,c.L*.49))
   const r=l.rig.root;r.position.set(l.x,s.ice?.67:y-sink.drop,l.z);r.rotation.set(s.ice?0:pitch,-l.yaw,s.ice?0:roll+sink.roll,'YXZ');r.updateMatrixWorld(true)
   if(o.tow)crossing.fit(l)
   l.rig.quarters?.draw(s,t,time,day)
   if(o.post)colours(l,t)
   if(l.rig.wick)l.rig.wick.visible=o.post&&g.handiwork?.signal===o.post||day<.75&&(!frozen(s)||!!s.winterCamp)
   // Her sails are up in somebody's loft until the spring.
   if(!!l.rig.bare!==frozen(s)){const bare=l.rig.bare=frozen(s);r.traverse(o=>{if(o.isMesh&&o.userData.canvas)o.visible=!bare});if(l.rig.fire)l.rig.fire.visible=!bare}
   // She lowers her sails coming in, and hoists them again on the way out.
   if(l.rig.square){
    const high=s.stop?0:smooth(s.way,.06,.48),canvas=l.rig.square
    canvas.scale.y=.035+.965*high
    canvas.position.y=8.5*(1-canvas.scale.y)
    canvas.scale.z=.27+.73*high
    canvas.position.z=-2.38*(1-canvas.scale.z)
   }
   if(l.rig.main){
    const want=s.stop||s.head&&s.at>9&&s.at<74||s.way<.2?1:0;l.furl=l.furl===undefined?want:max(0,min(1,l.furl+(want?dt:-dt)/3.4));const k=l.furl*l.furl*(3-2*l.furl),{main,fore,stowed}=l.rig
    main.visible=fore.visible=k<.985;stowed.visible=k>.8;main.scale.y=1-k*.93;main.position.y=2.4*k*.93;fore.scale.y=1-k*.95;fore.position.y=1.62*k*.95
   }
   l.time=time
   l.manned=(l.d<80||people<folk&&l.d<fine*.96)&&(!frozen(s)||s.winterCamp&&living(s.winterCamp))&&l.damage?.sunk==null
   if(!l.manned)return
   const count=l.rig.proto.crew.length
   people+=count
   const me=g.walker||g.helm?.vessel,dist=me?hypot(l.x-me.x,l.z-me.z):1e9
   if(!o.post&&!o.tow&&!s.winterCamp&&dist<62&&t-l.wave>46&&t>l.wave+4){l.wave=t;l.who=o.seed%max(1,count);api.hail?.(l)}
   const going=s.way>.12
   if(going&&l.d<fine*.8){
    for(const q of byBoat.get(o.id)||[]){
     const w=q.person.deckHull.c
     if(q.hand.clip===w.go)oars(l,w,q.hand,r)
    }
   }
  })
  for(const m of Object.values(held)){m.visible=m.count>0;if(m.count)upload(m.instanceMatrix,m.count)}
  // close_ can add a boat still waiting for its detailed hull.
  for(const m of far.values()){
   m.visible=m.count>0
   if(m.count){upload(m.instanceMatrix,m.count);upload(m.geometry.attributes.dye,m.count)}
  }
 }
 // Still waiting for her turn to be built: she keeps her distant look.
 function far_(l,t){const m=crowdOf(l.o.k);if(m.count>=64)return;E.set(0,-l.yaw,.02*sin(t+l.lift),'YXZ');M.makeRotationFromEuler(E);M.setPosition(l.x,frozen(l.s)?0:g.seaWave(l.x,l.z,t),l.z);m.setMatrixAt(m.count,M);m.geometry.attributes.dye.setXYZ(m.count++,frozen(l.s)?-1:l.dye.r,l.dye.g,l.dye.b)}
 function lay(m,from,to){
  if(m.count>=48)return
  const z=Q.subVectors(to,from).normalize();sideways.crossVectors(up.set(0,1,0),z).normalize();up.crossVectors(z,sideways);M.makeBasis(sideways,up,z);M.setPosition(from);m.setMatrixAt(m.count++,M)
 }
 const A=new T.Vector3(),B=new T.Vector3()
 function oars(l,w,who,r){
  P.set(w.x,w.y,w.z).applyMatrix4(r.matrixWorld)
  const yaw=-l.yaw+w.a,c=cos(yaw),s=sin(yaw),there=(v,o)=>o.set(P.x+c*v.x+s*v.z,P.y+v.y,P.z-s*v.x+c*v.z)
  if(!throng.palm(who,1,hands[0])||!throng.palm(who,-1,hands[1]))return
  if(w.oars==='pair')for(const i of [0,1]){there(hands[i],A);const side=(w.a?-1:1)*(i?-1:1);B.set(side*w.pin[0],w.pin[1],w.pin[2]).applyMatrix4(r.matrixWorld);Q.subVectors(B,A).normalize();A.addScaledVector(Q,-.08);lay(held.pair,A,B)}
  else if(w.oars==='paddle'){const lowHand=w.side>0?0:1;there(hands[1-lowHand],A);there(hands[lowHand],B);lay(held.paddle,A,B)}
  else{there(hands[0],A);there(hands[1],B);A.add(B).multiplyScalar(.5);B.set(...w.pin).applyMatrix4(r.matrixWorld);lay(held.sweep,A,B)}
 }
 const api={update:draw,near:[],live,list,root,hail:null,ferries,
  find(kind,x,z,time){const all=around(chart,time,x,z,6000,[]);let best=null,d=1e9;for(const o of all)if(!o.quay&&o.k===kind&&g.w?.province?.damageAtSea?.['t'+o.id]?.sunk==null){const s=whereAt(o,escapeTime(g.w?.province?.damageAtSea?.['t'+o.id],time)),r=hypot(s.x-x,s.z-z);if(r<d){d=r;best={o,s}}}return best}
 }
 return api
}
