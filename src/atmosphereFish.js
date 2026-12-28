// Small perch, in one instanced draw near the eye. Underwater visibility uses
// the lake's own fog and surface transmission, so deep schools disappear from
// above.
import * as T from 'three'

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
