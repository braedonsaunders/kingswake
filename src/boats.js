import * as T from 'three'
import {Mason,sides} from './portsMason.js'
import {yard,moulding,cream,honey} from './shipwright.js'
import {openBoat,oar} from './boatwright.js'
import {ropeGeometry} from './cordage.js'
import {stock} from './props.js'
import {burning} from './flames.js'
import {carry} from './optics.js'

// The skiff somebody rows, bow to -Z and the waterline at y=0.
const {sin,cos,min,max,exp,PI}=Math
let made
function build(){
 const b=new Mason(),o=openBoat(b,{L:4.5,B:1.72,D:.3,F:.5,rise:.3,stern:.66,strakes:8,paint:0x5e2f26,trim:0xc9b48a,floor:.1,ribs:.36,head:.18,
  bench:[[-.43,.4,.26],[.245,.4,.29],[.66,.41,.27]],rowing:[THOLE/2.25]})
 // Short decks at the ends, over a locker in the bow.
 const cut=(from,to,y,n=6)=>{for(let k=-5;k<5;k++){
  const at=t=>o.within(t,y,-.014),q=[]
  for(let i=0;i<n;i++){
   const t=from+(to-from)*i/n,u=from+(to-from)*(i+1)/n,lie=(t,x)=>[max(-at(t),min(at(t),x*.12)),y+.012*cos(x*.4),t*o.half]
   q.push([lie(u,k+.03),lie(u,k+.97),lie(t,k+.97),lie(t,k+.03)])
  }
  for(const f of q)b.face('deck',honey,...f,.74+.05*(k&3),[0,.1+(k&7)/13,0,.16+(k&7)/13,.1,.16+(k&7)/13,.1,.1+(k&7)/13])
 }}
 cut(-.94,-.72,.57)
 moulding(b,'oak',0x664632,[[-o.within(-.72,.57,-.014),.556,-.72*o.half],[o.within(-.72,.57,-.014),.556,-.72*o.half]],[0,0,1],[[-.02,-.03],[.018,-.03],[.018,.03],[-.02,.03]])
 b.put('coil',.08,.115,-1.32,.8,.5)
 b.put('bucket',-.36,.115,1.02,1.1,.62)
 b.put('fishbasket',.3,.115,1.05,.4,.55)
 b.put('shiplamp',0,.57,-1.86,0,.56)
 // The painter trails from the ring in the stem.
 const line=ropeGeometry([[0,.62,-2.29],[.05,.44,-2.35],[.13,.26,-2.31],[.2,.08,-2.22],[.21,-.1,-2.16]],.013,7),wood=yard()
 // A hand of water on the floorboards. The tilted edge disappears
 // under the high boards as the water runs to the other side.
 const pool=new T.PlaneGeometry(2,2,4,20).rotateX(-PI/2),p=pool.attributes.position
 for(let i=0;i<p.count;i++){
  const t=p.getZ(i)*.81,x=p.getX(i)
  p.setXYZ(i,x*o.within(t,o.floor,-.035),.004*cos(x*4+t*15),t*o.half)
 }
 pool.computeVertexNormals()
 const water=new T.MeshStandardMaterial({name:'Water in the skiff',color:0x435642,roughness:.21,transparent:true,opacity:.66,depthWrite:false})
 return {o,pool,water,goods:b.goods,parts:[...Object.entries(b.batches).map(([k,v])=>[v.geometry(),wood[k]]),[line,wood.hemp]]}
}
// Where the pins stand, and how much of an oar is inboard and out.
const THOLE=.04,IN=.7,OUT=1.95
function oars(root,o){
 return sides.map(e=>{
  const b=new Mason(),g=new T.Group(),p=o.at(e,THOLE/o.half,1,-.004)
  // Drawn along +X from the thole, then swung out to its own side.
  oar(b,[-e*IN,0,0],[e*OUT,0,0],{r:.021,wide:.078,flat:[0,.25,1]})
  b.cord([...Array(15).keys()].map(i=>[e*.004*(i%2),.034*sin(i*PI/3.5),.034*cos(i*PI/3.5)]),.006,cream,5)
  g.add(b.finish(yard()));g.position.set(p[0],p[1]+.062,p[2]);root.add(g)
  // Where a fist closes on it, and where it meets the water.
  const grip=new T.Object3D(),blade=new T.Object3D();grip.position.set(-e*(IN-.075),0,0);blade.position.set(e*(OUT-.2),0,0);g.add(grip,blade)
  return Object.assign(g,{grip,blade})
 })
}
export function makeSkiff(){
 made??=build()
 const root=new T.Group()
 root.name='Skiff'
 for(const part of made.parts){const m=new T.Mesh(...part);m.castShadow=m.receiveShadow=true;root.add(m)}
 root.add(stock(made.goods))
 const pair=oars(root,made.o)
 const puddle=new T.Mesh(made.pool,made.water)
 puddle.visible=false;root.add(puddle)
 root.slosh=(water,pitch,roll,t)=>{
  puddle.visible=water>0
  if(!water)return
  const fill=water/100
  puddle.position.y=made.o.floor+.006+.085*fill
  puddle.rotation.set(.034*Math.tanh(-pitch*9+sin(t*3.4)*.37),0,.084*Math.tanh(-roll*11+sin(t*4.7)*.46))
  puddle.scale.set(.61+.39*fill,1,.5+.5*fill)
 }
 let lit=0,work=0
 // left and right are how hard each arm pulls, or backs; beat is where in the
 // stroke they are. Blades bite on the way aft, clear the water on the way
 // forward, and lie along the gunwale when nobody has hold of them.
 root.oars=(left,right,beat,manned=0,dt=.016,night=0)=>{
  if(night>.3&&!lit){lit=1;root.add(burning([['wick',0,.69,-1.86,.03,.055],['halo',0,.73,-1.86,1.1,1.1]]))}
  work+=(manned-work)*(1-exp(-dt*5))
  pair.forEach((g,i)=>{
   const e=i?1:-1,pull=i?right:left,busy=min(1,Math.abs(pull)*1.6),dip=cos(beat)
   // Resting on the oars, the blades trail level, a hand above the water.
   const swing=sin(beat)*.5*Math.sign(pull)*busy,lift=-.235-.13*dip*busy+.05*(1-busy)
   g.rotation.set(-.42*max(0,-dip)*busy,-e*((1-work)*1.16+work*(swing+.06)),e*((1-work)*-.045+work*lift),'YXZ')
  })
 }
 root.blades=pair.map(g=>g.blade);root.grips=pair.map(g=>g.grip)
 root.oars(0,0,0,0,1)
 return carry(root,1.3,1.4,3.1,-.4)
}
