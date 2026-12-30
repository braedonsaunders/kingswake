import {reactionAt,absent} from '../shared/citizens.js'
import {reactFigure} from './reactFigure.js'
import {wearShipKit} from './kitOutWear.js'
import * as T from 'three/webgpu'
import {pi,clamp,damp,wrap} from '../shared/navy.js'
import {blocksSight} from '../shared/crewDeck.js'
import {shipLife,orders,makeRoom,companyLife,cabinWatch,changeWatch,gunDivisions,gunDetail} from '../shared/shipLife.js'
import {cabinOf,inCabin,shipLocal} from '../shared/cabins.js'
import {single} from './props.js'
import {errand} from './errands.js'
import {grasped} from './propGrips.js'
import {Mason,pigments,sides} from './portsMason.js'
import {hash} from './timbers.js'
import {present,dressed as clothe} from './figures.js'
import {outfit} from './wardrobe.js'
import {fits} from './hats.js'
import {angleRod} from './rodGrip.js'
import {airborne,overRail,approachFriend} from './peerPose.js'
import {makePerson} from './people.js'
import {dressed,same,eldest} from './dress.js'

const {sin,cos,abs,min,floor}=Math
const {smoothstep,lerp}=T.MathUtils
const palm=new T.Vector3(),along=new T.Vector3()
export function company(root,s,k,deck,detail,wheel){
 const {B,hands,half,width,floorY}=k,foe=s.id<0,folk=[]
 const own=['sailor','deckhand','docker','sailor','smith','deckhand','docker','cook','sailor'],their=['raider','cutthroat','raider','brute','cutthroat','raider','raider','cutthroat','raider']
 const division=s.hull==='dreadnought'?batteries(root,s):null
 const count=min(division?6:detail?9:foe?6:5,floor(hands/2)+(s.fit.hold==='hammocks'?2:0))
 let helmsman,goose,lastNote=-1,visiting=false,victories=s.victories,victory
 let remark,grumbled=false
 let crewCast=true,crewStep=(abs(s.id)%7)*.014,wasHide=false
 const setCast=(g,v)=>g.traverse(o=>{if(o.isMesh){if(o.userData.casts===undefined)o.userData.casts=o.castShadow;if(o.userData.casts)o.castShadow=v}})
 function muster(){
  if(!helmsman){
   helmsman=makePerson(foe?'settler':'player',foe?'raider':undefined,true)
   helmsman.group.position.set(wheel[0],floorY+.02,wheel[2]+.49);if(!crewCast)setCast(helmsman.group,false);root.add(helmsman.group)
   return
  }
  const i=folk.length,as=(foe?their:own)[i],woman=as==='deckhand'
  const p=makePerson('settler',present(as,woman),true)
  p.group.scale.setScalar((woman?.93:.96)+.08*hash(i,s.id))
  const kind=p.group.children[0].material.userData.kind
  let n=0
  p.kind=kind;p.look=outfit(kind,()=>hash(++n+i*11,s.id))
  p.index=i;p.hull=s.hull
  dressForDeck(p,false,foe)
  if(i===2||i===5)p.bones.chest.add(p.scarf=tool('scarf'))
  if(!crewCast)setCast(p.group,false)
  root.add(p.group)
  p.act=errand(p.group);p.path={};p.actor={id:i+1,tool:'hands'}
  folk.push(p)
 }
 const hold=(p,side,x,y,z,dx,dy,dz,w=1)=>p.hold(side,palm.set(x,y,z),along.set(dx,dy,dz),w)
 // Real people: whoever has the wheel, and friends standing by it.
 const friends=new Map()
 function person(p,all,was){
  const first=eldest(all,p);if(was&&same(was,p,first))return was
  if(was){was.group.removeFromParent();was.group.children[0]?.skeleton?.dispose()}
  const o=dressed(p,first);root.add(o.group);return o
 }
 // Only show a climb when we saw the same sailor alongside a moment
 // ago. A new arrival on the lake starts already on deck.
 let alongside
 function party(s,list,t,roll,first,far,dt){
  const keep=new Set()
  if(list&&!far)list.others.forEach((p,i)=>{
   keep.add(p.id);const o=person(p,list.all,friends.get(p.id));friends.set(p.id,o)
   const q=p.deckhand
   if(q){
    const g=o.group,v=g.position,far=!o.onDeck||Math.hypot(q.x-v.x,q.z-v.z)>2.5
    if(!o.onDeck&&p.id!==list.me){
     const from=alongside?.find(a=>a.id===p.id)?.travel
     if(from?.swim||from?.row){
      const x=(from.x-s.x)*cos(s.yaw)+(from.z-s.z)*sin(s.yaw)
      const z=(from.z-s.z)*cos(s.yaw)-(from.x-s.x)*sin(s.yaw)
      if(abs(x)<B/2+4&&abs(z)<half+3)o.climb={at:t,side:x<0?-1:1,y:from.y}
     }
    }
    const gap=far?0:Math.hypot(q.x-v.x,q.z-v.z),f=far?1:Math.min(1,dt*6/(gap||.001)),ease=far?1:1-Math.exp(-dt*16)
    v.set(v.x+(q.x-v.x)*f,v.y+(q.y+(q.lift||0)-v.y)*ease,v.z+(q.z-v.z)*f)
    g.rotation.set(0,g.rotation.y+wrap(-q.yaw-g.rotation.y)*ease,-roll*.35)
    o.speed=damp(o.speed||0,Math.min(1,gap*2.8),12,dt);o.onDeck=true
    g.visible=g.matrixWorldAutoUpdate=!(first&&p.id===list.me)
    const climb=o.climb,age=climb?t-climb.at:2
    if(climb&&age<1.35){
     const inboard=smoothstep(age,.77,1.35),rim=width(clamp(q.z/half,-1,1))+.26
     v.x=lerp(climb.side*rim,q.x,inboard)
     v.y=lerp(climb.y,q.y+.99,smoothstep(age,0,1))-smoothstep(age,1,1.35)*.99
     g.rotation.y=climb.side*pi/2+wrap(-q.yaw-climb.side*pi/2)*inboard
     o.speed=0
    }else o.climb=null
    const path=o.path??={}
    path.x=v.x;path.z=v.z;path.yaw=-g.rotation.y
    o.update(t,o.speed,0,false,{id:p.id,tool:'hands',gear:p.gear,skills:p.skills},t,null,path)
    if(o.climb)overRail(o,v.y,1-smoothstep(age,.92,1.35))
    else if(q.lift)airborne(o,q.lift)
    if(p.fishing)angleRod(o,p.fishing,t,list.lake?.time)
    return
   }
   o.onDeck=false
   const [x,z]=berth(i,half,width);o.group.position.set(x,floorY+.02,wheel[2]+z);o.group.rotation.set(0,0,-roll*.35);o.group.visible=o.group.matrixWorldAutoUpdate=!(first&&p.id===list.me)
   o.update(t,0,0,false,{id:p.id,tool:'hands',gear:p.gear,skills:p.skills},t);const h=smoothstep(sin(t*.31+p.id),.3,.7);if(h)o.hold(1,palm.set(.05,1.66,-.2),along.set(-.5,.3,-.6),h)
  })
  alongside=list?.all
  for(const [id,o] of friends)if(!keep.has(id)){o.group.removeFromParent();o.group.children[0]?.skeleton?.dispose();friends.delete(id)}
 }
 const spot=id=>id===helmsman?.who?helmsman.group:friends.get(id)?.group||null
 return {spot,stand:id=>friends.get(id)?.group.position||null,resetCast(){crewCast=null},update(s,t,dt,roll,first,far,list,shipCast,day,guns,belowVisible){
  const hide=far>170,partyHide=far>240
  const wantCast=shipCast&&far<65
  if(wantCast!==crewCast){crewCast=wantCast;if(helmsman)setCast(helmsman.group,crewCast);for(const p of folk)setCast(p.group,crewCast)}
  const added=!hide&&s.crew>0&&folk.length<count
  if(added)muster()
  if(!helmsman)return
  const who=list?.steer||list?.angler;party(s,list,t,roll,first,partyHide,dt)
  if(who&&!partyHide&&!same(helmsman,who,eldest(list.all,who))){helmsman=person(who,list.all,helmsman);helmsman.group.position.set(wheel[0],floorY+.02,wheel[2]+.49);if(!crewCast)setCast(helmsman.group,false)}
  helmsman.who=who?.id
  const hHide=list?.away||(who?partyHide:hide)
  helmsman.group.visible=helmsman.group.matrixWorldAutoUpdate=s.wheel!==-1&&!hHide&&!s.steady&&!(first&&(!who||who.id===list.me));first&&=!helmsman.group.visible
  if(hide){
   division?.hide()
   if(!wasHide){for(const p of folk)p.group.visible=p.group.matrixWorldAutoUpdate=false;wasHide=true}
   if(!helmsman.group.visible)return
  }else wasHide=false
  // Distant ships throttle skinned crew animation and IK to 15Hz / 10Hz.
  const rate=far<=40?0:far>95?.1:1/15
  crewStep+=dt
  if(rate>0&&!added&&crewStep<rate)return
  const stepDt=rate?crewStep:dt;crewStep=0
  if(!hHide&&!first){
   const rail=list?.angler?.fishing.rail,g=helmsman.group
   let walking=false
   if(rail||helmsman.atRail){
    const to=rail||palm.set(wheel[0],floorY+.02,wheel[2]+.49)
    walking=approachFriend(g.position,to,0,min(.28,stepDt*4.8))
    helmsman.atRail=!!rail||walking
    g.rotation.y=walking?Math.atan2(g.position.x-to.x,g.position.z-to.z):-(rail?.yaw||0)
   }
   g.rotation.z=0
   helmsman.update(t,walking?1:0,0,false,{tool:'hands'},t)
   if(rail)angleRod(helmsman,who.fishing,t,list.lake?.time)
   else if(!walking)for(const e of sides){
    // Hands stay on the rim as it turns, and shift their grip when it goes far.
    const a=clamp(-s.rudder*1.07,-.72,.72)+(e>0?.58:pi-.58),size=helmsman.size||1
    const x=cos(a)*.365,y=wheel[1]-floorY-.02+sin(a)*.365
    hold(helmsman,e,x/size,y/size,-.48/size,-sin(a),cos(a),0)
    helmsman.grasp(e,1)
   }
  }
  if(hide)return
  if(list?.people&&list.viewer?.ship?.id===s.id&&list.people.crew?.folk!==folk)list.people.crew={id:s.id,folk,division:!!division}
  const players=[]
  for(const o of list?.others||[])players.push(o.deckhand||friends.get(o.id).group.position)
  // At a pier the captain is still a walker on shore, in lake coordinates.
  for(const o of list?.all||[]){
   const a=o.travel
   if(!a?.aboard||abs(a.x-s.x)+abs(a.z-s.z)>half*2)continue
   const x=(a.x-s.x)*cos(s.yaw)+(a.z-s.z)*sin(s.yaw)
   const z=(a.z-s.z)*cos(s.yaw)-(a.x-s.x)*sin(s.yaw)
   if(abs(x)<B/2&&abs(z)<half)players.push({x,y:a.y,z})
  }
  // Sunk ships leave the fleet in the very tick they are beaten.
  // Only celebrate if our own tally went up. Everyone gets the same bell.
  if(s.victories>victories){
   const event=list?.events?.findLast(e=>e.kind==='sink'||e.kind==='prize')
   victory=event?.t??t
  }
  victories=s.victories
  const o=orders(s,t,list,victory)
  const watch=folk.map((p,i)=>s.hp>0&&i<s.crew&&shipLife(s,t,i,o,p.last))
  const playing=cabinWatch(s,t,watch,o,players)
  if(playing&&far<32)lastNote=playPiano(list?.sound,t,far,lastNote)
  const host=watch[4]
  if(host?.cabin){
   const me=list?.viewer
   const here=me&&(me.ship?.id===s.id&&me.deckhand||shipLocal(s,me.travel))
   const inside=!!here&&abs(here.x)<B/2&&abs(here.z)<half&&inCabin(cabinOf(s.hull),here)
   if(inside&&!visiting){
    if(playing)list.note?.('A piano in the saloon')
    if(host.job==='doze')list.note?.('The post can wait')
   }
   visiting=inside
  }else visiting=false
  if(host?.goose&&!host.hidden&&far<=half+12){
   if(!goose){
    goose=tool('gander')
    goose.neck=tool('neck');goose.bill=tool('bill')
    goose.add(goose.neck);goose.neck.add(goose.bill)
    goose.neck.position.set(0,.194,-.122)
    goose.bill.position.set(0,.286,-.088)
    root.add(goose)
   }
   const a=host.goose,peck=(host.job==='feed'||host.peck)?.5+.5*sin(t*5.3):0
   // Two indignant calls whenever the governor stops feeding him.
   const phase=t%18,cry=phase>=14.08&&phase<14.83?(phase-14.08)%.4:1
   const gape=cry<.31?sin(pi*cry/.31):0
   if(gape&&!goose.calling&&far<15)honk(list?.sound,far)
   goose.calling=gape>0
   goose.position.set(a.x,a.y,a.z)
   goose.rotation.y=.82+.17*sin(t*1.31)
   goose.neck.rotation.set(.21*gape-1.12*peck,.32*sin(t*2),.084*cos(t*3),'YXZ')
   goose.bill.rotation.x=-gape*.52
   goose.visible=goose.matrixWorldAutoUpdate=true
  }else if(goose)goose.visible=goose.matrixWorldAutoUpdate=false
  changeWatch(s,t,watch,o)
  makeRoom(s.hull,watch,players,s)
  let line=companyLife(s,t,watch,o)
  if(!o.dry)grumbled=false
  if(!grumbled&&o.dry&&!o.fight&&watch[2]){
   line='Shall I fetch some water first?'
   grumbled=true
  }
  if(list?.viewer?.ship?.id===s.id&&!list.viewer.travel){
   const voices=list.sound?.crewVoices
   voices?.deck(s,watch,o,folk)
   if(line&&line!==remark&&!voices?.remark(line))list.note?.(line)
  }
  remark=line
  division?.update(list?.throng,s,t,o,players,guns,far,stepDt)
  folk.forEach((p,i)=>{
   const g=p.group,q=watch[i],previous=g.visible&&p.last
   p.last=q
   if(guns&&(p.gun||q?.track?.gunner)){
    const gun=p.gun??=guns.find(a=>a.bank===q.track.bank&&a.i===q.track.gun)
    if(gun){
     const offset=q?.progress!=null?.36*(1-smoothstep(q.progress,.74,.97)):0
     if(gun.runIn!==offset){gun.runIn=offset;gun.moving=true}
    }
   }
   const key='crew.'+s.id+'.'+i,fear=!foe&&list?.lake&&reactionAt(list.lake,key)
   if(!foe)g.shotId=key
   g.visible=g.matrixWorldAutoUpdate=!!q&&!q.hidden&&(foe||!list?.lake||!absent(list.lake,key))&&(!q.cabin||far<=half+12)&&(!q.below||belowVisible)&&!blocksSight(list?.sight,q.x,q.z)
   if(!g.visible)return
   const near=previous&&far<40&&stepDt<.4
   if(near&&previous.job!==q.job)takePose(p)
   if(!near)p.ease=0
   const v=g.position
   // A change of job at the rail, or a step aside for the captain,
   // must move the boots as well as the shoulders.
   const gap=near?v.distanceTo(q):0,stride=stepDt*2.6
   const step=gap>stride+.005&&(gap<1.75||gap<5&&q.lower&&previous.lower&&q.down!=null)
   if(step)v.lerp(q,stride/gap)
   else v.set(q.x,q.y,q.z)
   const yaw=fear?fear.a+s.yaw:!previous?q.yaw:g.rotation.y+wrap(q.yaw-g.rotation.y)*(1-Math.exp(-stepDt*9))
   g.rotation.set(roll*.4*sin(yaw),yaw,-roll*.4*cos(yaw),'YXZ')
   p.path.x=v.x;p.path.z=v.z;p.path.yaw=-yaw
   p.actor.act=(q.job==='nap'||q.job==='doze')?'sleep':null
   p.update(t,step?.61:q.walk,0,false,p.actor,t,null,p.path)
   const change=far<40&&(p.wet!==q.wet||p.cabin!==!!q.cabin)
   if(change)dressForDeck(p,q.wet,foe,!!q.cabin)
   wearShipKit(p,s,i,change)
   // The head already casts the cap's shadow. Tiny fittings should
   // not cost another set of shadow draws for a whole harbour.
   const hat=p.cap?.children[0]
   if(hat){
    hat.visible=hat.matrixWorldAutoUpdate=far<40
    hat.userData.casts=hat.castShadow=false
   }
   if(p.scarf)p.scarf.visible=p.scarf.matrixWorldAutoUpdate=far<40
   work(p,q,t+i*2.3,far)
   if(fear)reactFigure(p,fear)
   const glance=smoothstep(sin(t*.71+2.7*i),.86,.995)
   if(q.job!=='pipe'&&q.job!=='nap'&&!q.shock&&glance){
    p.bones.head.rotation.x=lerp(p.bones.head.rotation.x,.41,glance)
    p.bones.head.rotation.y+=glance*.36*(i%2?1:-1)
   }
   if(q.look!=null&&q.job!=='grumble'&&q.job!=='wound'){
    const up=q.cabin?smoothstep(sin(t*.97+i),-.1,.57):1
    p.bones.head.rotation.y=lerp(p.bones.head.rotation.y,clamp(wrap(q.look-yaw),-.95,.95),up)
    p.bones.head.rotation.x=lerp(p.bones.head.rotation.x,q.cabin?.12:0,up)
    if(q.nod&&!o.fight&&!s.fire&&q.job!=='chat'){
     const beat=(t+i*.31)%3.9
     if(beat<.85){
      const dip=q.nod*sin(pi*beat/.85)**2
      p.bones.head.rotation.x-=.33*dip
      p.bones.chest.rotation.x-=.067*dip
     }
    }
   }
   if(p.ease)blendPose(p,stepDt)
   if(p.hello){
    const h=p.hello,k=smoothstep(h.secs,0,.45)
    const turn=wrap(Math.atan2(v.x-h.x,v.z-h.z)-yaw)
    p.bones.head.rotation.y=lerp(p.bones.head.rotation.y,clamp(turn,-1.1,1.1),k)
    p.bones.head.rotation.x=lerp(p.bones.head.rotation.x,-.22*sin(h.secs*7),k)
    if((h.secs-=stepDt)<=0)p.hello=null
   }
  })
 }}
}

