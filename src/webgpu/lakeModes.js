import {seeded} from '../../shared/rules.js'
import {windAt} from '../../shared/navy.js'

const {PI,cos,sin,sqrt,exp,log,floor,round,max,min,hypot}=Math,tau=2*PI
export const bands=[
 {span:337,long:200,short:13,peak:31,count:260,height:1.6,chop:2.58},
 // In flight the middle band carries most of the visible slope.
 // Fit more crests before the tile repeats, with over two samples
 // per 3 m wave even on the 128-wide grid.
 {span:181,long:13,short:3,peak:8,count:196,height:.49,chop:1.85},
 {span:17,long:3,short:.61,peak:1.74,count:1280,height:.081,chop:1.43},
 {span:3.7,long:.61,short:.095,peak:.31,count:2700,height:.018,chop:1.21}
]
export const rate=k=>sqrt(9.81*k)
const ease=(x,a,b)=>{const s=max(0,min(1,(x-a)/(b-a)));return s*s*(3-2*s)}
export const significant=h=>min(1.85,h*(1+.28*ease(h,.54,1.48)))
export function gains(height,period,out){
 // In a gale keep the short, steep train running over the longer seas.
 // Take its energy out of the swell so the forecast height stays put.
 const h=significant(height),mid=min(.56,h*(.96-.76*ease(period,1.7,4.6)+.11*ease(h,1,1.65)))
 out[0]=sqrt(max(0,h*h-mid*mid))/bands[0].height
 out[1]=mid/bands[1].height
 out[2]=min(1,h*1.12)
 out[3]=min(1,h*6.5)
 return out
}

// Wind changes the energy in a cell, never its direction or its phase.
// Keep a sparse, stratified long spectrum so the hull can sum it directly.
// The two shorter bands contribute at most 21 mm rms together.
export function modes(){
 const rng=seeded(201905)
 return bands.map(({span,long,short,peak,count},band)=>{
  const seen=new Set(),list=[]
  for(let i=0;i<count;i++){
   const angle=i*2.399963229728653,k=span/long*(long/short)**rng()
   const x=round(k*sin(angle)),z=-round(k*cos(angle)),r=hypot(x,z),length=span/r
   if(length<short||length>=long||seen.has(x+z*256))continue
   seen.add(x+z*256)
   const dk=tau/span,omega=rate(r*dk),ratio=sqrt(peak/length)
   // Equal intervals of log frequency. The short tail in each interval
   // falls as the fourth power, with a broad peak in the long band.
   // Bound the energy of any one cell in the sparse train. An
   // unusually large draw here would repeat an entire rank of waves.
   const energy=.36+.64*min(2.1,-log(max(.0001,rng())))
   const weight=sqrt(energy*exp(-1.25/ratio**4))/ratio**2
   list.push({x,z,kx:x*dk,kz:z*dk,nx:x/r,nz:z/r,phase:tau*rng(),omega,weight,band})
  }
  return list
 })
}
export const interval=8
export function weather(time){
 const start=floor(time/interval)*interval
 const a=windAt(start),b=windAt(start+interval)
 const f=ease(time-start,0,interval)
 return {start,a:a.yaw,b:b.yaw,f,speed:a.speed+(b.speed-a.speed)*f,yaw:a.yaw+(b.yaw-a.yaw)*f}
}
function spread(list,angle,key,height){
 const focus=[3.8,2.1,2.2,2.3][list[0].band]
 const u=sin(angle),v=-cos(angle)
 let energy=0
 for(const w of list){
  const a=max(0,w.nx*u+w.nz*v)**focus*w.weight
  w[key]=a
  energy+=a*a
 }
 const gain=height/sqrt(8*energy)
 for(const w of list)w[key]*=gain
}
export function rebuild(layers,wind,data,n){
 for(const [i,list] of layers.entries()){
  spread(list,wind.a,'a',bands[i].height)
  spread(list,wind.b,'b',bands[i].height)
  for(const w of list){
   w.offset=(w.phase-wind.start*w.omega)%tau
   if(data){
    const j=4*((i*n+(w.z+n)%n)*n+(w.x+n)%n)
    data[j]=w.a*.5;data[j+1]=w.offset;data[j+2]=w.omega;data[j+3]=w.b*.5
   }
  }
 }
}

// A large fleet and a few oar puddles can ask for hundreds of heights
// per frame. Interpolate one turn to keep the error below a millionth
// without reducing a large world angle for every sine on every probe.
const cycle=4096,scale=cycle/tau
const sine=Float64Array.from({length:cycle+1},(_,i)=>sin(i/scale))
function harmonic(turn){
 const whole=floor(turn),i=whole&(cycle-1)
 return sine[i]+(turn-whole)*(sine[i+1]-sine[i])
}

// Invert horizontal displacement before asking for the height. The
// Fourier coordinate follows the water, the keel stays at its world point.
export function probes(layers){
 const active=[],gain=new Float64Array(4)
 const n=layers[0].length+layers[1].length
 const turns=new Float64Array(n),amplitudes=new Float64Array(n)
 let last
 function update(time,wind){
  if(last!==wind.start){
   last=wind.start;active.length=0
   for(let i=0;i<2;i++)for(const w of layers[i]){
    if(max(w.a,w.b)>.00023)active.push(w)
   }
  }
  for(const w of active){
   w.amp=w.a+(w.b-w.a)*wind.f
   w.angle=w.offset-w.omega*(time-wind.start)
  }
 }
 function sample(x,z,age,height,period){
  gains(height,period,gain)
  // The three guesses differ by the displacement only. Keep the
  // phase under the keel for both corrections.
  let dx=0,dz=0
  for(let i=0;i<active.length;i++){
   const w=active[i],a=amplitudes[i]=gain[w.band]*w.amp
   const turn=turns[i]=w.kx*x+w.kz*z+w.angle-w.omega*age
   const shift=bands[w.band].chop*a*harmonic(turn*scale)
   dx+=w.nx*shift;dz+=w.nz*shift
  }
  let u=0,v=0
  for(let i=0;i<active.length;i++){
   const w=active[i],turn=turns[i]+w.kx*dx+w.kz*dz
   const shift=bands[w.band].chop*amplitudes[i]*harmonic(turn*scale)
   u+=w.nx*shift;v+=w.nz*shift
  }
  let h=0
  for(let i=0;i<active.length;i++){
   const w=active[i],turn=turns[i]+w.kx*u+w.kz*v
   h+=amplitudes[i]*harmonic(turn*scale+cycle/4)
  }
  return h
 }
 return {update,sample}
}
