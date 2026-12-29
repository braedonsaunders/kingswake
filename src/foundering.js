import * as T from 'three'
import {blaze,burning} from './flames.js'
import {outfit} from './wardrobe.js'
import {seeded} from '../shared/rules.js'
import {founder,survivors} from '../shared/marine.js'
const {cos,sin,min,hypot}=Math
export function flood(root,d,time,depth){
 root.visible=d?.sunk==null||time<d.sunk+9
 if(d){
  const a=founder(d,time,depth)
  root.position.y-=a.drop;root.rotation.z+=a.roll
 }
}
// The hull stops following its route when it goes under. Keep the survivors
// here, independent of the route's cell, until they are clear of the wreck.
export function rescue(scene,g,throng){
 const live=new Map(),plank=new T.BoxGeometry(1.5,.1,.38),wood=new T.MeshStandardMaterial({color:0x60432d,roughness:1})
 return (eye,time,t,near)=>{
  for(const [key,d] of Object.entries(g.w?.province?.damageAtSea||{})){
   const age=time-d.sunk,ashore=d.sunk!=null
   if(ashore?age>85||d.rescued||d.drowned:!(d.burn>time))continue
   const a=ashore?d:near.find(o=>'t'+o.o.id===key)||g.steamers?.list?.find(o=>'s'+o.s.id===key)?.at||d
   if(hypot(a.x-eye.x,a.z-eye.z)>300)continue
   let l=live.get(key)
   if(!l){
    const fire=burning(blaze(0,0,0,1.75,2.6,{smoke:2.2,halo:5}))
    const timber=new T.Mesh(plank,wood)
    scene.add(fire,timber)
    live.set(key,l={fire,timber,crew:[]})
   }
   l.seen=t
   const c=cos(a.yaw),s=sin(a.yaw),r=d.B*.4*d.side
   l.fire.visible=d.burn>time&&(!ashore||age<3)
   l.fire.position.set(a.x+r*c,(a.y||0)+(d.type==='steamer'?2:.52),a.z+r*s)
   l.timber.visible=ashore&&age>1
   if(!ashore)continue
   const {x,z}=survivors(d,time),h=(g.seaWave?.(x,z,t)||0)+.04
   l.timber.position.set(x,h,z);l.timber.rotation.set(.1*sin(t),-a.yaw+Math.PI*.5,.05*cos(t))
   if(hypot(x-eye.x,z-eye.z)>110){for(const who of l.crew)who.hide();continue}
   for(let i=0;i<min(4,d.crew);i++){
    const who=l.crew[i]??=throng.add({as:'sailor',look:outfit('sailor',seeded(i+3)),size:1})
    const off=(i%2?1:-1)*(.42+1.08*(i>>1)),side=i%2?.24:-.24
    const jump=age<1?(1-age)*(1.3+3*age):0
    who.put(x-s*off+c*side,h-1.28+.07*sin(t*3+i)+jump,z+c*off+s*side,-a.yaw-d.side*Math.PI/2,age<16?'swim':'wave',t+i,null)
   }
  }
  for(const [key,l] of live)if(l.seen!==t){
   l.timber.removeFromParent();l.fire.removeFromParent();l.fire.geometry.dispose()
   for(const who of l.crew)who.leave()
   live.delete(key)
  }
 }
}
