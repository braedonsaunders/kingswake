import {block,from} from '../plan.js'

const {PI,hypot,atan2}=Math
// The high shelf south of the highway carries two streets. Keep the
// survey between the houses and follow it right down to the back lane.
export function schoolRoad(add){
 const plots=[]
 const lot=(key,kind,x,z,w,d,a=0)=>{
  const b=add(key,x,z,w,d,a)
  Object.assign(b,{kind,revision:8})
  plots.push(b)
  return b
 }
 let bends=0
 const lane=(taper,...points)=>{
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i]
   const b=lot('bend'+bends++,'lane',(x+u)/2,(z+v)/2,8,hypot(u-x,v-z),atan2(u-x,v-z))
   b.plot.shape.length=0
   if(taper&&i===points.length-1)b.taper=true
  }
 }
 lane(true,[-102,-5],[-103,23],[-107,50],[-105,75],[-102,101],[-103,129],[-108,151])
 lane(false,[-194,75],[-177,73],[-152,72],[-129,75],[-105,75],[-79,73],[-53,72],[-31,65],[-6,55],[16,53],[38,50],[63,47],[62,26])
 const house=(key,kind,x,z,w,d,a,h)=>{
  const b=lot(key,kind,x,z,w,d,a)
  b.h=h
  const o={x:0,z:0,a:b.a}
  b.plot.solids.push(block(o,0,0,w,d,h+6,-2))
  if(kind!=='shed'){
   const lip=from(o,0,1.16),end=d/2
   b.plot.r=hypot(w,d)/2+10
   Object.assign(b.plot.shape[0],lip,{d:d+2.32})
   b.plot.clear.push({...o,w:w+3,d:d+12},{...from(o,0,end+5),a:b.a,w:2.6,d:10})
   const span=kind==='home'?w*.36:2.1
   b.plot.floors.push({...o,...from(o,0,end+1.05),w:2*span+.54,d:2.1,y:.36})
   b.plot.floors.push({...o,...from(o,0,end+2.31),w:2.6,d:.46,y:.12})
   for(const side of [-1,1]){
    b.plot.solids.push(block(o,side*(w/4+.51),end+4.21,w/2-2.03,.12,2.67,-1.52))
    b.plot.solids.push(block(o,side*span,end+1.57,.2,.2,3.3))
   }
  }
  return b
 }
 // Two families share a veranda on the wider lots.
 const homes=[
  [-116,11,11,10],[-117,25,13,10],[-120,40,10,11],[-121,55,11,9],
  [-117,92,12,10],[-114,108,9,8],[-117,123,11,9],
  [-88,12,12,9],[-90,28,10,11],[-93,44,13,10],[-90,58,10,8],
  [-137,59,11,9],[-152,57,12,10],[-168,58,10,8],[-184,59,12,11],
  [-138,89,12,11],[-154,87,10,9],[-168,86,12,10],[-185,88,9,9],
  [-73,57,10,9],[-58,56,12,9],[-43,54,9,8]
 ]
 for(const [i,[x,z,w,d]] of homes.entries()){
  const a=(i<7?PI/2:i<11?-PI/2:i<15||i>18?0:PI)+[.049,-.087,.021,-.014][i%4]
  const b=house('home'+i,'home',x,z,w,d,a,[6.21,6.8,3.97,5.93,4.17][i%5])
  b.paint=i
 }
 const school=house('school','school',-68,95,26,14,PI+.035,8.4)
 const yard=lot('swings','playground',-48,89,10,10,.08)
 yard.q=school
 yard.plot.floors.push({x:0,z:0,a:yard.a,w:9.6,d:9.6,y:0})
 yard.plot.solids.push(block({x:0,z:0,a:yard.a},0,0,6.8,2.4,3.5))
 const chapel=house('chapel','chapel',-213,75,13,22,PI/2-.046,8.2)
 for(const [x,z,a] of [[-135,17,.12],[-135,41,-.15],[-195,36,-.31],[-187,102,.11],[-129,112,.21],[-88,116,-.32],[-45,97,.16],[-39,82,-.31]]){
  house('shed'+x+'-'+z,'shed',x,z,8,6,a,3.14)
 }
 for(const [x,z,w,d,a] of [[-166,23,47,42,-.067],[-164,131,67,38,.068],[-72,126,19,31,-.2]]){
  const b=lot('field'+x,'field',x,z,w,d,a)
  b.plot.shape.length=0
 }
 return {plots,school,chapel}
}
