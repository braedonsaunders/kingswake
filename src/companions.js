import {partOf} from '../shared/holds.js'
import {makeFlocks,movingAnimals} from './flocks.js'
import {makeDog} from './dog.js'
import {petView,stroke} from './petHand.js'
import {dogMood,litter,puppy,byFold,dogPlace,looseEarth} from '../shared/keptAnimals.js'

const {sin,cos,hypot,abs}=Math
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export function makeCompanions(g,send){
 const drawn=new Map(),flocks=makeFlocks(g)
 let touch
 function update(dt){
  const q=g.walker,eye=q||g.p?.ship,t=g.w.time,v=g.w.province
  if(!eye||!g.scenery||!g.shore)return
  const night=partOf(t)==='night'
  flocks(dt,night)
  const live=new Set()
  function draw(id,d,owner){
   const far=distance(eye,d)
   if(far>90)return
   live.add(id)
   const c=litter[d.coat],perch=owner&&!d.wait&&dogPlace(owner,v)
   let b=drawn.get(id)
   if(!b){
    b=makeDog(c)
    b.group.position.set(d.x,d.y,d.z);b.group.rotation.y=-d.yaw
    drawn.set(id,b)
   }
   const {group}=b
   b.d=d;b.mine=owner?.id===g.p.id;b.owner=owner
   const root=perch&&(perch.ride?g.transport?.rootOf(perch.ride):perch.row?g.skiffs?.drawn.get(perch.row)?.root:g.hullRoot?.(perch.ship))
   if(group.parent!==(root||g.scenery))(root||g.scenery).add(group)
   group.visible=!perch||!!root
   if(root){
    group.position.set(perch.x,perch.y,perch.z)
    group.rotation.set(0,0,0)
   }else movingAnimals(group,d,dt)
   const pet=d.pet>t,dig=d.dig>t,alert=d.alert>t,hurt=d.hurt>t
   const sound=key=>g.sound?.emit(key,{at:{x:d.x,y:d.y+.35,z:d.z},v:.64})
   if(d.bark>t-1&&d.bark!==b.bark&&t>=d.bark+.25){sound('dog-bark');b.bark=d.bark}
   if(hurt&&d.hurt>t+19&&b.hurt!==d.hurt){sound('dog-whine');b.hurt=d.hurt}
   if(dig&&!(b.scrape>t)){sound('dig');b.scrape=t+.49}
   const phase=t*1.7+c.seed
   const doze=(night||d.byFire)&&owner&&d.wait&&!hurt&&!alert&&!dig&&!pet&&!(d.bark>t-12)
   const mood=owner&&dogMood(g.w,d)
   const sit=owner?!!perch||d.wait&&!dig||pet:sin(phase*.35)>.15
   b.update(t,dt,d.v||0,{sit:+(sit&&!alert),lie:+(hurt||!!doze),doze:+!!doze,joy:hurt||alert||doze?0:pet?1:owner?mood==='Content'?.8:mood?.09:.42:.8,
    up:+alert,alert:+alert,graze:dig?1:!owner&&!sit&&cos(phase)>.45 ? .7 : 0,dig,
    lean:+(pet||!owner&&sin(phase)>.55),bow:+(!owner&&!sit&&sin(phase)<-.8)},far)
  }
  if(q&&!q.ride&&!q.row){
   const bell=(g.shore.source||g.shore).ports.find(o=>o.id==='bell')
   if(bell&&hypot(q.x-bell.landX,q.z-bell.landZ)<480&&distance(q,byFold(g.shore,0,8))<86){
    for(let i=0;i<litter.length;i++)if(!(v.pups?.[i]>t))draw('pup'+i,{...puppy(g.shore,i),coat:i})
   }
  }
  for(const p of g.players)if(p.companion)draw(p.companion.id,p.companion,p)
  for(const [id,b] of drawn)if(!live.has(id)){b.group.removeFromParent();b.dispose();drawn.delete(id)}
  if(touch&&(!drawn.has(touch.id)||g.clock-touch.at>3.3||!q||q.swim||distance(q,touch.b.d)>2.65||g.mode!=='play'))touch=null
 }
 function near(){
  const q=g.walker
  if(!q||q.swim||q.lift||q.ride||q.deck||q.aboard||q.row||g.p.flight||g.cats?.petting||touch)return
  let best,score=-1
  for(const [id,b] of drawn){
   const d=b.d,r=distance(q,d),t=g.w.time
   if(!b.mesh.visible||!b.group.visible||(b.owner?!b.mine:g.p.companion)||r>2.35||abs(q.y-d.y)>1.25||d.dig>t)continue
   const facing=r<.4?1:((d.x-q.x)*sin(q.yaw)-(d.z-q.z)*cos(q.yaw))/r
   if(facing<.71||facing-r*.11<=score)continue
   score=facing-r*.11
   const c=litter[d.coat],dig=d.wait&&!d.hurt&&!(d.next>t)&&looseEarth(g.shore,g.w.province,d)
   const mood=b.owner&&!d.hurt&&dogMood(g.w,d)
   const op=!b.owner?'choose':mood?'care':dig?'dig':'pet'
   const line=!b.owner?'Take '+c.name+' home  ·  '+c.mark:mood?'Tend '+c.name+' · '+mood:dig?'Let '+c.name+' dig':(d.hurt?'Help ':'Pet ')+c.name
   best={...d,id,b,pup:true,line,op,digHere:dig}
  }
  return best
 }
 function use({id,b,op,coat,digHere}){
  if(op==='care'){
   const d=b.d
   g.pens.dog(d,litter[coat].name,digHere,action=>use({id,b,op:action,coat}))
   return true
  }
  if(op==='pet'||op==='choose'){
   g.stowTool?.()
   if(op==='pet')touch={id,b,at:g.clock}
   g.sound?.play('cloth',.4)
  }
  send('companion',{op,coat})
  return true
 }
 return {update,near,use,petting:()=>!!touch,
  hand:()=>touch&&stroke(touch.b,g.clock-touch.at,3.3),
  lean:camera=>touch&&petView(camera,touch.b,g.clock-touch.at,3.3)}
}
