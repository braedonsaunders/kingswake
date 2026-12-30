import {makeDog} from './dog.js'
import {single} from './props.js'
import {fits} from './hats.js'
import {facesFor} from './kinds.js'

const {sin,cos,PI,abs,hypot,min,floor}=Math
// Keep each trade to a couple of cuts. The crowd can share the same
// mesh for a dozen waistcoats while each tailor picks a different dye.
const tailoring={
 merchant:[2,1],clerk:[0,2],docker:[1,2],goodwife:[0,1],maid:[0,3],
 crone:[2],captain:[1,2],sailor:[1,3],lad:[0,1]
}
const workwear={merchant:[2],clerk:[0],goodwife:[0,2]}
const linen=[0xe8d6ae,0xe0dfcb,0x93b3b4,0xc69979,0xc7c6ad]
const wool=[0x3e526b,0x894431,0x7b3d52,0x37615b,0x695829,0x594264,0x453d39]
const caps=new Map()
export function sundayBest(as,look,i,work=false){
 const styles=(work?workwear:tailoring)[as]
 if(!styles)return look
 const k=floor(i/3)+i*17
 look.style=styles[k%styles.length]
 look.top=linen[k%linen.length]
 look.bottom=wool[(k+2)%wool.length]
 look.second=wool[k%wool.length]
 if(as==='goodwife'&&look.style!==1||as==='crone'){
  look.second=look.top
  look.top=wool[k%wool.length]
 }
 if(as==='clerk'&&!look.style||as==='merchant'&&look.style===2)look.top=wool[k%wool.length]
 // Leave big hair loose. For a hat choose a head on which the brim fits.
 if(i%5&&!fits(as,look)){
  if(!caps.has(as))caps.set(as,facesFor(as).filter(face=>fits(as,{face})))
  const list=caps.get(as)
  if(list.length)look.face=list[k%list.length]
 }
 return look
}

export {rush} from '../shared/cityPopulation.js'
import {foot} from '../shared/cityPopulation.js'

// A gust catches a hat. Two dogs and a runner follow its course between
// the kerbs. All four use lake time, even when a player turns away.
export function chase(s,root){
 const dogs=[]
 let hat,last
 return {update(eye,time,night){
  const loop=time*.127,mid=17.5,span=6.12
  const at=(t,lane=0)=>foot(s,mid+span*sin(t),1.39*cos(t)+.41*sin(3*t)+lane)
  const p=at(loop)
  const show=!night&&p&&hypot(eye.x-p.x,eye.z-p.z)<61
  if(hat)hat.visible=!!show
  for(const dog of dogs)dog.group.visible=false
  if(!show)return
  if(!hat){hat=single('hat_topper');root.add(hat)}
  const roll=time*5.7
  hat.position.set(p.x-s.x,p.y+.21+.54*abs(sin(roll*.38)),p.z-s.z)
  hat.rotation.set(roll,loop,roll*.47)
  if(dogs.length<2){
   const i=dogs.length
   const dog=makeDog({name:'Station dog',coat:i?0x523024:0xab6536,points:0x352214,patch:.36,collar:0x973522,seed:21+i,size:i?.79:.94})
   dogs.push(dog);root.add(dog.group)
  }
  for(let i=0;i<2;i++){
   const t=loop-.105*(i+1),lane=i?.61:-.61,q=at(t,lane),r=at(t+.002,lane)
   if(!q||!r)continue
   const a=Math.atan2(q.x-r.x,q.z-r.z)
   const dog=dogs[i]
   if(!dog)continue
   const d=hypot(eye.x-q.x,eye.z-q.z)
   dog.group.visible=true
   dog.group.position.set(q.x-s.x,q.y,q.z-s.z)
   dog.group.rotation.y=a
   dog.update(time,min(.085,abs(time-(last??time))),hypot(q.x-r.x,q.z-r.z)*63.5,{joy:1},d)
  }
  last=time
 },dispose(){
  hat?.removeFromParent()
  for(const dog of dogs){dog.group.removeFromParent();dog.dispose()}
 }}
}
