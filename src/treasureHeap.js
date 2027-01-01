import * as T from 'three'
import {valuableModel} from './valuables.js'
import {hash} from './timbers.js'

// Strike a raised rim and a split kite into the face. Share one indexed
// mesh across all open chests, even the one lifted out of a dig.
let heap
export function treasureHeap(){
 if(heap)return heap.clone()
 const positions=[],colors=[],indices=[],point=new T.Vector3(),rot=new T.Euler(),tint=new T.Color()
 let seed=0
 const rand=()=>hash(++seed,17)
 function coin(x,y,z,r,pitch,roll,silver,light,stamp){
  rot.set(pitch,rand()*6.28,roll,'ZXY')
  tint.set(silver?0xd3dfea:0xe68143).multiplyScalar(light)
  function vertex(u,h,v,k){
   point.set(u*r,h*r,v*r).applyEuler(rot)
   positions.push(point.x+x,point.y+y,point.z+z)
   colors.push(tint.r*k,tint.g*k,tint.b*k)
   return positions.length/3-1
  }
  const sides=stamp?18:11
  let prev
  for(const [radius,h,k] of stamp?[[.94,-.14,.32],[1,-.09,.84],[1,.085,.48],[.96,.15,1.45],[.83,.15,1.16],[.79,.09,.54],[.66,.09,.98]]:[[1,-.15,.28],[1,.13,1]]){
   const start=positions.length/3
   for(let j=0;j<sides;j++){
    const a=j*2*Math.PI/sides,next=(j+1)%sides
    vertex(radius*Math.sin(a),h,radius*Math.cos(a),k)
    if(prev!=null)indices.push(prev+j,prev+next,start+j,start+j,prev+next,start+next)
   }
   prev=start
  }
  for(let j=1;j<sides-1;j++)indices.push(prev,prev+j,prev+j+1)
  if(stamp){
   const a=vertex(0,.13,.6,.5),b=vertex(.4,.13,0,.68),c=vertex(0,.13,-.6,.5),d=vertex(-.4,.13,0,.58),e=vertex(0,.19,0,1.5)
   indices.push(a,b,e,b,c,e,c,d,e,d,a,e)
  }
 }
 // Stagger successive layers. Let the leather sink into the right side,
 // and darken the money in the hollows against the box and under the bag.
 for(let layer=0;layer<5;layer++)for(let row=0;row<8;row++)for(let col=0;col<13;col++){
  const x=(col-6)*.064+.021*((row+layer)%2-.5)+.014*(rand()-.5),z=(row-3.5)*.059+.024*(rand()-.5)
  const pocket=Math.max(0,1-Math.hypot(x-.19,z+.025)/.19)
  const mound=Math.max(0,1-(x+.08)**2*5-z*z*13)
  const y=.352+layer*.021+.114*mound+.017*Math.sin(x*23+z*11)-.058*pocket+.014*rand()
  const shade=Math.min(1,2.2-4.5*Math.abs(x),2.2-8.2*Math.abs(z))*(1-.75*pocket)*(.24+.19*layer)
  coin(x,y,z,.032+.009*rand(),1.05*(rand()-.5)+z,1.06*(rand()-.5)-x,rand()<.54,shade,layer>=3)
 }
 for(const [x,z,y,n] of [[-.28,.08,.513,7],[-.20,.1,.53,4],[.04,-.105,.51,8]]){
  for(let i=0;i<n;i++)coin(x+.002*i,y+.011*i,z,.038,.03,-.05,i!==2,.83+.053*i,true)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setIndex(indices)
 geometry.computeVertexNormals()
 heap=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,metalness:.43,roughness:.34}))
 const pouch=valuableModel('pursePouch')
 pouch.scale.setScalar(2.32)
 pouch.position.set(.20,.51,-.025)
 pouch.rotation.set(-1.18,-.62,.08,'YXZ')
 heap.add(pouch)
 for(const m of [heap,pouch])m.userData.shared=m.castShadow=m.receiveShadow=true
 return heap.clone()
}
