import {bearing,draught,offset,plot,range,specs,wrap} from './navy.js'
import {mooring} from './harbours.js'
import {holdAt,manages} from './stores.js'
const {sin,cos,PI,min,max,atan2}=Math
export const ours=(v,p)=>v.berths?.filter(s=>s.owner===p.id)||[]
export const controlsPier=(v,p,b)=>manages(holdAt(v,b.x,b.z),p)
export const berthKey=s=>s.waiting||s.eta?s.id:s.second&&s.port==='west'?'west.second':s.port
export const berthSize=s=>s.L<=16?'Small':s.L<=26?'Medium':'Large'
export const floatable=(chart,q,h)=>{
 if(!(chart.height(q.x,q.z)<=-draught(h)))return false
 for(const l of [-.46,-.24,0,.24,.46])for(const b of [-1,1]){
  const p=offset(q,b*h.B*(Math.abs(l)>.4?.18:.46),l*h.L)
  if(!(chart.height(p.x,p.z)<-.6))return false
 }
 return true
}
export function fitsPier(chart,port,s){
 const h=specs(s)
 return (!port.own||h.L<=(port.own.span||40))&&floatable(chart,mooring(port,s,chart),h)
}
// Choose the closest place where bow, keel and stern fit, broadside to
// the swimmer. Look beyond a beach or headland for somebody on land.
export function rendezvous(chart,s,q,free=()=>true){
 const h=specs(s),beam=h.B/2+1.4,first=atan2(s.z-q.z,s.x-q.x)
 for(let r=beam;r<=2200;r+=r<14?2:r<80?6:r<260?16:60){
  for(let i=0;i<32;i++){
   const a=first+i*2.4,x=q.x+cos(a)*r,z=q.z+sin(a)*r
   if(chart.height(x,z)>-draught(h))continue
   for(const dy of [0,PI/5,-PI/5,PI/2]){
    const to={x,z,yaw:a+dy}
    if(floatable(chart,to,h)&&free(to))return to
   }
  }
 }
}
// The crew can make fast passage in open water. The final approach
// always takes several seconds and slows to a stop alongside.
export function passage(chart,s,to,time){
 const points=[{x:s.x,z:s.z}],h=specs(s),path=plot(chart,s,to,h)
 if(!path.length)return null
 let length=0
 for(const b of path){
  const a=points.at(-1),n=range(a,b)
  if(n<.001)continue
  const yaw=bearing(a,b)
  for(let j=0;j<n;j+=3){
   const p=offset({x:a.x,z:a.z,yaw},0,-j)
   if(!floatable(chart,{...p,yaw},h))return null
  }
  length+=n;points.push({x:b.x,z:b.z,yaw,end:length})
 }
 if(!length)return null
 const secs=min(120,8+length/17+Math.sqrt(length)*.34),tip=min(length*.42,84),slow=min(secs*.4,tip/8)
 return {points,length,tip,slow,secs,at:time,start:s.yaw,yaw:to.yaw,port:to.port}
}
export function delivery(r,time){
 const t=min(r.secs,max(0,time-r.at)),left=r.secs-t
 const edge=u=>r.tip*(u/r.slow)**2
 const d=t<r.slow?edge(t):left<r.slow?r.length-edge(left):r.tip+(t-r.slow)*(r.length-2*r.tip)/(r.secs-2*r.slow)
 let i=1
 while(i<r.points.length-1&&r.points[i].end<d)i++
 const a=r.points[i-1],b=r.points[i],k=min(1,(d-(a.end||0))/(b.end-(a.end||0)))
 let yaw=b.yaw
 if(i===1)yaw+=wrap(r.start-yaw)*max(0,1-t/3)
 if(i===r.points.length-1)yaw+=wrap(r.yaw-yaw)*max(0,1-left/4)
 return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,yaw}
}
