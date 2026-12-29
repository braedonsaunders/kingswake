import {fishingBirds} from './fishingBirds.js'
import {beastScale,attacks,bodyHeight,quarry} from '../shared/hunt.js'
import * as T from 'three'
import {makeBeast,known,dressBeasts} from './beasts.js'
import {single,has} from './props.js'
import {makeHeron,makeEagle} from './wildfowl.js'
import {herds,roam,awake,creatures,habitat,roomForAnimal} from '../shared/wildlife.js'
import {nearbyGrove} from '../shared/grove.js'
import {isNight} from '../shared/talk.js'

const {sin,cos,PI,hypot,atan2,min,max,abs}=Math
const wrap=a=>atan2(sin(a),cos(a))
const birds={heron:460,eagle:700}
// Puts the nearest animals on the ground and lets them notice you.
export function makeWildlife(scene,chart,g,quality,palette){
 const live=new Map(),splash=(x,z,size)=>g.ripple?.(x,z,size),ground=(x,z)=>chart.height(x,z),limit=quality==='low'?7:15,seen=new Map()
 let nextScan=-1,near=[],builds=[],nextBleat=0
 const root=new T.Group();root.name='Wildlife';scene.add(root)
 const fishers=fishingBirds(root,chart,g,palette)
 function enter(h,k){
  let body
  if(h.kind==='heron'||h.kind==='eagle'){
   const fowl=h.kind==='heron'?makeHeron(h,{chart,g,splash}):makeEagle(h,{chart,g,palette,splash})
   root.add(fowl.group);return {body:fowl,fowl,h,k,ox:0,oz:0,scare:0}
  }
  if(h.kind==='loon'){
   if(!has('loon'))return null
   const o=single('loon');o.isGoods=true
   body={group:new T.Group(),loon:true,update(t,dt,speed,want){o.position.y=-.09+.018*sin(t*1.6+k);o.rotation.set(.03*sin(t*1.3+k),-PI/2,.03*cos(t*1.1));o.visible=!want.under},dispose(){}}
   body.group.add(o)
  }else{
   // A buck and his does.
   const kind=h.kind==='deer'?k?'doe':'buck':h.kind
   if(!known(kind))return null
   body=makeBeast(kind,{seed:h.seed*10+k,scale:beastScale(h,k)})
  }
  body.group.shotBones=body.bones;body.group.shotId=h.id+'/'+k
  root.add(body.group)
  return {body,h,k,ox:0,oz:0,vx:0,vz:0,scare:0,yaw:null,pitch:0,rear:0,under:0,y:null}
 }
 const drop=(id,a)=>{a.body.group.removeFromParent();a.body.dispose();live.delete(id)}
 // The same skeleton as a browsing animal. Interpolate the last server
 // steps and play the anticipation, contact and follow-through locally.
 function tracked(a,e,clock,dt,q,camera){
  const {body,h,k}=a,G=body.group,move=attacks[e.move]
  const aim=!!(e.target||e.flee>clock),lag=1-Math.exp(-dt*(e.running?32:16))
  if(a.at&&hypot(a.at.x-e.x,a.at.z-e.z)<4){
   a.x=a.at.x+(e.x-a.at.x)*lag
   a.z=a.at.z+(e.z-a.at.z)*lag
  }else{a.x=e.x;a.z=e.z}
  const {x,z}=a,d=hypot(x-q.x,z-q.z),y=ground(x,z)
  a.yaw=a.yaw===null?e.yaw:a.yaw+wrap(e.yaw-a.yaw)*(1-Math.exp(-dt*(aim?12:5)))
  const u=sin(a.yaw)*.55,v=cos(a.yaw)*.55
  const slope=atan2(ground(x+u,z-v)-ground(x-u,z+v),1.1)
  a.pitch+=(max(-.5,min(.5,slope))-a.pitch)*min(1,dt*8)
  const fraction=t=>min(1,max(0,t)),warning=!!e.warn
  const wind=e.wind?fraction(1-(e.launch-clock)/move.wind):0
  const swing=e.swung?fraction(1-(clock-e.swung)/.48):0
  const flinch=fraction(((e.flash||0)-clock)/.26),fall=e.fell?fraction((clock-e.fell)/.64):0
  G.visible=roomForAnimal(builds,x,z)
  const hit=e.wound,jolt=flinch*(hit?.hard?.26:.13)
  G.position.set(x+jolt*(hit?.x||0),y,z+jolt*(hit?.z||0))
  G.rotation.set(a.pitch,-a.yaw,jolt*(hit?.side||0),'YXZ')
  const bear=e.kind==='bear',rear=bear?(warning?1:e.move==='maul'?wind:0):0
  body.update(clock+k*3,dt,e.speed,{
   rear,graze:aim?0:e.rest,up:aim&&!warning?.72:0,wind,swing,move:e.move,side:e.beat%2?1:-1,
   run:e.running?fraction((clock-e.running+.1)/.28):0,flinch,fall,part:hit?.part,
   tired:e.open>clock?fraction((e.open-clock)*2):0,alert:warning?1:0
  },d)
  const cue=warning?e.warn:e.wind
  if(cue&&cue!==a.cue&&d<36){
   a.cue=cue
   const key=warning?(bear?'huff':e.kind):move.sound
   if(!warning||e.kind!=='wolf'||!k)g.sound?.near(key,{x,y:y+.9,z},q)
  }
  if(d<22&&e.running&&clock>(a.foot||0)){
   a.foot=clock+(e.kind==='wolf'?.16:.22)
   g.sound?.near(e.kind==='wolf'?'step-grass':'stomp',{x,y,z},q,.86)
  }
  if(d<22&&e.fell&&!a.thud){
   a.thud=true;g.sound?.near('thud',{x,y,z},q,min(1,bodyHeight(e)))
  }
  if(e.flee>clock&&e.kind==='deer'&&clock>(a.blow||0)&&!k){
   a.blow=clock+9;g.sound?.near('blow',{x,y:y+1,z},q)
  }
  a.scare=0;a.ox=a.oz=a.vx=a.vz=0
  a.at={x,y,z,d,speed:e.speed,height:bodyHeight(e)}
  if(e.hp>0&&body.mesh.visible&&G.visible)spot(h,x,y,z,d,camera,dt)
 }
 let clock=null
 return {live,
  // Whether anything that bites is about, within r metres.
  fierce(x,z,r){for(const a of live.values())if(quarry[a.h?.kind]?.warn&&a.at&&!a.scare&&hypot(a.at.x-x,a.at.z-z)<r)return true;return false},
  update(dt,camera){
   const w=g.w.time,{tracks={},taken={}}=g.w.province
   // The world clock arrives ten times a second. Run between its ticks.
   if(clock===null||abs(w-(clock+0))>.6)clock=w
   clock+=dt;clock+=(w-clock)*min(1,dt*.8)
   const q=camera.position,night=isNight(clock),me=g.walker,far=me?230:430
   fishers(q,clock,night)
   if(g.clock>nextScan){
    nextScan=g.clock+.7
    near=herds(chart,q.x,q.z,720)
    builds=(g.w.province.builds||[]).filter(b=>abs(b.x-q.x)<far+125&&abs(b.z-q.z)<far+125)
    const want=[],keep=new Set()
    for(const h of near){
     const out=!awake(h.kind,night,g.w)
     if(out&&birds[h.kind])continue
     // Birds are seen from further off, and there are never many of them.
     if(birds[h.kind]){const id=h.id+'/0';if(hypot(h.x-q.x,h.z-q.z)<birds[h.kind]){keep.add(id);if(!live.has(id))live.set(id,enter(h,0))}continue}
     if(hypot(h.x-q.x,h.z-q.z)>far+(h.local?24:85))continue
     for(let k=0;k<h.n;k++){
      const id=h.id+'/'+k,e=tracks[id]
      if(!e&&(out||taken[id]>w))continue
      const p=e||roam(chart,h,k,clock)
      const d=hypot(p.x-q.x,p.z-q.z)
      if(roomForAnimal(builds,p.x,p.z))want.push([e?.target&&d<38?d-100:d,h,k])
     }
    }
    want.sort((a,b)=>a[0]-b[0])
    for(const [d,h,k] of want.slice(0,limit)){
     if(d>far)break
     const id=h.id+'/'+k;keep.add(id)
     if(!live.has(id)){const a=enter(h,k);if(a)live.set(id,a)}
    }
    for(const [id,a] of live)if(!keep.has(id)&&a.scare<=0)drop(id,a)
   }
   for(const [id,a] of live){
    if(tracks[id]?.fell!=null){drop(id,a);continue}
    if(tracks[id]){tracked(a,tracks[id],clock,dt,q,camera);continue}
    if(taken[id]>w){drop(id,a);continue}
    const {h,k,body}=a,p=roam(chart,h,k,clock),kind=creatures[h.kind]
    if(!awake(h.kind,night,g.w)){drop(id,a);continue}
    if(quarry[h.kind]&&me&&!me.row&&!me.deck&&!me.swim&&g.w.province.tracks){
     if(!habitat(chart,h,p.x,p.z)){body.group.visible=false;a.at=null;continue}
     tracked(a,{...p,kind:h.kind,scale:beastScale(h,k),beast:true,hp:quarry[h.kind].hp},clock,dt,q,camera)
     continue
    }
    if(!roomForAnimal(builds,p.x,p.z)){body.group.visible=false;a.at=null;continue}
    body.group.visible=true
    let x=p.x+a.ox,z=p.z+a.oz,speed=p.speed,yaw=p.yaw
    // How close is anybody?
    let foe=null,gap=1e9
    const look=o=>{if(!o)return;const d=hypot(o.x-x,o.z-z);if(d<gap){gap=d;foe=o}}
    look(me);if(!me&&g.p.ship?.active)look(g.p.ship)
    for(const o of g.players)if(o.id!==g.p.id)look(o.travel||(o.ship?.active&&o.ship))
    const loud=me&&foe===me?.6+.5*(g.pace||0)+(g.swing>0?.6:0):1.25
    // The pebble hums to them. So does a lute, if it is not the reel.
    if(a.fowl){
     const e=a.fowl.tend(p,foe,gap,(kind.shy||12)*loud,clock,dt,q,ground);a.at=e
     if(!e.hidden)spot(h,e.x,e.y-.3,e.z,e.d,camera,dt)
     continue
    }
    const near=me&&foe===me,shy=kind.shy*loud*(near&&g.p.keeps?.includes('chord')?.45:1)*(near&&g.p.tuneEnd>g.w.time&&g.p.tune!=='tune-reel'?.4:1)
    if(h.kind==='sheep'&&gap<58&&clock>=nextBleat){
     nextBleat=clock+12+13*((h.seed+k*.17)%1)
     g.sound?.near('baa',{x,y:ground(x,z)+.85,z},q)
    }
    if(shy&&gap<shy&&a.scare<=0){
     if(h.kind==='bear'&&gap>shy*.55&&!a.stood){a.rear=min(1,a.rear+dt*2);if(a.rear>=1){a.stood=clock+4}}
     else{a.scare=5+3*h.seed;a.from={x:foe.x,z:foe.z};if(h.kind==='beaver'){g.sound?.near('slap',{x,y:.2,z},q);splash(x,z,1.3)}else if(h.kind==='bear')g.sound?.near('huff',{x,y:1,z},q);else if(h.kind==='deer')g.sound?.near('blow',{x,y:1.2,z},q);else if(h.kind==='turtle')g.sound?.near('plod',{x,y:.1,z},q)}
    }
    if(a.stood&&clock>a.stood)a.rear=max(0,a.rear-dt*1.6)
    if(gap>shy*1.6){a.stood=0;a.rear=max(0,a.rear-dt*1.4)}
    if(a.scare>0){
     a.scare-=dt
     const from=foe&&gap<70?foe:a.from,dx=x-from.x,dz=z-from.z,d=hypot(dx,dz)||1,wet=kind.wet
     if(wet){a.under=min(1,a.under+dt*2.2);speed=1.6}
     else{
      speed=(body.way?.run||5)*.8
      // Turn along the shore rather than run into the lake.
      let ux=dx/d,uz=dz/d,clear=false
      for(const t of [0,.6,-.6,1.2,-1.2,1.9,-1.9]){const X=ux*cos(t)-uz*sin(t),Z=ux*sin(t)+uz*cos(t);const u=x+X*4,v=z+Z*4;if(habitat(chart,h,u,v)&&roomForAnimal(builds,u,v)){ux=X;uz=Z;clear=true;break}}
      if(!clear)speed=0
      a.vx+=(ux*speed-a.vx)*min(1,dt*3);a.vz+=(uz*speed-a.vz)*min(1,dt*3)
      yaw=atan2(a.vx,-a.vz)
     }
    }else{
     a.under=max(0,a.under-dt*.5)
     // Drift back to the trail once nobody is near.
     const d=hypot(a.ox,a.oz)
     if(d>.3&&gap>shy*1.5+8){const s=min(d,(body.way?.walk||1)*1.1);a.vx=-a.ox/d*s;a.vz=-a.oz/d*s;speed=s;yaw=atan2(a.vx,-a.vz)}
     else{a.vx*=1-min(1,dt*4);a.vz*=1-min(1,dt*4);if(d>.3)speed=hypot(a.vx,a.vz)}
    }
    if(a.vx||a.vz){
     const u=x+a.vx*dt,v=z+a.vz*dt
     if(habitat(chart,h,u,v)&&roomForAnimal(builds,u,v)){a.ox+=a.vx*dt;a.oz+=a.vz*dt}
     else a.vx=a.vz=0
    }
    if(a.rear>.05){speed=0;if(foe)yaw=atan2(foe.x-x,z-foe.z)}
    x=p.x+a.ox;z=p.z+a.oz
    // Round the trees, not through them.
    if(!kind.wet&&hypot(x-q.x,z-q.z)<80){
     if(!a.trees||clock>a.look){a.look=clock+1.2+h.seed;a.trees=nearbyGrove(chart.source||chart,x,z,9).filter(n=>n.type==='tree'&&!g.w.province.felled?.[n.id])}
     let px=0,pz=0
     for(const n of a.trees){const dx=x-n.x,dz=z-n.z,d=hypot(dx,dz)||.01,r=(n.r||.45)+(h.kind==='moose'||h.kind==='bear'?.8:.42);if(d<r){px+=dx/d*(r-d);pz+=dz/d*(r-d)}}
     a.px=(a.px||0)+(px-(a.px||0))*min(1,dt*7);a.pz=(a.pz||0)+(pz-(a.pz||0))*min(1,dt*7)
     x+=a.px;z+=a.pz
    }
    // A fleeing animal can reach a yard, or the player can build
    // across its old path. Never display it inside the new obstacle.
    if(!habitat(chart,h,x,z)||!roomForAnimal(builds,x,z)){
     a.vx=a.vz=0
     if(a.at&&habitat(chart,h,a.at.x,a.at.z)&&roomForAnimal(builds,a.at.x,a.at.z)){
      x=a.at.x;z=a.at.z;a.ox=x-p.x;a.oz=z-p.z
     }else{a.ox=a.oz=0;body.group.visible=false;a.at=null;continue}
    }
    if(a.at&&dt>.0001&&dt<.2){
     const dx=x-a.at.x,dz=z-a.at.z
     speed=min(body.way?.run||3,hypot(dx,dz)/(dt+(a.skip||0)))
     if(speed>.07)yaw=atan2(dx,-dz)
    }
    a.yaw=a.yaw===null?yaw:a.yaw+wrap(yaw-a.yaw)*min(1,dt*(a.scare>0?6:3))
    const G=body.group,d=hypot(x-q.x,z-q.z),bed=chart.height(x,z)
    const swimmer=h.kind==='beaver'||h.kind==='otter'
    const wave=swimmer||h.kind==='loon'?g.seaWave?.(x,z,g.clock)||0:0
    const y=h.kind==='loon'?wave:swimmer?wave+(h.kind==='beaver'?-.208:-.398)+.009*sin(clock*2.8+k):bed
    a.y=y
    if(swimmer&&a.under<.2&&speed>.15&&d<48&&clock>=(a.wake||0)){splash(x,z,.26);a.wake=clock+.52}
    if((!kind.wet||h.kind==='turtle')&&d<70){const f=chart.height(x+sin(a.yaw)*.8,z-cos(a.yaw)*.8),b=chart.height(x-sin(a.yaw)*.8,z+cos(a.yaw)*.8);a.pitch+=(max(-.5,min(.5,atan2(f-b,1.6)))-a.pitch)*min(1,dt*6)}
    G.position.set(x,a.y-(a.under>0?.5*a.under:0),z);G.rotation.set(a.pitch,-a.yaw,0,'YXZ')
    if(d>90&&(a.skip=(a.skip||0)+dt)<.06&&a.at)continue
    const rest=a.scare>0?0:p.rest,bearing=foe?wrap(atan2(foe.x-x,z-foe.z)-a.yaw):0,aware=gap<shy*2.4&&abs(bearing)<2
    body.update(clock+k*3,a.skip&&d>90?a.skip:dt,speed,{graze:!aware&&rest*(['bear','moose','deer','skunk','sheep'].includes(h.kind)?(sin(clock*.23+h.seed*20+k)>-.3?1:0):0),rear:a.rear,swim:swimmer?1:0,look:aware?max(-1,min(1,bearing/1.1)):0,up:aware?.3:0,under:a.under>.5},d)
    a.skip=0
    a.at={x,y:a.y,z,d,speed}
    if(a.under<.4&&body.mesh?.visible!==false)spot(h,x,a.y,z,d,camera,dt)
   }
  }
 }
 // Seen properly: close by for a moment, or held in the glass.
 function spot(h,x,y,z,d,camera,dt){
  if(g.p.beasts?.includes(h.kind)||d>(g.scope?.on?700:24))return
  const v=new T.Vector3(x,y+(creatures[h.kind].wet?.21:.56),z).project(camera)
  if(abs(v.z)>1||abs(v.x)>(g.scope?.on?.25:.75)||abs(v.y)>.8)return
  // Members of the same flock count only once in a frame.
  const prev=seen.get(h.kind)
  if(prev?.at===clock)return
  const t=(prev&&clock-prev.at<.26&&clock>prev.at?prev.t:0)+dt
  seen.set(h.kind,{t,at:clock})
  if(t>.8&&t-dt<=.8)g.report?.('spot',{herd:h.id});else if(t>3)seen.delete(h.kind)
 }
}
export {dressBeasts}
