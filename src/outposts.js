import {newGround} from './newGround.js'
import {buildersOf,landAt} from '../shared/stores.js'
import {entrance} from './holdIndoors.js'
import {removeTarget,lookingAt} from './buildRemove.js'
import {startingSite} from './buildStart.js'
import {groundAim,extension,deckAim} from './buildAim.js'
import {buildGhost} from './buildGhost.js'
import {houseSurvey} from './joinery.js'
import * as T from 'three'
import {structure,construction,disposeBuild} from './foundation.js'
import {gauge} from './earthworks.js'
import {panelField} from './panelField.js'
import {upstairs} from './upstairs.js'
import {plans,inside,distance,size} from '../shared/rules.js'
import {footing,tieFloor,gridBay,supportsStilts} from '../shared/foundation.js'
import {mayStand,settleOn,restOn,bearing} from '../shared/standing.js'
import {survey as lieOf} from '../shared/carpentry.js'
import {wallAim} from '../shared/torches.js'
import {outpostError,placementError} from '../shared/lakeside.js'
import {nearbyGrove} from '../shared/grove.js'
import {moorage,gapOf,swath,isPier} from '../shared/works.js'

export function makeOutposts(scene,chart){
 const entries=new Map(),measure=gauge(scene,chart),field=panelField(scene),above=upstairs(scene),fits=new Map()
 const ray=new T.Raycaster(),point=new T.Vector3()
 const cursor=new T.Group(),holo=buildGhost()
 const front=new T.Mesh(new T.ConeGeometry(.32,.91,3),new T.MeshBasicMaterial({color:0xffe9ac,depthTest:false,transparent:true}))
 front.rotation.x=Math.PI/2;front.renderOrder=90
 cursor.userData.mineKeep=true
 cursor.add(front);scene.add(cursor)
 let preview,key='',mown='',mark=''
 // What has to come down first: a ring round every tree and rock in the way.
 const doomed=new T.InstancedMesh(new T.RingGeometry(.8,1,28).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffb45e,transparent:true,opacity:.85,depthTest:false}),40),size_=new T.Vector3(),flat=new T.Quaternion(),spot=new T.Vector3()
 doomed.count=0;doomed.frustumCulled=false;doomed.renderOrder=89;scene.add(doomed)
 function clears(b,town){
  const k=[b.kind,b.x,b.z,b.r,Object.keys(town.felled).length].join();if(k===mown)return mark;mown=k
  let n=0,trees=0,rocks=0
  if(!isPier(b.kind))for(const o of nearbyGrove(chart.source||chart,b.x,b.z,13)){if(town.felled[o.id]||!inside(b,o,swath(b,o)))continue;if(o.type==='tree')trees++;else rocks++;if(n<40){size_.setScalar(Math.max(.45,o.radius*1.25+.25));mat.compose(spot.set(o.x,chart.height(o.x,o.z)+.3,o.z),flat,size_);doomed.setMatrixAt(n++,mat)}}
  doomed.count=n;doomed.instanceMatrix.needsUpdate=true
  return mark=[trees&&trees+(trees===1?' tree':' trees'),rocks&&rocks+(rocks===1?' rock':' rocks')].filter(Boolean).join(' and ')
 }
 // Where a barge or a ship could lie: looked for a little at a time, and shown on the bank.
 const shoals=new T.InstancedMesh(new T.RingGeometry(.34,.62,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x7be9d5,transparent:true,opacity:.75,depthTest:false}),160),found=new Map(),mat=new T.Matrix4()
 shoals.count=0;shoals.frustumCulled=false;shoals.renderOrder=89;shoals.visible=false;scene.add(shoals)
 let sounding=''
 function sound_(b){
  if(sounding!==b.kind){sounding=b.kind;found.clear()}
  const start=performance.now(),i0=Math.round(b.x/3),j0=Math.round(b.z/3)
  for(let R=0;R<15&&performance.now()-start<4;R++)for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++){
   if(Math.max(Math.abs(i),Math.abs(j))!==R)continue
   const k=(i0+i)+','+(j0+j);if(found.has(k))continue
   const x=(i0+i)*3,z=(j0+j)*3,h=chart.height(x,z);let ok=null;if(h>.05&&h<(b.kind==='wharf'?1.7:2.2))for(let r=0;r<4&&!ok;r++)if(!moorage({kind:b.kind,x,z,r},chart).error)ok=[x,h,z];found.set(k,ok)
  }
  let n=0;for(const [k,p] of found){if(!p||n>=160||Math.hypot(p[0]-b.x,p[2]-b.z)>46)continue;mat.makeTranslation(p[0],p[1]+.25,p[2]);shoals.setMatrixAt(n++,mat)}
  shoals.count=n;shoals.instanceMatrix.needsUpdate=true
 }
 function survey(s,camera,q,g){
  const below=!q.cave&&chart.source.height(q.x,q.z)>q.y+1&&chart.map.size
  const land=g.w.province
  const town=below?{...land,builds:land.builds.filter(o=>Math.abs(o.y-q.y)<2)}:land
  if(below)s.first=true
  const opening=!s.first&&s.startAim&&(!s.house||s.house.base)
  if(opening){
   s.startAim=false
   const b=startingSite(s,q,town,chart,g.players)
   s.x=b.x;s.z=b.z;s.r=b.r;s.suggested=b
   s.mx=innerWidth/2;s.my=innerHeight/2
  }
  const level=Math.max(0,chart.height(s.x,s.z))
  if(!s.first){
   camera.position.set(s.x+Math.sin(s.bearing)*s.zoom*.55,level+s.zoom,s.z+Math.cos(s.bearing)*s.zoom*.55)
   camera.fov=48;camera.lookAt(s.x,level,s.z)
   camera.updateProjectionMatrix()
  }
  camera.updateMatrixWorld()
  if(s.room){
   cursor.visible=doomed.visible=shoals.visible=false;s.clears='';s.snapped=false;s.site=null
   const o=g.rooms.aim(camera)
   s.ghost={kind:'deck',x:o.x??q.x,z:o.z??q.z,r:0};s.error=o.error||'';return
  }
  if(s.house&&!s.house.base){
   cursor.visible=doomed.visible=shoals.visible=false;s.clears='';s.snapped=false
   return houseSurvey(g,camera,scene,field)
  }
  ray.setFromCamera(s.first?{x:0,y:0}:{x:s.mx*2/innerWidth-1,y:1-s.my*2/innerHeight},camera)
  let h=level
  const what=s.house?.kind,rise=Math.max(0,s.rise),b={kind:s.kind,r:s.r,trestle:s.trestle,rise,step:s.rise,block:what==='block'||what==='brick',...what==='brick'&&{skin:'brick'}}
  if(below)b.mine=q.y
  const lay=b.kind!=='deck'&&mayStand(b.kind)
  const grid=s.snap&&b.kind==='deck'
  let top
  const wall=b.kind==='torch'&&!s.pin&&wallAim(chart,town.builds,ray.ray.origin,ray.ray.direction,q,s.first?7:4*s.zoom)
  const next=s.pin||grid&&extension(town.builds,ray.ray,s.first?15:2*s.zoom)
  s.snapped=!!next&&!s.pin
  if(wall){Object.assign(b,wall,{r:0});s.suggested=null}
  else if(next){
   b.x=next.x;b.z=next.z;if(!grid)tieFloor(b,town.builds,next.id??next.tie)
  }else if(lay&&(top=deckAim(town.builds,ray.ray,s.first?30:4*s.zoom,chart))){
   Object.assign(b,top)
   const at=s.snap&&settleOn(b,town.builds);if(at){Object.assign(b,at);s.snapped=true}
   else{b.x=Math.round(b.x*10)/10;b.z=Math.round(b.z*10)/10}
   s.suggested=null
  }else if(below){
   const {origin,direction}=ray.ray
   const hit=chart.ray(origin,direction,8.5)||ray.ray.at(3,point)
   const [sx,sz]=size(b)
   const pull=hit.y>q.y+.6?Math.abs(direction.x)*sx/2+Math.abs(direction.z)*sz/2+.18:0
   b.x=Math.round((hit.x-pull*direction.x)*2)/2
   b.z=Math.round((hit.z-pull*direction.z)*2)/2
  }else if(s.first){
   const at=groundAim(chart,ray.ray,Math.min(28,Math.max(grid?14:8,Math.hypot(...size(b))+4)))
   b.x=Math.round(at.x*2)/2;b.z=Math.round(at.z*2)/2
  }else for(let i=0;i<4;i++){
   ray.ray.at((h-camera.position.y)/ray.ray.direction.y,point)
   b.x=Math.round(point.x*2)/2;b.z=Math.round(point.z*2)/2
   h=Math.max(0,chart.height(b.x,b.z))
  }
  if(s.suggested&&(s.suggested.x!==b.x||s.suggested.z!==b.z))s.suggested=null
  if(grid){
   gridBay(b,town.builds,next?.id??next?.tie)
   s.snapped=!!b.tie
   // Timber that has to reach down any way goes on posts by itself.
   if(!b.block&&!b.trestle&&(rise||b.tie!=null&&b.datum-lieOf(chart,b).low>1.1))b.trestle=true
  }else if(s.snap&&!next&&!top&&!s.suggested&&b.kind!=='torch'){
   let anchor,best=.8,snap
   const [w,d]=size(b)
   for(const other of town.builds){
    if(distance(b,other)>22)continue
    const [u,v]=size(other)
    for(const sign of [-1,1])for(const [dx,dz] of [[(u+w)*sign/2,0],[0,(v+d)*sign/2]]){
     const air=Math.ceil(gapOf(b,other)*2)/2,candidate={x:other.x+dx+Math.sign(dx)*air,z:other.z+dz+Math.sign(dz)*air},gap=distance(b,candidate)
     if(gap<best){best=gap;snap=candidate;anchor=other.id}
    }
   }
   // Beside a floor or a house its own floor comes level with that one, on posts if
   // it has to, and from there up or down as one likes.
   if(snap){s.snapped=true;Object.assign(b,snap)
    if(supportsStilts(b.kind)){
     const level={...b,trestle:true,rise:0}
     if(tieFloor(level,town.builds,anchor)&&(s.trestle||Math.abs(footing(b,chart,plans[b.kind]).y-level.datum)>.08&&!outpostError(town,chart,level)))Object.assign(b,level)
    }
   }
  }
  if(lay&&bearing(b,town.builds).length)restOn(b,town.builds,chart)
  // A jetty points at the lake by itself, until somebody turns it.
  if(isPier(b.kind)){
   if(s.auto===undefined||s.auto===s.r){let best=null;for(let r=0;r<4;r++){const m=moorage({...b,r},chart);if(!m.error&&(!best||m.jetty<best.L))best={r,L:m.jetty}}if(best)s.r=s.auto=b.r=best.r;else s.auto=s.r}
   sound_(b)
  }else shoals.count=0
  s.ghost=b
  const plan=plans[b.kind]
  const site=s.site=footing(b,chart,plan)
  s.error=distance(b,q)>43?'Move within 43 metres':placementError(town,chart,b,q,g.players,g.p.id,below)
  if(s.first&&!s.pin&&ray.ray.direction.y>.2)s.error='Aim towards the ground'
  if(!s.error&&b.kind==='camp'&&g.p.goods.wood<site.cost.wood)s.error='Fell a tree for two timber'
  if(below&&distance(b,q)>9)s.error='Stand closer on dry rock'
  s.clears=below?'':clears(b,town)
  const builders=landAt(town,b.x,b.z)?.builders||'human'
  const tag=[builders,b.kind,!!wall,!!below,b.block,b.skin,b.on,b.trestle,site.baseDepth,site.jetty,site.posts?.join(),site.steps,site.ladder].join('/')
  if(key!==tag){
   key=tag
   if(preview)disposeBuild(preview)
   preview=structure({...b,...site,builders,baseDepth:Math.min(6,site.baseDepth||0)||undefined})
   if(below&&b.kind==='lamp')preview.scale.y=.75
   holo.apply(preview)
   cursor.add(preview)
  }
  cursor.position.set(b.x,site.y,b.z)
  cursor.rotation.y=wall?b.turn:b.r*Math.PI/2
  front.position.set(0,.3,plan.d*.5+.65)
  holo.set(cursor.position,s.error)
  // Nothing is held in front of a building one is only looking at.
  preview.visible=!lookingAt(s);front.visible=preview.visible&&b.kind!=='torch'
 }
 function inspect(g,camera){
  const q=g.walker
  cursor.visible=!!q&&g.mode==='survey'
  shoals.visible=cursor.visible&&isPier(g.survey.kind);doomed.visible=cursor.visible
  if(!shoals.visible&&found.size)found.clear()
  if(cursor.visible){survey(g.survey,camera,q,g);g.survey.room?g.survey.remove=g.rooms.look():removeTarget(g,camera,entries)}
  measure({clean:g.clean,land:g.w.province,mode:q?g.mode:'none',p:q?{...q,tool:g.p.tool}:g.p,stroke:g.stroke,width:g.width,swim:q?.swim,gradeAt:g.gradeAt,digAt:g.digAt,digBlocked:g.digBlocked})
 }
 const came=newGround((chart.source||chart).country,180,700)
 function update(g,camera,enclosed=false){
  const under=came()
  if(under)for(const b of g.w.province.builds){
   const obj=entries.get(b.id)
   if(obj&&!obj.userData.mineKeep&&under(b.x-48,b.z-48,96))obj.userData.refit=true
  }
  const seen=new Set()
  let until=0
  for(const b of g.w.province.builds){
   const mine=Number.isFinite(b.mine)
   if(enclosed&&!mine)continue
   if(mine?Math.hypot(b.x-camera.position.x,b.z-camera.position.z,b.y-camera.position.y)>48:Math.hypot(b.x-camera.position.x,b.z-camera.position.z)>1450)continue
   seen.add(b.id)
   let obj=entries.get(b.id)
   const custom=b.kind==='cottage'&&!!b.furniture
   // How its panels are cut depends on the bays around it as well.
   if(b.fit&&fits.get(b.id)?.[0]!==b.fit)fits.set(b.id,[b.fit,JSON.stringify(b.fit)])
   const cut=b.fit&&fits.get(b.id)[1]
   const builders=buildersOf(g.w.province,b)
   // Stream the view of a new town and refit an existing one over several
   // frames. Keep the old drawing live until its replacement is ready.
   const doused=b.doused>g.w.time
   let redraw=!obj||obj.userData.refit||obj.userData.builders!==builders||obj.userData.doused!==doused
   if(redraw&&!mine&&b.done){
    const now=performance.now()
    if(!until)until=now+3
    else if(now>until&&Math.hypot(b.x-camera.position.x,b.z-camera.position.z)>10){
     if(!obj)continue
     redraw=false
    }
   }
   if(redraw||obj.userData.done!==b.done||obj.userData.level!==(b.level||0)||obj.userData.stage!==!!b.stage||obj.userData.joinRev!==(b.joinRev||0)||obj.userData.base!==b.baseDepth||obj.userData.fit!==cut||obj.userData.custom!==custom){
    if(obj){obj.userData.doors?.removeFromParent();field.remove(b.id,g.clock*1000);disposeBuild(obj)}
    obj=structure({...b,builders,doused},(x,z)=>mine?chart.floor(x,b.y,z):chart.height(x,z))
    // Keep the lantern below a gallery ceiling, level with the rock light.
    if(mine&&b.kind==='lamp')obj.scale.y=.75
    obj.userData.mineKeep=mine
    if(b.goods&&b.done)obj.userData.lid=obj.getObjectByName('Chest lid')
    obj.userData.builders=builders;obj.userData.doused=doused
    obj.userData.custom=custom
    obj.userData.joinRev=b.joinRev||0;obj.userData.base=b.baseDepth;obj.userData.fit=cut
    if(!b.done)obj.userData.grow=construction(obj,b)
    obj.userData.done=b.done;obj.userData.level=b.level||0;obj.userData.stage=!!b.stage
    obj.position.set(b.x,b.y,b.z);obj.rotation.y=b.turn??b.r*Math.PI/2
    if(b.done&&(b.kind==='cabin'||b.kind==='cottage')){
     const doors=new T.Group();doors.name='Entrance';doors.position.set(b.x,b.y,b.z);doors.rotation.y=b.r*Math.PI/2
     doors.updateMatrix();doors.matrixAutoUpdate=false;doors.matrixWorldAutoUpdate=false;doors.updateMatrixWorld(true)
     doors.userData.mineKeep=mine;scene.add(doors);obj.userData.doors=doors;obj.userData.entrance=entrance(doors,b.kind)
    }
    // Batch all finished structures (including closed chests, cabins, cottages) into panelField cells.
    if(b.done&&!mine){
     if(obj.userData.lid){obj.updateMatrixWorld(true);const lid=obj.userData.lid;obj.traverse(m=>{m.matrixAutoUpdate=false;if(m!==lid&&(!lid||!m.children.includes(lid)))m.matrixWorldAutoUpdate=false})}
     field.add(b.id,obj,g.clock*1000)
    }else scene.add(obj)
    entries.set(b.id,obj)
   }
   obj.userData.entrance?.(b.entry)
   if(!b.done)obj.userData.grow(b.count/b.total)
   const lid=obj.userData.lid
   if(lid){
    const open=g.players.some(p=>p.chest===b.id),target=open?-1.78:0
    const dt=g.clock-(lid.userData.time??g.clock)
    lid.userData.time=g.clock
    const gap=target-lid.rotation.x
    if(gap){lid.rotation.x=Math.abs(gap)<.002?target:target-gap*Math.exp(-12*dt);lid.updateMatrix();lid.updateMatrixWorld(true)}
    if(!obj.userData.mineKeep)field.live(b.id,open||lid.rotation.x!==0)
   }
  }
  for(const [id,obj]of entries)if(!seen.has(id)&&(!enclosed||obj.userData.mineKeep)){obj.userData.doors?.removeFromParent();field.remove(id,g.clock*1000);disposeBuild(obj);entries.delete(id);fits.delete(id)}
  if(enclosed)return
  field.update(camera,g.clock*1000);above(g,camera.position)
 }
 return {update,inspect}
}
