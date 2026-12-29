import {armedTool} from '../shared/arms.js'
import {dogOf,gifts,allDogs} from '../shared/dogs.js'
import {rounds,way} from '../shared/rounds.js'
import {hourOf} from '../shared/attend.js'
import {weatherAt} from '../shared/skies.js'
import {streetRandom as seeded} from '../shared/streets.js'
import {makeDog} from './dog.js'
// The dog of whichever town you are in. It has its rounds, like everybody. It
// also has opinions, a nose, and a great deal of time for anyone who stops.
const {hypot,sin,cos,abs,min,max,atan2,exp,floor,PI}=Math
const wrap=a=>atan2(sin(a),cos(a))
export function makeDogs(g,{send,note}){
 let on=null,petting=null
 const sound=(k,v=.7,o={})=>on&&g.sound?.emit(k,{v,at:{...at(),y:on.y+.5},...o})
 const at=()=>on.t.world(on.x,on.z)
 function arrive(t){
  const c=dogOf(t.port.id);if(!c)return null
  const dog=makeDog(c),{map,ok}=rounds(t),rnd=seeded((t.seed^0x3c6ef372)>>>0),spots=ok.filter(p=>p.act!=='knock'),inn=t.lots.find(l=>l.room)
  const start=spots[floor(g.w.time/60*7)%spots.length]||{x:0,z:0}
  g.scenery.add(dog.group)
  const {turn,fireSeats}=inn?.room||{}
  const house=inn&&{x:inn.x,z:inn.z,w:inn.w,d:inn.d,front:{x:inn.x,z:inn.z+inn.d/2+1.05},by:[[inn.x-.1,inn.z+inn.d/2-.5],[inn.x+turn[0],inn.z+turn[1]]]}
  return {t,c,dog,map,spots,rnd,x:start.x,z:start.z,y:t.level(start.x,start.z),a:rnd()*6,v:0,mode:'sit',until:0,path:null,run:0,joy:0,heel:-99,met:-99,bark:0,seen:false,inn:house,hearth:inn&&{x:inn.x+fireSeats[2][0],z:inn.z+fireSeats[2][1]}}
 }
 function leave(){if(!on)return;on.dog.group.removeFromParent();on.dog.dispose();on=null;petting=null}
 // Off to somewhere, along the streets.
 function head(x,z,run=false){
  const o=on,{inn}=o,inside=(X,Z)=>inn&&abs(X-inn.x)<inn.w/2&&abs(Z-inn.z)<inn.d/2,from=inside(o.x,o.z),to=inside(x,z)
  let r
  if(from&&to)r={points:[[o.x,o.z],...hypot(o.x-x,o.z-z)>2.2?[inn.by[1]]:[],[x,z]],length:5}
  else{
   // Through the door like anybody else.
   const w=way(o.map,from?inn.front:{x:o.x,z:o.z},to?inn.front:{x,z});if(!w)return false
   r={points:[...from?[[o.x,o.z],...[...inn.by].reverse()]:[],...w.points,...to?[...inn.by,[x,z]]:[]],length:w.length}
  }
  if(r.length>130)return false
  o.path=r;o.run=0;o.fast=run;return true
 }
 function choose(){
  const o=on,hour=hourOf(g.w.time),late=hour>1430||hour<-60,wet=o.wet
  if((late||wet)&&o.hearth){
   // By the fire, with its nose on its feet.
   if(hypot(o.x-o.hearth.x,o.z-o.hearth.z)<.6){o.mode='lie';o.until=g.clock+30;return}
   if(head(o.hearth.x,o.hearth.z,wet)){o.mode='go';return}
  }
  const n=o.rnd()
  if(o.mode==='go'||n<.45){o.mode=n<.2?'sniff':n<.62?'sit':n<.8?'lie':'stand';o.until=g.clock+(o.mode==='lie'?22:7)+o.rnd()*14;return}
  const near=o.spots.filter(p=>{const d=hypot(p.x-o.x,p.z-o.z);return d>6&&d<34}),p=near[floor(o.rnd()*near.length)]
  if(p&&head(p.x+(o.rnd()-.5),p.z+(o.rnd()-.5),n>.9))o.mode='go';else{o.mode='sit';o.until=g.clock+6}
 }
 const free=(x,z)=>{const o=on,w=o.t.world(x,z);return !o.t.blocked(w.x,w.z)&&abs(o.t.level(x,z)-o.y)<.42}
 function step(X,Z,speed,dt){
  const o=on,dx=X-o.x,dz=Z-o.z,d=hypot(dx,dz);if(d<.02)return 0
  const want=atan2(-dx,-dz);o.a+=wrap(want-o.a)*(1-exp(-dt*(speed>3?7:5)))
  const go=min(d,speed*dt)*max(.15,cos(wrap(want-o.a))),nx=o.x+dx/d*go,nz=o.z+dz/d*go
  if(!free(nx,nz)&&free(o.x,o.z))return -1
  o.x=nx;o.z=nz;return go/dt
 }
 function update(dt){
  const q=g.walker,t=q&&!g.p.soar?g.townAt?.():null
  if(!t||on&&on.t!==t){if(on)leave();if(!t)return}
  if(!on){if(!g.scenery)return;on=arrive(t);if(!on)return}
  const o=on,me=t.local(q.x,q.z),dx=me.x-o.x,dz=me.z-o.z,far=hypot(dx,dz),level=abs(q.y-o.y)<1.6
  if(g.clock-(o.asked||-9)>2){o.asked=g.clock;o.wet=weatherAt(g.w.time,q.x,q.z).rain>.3}
  const scared=o.fright>g.clock||armedTool(g.p.tool)&&far<7,want={},follow=g.clock-o.heel<150&&!q.swim&&!g.p.flight,still=g.pace<.05
  let speed=0
  if(petting){
   const k=g.clock-petting.at
   // A step in front, where it can be reached and has a face.
   const p=petting,off=hypot(p.x-o.x,p.z-o.z)
   if(off>.05&&k<1.4){const n=min(off,dt*1.7),X=o.x+(p.x-o.x)/off*n,Z=o.z+(p.z-o.z)/off*n;if(free(X,Z)){o.x=X;o.z=Z;speed=.8}}
   o.a+=wrap(atan2(-dx,-dz)-o.a)*(1-exp(-dt*8));want.sit=off<.25||k>.8?1:0;want.joy=1;want.lean=k>.9&&k<p.for-.5?1:0
   if(k>petting.for||far>2.6)petting=null
  }else if(scared){
   // Something bright has come out. Best seen from further off.
   const s=step(o.x-dx/max(far,.001)*2,o.z-dz/max(far,.001)*2,4,dt);speed=max(0,s);want.graze=.15;o.mode='stand';o.until=g.clock+3;o.path=null
  }else if(follow&&far<26){
   // To heel. Not strictly to heel, but in the general direction of it.
   const side=o.side??=o.rnd()<.5?-1:1,c=cos(-q.yaw+t.yaw),s=sin(-q.yaw+t.yaw),gap=still?1.35:1.5
   if(far>gap+(o.v>.1?.1:.7)){
    let tx=me.x-dx/far*gap*.8,tz=me.z-dz/far*gap*.8;speed=far>7?6:far>3?4.2:max(1.5,min(3.4,(g.pace||0)*5))
    if(o.path){const s=trail(dt,speed);if(s===null)o.path=null;else speed=s}
    else{const s=step(tx,tz,speed,dt);if(s<0){speed=0;if(g.clock-(o.tried||-9)>1.2){o.tried=g.clock;if(!head(me.x,me.z,true)&&far>12)o.heel=-99}}else speed=s}
    o.idle=g.clock
   }else{o.path=null;const n=g.clock-(o.idle||0);want.sit=n>1.4?1:0;want.joy=n<6?.7:.25;want.look=max(-1,min(1,wrap(atan2(-dx,-dz)-o.a)));if(abs(wrap(atan2(-dx,-dz)-o.a))>.9)o.a+=wrap(atan2(-dx,-dz)-o.a)*(1-exp(-dt*3))}
  }else{
   // Going about its business, unless somebody new comes by.
   if(far<6.5&&level&&g.clock-o.met>75&&o.mode!=='lie'&&!o.wet&&!g.p.flight){o.met=g.clock;o.mode='meet';o.until=g.clock+9;o.path=null;if(o.rnd()<.75)sound(o.rnd()<.6?'dog-bark':'dog-whine',.6)}
   if(o.mode==='meet'){
    if(far>1.6){const s=step(me.x-dx/far*1.2,me.z-dz/far*1.2,far>3.4?3.6:1.7,dt);speed=max(0,s);if(s<0)o.mode='sit'}
    else{want.sit=1;o.a+=wrap(atan2(-dx,-dz)-o.a)*(1-exp(-dt*5))}
    want.joy=1;if(g.clock>o.until){o.mode='sit';o.until=g.clock+5}
   }else if(o.mode==='go'){
    const s=trail(dt,o.fast?4.4:1.25);if(s===null)choose();else speed=s
   }else{
    if(g.clock>o.until)choose()
    want.sit=o.mode==='sit'?1:0;want.lie=o.mode==='lie'?1:0;want.graze=o.mode==='sniff'?1:0
    if(far<5)want.look=max(-1,min(1,wrap(atan2(-dx,-dz)-o.a)));want.joy=far<3?.5:0
    if(o.mode==='lie')o.dog.mood.doze=far<2.6?0:1
   }
  }
  o.v+=(max(0,speed)-o.v)*(1-exp(-dt*8))
  const y=t.level(o.x,o.z);o.y+=(y-o.y)*(1-exp(-dt*12));if(abs(y-o.y)>1)o.y=y
  const w=t.world(o.x,o.z),{group}=o.dog;group.position.set(w.x,o.y,w.z);group.rotation.y=o.a-t.yaw
  const eye=g.eye||q;o.d=far;group.visible=far<90
  if(group.visible)o.dog.update(g.clock,dt,o.v,want,far)
  if(follow&&far<4&&still&&g.clock>o.bark){o.bark=g.clock+26+o.rnd()*30;sound('dog-pant',.5)}
 }
 // Along a path already found. Null when it is walked out.
 function trail(dt,speed){
  if(!on.path)return null
  const o=on,{points}=o.path;let i=o.leg??0;if(o.trail!==o.path){o.trail=o.path;i=0}
  while(i<points.length-1&&hypot(points[i][0]-o.x,points[i][1]-o.z)<.55)i++
  o.leg=i;const [x,z]=points[i];if(i>=points.length-1&&hypot(x-o.x,z-o.z)<.5)return null
  const s=step(x,z,speed,dt);if(s<0){o.stuck=(o.stuck||0)+dt;if(o.stuck>.8){o.stuck=0;return null}return 0}
  o.stuck=0;return s
 }
 // ---- A hand -----------------------------------------------------------------
 function near(){
  const q=g.walker;if(!on||!q||q.swim||q.lift||g.p.flight||petting||on.d>2.3||abs(q.y-on.y)>1.2)return null
  const w=at(),dx=w.x-q.x,dz=w.z-q.z,d=hypot(dx,dz);if(d>.45&&(dx*sin(q.yaw)-dz*cos(q.yaw))/d<.72)return null
  return {...w,y:on.y}
 }
 const known=()=>g.p.dogs?.[on?.c.id]
 function use(){
  if(!on||petting)return false
  g.stowTool?.();{const q=g.walker,me=on.t.local(q.x,q.z),dx=on.x-me.x,dz=on.z-me.z,d=hypot(dx,dz)||1,gap=.72+.19*(on.c.size||1),x=on.c&&d>.25?dx/d:-sin(0),z=d>.25?dz/d:-1;petting={at:g.clock,for:4.2,x:me.x+x*gap,z:me.z+z*gap}};on.heel=g.clock;on.mode='sit';on.path=null;on.idle=g.clock
  g.sound?.play('cloth',.5);if(on.rnd()<.7)setTimeout(()=>on&&sound('dog-whine',.5),500);setTimeout(()=>on&&sound('dog-pant',.55),1500)
  send('inn',{op:'pet'});return true
 }
 function event(m){
  const c=dogOf(m.id);if(!c)return
  if(m.n===1)g.places.say(c.name,c.first,{kind:'The dog of '+g.townAt()?.port.name,note:c.tale,time:9})
  else if(m.gift)g.places.say(c.name+' has brought you something',gifts[m.gift],{kind:'Dropped at your feet',time:6})
  if(m.all)setTimeout(()=>g.places.say('Every dog on the lake','All eighteen of them. They have talked, and they are in agreement about you.',{kind:'A good reputation',note:'+60 crowns, from several people who would rather not be named',time:9}),m.gift||m.n===1?9500:300)
 }
 // The eyes go down to where the dog is, for as long as the hand does.
 function lean(camera,dt){
  const k=petting?min(1,(g.clock-petting.at)*2.2)*min(1,max(0,(petting.for-(g.clock-petting.at))*2)):0
  bent+=(k-bent)*(1-exp(-dt*7));if(bent<.004)return
  const w=on&&at();if(!w)return
  camera.position.y-=(1.02-.24*(on.c.size||1))*bent
  // Kneel over the near shoulder. If the dog cannot come through a fence,
  // leave the hand down until it is actually close enough.
  const d=hypot(w.x-camera.position.x,w.z-camera.position.z)
  const lean=bent*min(.24,max(0,d-.7))
  if(d>.01){
   camera.position.x+=(w.x-camera.position.x)*lean/d
   camera.position.z+=(w.z-camera.position.z)*lean/d
  }
  if(petting){const q=g.walker,dx=w.x-camera.position.x,dz=w.z-camera.position.z,to=atan2(dx,-dz),p=atan2(on.y+.56*(on.c.size||1)-camera.position.y,hypot(dx,dz));q.yaw+=wrap(to-q.yaw)*(1-exp(-dt*6));q.pitch+=(p-q.pitch)*(1-exp(-dt*6))}
 }
 let bent=0
 // For the hand: how far it has come, how long it has been there, and how far off the head is.
 const hand=()=>{
  if(!petting)return g.cats?.hand()||null
  const t=g.clock-petting.at,k=min(1,max(0,(t-.75)*2.6))*min(1,max(0,(petting.for-.25-t)*3))
  const reach=k*min(1,max(0,(1.18-on.d)/.18))
  return reach>0?{k:reach*reach*(3-2*reach),t,far:min(.76,max(.58,on.d-.21)),size:on.c.size||1}:null
 }
 return {update,near,use,hand,event,lean,leave,startle(ray,range){
   if(!on||!on.dog.group.visible)return false
   const p=at(),v=ray.origin.clone().set(p.x,on.y+.46,p.z)
   if(ray.distanceToPoint(v)>.62||v.distanceTo(ray.origin)>range+.36)return false
   petting=null;on.fright=g.clock+3;on.heel=-999;sound('dog-whine',1);return true
  },verb:()=>known()?'Pet '+on.c.name:'Pet the dog',heel:()=>!!on&&g.clock-on.heel<150&&on.d<6,
  bodies:()=>on&&on.dog.group.visible?[{...at(),y:on.y,r:.24,who:on,still:true}]:[],count:()=>Object.keys(g.p.dogs||{}).length,of:allDogs.length,
  state:()=>on&&{id:on.c.id,mode:on.mode,d:on.d,x:on.x,z:on.z,v:on.v,petting:!!petting}}
}
