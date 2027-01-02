import * as T from 'three/webgpu'
import {pi,clamp,damp,wrap} from '../shared/navy.js'
import {shipLife,orders,makeRoom,companyLife,cabinWatch,changeWatch,gunDivisions,gunDetail,onDuty,crewKey,watchSize} from '../shared/shipLife.js'
import {cabinOf,inCabin,shipLocal} from '../shared/cabins.js'
import {Mason,pigments,sides} from './portsMason.js'
import {angleRod} from './rodGrip.js'
import {poses} from './folk.js'
import {handles,airborne,overRail,approachFriend} from './peerPose.js'
import {dressed,same,eldest} from './dress.js'

const {sin,cos,abs,min,floor}=Math
const {smoothstep,lerp}=T.MathUtils
const palm=new T.Vector3(),along=new T.Vector3()
const emptyFolk=[]
export const staffAngle=rudder=>-.205*rudder
export const staffGrip=(a,e)=>[.184*e*cos(a)-1.12*sin(a),1.12*cos(a)+.184*e*sin(a)]

// Real players aboard (helmsman and friends), gun carriage recoil, dreadnought
// sponge/rammer props, and cabin ambience. All NPC sailors come from the one population.
export function company(root,s,k,deck,detail,wheel){
 const {B,half,width,floorY}=k,foe=s.id<0
 const division=s.hull==='dreadnought'?batteries(root,s):null
 const count=min(detail?9:foe?6:5,watchSize(s))
 const lastWatch=Array(count).fill(null)
 let helmsman,goose,lastNote=-1,visiting=false,victories=s.victories,victory
 let remark,grumbled=false
 let crewCast=true
 const setCast=(g,v)=>g.traverse(o=>{if(o.isMesh){if(o.userData.casts===undefined)o.userData.casts=o.castShadow;if(o.userData.casts)o.castShadow=v}})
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
    if(q.seated){
     const seat=q.seated
     v.set(seat.x,q.y,seat.z);g.rotation.set(0,-seat.yaw,0)
     poses.sit(handles(o),t,null,{sits:seat.top})
    }else if(o.climb)overRail(o,v.y,1-smoothstep(age,.92,1.35))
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
  const hide=far>(s.pale?43:170),partyHide=far>240
  const wantCast=shipCast&&far<65
  if(wantCast!==crewCast){crewCast=wantCast;if(helmsman)setCast(helmsman.group,crewCast)}
  const who=list?.steer||list?.angler
  party(s,list,t,roll,first,partyHide,dt)
  if(who&&!partyHide){
   if(!helmsman||!same(helmsman,who,eldest(list.all,who))){
    helmsman=person(who,list.all,helmsman)
    helmsman.group.position.set(wheel[0],floorY+.02,wheel[2]+.49)
    if(!crewCast)setCast(helmsman.group,false)
   }
   helmsman.who=who.id
   const hHide=list?.away||partyHide
   helmsman.group.visible=helmsman.group.matrixWorldAutoUpdate=s.wheel!==-1&&!hHide&&!s.steady&&!(first&&who.id===list.me)
   if(helmsman.group.visible){
    const rail=list?.angler?.fishing.rail,g=helmsman.group
    let walking=false
    if(rail||helmsman.atRail){
     const to=rail||palm.set(wheel[0],floorY+.02,wheel[2]+.49)
     walking=approachFriend(g.position,to,0,min(.28,dt*4.8))
     helmsman.atRail=!!rail||walking
     g.rotation.y=walking?Math.atan2(g.position.x-to.x,g.position.z-to.z):-(rail?.yaw||0)
    }
    g.rotation.z=0
    helmsman.update(t,walking?1:0,0,false,{tool:'hands'},t)
    if(rail)angleRod(helmsman,who.fishing,t,list.lake?.time)
    else if(!walking)for(const e of sides){
     const a=wheel[3]?staffAngle(s.rudder):clamp(-s.rudder*1.07,-.72,.72)+(e>0?.58:pi-.58),size=helmsman.size||1
     const [x,v]=wheel[3]?staffGrip(a,e):[cos(a)*.365,sin(a)*.365],y=wheel[1]-floorY-.02+v
     hold(helmsman,e,x/size,y/size,-.48/size,wheel[3]?cos(a):-sin(a),wheel[3]?sin(a):cos(a),0)
     helmsman.grasp(e,1)
    }
   }
  }else if(helmsman){
   helmsman.group.removeFromParent();helmsman.group.children[0]?.skeleton?.dispose();helmsman=null
  }
  if(list?.game&&list.viewer?.ship?.id===s.id){
   list.game.belowVisible=belowVisible
   list.game.gunSight=list.sight||null
  }
  // The shared deck cast already places the watch. A distant escort
  // needs no second pass for close-up rammers and cabin sounds.
  if(hide||s.escort&&far>50){division?.hide();return}
  if(list?.people&&list.viewer?.ship?.id===s.id){
   list.people.crew={id:s.id,folk:emptyFolk,division:true}
  }
  const players=[]
  for(const o of list?.others||[])players.push(o.deckhand||friends.get(o.id)?.group.position)
  for(const o of list?.all||[]){
   const a=o.travel
   if(!a?.aboard||abs(a.x-s.x)+abs(a.z-s.z)>half*2)continue
   const x=(a.x-s.x)*cos(s.yaw)+(a.z-s.z)*sin(s.yaw)
   const z=(a.z-s.z)*cos(s.yaw)-(a.x-s.x)*sin(s.yaw)
   if(abs(x)<B/2&&abs(z)<half)players.push({x,y:a.y,z})
  }
  if(s.victories>victories){
   const event=list?.events?.findLast(e=>e.kind==='sink'||e.kind==='prize')
   victory=event?.t??t
  }
  victories=s.victories
  const o=orders(s,t,list,victory)
  const watch=Array.from({length:count},(_,i)=>s.hp>0&&i<s.crew&&shipLife(s,t,i,o,lastWatch[i]))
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
   voices?.deck(s,watch,o,emptyFolk)
   if(line&&line!==remark&&!voices?.remark(line))list.note?.(line)
  }
  remark=line
  for(let i=0;i<count;i++){
   const q=watch[i];lastWatch[i]=q
   if(guns&&q?.track?.gunner){
    const gun=guns.find(a=>a.bank===q.track.bank&&a.i===q.track.gun)
    if(gun){
     const offset=q.progress!=null?.36*(1-smoothstep(q.progress,.74,.97)):0
     if(gun.runIn!==offset){gun.runIn=offset;gun.moving=true}
    }
   }
  }
  division?.update(list?.throng,list?.population,s,t,o,players,guns,far)
 }}
}

