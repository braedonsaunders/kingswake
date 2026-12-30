import {Vector4} from 'three/webgpu'
import {seeded} from '../../shared/rules.js'

const {PI,exp,sin,cos,sqrt,tanh,min,max,hypot}=Math,tau=2*PI
const ease=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}

// The long band has no repeat distance. Take one direction and frequency
// from each strip of the spectrum and give its phase to both ship and lake.
// The shorter FFT waves already account for part of the measured height.
export function components(sea,shortHeight,quality){
 const count={low:10,balanced:16,high:24}[quality]
 const rng=seeded(7971),depth=max(.6,sea.depth),peak=tau/max(1.62,sea.period)
 const last=sqrt(9.81*tau/3.01*tanh(depth*tau/3.01))
 const start=min(peak*.69,last*.79)
 let variance=0
 const waves=[]
 for(let i=0;i<count;i++){
  const omega=start*(last/start)**((i+.15+rng()*.7)/count),f=omega/peak
  const gain=exp(-.5*((f-1)/(f<1?.07:.09))**2)
  const r=omega*sqrt(depth/9.81),tma=r<1?.5*r*r:r<2?1-.5*(2-r)**2:1
  const power=f**-4*exp(-1.25/f**4)*3.3**gain*tma
  let k=omega**2/9.81
  for(let j=0;j<6;j++){
   const a=tanh(k*depth)
   k-=(k*a-omega**2/9.81)/(a+k*depth*(1-a*a))
  }
  const angle=sea.direction+(rng()+rng()+rng()-1.5)*(.55+.3*min(1,f-1))
  const q=new Vector4(k*sin(angle),-k*cos(angle),0,sqrt(power))
  waves.push({q,k,omega,phase:rng()*tau})
  variance+=.5*power*(1+.09**2)
 }
 const scale=sqrt(max(0,sea.height**2-shortHeight**2)/max(1e-12,variance))/4
 for(const {q} of waves)q.w*=scale
 return waves
}

export function trainAt(sea,shortHeight,quality,field,eyeX,eyeZ){
 const waves=components(sea,shortHeight,quality),train=waves.map(w=>w.q)
 function update(t){
  for(const {q,phase,omega} of waves)q.z=(phase-omega*t)%tau
 }
 function sample(x,z){
  const gain=min(2,field.sample(eyeX+x,eyeZ+z).height/max(.001,sea.height))
  const r=hypot(x,z)
  let height=0
  for(const {q,k} of waves){
   const s=sin(q.x*x+q.y*z+q.z)
   height+=q.w*(1-ease(64,235,r*k))*(s+.09*(2*s*s-1))
  }
  return height*gain
 }
 return {train,update,sample,wave:(x,z)=>sample(x-eyeX,z-eyeZ)}
}
