import {block,from} from '../plan.js'

const {PI,atan2}=Math
const axis={x:0,z:0,a:0}
const floor=(b,x,z,w,d)=>({...from({...axis,a:b.a},x,z),a:b.a,w,d,y:0})

// Road 43 cuts across the station axis. Keep its grade and its line
// through the middle of the street, including the bend by the motor works.
export function stationStreet(origin,part,ledge,track,path){
 const street=[]
 const add=(p,w,d,a,kind,q=ledge)=>{
  const b=part(p,w,d,a)
  b.id='crown.front.'+street.length
  b.revision=4
  b.kind=kind
  b.q=q
  b.plot.shape[0].fall=1.8
  b.plot.clear[0].w=w+1
  b.plot.clear[0].d=d+2
  street.push(b)
  return b
 }
 const row=(frame,start,walk,kind,plan,q)=>{
  let x=start
  for(const [w,d,n,roof] of plan){
   const b=add(from(frame,x+w/2,-(d+walk)/2),w,d+walk,frame.a,kind,q)
   Object.assign(b,{n,roof,walk,h:1.2+n*3.34})
   const a={...axis,a:b.a}
   b.plot.solids.push(block(a,0,-walk/2,w-.16,d,b.h+2,-1))
   b.plot.floors.push(floor(b,0,d/2,w,walk))
   x+=w
  }
 }
 const at=(x,z,a=0)=>({...from(origin,x,z),a:origin.a+a})
 const road=at(0,70.51,-.13072)
 const opposite={...from(road,0,4.2),a:road.a+PI}
 // Leave the old motor works its yard and keep two alleys down to the lake.
 row(opposite,-42,3.9,'street',[[10,14,4,2],[8,13,3,1],[9,15,4,0],[31,21,5,3],[7,14,3,0],[8,13,4,1],[7,12,3,2]])
 row(opposite,-116,3.9,'street',[[15,16,4,1],[10,14,3,0],[8,13,3,2],[12,14,4,0],[9,14,3,1],[12,16,4,2]])
 // The short returns shelter the forecourt without closing off the platforms.
 row(at(-22,0,PI/2),-54,3.4,'court',[[10,13,4,1],[8,12,3,2],[10,14,3,0]])
 row(at(22,0,-PI/2),25,3.4,'court',[[9,13,3,0],[8,13,4,1],[12,14,4,2]])
 row(at(0,44),-118,3,'yard',[[16,15,3,2],[11,15,2,1],[13,15,3,1],[14,15,2,0],[11,14,3,2]])
 row(at(0,47),54,3,'yard',[[12,17,3,1],[14,18,3,0],[9,16,4,2],[13,17,3,1],[19,18,4,0]])
 // Both sides of the first climb follow the streetcar, with the wires
 // and rails still belonging to the original eight-metre right of way.
 const a=atan2(path[4].x-path[0].x,path[4].z-path[0].z)
 for(const side of [-1,1]){
  const p=from({...path[0],a},side*4.2,0)
  row({...p,a:a-side*PI/2},side>0?7:-40,2.7,'hill',[[11,11,3,0],[9,11,2,2],[13,12,3,1]],track[0])
 }
 const ramp=add(at(0,55.5),42,11,origin.a,'ramp')
 ramp.plot.floors.push(floor(ramp,0,0,12,11))
 for(const side of [-1,1])for(let i=0;i<9;i++)ramp.plot.floors.push(floor(ramp,side*13.5,(i-4)*11/9,15,11/9))
 // Keep the station doors and the centre of the carriage drive open.
 for(const [kind,x,z,w,d,a] of [
  ['cab',-9.3,45.7,2.1,5.8,PI],['cab',9.3,45.7,2.1,5.8,0],
  ['news',-11,36.4,3.6,2.6,0],['flowers',11,36.4,4.5,2.9,0],
  ['bags',4.6,36,1.3,2.4,-.3],['bags',-5,39,1.3,2.4,.48]
 ]){
  const b=add(at(x,z),w,d,origin.a+a,kind)
  b.stand=true
  b.plot.shape.length=0
  b.plot.solids.push(block({...axis,a:b.a},0,0,w,d,kind==='bags'?1.2:2.3))
 }
 return street
}

export function seatStreet(s,ground){
 for(const b of s.street){
  if(b.stand){b.y=b.plot.y=s.y;continue}
  const p=from(b,0,b.d/2)
  const y=b.y=b.plot.y=b.kind==='court'?s.y:ground(p.x,p.z)+.16
  const shape=b.plot.shape[0]
  shape.y=y-.19
  if(b.kind==='ramp'){
   const rise=s.y-y
   Object.assign(shape,{y:y+rise/2-.26,slope:-rise/b.d})
   b.plot.floors[0].y=rise
   b.plot.floors[0].to=0
   for(let i=1;i<=18;i++)b.plot.floors[i].y=rise*(8-(i-1)%9)/9
  }
 }
}
