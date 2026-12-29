import * as T from 'three'
import {gunAt,silent} from '../shared/harbourBattery.js'
import {offset,range} from '../shared/navy.js'
import {Mason} from './portsMason.js'
import {yard} from './shipwright.js'
import {burning} from './flames.js'
import {seeded} from '../shared/rules.js'
import {outfit} from './wardrobe.js'

export function harbourWatch(scene,chart,g,throng){
 const posts=new Map()
 function build(at){
  const root=new T.Group(),stand=new Mason(),carriage=new Mason()
  root.position.set(at.x,at.y,at.z);root.rotation.y=-at.yaw
  for(let i=-4;i<=4;i++)stand.box('oak',i%2?0x6e4328:0x835d38,i*.29,0,0,.284,.24,2.76)
  for(const z of [-1.14,1.14])stand.box('plain',0x302d29,0,.24,z,2.65,.04,.1)
  carriage.put('navalgun',0,.28,.32,0,1.52)
  const gun=carriage.finish(yard()),smoke=burning([['smoke',0,.4,0,1.6,1]]),base=stand.finish(yard())
  root.add(base,gun,smoke);scene.add(root)
  root.updateWorldMatrix(true,true);root.matrixAutoUpdate=false;root.matrixWorldAutoUpdate=false
  base.traverse(m=>{m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false})
  smoke.matrixAutoUpdate=false;smoke.matrixWorldAutoUpdate=false
  return {root,gun,smoke,crew:[]}
 }
 return camera=>{
  for(const port of chart.ports){
   let post=posts.get(port.id)
   const d=range(camera.position,port)
   if(d>800&&!post)continue
   const at=gunAt(chart,port)
   if(!at)continue
   if(!post)posts.set(port.id,post=build(at))
   const {root,gun,smoke,crew}=post,state=g.w.fleet.batteries?.[port.id],now=g.w.time
   root.visible=d<800
   gun.visible=!silent(state,now)
   const yaw=at.yaw-(state?.yaw??at.yaw)
   if(gun.rotation.y!==yaw){gun.rotation.y=yaw;gun.updateWorldMatrix(false,true)}
   smoke.visible=!gun.visible&&now<state.hit+32
   if(!gun.visible||d>210){for(const who of crew)who.leave();crew.length=0;continue}
   for(let i=0;i<2;i++){
    const who=crew[i]??=throng.add({as:'sailor',look:outfit('sailor',seeded(169+i)),size:1})
    const p=offset(at,i?0:1.68,i?1.85:.28)
    who.put(p.x,at.y,p.z,-at.yaw+(i?0:1.4),state?.reload>now?'crouch':'gaze',g.clock+i,null)
   }
  }
 }
}
