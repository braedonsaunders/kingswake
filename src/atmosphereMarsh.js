import * as T from 'three'
import {seeded} from '../shared/rules.js'
import {CELL,LIMIT,SIZE} from '../shared/terrain.js'

const {cos,sin,PI}=Math
const tau=PI*2

// Reeds are curved ribbons with a warm tip and a cool, dark root. Seed
// heads and flowers are solid so they hold up from a skiff or in survey.
function cluster(seed,low,pad){
 const rng=seeded(seed),positions=[],normals=[],colors=[],indices=[]
 const shade=new T.Color()
 function point(x,y,z,nx,ny,nz,color,light=1){
  const count=positions.length/3
  positions.push(x,y,z)
  normals.push(nx,ny,nz)
  shade.setHex(color).multiplyScalar(light).toArray(colors,colors.length)
  return count
 }
 function quad(a,b,c,d){indices.push(a,b,c,c,b,d)}
 function stem(x,z,dx,h){
  let last
  for(const [y,r,color]of [[0,.009,0x4c551d],[h,.009,0xa99b48],[h+.01,.021,0x472a15],
   [h+.128,.019,0x89512a],[h+.14,.006,0xcb9556],[h+.19,.002,0xd8b964]]){
   const k=positions.length/3
   for(let i=0;i<5;i++){
    const a=i*tau/5
    point(x+dx*y+r*cos(a),y,z+r*sin(a),cos(a),.23,sin(a),color)
    const j=(i+1)%5
    if(last!==undefined)quad(last+i,last+j,k+i,k+j)
   }
   last=k
  }
 }
 function blade(i){
  const a=i*2.4+rng()*.87,x=cos(a),z=sin(a),long=rng()>.29
  const w=long?.014:.021,r=rng()*.1
  const h=(long?.83:.52)*(.65+rng()*.53),bend=(long?.12:.29)+rng()*.19
  const tilt=a+rng()*1.9-.95
  const color=rng()<.26?0xd4a84d:rng()<.56?0x9eab43:0x699754
  for(const t of low?[0,.61,1]:[0,.41,.77,1]){
   for(const side of [-1,1]){
    const width=side*w*(1-.96*t*t*t)
    const reach=r+bend*t*t
    const k=point(x*reach+sin(tilt)*width,h*(t+(long?.15:.52)*sin(PI*t)/PI),
      z*reach-cos(tilt)*width,x+side*.44,.37+t,z-side*.22,t<.25?0x444e1c:color,(.42+.86*t)*(1+side*.22))
    if(t&&side===1)quad(k-3,k-2,k-1,k)
   }
  }
 }

 function leaf(x,z,r){
  const center=point(x,.014,z,0,1,0,0xa3b952)
  for(let i=0;i<=12;i++){
   const a=i*(tau-.29)/12
   const k=point(x+r*cos(a),.023+rng()*.013,z+r*sin(a)*.86,
    -.29*cos(a),1,-.29*sin(a),i%2?0x416f39:0x648348)
   if(i)indices.push(center,k,k-1)
  }
 }
 function flower(){
  for(let i=0;i<13;i++){
   const a=i*2.4,x=cos(a),z=sin(a),r=.085-i*.0034,h=.067+i*.003
   const k=point(0,.018,0,x*.5,1,z*.5,0xd79548)
   const white=i<10?0xfff9da:0xffc129
   for(const side of [-1,1])point(x*r*.59+side*z*.019,h*.63,z*r*.59-side*x*.019,x,.7,z,white)
   point(x*r,h,z*r,x,.26,z,white)
   quad(k,k+1,k+2,k+3)
  }
 }
 if(pad){
  leaf(0,0,.154)
  leaf(-.23,.036,.099)
  leaf(.141,-.22,.115)
  if(!low)flower()
 }else{
  for(let i=0;i<(low?10:17);i++)blade(i)
  if(seed%2)stem(0,0,.12,1.02)
  if(seed%3===0)stem(-.04,.02,-.133,.95)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setIndex(indices)
 return geo
}

export function marsh(scene,terrain,quality){
 const low=quality==='low',rng=seeded(592),time={value:0},actor={value:new T.Vector3()}
 const rush=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 rush.onBeforeCompile=shader=>{
  shader.uniforms.breeze=time;shader.uniforms.actor=actor
  shader.vertexShader='uniform float breeze;uniform vec3 actor;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>',`#include <begin_vertex>
    vec2 root=instanceMatrix[3].xz;
    float wind=.056+.042*sin(breeze*1.67+dot(root,vec2(.87,.64)))+
                     .017*sin(breeze*3.81+root.x*2.7);
    vec2 push=root-actor.xy;
    float dist=length(push);
    vec2 shift=vec2(wind,.23*wind)+push/max(.01,dist)*actor.z*(1.-smoothstep(.23,1.04,dist));
    transformed.y-=smoothstep(23.,32.,length(root-cameraPosition.xz))*1.6;
    transformed.xz+=vec2(dot(instanceMatrix[0].xz,shift),dot(instanceMatrix[2].xz,shift))*position.y*position.y;`)
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
   '#include <normal_fragment_begin>\n normal *= faceDirection;')
 }
 const patches=[[],[],[],[]],temp=new T.Object3D()
 // The original lattice determines where marsh can grow. Excavations
 // remove roots permanently, including on a saved world's first frame.
 for(let i=0;i<terrain.base.length;i++){
  const y=terrain.base[i]
  if(y<-.39||y>-.015||terrain.scale[i]<.64)continue
  const x=(i%SIZE)*CELL-LIMIT,z=Math.floor(i/SIZE)*CELL-LIMIT
  if(Math.abs(x)<3.55||Math.abs(z)<6)continue
  const density=sin(x*.93+z*.48)+sin(z*1.32-x*.22)+cos(x*.55-z*.42)
  const nearDock=Math.abs(x)<6.4&&z>10&&z<20
  if(!nearDock&&(density<.27||rng()>.49))continue
  if(nearDock&&rng()>.81)continue
  const kind=y<-.25&&density>1.1&&rng()<.39?3:Math.floor(rng()*3)
  const scale=.59+rng()*.64
  temp.position.set(x,kind===3?0:y-.085,z)
  temp.rotation.y=rng()*tau
  temp.scale.set(scale,kind===3?1:scale*(nearDock?1.13:.97),scale)
  temp.updateMatrix()
  patches[kind].push({x,y,z,matrix:temp.matrix.clone(),shade:.73+.49*rng()})
 }
 const layers=patches.map((plants,i)=>{
  const mesh=new T.InstancedMesh(cluster(17+i,low,i===3),rush,plants.length)
  mesh.name=i===3?'Lake lilies':'Cattails'
  mesh.receiveShadow=true
  scene.add(mesh)
  return mesh
 })
 const color=new T.Color(),center=new T.Vector2(Infinity,Infinity)
 function pack(xEye,zEye){
  center.set(xEye,zEye)
  for(let i=0;i<layers.length;i++){
   const mesh=layers[i]
   mesh.count=0
   for(const {x,y,z,matrix,shade} of patches[i]){
    if((x-xEye)**2+(z-zEye)**2>36**2)continue
    if(Math.abs(terrain.height(x,z)-y)>.05||!terrain.water(x,z))continue
    mesh.setMatrixAt(mesh.count,matrix)
    mesh.setColorAt(mesh.count++,color.setRGB(shade,shade,shade))
   }
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
   mesh.computeBoundingSphere()
  }
 }
 return {
  refresh(){center.x=Infinity},
  update(t,p,eye){
   if((center.x-eye.x)**2+(center.y-eye.z)**2>=3.9**2)pack(eye.x,eye.z)
   time.value=t
   if(p)actor.value.set(p.x,p.z,p.boat?.63:p.y<.26?.42:0)
  }
 }
}
