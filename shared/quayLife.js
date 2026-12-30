import {from} from './plan.js'
import {hourOf} from './attend.js'

const {PI,abs,atan2,cos,sin,min,max,hypot}=Math
const clamp=t=>max(0,min(1,t))
// A child goes much faster along the long side of the oval than round
// the ends. Count the metres round a half lap once, then repeat it.
function oval(x,z){
 const d=[0],step=PI/64
 for(let i=0;i<64;i++){
  const u=(i+.5)*step
  d.push(d[i]+step*hypot(x*sin(u),z*cos(u)))
 }
 return u=>{
  const laps=Math.floor(u/PI),k=(u-laps*PI)/step,i=min(63,Math.floor(k))
  return laps*d[64]+d[i]+(k-i)*(d[i+1]-d[i])
 }
}
const wharfLap=oval(4.08,1.62),marketLap=[oval(3.02,1.28),oval(2.07,.65)]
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
// Only the picture needs this. Sample the distant pavement four times a
// second on the lake clock, so two arrivals see the same step on a slope.
export function pavement(q,p,t,chart,eye,low){
 const d=(p.x-eye.x)**2+(p.z-eye.z)**2
 if(d>(low?84:145)**2)return false
 if(d<64){p.y=undefined;return true}
 const phase=q.seed%13/13,start=(Math.floor(t*4+phase)-phase)/4
 if(q.chart!==chart||q.start!==start){
  const at=q.point??={}
  q.y0=q.chart===chart&&start===q.end?q.y1:quayLife(q,start,at)?chart.height(at.x,at.z):chart.height(p.x,p.z)
  q.chart=chart;q.start=start;q.end=start+.25
  q.y1=quayLife(q,q.end,at)?chart.height(at.x,at.z):q.y0
 }
 p.y=q.y0+(q.y1-q.y0)*(t-start)*4+.065
 return true
}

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
  clip='run';run=wharfLap(phase)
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

// The four clear ways across the market are reserved for the promenade.
// Keep trade in the bays between them and the meeting in the middle.
export function marketWatch(square){
 const all=[]
 function add(as,job,x,z,a,i=0){
  const k=all.length
  all.push({as,job,x,z,a,i,seed:7301+k*173,id:'market'+k,pose:{}})
 }
 for(const [i,{x,z}] of square.stalls.entries()){
  const side=Math.sign(x)
  add(['goodwife','merchant','sailor','cook','deckhand','maid','docker','goodwife'][i],'vendor',side*8.72,z,side*PI/2,i)
  const pair=i!==3&&i!==6
  add(folk[(i+2)%6],'shop',side*5.25,z+(pair?-.78:i===3?-1.53:0),-side*PI/2,i)
  if(pair)add(folk[(i+5)%6],'queue',side*5.18,z+.81,-side*PI/2,i)
 }
 add('merchant','speech',0,5.5,0)
 for(const [i,[x,z]] of [[-1.7,2.4],[-.5,3.26],[.72,3.13],[1.84,2.3],[-.67,1.66],[.66,1.55],[2.88,3.62]].entries()){
  add(['docker','maid','captain','sailor','goodwife','clerk','crone'][i],'debate',x,z,atan2(x,z-5.5),i)
 }
 add('guard','police',3.81,12,-PI/2)
 add('lad','chase',0,12,0)
 add('lass','chase',0,12,0,1)
 add('cub','lookout',-2.42,9.62,PI)
 add('dog','thief',0,12,0)
 return all
}

export function marketLife(q,time,p){
 const h=hourOf(time)
 if(h<100||h>=1320)return false
 const {job,i}=q,debate=time%24,raid=time%20
 let {x,z,a}=q,clip='idle',prop=null,run=time+q.seed*.13
 if(job==='vendor'||job==='shop'||job==='queue'){
  const sale=(time+i*5.9)%18
  const alarm=i===3&&raid>3.8&&raid<9
  if(job==='vendor'){
   const along=clamp(min(sale-5,16-sale)*.78)
   z+=(along-.5)*1.34
   if(alarm){clip='shout';a+=.32}
   else if(along>0&&along<1){clip='walk';a=sale<10?PI:0;run=1.34*(sale<10?along:1-along)}
   else if(sale<5||sale>16)clip='tally'
   else{
    clip=i===2?'chat':i===6?'browse':i%2?'tend':'bring'
    prop=i===2?'trout':i===6?'pitcher':i%2?null:'basket'
   }
  }else if(alarm){clip='wave';a=PI-.31}
  else if(job==='queue'){
   clip=sale<7?'hear':sale<12?'chat':'browse'
   if(i%2)prop='handbasket'
  }else{
   clip=sale<3?'chat':sale<8?'browse':'hear'
   if(i%3===1)prop='handbasket'
  }
 }else if(job==='speech'){
  // He waits for a cheer. The same two men always beat him to it.
  clip=debate<7?'chat':debate<10?'hear':debate<17?'shout':debate<20?'hear':'wave'
  a=.46*sin(time*.78)
 }else if(job==='debate'){
  const cut=debate>=7&&debate<10?0:debate>=17&&debate<20?3:-1
  if(cut===i)clip='shout'
  else if(cut>=0){
   a=atan2(x-(cut===0?-1.7:1.84),z-2.36)
   clip=i===4?'clap':'hear'
  }else clip=debate>20+i*.35?i%3?'clap':'cheer':i===6?'gaze':'hear'
 }else if(job==='police'){
  // Turns to inspect the stall only after the dog has gone.
  clip=raid<8?'sup':raid<14?'gaze':'tally'
  a+=PI*clamp(min(raid-8,17-raid))
  prop='tankard'
 }else if(job==='lookout'){
  clip=raid<4?'hear':raid<9?'wave':'clap'
  a=PI+.73*sin(time*.65)
 }else{
  // A dash out from the butcher, a meal behind the constable, then a
  // slow return along the back of the same aisle. Children follow.
  const dog=job==='thief',age=(raid+20-(dog?0:1.12+i*1.18))%20
  const flee=clamp((age-4)/3.75),creep=clamp((age-11)/7)
  const u=PI*(flee+creep),radius=dog?4.01:i?2.07:3.02,depth=dog?1.41:i?.65:1.28
  x=-1.2-radius*cos(u);z+=depth*sin(u)
  const moving=flee>0&&flee<1||creep>0&&creep<1
  a=moving?atan2(-radius*sin(u),-depth*cos(u)):flee===1&&creep===0?-PI/2:PI/2
  p.speed=moving?PI*hypot(radius*sin(u),depth*cos(u))/(age<10?3.75:7):0
  p.links=age<4?0:age<8.9?4:age<9.46?3:age<10?2:age<10.52?1:0
  p.eating=age>=7.75&&age<11
  if(!dog){
   if(moving){
    clip=age<10?'run':'walk'
    run=marketLap[i](u)
   }else{
    clip=age<4?'hear':age<11?'shout':'chat'
   }
  }
 }
 p.x=x;p.z=z;p.a=a;p.clip=clip;p.prop=prop;p.run=run
 return true
}
