import {If,float,int,vec2,vec3,vec4,mix,smoothstep,texture} from 'three/tsl'
import book from './materials.js'
import {layers} from './surfaces.js'

// The ground, blended from photo-scanned layers. Every layer
// repeats a whole number of times in 48 m, so tiles far from the origin can
// hand the shader small, exact coordinates instead of forty-kilometre ones.
const soils=[['grass',2],['forest',2],['leaves',2.4],['mud',1.5],['trail',2],['sand',4],['pebbles',2],['gravel',2],['cliff',3],['moss',3]]
export const period=48
let maps
export function earthMaps(){
 return maps??=layers(soils.map(s=>s[0]))
}
const lights=soils.map(([name])=>{
 const [r,g,b]=book[name].mean
 return Number((.2126*r+.7152*g+.0722*b).toFixed(4))
})

// Coordinates wrap at tile boundaries, where a difference between two
// neighbours can look many metres long.
function slopes(p){
 const x=p.dFdx(),y=p.dFdy(),k=x.dot(x).add(y.dot(y)).greaterThan(400).select(0,1)
 return [x.mul(k).toVar(),y.mul(k).toVar()]
}

export function soilStart(g,range){
 const [colour,normal]=earthMaps()
 const soilC=vec3(0).toVar(),soilN=vec3(0).toVar(),soilR=float(0).toVar(),weight=float(0).toVar()
 const [dx,dy]=slopes(g),soilFar=smoothstep(9,46,range).toVar()
 const sample=(map,i,p,x,y,s)=>texture(map,p.mul(s)).depth(int(i)).grad(x.mul(s),y.mul(s))
 // Bright high grains come through the layer above first.
 function add(i,c,n,w,tint){
  const high=c.rgb.dot(vec3(.2126,.7152,.0722)).div(lights[i])
  const k=w.mul(mix(high.pow2().add(.12),1,w.pow2())).toVar()
  soilC.addAssign(c.rgb.mul(tint,k))
  soilN.addAssign(n.mul(k))
  soilR.addAssign(c.a.mul(k))
  weight.addAssign(k)
 }
 function soil(i,w,tint){
  const s=1/soils[i][1]
  If(w.greaterThanEqual(.015),()=>{
   const c=sample(colour,i,g,dx,dy,s).toVar()
   const n=sample(normal,i,g,dx,dy,s).ra.mul(2).sub(1).toVar()
   If(soilFar.greaterThan(.01),()=>{
    const turn=p=>vec2(p.y,p.x.negate())
    const far=sample(colour,i,turn(g),turn(dx),turn(dy),s*.25)
    c.assign(mix(c,far,soilFar.mul(.55)))
    n.mulAssign(soilFar.mul(.55).oneMinus())
   })
   add(i,c,vec3(n.x,0,n.y),w,i===9?tint.mul(vec3(.96,.91,1.24)):tint)
  })
 }
 // Steep faces take the same scan from the two sides.
 function face(i,q,way,w,tint){
  const s=1/soils[i][1],[x,y]=slopes(q)
  If(w.greaterThanEqual(.015),()=>{
   const a=way.xz.abs().pow3(),f=a.div(a.x.add(a.y,.0001))
   const c=vec4(0).toVar(),n=vec3(0).toVar()
   for(const [uv,k] of [['zy',f.x],['xy',f.y]]){
    If(k.greaterThan(.02),()=>{
     c.addAssign(sample(colour,i,q[uv],x[uv],y[uv],s).mul(k))
     const d=sample(normal,i,q[uv],x[uv],y[uv],s).ra.mul(2).sub(1)
     n.addAssign((uv==='zy'?vec3(0,d.y,d.x):vec3(d,0)).mul(k))
    })
   }
   add(i,c,n.mul(1.3),w,tint)
  })
 }
 function soilEnd(){
  const k=weight.max(.001).reciprocal()
  soilC.mulAssign(k)
  soilN.mulAssign(k)
  soilR.mulAssign(k)
 }
 return {soil,face,soilC,soilN,soilR,soilFar,soilEnd}
}
