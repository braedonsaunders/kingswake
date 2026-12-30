import {MathUtils,DataTexture,DataUtils,Vector4,RGBAFormat,HalfFloatType,LinearFilter} from 'three/webgpu'
import {firstCrossing} from '../../shared/seaShelter.js'
import {seaGrid,spacing} from '../../shared/seaState.js'

const {sin,cos,atan2,floor,round,min,max}=Math
const {toHalfFloat:half,fromHalfFloat:read}=DataUtils
const radius=6,size=2*radius+1,scale=1/(size*spacing)
const mix=(a,b,t)=>a+(b-a)*t

// Short chop in a sheltered bay can be as high at the waterline as a
// spent swell on an exposed point. Look back along the incoming train,
// staying inside the field even when its centre snaps to a new cell.
export const reach=1800
export function exposure(field,x,z,direction){
 const {height,period}=field.sample(x-reach*sin(direction),z+reach*cos(direction))
 return MathUtils.smoothstep(height,.32,1.08)*MathUtils.smoothstep(period,1.1,3.4)
}

// Keep each texel on its survey point. Only the address moves with the
// eye. In the lake shader, uv = eyeRelativeXZ * window.zw + window.xy.
export function seaField(){
 const pixels=new Uint16Array(size*size*4)
 const speeds=new Float32Array(size*size)
 const map=new DataTexture(pixels,size,size,RGBAFormat,HalfFloatType)
 map.magFilter=map.minFilter=LinearFilter
 const window=new Vector4(0,0,scale,scale)
 let left,top,last,speed,yaw,hours,capped
 function update(x,z,time,weather,first=false){
  const i=round(x/spacing)-radius,j=round(z/spacing)-radius
  window.x=(x/spacing-i+.5)/size
  window.y=(z/spacing-j+.5)/size
  const clock=weather?null:time
  if(capped===first&&left===i&&top===j&&last===clock&&speed===weather?.speed&&yaw===weather?.yaw&&hours===weather?.hours)return
  capped=first;left=i;top=j;last=clock;speed=weather?.speed;yaw=weather?.yaw;hours=weather?.hours
  const at=seaGrid(time,weather)
  let k=0
  for(let b=0;b<size;b++)for(let a=0;a<size;a++){
   const {height,period,direction,speed}=at(i+a,j+b)
   speeds[a+b*size]=speed
   pixels[k++]=half(first?min(height,firstCrossing((i+a)*spacing,(j+b)*spacing)):height);pixels[k++]=half(period)
   pixels[k++]=half(sin(direction));pixels[k++]=half(-cos(direction))
  }
  map.needsUpdate=true
 }

 // Hulls use world metres. Filter the same half floats, including the
 // clamp at the last texel and the two components of the bearing.
 function sample(x,z,withWind=false){
  const u=min(size-1,max(0,x/spacing-left)),v=min(size-1,max(0,z/spacing-top))
  const i=min(size-2,floor(u)),j=min(size-2,floor(v))
  function channel(c){
   const a=4*(i+j*size)+c,b=a+4*size
   return mix(mix(read(pixels[a]),read(pixels[a+4]),u-i),mix(read(pixels[b]),read(pixels[b+4]),u-i),v-j)
  }
  const sea={height:channel(0),period:channel(1),direction:atan2(channel(2),-channel(3))}
  // Only the eye needs the wind. Hull probes stay on the four channels above.
  if(!withWind)return sea
  const k=i+j*size
  sea.speed=mix(mix(speeds[k],speeds[k+1],u-i),mix(speeds[k+size],speeds[k+size+1],u-i),v-j)
  return sea
 }
 return {map,window,update,sample}
}
