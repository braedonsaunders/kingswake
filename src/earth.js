import {If,float,int,vec2,vec3,vec4,mix,smoothstep,texture,sin,cos} from 'three/tsl'
import book from './materials.js'
import {layers} from './surfaces.js'

// The ground, blended from photo-scanned layers. Every layer
// repeats a whole number of times in 48 m, so tiles far from the origin can
// hand the shader small, exact coordinates instead of forty-kilometre ones.
const soils=[['grass',2],['forest',2],['leaves',2.4],['mud',1.5],['trail',2],['sand',4],['pebbles',2],['gravel',2],['cliff',3],['moss',3]]
export const period=48
const P_TAU=Math.PI*2/period
let maps
export function earthMaps(){
 return maps??=layers(soils.map(s=>s[0]))
}
export const lights=soils.map(([name])=>{
 const [r,g,b]=book[name].mean
 return Number((.2126*r+.7152*g+.0722*b).toFixed(4))
})

// Coordinates wrap at tile boundaries, where a difference between two
// neighbours can look many metres long.
function slopes(p){
 const x=p.dFdx(),y=p.dFdy(),k=x.dot(x).add(y.dot(y)).greaterThan(400).select(0,1)
 return [x.mul(k).toVar(),y.mul(k).toVar()]
}

export function soilStart(q,range,way){
 const g=q.xz,[colour,normal]=earthMaps()
 const soilC=vec3(0).toVar(),soilN=vec3(0).toVar(),soilR=float(0).toVar(),weight=float(0).toVar()
 const soilFar=smoothstep(9,46,range).toVar()
 const sample=(map,i,p,x,y,s)=>texture(map,p.mul(s)).depth(int(i)).grad(x.mul(s),y.mul(s))
 const [qx,qy]=slopes(q),dx=qx.xz,dy=qy.xz
 const diag=p=>vec2(p.x.add(p.y),p.y.sub(p.x)),turn=p=>vec2(p.y,p.x.negate())
 const crossed=diag(g).add(vec2(7.3,13.7)),turned=turn(g)
 // 48 m-periodic non-grid blend so long gravel/earth streets never march in visible tile rows.
 const mixWave=sin(g.x.mul(3*P_TAU).add(g.y.mul(2*P_TAU))).mul(cos(g.x.mul(2*P_TAU).sub(g.y.mul(5*P_TAU)))).mul(.5).add(.5).mul(.62)
 const macroShade=sin(g.x.mul(P_TAU).sub(g.y.mul(3*P_TAU))).mul(.065).add(cos(g.x.mul(4*P_TAU).add(g.y.mul(P_TAU))).mul(.045))
 const far=soilFar.mul(.55),shade=macroShade.add(1)
 // Bright high grains come through the layer above first.
 function add(c,n,light,w,tint){
  const high=c.rgb.dot(vec3(.2126,.7152,.0722)).div(light)
  const k=w.mul(mix(high.mul(high).add(.12),1,w.mul(w))).toVar()
  soilC.addAssign(c.rgb.mul(tint,k))
  soilN.addAssign(n.mul(k))
  soilR.addAssign(c.a.mul(k))
  weight.addAssign(k)
 }
 // The ground is most of the picture. Adding the weights of a soil up first and
 // reading its scan once makes the program a fifth shorter and every picture 5 %
 // slower, so each layer reads its own.
 function soil(i,w,tint){
  If(w.greaterThanEqual(.015),()=>{
   const s=1/soils[i][1],shaded=i===3||i===4||i===7
   const c=sample(colour,i,g,dx,dy,s).toVar()
   const n=sample(normal,i,g,dx,dy,s).ra.mul(2).sub(1).toVar()
   // Break up repeating pale flecks on earth, trail, pebbles and gravel with a 45-degree
   // 48 m-periodic macro sample (exact integer wraps on 48 m chunk boundaries).
   if(shaded||i===6){
    c.assign(mix(c,sample(colour,i,crossed,diag(dx),diag(dy),s/2),mixWave))
    n.assign(mix(n,sample(normal,i,crossed,diag(dx),diag(dy),s/2).ra.mul(2).sub(1),mixWave))
   }
   If(soilFar.greaterThan(.01),()=>{
    c.assign(mix(c,sample(colour,i,turned,turn(dx),turn(dy),s/4),far))
    n.mulAssign(far.oneMinus())
   })
   add(c,vec3(n.x,0,n.y),lights[i],w,shaded?tint.mul(shade):i===9?tint.mul(vec3(.96,.91,1.24)):tint)
  })
 }
 // Steep faces take the same scan from the two sides.
 const lean=way.xz.abs().pow3(),f=lean.div(lean.x.add(lean.y,.0001))
 function face(i,w,tint,zoom=1){
  const s=zoom/soils[i][1]
  If(w.greaterThanEqual(.015),()=>{
   const c=vec4(0).toVar(),n=vec3(0).toVar()
   for(const [uv,k] of [['zy',f.x],['xy',f.y]]){
    If(k.greaterThan(.02),()=>{
     c.addAssign(sample(colour,i,q[uv],qx[uv],qy[uv],s).mul(k))
     const d=sample(normal,i,q[uv],qx[uv],qy[uv],s).ra.mul(2).sub(1)
     n.addAssign((uv==='zy'?vec3(0,d.y,d.x):vec3(d,0)).mul(k))
    })
   }
   add(c,n.mul(1.3),lights[i],w,tint)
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
