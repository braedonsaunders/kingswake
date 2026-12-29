import {weathering} from './seasonView.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {pools} from '../shared/wildlife.js'

// One draw for a little family of mallards. Scales and all offsets in metres.
function mallards(){
 const parts=[]
 function oval(colour,x,y,z,w,h,l,pitch=0){
  const g=new T.SphereGeometry(1,12,8).scale(w,h,l).rotateX(pitch).translate(x,y,z)
  const c=new T.Color(colour),colors=[]
  for(let i=0;i<g.attributes.position.count;i++)colors.push(...c.toArray())
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));parts.push(g)
 }
 oval(0xb6aa91,0,.045,0,.116,.106,.258)
 oval(0x653620,0,.072,-.144,.103,.097,.13)
 oval(0x174131,0,.145,-.153,.048,.074,.052)
 oval(0xe3d9be,0,.145,-.154,.051,.015,.053)
 oval(0x12533f,0,.217,-.169,.062,.064,.072)
 oval(0xd79a26,0,.202,-.254,.041,.014,.067,-.075)
 oval(0x292520,0,.112,.188,.064,.031,.124,-.34)
 for(const f of [-1,1]){
  oval(0x776855,.083*f,.088,.046,.038,.052,.177,.13)
  oval(0x23385e,.108*f,.084,.085,.017,.023,.066,-.14)
  oval(0x17130c,.055*f,.231,-.189,.009,.009,.009)
 }
 const geo=mergeGeometries(parts)
 for(const p of parts)p.dispose()
 return geo
}
export function quayDucks(site){
 const at=pools[site.d.port.id]
 if(!at)return
 const p=site.d.local(at.x,at.z),duck=new T.Object3D()
 const flock=new T.InstancedMesh(mallards(),new T.MeshStandardMaterial({vertexColors:true,roughness:.93}),4)
 flock.name='Mallards';flock.frustumCulled=false;flock.receiveShadow=true
 for(let k=0;k<4;k++)flock.setColorAt(k,new T.Color(k===0?0xffffff:k===1?0xcc9668:0xe6ba77))
 site.root.add(flock)
 return {
  update(t,eye){
   flock.visible=weathering.snow<.12&&Math.hypot(p.x-eye.x,p.z-eye.z)<86
   if(!flock.visible)return
   for(let i=0;i<4;i++){
    const a=t*.137+site.d.seed%6-i*.56,r=2.8+.43*Math.sin(i*7+t*.165)
    duck.position.set(p.x+r*Math.sin(a),.012*Math.sin(1.9*t+2*i),p.z+2.15*Math.cos(a))
    duck.rotation.set(.05*Math.sin(t*2+i),Math.atan2(-r*Math.cos(a),2.15*Math.sin(a)),.04*Math.sin(t+i),'YXZ')
    duck.scale.setScalar([1,.89,.46,.42][i])
    duck.updateMatrix();flock.setMatrixAt(i,duck.matrix)
   }
   flock.instanceMatrix.needsUpdate=true
  },
  dispose(){flock.removeFromParent();flock.dispose();flock.geometry.dispose();flock.material.dispose()}
 }
}
