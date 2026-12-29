import {streetCalls} from '../shared/justice.js'
import {flightAt,streetTime} from '../shared/rounds.js'
import {streetKey,absent,reactionAt} from '../shared/citizens.js'
import {seeded} from '../shared/rules.js'
import {streetPlan,whereabouts,dash,wrap} from '../shared/streetLife.js'
const DAY=2400
import * as T from 'three'
import {hourOf} from '../shared/attend.js'
import {outfit} from './wardrobe.js'
import {piece,stock,size,high} from './props.js'
import {women,glow} from './throng.js'
import {gestures,backOff,ROOM} from './greetings.js'
import {streetSpace,bulk} from './streetSpace.js'
import {makeShelter} from './shelter.js'
import {burning} from './flames.js'
import {stewpot,kindled} from './stewpot.js'
const {PI,sin,cos,hypot,floor,min,max,abs,atan2,round}=Math
const known=new WeakMap()
const rooted=new Set(['sit','dangle','angle','lute','fiddle','row','paddle','paddler','dine','lean','steer','wheel','barrow','haul','peg','sup','knock'])
// The crowd of one town, for as long as somebody is there to see it.
export function makeBustle(site,throng,share=1){
 const doors=refuge(site),space=streetSpace(site,throng),{d}=site,here=[],bodies=[];const pots=[],c=cos(d.yaw),s=sin(d.yaw);let shelter=null,plan=known.get(d),job=plan?null:survey(d),goods=null,ready=false
 const citizen=(q,look)=>q.kind==='lamps'?throng.add({as:q.as,look:{...look,style:3,top:0xd5bc8f,second:0x285066,bottom:0x483627},hat:{name:'tuque',tint:0x983625,lean:0}}):throng.add({as:q.as,look,size:q.size})
 const lots=()=>{
  goods=stock(plan.goods.map(([n,x,y,z,a,s,p])=>piece(n,x,y,z,a,s,null,p)));site.root.add(goods)
  for(const [x,y,z,a] of plan.pots||[]){const pot=stewpot(),fire=kindled(x,y,z);pot.position.set(x,y,z);pot.rotation.y=a;fire.visible=false;site.root.add(pot,fire);pots.push({pot,fire,x,y,z})}
  plan.list.forEach((q,i)=>{if((i*.618)%1<share||q.kind==='water'||q.kind==='lamps'||q.kind==='wright'||q.kind==='edge'||q.kind==='champ'||q.kind==='call'){here.push({q,flight:{},key:streetKey(d.port.id,i),who:citizen(q,q.look),x:0,y:0,z:0,a:0,seen:false,dodge:0,lag:0,px:0,pz:0,ox:0,oz:0,voice:i%3+(women.has(q.as)?3:0)});const h=here.at(-1);h.who.street=true;throng.prepareFlight?.(h.who);h.group={visible:true,position:h};h.hail=(secs,at,o={})=>{const did=h.who.greet({secs,...o});h.held={secs,left:secs,busy:o.hears?secs:gestures[did]?.[0]+.2||0,far:o.far||4.6}};h.nudge=()=>{}}});ready=true
 }
 function update(dt,time,eye,busy,g){
  if(!ready){
   if(job){const start=performance.now();do{const r=job.next();if(r.done){plan=r.value||{list:[],goods:[],bodies:[]};known.set(d,plan);job=null}}while(job&&performance.now()-start<(busy?30:2))}
   if(!plan)return
   lots()
  }
  doors.update(dt,time,eye,g?.w?.province?.justice)
  site.well?.rest()
  space.begin()
  bodies.length=0;shelter??=makeShelter(d);shelter.look(time)
  const hour=hourOf(time),dark=hour>1390||hour<-60
  for(const p of pots){p.fire.visible=hour>940&&hour<1790;if(p.fire.visible&&hour>1130){const w=d.world(p.x,p.z);throng.shine?.({x:w.x,y:p.y,z:w.z,a:0,size:.01,offset:p.x,since:9,k:1.5})}}
  for(const [n,h] of here.entries()){
   const {q,key}=h,duty=q.kind==='lamps'||q.kind==='wright',stamp=g?.w?.province?.successors?.[key]
   if(g?.w&&absent(g.w,key)){h.who.hide();h.held=null;h.seen=false;continue}
   if(stamp&&stamp!==h.stamp){
    h.who.leave();h.stamp=stamp;h.who=citizen(q,outfit(q.as,seeded(stamp)));h.who.street=true
   }
   const gone=min(3,max(0,time-(h.told??time)));h.told=time
   // By the clock they walk by. Counting pictures loses time on a slow one, and then they jump ahead.
   h.lag=duty?0:h.held?h.lag+gone:max(0,h.lag-gone*.35)
   const f=g?.w?.province?.justice?.flights?.[key],flight=flightAt(f,time,h.flight)
   h.who.flat=flight?.clip==='faint'&&flight.run>.6&&flight.run<10
   if(flight){
    h.held=null;h.ox=h.oz=h.dodge=0
    const {x,z,a,clip,run}=flight,y=d.level(x,z)+(h.who.flat?.18:0)
    const X=d.port.landX+c*x-s*z,Z=d.port.landZ+s*x+c*z
    if(hypot(x-eye.x,z-eye.z)<18)crowdVoice(g,d.port.id,f,time,X,y,Z,f.her)
    h.x=h.px=x;h.z=h.pz=z;h.a=a;h.y=y;h.seen=true
    h.who.put(X,y,Z,a-d.yaw,clip==='faint'?h.who.flat?'idle':'crouch':clip==='run'&&f.link?f.link:clip,run,clip==='shout'?'pitchfork':null)
    space.add(x,y,z,a,bulk(clip))
    if(hypot(x-eye.x,z-eye.z)<6){
     const b=h.body??={r:.3,who:h};b.x=X;b.z=Z;b.y=y;bodies.push(b)
    }
    continue
   }
   const clock=streetTime(g?.w?.province?.justice,key,time)
   let p=q.go?dash(q,clock):whereabouts(q,clock-h.lag)
   if(q.kind==='water'&&(p?.wind!=null||p?.thing==='bucket')&&!reactionAt(g.w,key))site.well?.turn(p.wind??16,g,d)
   if(!q.go&&p&&q.kind!=='water'&&!duty&&q.kind!=='call'&&(shelter.wet||h.cover))p=shelter.seek(h,p,time,t=>whereabouts(q,t-h.lag),{key:n+q.x*3||n,slow:q.as==='crone'||q.as==='elder',own:q.lane&&q.home||null,brave:q.lane&&q.kind==='walk'?1:q.kind==='angler'?.6:q.kind==='champ'?1:q.job==='porter'?.4:q.kind==='scene'?.1:.16,seen:h.seen,held:h.held?gone:0})
   if(p&&q.kind==='call'&&g?.mode==='play'&&h.called!==floor(time/DAY)&&hypot(q.x-eye.x,q.z-eye.z)<26){
    h.called=floor(time/DAY);g.sound?.words?.('Children! Come in for supper!',{by:'A mother',at:{...d.world(q.x,q.z),y:d.level(q.x,q.z)+1.5},rank:1})
   }
   // Out this late you bring your own light.
   if(p&&dark&&q.kind==='walk'&&p.clip==='walk'&&(q.job!=='pair'||q.side<0))p.thing='lantern'
   if(!p){h.who.hide();h.seen=false;continue}
   let {x,z,a}=p
   const run=g?.w&&reactionAt(g.w,key)
   if(run){
    const w=d.world(x,z),local=d.local(w.x+run.x,w.z+run.z)
    h.held=null;x=local.x;z=local.z;a=run.a+d.yaw
    p={...p,clip:run.clip,walking:false,thing:null,run:run.run*2.5}
   }
   // Stopped by somebody who wants a word. Hands that are busy stay busy.
   if(duty)h.held=null
   if(h.held){
    h.held.left-=dt;const r=hypot(h.x-eye.x,h.z-eye.z)
    if(h.held.left<0||r>h.held.far||!h.seen){h.held=null}
    else{
     // Whoever sits, or is tied to what they are doing, looks round. The rest put it off for a moment and turn.
     const run=h.held.secs-h.held.left;x=h.x;z=h.z
     if(!rooted.has(p.clip)){a=atan2(h.x-eye.x,h.z-eye.z);p.clip=run>h.held.busy&&h.held.left>.9&&!p.thing?'chat':'idle';p.run=run}
     else if(p.walking)p.run=h.lastRun
     p.walking=false
     // Too close to talk to: back a little, if there is anywhere to go.
     if(!rooted.has(p.clip)&&r<ROOM&&r>.02){const k=backOff(r,dt)-r,X=x+(x-eye.x)/r*k,Z=z+(z-eye.z)/r*k,w=d.world(X,Z);if(!d.blocked(w.x,w.z)&&abs(d.level(X,Z)-d.level(x,z))<.2){x=X;z=Z}}}
   }
   h.lastRun=p.run
   // From one thing to the next in a step or two, never in a hop.
   if(h.held||duty)h.ox=h.oz=0
   else if(h.seen){const X=h.px-x,Z=h.pz-z,j=hypot(X,Z);if(j>.05+dt*6&&j<2.6){h.ox+=X;h.oz+=Z}const k=Math.exp(-dt*3.4);h.ox*=k;h.oz*=k}else h.ox=h.oz=0
   h.px=x;h.pz=z;x+=h.ox;z+=h.oz
   if(g?.p?.justice?.towns?.[d.port.id]?.murder>time){
    const r=hypot(x-eye.x,z-eye.z)
    if(r<6){
     a=atan2(x-eye.x,z-eye.z)
     const step=min(.7,max(0,3-r)),X=x+sin(a)*step,Z=z+cos(a)*step,w=d.world(X,Z)
     if(!d.blocked(w.x,w.z)&&abs(d.level(X,Z)-d.level(x,z))<.3){x=X;z=Z}
     crowdVoice(g,d.port.id,null,time,w.x,d.level(x,z),w.z,h.voice>=3)
    }
   }
   const far=hypot(x-eye.x,z-eye.z);if(far>130){h.who.hide();h.seen=false;continue}
   const neighbours=space.neighbours(x,d.level(x,z),z),shape=bulk(p.clip,p.thing),long=p.thing==='log'||p.thing==='plank'?.45:shape.length>1?.15:0
   if(!duty&&p.walking&&far<26){
    // Round whoever is standing in the way, a player first of all.
    let push=0;const c=cos(a),s=sin(a),pass=(X,Z,r)=>{const u=x-X,v=z-Z,ahead=u*s+v*c,side=u*c-v*s;if(ahead<-.4||ahead>2.3||abs(side)>r)return;const k=(1-max(0,ahead-.8)/1.5);push+=(side+h.dodge*.6<0?-1:1)*(r-abs(side))*max(0,k)}
    pass(eye.x,eye.z,1.05+long);for(const o of neighbours)pass(o.x,o.z,.33+o.r+long)
    h.dodge+=(max(-1.1,min(1.1,push))-h.dodge)*(1-Math.exp(-dt*5));const X=x+c*h.dodge,Z=z-s*h.dodge,w=d.world(X,Z);if(!d.blocked(w.x,w.z)&&abs(d.level(X,Z)-d.level(x,z))<.3){x=X;z=Z}
   }else h.dodge=0
   // Whoever stands about and is asked to make room does it on their feet.
   const still=!p.walking&&!h.held&&!rooted.has(p.clip)&&!p.quick
   if(!duty){space.place(h,x,z,a,dt,p.rise,shape,still?1.1:2.8);x+=h.dx;z+=h.dz}
   h.vx=h.seen?x-h.x:0;h.vz=h.seen?z-h.z:0
   const moved=hypot(h.vx,h.vz);if(still&&h.seen&&dt&&moved>dt*.4)h.aside=.3;else h.aside=max(0,(h.aside||0)-dt)
   h.steps=(h.steps||0)+moved
   if(still&&h.aside&&bulk(p.clip).length===1)p={...p,clip:'walk',walking:true,run:h.steps}
   const y=d.level(x,z)+(p.rise||0);space.add(x,y,z,a,shape);h.a+=h.seen?wrap(a-h.a)*(1-Math.exp(-dt*7)):wrap(a-h.a);h.x=x;h.z=z;h.y=y;h.seen=true
   const w=d.world(x,z);h.who.put(w.x,y,w.z,h.a-d.yaw,p.clip,p.walking?p.run/h.q.size:p.run,p.thing??null)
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
 return {update,here,share,feet:eye=>here.filter(h=>h.seen&&hypot(h.x-eye.x,h.z-eye.z)<46).slice(0,96),near(x,z,r){const list=bodies.filter(b=>hypot(b.x-x,b.z-z)<r);if(plan){const q=d.local(x,z);for(const b of plan.bodies)if(hypot(b.x-q.x,b.z-q.z)<r+b.r)list.push({...d.world(b.x,b.z),y:d.level(b.x,b.z),r:b.r,still:true})}return list},get ready(){return ready},count:()=>here.filter(h=>h.seen).length,
  dispose(){doors.dispose();for(const h of here)h.who.leave();here.length=0;for(const p of pots){for(const o of [p.pot,p.fire]){o.removeFromParent();o.traverse(m=>{if(m.isMesh&&!m.geometry.userData.shared)m.geometry.dispose()})}}pots.length=0;if(goods){goods.release?.();goods.removeFromParent()}goods=null;ready=false}}
}
export {whereabouts}
export function survey(d){return streetPlan(d,{outfit,size,high})}
// The inn door yields from either side. Anyone stepping up to it can
// still get in, even with a room full of frightened customers.
function refuge(site){
 const {d}=site,doors=[]
 for(const l of d.lots)if(l.inside?.door&&!l.shop){
  const width=l.inside.door/2,z=l.z+l.d/2
  const wood=new T.MeshStandardMaterial({color:0x60351b}),iron=new T.MeshStandardMaterial({color:0x312b24})
  const leaves=[]
  for(const side of [-1,1]){
   const hinge=new T.Group()
   hinge.position.set(l.x+side*width,l.y,z-.12)
   for(let i=0;i<7;i++){
    const plank=i<5,mesh=new T.Mesh(new T.BoxGeometry(plank?width/5-.008:width-.1,plank?2.48:.093,plank?.086:.126),plank?wood:iron)
    mesh.position.set(-side*width*(plank?(i+.5)/5:.5),plank?1.25:i===5?.4:2.1,0)
    hinge.add(mesh)
   }
   site.root.add(hinge);leaves.push(hinge)
  }
  doors.push({leaves,x:l.x,z,at:d.world(l.x,z),shut:0,wood,iron})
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
    leaf.visible=door.shut>0
    leaf.rotation.y=(i?1:-1)*(1-door.shut)*PI*.5
   }
  }
 },dispose(){
  for(const door of doors){
   for(const leaf of door.leaves){leaf.removeFromParent();for(const m of leaf.children)m.geometry.dispose()}
   door.wood.dispose();door.iron.dispose()
  }
 }}
}