// The swab ends .88 m ahead of the grip. Keep the wet end on the bore
// as the carriage recoils, even while the gunner bends or the ship rolls.
const bore=new T.Vector3(),forward=new T.Vector3(0,0,-1)
function sponge(m,gun,f,man){
 const at=Math.max(gun.kick*.44,gun.runIn||0)+gun.sz*(.24-.15*sin(f*36))
 bore.set(gun.bx+sin(gun.rotY)*at,gun.by+gun.sy*.66,gun.bz+cos(gun.rotY)*at)
 if(man)bore.sub(man.position).applyQuaternion(alongRotation.copy(man.quaternion).invert()).divide(man.scale)
 bore.sub(m.position)
 m.scale.z=bore.length()/.88
 m.quaternion.setFromUnitVectors(forward,bore.normalize())
}
const alongRotation=new T.Quaternion()

// Share the port's instanced figures and baked joint poses. A gun
// captain close enough to examine gets the usual fully articulated body.
function batteries(root,ship){
 const posts=gunDivisions(),v=new T.Vector3()
 const gear=new Map(),grip=new T.Object3D(),left=new T.Vector3(),right=new T.Vector3()
 const hide=()=>{
  for(const p of posts)p.hand?.hide()
  for(const m of gear.values())m.visible=false
 }
 // The cached crowd pose cannot know which way a particular cannon
 // points. On the live skeleton, close both hands along that very shaft.
 function takeGrip(man){
  const {gun,f,yaw,seat}=this
  const load=f>=.37
  left.set(load?0:.127,.979,-.34-.063*sin(f*36))
  if(load)right.set(0,1,0)
  else{
   grip.position.copy(left).multiply(man.group.scale).applyAxisAngle(up,yaw).add(seat)
   sponge(grip,gun,f)
   right.copy(bore).applyAxisAngle(up,-yaw)
  }
  for(const e of sides){
   palm.copy(left)
   if(load)palm.x=e*.071
   else if(e<0)palm.addScaledVector(right,.185)
   man.hold(e,palm,right)
   man.grasp(e,1)
  }
 }
 function serve(throng,hand,q,yaw,gun){
  const f=q.progress
  if(f<.12||f>=.72)return
  hand.onPose=takeGrip;hand.gun=gun;hand.f=f;hand.yaw=yaw;hand.seat=q
  const name=f<.37?'sponge':'load'
  let m=gear.get(name)
  if(!m){
   const first=tool(name==='sponge'?'shortSponge':name).children[0]
   m=new T.InstancedMesh(first.geometry,first.material,posts.length)
   m.frustumCulled=false;m.count=0;m.held=[]
   // The man nearest the eye may have been promoted to a live rig
   // since the deck moved. Use the wrist that is actually being drawn.
   const local=new T.Matrix4(),wrists=new WeakMap()
   m.onBeforeRender=()=>{
    local.copy(root.matrixWorld).invert()
    for(let i=0;i<m.count;i++){
     const {hand,yaw,gun,f}=m.held[i],actor=throng.actor(hand)
     if(!actor)continue
     const g=actor.group
     let bone=wrists.get(g)
     if(!bone){bone=g.getObjectByName('hand1');wrists.set(g,bone)}
     grip.position.set(0,-.07,0).applyMatrix4(bone.matrixWorld).applyMatrix4(local)
     if(name==='sponge')sponge(grip,gun,f)
     else{grip.scale.z=1;grip.rotation.set(0,yaw,0,'YXZ')}
     grip.updateMatrix()
     m.setMatrixAt(i,grip.matrix)
    }
    m.instanceMatrix.needsUpdate=true
   }
   gear.set(name,m);root.add(m)
  }
  if(!throng.palm(hand,1,left)||!throng.palm(hand,-1,right))return
  grip.position.copy(left)
  if(name==='load')grip.position.lerp(right,.5)
  grip.position.applyAxisAngle(up,yaw)
  grip.position.x+=q.x;grip.position.y+=q.y;grip.position.z+=q.z
  if(name==='sponge')sponge(grip,gun,f)
  else{grip.scale.z=1;grip.rotation.set(0,yaw,0,'YXZ')}
  grip.updateMatrix()
  m.held[m.count]={hand,yaw,gun,f}
  m.setMatrixAt(m.count++,grip.matrix)
 }
 root.release=()=>{for(const p of posts)p.hand?.leave()}
 function enrol(index,post){
  const as=post.role==='officer'?'cutthroat':index%3?'docker':'sailor'
  let n=0
  const look=outfit(as,()=>hash(index*7+(++n),ship.id))
  look.style=as==='docker'?0:1
  look.top=[0xa09579,0x973c2d,0xc3b797,0x324352,0x87634a][index%5]
  look.bottom=index%2?0x433e35:0x243044
  const hat=index%4===0?null:{name:index%3?'tuque':'peaked',tint:index%2?0x733428:0x292e33}
  return {as,look,hat,size:post.row?.82:.92+.12*hash(index,ship.id)}
 }
 return {hide,update(throng,s,t,o,players,guns,far,dt){
  if(!throng||s.hp<=0||!s.crew){hide();return}
  root.updateMatrix()
  for(const m of gear.values())m.count=0
  for(let j=0;j<posts.length;j++){
   const post=posts[j]
   if(post.number>s.crew||post.row&&(!o.fight||far>95)){
    post.hand?.hide()
    continue
   }
   const q=gunDetail(post,t,s,o)
   if(post.role==='gun'&&guns){
    const g=post.gun??=guns.find(a=>a.i===post.i&&a.bank===post.bank)
    const slide=.36*(1-smoothstep(q.progress,.72,.97))
    if(g&&g.runIn!==slide){g.runIn=slide;g.moving=true}
   }
   // Leave the next gun's crew their lane. Step straight inboard or
   // outboard when a boarder comes down this one.
   if(!post.row){
    const e=post.side,reach=post.role==='mate'?1.6:1.1
    for(const p of players)if(abs(p.z-q.z)<.84&&Math.hypot(p.x-q.x,p.z-q.z,p.y-q.y)<.88){
     const out=(p.x-post.x)*e
     q.x=post.x+e*(out<-.9?0:-reach)
    }
    if(post.hand?.shown)q.x=post.lastX+clamp(q.x-post.lastX,-2.8*dt,2.8*dt)
    post.lastX=q.x
   }
   const hand=post.hand??=throng.add(enrol(j,post))
   const talk=hand.talk||={ship:s.id,kind:hand.kind,activity:post.role,seed:j}
   talk.x=q.x;talk.y=q.y;talk.z=q.z
   hand.offset=j*1.93%7
   const a=q.yaw-s.yaw
   v.set(q.x,q.y,q.z).applyMatrix4(root.matrix)
   wearShipKit(hand,s,6+j)
   hand.put(v.x,v.y,v.z,hand.shown?hand.a+wrap(a-hand.a)*(1-Math.exp(-dt*10)):a,q.clip,q.run,q.prop)
   hand.onPose=null
   if(o.fight&&far<60&&post.gun)serve(throng,hand,q,hand.a+s.yaw,post.gun)
  }
  for(const m of gear.values())m.visible=m.count>0
 }}
}

