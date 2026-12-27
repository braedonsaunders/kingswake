import * as T from 'three'
import {rockMaterial,block,scatterStone,slopeNormal,placeBoulder,rootShelves} from './wildRocks.js'
import {instances,finish,scatter} from './wildScatter.js'
import {harvest,currants} from './wildFelling.js'
import {treeModels} from './wildTrees.js'
import {meadow} from './wildGrass.js'
import {forestFloor} from './wildFloor.js'
import {canopyLimits,canopyBuffer,trimTree} from './canopy.js'
import {distance,size} from '../shared/rules.js'

export async function flora(scene,renderer,t,nodes,quality){
 const floor=forestFloor(t)
 floor.contacts(nodes,{})
 const fields=scatter(scene,t)
 const stone=rockMaterial(t)
 const bed=rockMaterial(t,0,true)
 scatterStone(fields.base,quality,stone,bed,fields.addPatch)
 const wind={survey:{value:new T.Vector3()},eye:{value:new T.Vector3()},time:{value:0},contact:{value:new T.Vector3()}}
 const fern=meadow(fields,floor,quality,wind)
 fields.init()
 const rocks=[32,283,5143].map(seed=>[[{mesh:instances(scene,block(seed,true),stone,nodes.length,true,'Ironstone')}]])
 const {pines,maples,berries,feet,anchor}=treeModels(scene,wind,nodes.length,instances)
 const shelves=rootShelves(scene,t,nodes,bed,instances,fern)
 for(const level of [...pines,...maples,berries].flat(2))level.room=canopyBuffer(level.mesh.geometry,nodes.length)
 canopyBuffer(feet.geometry,nodes.length)
 const action=harvest(scene,t,quality,pines[0][0][0].mesh.material)
 const fruit=currants(scene,berries,nodes.filter(n=>n.type==='berry').length,action.fx)
 const batches=[...pines,...maples,berries,...rocks].flat(2)
 for(const batch of batches)batch.members=[]
 const temp=new T.Object3D(),color=new T.Color()
 // Only a terrain edit can move a root or change which way it grows.
 // Keep these transforms across harvest changes and camera movement.
 const placements=[]
 function position(n){
   const ground=t.height(n.x,n.z)
   const normal=slopeNormal(t,n.x,n.z)
   const cliff=normal.y<.59
   const maple=!cliff && (n.id%11===6||n.id===221||n.id===102)
   const form=cliff?2:n.id%3===0?0:1
   const model=n.type==='rock'?rocks[n.id%3]:n.type==='berry'?berries:maple?maples[n.id%3]:pines[form]
   if(n.type==='rock')placeBoulder(temp,n,ground,normal)
   else if(n.type==='berry'){
    temp.position.set(n.x,ground-.052,n.z)
    temp.rotation.set(0,n.id*2.71,0)
    temp.scale.setScalar(n.s)
   }else{
    // The low, weather-beaten trees grow out from the face before turning
    // upward. Local +X is downslope. The foot bends into solid ground.
    const shore=Math.abs(n.x)<16&&n.z>0&&n.z<36
    const width=cliff?.72:shore?.86:1
    const height=cliff?.29+.39*normal.y:1+.09*Math.sin(n.id*3.72)
    temp.position.set(n.x,ground-(cliff?.136:.04),n.z)
    temp.rotation.set(0,cliff?Math.atan2(-normal.z,normal.x):n.id*2.71,0)
    temp.scale.set(n.s*width,n.s*height,n.s*width)
   }
   temp.updateMatrix()
   const tint=Math.sin(n.id*61.44)
   const light=.94+.18*Math.sin(n.id*1.43)
   if(maple)color.setRGB(1+tint*.12,1-tint*.1,1)
   else color.setRGB(1+tint*.2,1,1-tint*.16)
   color.multiplyScalar(light)
   placements[n.id]={limits:placements[n.id]?.limits,model,matrix:temp.matrix.clone(),tint:color.clone(),ground,normal,cliff}
 }
 for(const n of nodes)position(n)
 let last='',builds='',progress='',timber='',from={x:999,z:999}
 function update(p,w,force=false,survey,camera){
  const site=survey?.ghost
  if(site){
   wind.eye.value.copy(camera.position)
   wind.survey.value.set(site.x,site.z,Math.hypot(...size(site))*.61+2.28+survey.zoom*.057)
  }else wind.survey.value.z=0
  wind.time.value=performance.now()*.001
  wind.contact.value.set(p.x,p.y,p.z)
  action.begin(w)
  const key=Object.entries(w.felled).join()
  const logs=Object.values(w.logs||{})
  const events=Object.entries(w.damage||{}).join()+';'+logs.map(r=>r.id+':'+r.at+':'+r.hits).join()
  const landed=logs.filter(r=>w.time-r.at>=1.5)
  const contact=landed.map(r=>r.id+':'+r.hits).join()
  if(force||last!==key||from.x===999||contact!==timber){
   floor.contacts(nodes,w.felled,landed)
   timber=contact
  }
  const structures=w.builds.filter(b=>b.done).map(b=>b.id).join()
  const travel=distance(from,p)
  const move=travel>=2.5
  if(!force&&!move&&last===key&&structures===builds&&progress===events){
   fields.tick(p)
   fruit.update(w.time)
   action.update()
   return
  }
  const replanted=structures!==builds
  if(replanted){
   fields.build(w.builds)
   const houses=w.builds.filter(b=>b.done)
   for(const n of nodes)if(n.type!=='rock')placements[n.id].limits=canopyLimits(n,houses)
  }
  if(move||force||structures!==builds){
   fields.update(p,force||structures!==builds||travel>6)
   from={x:p.x,z:p.z}
  }
  const refresh=force||last!==key||!shelves.ledge.boundingSphere
  last=key;builds=structures;progress=events
  for(const batch of batches){
   batch.previous=batch.mesh.count
   batch.mesh.count=0
   batch.dirty=force
  }
  fruit.reset()
  if(refresh)shelves.reset()
  feet.count=0
  for(const n of nodes){
   const {model,matrix,tint,ground,normal,cliff}=placements[n.id]
   const d=distance(p,n)
   const level=quality==='low'?(d<12?1:2):d<10?0:d<23?1:2
   const parts=model[Math.min(model.length-1,level)]
   if(n.type==='pine'&&ground>n.y-1.1&&w.felled[n.id]!==-1){
    if(cliff){if(refresh)shelves.anchor(n,ground,normal)}
    else if(d<(quality==='low'?10:17))anchor(matrix,normal)
   }
   if(n.type!=='berry'&&action.sync(n,parts,matrix,tint,w,p,d))continue
   if(ground<=n.y-1.1)continue
   if(n.type==='berry'&&w.felled[n.id]!==-1){
    if(d<24)fruit.add(n,matrix,w)
   }else if(w.felled[n.id])continue
   for(const batch of parts){
    const {mesh,crown,members}=batch
    const slot=mesh.count++
    if(batch.room&&(members[slot]!==matrix||replanted))trimTree(batch.room,slot,placements[n.id].limits)
    if(members[slot]===matrix)continue
    members[slot]=matrix
    mesh.setMatrixAt(slot,matrix)
    if(crown)mesh.setColorAt(slot,tint)
    batch.dirty=true
   }
  }
  fruit.update(w.time)
  action.update()
  finish(feet)
  if(refresh){finish(shelves.ledge);finish(shelves.ferns)}
  for(const batch of batches){
   if(batch.dirty||!batch.mesh.boundingSphere||batch.previous!==batch.mesh.count)finish(batch.mesh)
  }
 }
 function adjust(e){
  for(const n of nodes)if(!e||distance(n,e)<e.r+2)position(n)
  fields.adjust(e)
  action.adjust(e)
 }
 return {update,adjust}
}
