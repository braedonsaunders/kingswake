import * as T from 'three/webgpu'
import {origins} from './lakeGrid.js'
import {exposure,seaField} from './waterSea.js'
import {rockWash} from './lakeRock.js'
import {bands,weather,probes,significant} from './lakeModes.js'

const {sin,cos,PI,hypot,min,max,exp}=Math,tau=2*PI
const {smoothstep,lerp}=T.MathUtils

// Only the tile addresses follow the observer. The clock, wind and
// choice of Fourier cells are shared across the entire lake.
export function lakeMotion(chart,quality,u,fft){
 const grid=origins(quality),field=seaField(),axes=bands.map(()=>new T.Vector2()),hull=probes(fft.layers)
 Object.assign(u,{
  seaMap:{value:field.map},seaWindow:{value:field.window},rings:{value:grid.rings},sweep:{value:0},
  spectrum:{value:fft.texture},axes:{value:axes},seaPower:{value:0},whiteWind:{value:0},sets:{value:0},swash:{value:new T.Vector4()}
 })
 let clock,phase,sets,lastX,lastZ
 function update(camera,world,first=false){
  const {x,z}=camera.position,wind=weather(world)
  field.update(x,z,Math.floor(world*2)/2,undefined,first)
  const sea=field.sample(x,z,true)
  u.wind.value.set(sin(wind.yaw),-cos(wind.yaw))
  const steep=.64*sea.height/max(1,sea.period)**2
  const spill=smoothstep(steep,.027,.062)*smoothstep(sea.height,.13,.46)*u.storm.value
  u.seaPower.value=max(min(1,significant(sea.height)/1.15),spill)
  // Use the wind over the fetch here. The sailing wind stays above
  // twelve knots even on mornings when the lake is like glass.
  u.whiteWind.value=smoothstep(sea.speed,5.7,6.8)
  for(let i=0;i<axes.length;i++){
   const span=bands[i].span
   axes[i].set((x%span)/span,(z%span)/span)
  }
  grid.place(x,z)
  // Integrate fine relief over a short exposure when flying. A cut
  // between views has no exposure along the intervening path.
  const d=hypot(x-lastX,z-lastZ),dt=world-clock
  u.sweep.value=d<15&&dt>0?min(.57,d/(120*dt)):0
  lastX=x;lastZ=z
  // A common clock keeps the front of a breaker in the same place
  // for a person on the beach and a person looking in from a boat.
  const omega=tau/2.85
  phase=(world*omega)%tau;sets=(world*omega*.217)%tau
  u.sets.value=sets
  u.swash.value.set(phase,omega,(x*.13+z*.21)%(tau*5),(x*.72-z*.46)%tau)
  rockWash(sea,u,exposure(field,x,z,sea.direction))
  fft.update(world,clock==null?0:dt,undefined,wind)
  hull.update(world,wind)
  clock=world
  return {...wind,speed:sea.speed}
 }
 function sample(x,z,t,shore){
  if(clock==null)return 0
  const sea=field.sample(x,z),gain=significant(sea.height)
  if(!gain)return 0
  const shoal=1-smoothstep(shore,.02,2.85),shift=2.4*shoal*shoal
  const y=hull.sample(x+shift*u.wind.value.x,z+shift*u.wind.value.y,t-clock,sea.height,sea.period)
  if(shore>=1.94)return y
  const along=x*.13+z*.21
  const angle=phase+(t-clock)*u.swash.value.y+shore*5.4+1.1*(1-exp(-2*max(0,shore)))+along+.47*sin(2.4*along)+.31*sin(x*.72-z*.46)
  const s=sin(angle),push=.5+.5*s,peak=s+.22*(2*s*s-1)+.3*s*cos(angle)
  const group=sets+(t-clock)*u.swash.value.y*.217+shore*.88+along*.4
  const strength=min(.46,.54*gain)*lerp(.36,1,exposure(field,x,z,sea.direction))*(.93+.27*sin(group)+.115*sin(group*2+.83))
  const surf=lerp(1.1*push*push-.1,peak,smoothstep(shore,.02,.46))*strength
  return lerp(y,surf,1-smoothstep(shore,.48,1.94))
 }
 return {update,sample,height:(x,z)=>clock==null?0:significant(field.sample(x,z).height)}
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
