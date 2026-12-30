import {windAt} from './navy.js'
import {DAY,weatherAt,frontAt} from './skies.js'
import {survey} from './seaSurvey.js'

const {sin,cos,tanh,atan2,exp,sqrt,floor,min,max,PI}=Math
const raw=survey instanceof Uint8Array?survey:Uint8Array.from(atob(survey),c=>c.charCodeAt(0)),cells=new Uint32Array(256*115)
let start=cells.length/8
for(let i=0;i<cells.length;i++)if(raw[i>>3]&1<<(i&7)){
 cells[i]=start
 start+=25
}
export const spacing=400
const limit=80/3.6,g=9.81
const mix=(a,b,t)=>a+(b-a)*t
const ramp=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}

// Share the fleet's gusts and the sky's prevailing southwesterly. The
// trough brings wind from the north behind it. This is the wind over
// the fetch, independent of the speed used to drive a ship's sails.
// Wave energy has a 21 minute e-folding time. Two game hours of
// history leave less than half a percent of the older energy.
const memory=.35,steps=20
function history(time){
 const past=[]
 for(let i=0;i<steps;i++){
  const age=i*.1,t=time-(age+.05)*DAY/24,wind=windAt(t)
  const day=(t%DAY+DAY)%DAY
  const breeze=ramp(230,310,day)*(1-ramp(1510,2210,day))
  const weight=(exp(-age/memory)-exp(-(age+.1)/memory))/(1-exp(-2/memory))
  past.push({t,weight,speed:breeze*(wind.speed-2),yaw:atan2(4.8,2.69)+.19*wind.yaw})
 }
 return (x,z)=>{
  let energy=0,east=0,north=0
  for(const w of past){
   const {storm}=weatherAt(w.t,x,z)
   const behind=ramp(.58,.94,-sin(frontAt(w.t,x,z).cycle))
   const speed=mix(mix(w.speed,11,behind),limit,storm)
   const yaw=mix(w.yaw,PI,behind)
   const power=w.weight*speed*speed
   energy+=power;east+=power*sin(yaw);north+=power*cos(yaw)
  }
  return {speed:sqrt(energy),yaw:atan2(east,north)}
 }
}

// Two twelve-bit soundings per three bytes, in order of downwind yaw.
function bearing(cell,i){
 const k=cell+1+((i&15)*3>>1)
 return (raw[k]|raw[k+1]<<8)>>((i&1)*4)
}

// Grid coordinates are signed and measured from the world origin.
// A texture and a single lookup evaluate exactly the same lattice.
export function seaGrid(time,weather){
 const wind=weather?()=>weather:history(time)
 const growth=weather?.hours==null?1:1-exp(-max(0,weather.hours)/memory)
 return (i,j)=>{
  const cell=i>=-128&&i<128?cells[i+128+(j+57)*256]:0
  const {speed,yaw}=wind(i*spacing,j*spacing)
  if(!cell||speed<=0||!growth)return {height:0,period:0,direction:yaw,speed}
  const dir=yaw*8/PI,n=floor(dir),f=dir-n
  const a=bearing(cell,n),b=bearing(cell,n+1)
  const fetch=5*mix((a&127)**2,(b&127)**2,f)
  const depth=mix((a>>7&31)**2,(b>>7&31)**2,f)/16
  // Shore Protection Manual, finite depth. Grow over the whole run
  // of water, then break on the local sounding as the bottom rises.
  const u=.71*min(speed,limit)**1.23,scale=u*u/g
  const h=tanh(.53*(depth/scale)**.75),p=tanh(.833*(depth/scale)**.375)
  const height=.283*scale*h*tanh(.00565*sqrt(fetch/scale)/h)*sqrt(growth)
  const period=7.54*u/g*p*tanh(.0379*(fetch/scale)**(1/3)/p)*growth**(1/3)
  return {height:min(height,.6*raw[cell]/4),period,direction:yaw,speed}
 }
}

// Seconds on the world clock. For a steady wind pass {speed,yaw} in
// m/s and clockwise radians downwind, with optional hours since calm.
// Height is significant crest to trough in metres, period in seconds.
export function seaAt(x,z,time,weather){
 const read=seaGrid(time,weather)
 const u=x/spacing,v=z/spacing,i=floor(u),j=floor(v)
 const a=read(i,j),b=read(i+1,j),c=read(i,j+1),d=read(i+1,j+1)
 const sample=f=>mix(mix(f(a),f(b),u-i),mix(f(c),f(d),u-i),v-j)
 return {height:sample(s=>s.height),period:sample(s=>s.period),
  direction:atan2(sample(s=>sin(s.direction)),sample(s=>cos(s.direction)))}
}
