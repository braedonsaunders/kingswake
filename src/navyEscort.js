import {bearing,offset,range,sailing,wrap} from '../shared/navy.js'
import {tender} from './boatwright.js'
import {registerDeckHull,unregisterDeckHull} from './deckPeople.js'

// Render only the embarked convoy. Its progress belongs to the realm's
// courier record. The player ship's actual track takes the flotilla around
// islands even during a compressed crossing.
export function flotilla(scene,chart,wave,g){
 const boats=[],path=[]
 let leg,previous
 function reset(){
  for(let i=0;i<boats.length;i++){
   unregisterDeckHull(g,'tender:'+i)
   boats[i]?.dispose()
  }
  boats.length=path.length=0
  previous=leg=null
 }
 function update(s,escort,time,dt,worldTime,day){
  if(leg!==escort?.leg||previous&&range(s,previous)>160)reset()
  leg=escort?.leg
  if(!escort)return []
  const spacing=range(path[0]||s,s)
  if(!path.length||spacing>1.2){
   path.unshift({x:s.x,z:s.z,yaw:s.yaw})
   if(path.length>115)path.length=115
  }
  previous=s
  const trail=[s,...path],ins=[],wind=sailing(s,worldTime)
  let step=1,dist=0
  for(let i=0;i<4;i++){
   if(!boats[i]){
    boats[i]=tender(i)
    scene.add(boats[i].root)
   }
   const boat=boats[i],distance=32+i*17
   while(step<trail.length&&dist+range(trail[step-1],trail[step])<distance){
    dist+=range(trail[step-1],trail[step]);step++
   }
   const a=trail[step-1],b=trail[step]
   let p
   if(b){
    const k=(distance-dist)/range(a,b)
    p={x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,yaw:bearing(b,a)}
   }else p={...offset(a,0,distance-dist),yaw:a.yaw}
   const toward=boat.yaw??p.yaw
   p.yaw=boat.yaw=toward+wrap(p.yaw-toward)*(1-Math.exp(-dt*6))
   const station=(i%2?1:-1)*(7+i*3.6)
   let q=p
   const safe=p=>chart.height(p.x,p.z)<-1
   for(const d of [station,station*.5]){
    const point=offset(p,d,0)
    if(safe(point)){q=point;break}
   }
   const clear=safe(q)&&range(q,s)>16&&ins.every(other=>range(q,other)>10)
   boat.root.visible=clear
   if(!clear)continue
   const pose={id:'escort-'+i,...q,yaw:p.yaw,speed:s.speed,length:9.6,beam:2.42}
   boat.place(pose,time,wave,wind.trim,s.canvas,day)
   registerDeckHull(g,'tender:'+i,{root:boat.root,index:i,x:pose.x,z:pose.z,yaw:pose.yaw})
   ins.push(pose)
  }
  return ins
 }
 return {update,reset}
}
