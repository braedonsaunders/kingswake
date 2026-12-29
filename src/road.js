import {blaze,burning} from './flames.js'
import {dogOf} from '../shared/dogs.js'
import {makeDog} from './dog.js'
import {impacts} from './impacts.js'
import * as T from 'three'
import {tread} from './tread.js'
import {camps as marches} from '../shared/marches.js'
import {looksLike} from '../shared/raids.js'
import {distance} from '../shared/rules.js'
import {makeCombat,dodgeStep} from './combat.js'
import {outfitCaptain} from './heavy.js'
import {heavy,signature} from '../shared/heavy.js'
import {makePerson} from './people.js'
import {wear,master} from './figures.js'
import {shouldered} from './throng.js'
import {errand} from './errands.js'

const colours={
 gate:{hair:0x655142,top:0x9d2f24,bottom:0x372d2a,second:0xc69140,skin:1},
 keep:{hair:0xcfbd9d,top:0x214a52,bottom:0x202534,second:0xc7b58c,skin:2}
}
let pitchTorch
function torch(a){
 if(!pitchTorch){
  pitchTorch=new T.Mesh(new T.CylinderGeometry(.056,.02,.78,7),new T.MeshStandardMaterial({color:0x593623}))
  pitchTorch.add(burning(blaze(0,.36,0,.26,.49,{n:3,halo:1.8})))
  pitchTorch.position.y=.18
 }
 const hand=a.group.getObjectByName('hand1')
 if(hand){
  a.torch=new T.Group();a.torch.add(pitchTorch.clone());hand.add(a.torch)
 }
}

export function road(scene,chart,g){
 const actors=new Map(),debris=impacts(scene,g)
 const light=new T.PointLight(0xff943a,0,6,1.6)
 scene.add(light)
 // Strike timing, ballistic effects and camera work, in the travel frame.
 const lens=Object.create(g)
 lens.t=chart;lens.camps=marches;lens.debris=debris.strike
 for(const k of ['dodge','recoil','bash','replyUntil','feedback','drawWeight','reduceCombat']){
  Object.defineProperty(lens,k,{get:()=>g[k],set:value=>{g[k]=value}})
 }
 function sync(){
  lens.p={...g.p,...g.walker}
  lens.swim=g.walker?.swim
  lens.w={enemies:[],...g.w.province,time:g.w.time,stamp:g.w.stamp}
 }
 // Who is out there, for the blows to land on; and one taken off our hands.
 const live=[]
 lens.fighters=()=>g.watchmen?.length?live.concat(g.watchmen):live
 lens.uncast=id=>{const a=actors.get(id);actors.delete(id);return a}
 g.actorOf=id=>actors.get(id)
 let combat
 function update(dt,camera){
  debris.update(dt)
  // From the helm, a friend over the rail can be watched but not helped.
  const p=g.walker||g.mode==='nav'&&(g.p.ship?.board?.foot||g.w.province.enemies?.some(e=>e.group?.startsWith?.('haven-')&&distance(e,camera.position)<90))&&camera.position
  if(!p){
   light.intensity=0
   if(actors.size){
    for(const a of actors.values()){scene.remove(a.group);a.dispose?.()}
    actors.clear()
   }
   return
  }
  sync()
  if(g.walker)combat??=makeCombat(scene,lens)
  const seen=new Set();live.length=0;let fresh=0
  for(const e of lens.w.enemies||[]){
   if(e.hp<=0||distance(e,p)>(g.p.tool==='rifle'?205:75))continue
   seen.add(e.id)
   let a=actors.get(e.id)
   if(!a){
    // In the middle of a jump, one new face at a time.
    if(g.vault&&fresh++)continue
    a=e.beast?makeDog({...dogOf('thorn'),name:e.name,size:1.08}):e.sailor&&e.as&&!e.danger?master(makePerson(e.kind,e.as),e.id):wear(makePerson(e.kind,e.danger?heavy[e.danger].as:undefined,false,e.danger||e.leader?signature(e.kind,e.danger):undefined),e.id,colours[e.command]||e.boss&&looksLike)
    if(e.danger)outfitCaptain(a,e)
    if(e.task==='torch')torch(a)
    a.group.shotId=e.id;actors.set(e.id,a);scene.add(a.group)
    a.group.position.set(e.x,e.y,e.z)
    a.group.rotation.y=e.angle
   }
   a.armour?.(e,g.clock)
   const last=a.group.rotation.y
   const turn=e.angle-last
   a.group.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-18*dt))
   if(e.deck){
    // On a floor that moves, it is the place on the floor that is made smooth.
    const d=tread(a.planks??={},e.deck,g.w)
    g.steam.stand(e.deck,d.x,d.y,d.z,a.group.position)
   }else a.group.position.copy(tread(a,e,g.w))
   // What somebody is making off with.
   if(!e.load!==!a.sack){if(e.load){a.sack=shouldered();const b=a.group.getObjectByName('chest');a.sack&&b?.add(a.sack);a.lug??=errand(a.group)}else{a.sack.removeFromParent();a.sack=null}}
   const cut=Math.max(0,1-(g.w.time-(e.swung??-5))/.52)
   if(e.beast)a.update(g.clock,dt,e.walk*4,{bow:e.wind?1:0,lie:e.stun>g.w.time?.6:0},distance(e,p))
   else a.update(g.clock,e.walk||0,cut?1-cut:0,e.guard,a.startleUntil>g.clock&&!e.wind?{...e,startled:true}:e,g.w.time,chart)
   if(a.sack&&!e.fall){a.grasp(1,.2);a.lug.do('sling',1,g.clock,{since:g.clock})}
   if(a.torch)a.torch.parent.getWorldQuaternion(a.torch.quaternion).invert()
   live.push([e,a])
  }
  for(const [id,a] of actors)if(!seen.has(id)){scene.remove(a.group);a.dispose?.();actors.delete(id)}
  light.intensity=0
  for(const c of marches){
   if(distance(p,c)>44||lens.w.encounters?.[c.id]?.cleared)continue
   light.position.set(c.x,chart.height(c.x,c.z)+1.1,c.z)
   light.intensity=5+.58*Math.sin(g.clock*15);break
  }
  if(g.walker)combat.update(dt,camera)
 }
 return {update,event(m){
  if(m.kind==='surface'){
   if(m.id===g.p.id&&g.p.tool==='sword'&&g.swing&&g.cut)g.cut.missed=g.clock
   return debris.strike(m)
  }
  if(m.kind==='dodge'&&m.id===g.p.id&&g.p.tool==='sword'){g.swing=0;g.lunge=null;g.cut=null}
  if(g.walker&&combat){sync();combat.event(m)}},step(x,z){
  if(!combat)return [x,z]
  return dodgeStep(lens,x,z)
 }}
}
