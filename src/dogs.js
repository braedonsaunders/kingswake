import {makeCompanions} from './companions.js'
import {crowns} from '../shared/purse.js'
import {petView,stroke} from './petHand.js'
import {dogAt} from '../shared/dogWalk.js'
import {dogOf,gifts,allDogs} from '../shared/dogs.js'
import {streetRandom as seeded} from '../shared/streets.js'
import {makeDog} from './dog.js'
// The dog of whichever town you are in. It has its rounds, like everybody. It
// also has opinions, a nose, and a great deal of time for anyone who stops.
const {hypot,sin,cos,abs}=Math
export function makeDogs(g,{send,note}){
 const family=makeCompanions(g,send)
 let on=null,petting=null
 const sound=(k,v=.7,o={})=>on&&g.sound?.emit(k,{v,at:{...at(),y:on.y+.5},...o})
 const at=()=>on.t.world(on.x,on.z)
 function arrive(t){
  const c=dogOf(t.port.id);if(!c)return null
  const dog=makeDog(c),pos=dogAt(t,g.w.province.justice?.dogs?.[t.port.id],g.w.time)
  g.scenery.add(dog.group)
  return {t,c,dog,rnd:seeded(t.seed),...pos,y:t.level(pos.x,pos.z),heel:-999,bark:0}
 }
 function leave(){if(!on)return;on.dog.group.removeFromParent();on.dog.dispose();on=null;petting=null}
 function update(dt){
  family.update(dt)
  const q=g.walker,t=q&&!g.p.soar?g.townAt?.():null
  if(!t||on&&on.t!==t){if(on)leave();if(!t)return}
  if(!on){if(!g.scenery)return;on=arrive(t);if(!on)return}
  const o=on,leg=g.w.province.justice?.dogs?.[t.port.id],time=g.w.time
  Object.assign(o,dogAt(t,leg,time))
  const w=at(),far=o.d=hypot(q.x-w.x,q.z-w.z),{group}=o.dog
  o.y=t.level(o.x,o.z)
  const pet=leg?.pet>time,follow=leg?.heel>time
  if(petting&&(g.clock-petting.at>petting.for||far>2.6||q.swim||g.mode!=='play'))petting=null
  group.position.set(w.x,o.y,w.z);group.rotation.y=(o.a||0)-t.yaw
  group.visible=far<100
  const want={sit:+(o.mode==='sit'),lie:+(o.mode==='lie'),graze:+(o.mode==='sniff'),joy:pet?1:follow?.7:0,lean:+(pet&&time>leg.at+.9)}
  if(group.visible)o.dog.update(time,dt,o.v||0,want,far)
  if(o.mode==='meet'&&o.met!==leg?.met){o.met=leg.met;sound('dog-bark',.6)}
  if(follow&&far<4&&g.clock>o.bark){o.bark=g.clock+26+o.rnd()*30;sound('dog-pant',.5)}
 }
 // ---- A hand -----------------------------------------------------------------
 function near(){
  if(!petting){const pup=family.near();if(pup)return pup}
  const q=g.walker;if(!on||!q||q.swim||q.lift||g.p.flight||petting||g.cats?.petting||on.d>2.3||abs(q.y-on.y)>1.2)return null
  const w=at(),dx=w.x-q.x,dz=w.z-q.z,d=hypot(dx,dz);if(d>.45&&(dx*sin(q.yaw)-dz*cos(q.yaw))/d<.72)return null
  return {...w,y:on.y}
 }
 const known=()=>g.p.dogs?.[on?.c.id]
 function use(pet){
  if(pet?.pup)return family.use(pet)
  if(!on||petting||g.cats?.petting)return false
  g.stowTool?.();petting={at:g.clock,for:4.2};on.heel=g.clock
  g.sound?.play('cloth',.5);if(on.rnd()<.7)setTimeout(()=>on&&sound('dog-whine',.5),500);setTimeout(()=>on&&sound('dog-pant',.55),1500)
  send('inn',{op:'pet'});return true
 }
 function event(m){
  const c=dogOf(m.id);if(!c)return
  if(m.n===1)g.places.say(c.name,c.first,{kind:'The dog of '+g.townAt()?.port.name,note:c.tale+' Pet on three different days for a gift.',time:10})
  else if(m.gift)g.places.say(c.name+' has brought you something',gifts[m.gift],{kind:'Dropped at your feet',time:6})
  if(m.all)setTimeout(()=>g.places.say('Every dog on the lake','All eighteen of them. They have talked, and they are in agreement about you.',{kind:'A good reputation',note:'+'+crowns(60)+', from several people who would rather not be named',time:9}),m.gift||m.n===1?9500:300)
 }
 function lean(camera){
  family.lean(camera)
  if(petting)petView(camera,on.dog,g.clock-petting.at,petting.for)
 }
 const hand=()=>petting?stroke(on.dog,g.clock-petting.at,petting.for):family.hand()||g.cats?.hand()
 return {update,near,use,hand,event,lean,leave,get petting(){return !!petting||family.petting()},startle(ray,range){
   if(!on||!on.dog.group.visible)return false
   const p=at(),v=ray.origin.clone().set(p.x,on.y+.46,p.z)
   if(ray.distanceToPoint(v)>.62||v.distanceTo(ray.origin)>range+.36)return false
   petting=null;on.heel=-999;sound('dog-whine',1);return true
  },verb:pet=>pet?.pup?pet.line:known()?'Pet '+on.c.name:'Pet the dog',heel:()=>!!on&&g.clock-on.heel<150&&on.d<6,
  bodies:()=>on&&on.dog.group.visible?[{...at(),y:on.y,r:.24,who:on,still:true}]:[],count:()=>Object.keys(g.p.dogs||{}).length,of:allDogs.length,
  state:()=>on&&{id:on.c.id,mode:on.mode,d:on.d,x:on.x,z:on.z,v:on.v,petting:!!petting}}
}
