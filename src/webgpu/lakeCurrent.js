import {DataTexture,LinearFilter,Vector2,Vector3} from 'three/webgpu'
import {Fn,If,vec4,abs as magnitude,max as larger,smoothstep,fract,mix} from 'three/tsl'
import {bridges} from '../../shared/roads.js'
import {bridgePoint} from '../../shared/bridgePlan.js'
import {inputs} from './water.js'

const {abs,hypot,round,min,max,exp,sin,cos}=Math
// The survey gives the lake and its navigable channels a common
// elevation. Mark the downstream tangent where there is no fall to read.
const reaches=[
 [[-4950,-9080],[-4240,-10220],[-2600,-12400],[-1910,-12970],[-2000,-13280],[-2045,-13555],[-2110,-13800]].reverse(),
 [[-11200,8720],[-11930,9950],[-12500,10500],[-13200,11140],[-14200,12600],[-15600,13550],[-16900,13460],[-19200,16500],[-22200,20120],[-31100,18400],[-45450,21640]],
 [[-7200,10600],[-7440,12900],[-8662,13784],[-9570,14600]],
 [[50000,-8400],[50380,-8350],[50500,-8180],[51220,-7960],[52020,-7590]],
 [[3380,-17000],[3390,-16740],[3280,-16650],[2080,-16200]]
]
const axes=reaches.flatMap((points,j)=>points.slice(1).map(([x,z],i)=>{
 const [a,b]=points[i],len=hypot(x-a,z-b)
 const r=[540,1130,750,250,300][j]
 return {a,b,len,u:(x-a)/len,v:(z-b)/len,r,left:min(x,a)-r,right:max(x,a)+r,top:min(z,b)-r,bottom:max(z,b)+r}
}))
export function course(x,z){
 let dx=0,dz=0,weight=0
 for(const axis of axes){
  if(x<axis.left||x>axis.right||z<axis.top||z>axis.bottom)continue
  const {a,b,len,u,v,r}=axis
  const t=min(len,max(0,(x-a)*u+(z-b)*v)),d=hypot(x-a-u*t,z-b-v*t)
  if(d>=r)continue
  const k=(1-d/r)**2
  dx+=k*u;dz+=k*v;weight+=k
 }
 const scale=min(1,weight*3)/max(.001,hypot(dx,dz))
 return [dx*scale,dz*scale]
}

// The piers follow the same bearings as their collision boxes. Only
// paint the little patch round a foot or a boulder when the eye moves.
const piers=bridges.flatMap(o=>o.piers.map(d=>{
 const {x,z,a}=bridgePoint(o,d)
 return {x,z,u:cos(a),v:-sin(a),half:o.w*.5+.65,r:1.04}
}))
export function riverField(u){
 const n=256,step=.375,span=n*step,bytes=new Uint8ClampedArray(n*n*4)
 const map=new DataTexture(new Uint8Array(bytes.buffer),n,n)
 map.magFilter=map.minFilter=LinearFilter
 map.name='Water at the feet of bridges'
 map.needsUpdate=true
 const window=new Vector3(),way=new Vector2()
 Object.assign(u,{race:{value:map},raceWindow:{value:window},downstream:{value:way}})
 let left,top,active=false
 function stamp({x,z,u,v,half,r}){
  const cx=x-left,cz=z-top,reach=(half||0)+r*8+3
  if(cx< -reach||cz< -reach||cx>span+reach||cz>span+reach)return
  if(!active){bytes.fill(0);active=true}
  let [dx,dz]=course(x,z)
  if(hypot(dx,dz)<.25){dx=u??-.75;dz=v??.66}
  if(half&&dx*u+dz*v<0){u=-u;v=-v}
  for(let j=max(0,Math.floor((cz-reach)/step));j<min(n,(cz+reach)/step);j++){
   for(let i=max(0,Math.floor((cx-reach)/step));i<min(n,(cx+reach)/step);i++){
    const a=(i+.5)*step-cx,b=(j+.5)*step-cz
    const along=(a*(u??dx)+b*(v??dz))/r,side=(b*(u??dx)-a*(v??dz))/r
    const end=(half||0)/r,tail=along-end
    const d=hypot(max(0,abs(along)-end),side)-1
    const lift=exp(-3*d*d)*(along<0?1:.47)
    const wake=tail>0?exp(-.31*tail-2*(abs(side)-.88-.2*tail)**2):0
    const k=(j*n+i)*4,foam=min(1,lift+wake)
    if(foam*255<=bytes[k+3])continue
    const deflect=side*(lift+wake)*.45
    bytes[k]=128-116*dz*deflect
    bytes[k+1]=128+116*dx*deflect
    bytes[k+2]=255*lift
    bytes[k+3]=255*foam
   }
  }
 }
 return (x,z,rocks)=>{
  const a=round(x/6)*6-span/2,b=round(z/6)*6-span/2
  if(a!==left||b!==top){
   left=a;top=b;active=false
   for(const p of piers)stamp(p)
   for(const p of rocks)stamp(p)
   if(active)map.needsUpdate=true
  }
  window.set((x-left)/span,(z-top)/span,active?1/span:0)
  way.set(...course(x,z))
 }
}

export function obstacles(u){
 const {race,raceWindow}=inputs(u,'race raceWindow')
 return Fn(([p])=>{
  const q=p.mul(raceWindow.z).add(raceWindow.xy),s=vec4(0).toVar()
  If(raceWindow.z.greaterThan(0),()=>{
   const edge=magnitude(q.sub(.5)),fade=smoothstep(.38,.5,larger(edge.x,edge.y)).oneMinus()
   const a=race.sample(q).level(0).toVar()
   s.assign(vec4(a.xy.sub(128/255).mul(a.w),a.zw).mul(fade))
  })
  return s
 })
}

// Fade at the wrap of each layer. This keeps eddies moving without
// stretching the texture at a bend or jumping every two seconds.
export function advect(map,uv,velocity,time,scale,lod){
 const phase=fract(time.mul(.5)),other=fract(phase.add(.5))
 const at=t=>uv.sub(velocity.mul(t,2)).mul(scale)
 const a=map.sample(at(phase)).level(lod),b=map.sample(at(other).add(.37)).level(lod)
 return mix(a,b,magnitude(phase.mul(2).sub(1)))
}
