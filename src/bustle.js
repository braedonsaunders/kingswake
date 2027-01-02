import {partOf} from '../shared/voiceParts.js'
import {racers} from '../shared/youngsters.js'
import {peoples} from '../shared/peoples.js'
import {smallTown} from '../shared/smallHours.js'
import {eveningTown} from '../shared/streetEvening.js'
import {doorOf,stepInside,approach} from './streetDoors.js'
import {stationHand} from './stationHand.js'
import {answering} from './greetings.js'
import {weathering} from './seasonView.js'
import {streetPose} from '../shared/streetPose.js'
import {flightAt,stopped} from '../shared/rounds.js'
import {streetKey,absent,sparring,reactionAt,streetClock} from '../shared/citizens.js'
import {seeded} from '../shared/rules.js'
import {streetPlan,whereabouts} from '../shared/streetLife.js'
const DAY=2400
import * as T from 'three'
import {hourOf} from '../shared/attend.js'
import {outfit,household,localDress,streetDress,complete} from './wardrobe.js'
import {present,dresses} from './figures.js'
import {hatFor} from './hats.js'
import {piece,stock,size,high} from './props.js'
import {women,glow,strideOf} from './throng.js'
import {burning} from './flames.js'
import {stewpot,kindled} from './stewpot.js'
import {penBirds} from './penBirds.js'
import {placeAnimalPose} from '../shared/animals.js'
const {PI,sin,cos,hypot,floor,min,max,abs}=Math
const known=new WeakMap()
// One child turns the rope while the others catch their breath. In winter
// they throw in staggered pairs across the same patch of clear paving.
const toys=new Map()
function toy(name){
 if(!toys.has(name)){
  const rope=new T.CatmullRomCurve3(Array.from({length:17},(_,i)=>new T.Vector3(-.39*cos(i*PI/16),-1.06*sin(i*PI/16),0)))
  const shape=name==='rope'?new T.TubeGeometry(rope,24,.012,5):name==='hoop'?new T.TorusGeometry(.43,.022,6,32):new T.IcosahedronGeometry(.078,1)
  const paint=new T.MeshStandardMaterial({name:'Play',color:name==='rope'?0xc59f6c:name==='hoop'?0xa54628:0xe4eef8,roughness:.85})
  shape.userData.shared=true
  toys.set(name,new T.Mesh(shape,paint))
 }
 return toys.get(name).clone()
}
function play(root,h,p,far){
 if(far>22)return
 const {q}=h,size=q.size,winter=weathering.snow>.24
 let name
 if(p.hoop&&!winter)name='hoop'
 if(p.play!=null){
  if(winter){
   name='snow';p.clip='toss';p.run=(p.run+q.i*3/q.n)%3
  }else if((p.play+q.i)%q.n===0){
   name='rope';p.clip='skip';p.run+=q.i*.13
   const k=cos(p.run*2*PI/.64)
   p.rise=size*.16*max(0,(k+.6)/1.6)
  }
 }
 if(!name)return
 if(name!==h.game){
  h.toy?.removeFromParent()
  h.toy=toy(name);h.game=name;root.add(h.toy)
 }
 const o=h.toy,{x,z,a}=p,c=cos(a),s=sin(a)
 o.visible=true;o.scale.setScalar(size)
 o.rotation.set(0,a,0,'YXZ')
 const set=(u,v,w)=>o.position.set(x+size*(u*c+w*s),h.y+v*size,z+size*(w*c-u*s))
 if(name==='hoop'){
  set(-.32,.45,-.66);o.rotation.y+=PI/2
  o.rotation.z=-p.run/.43
 }else if(name==='rope'){
  const phase=p.run*2*PI/.64
  set(0,.94-.05*cos(phase),-.09+.054*sin(phase));o.rotation.x=phase
 }else{
  const u=(p.run-.79)/.74
  o.visible=u>=0&&u<=1
  set(-.26*(1-u),1.36*(1-u)+.2*u+4.6*u*(1-u),-.52-2*q.r*u/size)
 }
}
// One reading per town. A rapid camera cut is not a runner, nor is
// somebody on the other side of the wall or up on a roof.
export function passing(site,g,eye){
 const watch=site.watch??={at:-1,skyAt:-1,hello:-1}
 const t=g.clock,dt=t-watch.at
 if(!dt)return watch
 const u=eye.x-watch.x,v=eye.z-watch.z,step=hypot(u,v)
 watch.running=dt>0&&dt<.15&&step>dt*3.7&&step<dt*10&&g.walker&&!g.walker.ride&&!g.parley?.busy
 if(watch.running){watch.u=u/step;watch.v=v/step}
 watch.at=t;watch.x=eye.x;watch.z=eye.z
 if(t>watch.skyAt){
  watch.skyAt=t+.38;watch.sky=null
  let best=240
  const see=p=>{
   if(!p||p.y<14)return
   const q=site.d.local(p.x,p.z),r=hypot(eye.x-q.x,eye.z-q.z)
   if(r<best){best=r;watch.sky={x:q.x,z:q.z,y:p.y}}
  }
  for(const o of site.root?.parent?.children||[])if(o.visible&&o.name==='Balloon')see(o.position)
 }
 return watch
}
// A half step sideways, then back into the stream. Keep the feet on the
// same paving and use the position afresh each frame so the offset can't grow.
export function makeRoom(d,watch,h,p,i){
 const t=watch.at
 if(watch.running&&!(h.until>t)){
  const dx=p.x-watch.x,dz=p.z-watch.z,along=dx*watch.u+dz*watch.v,side=dx*watch.v-dz*watch.u
  if(along>.4&&along<3.7&&abs(side)<.77){
   const step=(side<0||!side&&i%2?-.61:.61)
   h.u=step*watch.v;h.v=-step*watch.u;h.until=t+1.18
  }
 }
 const left=h.until-t
 if(!(left>0&&left<=1.18))return 0
 const f=T.MathUtils.smoothstep(1.18-left,0,.29)*T.MathUtils.smoothstep(left,0,.47)
 const x=p.x+f*h.u,z=p.z+f*h.v,w=d.world(x,z)
 if(d.blocked(w.x,w.z)||!d.paved(x,z)||abs(d.level(x,z)-d.level(p.x,p.z))>.23)return 0
 p.x=x;p.z=z
 return f
}
// The crowd of one town, for as long as somebody is there to see it.
export function makeBustle(site,throng,share=1){
 const visits=new Map(),doors=refuge(site),{d}=site,here=[],bodies=[];const pots=[],c=cos(d.yaw),s=sin(d.yaw);let plan=known.get(d),job=plan?null:survey(d),goods=null,ready=false
 const citizen=(q,look)=>q.kind==='lamps'?stationHand(throng,{as:q.as,ground:d.ground,look:{...look,style:3,top:0xd5bc8f,second:0x285066,bottom:0x483627},hat:{name:'felt',tint:0x983625,lean:0}}):stationHand(throng,{as:q.as,ground:d.ground,look,size:q.size})
 let hens
 const flock=[]
 const lots=()=>{
  const pieces=[]
  for(const [n,x,y,z,a,s,p] of plan.goods){
   if(n==='hen'&&(eveningTown(d)||smallTown(d)))flock.push({kind:n,x,z,a,size:s,r:.36,index:flock.length,seed:flock.length*.618%1})
   else pieces.push(piece(n,x,y,z,a,s,null,p))
  }
  // The same hen models from the stalls and gardens, in one moving batch.
  if(flock.length){
   hens=penBirds(site.root,'hen',flock.length)
   for(const b of flock)b.bird=hens.add(b.seed,b.size)
  }
  // Goods draws neighbouring copies of a model together. Group only the
  // display list, leaving every stall and the plan for its walkers intact.
  pieces.sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)
  goods=stock(pieces);site.root.add(goods);goods.updateWorldMatrix(true,false);goods.matrixAutoUpdate=false;goods.matrixWorldAutoUpdate=false
  for(const [x,y,z,a] of plan.pots||[]){const pot=stewpot(),fire=kindled(x,y,z);pot.position.set(x,y,z);pot.rotation.y=a;fire.visible=false;site.root.add(pot,fire);pot.updateWorldMatrix(true,true);pot.traverse(m=>{m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false});fire.updateWorldMatrix(true,false);fire.matrixAutoUpdate=false;fire.matrixWorldAutoUpdate=false;pots.push({pot,fire,x,y,z})}
  while(here.length<plan.list.length)join(here.length)
  ready=true
 }
 function join(i){
  const q=plan.list[i],who=citizen(q,q.look)
  // The whole market stands within one shadow pass of the approach.
  // Keep the closest walkers in full detail and use the ordinary street
  // mesh across the square. The speaking double is independent of this.
  if(site.quality==='balanced'&&(d.port.id==='ash'||d.port.id==='tarn'))who.fine=Math.min(who.fine,11)
  here.push({q,door:doorOf(d,q),flight:{},key:streetKey(d.port.id,i),who,x:0,y:0,z:0,a:0,seen:false,voice:i%3+(women.has(q.as)?3:0)});const h=here.at(-1);h.who.street=true;h.who.work=q.work;throng.prepareFlight?.(h.who);h.group={visible:true,position:h};h.hail=(secs,at,o={})=>{
   if(h.pose)h.answer={start:at,end:at+secs,x:h.x,z:h.z,walk:h.pose.walking,pose:h.pose,from:h.time}
   return h.who.greet({secs,...o})
  };h.nudge=()=>{}
 }
 function measure(ms){
  const until=performance.now()+ms
  do{
   const r=job.next()
   if(r.done){plan=r.value||{list:[],goods:[],bodies:[]};known.set(d,plan);job=null}
  }while(job&&performance.now()<until)
 }
 function* prepare(g){
  while(job){measure(1);yield}
  // Prepare a few walkers and their wet-weather paths per frame.
  // They stay hidden until update places them at the current hour.
  if(g)while(here.length<plan.list.length){
   const i=here.length
   join(i)
   streetPose(d,g.w,here[i].key,plan.list[i],i)
   if(i%4===3)yield
  }
  // During play the regular crowd update already sews the walk
  // strips within its own budget. Only the title needs to drive it.
  if(!g)yield* throng.prepareWalk(new Set(plan.list.map(q=>q.as)))
 }
 function update(dt,time,eye,busy,g){
  if(!ready){
   if(job)measure(busy?30:2)
   if(!plan)return
   lots()
  }
  stepInside(visits,dt)
  doors.update(dt,time,eye,g?.w?.province?.justice)
  site.well?.rest()
  bodies.length=0
  const hour=hourOf(time),dark=hour>1390||hour<-60
  if(hens){
   let count=0
   for(const b of flock){
    if(abs(b.x-eye.x)>100||abs(b.z-eye.z)>100)continue
    // Settle where they stop at last light. Ease into the roost.
    const awake=max(-60,min(1390,hour)),rest=min(1,abs(hour-awake)*.12)
    const pose=placeAnimalPose(d.port,b,b.index,(time-hour)/DAY*1450+awake)
    if(rest){pose.sit=rest;pose.v*=1-rest;pose.graze*=1-rest;pose.look*=1-rest}
    const {x,z,a,v}=pose,{group}=b.bird
    group.position.set(x,d.level(x,z),z)
    group.rotation.y=a
    b.bird.update(time,dt,v,pose,hypot(x-eye.x,z-eye.z),count++)
   }
   hens.show(count)
  }
  for(const p of pots){p.fire.visible=hour>940&&hour<1790;if(p.fire.visible&&hour>1130){const w=d.world(p.x,p.z);throng.shine?.({x:w.x,y:p.y,z:w.z,a:0,size:.01,offset:p.x,since:9,k:1.5})}}
  for(const [n,h] of here.entries()){
   if(h.toy)h.toy.visible=false
   const {q,key}=h,duty=q.kind==='lamps'||q.kind==='wright',stamp=g?.w?.province?.successors?.[key]
   // A watchman may be asked out to spar, and is drawn there in these clothes.
   if(q.as==='guard'&&!dresses.has(key)){const as=present(q.as),look=complete(as,stamp?outfit(q.as,seeded(stamp),q.look.people):q.look);dresses.set(key,{as,look:{...look,hat:hatFor(as,look,0)}})}
   if(g?.w&&(sparring(g.w,key)||!(g.clock<h.answer?.end)&&absent(g.w,key))){h.who.hide();h.held=null;h.seen=false;continue}
   if(stamp&&stamp!==h.stamp){
    dresses.delete(key);h.who.leave();h.stamp=stamp;h.who=citizen(q,outfit(q.as,seeded(stamp),q.look.people));h.who.street=true
   }
   h.who.shotId=key
   h.held=stopped(g?.w?.province?.justice,key,time)
   const f=g?.w?.province?.justice?.flights?.[key],flight=flightAt(f,streetClock(g?.w,key,time),h.flight)
   h.who.flat=flight?.clip==='faint'&&flight.run>.6&&flight.run<10
   if(flight){
    h.held=null
    const {x,z,a,clip,run}=flight,y=d.level(x,z)+(h.who.flat?.18:0)
    const X=d.port.landX+c*x-s*z,Z=d.port.landZ+s*x+c*z
    if(hypot(x-eye.x,z-eye.z)<18)g.people?.alarm(d.port.id,f,time,X,y,Z,f.her,h)
    h.x=h.px=x;h.z=h.pz=z;h.a=a;h.y=y;h.seen=true
    h.who.put(X,y,Z,a-d.yaw,clip==='faint'?h.who.flat?'idle':'crouch':clip==='run'&&f.link?f.link:clip,run,clip==='shout'?'pitchfork':null)
    if(hypot(x-eye.x,z-eye.z)<6){
     const b=h.body??={r:.3,who:h};b.x=X;b.z=Z;b.y=y;bodies.push(b)
    }
    continue
   }
   // Don't let a late or missing stop advance a walker through the
   // camera. Take up the lost time at the same pace as a server stop.
   let until=Infinity
   if(h.answer){
    const a=h.answer
    if(g.clock<a.end)h.held??=a
    until=a.from+max(0,g.clock-a.end)*1.32
    if(until>=time&&g.clock>=a.end)h.answer=null
   }
   let p=streetPose(d,g?.w||{time},key,q,n,until)
   if(h.answer)p=answering(h,g.clock,eye,p)
   h.pose=p;h.time=min(time,until)
   if(q.kind==='water'&&(p?.wind!=null||p?.thing==='bucket')&&!reactionAt(g.w,key))site.well?.turn(p.wind??16,g,d)
   if(p&&q.kind==='call'&&g?.mode==='play'&&h.called!==floor(time/DAY)&&hypot(q.x-eye.x,q.z-eye.z)<26){
    h.called=floor(time/DAY);g.sound?.words?.('Children! Come in for supper!',{by:'A mother',at:{...d.world(q.x,q.z),y:d.level(q.x,q.z)+1.5},rank:1})
   }
   if(h.door&&p?.walking&&!p.covered){
    const {x,z,seed}=h.door,dist=hypot(p.x-x,p.z-z)
    if(dist<approach)visits.set(seed,min(dist,visits.get(seed)??Infinity))
   }
   // The watch keeps its light between stops. A few late walkers
   // share theirs on the way home.
   if(p?.walking&&q.thing==='lantern')p.thing=q.thing
   if(p&&dark&&q.kind==='walk'&&(q.off>DAY||n%4===0)&&(p.clip==='walk'||d.port.id==='crown'&&q.off>DAY)&&(q.job!=='pair'||q.side<0))p.thing='lantern'
   if(!p){h.who.hide();h.seen=false;continue}
   const run=g?.w&&reactionAt(g.w,key)
   if(!run&&g?.walker&&p.walking&&p.clip==='walk'&&abs(p.x-eye.x)<4&&abs(p.z-eye.z)<4&&abs(d.level(p.x,p.z)-g.walker.y)<1.4){
    makeRoom(d,passing(site,g,eye),h,p,n)
   }
   if(h.answer&&g.clock<h.answer.end)site.room?.reserve(p.x,p.z)
   else if(site.room&&!site.room.place(p,p.walking,p.clip==='sit')){h.who.hide();h.seen=false;continue}
   let {x,z,a}=p
   if(run){
    const w=d.world(x,z),local=d.local(w.x+run.x,w.z+run.z)
    h.held=null;x=local.x;z=local.z;a=run.a+d.yaw
    p={...p,clip:run.clip,walking:false,thing:null,run:run.run*2.5}
   }
   const far=hypot(x-eye.x,z-eye.z);if(far>130){h.who.hide();h.seen=false;continue}
   if(g?.p?.justice?.towns?.[d.port.id]?.murder>time&&far<6){
    const w=d.world(x,z)
    g.people?.alarm(d.port.id,null,time,w.x,d.level(x,z),w.z,h.voice>=3,h)
   }
   if(q.kind==='tag'&&!run&&!p.covered){
    h.y=d.level(x,z)
    play(site.root,h,p,far)
   }
   const y=d.level(x,z)+(p.rise||0)
   if(h.toy?.visible&&h.game==='rope')h.toy.position.y+=p.rise
   h.a=a;h.x=x;h.z=z;h.y=y;h.seen=true
   const w=d.world(x,z);h.who.put(w.x,y,w.z,h.a-d.yaw,p.clip,p.walking?strideOf(h.who,p.clip,p.run):p.run,p.thing??null)
   if(p.clip==='caulk'){
    const tap=floor((p.run-.35)/.8)
    if(far<32&&tap!==h.tap&&tap%5!==4)g.sound?.emit?.('hammer',{at:{...w,y:y+1.16},rate:.91+.04*(tap%4),v:.54})
    h.tap=tap
   }
   if(p.thing==='lamppole'&&hour>900&&hour<1930&&far<90){h.who.taper??=burning([['flame',0,1.37,0,.17,.29],['halo',0,1.44,0,3.2]]);h.who.lit=true;const up=p.clip==='kindle'?.72*max(0,min(1,(p.run-.1)/.9,(4.4-p.run)/.9)):0,A=h.a-d.yaw;glow.add?.(w.x-cos(A)*.2-sin(A)*.33,y+2.3+up,w.z+sin(A)*.2-cos(A)*.33,5)}
   else if(h.who.taper)h.who.lit=false
   if(far<6)bodies.push({x:w.x,z:w.z,y,r:.3,who:h})
  }
 }
 return {prepare,update,here,pots,visits,share,near(x,z,r){const list=bodies.filter(b=>hypot(b.x-x,b.z-z)<r);if(plan){const q=d.local(x,z);for(const b of plan.bodies)if(hypot(b.x-q.x,b.z-q.z)<r+b.r)list.push({...d.world(b.x,b.z),y:d.level(b.x,b.z),r:b.r,still:true})}return list},get ready(){return ready},count:()=>here.filter(h=>h.seen).length,
  dispose(){doors.dispose();hens?.dispose();flock.length=0;for(const h of here){h.who.leave();h.toy?.removeFromParent()}here.length=0;for(const p of pots){for(const o of [p.pot,p.fire]){o.removeFromParent();o.traverse(m=>{if(m.isMesh&&!m.geometry.userData.shared)m.geometry.dispose()})}}pots.length=0;if(goods){goods.release?.();goods.removeFromParent()}goods=null;ready=false}}
}
export {whereabouts}
// Count the named children and fixed jobs first. Only ordinary walkers
// can fill out the smaller groups in a harbour shared by all seven.
function balanceWalkers(groups,list,cast){
 const count=Object.fromEntries(groups.map(k=>[k,0]))
 for(const k of cast)count[k]++
 for(;;){
  const most=groups.reduce((a,b)=>count[a]>=count[b]?a:b)
  const least=groups.reduce((a,b)=>count[a]<=count[b]?a:b)
  if(count[most]-count[least]<=1)return
  const i=list.findLastIndex((q,i)=>cast[i]===most&&q.kind==='walk'&&q.job!=='porter'&&!q.work&&!q.delivery&&!q.people&&!q.door?.keeper)
  if(i<0)return
  cast[i]=least;count[most]--;count[least]++
 }
}
export function* survey(d){
 const plan=yield* streetPlan(d,{outfit,size,high})
 const cast=plan.list.map((q,i)=>{
  const [x,z]=q.home?.points?.[0]||q.route?.points?.[0]||[q.x||0,q.z||0]
  const child=q.kind==='champ'&&partOf(racers[d.port.id]?.name)
  return child?child.split('-')[0]:q.people||household(d,q.door||{x,z},i)
 })
 if(d.port.people?.length===7)balanceWalkers(d.port.people,plan.list,cast)
 for(const [i,q] of plan.list.entries())q.look=localDress(q.as,q.look,cast[i])
 streetDress(plan.list)
 // A pair sharing the soup bench still need to face the pot. Give
 // each a stool when either needs room for a tail or folded wings.
 const sitting=plan.list.filter(q=>q.clip==='sit')
 plan.goods=plan.goods.flatMap(g=>{
  if(g[0]!=='bench')return [g]
  const here=sitting.filter(q=>hypot(q.x-g[1],q.z-g[3])<.55)
  if(!here.some(q=>peoples[q.look.people]?.seatTurn))return [g]
  return here.map(q=>['stool',q.x,d.level(q.x,q.z),q.z,g[4],(.43+q.rise)/size('stool')[1],0])
 })
 return plan
}
// The inn door yields from either side. Anyone stepping up to it can
// still get in, even with a room full of frightened customers.
let refugeWood,refugeIron
function refuge(site){
 const {d}=site,doors=[]
 refugeWood??=new T.MeshStandardMaterial({name:'Refuge wood',color:0x60351b})
 refugeIron??=new T.MeshStandardMaterial({name:'Refuge iron',color:0x312b24})
 for(const l of d.lots)if(l.inside?.door&&!l.shop&&!l.dwelling){
  const width=l.inside.door/2,z=l.z+l.d/2
  const leaves=[]
  for(const side of [-1,1]){
   const hinge=new T.Group()
   hinge.position.set(l.x+side*width,l.y,z-.12)
   for(let i=0;i<7;i++){
    const plank=i<5,mesh=new T.Mesh(new T.BoxGeometry(plank?width/5-.008:width-.1,plank?2.48:.093,plank?.086:.126),plank?refugeWood:refugeIron)
    mesh.position.set(-side*width*(plank?(i+.5)/5:.5),plank?1.25:i===5?.4:2.1,0)
    mesh.updateMatrix();mesh.matrixAutoUpdate=false
    hinge.add(mesh)
   }
   hinge.visible=false;hinge.matrixWorldAutoUpdate=false
   site.root.add(hinge);leaves.push(hinge)
  }
  doors.push({leaves,x:l.x,z,at:d.world(l.x,z),shut:0})
 }
 return {update(dt,time,eye,law){
  for(const door of doors){
   let shut=false
   if(hypot(eye.x-door.x,eye.z-door.z)>3){
    for(const key in law?.flights){
     const f=law.flights[key]
     if(f.door===door.x&&f.port===d.port.id&&f.at+f.len/4.25+.4<time&&time<f.until-1){shut=true;break}
    }
    if(shut)for(const g of law.guards)if(hypot(g.x-door.at.x,g.z-door.at.z)<3){shut=false;break}
    if(shut)for(const a of site.people)if(a.group.visible&&hypot(a.group.position.x-door.x,a.group.position.z-door.z)<1){shut=false;break}
   }
   door.shut=max(0,min(1,door.shut+(shut?2.6:-6)*dt))
   for(let i=0;i<2;i++){
    const leaf=door.leaves[i]
    leaf.visible=door.shut>0;leaf.matrixWorldAutoUpdate=leaf.visible
    if(leaf.visible)leaf.rotation.y=(i?1:-1)*(1-door.shut)*PI*.5
   }
  }
 },dispose(){
  for(const door of doors)for(const leaf of door.leaves){leaf.removeFromParent();for(const m of leaf.children)m.geometry.dispose()}
 }}
}
