// Small perch cruise along the contour of the bank, rise for insects,
// then scatter when a swimmer or a skiff comes through. One instanced
// draw near the eye. Underwater visibility uses the lake's own fog and
// surface transmission, so deep schools disappear from above.
import * as T from 'three'
import {bayFinds} from '../shared/dives.js'
import {seeded} from '../shared/rules.js'
import {CELL,LIMIT,SIZE} from '../shared/terrain.js'

const {cos,sin,PI}=Math
const turn=2*PI

function perch(){
 const positions=[],colors=[],indices=[],color=new T.Color()
 function point(x,y,z,c){
  color.setHex(c).toArray(colors,colors.length)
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
 function fin(a,b,c,tint){
  indices.push(point(...a,tint),point(...b,tint),point(...c,0x914515))
 }
 fin([.085,.03,0],[.016,.042,0],[.043,.063,0],0x988347)
 fin([.018,.035,0],[-.053,.021,0],[-.031,.048,0],0x968249)
 for(const side of [-1,1]){
  fin([-.098,0,0],[-.158,.033*side,0],[-.14,0,0],0xcd7530)
  fin([.064,0,.023*side],[.017,-.025,.043*side],[.02,-.024,.02*side],0xe59a38)
  fin([-.035,-.016,0],[-.067,-.035,.013*side],[-.058,-.013,0],0xdb612a)
  const z=.021*side
  const k=point(.116,.014,z,0x251e18)
  point(.102,.015,z,0x241f17)
  point(.105,.001,z,0x080e12)
  point(.116,.003,z,0x080e12)
  indices.push(k,k+1,k+2,k,k+2,k+3)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 return geo
}

export function perchSchool(scene,clock,capacity){
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 material.onBeforeCompile=shader=>{
  shader.uniforms.swimTime=clock
  shader.vertexShader='uniform float swimTime;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>',`#include <begin_vertex>
    float tail=1.-smoothstep(-.17,.09,position.x);
    float swing=swimTime*14.+dot(instanceMatrix[3].xz,vec2(1.37,2.13))+position.x*20.;
    transformed.z+=sin(swing)*tail*tail*.044;`)
 }
 const school=new T.InstancedMesh(perch(),material,capacity)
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

export function shoals(scene,terrain,quality,wake){
 const rng=seeded(541),groups=[]
 function pool(x,z){
  if(groups.some(g=>(g.x-x)**2+(g.z-z)**2<8**2))return
  const dx=terrain.height(x+.4,z)-terrain.height(x-.4,z)
  const dz=terrain.height(x,z+.4)-terrain.height(x,z-.4)
  const a=Math.atan2(dz,dx)
  const ux=sin(a),uz=-cos(a)
  for(const step of [-1.32,-.66,0,.66,1.32]){
   if(terrain.height(x+step*ux,z+step*uz)>-.61)return
  }
  groups.push({x,z,ux,uz,seed:rng()*turn,startled:0,age:0})
 }
 pool(3.18,12.7)
 pool(-5.5,-23.7)
 for(let i=0;i<18000;i++){
  const k=Math.floor(rng()*terrain.base.length)
  if(terrain.base[k]<-1.6||terrain.base[k]>-.74||terrain.scale[k]<.69)continue
  const x=(k%SIZE)*CELL-LIMIT,z=Math.floor(k/SIZE)*CELL-LIMIT
  if(Math.abs(x)<64&&Math.abs(z)<64)pool(x,z)
 }
 const clock={value:0}
 const count=quality==='low'?3:5
 const school=perchSchool(scene,clock,count*groups.length)
 const pose=new T.Object3D()
 let last=-1
 return function update(time,eye,game,day){
  const dt=Math.max(0,Math.min(.12,time-last))
  last=time
  clock.value=time
  school.visible=false
  if(eye.y>5||day<.14)return
  school.count=0
  for(const g of groups){
   const {x,z,ux,uz,seed}=g
   if((eye.x-x)**2+(eye.z-z)**2>13**2)continue
   const near=p=>p&&p.y<.25&&(p.x-x)**2+(p.z-z)**2<(p.boat?7:3)
   const scatter=near(game?.p)||game?.players?.some(near)
   g.startled=T.MathUtils.damp(g.startled,scatter?1:0,scatter?9:.82,dt)
   g.age+=g.startled*dt*2.9
   for(let i=0;i<count;i++){
    const phase=time*.51+seed+g.age+i*.45+.15*sin(time*.94+i*2.34)
    const stride=1.22-.125*i
    const radius=.23+.07*i
    const u=cos(phase)*stride,v=sin(phase)*radius-.66*g.startled-(i%2)*.25
    const px=x+u*ux-v*uz,pz=z+u*uz+v*ux
    const cycle=15+seed+i
    const age=(time+seed*3.8+i*2.4)%cycle
    const rise=Math.exp(-14*Math.min(age,cycle-age)**2)*(1-g.startled)
    const bottom=terrain.height(px,pz)
    if(bottom>-.19||!terrain.water(px,pz))continue
    const cruise=Math.max(bottom+.107,-.27-i*.054-.056*sin(phase*1.82)-.46*g.startled)
    const y=fishClearance(bayFinds,px,pz,T.MathUtils.lerp(cruise,-.064,rise))
    if(age<dt&&g.startled<.15)wake.rise(px,pz,eye)
    pose.position.set(px,y,pz)
    pose.rotation.set(0,-Math.atan2(uz,ux)-Math.atan2(radius*cos(phase),-stride*sin(phase)),.04*cos(phase),'YXZ')
    pose.scale.setScalar((1.1-i*.09)*T.MathUtils.smoothstep(day,.14,.45)*T.MathUtils.smoothstep(-bottom,.19,.34))
    pose.updateMatrix()
    school.setMatrixAt(school.count++,pose.matrix)
   }
  }
  school.visible=school.count>0
  if(school.visible){
   school.instanceMatrix.clearUpdateRanges()
   school.instanceMatrix.addUpdateRange(0,school.count*16)
   school.instanceMatrix.needsUpdate=true
  }
 }
}
