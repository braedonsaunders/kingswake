import {vec2,vec3,smoothstep} from 'three/tsl'
import {matrix,moving} from './webgpu/land.js'
// Small perch, sorted into two instanced draws. Underwater visibility uses
// the lake's own fog and surface transmission, so deep schools disappear from
// above.
import * as T from 'three/webgpu'

const {cos,sin,PI}=Math
const turn=2*PI

function perch(close){
 const positions=[],colors=[],indices=[],color=new T.Color()
 function point(x,y,z,c,alpha=1){
  color.setHex(c).toArray(colors,colors.length)
  if(close)colors.push(alpha)
  positions.push(x,y,z)
  return positions.length/3-1
 }
 // Nose toward +X, narrow barred flanks and a forked copper tail.
 const width=[.003,.017,.022,.026,.027,.026,.024,.019,.014,.008,.006]
 const height=[.009,.023,.033,.042,.045,.042,.037,.031,.024,.016,.009]
 for(let j=0;j<width.length;j++){
  for(let i=0;i<8;i++){
   const a=turn*i/8,back=cos(a)
   const band=j>=3&&j%2
   const tint=back<-.77?0xe1dec1:back<-.25?0xcbb267:back>.77?0x394433:band?0x53603c:0xab9946
   const k=point(.146-j*.025,back*height[j],sin(a)*width[j],tint)
   const next=i===7?k-7:k+1
   if(j)indices.push(k-8,k,next,next,next-8,k-8)
  }
 }
 // Each ray has a fine ridge and a translucent web to the next.
 // Curve the outer tips downstream and leave a notch between rays.
 function fan(n,base,tip,tint,side=1){
  const rows=close?4:1,cols=close?2*n:4
  for(let i=0;i<=cols;i++){
   const t=i/cols,start=base(t),end=tip(t),web=i%2
   for(let j=0;j<=rows;j++){
    const u=j/rows,f=u*(1-web*.13*u)
    const x=start[0]+(end[0]-start[0])*f-.008*f*f
    const y=start[1]+(end[1]-start[1])*f
    const z=start[2]+(end[2]-start[2])*f+side*f*(.008*(1-f)+web*.002)
    const k=point(x,y,z,close?(web?0xb88a51:j===rows?0xf2cc82:tint):tint,web?.66-.47*u:.98-.19*u)
    if(i&&j)indices.push(k-rows-2,k-1,k,k-rows-2,k,k-rows-1)
   }
  }
 }
 fan(10,t=>[.087-.072*t,.024+.016*t,0],t=>[.081-.073*t,.047+.022*sin(PI*t)+.008*t,0],0x86773e)
 fan(7,t=>[.017-.072*t,.036-.013*t,0],t=>[.005-.062*t,.054+.01*sin(PI*t)-.021*t,0],0x807540)
 for(const side of [-1,1]){
  fan(7,t=>[-.1,.008*t*side,0],t=>[-.131-.018*t*t,.036*t*side,0],0xb27736,side)
  fan(6,t=>[.068-.011*t,-.012*t,.02*side],t=>[.014+.021*t,-.008-.023*t,.044*side],0xc58536,side)
  fan(5,t=>[-.024-.027*t,-.027+.009*t,.009*side],t=>[-.046-.027*t,-.046+.015*t,.018*side],0xb26a30,side)
  const z=.021*side
  const k=point(.116,.014,z,0x251e18)
  point(.102,.015,z,0x241f17)
  point(.105,.001,z,0x080e12)
  point(.116,.003,z,0x080e12)
  indices.push(k,k+1,k+2,k,k+2,k+3)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,close?4:3))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 return geo
}

export function perchSchool(scene,clock,capacity,close=false){
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,transparent:close,forceSinglePass:true})
 const origin=matrix().element(3).xz
 material.kw={key:'perch',place:({position:p})=>moving(clock,time=>{
  const tail=smoothstep(-.17,.09,p.x).oneMinus()
  const swing=time.mul(14).add(origin.dot(vec2(1.37,2.13)),p.x.mul(20))
  const bend=swing.sin().mul(tail,tail,.044)
  if(!close)return p.add(vec3(0,0,bend))
  const tip=smoothstep(.026,.044,p.z.abs()).mul(.011)
  return p.add(vec3(0,tip.mul(swing.cos()),bend.add(tip.mul(swing.sin()))))
 })}
 const school=new T.InstancedMesh(perch(close),material,capacity)
 school.name='Yellow perch'
 school.instanceMatrix.setUsage(T.DynamicDrawUsage)
 school.frustumCulled=false
 scene.add(school)
 return school
}

// Lift the school over submerged masonry and open lids on the approach.
export function fishClearance(sites,x,z,y){
 for(const s of sites){
  const chapel=s.kind==='chapel',d2=(s.x-x)**2+(s.z-z)**2
  if(d2>(chapel?14:5))continue
  const cap=s.bed+(chapel?3.38:s.kind==='shell'?.73:1.55)
  y+=Math.max(0,cap-y)*(1-T.MathUtils.smoothstep(d2,chapel?5.72:1.18,chapel?14:5))
 }
 return y
}

// Leave room for the full fork of the tail at the widest part of
// its stroke. Ease each fish round the eye as the swimmer approaches.
export function shyOfEye(p,eye,size){
 const limit=.8+.18*size,range=p.distanceTo(eye)
 if(range>=limit+.5)return range
 const d=Math.max(0,range-limit+.5)
 const keep=limit+d*d*.5
 if(range<.0001)p.copy(eye).x+=keep
 else p.sub(eye).multiplyScalar(keep/range).add(eye)
 return keep
}
