import {from} from './plan.js'
import {hourOf} from './attend.js'

const {PI,abs,atan2,cos,sin,min,max,hypot}=Math
const clamp=t=>max(0,min(1,t))
const folk=['goodwife','sailor','maid','deckhand','captain','docker']
const parcels=[null,'handbasket',null,'bucket','books',null,'sack']
const walk={bucket:'pail',sack:'shoulder',crate:'crate',fishbasket:'cradle'}
const stand={crate:'bear',fishbasket:'bring'}
const counters={
 hotel:['read','books'],press:['tally','books'],store:['bear','bolts'],bank:['tally','books'],
 baker:['bring','basket'],books:['read','books'],tailor:['mend','netting'],fish:['tally','trout'],
 clock:['mend',null],inn:['sup','tankard'],chandler:['mend','netting'],smith:['hammer','hammer'],
 school:['read','books'],bath:['tend','bucket'],cooper:['caulk','mallet'],brewer:['sup','tankard'],
 lamp:['kindle','lantern'],sail:['mend','netting'],post:['tally','books'],flowers:['bring','basket']
}

// Keep the working end of the waterfront in the same coordinates as the
// survey. A station belongs to the plot that put its equipment there.
export function quayWatch(s,shops){
 const all=[]
 function post(id,as,job,x,y,z,a,plot,shift='day'){
  const seed=all.length+514
  const q={id,seed,as,job,x:s.x+x,y,z:s.z+z,a,plot,shift}
  all.push(q)
  return q
 }
 // Walk the three lengths of the street as one. The two streams take
 // opposite sides, with room at the ends to turn back in a semicircle.
 const road=s.streets.slice(23,26).map(r=>({...r,entry:0,exit:0}))
 // At a bend both lengths meet on the same bisector, even for someone
 // walking a couple of metres out from the middle of the road.
 for(let i=1;i<road.length;i++){
  const l=road[i-1],r=road[i]
  l.exit=(r.a-l.a)/2;r.entry=-l.exit
 }
 const length=road.reduce((d,r)=>d+r.length,0)
 for(const shift of ['day','rush','night']){
  const count=shift==='day'?42:shift==='rush'?9:6
  for(let j=0;j<count;j++){
   const k=shift==='night'?j+71:shift==='rush'?j+42:j
   const q=post('walk'+k,folk[k%folk.length],'walk',0,0,0,0,null,shift)
   q.road=road;q.length=length;q.lane=shift==='rush'?2.64:shift==='night'?1.12:.87+j%2*.93
   q.prop=shift==='night'?j%2?'lantern':null:parcels[k%parcels.length]
   q.speed=1.08+q.lane*.094;q.phase=(j+.14)/count
  }
 }
 for(const b of shops){
  const p=from(b,0,-1)
  const q=post(b.id,folk[b.seed%folk.length],'clerk',p.x-s.x,b.y,p.z-s.z,b.a+PI,b.plot,'inside')
  q.seed=b.seed;q.counter=counters[b.use]||counters.hotel
 }
 for(const t of s.terrace){
  const {index:i,x,end,plot}=t
  let j=0
  const at=(as,job,u,v,a=0,shift)=>post('walk'+i+'.'+j++,as,job,x+u,v<=-18?2.51:1.51,v,a,plot,shift)
  // The porter and the winchman keep opposite sides of the crane.
  if(i===1||i===6){
   at('docker','winch',1.27,end-2.68,PI/2)
   at('deckhand','signal',-1.38,end-1.83,PI)
  }
  if(i===3||i===11){
   at('sailor','net',-.82,-11.76)
   at('goodwife','net',.52,-13.19,PI)
  }
  if(i===4||i===9){
   at('goodwife',i===4?'fish':'sell',-.51,-18.32)
   at('maid','buy',.19,-20.48,PI+.24)
   at('sailor','queue',-1.14,-20.63,PI-.18)
  }
  if(i===0||i===5||i===8){
   at('captain','ledger',1.98,-14.64,PI/2)
   at('docker','stack',-.42,-13.64)
  }
  if(i===2||i===7||i===12){
   at('maid','court',.98,-19.28,-PI/2)
   at('sailor','woo',2.04,-19.3,PI/2)
  }
  if(i===0||i===6||i===10){
   at('docker','argue',-4.24,-19.31,-PI/2)
   at('captain','retort',-2.86,-19.16,PI/2)
  }
  if(i===5){
   at('lad','chase',0,-9.8)
   at('dog','run',0,-9.8)
  }
  if(i===2||i===4||i===7||i===10||i===12)at('deckhand','sweep',3.83,-14.55,PI)
  if(i===0||i===1||i===5||i===6)at('sailor','patrol',0,-19.24,0,'night')
  if(i===1||i===6)at('docker','watch',-1.98,end-1.5,PI,'night')
 }
 for(const [i,b] of s.quays.entries())if(b.boat&&!b.ferry&&b.z<0&&b.x<0){
  const side=i===9?1:-1
  const start=from(b,b.w*.19+side*2.32,2.21),mate=from(b,b.w*.19-side*.6,2.04)
  const q=post(b.id+'.carry','docker','unload',start.x,b.y+.01,start.z,b.a+PI,b.plot)
  q.prop=i%2?'crate':'fishbasket'
  q.length=start.z+14.71
  const rope=post(b.id+'.rope','sailor','rope',mate.x,b.y+.01,mate.z,b.a+PI,b.plot)
  rope.tie=from(b,b.w*.19-side*.6,4.09,.68)
 }
 return all
}

