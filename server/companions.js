import {learn,perk} from '../shared/growth.js'
import {practice} from '../shared/life.js'
import {nearWarmFire} from '../shared/cookFire.js'
import {hutAt} from '../shared/iceRig.js'
import {frozenFields,lakeDay} from '../shared/season.js'
import {ashore} from './ice.js'
import {iceHeight,bearingIce} from '../shared/ice.js'
import {gather} from './flocks.js'
import {give,pay} from './goods.js'
import {dogMood,keptAnimal,litter,puppy,dogPlace,looseEarth} from '../shared/keptAnimals.js'
import {ANIMAL_KINDS} from '../shared/animals.js'
import {passage} from './factions.js'
import {stride,footing} from './keptAnimals.js'
import {crowns} from '../shared/purse.js'

const {hypot,atan2,abs,max,sin,cos}=Math
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z),face=(a,b)=>atan2(b.x-a.x,a.z-b.z)
const within=(d,q)=>gap(d,q)<2.55&&abs(d.y-q.y)<1.35
const health=ANIMAL_KINDS.dog.hp
export function companionAction(world,p,a){
 const {w,atlas}=world,v=w.province,t=w.time,q=p.travel,d=p.companion
 const say=(line,sound)=>world.msg(line,sound,p.id)
 if(!q||q.swim||q.row||q.ride||q.aboard||q.deck||p.down||p.flight)return
 if(a.op==='choose'){
  if(d||!Number.isInteger(a.coat)||!litter[a.coat])return
  const at=puppy(atlas,a.coat)
  if(!within(at,q))return
  const taken=v.pups??={}
  if(taken[a.coat]>t)return say('That pup has gone home with someone.')
  taken[a.coat]=t+2400
  p.companion=keptAnimal(++w.serial,p,'dog',a.coat,at)
  learn(world,p,'survival',practice.tame,'puppy')
  p.companion.pet=t+3.3
  return say(litter[a.coat].name+' follows you home.  ·  Backslash or the wheel to wait and come.','dog-bark')
 }
 if(!d||d.dig>t)return
 const name=litter[d.coat].name
 if(a.op==='whistle'){
  if(d.order>t)return
  d.order=t+.45
  d.wait=!d.wait
  if(d.wait)d.v=0
  return say(name+(d.wait?' will wait here. Look close to dig.':' is coming to heel.'),'guard-whistle')
 }
 if(!within(d,q))return
 if(a.op==='supper'&&frozenFields(w)&&!d.hurt){
  if(d.supper>t)return say(name+' has eaten already.')
  if(!pay(p,{food:1}))return say('Bring one food.')
  learn(world,p,'survival',practice.care,'supper')
  d.supper=t+lakeDay;d.yaw=face(d,q);d.pet=t+3.3;d.v=0
  return say(name+' licks the bowl clean. '+(d.warm>t?'Warm paws and a full belly.':'Let the dog wait near a fire.'),'dog-pant')
 }
 if(a.op==='dig'&&d.wait&&!d.hurt&&!(d.next>t)){
  if(!looseEarth(atlas,v,d))return say('Find loose earth away from buildings and claims.')
  d.dig=t+2.6;d.next=t+120;d.pet=0
  return
 }
 if(a.op!=='pet'||d.pet>t&&!d.hurt)return
 d.yaw=face(d,q);d.pet=t+3.3;d.v=0
 if(d.hurt){
  if(perk(p,'steadyHand')){delete d.hurt;d.hp=health}
  else d.hurt=t+2
  return say('You check each paw. '+name+' leans into your hand.','dog-whine')
 }
 say(name+'  ·  Backslash or the wheel to wait or come.','dog-pant')
}

