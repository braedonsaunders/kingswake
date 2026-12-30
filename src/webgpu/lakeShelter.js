import {portsOf,underBank} from '../../shared/seaShelter.js'
import {DataTexture,Vector4,LinearFilter,RedFormat,MathUtils} from 'three/webgpu'

const {floor,min,max,round}=Math
const {lerp}=MathUtils

// Local shelter is much smaller than a fetch cell. Keep a second
// survey on a fixed four metre lattice and sample it under each hull
// as well as each vertex. Leave a little ripple in the stillest water.
export function shelter(chart,u){
 const land=chart.source||chart,n=49,step=4,span=n*step
 const mask=new Uint8Array(n*n),texture=new DataTexture(mask,n,n,RedFormat)
 texture.name='Lee of banks and reeds'
 texture.magFilter=texture.minFilter=LinearFilter
 const window=new Vector4()
 u.lee={value:texture};u.leeWindow={value:window}
 // The chart marks a port offshore where a ship arrives. Its small
 // boats lie between the landing and the head of the long pier.
 const harbours=portsOf(land)
 // A distant hull may be outside the visible patch. Its keel still
 // samples the same four survey points as a passenger on that hull.
 const beyond=new Map()
 let left,top,lastX,lastZ,bearing
 function update(x,z,wind){
  const i=round(x/step)-24,j=round(z/step)-24
  const sector=round(Math.atan2(wind.y,wind.x)*32/Math.PI),turn=sector!==bearing
  if(i!==left||j!==top||turn){
   const dx=i-left,dz=j-top,full=turn||!(Math.abs(dx)<n&&Math.abs(dz)<n)
   if(turn){
    bearing=sector
    lastX=Math.cos(sector*Math.PI/32);lastZ=Math.sin(sector*Math.PI/32)
    beyond.clear()
   }
   left=i;top=j
   const ports=harbours.filter(p=>Math.abs(p.x-x)<340&&Math.abs(p.z-z)<340)
   if(!full&&dz)mask.copyWithin(max(0,-dz*n),max(0,dz*n),n*n+min(0,dz*n))
   for(let b=0;b<n;b++){
    const row=b*n,all=full||b+dz<0||b+dz>=n
    if(!all&&dx)mask.copyWithin(row+max(0,-dx),row+max(0,dx),row+n+min(0,dx))
    for(let a=all||dx<0?0:n-dx;a<(all||dx>=0?n:-dx);a++){
     const px=(i+a)*step,pz=(j+b)*step
     mask[row+a]=round(255*underBank(land,ports,px,pz,lastX,lastZ))
    }
   }
   texture.needsUpdate=true
  }
  window.set((x/step-left+.5)/n,(z/step-top+.5)/n,1/span,0)
 }
 function at(i,j){
  const col=i-left,row=j-top
  if(col>=0&&col<n&&row>=0&&row<n)return mask[col+row*n]
  const key=i+65536*j
  let level=beyond.get(key)
  if(level===undefined){
   if(beyond.size>=4096)beyond.clear()
   level=round(255*underBank(land,harbours,i*step,j*step,lastX,lastZ))
   beyond.set(key,level)
  }
  return level
 }
 function sample(x,z){
  const a=x/step,b=z/step,i=floor(a),j=floor(b)
  return lerp(lerp(at(i,j),at(i+1,j),a-i),lerp(at(i,j+1),at(i+1,j+1),a-i),b-j)/255
 }
 return {update,sample}
}
