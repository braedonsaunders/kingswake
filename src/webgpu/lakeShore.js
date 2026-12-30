import * as T from 'three/webgpu'
import {vec2,vec3,smoothstep,mix,dot} from 'three/tsl'
import {read} from './water.js'
import {shape} from '../woodlandTrees.js'
import {seeded} from '../../shared/rules.js'

// The front travels up a slope more slowly as the water gets shallower.
// After each uprush a film of water remains while the foam runs back.
export function strand(sea,clock){
 const strength=Math.min(.34,.42*sea.height)
 const omega=2*Math.PI/Math.max(1.6,sea.period)
 function surge(p,bed,delay=0){
  const phase=clock.sub(delay).mul(omega).sub(bed.mul(5)).add(p.y.mul(.45).sin().mul(.5),p.y.mul(.21))
  const push=phase.sin().mul(.5).add(.5)
  return push.pow2().mul(1.1).sub(.1).mul(strength)
 }
 return {surge,strength}
}

export function shore(scene,chart,eye,u,swash,sprays){
 const {x,z}=eye.position,rand=seeded(329),n=204,vertices=[],faces=[]
 const distance=i=>{
  const r=i*2/n-1
  return 21*r+80*r**3+750*r**11
 }
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
  const a=distance(i),b=distance(j),k=i+j*(n+1)
  vertices.push(a,chart.height(x+a,z+b),b)
  if(i&&j)faces.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(faces);g.computeVertexNormals()
 const ground=new T.MeshStandardMaterial({roughness:.84})
 const noise=read(u.turbulence)
 ground.kw={key:'sand',tint({at}){
  const p=at.xz.sub(vec2(x,z))
  const coarse=noise.sample(p.mul(.049)).rg,grain=noise.sample(p.mul(.4)).ga
  const y=at.y.add(grain.x.sub(.5).mul(.058))
  const edge=swash.surge(p,y,.46).mul(.26).add(swash.strength*.96,coarse.x.sub(.5).mul(.11))
  const dry=smoothstep(-.02,.125,y.sub(edge))
  const sand=mix(vec3(.085,.05,.025),vec3(.41,.309,.179),dry)
  const moss=mix(vec3(.032,.052,.013),vec3(.19,.18,.062),coarse.y)
  const cover=smoothstep(.43,1.08,y.add(coarse.x.sub(.5).mul(1.2)))
  return mix(sand,moss,cover).mul(dot(grain,grain).mul(.68).add(.42),coarse.x.mul(.79).add(.6))
 }}
 const land=new T.Mesh(g,ground)
 land.position.set(x,0,z);land.receiveShadow=true
 land.layers.set(1);eye.layers.enable(1)
 scene.add(land)
 function scatter(geometry,colour,count,place){
  const mesh=new T.InstancedMesh(geometry,colour.isMaterial?colour:new T.MeshStandardMaterial({color:colour,flatShading:true}),count)
  mesh.position.set(x,0,z);mesh.castShadow=mesh.receiveShadow=true
  const o=new T.Object3D()
  let used=0
  for(let i=0;i<count;i++){
   if(!place(o,i))continue
   o.updateMatrix()
   mesh.setMatrixAt(used,o.matrix)
   mesh.setColorAt(used++,new T.Color().setScalar(.55+.58*rand()))
  }
  mesh.count=used;scene.add(mesh)
 }
 scatter(new T.DodecahedronGeometry(1),0x756a56,1800,o=>{
  const a=(rand()-.31)*36,b=rand()*46-12,y=chart.height(x+a,z+b)
  if(y<-.38||y>.85)return false
  const r=.014+.086*rand()**4+(rand()<.025?.32:0)
  o.position.set(a,y,b);o.scale.set(r,r*(.26+rand()*.42),r*.72);o.rotation.set(rand()*.5,rand()*6,.16)
  return true
 })
 const trees=[[],[],[],[]]
 for(let i=0;i<2600;i++){
  const a=rand()*330-140,b=rand()*320-145,y=chart.height(x+a,z+b)
  if(y>1.08+rand()*1.2)trees[i%4].push([a,b,y,.39+rand()*.74,rand()*6])
 }
 const leaves=new T.MeshLambertMaterial({map:sprays,side:T.DoubleSide,alphaTest:.42,vertexColors:true})
 for(const [form,group] of trees.entries()){
  const [trunk,boughs]=shape(form,0)
  const plant=(o,i)=>{
   const [a,b,y,scale,turn]=group[i]
   o.position.set(a,y-.33,b);o.scale.setScalar(scale);o.rotation.y=turn
   return true
  }
  scatter(trunk,0x563e28,group.length,plant)
  scatter(boughs,leaves,group.length,plant)
 }
}