const bore=new T.Vector3(),forward=new T.Vector3(0,0,-1),alongRotation=new T.Quaternion()
function sponge(m,gun,f,man){
 const at=Math.max(gun.kick*.44,gun.runIn||0)+gun.sz*(.24-.15*sin(f*36))
 bore.set(gun.bx+sin(gun.rotY)*at,gun.by+gun.sy*.66,gun.bz+cos(gun.rotY)*at)
 if(man)bore.sub(man.position).applyQuaternion(alongRotation.copy(man.quaternion).invert()).divide(man.scale)
 bore.sub(m.position)
 m.scale.z=bore.length()/.88
 m.quaternion.setFromUnitVectors(forward,bore.normalize())
}

// Dreadnought cannon carriages and sponge/rammer props driven off the unified population hands.
function batteries(root,ship){
 const posts=gunDivisions(),gear=new Map(),grip=new T.Object3D(),left=new T.Vector3(),right=new T.Vector3()
 const hide=()=>{for(const m of gear.values())m.visible=false}
 function takeGrip(man){
  const {gun,f,yaw,seat}=this,load=f>=.37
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
   man.hold(e,palm,right);man.grasp(e,1)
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
     grip.updateMatrix();m.setMatrixAt(i,grip.matrix)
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
 return {hide,update(throng,pop,s,t,o,players,guns,far){
  if(!throng||s.hp<=0||!s.crew){hide();return}
  for(const m of gear.values())m.count=0
  for(let j=0;j<posts.length;j++){
   const post=posts[j]
   if(!onDuty(post,s,o)||post.row&&far>95)continue
   const q=gunDetail(post,t,s,o,players)
   if(post.role==='gun'&&guns){
    const g=post.gun??=guns.find(a=>a.i===post.i&&a.bank===post.bank)
    const slide=.36*(1-smoothstep(q.progress,.72,.97))
    if(g&&g.runIn!==slide){g.runIn=slide;g.moving=true}
   }
   const hand=pop?.live?.get(crewKey(s,post.seat))?.hand
   if(hand){
    hand.onPose=null
    if(hand.shown&&o.fight&&far<60&&post.gun)serve(throng,hand,q,hand.a+s.yaw,post.gun)
   }
  }
  for(const m of gear.values())m.visible=m.count>0
 }}
}

// Where a friend stands who is not steering: to one side of the wheel, and then the other.
export const berth=(i,half,width)=>[(i%2?-1:1)*min(1.45,width(.72)-.55),.95-(i>>1)*1.1]

export const pipeSmoke=new T.MeshLambertMaterial({name:'Pipe smoke',vertexColors:true,transparent:true,opacity:.24,depthWrite:false})
const tools=new Map(),up=new T.Vector3(0,1,0)
function tool(name){
 if(!tools.has(name)){
  const b=new Mason()
  if(name==='gander'){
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
  }else if(name==='shortSponge'){
   b.tube('plain',0xb28655,[[0,0,.114],[0,0,-.93]],.021,8)
   for(let i=0;i<7;i++)b.tube('plain',i%2?0x616050:0xa6997e,[[0,0,-.78-i*.027],[0,0,-.81-i*.027]],.068,9)
  }else if(name==='load'){
   b.round('plain',0x353331,0,-.073,0,.026,.033,.062)
   b.round('plain',0x353331,0,-.04,0,.062,.08,.07)
   b.round('plain',0x353331,0,.04,0,.07,.033,.026)
  }
  const model=b.finish({...pigments().palette,mist:pipeSmoke})
  for(const m of model.children){m.geometry.userData.shared=true;m.castShadow=false}
  tools.set(name,model)
 }
 return tools.get(name).clone()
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

const tune=[67,71,74,76,74,71,69,72,76,79,78,74,71,67,69,74,72,69,66,69,74,71,69,67]
const bass=[43,48,47,38]
function playPiano(sound,t,far,last){
 const beat=floor(t*3.6)
 if(last===beat||!sound?.music||sound.ctx.state!=='running'||!sound.options.music||sound.options.mute)return beat
 const ctx=sound.ctx,now=ctx.currentTime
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