// Save a pose only at a change of occupation. The joints move through
// the shortest arc even when a hand turns round or stands up from a seat.
function takePose(p){
 const b=p.bones
 p.from??=[b.hips,b.chest,b.head,...sides.flatMap(e=>['arm','elbow','hand','curl','tip','thigh','calf','foot'].map(k=>b[k+e]))]
  .filter(Boolean).map(bone=>({bone,rotation:new T.Quaternion()}))
 for(const a of p.from)a.rotation.copy(a.bone.quaternion)
 p.seat??=new T.Vector3()
 p.seat.copy(b.hips.position)
 p.ease=1
}
function blendPose(p,dt){
 p.ease=Math.max(0,p.ease-dt*3)
 const u=smoothstep(p.ease,0,1)
 for(const a of p.from)a.bone.quaternion.slerp(a.rotation,u)
 p.bones.hips.position.lerp(p.seat,u)
}
// Where a friend stands who is not steering: to one side of the wheel, and then the other.
export const berth=(i,half,width)=>[(i%2?-1:1)*min(1.45,width(.72)-.55),.95-(i>>1)*1.1]

const shirts=['gansey workpants boots','stripes trousers boots','shirt workpants boots','shirt workpants','overalls boots','gansey trousers boots','cable trousers boots','shirt workpants boots','smock workpants boots']
const colours=[0x244056,0xd8ceb6,0xb59e80,0x829bac,0x45535d,0x854736,0x5a624d,0xbeac91,0x444449]
const uniforms={frigate:0x1b3550,crown:0x543251,liner:0x264640,schooner:0x28646b,brig:0x233c59,packet:0x3b485e}
function dressForDeck(p,wet,foe,cabin=false){
 const {kind,index:i,look}=p
 p.wet=wet;p.cabin=cabin
 const wear=wet?['shirt','jacket','workpants','boots']:shirts[i].split(' ')
 const hat=wet?'souwester':['peaked','tuque','peaked',null,'felt','peaked','tuque',null,'peaked'][i]
 const l={...look,wear,hair:[0x2b1e13,0x754936,0x312213,0x241811,0x544839,0x3e2818,0xaba392,0x885631,0x645c54][i],top:foe?0x503a34:colours[i],bottom:[0x574732,0x373940,0x645344,0x3d4852][i%4],second:wet?[0xa06f2c,0x916d36,0x4a5350,0xab7736][i%4]:0x343c42}
 if(cabin){
  l.wear=p.hull==='schooner'?['stripes','trousers','boots']:p.hull==='liner'||p.hull==='packet'?['waistcoat','shoes']:['shirt','frock','trousers','shoes']
  l.top=p.hull==='schooner'?0xead6b5:0xf8edd7;l.second=uniforms[p.hull];l.bottom=0x313339
  if(p.hull==='liner'&&i===3)l.second=0x742938
 }
 if(!fits(kind,l))l.hairStyle=kind==='deckhand'?'w08':'m04'
 if(hat&&(!cabin||p.hull==='frigate'||p.hull==='brig'))l.hat={name:hat,tint:wet?l.second:i%2?0x803426:0x323634,lean:(i%3-1)*.05}
 p.cap?.removeFromParent();p.cap?.release()
 p.cap=clothe(p.group,kind,l)
}