// Each trip has a pause to take the load, a loaded outward leg, a
// pause to lower it and an empty walk back. Nobody runs a local timer.
export function quayLife(q,time,out){
 const h=hourOf(time),dark=h<0||h>1570
 if(q.plot?.gone||q.shift!=='inside'&&(dark!==(q.shift==='night')||q.shift==='rush'&&h>=240&&(h<=975||h>=1280)))return false
 let {x,y,z,a,job}=q,run=time+q.seed*.79,clip='idle',prop=null
 const beat=run%16
 if(job==='walk'){
  const {lane,length,road}=q,turn=PI*lane,half=length+turn
  run=time*q.speed+q.phase*half*2
  const d=run%(half*2),side=d<half?1:-1
  let u=d%half
  const angle=max(0,u-length)/lane
  u=side===1?min(u,length):max(0,length-u)
  let r=road[0]
  for(let k=1;k<road.length&&u>r.length;k++){u-=r.length;r=road[k]}
  const v=side*lane*cos(angle)
  u+=side*lane*sin(angle)
  const bend=r.entry*clamp(1-u*.5)+r.exit*clamp(1-(r.length-u)*.5)
  u+=v*Math.tan(bend)
  x=r.x+cos(r.a)*u+sin(r.a)*v;z=r.z-sin(r.a)*u+cos(r.a)*v
  a=r.a+bend+(side===1?-PI/2:PI/2)+angle
  prop=q.prop;clip=walk[prop]||'walk'
 }else if(job==='unload'){
  const trip=q.length/1.18,span=trip+3.6,t=run%(span*2),back=t>=span,u=t%span
  z-=1.18*(back?max(0,trip-u):min(trip,u))
  if(u<trip){
   a=back?PI:0;clip=back?'walk':walk[q.prop];run*=1.18
   if(!back)prop=q.prop
  }else{
   const age=u-trip
   a=(back?PI:0)+PI*clamp((age-2.6)/1)
   if(back?age>1.72:age<1.72)prop=q.prop
   clip=age<2.6?'lift':prop?stand[prop]:'idle'
  }
 }else if(job==='run'||job==='chase'){
  // Around the stack, with the dog always a couple of strides ahead.
  const dog=job==='run',phase=(time-(dog?0:.87))*.81
  x+=4.08*cos(phase);z+=1.62*sin(phase)
  const dx=-4.08*sin(phase),dz=1.62*cos(phase)
  a=atan2(-dx,-dz);out.speed=.81*hypot(dx,dz)
  clip='run';run=time*2.46-.56*sin(phase*2)
 }else if(job==='patrol'||job==='sweep'){
  const sweep=job==='sweep',span=sweep?7:13,len=sweep?1.56:8.6
  const age=run%span,back=run%(2*span)>=span,at=clamp(age/len)
  if(sweep)z+=(back?1-at:at)*len
  else x+=(back?.5-at:at-.5)*len
  a=(sweep?PI:-PI/2)+(back?PI:0)+PI*clamp(age-span+1)
  clip=at<1?'walk':sweep?'sweep':'gaze';prop=sweep?'broom':'lantern'
 }else if(job==='clerk'){
  clip=beat<11?q.counter[0]:beat<14?'tally':'chat'
  if(beat<11)prop=q.counter[1]
 }else if(job==='net'){clip=beat<12?'mend':'hear';prop='netting'}
 else if(job==='winch')clip=beat<12?'wheel':'wave'
 else if(job==='signal')clip=beat<5?'wave':beat<11?'shout':'gaze'
 else if(job==='fish'||job==='sell'){clip=beat<11?'chat':'tally';prop=job==='fish'?'trout':null}
 else if(job==='buy'){clip=beat<9?'browse':'chat';prop='handbasket'}
 else if(job==='queue')clip=beat<10?'hear':'gaze'
 else if(job==='ledger'){clip=beat<13?'read':'tally';prop='books'}
 else if(job==='stack'){clip=beat<8?'lift':'bear';prop='crate'}
 else if(job==='rope')clip='heave'
 else if(job==='watch'){clip=beat<5?'wave':'idle';prop='lantern'}
 else if(job==='court'||job==='woo'){
  const shy=job==='court',turn=(time+abs(q.plot.x))%18
  clip=turn<6?shy?'hear':'chat':turn<11?shy?'chat':'hear':shy?'clap':'fiddle'
  if(clip==='fiddle')prop='fiddle'
 }else{
  const first=job==='argue',turn=(time+abs(q.plot.x))%14
  clip=turn<5?first?'shout':'hear':turn<9?first?'hear':'shout':first?'chat':'idle'
 }
 out.x=x;out.y=y;out.z=z;out.a=a;out.clip=clip;out.run=run;out.prop=prop
 return true
}
