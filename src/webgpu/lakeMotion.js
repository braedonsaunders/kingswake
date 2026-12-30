import * as T from 'three/webgpu'
import {seaField} from './waterSea.js'
import {components} from './lakeTrain.js'
import {bands} from './lakeSpectrum.js'

const {sin,cos,PI,hypot,min,max,exp}=Math,tau=2*PI
const {smoothstep,lerp}=T.MathUtils

// Follow the eye without dragging either spectrum along with it. Rotate
// about the last eye position as the wind veers, never about the map origin.
export function lakeMotion(chart,quality,u,fft){
 const field=seaField(),axes=bands.slice(0,fft.count).map(()=>new T.Vector4())
 const waves=components({height:1,period:3,depth:5,direction:0},0,quality)
 const rates=waves.map(w=>w.omega)
 Object.assign(u,{
  train:{value:waves.map(w=>w.q)},rates:{value:rates},seaMap:{value:field.map},seaWindow:{value:field.window},
  spectrum:{value:fft.texture},axes:{value:axes},seaPower:{value:0},sets:{value:0},swash:{value:new T.Vector4()}
 })
 let last=-Infinity,cx=0,cz=0,clock,phase=0,sets=0,sea,goal,angle=0
 function update(camera,t,world,first=false){
  const {x,z}=camera.position,dx=x-cx,dz=z-cz
  const jump=clock==null||hypot(dx,dz)>180||Math.abs(t-clock)>2||Math.abs(world-last)>5
  const dt=jump?0:t-clock,blend=jump?1:1-exp(-Math.abs(dt)*.65)
  if(jump||Math.abs(world-last)>.5||Math.abs(x-sea.x)+Math.abs(z-sea.z)>16){
   last=world
   field.update(x,z,last,undefined,first)
   sea=field.sample(x,z)
   sea.x=x;sea.z=z
   sea.depth=max(1.25,chart.sounding?.(x,z)||-chart.height(x,z))
   // In a developed sea the most energetic crests are further apart
   // than the mean crossing period. Keep short, steep chop in the bays.
   sea.period*=1+.115*smoothstep(sea.height,.69,1.6)
   // Normalize to a metre. Each vertex and each hull sample supplies
   // its own significant height, including in the lee of an island.
   const short=min(.44,fft.shortHeight/max(.001,sea.height))
   goal=components({...sea,height:1},short,quality)
  }else field.update(x,z,last,undefined,first)
  angle=jump?sea.direction:angle+Math.atan2(sin(sea.direction-angle),cos(sea.direction-angle))*blend
  u.wind.value.set(sin(angle),-cos(angle))
  // A short steep sea in a squall spills even at half a metre.
  const steep=.64*sea.height/max(1,sea.period)**2
  const spill=smoothstep(steep,.027,.062)*smoothstep(sea.height,.13,.46)*u.storm.value
  u.seaPower.value=lerp(u.seaPower.value,max(min(1,sea.height/1.15),spill),blend)
  for(let i=0;i<waves.length;i++){
   const w=waves[i],q=w.q,b=goal[i]
   const moved=q.z+q.x*dx+q.y*dz-w.omega*dt
   q.lerp(b.q,blend)
   w.k=hypot(q.x,q.y)
   rates[i]=w.omega=lerp(w.omega,b.omega,blend)
   q.z=(jump?q.x*x+q.y*z+w.phase-t*w.omega:moved)%tau
  }
  const omega=tau/max(1.6,sea.period)
  phase=(jump?t*omega:phase+dt*omega)%tau
  sets=(jump?t*omega*.217:sets+dt*omega*.217)%tau
  u.sets.value=sets
  // Reduce both shore phases before sending them to the GPU. The
  // 2.4 harmonic and its fundamental meet again every five turns.
  u.swash.value.set(phase,omega,(x*.13+z*.21)%(tau*5),(x*.72-z*.46)%tau)
  for(let i=0;i<axes.length;i++){
   const {span,turn}=bands[i],a=axes[i],s=sin(turn+angle),c=cos(turn+angle)
   const px=jump?x*c+z*s:a.z*span+dx*a.x+dz*a.y
   const pz=jump?z*c-x*s:a.w*span+dz*a.x-dx*a.y
   a.set(c,s,(px/span)%1,(pz/span)%1)
  }
  cx=x;cz=z;clock=t
  fft.update(t,Math.max(0,dt))
 }
 function sample(x,z,t,shore){
  const p=x-cx,q=z-cz,r=hypot(p,q)
  if(clock==null||r>1600)return 0
  const gain=field.sample(x,z).height
  if(!gain)return 0
  const near=1-smoothstep(r,24,38),shoal=(1-smoothstep(shore,.02,2.85))*near
  const shift=2.4*shoal*shoal,u0=p+shift*u.wind.value.x,v0=q+shift*u.wind.value.y
  let y=0
  for(const {q,k,omega} of waves){
   if(r*k>=235)continue
   const s=sin(q.x*u0+q.y*v0+q.z-omega*(t-clock))
   y+=gain*q.w*(1-smoothstep(r*k,64,235))*(s+(.09+.16*shoal)*(2*s*s-1))
  }
  // The bound second harmonic steepens a group where its crests
  // coincide. Remove the mean set-up and keep the forecast variance.
  const bend=.39*smoothstep(gain,.52,1.52)
  y=(y+bend*(y*y/gain-gain/16))*(1-bend*bend/16)
  if(!near||shore>=1.94)return y
  const along=x*.13+z*.21
  const angle=phase+(t-clock)*u.swash.value.y+shore*5.4+1.1*(1-exp(-2*max(0,shore)))+along+.47*sin(2.4*along)+.31*sin(x*.72-z*.46)
  const s=sin(angle),push=.5+.5*s,peak=s+.22*(2*s*s-1)+.3*s*cos(angle)
  const group=sets+(t-clock)*u.swash.value.y*.217+shore*.88+along*.4
  const strength=min(.46,.54*gain)*(.93+.27*sin(group)+.115*sin(group*2+.83))
  const surf=lerp(1.1*push*push-.1,peak,smoothstep(shore,.02,.46))*strength
  return lerp(y,surf,near*(1-smoothstep(shore,.48,1.94)))
 }
 return {update,sample,height:(x,z)=>clock==null?0:field.sample(x,z).height}
}