export const pipeSmoke=new T.MeshBasicMaterial({name:'Pipe smoke',vertexColors:true,transparent:true,opacity:.24,depthWrite:false})
const tools=new Map(),up=new T.Vector3(0,1,0),end=new T.Vector3()
function tool(name){
 if(!tools.has(name)){
  const b=new Mason()
  if(name==='bite'){
   b.round('plain',0xb76e2f,0,.031,-.011,.088,.065,.068,13)
   b.round('plain',0xf6d496,0,.055,.039,.072,.046,.022,11)
   for(let i=-1;i<=1;i++)b.tube('plain',0xe8ac5f,[[.037*i-.015,.072,-.05],[.037*i,.092,-.018],[.037*i+.013,.079,.018]],.007,5)
  }else if(name==='wound'){
   for(let i=0;i<5;i++)b.tube('plain',i%2?0xcabfa2:0xf5edd3,[[0,-.066+i*.03,0],[0,-.026+i*.03,0]],.087-i*.002,12)
   b.round('plain',0xf1e8c9,.066,-.004,-.049,.031,.028,.028,8)
   b.tube('plain',0xefe3c7,[[.066,-.01,-.049],[.092,-.078,-.041],[.11,-.115,-.025]],.013,6)
  }else if(name==='smother'||name==='reef'){
   // Drooping folds between the two fists. The soaked wool is striped,
   // the reefed canvas much lighter with a bolt rope along the edge.
   const wool=name==='smother'
   const fold=(i,j)=>{
    const x=(i-8)*.043
    return [x*(1+j*.04),1.19*x*x-.14-j*.23+.035*j*cos(i*.91),j*(.043*sin(i*1.7)-.04)]
   }
   for(let i=0;i<16;i++)for(let j=0;j<2;j++){
    const a=fold(i,j),c=fold(i+1,j),d=fold(i+1,j+1),e=fold(i,j+1)
    const colour=wool?i===1||i===14?0xc3ab8c:0x364d59:0xddd3b4
    b.face('plain',colour,a,c,d,e)
    b.face('plain',colour,e,d,c,a)
   }
   if(!wool)b.tube('plain',0x81623f,[[-.36,.013,0],[0,-.107,0],[.36,.013,0]],.023,7)
  }else if(name==='gander'){
   for(const e of sides){
    b.tube('plain',0xe38825,[[e*.056,.012,0],[e*.056,.15,0]],.013,7)
    b.round('plain',0xf0982e,e*.056,.015,-.033,.036,.013,.059,9)
   }
   b.round('plain',0xfffdf2,0,.163,0,.111,.114,.197,18)
   b.tube('plain',0xf3f2e8,[[0,.176,.092],[0,.195,.17],[0,.25,.26]],u=>.075-.063*u,10)
   for(const e of sides){
    b.round('plain',0xdcdedb,e*.083,.188,.023,.045,.08,.158,14)
    for(let j=0;j<4;j++)b.round('plain',j%2?0xecebdf:0xfbf8ed,e*(.108-.005*j),.153+j*.021,.072+.014*j,.016,.023,.10,9)
   }
  }else if(name==='neck'){
   b.tube('plain',0xfffced,[[0,-.033,0],[0,.042,-.025],[0,.11,-.03],[0,.194,-.016],[0,.27,-.034],[0,.308,-.05]],u=>.041+.028*(1-u)**4,14)
   b.round('plain',0xfffdf3,0,.303,-.056,.053,.058,.072,16)
   b.round('plain',0xf89523,0,.294,-.134,.031,.02,.056,11)
   for(const e of sides){
    b.round('plain',0x241a14,e*.049,.317,-.083,.009,.01,.01,9)
    b.round('plain',0xffffff,e*.056,.321,-.086,.003,.003,.003,7)
    b.round('plain',0x6d431a,e*.021,.308,-.139,.004,.003,.008,7)
   }
  }else if(name==='bill'){
   b.round('plain',0xb64a0f,0,-.011,-.045,.029,.011,.051,10)
  }else if(name==='telltale'){
   b.tube('plain',0x8e5728,[[0,-.075,0],[0,.15,0]],.008,6)
   for(const e of sides)b.tube('plain',e>0?0xc13b24:0xe6c381,[[0,.09+e*.043,0],[.081,.08+e*.04,-.02],[.16,.04+e*.036,.023],[.273,.058+e*.034,.05]],.012,5)
  }else if(name==='dividers'){
   b.round('plain',0xc8994a,0,.037,0,.021,.021,.007,9)
   for(const e of sides)b.tube('plain',0xf4c86a,[[0,.038,0],[.066*e,-.066,0],[.083*e,-.112,0]],u=>.011-.009*u,6)
  }else if(name==='pen'){
   b.tube('plain',0x593b21,[[0,-.075,0],[0,.17,0]],.007,7)
   b.tube('plain',0xcf9841,[[0,-.086,0],[0,-.061,0]],.006,7)
   b.tube('plain',0xf2e3c9,[[0,.082,0],[0,.151,0],[.023,.241,0]],u=>.015*sin(pi*u)+.002,6)
  }else if(name==='mail'){
   b.box('plain',0xf3e5bc,0,0,0,.188,.006,.131)
   for(const e of sides)b.tube('plain',0xbfad89,[[e*.091,.005,-.062],[0,.005,.019]],.002,4)
   b.round('plain',0x9d3027,0,.006,.017,.012,.004,.012,8)
  }else if(name==='scarf'){
   const red=0x9a3929
   b.tube('plain',red,Array.from({length:17},(_,i)=>[.093*sin(i*pi/8),.44-.024*cos(i*pi/8),-.109*cos(i*pi/8)]),.019,8)
   b.round('plain',red,0,.388,-.125,.019,.032,.021)
   for(const e of sides)b.tube('plain',red,[[0,.401,-.125],[e*.012,.375,-.144],[e*.017,.33+.011*e,-.149]],v=>.014-.008*v,6)
  }else if(name==='pipe'){
   b.tube('plain',0x553729,[[0,0,0],[-.012,.004,.06],[-.04,.015,.134]],.006,8)
   b.round('plain',0x713719,0,-.014,0,.017,.048,.023,12)
   b.round('plain',0xc6924c,0,.02,0,.022,.004,.023,12)
   b.round('fire',0xff5418,0,.034,0,.015,.002,.015,10)
  }else if(name==='wick'){
   b.box('fire',0xffae57,0,.12,0,.096,.153,.096)
  }else if(name==='smoke'){
   b.tube('mist',0xeee9d8,Array.from({length:21},(_,j)=>[.011*sin(j*.56)+j*j*.00024,j*.016,.009*cos(j*.55)]),v=>.002+.004*sin(v*pi),5)
  }else if(name==='coil'){
   // Loose bights hang from the upper fist. A stowed coil is much too
   // thick for fingers to close around.
   for(let j=0;j<6;j++)b.tube('plain',j%2?0xc19a62:0xd1ac72,Array.from({length:25},(_,i)=>{
    const a=i*pi/12,r=.108+.007*j
    return [r*sin(a)+.008*(j-2.5),(.19+.013*j)*(cos(a)-1),.012*sin(2*a+j)+.012*(j-2.5)]
   }),.009,6)
  }else if(name==='line'){
   b.tube('plain',0xd3ad73,[[0,0,0],[0,1,0]],.01,6)
  }else if(name==='lead'){
   b.round('plain',0x444544,0,-.13,0,.028,.14,.02,8)
   b.round('plain',0x9a7334,0,-.03,0,.025,.01,.025,8)
  }else if(name==='mallet'){
   b.tube('plain',0xc38c56,[[0,0,0],[0,.29,0]],.017,8)
   b.tube('plain',0x855431,[[-.096,.26,0],[.096,.26,0]],.053,10)
   for(const e of sides)b.tube('plain',0x4d4842,[[e*.064,.26,0],[e*.08,.26,0]],.055,10)
  }else if(name==='iron'){
   b.tube('plain',0x635953,[[0,0,0],[0,.21,0]],.014,7)
   b.box('plain',0x827973,0,.21,0,.06,.032,.012)
  }else if(name==='rod'){
   const points=Array.from({length:9},(_,j)=>[0,j*.36,-.007*j*j])
   b.tube('plain',0xad8556,points,v=>.017-.014*v,7)
   b.tube('plain',0x4d382a,[[0,0,0],[0,.34,0]],.019,7)
  }else if(name==='cards'||name==='table'||name==='card'){
   for(let j=0;j<(name==='card'?1:4);j++){
    const red=j%2?0x962621:0x352924
    const a=name==='card'?b:name==='table'?b.at(.12*sin(1.6*j),.87,.12*cos(1.6*j),1.6*j+.17):b.at((j-1.5)*.036,.002*j,0,(j-1.5)*.26)
    a.box('plain',0xf2e0b7,0,0,0,.067,.002,.102)
    for(const e of sides)a.box('plain',red,e*.021,.003,e*.034,.009,.001,.012)
    a.box('plain',red,0,.003,0,.012,.001,.016)
   }
  }else if(name==='stone'){
   b.box('plain',0xb5a680,0,0,0,.24,.091,.13)
   b.tube('plain',0x956336,[[0,.06,0],[0,1.41,0]],.017,7)
  }else if(name==='stoke'){
   for(const e of sides)b.tube('plain',e===1?0x6b4531:0x956239,[[e*.043,0,.14],[e*.043,0,-.33]],.056,7)
  }else if(name==='wash'){
   b.tube('plain',0xc3a274,[[-.84,1.83,-.46],[.84,1.83,-.46]],.007,6)
   for(const e of sides){
    b.tube('plain',0x977451,[[e*.84,0,-.46],[e*.84,1.89,-.46]],.016,6)
    const a=b.at(e*.35,1.82,-.46,e*.04)
    a.box('plain',e>0?0xddceb1:0x798692,0,-.54,0,.48,.54,.016)
    for(const j of sides)a.box('plain',0x885834,j*.16,-.044,0,.026,.06,.04)
   }
  }else if(name==='paint'){
   b.tube('plain',0xb68c57,[[0,0,.07],[0,0,-.16]],.015,7)
   b.box('plain',0xa2a398,0,-.018,-.14,.088,.036,.066)
   b.box('plain',0x8e3826,0,-.013,-.21,.084,.026,.08)
  }else if(name==='canvas'){
   for(let j=0;j<8;j++)b.box('plain',j%2?0xcab486:0xe2d1a6,(j-3.5)*.066,-.45,-.012*cos(j*2),.069,.46,.027)
   for(let j=0;j<10;j++)b.box('plain',0x725639,j*.046-.21,-.019,.025,.021,.008,.006)
  }else if(name==='splice'){
   for(let j=-1;j<=1;j++){
    const strand=Array.from({length:18},(_,i)=>[.014*sin(i+j*2)+.012*j,0,.01*cos(i+j*2)-i*.031])
    b.tube('plain',j?0xc59e61:0x9f7944,strand,.01,6)
   }
  }else if(name==='meal'){
   b.box('plain',0x885831,0,0,0,.51,.022,.34)
   for(const e of sides){
    b.round('plain',0xb9a781,e*.124,.02,0,.052,.075,.11)
    b.round('plain',0xa95623,e*.124,.095,0,.094,.002)
   }
  }else if(name==='sponge'||name==='shortSponge'){
   b.tube('plain',0xb28655,[[0,0,name==='shortSponge'?.114:.34],[0,0,-.93]],.021,8)
   for(let i=0;i<7;i++)b.tube('plain',i%2?0x616050:0xa6997e,[[0,0,-.78-i*.027],[0,0,-.81-i*.027]],.068,9)
  }else if(name==='load'){
   b.round('plain',0x353331,0,-.073,0,.026,.033,.062)
   b.round('plain',0x353331,0,-.04,0,.062,.08,.07)
   b.round('plain',0x353331,0,.04,0,.07,.033,.026)
  }else if(name==='mop'){
   b.tube('plain',0xbc8548,[[0,0,0],[0,1.56,0]],.019,8)
   b.round('plain',0x72563b,0,.085,0,.056,.085,.056,10)
   for(let j=0;j<20;j++){
    const a=j*pi*.1,x=sin(a),z=cos(a),r=.12+.09*hash(j)
    b.tube('plain',j%2?0xe9d9ae:0xb4ad96,[[.04*x,.1,.04*z],[.065*x,.03,.065*z],[r*x,.01,r*z]],.02,5)
   }
  }
  const model=b.finish({...pigments().palette,mist:pipeSmoke})
  for(const m of model.children){m.geometry.userData.shared=true;m.castShadow=false}
  tools.set(name,model)
 }
 return tools.get(name).clone()
}
// The hands are in the same frame as the town's working poses.
// Mount light props at the grip, so the arm carries the tool through the stroke.
function carry(b,name,joint,x,y,z,tilt=0,turn=0,roll=0,size=1){
 const m=['mallet','iron','rod'].includes(name)?tool(name):single(name)
 const grip=new T.Group()
 grip.rotation.set(tilt,turn,roll);grip.position.y=joint==='chest'?0:-.085
 m.position.set(x,y,z);grip.add(m);grip.scale.setScalar(size);b[joint].add(grip)
 return grip
}
const carried={
 fish:['rod','hand1',0,-.22,0,-2.1],eat:['spoon','hand1',0,0,-.1,pi,0,pi/2]
}
const sharedTool={tune:'lute',cook:'pan',read:'books',hammer:'hammer'}
const actions={duck:'crouch',rescue:'shout',fish:'angle',wait:'watch'}
const handTools=new Set(['paint','stone','wash','splice','canvas','stoke','meal','sponge','load','cards','deal'])
function crouch(b,drop){
 const k=Math.acos(1-drop/.86)
 b.hips.position.y-=drop
 for(const e of sides){
  b['thigh'+e].rotation.x+=k;b['calf'+e].rotation.x-=2*k;b['foot'+e].rotation.x+=k
 }
}
// At the end of the reach the wrist may stop short of the target.
// Keep the tool against the closed fingers even then.
function fist(b,e){
 palm.set(0,-.07,0)
 for(let n=b['hand'+e];n?.isBone;n=n.parent)palm.applyQuaternion(n.quaternion).add(n.position)
 return palm
}
const noShadow=m=>{if(m.isMesh)m.userData.casts=m.castShadow=false}
function work(p,q,t,far){
 const {bones:b,group:g}=p,job=q.job,near=far<40
 const show=near?job:''
 if(p.show!==show){
  p.show=show
  p.gear?.removeFromParent();p.other?.removeFromParent()
  p.gear=p.other=null
  if(show==='wound'){
   b.elbow1.add(p.gear=tool('wound'));p.gear.position.y=-.145
  }else if(show==='bite'||show==='smother'||show==='reef')g.add(p.gear=tool(show))
  else if(show==='wind')g.add(p.gear=tool('telltale'))
  else if(show==='apple')g.add(p.gear=tool('pen'),p.other=single('apple'))
  else if(show==='letters'||show==='petition')g.add(p.gear=tool('mail'))
  else if(show==='reckon')g.add(p.gear=tool('dividers'))
  else if(['log','prize','chart','course'].includes(show))g.add(p.gear=tool('pen'))
  else if(show==='flowers'||show==='feed'||show==='study')g.add(p.gear=single(show==='feed'?'loaf':show==='study'?'ledger':'flowers'))
  else if(show==='swab'){
   g.add(p.gear=tool('mop'),p.other=single('bucket'))
   p.other.scale.setScalar(.74);p.other.position.set(.38,0,-.06)
  }else if(show==='cask'){
   g.add(p.gear=single('barrel'));p.gear.scale.setScalar(.56)
  }else if(show==='coil'){
   g.add(p.gear=tool('coil'),p.other=tool('line'))
  }else if(show==='pipe'){
   g.add(p.gear=tool('pipe'),p.other=tool('smoke'))
  }else if(['haul','sound','weigh','moor','lash'].includes(show)){
   g.add(p.gear=tool('line'),p.other=tool(show==='sound'?'lead':'line'))
  }else if(show==='patience'){
   g.add(p.gear=tool('cards'),p.other=tool('card'))
  }else if(handTools.has(show)){
   g.add(p.gear=tool(show==='deal'?'cards':show))
   if(show==='cards'){
    g.add(p.other=single('barrel'));p.other.position.z=-q.cask/g.scale.x
    p.other.add(tool('table'))
   }else if(show==='paint'){
    g.add(p.other=single('bucket'));p.other.scale.setScalar(.63);p.other.position.set(-.36,0,-.2)
   }
  }else if(show==='nap'&&!q.below&&!q.cabin){
   g.add(p.gear=single('coil'));p.gear.position.z=.62
  }else if(show==='eat'){
   p.gear=carry(b,...carried.eat)
   g.add(p.other=single('bowl'));p.other.position.set(-.062,.73,-.39)
  }else if(sharedTool[show]){
   const name=sharedTool[show]
   p.gear=single(name==='books'?'ledger':name)
   p.gear.matrixAutoUpdate=false;p.gear.matrix.copy(grasped(name))
   const joint=show==='tune'?b.chest:b.hand1
   joint.add(p.gear)
   if(show==='cook')p.other=carry(b,'spoon','hand-1',0,0,-.12,pi,0,pi/2)
  }else if(show==='powder'||show==='pump'||show==='relay'||show==='douse'||show==='lamp'){
   g.add(p.gear=single(show==='powder'?'keg':show==='lamp'?'shiplamp':'bucket'))
   p.gear.scale.setScalar(show==='powder'?.4:.88)
   if(show==='lamp')p.gear.add(tool('wick'))
  }else if(show==='caulk'){
   p.gear=carry(b,'mallet','hand-1',0,-.08,0,-1.2);p.other=carry(b,'iron','hand1',0,-.1,0,-pi/2)
  }else if(carried[show])p.gear=carry(b,...carried[show])
  if(show!=='cards'&&show!=='cask'){
   p.gear?.traverse(noShadow);p.other?.traverse(noShadow)
  }
 }
 const grip=(s,x,y,z,dx,dy,dz)=>{
  p.hold(s,palm.set(x,y,z),along.set(dx,dy,dz));p.grasp(s,1)
 }
 if(!near){if(!q.walk)p.act.do('watch',1,t);return}
 if(q.cabin&&job!=='nap'){cabinPose(p,q,t,grip);return}
 if(q.progress!=null){
  // Stay below the breech as she comes in. Sponge, pass the round
  // forward, then both shoulders go into running out the carriage.
  const f=q.progress,push=job==='run'?smoothstep(f,.74,.97):0
  const reach=job==='sponge'?.18*sin(f*36):job==='load'?.26*smoothstep(f,.4,.69):.18*push
  const y=job==='aim'?.85:.71,z=-.38-reach
  crouch(b,.31+.07*push);b.chest.rotation.x-=.38+reach;b.head.rotation.x=-.26
  if(job==='sponge'){
   p.gear.position.set(0,y,z)
   if(p.gun)sponge(p.gear,p.gun,f,g)
   end.copy(forward).applyQuaternion(p.gear.quaternion)
   for(const e of sides)grip(e,-.14*e*end.x,y-.14*e*end.y,z-.14*e*end.z,end.x,end.y,end.z)
  }else if(job==='load'){
   p.gear.position.set(0,y,z)
   for(const e of sides)grip(e,.069*e,y,z,0,1,0)
  }else for(const e of sides)grip(e,.175*e,y,z,0,1,0)
 }else if(job==='bite'){
  const bite=smoothstep(sin(t*1.58),.03,.91)
  b.head.rotation.x=-.24+.13*bite
  b.chest.rotation.z=.045*cos(t*1.58)
  grip(1,.16-.117*bite,1.12+.398*bite,-.37+.16*bite,1,0,0)
  p.gear.position.copy(fist(b,1))
  grip(-1,-.14,1.03,-.26,1,0,0)
 }else if(job==='wound'){
  const wince=smoothstep(sin(t*1.76),.5,1)
  b.chest.rotation.x-=.15+.2*wince;b.head.rotation.x=-.42+.08*sin(t*2)
  b.head.rotation.z=.14*wince
  grip(1,-.055,1.16,-.27,0,1,0)
  grip(-1,.097,1.09,-.295,1,0,0)
 }else if(job==='grumble'){
  const shrug=.5+.5*sin(t*2.29)
  b.head.rotation.y+=.5*sin(t*5.2);b.head.rotation.z=-.21
  b.chest.rotation.x+=.089*shrug
  for(const e of sides)p.hold(e,palm.set(.416*e,.98+shrug*.23,-.32),along.set(0,1,0))
 }else if(job==='cheer'){
  const lift=.5+.5*sin(t*6.16)
  b.chest.rotation.x=.082;b.head.rotation.x=.2;b.hips.position.y+=.04*lift
  for(const e of sides)grip(e,e*.4,1.82+.21*lift,-.19,1,0,0)
 }else if(job==='reel'){
  const kick=q.shock
  crouch(b,.39*kick);b.chest.rotation.z=.35*kick;b.head.rotation.x=-.52
  grip(-1,-.18,1.74-.39*kick,-.178,1,0,0)
  grip(1,.62,1.13-.42*kick,-.315,0,1,0)
 }else if(job==='alarm'){
  p.act.do('shout',1,t)
  grip(1,.129,1.53,-.194,0,1,0)
 }else if(job==='smother'||job==='reef'){
  const throwDown=job==='smother',push=smoothstep(sin(t*2.7),-.86,.94)
  const y=throwDown?1.29-.63*push:1.08+.49*push,z=-.36-.16*push
  crouch(b,throwDown?.28*push:.12*(1-push))
  b.chest.rotation.x-=.28*push;b.head.rotation.x=throwDown?-.4:.15
  p.gear.position.set(0,y,z);p.gear.rotation.x=throwDown?1.25*push:0
  for(const e of sides)grip(e,.34*e,y,z,1,0,0)
 }else if(job==='relay'){
  const pass=sin(t*2.7),x=.31*pass,y=.54+.086*cos(t*2.7)
  b.chest.rotation.y=-pass*.52;b.head.rotation.y=-pass*.66
  p.gear.position.set(x,y,-.39)
  for(const e of sides)grip(e,x+.074*e,y+.425,-.39,1,0,0)
 }else if(job==='climb'){
  const step=q.height*pi/.38
  b.chest.rotation.x=-.15;b.head.rotation.x=.34
  for(const e of sides){
   const bend=.5+.5*e*sin(step)
   b['thigh'+e].rotation.x=.21+.75*bend
   b['calf'+e].rotation.x=-.33-1.3*bend
   grip(e,.17*e,1.26+.61*(1-bend),-.34,1,0,0)
  }
 }else if(job==='nap'){
  // On the back, hips in the dip, shoulders and feet up the two slopes.
  b.hips.rotation.set(pi/2,0,.015);b.hips.position.set(0,q.hammock?.16:.145,.045)
  b.chest.rotation.x=(q.hammock?-.45:q.below?-.06:-.17)+.017*sin(t*1.4);b.head.rotation.x=-.16
  for(const e of sides){
   b['arm'+e].rotation.set(.23,.42*e,-e*.09)
   b['elbow'+e].rotation.x=q.cabin?.53:.89
   if(q.cabin)p.grasp(e,.56)
   b['thigh'+e].rotation.x=q.hammock?.69:.19;b['calf'+e].rotation.x=q.hammock?-.48:-.32
  }
 }else if(job==='patience'){
  // Draw from the fan, try the next pile, then think better of it.
  const play=smoothstep(sin(1.56*t),-.71,.77),x=-.063+.114*cos(t*.78),scale=g.scale.x
  p.act.do('sit',1,t)
  b.chest.rotation.x=-.12-.16*play;b.head.rotation.x=-.35+.12*play;b.head.rotation.y=-.18+.23*play
  grip(1,.16,.99,-.32,1,.1,0)
  p.gear.position.copy(fist(b,1)).add(end.set(-.01,.047,-.029));p.gear.rotation.x=-1.17
  grip(-1,lerp(.042,x,play),lerp(1.02,.861/scale,play),lerp(-.32,-.48,play),-1,0,0)
  p.other.position.copy(fist(b,-1)).add(end.set(0,-.021,-.052))
  p.other.rotation.set(-1.07*(1-play),x*1.45,0)
 }else if(job==='cards'||job==='deal'){
  const play=smoothstep(sin(q.time*1.34+(job==='deal'?pi:0)),.12,.92)
  b.head.rotation.x=-.4;b.chest.rotation.x-=.21+.12*play
  p.gear.position.set(.14-.1*play,1.2-.31*play,-.36-.29*play)
  p.gear.rotation.x=-1.12*(1-play)
  grip(1,p.gear.position.x+.016,p.gear.position.y-.026*(1-play),p.gear.position.z+.035,1,0,0)
  p.gear.position.copy(fist(b,1)).add(end.set(-.016,.026*(1-play),-.035))
  grip(-1,-.16,1.08,-.32,-1,.4,0)
 }else if(job==='paint'){
  const f=sin(3.48*t)
  b.chest.rotation.x=-.33;b.head.rotation.x=-.3
  p.gear.position.set(.12+.24*f,.93+.08*cos(t*3.48),-.56)
  p.gear.rotation.x=-.34
  grip(1,p.gear.position.x,p.gear.position.y,-.56,0,0,-1)
  p.gear.position.copy(fist(b,1))
 }else if(job==='wash'){
  p.act.do('peg',1,t);p.grasp(1,.72);p.grasp(-1,.72)
 }else if(job==='stone'){
  const push=.5+.5*sin(t*3.25)
  b.head.rotation.x=-.35;b.chest.rotation.x=-.25-.21*push
  const m=p.gear
  m.position.set(.08,.005,-.45-.49*push)
  end.set(-.08,1.24,-.32-m.position.z).normalize()
  m.quaternion.setFromUnitVectors(up,end)
  for(const e of sides){
   palm.copy(m.position).addScaledVector(end,e>0?1.29:.98)
   grip(e,palm.x,palm.y,palm.z,end.x,end.y,end.z)
  }
 }else if(job==='splice'||job==='canvas'){
  const tuck=sin(t*3.38),x=-.11+.085*tuck
  b.chest.rotation.x=-.16;b.head.rotation.x=-.36
  p.gear.position.set(job==='splice'?-.26:0,1.16,-.38)
  if(job==='splice')p.gear.rotation.y=-pi/2
  grip(1,.18,1.17,-.38,1,0,0)
  grip(-1,x,1.17+.053*cos(t*3.38),-.36+.076*tuck,.3,0,-1)
 }else if(job==='stoke'||job==='meal'){
  const toss=job==='stoke'&&q.down==null?smoothstep(sin(t*1.6),.16,.89):0
  b.chest.rotation.x=-.12-.3*toss;b.head.rotation.x=-.26
  const y=1.05-.21*toss,z=-.38-.19*toss
  if(q.below&&job==='stoke')crouch(b,.38*toss)
  p.gear.position.set(0,y-(q.below?.38:0)*toss,z)
  for(const e of sides)grip(e,e*(job==='meal'?.245:.094),p.gear.position.y,z,0,1,0)
 }else if(job==='eat'){
  p.act.do('dine',1,t);p.grasp(1,.85)
 }else if(job==='cook'){
  p.act.do('stir',1,t);p.grasp(1,.85);p.grasp(-1,.95)
 }else if(job==='powder'){
  p.gear.position.set(0,.915,-.335)
  for(const e of sides)grip(e,.147*e,1.06,-.36,0,1,0)
 }else if(job==='pump'||job==='douse'){
  const tip=.5+.5*sin(t*(job==='pump'?2.41:3.12)),y=.16+.65*tip
  crouch(b,.31*(1-tip));b.chest.rotation.x-=.6-.53*tip;b.head.rotation.x=-.3
  // Tip the pail about the two hands on the rim. At full reach the
  // shoulders decide how far over the side the crew can throw the water.
  const a=1.4*tip
  for(const e of sides)grip(e,.064+.146*e,y+.24+.062*tip,-.485-.084*tip,0,0,1)
  const m=p.gear
  m.rotation.x=-a
  m.position.copy(fist(b,1)).add(fist(b,-1)).multiplyScalar(.5)
  m.position.y-=.24*cos(a);m.position.z+=.24*sin(a)
 }else if(job==='lamp'){
  const search=smoothstep(sin(t*.83),.26,.93),y=.72+.52*search,z=-.24-.23*search
  b.head.rotation.y=.61*sin(t*.55);b.chest.rotation.y=.24*sin(t*.55)
  grip(1,.27,y+.43,z,1,0,0)
  p.gear.position.copy(fist(b,1));p.gear.position.y-=.43
  if(search)grip(-1,-.16,1.09+.63*search,-.26,1,0,0)
 }else if(job==='haul'||job==='weigh'||job==='moor'||job==='lash'){
  const u=.5+.5*sin(q.pull??q.time*3.4),y=.9+.32*u,z=-.33-.12*u
  b.chest.rotation.x+=.12-.29*u;b.hips.position.z+=.08*(1-u);b.head.rotation.x=.12+.21*u
  const m=p.gear
  m.position.set(0,y,z)
  end.set(q.aft??.1,(q.high??.78)-y,(q.beam??-1.4)-z)
  m.scale.set(1.6,end.length(),1.6);m.quaternion.setFromUnitVectors(up,end.normalize())
  for(const e of sides){
   const dy=e>0?.13:.4
   grip(e,end.x*dy,y+end.y*dy,z+end.z*dy,end.x,end.y,end.z)
  }
  p.other.position.copy(m.position);p.other.position.y=.05
  p.other.scale.set(1.6,y-.05,1.6)
 }else if(job==='sound'){
  const rise=.5+.5*sin(t*2.1),m=p.gear
  b.chest.rotation.x-=.32;b.head.rotation.x=-.33
  const y=1.14+.32*rise,z=-.66
  m.position.set(0,y,z)
  end.set(.03,-q.y-y-.34,-.85)
  m.scale.y=end.length();m.quaternion.setFromUnitVectors(up,end.normalize())
  p.other.position.copy(m.position).addScaledVector(end,m.scale.y)
  for(const e of sides)grip(e,0,y-(e>0?0:.2),z-(e>0?0:.045),0,1,0)
 }else if(job==='brace'){
  b.chest.rotation.x-=.19;b.head.rotation.x=-.24
  grip(1,.115,1.7,-.18,-1,.2,0)
 }else if(job==='swab'){
  const u=sin(t*2.65),v=cos(t*2.65),x=.36*u,z=-.72-.19*v
  b.chest.rotation.x-=.21-.09*v;b.chest.rotation.y+=.24*u;b.head.rotation.x-=.24
  const m=p.gear
  m.position.set(x,.005,z)
  end.set(.08-x,1.31,-.24-z).normalize()
  m.quaternion.setFromUnitVectors(up,end)
  for(const e of sides){
   palm.copy(m.position).addScaledVector(end,e===1?1.39:1.04)
   grip(e,palm.x,palm.y,palm.z,end.x,end.y,end.z)
  }
 }else if(job==='cask'){
  const y=b.hips.position.y+.09
  b.chest.rotation.x+=.09
  p.gear.position.set(0,y-.24,-.366)
  for(const e of sides)grip(e,e*.19,y-.04,-.4,-e,.36,0)
 }else if(job==='coil'){
  const a=t*2.4,u=sin(a),v=cos(a),x=.12+.05*u,y=1.23+.055*v,z=-.38
  b.head.rotation.x=-.39;b.chest.rotation.x-=.12;b.chest.rotation.y+=.11*u
  p.gear.position.set(x,y,z)
  grip(1,x,y,z,1,0,0)
  p.gear.position.copy(fist(b,1))
  const m=p.other
  m.position.set(-.15+.114*u,1.12+.176*v,-.408-.055*u)
  end.subVectors(p.gear.position,m.position)
  m.scale.y=end.length();m.quaternion.setFromUnitVectors(up,end.normalize())
  grip(-1,m.position.x,m.position.y,m.position.z,end.x,end.y,end.z)
 }else if(job==='pipe'){
  const puff=smoothstep(sin(t*.78),.28,.84)
  b.head.rotation.y=-.09;b.head.rotation.x=-.12+.06*puff
  const m=p.gear
  m.position.set(.225-.17*puff,1.19+.39*puff,-.335+.08*puff)
  grip(1,m.position.x+.008,m.position.y,m.position.z+.03,0,1,0)
  m.position.copy(fist(b,1)).add(end.set(-.008,0,-.03))
  p.other.position.copy(m.position);p.other.position.y+=.034;p.other.rotation.y=.65*sin(t*1.7)
 }else if(job==='tune'){
  p.act.do('lute',1,t);p.grasp(-1,.8);p.grasp(1,.42)
 }else if(job!=='walk'){
  p.act.do(actions[job]||job,1,t,q)
  if(job==='caulk'){
   crouch(b,.55);b.chest.rotation.x-=.41;b.head.rotation.x=-.33
  }
  if(job==='duck'){
   b.chest.rotation.z+=(p.index%2?1:-1)*.24*q.shock
   b.hips.position.y+=.16*(1-q.shock)
  }else if(job==='chat'){
   const laugh=smoothstep(q.since,4,5)*(1-smoothstep(q.since,5,6))
   b.chest.rotation.x+=.13*laugh*sin(t*13);b.head.rotation.x+=.26*laugh
   if(b.jaw)b.jaw.rotation.x-=.16*laugh
  }else if(job==='caulk'||carried[job]||sharedTool[job]){
   p.grasp(1,.95);p.grasp(-1,.85)
  }
 }
}

