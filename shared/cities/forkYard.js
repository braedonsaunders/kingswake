import {from,block} from '../plan.js'

// Behind the tin roofs each family gets one long strip. Leave a
// break in the back lane at each end to reach the road with a cart.
export function outskirts(add,market,works){
 const plots=[]
 const lot=(key,x,z,w,d,a=0)=>{
  const b=add(key,x,z,w,d,a)
  b.revision=7
  plots.push(b)
  return b
 }
 const axis=b=>({x:0,z:0,a:b.a})
 for(let j=0;j<12;j++){
  const x=-64+j*10.76,z=34+1.73*Math.sin(j*2.37)
  const b=lot('allotment'+j,x,z,10.27,11.16,.063*Math.sin(j*1.79))
  b.kind='garden';b.shed=j%2?2.06:-2.06
  const f=axis(b)
  b.plot.floors.push({...f,w:b.w,d:b.d,y:0})
  const hut={...from(f,b.shed,3.23),a:b.a+.085*b.shed}
  b.plot.solids.push(block(hut,0,0,3.29,2.61,2.7,-.35),block(f,0,5.31,9.6,.12,1.18))
  for(const side of [-1,1])b.plot.solids.push(block(f,4.74*side,0,.12,10.7,1.1),block(f,side*3.26,-5.3,2.86,.1,1.03))
 }
 for(const [x,z,w,d] of [[-65,-33,14,15],[-58,-49,8,13],[70,17,11,16],[-64,-62,11,10]]){
  const b=lot('shop-yard'+x,x,z,w,d,.14*Math.sin(x))
  b.kind='shed'
  b.plot.solids.push(block(axis(b),0,-d*.15,w*.84,d*.62,6,-1))
 }
 const yard=lot('wagons',63,-44,20,31,-.052)
 yard.kind='yard'
 yard.teams=[]
 const f=axis(yard)
 yard.plot.floors.push({...f,w:yard.w,d:yard.d,y:0})
 for(let i=0;i<5;i++){
  const x=i%2?4.63:5.24,z=(i-2)*5.1,a=-1.32+.29*Math.sin(i*3.75)
  yard.teams.push({x,z,a})
  yard.plot.solids.push(block({...from(f,x,z),a:f.a+a},0,0,2.33,4.63,2.2))
 }
 // Turn the shopfronts to follow the long eave. A claim under the
 // market keeps the whole connecting street clear as well.
 const edge={x:19.5,z:-37.5,a:-Math.atan2(39,51)}
 const second=[]
 let u=-19
 for(const [bay,w,d,n,roof] of [[15,8.5,9,4,1],[20,7.8,11,2,2],[22,11,12,3,0],[24,8,9,5,2],[28,9,10,3,1]]){
  const walk=3.6,step=3.34,x=u+w/2,{x:X,z:Z}=from(edge,x,-(8+(d+walk)/2))
  const b=lot('return'+bay,X,Z,w,d+walk,edge.a)
  Object.assign(b,{bay,n,roof,step,walk,h:4.38+step*(n-1),kind:'street',fork:true,q:market})
  if(bay===15||bay===28)b.ends=[bay===15?-1:1]
  b.plot.floors.push({...from(axis(b),0,d/2),a:b.a,w,d:walk,y:0})
  b.plot.solids.push(block(axis(b),0,-walk/2,w-.16,d,b.h+3,-1))
  second.push(b)
  u+=w
 }
 // The works has a private stretch of level track. Its fence runs
 // past the buffers, leaving the public lanes outside the shunting yard.
 const siding=lot('siding',-25,-76,94,10)
 siding.kind='siding';siding.q=works
 const rail=axis(siding)
 siding.plot.solids.push(block(rail,0,0,94,10,9,-5))
 const lanes=[]
 for(const [key,x,z,w,d] of [['east',83,0,42,14],['west',-87,-2,38,18],['back',-6,26,126,6]]){
  const b=lot('lane-'+key,x,z,w,d)
  b.plot.shape.length=0
  b.kind='lane';b.edge=key
  lanes.push(b)
 }
 return {second,siding,yard,plots,lanes}
}