// Only those close enough to hear contribute to the mix. A cry may
// answer another across the street, but leave room for the next words.
export function crowdVoice(g,port,f,time,x,y,z,woman){
 const mix=g.crowdVoice??={next:0,cry:0,his:0,hers:0,turn:0,said:{}}
 const age=time-f?.at
 if(f?.errand&&time>=f.errand.at&&time<f.errand.at+1&&mix.next<=time){
  g.sound?.words?.(streetCalls.whispersMen[3],{voice:'folk-1',by:'Townsfolk',at:{x,y:y+1.4,z},rank:2})
  mix.next=time+5
 }
 if(age>=0&&age<1.6&&time>=mix.cry&&time>=(woman?mix.hers:mix.his)){
  mix.cry=time+.52
  if(woman)mix.hers=time+4
  else mix.his=time+4
  g.sound?.emit?.(woman?'scream-her':'scream-him',{at:{x,y:y+1.4,z},v:.91})
 }
 if(time<mix.next)return
 const back=time-f?.until
 const event=age>=.4&&age<5?woman?'women':'men':
  back>-14&&back<2?woman?'whispersWomen':'whispersMen':
  !f&&g.p?.justice?.towns?.[port]?.murder>time?'memory':null
 if(!event)return
 const words=streetCalls[event],i=(mix.said[event]??Math.floor(Math.random()*words.length))%words.length
 mix.said[event]=i+1;mix.next=time+(event==='memory'?46:4.3)
 const base=event==='memory'?i%2*3:woman?3:0
 g.sound?.words?.(words[i],{voice:'folk-'+(base+1+i%3),by:'Townsfolk',at:{x,y:y+1.42,z},rank:2})
}
