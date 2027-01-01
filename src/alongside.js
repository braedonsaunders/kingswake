import * as T from 'three'
import {Mason,holdPalette} from './holdWorks.js'
import {yard} from './shipwright.js'
import {lay} from './cordage.js'
import {onStocks} from '../shared/longSlip.js'
import {gangway} from '../shared/gangway.js'
import {form} from '../shared/hullDeck.js'
import {moorings} from '../shared/streets.js'
// What holds a ship to a town's pier: a plank with a rope to hang on to, and a
// line from either end of her. She moves a little on the water, so they do too.
const {min,max,abs,hypot,atan2,sin,PI}=Math,bends=9
const ash=0x9d7d58,tar=0x5b4330
function plankMesh(L,rise,run){
 const b=new Mason()
 if(rise>run*.48){
  // Cut the treads level when the ship is at rest. The two side
  // stringers follow the same incline as the walkable surface.
  for(const f of [-1,1])b.box('oak',tar,f*.53,-.17,L/2,.075,.25,L,.77)
  const n=Math.ceil(rise/.21),half=(run/n+.04)/2
  for(let i=0;i<n;i++){
   const z=(i+.5)*L/n
   const end=f=>[0,(rise*f*half-.028*run)/L,z+(run*f*half+.028*rise)/L]
   b.beam('oak',ash,end(-1),end(1),1.04,.056)
  }
 }else{
  for(const f of [-1,0,1])b.box('oak',ash,f*.35,-.06,L/2,.34,.055,L,.86)
  for(const z of [.42,L*.5,L-.42])b.box('oak',tar,0,-.105,z,1.04,.05,.11,.7)
  for(let i=1,n=Math.round(L/.34);i<n;i++)b.box('oak',tar,0,-.004,i*L/n,.96,.026,.045,.8)
 }
 return b.finish(holdPalette())
}
export function makeAlongside(scene,chart,g){
 const up=new T.Vector3(0,1,0),a=new T.Vector3(),b=new T.Vector3(),v=new T.Vector3(),top=new T.Vector3(),end=new T.Vector3(),o=new T.Object3D(),strand=new T.CylinderGeometry(.024,.024,1,7,1,true),uv=strand.attributes.uv,shown=new Map()
 for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*Math.round(.5/(lay*.024)))
 strand.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(uv.count*3).fill(.86),3))
 let hemp
 function build(s,dock){
  const f=form(s.hull),{at,along:dz,rail,high,low,outer,side}=dock,root=new T.Group()
  const L=hypot(outer-rail,high-low)
  const way=plankMesh(L,high-low,outer-rail);root.add(way);way.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}})
  // Steps down the inside of the bulwark. The last tread meets open deck.
  const stair=new Mason(),n=max(2,Math.ceil((high-dock.inside.y)/.22))
  for(let i=0;i<n;i++){
   const t=i/n,x=side*rail*(1-t)+dock.inside.x*t,z=dz*(1-t)+dock.inside.z*t
   stair.box('oak',ash,x,high+(dock.inside.y-high)*t-.06,z,.35,.08,1.04,.85)
  }
  // A post on either side of the way out, with a white rope and a pennant, so
  // that it can be found from the other end of her.
  for(const e of [-1,1]){
   const z=dz+e*.66,x=side*(rail-.03)
   stair.beam('oak',0xe9e2d0,[x,high-.5,z],[x,high+1.02,z],.075,.075)
   stair.box('oak',0xb8862f,x,high+1.02,z,.13,.09,.13,1)
   stair.cord([[x,high+.86,z],[x+side*.1,high+.7,z],[side*(rail+(outer-rail)*.5),(high+low)/2+.72,z],[side*(outer-.1),low+.86,z]],.021,0xf1ead9,6)
   stair.beam('oak',0xe9e2d0,[side*(outer-.1),low-.03,z],[side*(outer-.1),low+.9,z],.06,.06)
  }
  stair.beam('oak',0xe9e2d0,[side*(rail-.03),high+1,dz-.66],[side*(rail-.03),high+2.15,dz-.66],.05,.05)
  for(let i=0;i<7;i++)stair.box('oak',i%2?0xf1ead9:0xb0302a,side*(rail-.03),high+1.98,dz-.55+i*.1,.02,.3*(1-i/8),.1,1)
  const steps=stair.finish(holdPalette());root.add(steps)
  const rig={root,way,steps,L,low,rail:new T.Vector3(side*rail,high,dz),side}
  if(!at){scene.add(root);return rig}
  const {D,h}=at
  hemp??=yard().hemp;const rope=new T.InstancedMesh(strand,hemp,2*bends);rope.castShadow=true;rope.frustumCulled=false;rope.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(rope)
  // The nearest post beyond each end of her.
  const big=D.piers.filter(p=>p.x===at.centre),posts=big.flatMap(p=>moorings(p).map(t=>({z:p.front-t,y:p.y+.42+(p.end-p.y)*(t-.26)/p.d})))
  const lines=[-1,1].map(e=>{const u=e*.8,z=at.lz+e*(h.L/2+1.2),p=posts.reduce((a,b)=>abs(a.z-z)<abs(b.z-z)?a:b),w=D.world(at.rim-.23,p.z);return {from:new T.Vector3(-f.width(u)*.97,f.sheer(u)+f.wall(u)*.55,u*f.half),to:new T.Vector3(w.x,p.y,w.z)}})
  for(const line of lines){
   v.copy(line.from).applyAxisAngle(up,-s.yaw)
   v.x+=s.x;v.z+=s.z
   line.rest=v.distanceTo(line.to)
  }
  scene.add(root);return {...rig,rope,lines}
 }
 function ladder(s,buoy=false){
  const b=new Mason(),f=form(s.hull),high=f.sheer(0)+f.wall(0)+.25
  for(const side of [-1,1]){
   const x=side*(f.width(0)+.21)
   for(const z of [-.32,.32]){
    b.beam('oak',tar,[x,-.75,z],[x,high,z],.06,.06)
    b.beam('oak',ash,[x,high,z],[x-side*.45,high-.18,z],.055,.055)
   }
   for(let y=high-.22;y>-.75;y-=.31)b.box('oak',ash,x,y,0,.14,.06,.74,.84)
  }
  if(buoy){
   const x=f.width(0)+3
   b.put('buoy',-x,-.12,0,0,2.2,0xda612d)
   b.cord([[-x,.35,0],[-x+1,.55,.9],[-f.width(0),high-1,2]],.043,tar,8)
  }
  const root=b.finish(holdPalette());scene.add(root);return {root,ladder:true}
 }
 const key=(id,s)=>id+':'+s.port+':'+s.hull+(s.second?':second':'')+(onStocks(s)?':blocks':s.waiting?':ladder':'')
 return {
  begin(){for(const o of shown.values())o.seen=false},
  // model: her root, already where the water has put it this frame.
  // off: how far her plank and her lines have been let go of, while she leaves or comes in.
  tie(id,s,root,off=null){
   const k=key(id,s);let q=shown.get(k)
   if(!q){
    const dock=gangway(chart,g.w.province,s)
    if(!dock?.foot&&!dock?.distant&&!s.waiting)return
    shown.set(k,q=dock?.foot?build(s,dock):ladder(s,!!dock?.distant))
   }
   if(q.ladder){
    q.seen=true;q.root.position.copy(root.position);q.root.quaternion.copy(root.quaternion);return
   }
   q.seen=true;root.updateMatrixWorld();q.steps.position.copy(root.position);q.steps.quaternion.copy(root.quaternion);top.copy(q.rail);root.localToWorld(top)
   // The top is hooked over her side. The bottom slides about on the pier.
   const rise=max(-q.L,min(q.L,top.y-q.low)),yaw=s.yaw
   v.set(q.side*Math.cos(yaw),0,q.side*sin(yaw));q.way.position.copy(top);const p=off?.plank||0,l=off?.lines||0;q.way.position.addScaledVector(v,p*q.L*.85);q.way.position.y+=(q.low+.06-top.y)*p
   q.way.rotation.set(Math.asin(rise/q.L*(1-p)),atan2(v.x,v.z),0,'YXZ');q.steps.visible=p<.5
   if(!q.rope)return
   q.rope.visible=l<.98
   q.lines.forEach(({from,to,rest},i)=>{
    a.copy(from);root.localToWorld(a);v.copy(a)
    // Let go, the end of it drops off the post and is hauled in over the side.
    const slack=max(.005,.038+.007*rest+rest-a.distanceTo(to))
    const sag=min(.72,Math.sqrt(.375*rest*slack))*(1-l)+l*.5
    end.lerpVectors(to,v,l*.96);end.y-=sin(PI*min(1,l*1.15))*.9
    for(let j=1;j<=bends;j++){
     b.lerpVectors(v,end,j/bends);b.y-=sag*sin(j*PI/bends);o.position.lerpVectors(a,b,.5)
     const l=b.distanceTo(a);o.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize());o.scale.set(1,l+.01,1);o.updateMatrix();q.rope.setMatrixAt(i*bends+j-1,o.matrix);a.copy(b)
    }
   });q.rope.instanceMatrix.needsUpdate=true
  },
  end(){for(const [k,q] of shown)if(!q.seen){scene.remove(q.root);q.root.getObjectByName('Goods')?.release?.();q.root.traverse(m=>m.isMesh&&m!==q.rope&&m.geometry.dispose());q.rope?.dispose();shown.delete(k)}}
 }
}
