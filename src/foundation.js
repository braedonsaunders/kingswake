import * as T from 'three/webgpu'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {pieces} from '../shared/carpentry.js'
import {plans,seeded} from '../shared/rules.js'
import {makePiece,fitPanels,oakFinish} from './carpentry.js'
import {graniteMasonry} from './webgpu/stonework.js'
import {skin} from './surfaces.js'
import {building,furnishing} from './frontier.js'
import {stock} from './props.js'
import {workModel,glow,isYard} from './holdWorks.js'
import {dressing} from './holdDress.js'

const real=typeof document!=='undefined'
const timber=new T.MeshStandardMaterial({roughness:.84,vertexColors:true,name:'Footing · timber'}),masonry=graniteMasonry({coursed:false,vertexColors:true}),brickwork=new T.MeshStandardMaterial({roughness:.95,vertexColors:true,name:'Footing · brick'})
const flagging=new T.MeshStandardMaterial({roughness:.9,vertexColors:true,name:'Footing · flags'})
if(real){skin(flagging,'flags',{unit:3,tone:[.55,.51,.45],bump:1.2});skin(brickwork,'brick',{unit:1,tone:[.58,.33,.25],own:.45,bump:1.3});oakFinish(timber)}
const up=new T.Vector3(0,1,0)
const gray=0x9d9280,oak=0x704328,heart=0x482e20,bronze=0xa97c43,clay=0x9a5a42,flags=0x9d9281
// Stone and brick are the floor as well as what is under it.
const paved=b=>b.kind==='deck'&&!!b.block
function substructure(b){
 const {w,d}=plans[b.kind],h=w/2-.25,k=d/2-.25
 const out=[],stones=[],bricks=[],slabs=[],rng=seeded(131)
 function bar(x,y,z,w,h,d,color,rot,shift=rng()){
  const g=new T.BoxGeometry(w,h,d),rock=color===gray||color===clay||color===flags,{uv,normal:n}=g.attributes
  // In metres, with the grain along the longest edge.
  for(let i=0;i<uv.count;i++){
   const side=Math.abs(n.getX(i))>.5,top=Math.abs(n.getY(i))>.5
   let a=uv.getX(i)*(side?d:w),b=uv.getY(i)*(top?d:h)
   if(!rock&&(side?d:w)<(top?d:h))[a,b]=[b,a]
   uv.setXY(i,a/(rock?1:1.1)+shift*3,b/(rock?1:.95)+shift*7)
  }
  if(rot)g.applyQuaternion(rot)
  g.translate(x,y,z)
  // The brick has its own colour already.
  const c=new T.Color(color===clay?0xb5aaa2:color===flags?0xd8d2c8:color).multiplyScalar(shift===0?.92:.84+.27*rng())
  const a=[]
  for(let i=0;i<g.attributes.position.count;i++)a.push(...c.toArray())
  g.setAttribute('color',new T.Float32BufferAttribute(a,3))
  ;(color===clay?bricks:color===flags?slabs:rock?stones:out).push(g)
 }
 function brace(a,b,width=.14,color=heart){
  const v=b.clone().sub(a),c=a.clone().lerp(b,.5),len=v.length()
  bar(c.x,c.y,c.z,width,len,width,color,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 if(b.posts){
  const anchors=[]
  for(const x of [-h,h])for(const z of [-k,k]){
   const depth=b.posts[anchors.length]
   const top=new T.Vector3(x,-.3,z)
   // The end grain used to share the exact plane of the boards.
   // Seat the post under the floor and expose only its proud tenon.
   bar(x,-(depth+.045)/2,z,.255,depth-.045,.255,heart)
   if(b.kind==='deck'&&!b.joinery?.floor)bar(x,-.036,z,.19,.1,.19,oak)
   for(let y=.47;y<depth-.18;y+=2.5){
    bar(x,-y,z,.292,.105,.292,0x322923)
    bar(x,-y,z,.304,.032,.304,bronze)
   }
   bar(x,-depth+.31,z,.44,.38,.44,gray)
   anchors.push({top,depth})
  }
  for(const [i,j]of [[0,1],[2,3],[0,2],[1,3]]){
   const a=anchors[i],c=anchors[j]
   const span=a.top.distanceTo(c.top)
   brace(a.top,c.top,.31,oak)
   const reach=Math.min(1.57,span*.48)
   for(const [from,to]of [[a,c],[c,a]]){
    if(from.depth<1.1||span<.75)continue
    brace(from.top.clone().setY(-Math.min(reach+.32,from.depth)),from.top.clone().lerp(to.top,reach/span),.17,oak)
   }
   for(let y=1.54;y<Math.min(a.depth,c.depth)-.4;y+=2.6){
    const lo=Math.min(y+2.6,a.depth,c.depth)
    const left=a.top.clone().setY(-y),right=c.top.clone().setY(-y)
    brace(left,right,.12,oak)
    if(lo-y>.95){
     brace(left,right.clone().setY(-lo))
     brace(right,left.clone().setY(-lo))
    }
   }
  }
  if(!pieces[b.kind])for(let i=0;i<d*4;i++)bar(0,-.24,-d/2+.125+i*.25,w,.18,.242,oak)
 }else if(b.skin==='brick'){
  const height=Math.max(.4,b.baseDepth||3.1)
  bar(0,-height/2-.065,0,w-.1,height,d-.1,clay);bar(0,-.15,0,w,.16,d,clay)
 }else if(b.block||!b.on&&!pieces[b.kind]&&b.kind!=='wall'){
  const height=Math.max(.4,b.baseDepth||3.1)
  bar(0,-height/2-.065,0,w-.24,height,d-.24,gray)
  // Cut a shorter last pair together so the corner never ends in a sliver.
  for(let top=.09;top<height;){
   const left=height+.065-top,h=left<.69?left:Math.min(.34+rng()*.24,left-.29)
   const y=-top-h/2
   function edge(size,draw){
    for(let n=-size/2+.06;n<size/2-.065;){
     const rest=size/2-.06-n,len=rest<1.12?rest:Math.min(.63+rng()*.82,rest-.44)
     draw(n+len/2,len)
     n+=len
    }
   }
   for(const side of [-1,1]){
    edge(w,(p,len)=>{const k=rng()*.05;bar(p,y,side*(d/2-.117+k/2),len-.014,h-.014,.145+k,gray)})
    edge(d,(p,len)=>{const k=rng()*.05;bar(side*(w/2-.12+k/2),y,p,.145+k,h-.014,len-.013,gray)})
   }
   top+=h
  }
 }
 if(paved(b)){
  // One slab to a bay, with the bond running on into the next one. Its top is
  // where the boards of a timber floor would be.
  bar(0,-.05,0,w,.1,d,b.skin==='brick'?clay:flags,null,0)
 }
 if(b.steps){
  for(let i=0;i<b.steps;i++){
   const z=d/2+.16+i*.32
   bar(0,-.235*(i+1)-.06,z,1.76,.12,.316,oak)
   bar(0,-.235*(i+1)-.115,z+.14,1.77,.08,.045,bronze)
  }
  for(const x of [-.68,.68])brace(new T.Vector3(x,-.26,d/2),new T.Vector3(x,-b.steps*.235-.26,d/2+b.steps*.32))
 }
 if(b.ladder){
  for(const x of [-.65,.65])bar(x,-b.ladder*.5,d/2+.76,.115,b.ladder+1.35,.115,oak)
  for(let y=.23;y<b.ladder;y+=.29)bar(0,-y,d/2+.76,1.33,.072,.105,oak)
  for(let i=0;i<4;i++)bar(0,-.06,d/2+.095+i*.19,1.72,.12,.18,oak)
 }
 const root=new T.Group()
 for(const [parts,material]of[[out,timber],[stones,masonry],[bricks,brickwork],[slabs,flagging]]){
  if(!parts.length)continue
  const m=new T.Mesh(mergeGeometries(parts),material)
  m.userData.localGeometry=true
  m.castShadow=m.receiveShadow=true
  root.add(m)
 }
 return root.children.length?root:undefined
}

export function structure(b,ground){
 const root=new T.Group(),lie=b.on?()=>0:ground&&((x,z)=>{const c=[1,0,-1,0][b.r],s=[0,1,0,-1][b.r];return ground(b.x+c*x+s*z,b.z-s*x+c*z)-b.y})
 if(isYard(b.kind)){
  // Made for the ground it stands on. Goods and lights come when it is done.
  const {root:frame,goods,lights}=workModel(b,lie)
  root.add(frame);if(b.done&&b.level)root.add(dressing(b,lie))
  if(b.done){if(goods.length)root.add(stock(goods));const fires=!b.doused&&glow(lights);if(fires)root.add(fires)}
  return root
 }
 if(!paved(b))root.add(pieces[b.kind]?makePiece(b.kind,!!(b.block||b.posts||b.on),b.builders):building(b.kind,!!b.furniture,b.builders))
 fitPanels(root,b)
 const base=substructure(b)
 if(base)root.add(base)
 const loose=b.done&&!pieces[b.kind]?furnishing(b.kind,!!b.furniture,b.builders):[]
 if(loose.length)root.add(stock(loose))
 if(b.done&&b.level)root.add(dressing(b,lie))
 return root
}
export function disposeBuild(o){
 o.removeFromParent()
 const lent=[]
 o.traverse(m=>{
  if(m.release&&m.name==='Goods'&&!m.isGoods)lent.push(m)
  if(m.userData.localGeometry)m.geometry?.dispose()
  if(m.userData.localMaterial)m.material?.dispose()
 })
 for(const m of lent)m.release()
}
// What is only planned is a drawing in the air. After dark it is a faint one.
const wires=new Set(),plain=new T.Color(0x81eade)
let dusk=1
export function dimPlans(day){const k=.13+.87*Math.min(1,Math.max(0,day));if(Math.abs(k-dusk)<.004)return;dusk=k;for(const m of wires)m.color.copy(plain).multiplyScalar(k)}
export function construction(o,b){
 // Real masonry, supports and timberwork rise from the surveyed footing up.
 const bounds=new T.Box3().setFromObject(o)
 const plane=new T.Plane(new T.Vector3(0,-1,0),0)
 const future=plane.clone().negate()
 const wire=new T.MeshBasicMaterial({transparent:true,opacity:.24,color:0x81eade})
 wire.color.multiplyScalar(dusk);wires.add(wire);wire.addEventListener('dispose',()=>wires.delete(wire))
 // WebGPU takes its planes from the group, including in the shadow pass.
 const built=new T.ClippingGroup(),planned=new T.ClippingGroup()
 built.clippingPlanes=[plane];built.clipShadows=true
 planned.clippingPlanes=[future]
 let first=true
 planned.add(o.clone())
 planned.traverse(m=>{
  if(!m.isMesh)return
  m.material=wire;m.castShadow=false;m.receiveShadow=false
  m.userData.localGeometry=false;m.userData.localMaterial=first
  first=false
 })
 for(const child of [...o.children])built.add(child)
 o.add(built,planned)
 const y=Math.max(bounds.min.y,-.65)
 return ratio=>{
  plane.constant=b.y+y+(bounds.max.y-y)*ratio
  future.constant=-plane.constant
 }
}
