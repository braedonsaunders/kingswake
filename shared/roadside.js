// Placement tools use the same centrelines and bridge exclusions as play.
// Side is relative to increasing distance along the survey line.
import {spans,track,roadLines,toRoad} from './roads.js'
import {reserveAt} from './reserves.js'

const {hypot,ceil,atan2}=Math
export function nearestRoad(x,z,reach=200){
 const p=toRoad(x,z,reach)
 if(!p)return null
 const side=Math.sign(p.tx*(z-p.z)-p.tz*(x-p.x))
 return {...p,class:roadLines[p.road].class,side,width:p.r*2}
}

// occupied is a list of exclusion circles in world metres. Supply both
// lakes' builds and claims, as well as any plots already allocated.
export function* freePlots(chart,x,z,{reach=500,radius=15,setback=5,step=20,occupied=[],rise=2,classes}={}){
 if(!(step>0&&radius>0&&reach>0))throw RangeError('Expected positive distances')
 for(const s of spans(x,z,reach+radius+setback+5)){
  const kind=roadLines[s.road].class
  if(!s.on||s.bridge||classes&&!classes.includes(kind))continue
  for(let at=ceil(s.at/step)*step;at<s.at+s.long;at+=step){
   const tx=s.dx/s.long,tz=s.dz/s.long,u=s.u+(at-s.at)*tx,v=s.v+(at-s.at)*tz
   for(const side of [-1,1]){
    const d=(radius+setback+s.r)*side,X=u-tz*d,Z=v+tx*d
    if(hypot(x-X,z-Z)>reach||hypot(X+35400,Z-4946)<radius+200||reserveAt(X,Z))continue
    if(occupied.some(q=>hypot(X-q.x,Z-q.z)<radius+q.r))continue
    if([...spans(X,Z,radius+6)].some(b=>{
     const a=X-b.u,c=Z-b.v,t=Math.min(1,Math.max(0,(a*b.dx+c*b.dz)/b.rr))
     return hypot(a-t*b.dx,c-t*b.dz)<radius+b.r+1
    }))continue
    const y=chart.height(X,Z)
    let ok=true
    for(let i=-radius;i<=radius&&ok;i+=radius/3)for(let j=-radius;j<=radius;j+=radius/3){
     const a=X+i,b=Z+j,h=chart.height(a,b)
     if(reserveAt(a,b)||h<(chart.still(a,b)??0)+.45||Math.abs(h-y)>rise||track(a,b,1)){ok=false;break}
    }
    if(ok)yield {x:X,y,z:Z,yaw:atan2(tz*side,-tx*side),side,class:kind,road:s.road,at,rx:u,rz:v}
   }
  }
 }
}
