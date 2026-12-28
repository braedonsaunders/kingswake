import * as T from 'three'
import {marches} from '../shared/marches.js'
import {distance} from '../shared/rules.js'
import {makeCombat,dodgeStep} from './combat.js'
import {makePerson} from './people.js'
import {wear} from './figures.js'

export function road(scene,chart,g){
 const actors=new Map()
 const light=new T.PointLight(0xff943a,0,6,1.6)
 scene.add(light)
 // Reuse all strike timing, ballistic effects and camera work in the
 // travel frame without moving either player's saved homestead position.
 const lens=Object.create(g)
 lens.t=chart;lens.camps=marches
 for(const k of ['dodge','recoil','bash','feedback','drawWeight']){
  Object.defineProperty(lens,k,{get:()=>g[k],set:value=>{g[k]=value}})
 }
 function sync(){
  lens.p={...g.p,...g.walker,boat:false}
  lens.swim=g.walker?.swim
  lens.w={enemies:[],...g.w.province,time:g.w.time}
 }
 // Who is out there, for the blows to land on; and one taken off our hands.
 const live=[]
 lens.fighters=()=>g.watchmen?.length?live.concat(g.watchmen):live
 lens.uncast=id=>{const a=actors.get(id);actors.delete(id);return a}
 let combat
 const target=new T.Vector3()
 function update(dt,camera){
  // From the helm, a friend over the rail can be watched but not helped.
  const p=g.walker||g.p.ship?.board?.foot&&g.mode==='nav'&&g.helm
  if(!p){
   light.intensity=0
   if(actors.size){
    for(const a of actors.values())scene.remove(a.group)
    actors.clear()
   }
   return
  }
  sync()
  if(g.walker)combat??=makeCombat(scene,lens)
  const seen=new Set();live.length=0;let fresh=0
  for(const e of lens.w.enemies||[]){
   if(e.hp<=0||distance(e,p)>75)continue
   seen.add(e.id)
   let a=actors.get(e.id)
   if(!a){
    // In the middle of a jump, one new face at a time.
    if(g.vault&&fresh++)continue
    a=wear(makePerson(e.kind),e.id)
    actors.set(e.id,a);scene.add(a.group)
    a.group.position.set(e.x,e.y,e.z)
    a.group.rotation.y=e.angle
   }
   const last=a.group.rotation.y
   const turn=e.angle-last
   a.group.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-18*dt))
   if(e.deck){
    // On a floor that moves, it is the place on the floor that is made smooth.
    const k=1-Math.exp(-17*dt),d=a.deck??={...e.deck};d.x+=(e.deck.x-d.x)*k;d.z+=(e.deck.z-d.z)*k;d.y+=(e.deck.y-d.y)*k
    g.steam.stand(e.deck,d.x,d.y,d.z,a.group.position)
   }else a.group.position.lerp(target.set(e.x,e.y,e.z),1-Math.exp(-17*dt))
   const cut=Math.max(0,1-(g.w.time-(e.swung??-5))/.52)
   a.update(g.clock,e.walk||0,cut?1-cut:0,e.guard,e,g.w.time,chart)
   live.push([e,a])
  }
  for(const [id,a] of actors)if(!seen.has(id)){scene.remove(a.group);actors.delete(id)}
  light.intensity=0
  for(const c of marches){
   if(distance(p,c)>44||lens.w.encounters?.[c.id]?.cleared)continue
   light.position.set(c.x,chart.height(c.x,c.z)+1.1,c.z)
   light.intensity=5+.58*Math.sin(g.clock*15);break
  }
  if(g.walker)combat.update(dt,camera)
 }
 return {update,event(m){if(g.walker&&combat){sync();combat.event(m)}},step(x,z){
  if(!combat)return [x,z]
  return dodgeStep(lens,x,z)
 }}
}
