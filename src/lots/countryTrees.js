import * as T from 'three'
import {strips,tube} from '../woodlandTrees.js'
import {skin,scale} from '../surfaces.js'

// Same scan, UV pitch, pigment and relief as the pine bark on the near
// trees. The trunks are short enough to use the town's static instances.
export function fruitBark(){
 return skin(new T.MeshStandardMaterial({name:'Orchard · bark',vertexColors:true}),
  'pine',{unit:[scale('pine')[0]*2,4],tone:[.2,.16,.125],own:.6,bump:1.68})
}
const {sin,cos,PI}=Math
const V=(x,y,z)=>new T.Vector3(x,y,z)
export function fruitTree(far){
 const mesh=strips()
 const bole=[V(0,-.65,0),V(-.01,.03,0),V(-.06,.21,0),V(-.09,.44,.04),V(-.05,.72,.09),
  V(.08,1,.11),V(.17,1.25,.06),V(.16,1.49,.01),V(.09,1.77,-.09),V(.12,2,-.12),
  V(.24,2.23,-.08),V(.35,2.45,.12),V(.45,2.76,.16),V(.51,3.23,.08),V(.53,3.9,.02)]
 const tint=y=>[.83+.13*sin(y*3),.91,.84]
 tube(mesh,bole,[.53,.48,.35,.3,.27,.23,.245,.23,.185,.17,.142,.12,.1,.068,.024],far?7:19,1,true,true,tint)
 if(!far)for(let i=0;i<7;i++){
  const a=i*2*PI/7,p=(r,h)=>V(r*cos(a)-.06,h,r*sin(a))
  tube(mesh,[p(.04,.57),p(.16,.31),p(.38,.15),p(.56,.07),p(.86,-.04),p(1.24,-.27)],
   [.156,.17,.139,.106,.062,.011],9,.84,false,true,tint)
 }
 // From a common low fork to the sprays of the old dairy apple.
 for(let i=0;i<16;i++){
  const a=i*2.4,r=2.5-i*.105,y=2.45+i*.125+.3*sin(i),x=.57+r*cos(a),z=r*sin(a)
  const base=bole[6+Math.floor(i*.45)],end=V(x,y,z)
  const joint=(t,h,k)=>base.clone().lerp(end,t).add(V(-k*sin(a),h,k*cos(a)))
  const b=joint(.43,-.13,.13),c=joint(.68,-.08,.17)
  const radius=.133-.0052*i
  tube(mesh,[base,joint(.17,.05,.04),b,c,joint(.84,.02,.06),end],
   [radius,radius*.89,radius*.77,radius*.58,radius*.41,.016],far?4:8,.96,false,true,tint)
  if(!far)for(const f of [-1,1]){
   const twig=end.clone().add(V(.47*cos(a+f),.45,.55*sin(a+f)))
   tube(mesh,[c,twig.clone().lerp(c,.53).add(V(.1,.09,.12)),twig],[radius*.41,.028,.007],5,.86,false,true,tint)
  }
 }
 return mesh.finish()
}
