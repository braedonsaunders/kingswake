// Unified client driver for every place animal (settlements, stops, waysides and wonders).
// Reads shared/animals.js for defaults, overrides and calm poses, attaches shotBones / shotId
// so every animal can be targeted and shot, syncs fleeing/wounded/falling state from server
// tracks[id], hides killed animals while taken[id] > time, and restores them on return.
import * as T from 'three'
import {placeAnimalId,placeAnimalTraits,placeAnimalPose} from '../shared/animals.js'
import {toLocal} from '../shared/sites.js'
import {hourOf} from '../shared/settle/kit.js'
import {weatherAt} from '../shared/skies.js'
import {makeBeast} from './beasts.js'
import {makeDog} from './dog.js'
import {penBirds} from './penBirds.js'
import {coated} from './dealers.js'
import {single,has} from './props.js'
import {markers} from './animalPose.js'
import {actorStep} from './tread.js'

const {sin,cos,abs,min,max,hypot,floor,PI}=Math
const DOG_COATS=[0x6b4728,0x3a2b20,0x9d7a4c,0x5a4a3a]
const DOG_COLLARS=[0x9a2f26,0x2f5a6a,0x4a6a3a]

// Curved tapered feather blade (quill + arched vane) for bird ambush & shot puffs.
let featherGeo=null,featherWhite=null,featherGrey=null
function curvedFeather(light){
 if(!featherGeo){
  const pos=[],idx=[]
  const segs=5
  for(let i=0;i<=segs;i++){
   const u=i/segs
   const y=(u-.5)*.19
   const w=sin(u*PI)*.032*(1-.2*u)
   const bend=u*u*.032
   pos.push(-w,y,bend, 0,y,bend-.005, w,y,bend)
  }
  for(let i=0;i<segs;i++){
   const a=i*3,b=(i+1)*3
   idx.push(a,a+1,b+1, a,b+1,b, a+1,a+2,b+2, a+1,b+2,b+1)
  }
  featherGeo=new T.BufferGeometry()
  featherGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  featherGeo.setIndex(idx)
  featherGeo.computeVertexNormals()
  featherWhite=new T.MeshStandardMaterial({color:0xf2ede2,roughness:.92,side:T.DoubleSide})
  featherGrey=new T.MeshStandardMaterial({color:0x767c82,roughness:.92,side:T.DoubleSide})
 }
 return new T.Mesh(featherGeo,light?featherWhite:featherGrey)
}

function makeFeatherPuff(root){
 const group=new T.Group()
 group.visible=false
 root.add(group)
 const blades=[]
 for(let i=0;i<8;i++){
  const m=curvedFeather(i%2===0)
  group.add(m);blades.push(m)
 }
 return {
  group,
  show(x,y,z,strength,time){
   if(strength<=.04){group.visible=false;return}
   group.visible=true
   group.position.set(x,y,z)
   for(let i=0;i<blades.length;i++){
    const a=i*(PI*2/blades.length)+time*2.6
    const r=.26+strength*(.52+(i%3)*.2)
    blades[i].position.set(cos(a)*r,sin(a*1.7+i)*.28+strength*.46,sin(a)*r)
    blades[i].rotation.set(time*3.5+i,a,sin(time*4+i)*.9)
   }
  },
  dispose(){group.removeFromParent()}
 }
}

// Pleated royal-blue & gold 1st-prize fair rosette pinned cleanly onto a prize beast's shoulder.
let rosetteParts=null
function attachRosette(q){
 if(!rosetteParts){
  const blue=new T.MeshStandardMaterial({color:0x1b4b99,roughness:.72})
  const gold=new T.MeshStandardMaterial({color:0xe8bc48,roughness:.42,metalness:.35})
  const disc=new T.CylinderGeometry(.11,.11,.028,16)
  disc.rotateZ(PI/2)
  const cap=new T.CylinderGeometry(.055,.055,.038,12)
  cap.rotateZ(PI/2)
  const tail=new T.BoxGeometry(.016,.20,.048)
  rosetteParts={blue,gold,disc,cap,tail}
 }
 const host=q.bones?.chest||q.group
 const badge=new T.Group()
 badge.position.set(.24,.06,-.06)
 badge.rotation.z=.22
 const d=new T.Mesh(rosetteParts.disc,rosetteParts.blue)
 const c=new T.Mesh(rosetteParts.cap,rosetteParts.gold)
 c.position.x=.012
 const t1=new T.Mesh(rosetteParts.tail,rosetteParts.blue)
 t1.position.set(.01,-.14,-.028);t1.rotation.x=-.14
 const t2=new T.Mesh(rosetteParts.tail,rosetteParts.blue)
 t2.position.set(.01,-.14,.028);t2.rotation.x=.14
 badge.add(d,c,t1,t2)
 host.add(badge)
}