// A short trail follows corners through doors. It is only a walking aid,
// never saved or sent to the other players.
const trails=new WeakMap(),nextCheck=new WeakMap()
function follow(world,d,q){
 let trail=trails.get(d)
 if(!trail){trail=[];trails.set(d,trail)}
 const far=gap(q,d)
 if(d.riding||far>32||trail.length>46){
  // Find a patch beside the boots after a long crossing, never in them.
  for(let i=0;i<12;i++){
   const a=q.yaw+i*Math.PI/6,x=q.x-1.28*sin(a),z=q.z+1.28*cos(a)
   const patch=footing(world,q,x,z)
   if(!patch)continue
   let taken=false
   for(const p of world.active.values()){
    const other=p.companion
    if(p.travel&&gap(p.travel,patch)<.8||other&&other!==d&&gap(other,patch)<.85||p.flock?.heads.some(h=>gap(h,patch)<.84)){taken=true;break}
   }
   if(taken)continue
   Object.assign(d,{x,y:patch.y,z,yaw:q.yaw,v:0});trail.length=0
   return
  }
  return
 }
 if(!trail.length||gap(q,trail.at(-1))>.63)trail.push({x:q.x,z:q.z})
 while(trail.length&&gap(trail[0],d)<.7)trail.shift()
 if(far<1.52){trail.length=0;d.yaw=face(d,q);return}
 const to=trail[0]||q
 stride(world,d,face(d,to),max(1.2,(far-1)*2.55)*(dogMood(world.w,d)==='Hungry'?.86:1))
}
function threat(world,p,d){
 let near=39,target
 for(const e of world.w.province.enemies||[]){
  if(!(e.hp>0)||e.ally||e.calm||e.contact||e.yield||e.leaving||abs((e.y??d.y)-d.y)>8)continue
  const r=gap(d,e)
  if(r>=near||e.faction&&passage(world,p,e.faction))continue
  near=r;target=e
 }
 return target
}
export function tickCompanions(world){
 const {w}=world,v=w.province,t=w.time
 for(const p of world.active.values()){
  const d=p.companion
  if(!d)continue
  const q=p.travel,name=litter[d.coat].name
  d.v=0
  if(d.hurt&&d.hurt<=t){delete d.hurt;d.hp=health;d.pet=t+.6}
  if(d.dig){
   if(d.dig>t)continue
   delete d.dig
   if(q&&within(d,q)&&looseEarth(world.atlas,v,d)&&give(p,{gold:1})){
    learn(world,p,'survival',practice.care,'dig')
    const herb=perk(p,'trailHound')&&give(p,{yarrow:1})
    world.msg(name+' unearths a little roll of tarnished silver.  ·  +'+crowns(1)+(herb?' · Yarrow':''),'coin',p.id)
   }
  }
  if(d.wait&&d.y<=iceHeight+.01&&world.atlas.water(d.x,d.z)&&!bearingIce(world.atlas,d.x,d.z)){
   const {x,y,z}=ashore(world,d)
   Object.assign(d,{x,y,z,wait:false})
   world.msg(name+' came ashore as the ice broke.','dog-bark',p.id)
  }
  if(d.wait&&!d.hurt&&frozenFields(w)){
   // Only a resting dog needs to look for warmth. A stove can move
   // with an ice hut, and another player can put out the fire.
   if(!(nextCheck.get(d)>t)){
    nextCheck.set(d,t+2)
    if(nearWarmFire(v,d)||hutAt(v,d)){
     if(!d.byFire||!(d.warm>t+lakeDay*.45))d.warm=t+lakeDay/2
     d.byFire=true
    }else delete d.byFire
   }
  }else if(d.byFire){delete d.byFire;nextCheck.delete(d)}
  const perch=!d.wait&&dogPlace(p,v)
  if(perch){
   const at=perch.ship?p.ship:q
   Object.assign(d,{x:at.x,y:at.y||0,z:at.z,riding:true,pet:0})
   trails.delete(d);continue
  }
  if(!q||q.swim||p.soar||p.flight||d.hurt)continue
  const e=gap(q,d)<45&&threat(world,p,d)
  if(e){
   if(!(d.bark>t-14)){
    d.bark=t;d.alert=t+1.6
    world.msg(name+' bristles and points towards danger.','',p.id)
   }
   if(gap(d,e)<1.58&&e.act!=='sleep'&&!(d.safe>t)){
    d.hp=1;d.hurt=t+22;d.safe=t+35;d.pet=0;d.alert=0
    world.msg(name+' is hurt. Kneel nearby to help.','',p.id)
    continue
   }
   if(d.alert>t){d.yaw=face(d,e);continue}
  }
  if(d.wait||d.pet>t&&gap(q,d)<2.6){trails.delete(d);continue}
  if(!d.riding&&gather(world,p,d)){trails.delete(d);continue}
  follow(world,d,q)
  delete d.riding
 }
}
