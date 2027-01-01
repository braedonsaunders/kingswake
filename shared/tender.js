import {townAt} from './lakeside.js'
import {threats} from './hunt.js'

// The hunter can pick a target between the first stroke and the last.
// Give the camera back at the warning, before the blow lands.
export function landingThreat(province,id){
 const after=e=>e.hp>0&&e.target===id
 return threats(province).some(after)||!!province?.enemies?.some(e=>!e.calm&&!e.surrendered&&after(e))
}

// The skiff starts clear of the gunwale and noses up short of dry land.
// Keep the two endpoints identical in either direction.
export function rowCourse(chart,s,shore,hull){
 const {sin,cos,hypot,atan2,min,max}=Math
 const d=hypot(shore.x-s.x,shore.z-s.z)
 if(d<4||d>75)return null
 const side=(shore.x-s.x)*cos(s.yaw)+(shore.z-s.z)*sin(s.yaw)<0?-1:1
 const off=side*(hull.B/2+2.6)
 const x=s.x+cos(s.yaw)*off,z=s.z+sin(s.yaw)*off
 const a=atan2(shore.x-x,z-shore.z),D=hypot(shore.x-x,shore.z-z)
 const at=u=>({x:x+u*sin(a),z:z-u*cos(a)})
 let end=D
 for(let i=0;i<D;i+=.5){
  const p=at(i)
  const town=chart.nearest&&townAt(chart,p.x,p.z)
  if(!chart.water(p.x,p.z)||town&&town.ground(p.x,p.z)>0){end=i;break}
 }
 // A headland between the two beaches is not a shortcut across land.
 // Leave the ordinary transfer available in tight or obstructed water.
 if(end<3||end<D-4)return null
 return {at,yaw:a,run:end-2.15,seconds:2.5+min(2.8,max(1.1,end/14)),height:min(3,hull.H+.38)}
}
