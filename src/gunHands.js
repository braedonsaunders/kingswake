// Hands for guns. The open glove of the prop library, its fingers and thumb bent
// joint by joint into the few holds a gun needs, once, when it is first wanted.
import * as T from 'three'
import {single,whenReady} from './props.js'

const page=typeof document!=='undefined',{sin,cos}=Math,soft=(x,a,b)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// The open hand points along -z with its thumb up and its palm to -x, in metres.
// Every finger: from where to where across the hand, and its three knuckles [z, x].
const fingers={index:[.0095,.045],middle:[-.0205,.0095],ring:[-.0475,-.0205],little:[-.08,-.0475]}
const knuckles={index:[[-.006,.016],[-.043,.012],[-.068,.003]],middle:[[-.010,.017],[-.050,.012],[-.076,.002]],ring:[[-.006,.016],[-.045,.012],[-.069,.003]],little:[[.002,.013],[-.031,.010],[-.052,.003]]}
// Bends of each finger at its three joints, and a spread towards the thumb. The
// thumb: across the palm, down towards the fingers, and its own last joint.
export const holds={
 // Round a grip or the wrist of a stock, one finger in the guard.
 trigger:{index:[.62,.82,.42,.05],middle:[1.12,1.42,.72,0],ring:[1.2,1.42,.74,0],little:[1.22,1.38,.7,.03],thumb:[.66,-.14,.42]},
 // The same with the finger lying straight along the guard.
 rest:{index:[.1,.07,.05,.05],middle:[1.12,1.42,.72,0],ring:[1.2,1.42,.74,0],little:[1.22,1.38,.7,.03],thumb:[.66,-.14,.42]},
 // Under a fore-end: open to carry, closed enough to keep.
 cradle:{index:[.5,.72,.42,.03],middle:[.55,.78,.46,0],ring:[.62,.82,.46,0],little:[.7,.82,.44,-.03],thumb:[.16,.12,.3]},
 // Something small between the thumb and two fingers.
 pinch:{index:[.98,.7,.3,-.02],middle:[1.05,.78,.36,.02],ring:[1.25,1.3,.7,0],little:[1.3,1.35,.7,0],thumb:[.86,.36,.34]},
 // All the way round a rod, a cylinder or a lever.
 fist:{index:[1.02,1.34,.66,0],middle:[1.12,1.4,.7,0],ring:[1.2,1.4,.72,0],little:[1.24,1.36,.7,.03],thumb:[.7,.2,.5]}
}
const thumbs={root:[.012,.046,.052],joint:[.004,.061,.008]}
const made=new Map(),v=new T.Vector3(),n=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler()
// About a line parallel to y through (x, z).
function curl(p,m,z,x,a){
 if(a<1e-4)return
 const c=cos(a),s=sin(a),dx=p.x-x,dz=p.z-z
 p.x=x+dx*c+dz*s;p.z=z+dz*c-dx*s
 const mx=m.x,mz=m.z;m.x=mx*c+mz*s;m.z=mz*c-mx*s
}
export function bend(position,normal,hold){
 const h=holds[hold],r=new T.Vector3(...thumbs.root),j=new T.Vector3(...thumbs.joint)
 for(let i=0;i<position.count;i++){
  v.fromBufferAttribute(position,i);n.fromBufferAttribute(normal,i)
  const x=v.x,y=v.y,z=v.z
  // Its own flesh lies above a line from the crotch of the thumb to the wrist.
  const thumb=soft(y-.0375-Math.max(0,z)*.1,-.004,.012)*soft(.078-z,0,.034)*(z<.012?(y>.0395?1:0):1)
  if(thumb<.999&&z<.03){
   let who='little';for(const f in fingers)if(y>=fingers[f][0]&&y<fingers[f][1])who=f
   const f=h[who],k=knuckles[who],w=1-thumb,a=[k[0][0]+.013,k[0][0]-.015,k[1][0]+.010,k[1][0]-.010,k[2][0]+.008,k[2][0]-.008]
   curl(v,n,k[2][0],k[2][1],f[2]*(1-soft(z,a[5],a[4]))*w)
   curl(v,n,k[1][0],k[1][1],f[1]*(1-soft(z,a[3],a[2]))*w)
   curl(v,n,k[0][0],k[0][1],f[0]*(1-soft(z,a[1],a[0]))*w)
   v.y+=f[3]*Math.max(0,k[0][0]-z)*w
  }
  if(thumb>.001){
   const [over,down,tip]=h.thumb
   const last=1-soft(z,j.z-.012,j.z+.012)
   if(last>0){q.setFromEuler(e.set(-tip*.45*last*thumb,tip*last*thumb,0));v.sub(j).applyQuaternion(q).add(j);n.applyQuaternion(q)}
   q.setFromEuler(e.set(-down*thumb,over*.55*thumb,over*.95*thumb,'ZYX'));v.sub(r).applyQuaternion(q).add(r);n.applyQuaternion(q)
  }
  // The gauntlet is drawn in to go under a sleeve.
  const narrow=1-.44*soft(z,.04,.08);v.x=.009+(v.x-.009)*narrow;v.y=-.005+(v.y+.005)*narrow
  position.setXYZ(i,v.x,v.y,v.z);n.normalize();normal.setXYZ(i,n.x,n.y,n.z)
 }
}
// A right hand holding nothing yet. Mirror it for the left.
export function gunHand(hold){
 const root=single('gloveswim',{close:true,own:'hide'})
 root.name='hand · '+hold
 const wear=()=>{
  const m=root.children[0]
  if(!m)return
  if(!made.has(hold)){
   const from=m.geometry,index=from.index.array,map=new Map(),list=[],cut=new Uint16Array(index.length)
   index.forEach((k,i)=>{let to=map.get(k);if(to==null){to=list.length;map.set(k,to);list.push(k)}cut[i]=to})
   const g=new T.BufferGeometry()
   for(const [name,a] of Object.entries(from.attributes)){
    const size=a.itemSize,array=name==='normal'?new Float32Array(list.length*3):new a.array.constructor(list.length*size)
    list.forEach((k,i)=>{for(let c=0;c<(name==='normal'?3:size);c++)array[i*(name==='normal'?3:size)+c]=name==='normal'?a.getComponent(k,c):a.array[k*size+c]})
    g.setAttribute(name,new T.BufferAttribute(array,name==='normal'?3:size,name==='normal'?false:a.normalized))
   }
   g.setIndex(new T.BufferAttribute(cut,1));bend(g.attributes.position,g.attributes.normal,hold)
   g.computeBoundingSphere();g.userData.shared=true;made.set(hold,g)
  }
  m.geometry=made.get(hold);m.frustumCulled=false
 }
 if(page)whenReady(wear)
 return root
}