export function makePlaceAnimals(kit,list){
 const {site,ground,root}=kit
 list=list??(site.beasts||[])
 const hasHens=list.some(b=>b.kind==='hen')
 const hasDucks=list.some(b=>b.kind==='duck')
 const henPen=hasHens?penBirds(root,'hen',24):null
 const duckPen=hasDucks?penBirds(root,'goose',24):null
 const entries=[]
 let dogIdx=0,henCount=0,duckCount=0

 for(let i=0;i<list.length;i++){
  const o=list[i]
  const traits=placeAnimalTraits(o)
  const id=placeAnimalId(site.id,o,i)
  const seed=o.seed??(((i*17+(site.seed||site.index||1)*13)%97)/97)
  let q=null,skin=null,isPenBird=false,penKind=null

  if(traits.kind==='hen'&&henPen&&henCount<24){
   henCount++;isPenBird=true;penKind='hen'
   q=henPen.add(seed,traits.size)
   markers(q.group,.14,.36,.12,.20,1)
   root.add(q.group)
  }else if(traits.kind==='duck'&&duckPen&&duckCount<24){
   duckCount++;isPenBird=true;penKind='duck'
   q=duckPen.add(seed,traits.size)
   markers(q.group,.17,.30,.14,.18,1)
   root.add(q.group)
  }else if(traits.kind==='dog'){
   const di=dogIdx++
   q=makeDog({
    name:site.id+' dog '+di,
    coat:DOG_COATS[(di+(site.seed||0))%DOG_COATS.length],
    collar:DOG_COLLARS[di%DOG_COLLARS.length],
    seed:seed*9.7,
    size:traits.size
   })
   q.group.shotBones=q.bones
   root.add(q.group)
  }else if(traits.kind==='cat'){
   const group=new T.Group()
   group.name='cat'
   group.scale.setScalar(traits.size)
   const mesh=has('cat')?single('cat',{close:true}):null
   if(mesh)group.add(mesh)
   const bones=markers(group,.20,.34,.14,.20,-1)
   root.add(group)
   q={group,mesh,bones,dispose(){},update(t,dt,speed,want){
    const fall=want.fall||0,flinch=want.flinch||0,side=want.side||1
    if(mesh){
     mesh.rotation.z=fall*1.48*side+flinch*.22*side
     mesh.position.y=fall*.05
    }
   }}
  }else{
   q=makeBeast(traits.kind,{scale:traits.size,seed,coat:traits.coat})
   if(traits.coat&&traits.coat!=='bay'&&traits.kind!=='goose'&&traits.kind!=='gander'&&q.mesh?.material){
    q.mesh.material=skin=coated(q.mesh.material,traits.coat)
   }
   if(traits.rosette)attachRosette(q)
   q.group.shotBones=q.bones
   root.add(q.group)
  }

  q.group.shotId=id
  q.group.shotAs={kind:traits.kind,scale:traits.size}
  const puff=traits.bird?makeFeatherPuff(root):null
  entries.push({
   id,index:i,o,traits,seed,q,skin,isPenBird,penKind,puff,
   x:o.x,y:o.y??0,z:o.z,a:o.a||0,v:0,
   barkAt:0,thud:false,burstUntil:0,burstAt:{x:o.x,y:.5,z:o.z}
  })
 }

 let nextBeastSound=14,nextBirdSound=9

 return {
  all:entries,
  alarm(t,g){
   for(const v of entries){
    if(!v.q.group.visible)continue
    if(v.traits.kind==='dog'){
     v.barkAt=t+14
     const wp=kit.toWorld(v.x,v.z)
     g?.sound?.emit('dog-bark',{at:{x:wp.x,y:site.y+ground(v.x,v.z)+.6,z:wp.z}})
    }else if(v.traits.bird){
     const wp=kit.toWorld(v.x,v.z)
     g?.sound?.emit(v.traits.kind==='goose'||v.traits.kind==='gander'?'goose':'squawk',{at:{x:wp.x,y:site.y+ground(v.x,v.z)+.5,z:wp.z},v:.7})
     break
    }
   }
  },
  update(env){
   const {t,dt,d,g,eye}=env
   const time=g?.w?.time??t
   const hour=hourOf(time)
   const night=hour>=21||hour<5.5
   const weather=weatherAt(time,site.x,site.z)
   const wet=(weather.rain||0)>.45||(weather.storm||0)>.55
   const roost=night||wet
   const prov=g?.w?.province
   const siteState=prov?.sites?.state
   const tracks=prov?.tracks
   const taken=prov?.taken
   const shot=siteState?.[site.id+'.shot']??-Infinity
   const alarmOn=time-shot<26
   const players=g?[g.p,...(g.players||[])]:[]
   let hi=0,di=0

   for(const v of entries){
    const {traits,q}=v
    const tr=tracks?.[v.id]
    const gone=(taken?.[v.id]??0)>time
    const dying=!!(tr&&tr.fell&&time<=tr.fell+1.4)
    const maxDist=v.isPenBird||traits.kind==='cat'?115:155
    if((gone&&!dying)||d>=maxDist){
     q.group.visible=false
     v.puff?.show(0,0,0,0,time)
     continue
    }
    q.group.visible=true

    if(tr){
     const step=actorStep(v,tr,g.w,v.id)
     const loc=toLocal(site,step.x,step.z)
     const y=tr.y!=null?tr.y-site.y:ground(loc.x,loc.z)
     const a=-(step.angle??tr.yaw)-(site.yaw||0)
     const speed=step.speed??tr.speed??0
     const flinch=min(1,max(0,((tr.flash||0)-time)/.26))
     const fall=tr.fell?min(1,max(0,(time-tr.fell)/.64)):0
     const fleeing=(tr.flee||0)>time
     const hit=tr.wound
     v.x=loc.x;v.y=y;v.z=loc.z;v.a=a;v.v=speed
     q.group.position.set(loc.x,y,loc.z)
     q.group.rotation.y=v.isPenBird?a+PI:a
     const want={
      graze:0,sit:0,sleep:0,look:0,
      flap:fleeing&&traits.bird?1:0,
      beat:tr.beat||(fleeing&&traits.bird?1:0),
      flinch,fall,part:hit?.part,side:hit?.side||1,
      alert:fleeing||(tr.listen||0)>time?1:0
     }
     if(v.isPenBird){
      q.update(time,dt,speed,want,d,v.penKind==='hen'?hi++:di++)
     }else{
      q.update(time+v.index*3,dt,speed,want,d)
     }
     if(v.puff){
      if(flinch>.35||tr.fell&&!v.thud){
       v.burstUntil=time+.85
       v.burstAt={x:loc.x,y:y+.48,z:loc.z}
      }
      const rem=max(0,min(1,(v.burstUntil-time)/.85))
      v.puff.show(v.burstAt.x,v.burstAt.y,v.burstAt.z,rem,time)
     }
     if(tr.fell&&!v.thud){
      v.thud=true
      if(d<28){
       const wp=kit.toWorld(loc.x,loc.z)
       g?.sound?.emit(traits.bird?'squawk':'thud',{at:{x:wp.x,y:site.y+y+.4,z:wp.z},v:.72})
      }
     }
     continue
    }

    v.thud=false
    const pose=placeAnimalPose(site,v.o,v.index,time,siteState,players)
    const y=(v.o.y!=null?v.o.y:ground(pose.x,pose.z))+(pose.y||0)
    v.x=pose.x;v.y=y;v.z=pose.z;v.a=pose.a;v.v=pose.v
    q.group.position.set(pose.x,y,pose.z)
    q.group.rotation.y=v.isPenBird?pose.a+PI:pose.a

    if(traits.kind==='dog'){
     const pd=eye?hypot(v.x-eye.x,v.z-eye.z):99
     if(!alarmOn&&!roost&&pd<9&&t>v.barkAt&&g?.mode!=='dialog'){
      v.barkAt=t+24
      const wp=kit.toWorld(v.x,v.z)
      g?.sound?.emit('dog-bark',{at:{x:wp.x,y:site.y+y+.6,z:wp.z},v:.6})
     }
     q.update(time,dt,pose.v,{sit:!pose.v&&!alarmOn?1:0,joy:!alarmOn&&pd<14?.85:0,look:pose.look},d)
    }else if(v.isPenBird){
     q.update(time,dt,pose.v,{sit:roost&&!pose.v?1:pose.sit,graze:!roost?pose.graze:0,look:pose.look},d,v.penKind==='hen'?hi++:di++)
    }else{
     q.update(time+v.index*7,dt,pose.v,{
      graze:pose.graze,sit:pose.sit,sleep:pose.sleep,look:pose.look,
      flap:pose.flap,lunge:pose.lunge,waddle:pose.waddle
     },d)
    }
    if(v.puff){
     v.puff.show(pose.x,y+.58,pose.z,pose.featherBurst||0,time)
    }
   }

   henPen?.show(hi)
   duckPen?.show(di)

   // Gentle ambient animal calls when calm and close
   if(!roost&&!alarmOn&&g?.mode!=='dialog'){
    if(d<42&&t>nextBeastSound){
     nextBeastSound=t+24+(((site.seed||1)+floor(t))%15)
     const live=entries.filter(v=>v.q.group.visible&&!v.traits.bird&&v.traits.kind!=='dog'&&v.traits.sound)
     const b=live.length?live[floor(t)%live.length]:null
     if(b){
      const wp=kit.toWorld(b.x,b.z)
      g?.sound?.emit(b.traits.sound,{at:{x:wp.x,y:site.y+b.y+1,z:wp.z},v:.55})
     }
    }
    if(d<36&&t>nextBirdSound){
     nextBirdSound=t+14+(((site.seed||1)+floor(t))%11)
     const live=entries.filter(v=>v.q.group.visible&&v.traits.bird&&v.traits.sound)
     const b=live.length?live[floor(t)%live.length]:null
     if(b){
      const wp=kit.toWorld(b.x,b.z)
      g?.sound?.emit(b.traits.sound,{at:{x:wp.x,y:site.y+b.y+.4,z:wp.z},v:.5})
     }
    }
   }
  },
  dispose(){
   for(const v of entries){
    v.q.dispose?.()
    v.skin?.dispose?.()
    v.puff?.dispose?.()
   }
   henPen?.dispose()
   duckPen?.dispose()
  }
 }
}