// Fit the plane of the loaded waterline. Midships carries more weight
// than the tapered ends. A long hull can straddle several different seas.
export function ride(wave,x,z,yaw,length,beam,t){
 const s=sin(yaw),c=cos(yaw)
 const h=(u,v=0)=>wave?.(x+s*u+c*v,z-c*u+s*v,t)??0
 const l=length*.4,b=beam*.39
 const bow=h(l),stern=h(-l),port=h(0,-b),starboard=h(0,b),mid=h(0)
 if(length<9)return {y:(bow+stern+port+starboard+2*mid)/6,
  pitch:Math.atan2(bow-stern,l*2),roll:Math.atan2(starboard-port,b*2)}
 const fp=h(l*.5,-b),fs=h(l*.5,b),ap=h(-l*.5,-b),as=h(-l*.5,b)
 const ends=bow+stern,fore=fp+fs,aft=ap+as
 const centre=port+starboard+2*mid
 const y=(ends+fore+aft+centre)/10
 // A crest under the middle supports the hull even if both ends
 // are clear of it. Do not chase the splash at a single station.
 const lift=max(0,centre*.25-y,fore*.5-y-(bow-stern)*.25,aft*.5-y+(bow-stern)*.25)
 return {y:y+min(.26,.36*lift),pitch:Math.atan2(bow-stern+(fore-aft)*.5,l*3),
  roll:Math.atan2(2*(starboard-port)+fs-fp+as-ap,b*8)}
}