function honk(sound,far){
 if(!sound?.fx||sound.options.mute||sound.ctx.state!=='running')return
 const c=sound.ctx,t=c.currentTime,reed=c.createOscillator(),beak=c.createBiquadFilter(),level=c.createGain()
 reed.type='sawtooth';reed.frequency.setValueAtTime(314,t)
 reed.frequency.linearRampToValueAtTime(414,t+.063)
 reed.frequency.exponentialRampToValueAtTime(261,t+.31)
 beak.type='bandpass';beak.frequency.value=1190;beak.Q.value=3
 level.gain.setValueAtTime(0,t)
 level.gain.linearRampToValueAtTime(.088*(1-far/15),t+.04)
 level.gain.exponentialRampToValueAtTime(.00001,t+.315)
 reed.connect(beak).connect(level).connect(sound.fx)
 reed.start(t);reed.stop(t+.32)
}

// The steward knows one little dance. The two hands and the hammers
// follow the lake clock, even if two listeners arrive on different bars.
const tune=[67,71,74,76,74,71,69,72,76,79,78,74,71,67,69,74,72,69,66,69,74,71,69,67]
const bass=[43,48,47,38]
function playPiano(sound,t,far,last){
 const beat=floor(t*3.6)
 if(last===beat||!sound?.music||sound.ctx.state!=='running'||!sound.options.music||sound.options.mute)return beat
 const ctx=sound.ctx,now=ctx.currentTime
 // The high partials die out first, leaving the string to ring.
 const strike=(key,gain)=>{
  const v=gain*(1-smoothstep(far,4,32))*sound.options.music/100
  for(const [ratio,weight,ring] of [[1,1,1.39],[2.002,.51,.83],[3.007,.24,.52],[5.02,.16,.22]]){
   const note=ctx.createOscillator(),level=ctx.createGain()
   note.frequency.value=440*2**((key-69)/12)*ratio
   level.gain.setValueAtTime(0,now)
   level.gain.linearRampToValueAtTime(v*weight,now+.006)
   level.gain.exponentialRampToValueAtTime(.000001,now+ring)
   note.connect(level).connect(sound.music)
   note.start(now);note.stop(now+ring)
  }
 }
 strike(tune[beat%24],beat%3?.016:.024)
 if(beat%3===0)strike(bass[floor(beat/6)%4]+(beat%6?12:0),.017)
 return beat
}
function cabinPose(p,q,t,grip){
 const {bones:b,gear:m}=p,{job}=q
 const habit=smoothstep(sin(q.time*.42),.72,.96)
 const sit=['apple','chart','log','reckon','prize','muster','study','piano'].includes(job)
 if(sit)p.act.do('sit',1,t)
 const point=(e,x,y,z)=>grip(e,x,y,z,0,0,-1)
 const rest=(e,x,y,z)=>p.hold(e,palm.set(x,y,z),along.set(0,0,-1))
 if(job==='piano'){
  const beat=q.time*3.6,k=floor(beat),lift=sin(pi*(beat-k))
  b.chest.rotation.x=-.26+.044*sin(beat);b.head.rotation.x=-.28;b.head.rotation.y=.15*sin(beat*.31)
  const key=i=>tune[i%24]
  const x=.13+(lerp(key(k),key(k+1),smoothstep(beat-k,.43,.96))-71)*.019
  rest(1,x,.797+.049*lift,-.51)
  // Even the little flourish gets an extravagant finish.
  rest(-1,-.22+.043*cos(beat),.791+.029*lift+(k%24===23?.23*lift:0),-.492)
  p.grasp(1,.28);p.grasp(-1,.26)
 }else if(job==='flowers'||job==='feed'){
  const smell=job==='flowers'?habit:0,flinch=job==='feed'?q.peck:0
  b.chest.rotation.x=-.16+.27*flinch-.14*smell;b.head.rotation.x=-.25+.26*flinch-.21*smell
  const y=1.01+.21*smell+.17*flinch,z=job==='feed'?-.59+.2*flinch:-.37+.15*smell
  for(const e of sides)grip(e,e*.079,y,z,0,1,0)
  m.scale.setScalar(job==='feed'?.82:1)
  m.position.set(0,y-.066,z)
 }else if(job==='petition'||job==='letters'){
  const offer=.5+.5*sin(t*1.56)
  b.chest.rotation.x=-.24-.17*offer;b.head.rotation.x=-.37
  const pull=job==='petition'?q.peck:0
  point(1,.1,1.11-.074*offer+.31*pull,-.36-.17*offer)
  m.position.copy(fist(b,1)).add(end.set(-.074,0,-.021));m.rotation.x=.86-.71*offer
  // The postmaster tries each seal twice.
  point(-1,-.076,1.11-.074*offer+.31*pull+.064*abs(sin(5*t)),-.36-.17*offer)
  b.head.rotation.y+=.45*pull
 }else if(job==='doze'){
  const startle=smoothstep(sin(t*.65),.87,.98)
  crouch(b,.14*(1-startle))
  b.chest.rotation.x=-.85+.74*startle;b.head.rotation.x=-.42+.72*startle
  for(const e of sides)rest(e,.14*e,1-.05*startle,-.57)
 }else if(job==='study'){
  b.head.rotation.x=-.31;b.chest.rotation.x=-.18
  for(const e of sides)point(e,.118*e,.91,-.33)
  m.rotation.set(-.71,pi/2,0);m.position.set(0,.824,-.267);m.scale.setScalar(.78)
 }else if(job==='apple'||job==='log'||job==='chart'||job==='prize'||job==='course'||job==='reckon'){
  const check=habit*(job==='prize'||job==='apple'?1:0),z=job==='course'?-.52:-.441
  b.chest.rotation.x=(sit?-.32:-.77)+.17*check
  b.head.rotation.x=-.31+.22*check;b.head.rotation.y=.11*sin(t*1.9)
  const u=.082*sin(t*2.35)+.018*sin(t*16)
  grip(1,.1+u,.927+.012*sin(t*17)+check*.27,z+.14*check,0,1,0)
  m.position.copy(fist(b,1));m.rotation.z=.24+.17*sin(t*8)+.52*check
  m.rotation.x=.18*cos(t*7)
  if(job==='reckon')m.rotation.set(0,.55*sin(t*2.35),.06)
  // The officer measures his moustache with the quill.
  if(job==='prize'&&check)b.head.rotation.z=-.17*check
  if(job==='apple'){
   rest(-1,-.18,.868+check*.37,z+.06+check*.21)
   p.grasp(-1,.72)
   p.other.position.copy(fist(b,-1)).add(end.set(.025,-.014,-.021))
  }else rest(-1,-.18,.86,z+.06)
 }else if(job==='muster'){
  b.chest.rotation.y=.2;b.head.rotation.y=.16
  rest(-1,-.19,1.04+.08*sin(t*2),-.64);p.grasp(-1,.59)
  rest(1,.16,.69,-.23)
 }else if(job==='wind'){
  b.head.rotation.x=.09
  grip(1,.06,1.68-.25*habit,-.32,0,1,0)
  m.position.copy(fist(b,1));m.rotation.set(.06,.43*sin(t*8),.077*cos(t*12))
 }else if(job==='pennants'){
  // Five pennants. Count to six, then start all over again.
  const a=(floor(t*1.2)%6-2.5)*.117
  b.head.rotation.set(.41,-a,0)
  rest(1,a,1.79,-.42)
 }else if(job==='greet'){
  p.act.do('wave',1,t)
  b.chest.rotation.x-=habit*.56
 }else p.act.do(job,1,t,q)
}
