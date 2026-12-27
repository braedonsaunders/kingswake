import * as T from 'three'
import {Mason,sides} from './portsMason.js'
import {yard,moulding,cream,honey,model} from './shipwright.js'
import {openBoat,oar} from './boatwright.js'
import {ropeGeometry} from './cordage.js'
import {stock} from './props.js'
import {burning} from './flames.js'
import {carry} from './optics.js'
import {vessel} from '../shared/navy.js'
import {moorings} from '../shared/rules.js'

// The boats of the homestead lake: the skiff somebody rows, bow to -Z and the
// waterline at y=0, and the ships that lie off waiting for the siege to lift.
const {sin,cos,min,max,exp,PI}=Math
let made
function build(){
 const b=new Mason(),o=openBoat(b,{L:3.5,B:1.36,D:.28,F:.45,rise:.27,stern:.66,strakes:7,paint:0x5e2f26,trim:0,floor:.1,ribs:.33,head:.18,
  bench:[[-.44,.33,.24],[.14,.33,.27],[.7,.33,.26]],rowing:[-.06]})
 // Short decks at the ends, over a locker in the bow.
 const cut=(from,to,y,n=6)=>{for(let k=-4;k<4;k++){
  const at=t=>o.within(t,y,-.014),q=[]
  for(let i=0;i<n;i++){
   const t=from+(to-from)*i/n,u=from+(to-from)*(i+1)/n,lie=(t,x)=>[max(-at(t),min(at(t),x*.12)),y+.012*cos(x*.4),t*o.half]
   q.push([lie(u,k+.03),lie(u,k+.97),lie(t,k+.97),lie(t,k+.03)])
  }
  for(const f of q)b.face('deck',honey,...f,.74+.05*(k&3),[0,.1+(k&7)/13,0,.16+(k&7)/13,.1,.16+(k&7)/13,.1,.1+(k&7)/13])
 }}
 cut(-.93,-.68,.5)
 moulding(b,'oak',0x664632,[[-o.within(-.68,.5,-.014),.488,-.68*o.half],[o.within(-.68,.5,-.014),.488,-.68*o.half]],[0,0,1],[[-.02,-.03],[.018,-.03],[.018,.03],[-.02,.03]])
 b.put('coil',.06,.115,-.86,.8,.42)
 b.put('bucket',-.3,.115,.78,1.1,.58)
 b.put('fishbasket',.19,.115,.72,.4,.5)
 b.put('shiplamp',0,.5,-1.42,0,.52)
 // The painter trails from the ring in the stem.
 const line=ropeGeometry([[0,.52,-1.79],[.05,.36,-1.84],[.13,.2,-1.8],[.2,.04,-1.72],[.21,-.12,-1.66]],.012,7),wood=yard()
 return {o,goods:b.goods,parts:[...Object.entries(b.batches).map(([k,v])=>[v.geometry(),wood[k]]),[line,wood.hemp]]}
}
function oars(root,o){
 return sides.map(e=>{
  const b=new Mason(),g=new T.Group(),p=o.at(e,-.06,1,-.004)
  // Drawn along +X from the thole, then swung out to its own side.
  oar(b,[-e*.62,0,0],[e*1.62,0,0],{r:.02,wide:.07,flat:[0,.25,1]})
  b.cord([...Array(15).keys()].map(i=>[e*.004*(i%2),.034*sin(i*PI/3.5),.034*cos(i*PI/3.5)]),.006,cream,5)
  g.add(b.finish(yard()));g.position.set(p[0],p[1]+.062,p[2]);root.add(g)
  return g
 })
}
export function makeSkiff(){
 made??=build()
 const root=new T.Group()
 root.name='Skiff'
 for(const part of made.parts){const m=new T.Mesh(...part);m.castShadow=m.receiveShadow=true;root.add(m)}
 root.add(stock(made.goods))
 const pair=oars(root,made.o)
 let lit=0,beat=0,work=0
 root.row=(dt,pace=0,night=0)=>{
  if(night>.3&&!lit){lit=1;root.add(burning([['wick',0,.61,-1.42,.03,.055],['halo',0,.65,-1.42,1.1,1.1]]))}
  work+=(min(1,pace*1.6)-work)*(1-exp(-dt*5));beat+=dt*(3.1+pace*1.7)*min(1,work*3)
  pair.forEach((g,i)=>{
   const e=i?1:-1,q=beat,dip=cos(q)
   // Blades bite on the way aft, clear the water on the way forward, and lie
   // along the gunwale when nobody is rowing.
   const swing=sin(q)*.52,lift=-.2-.15*dip
   g.rotation.set(0,-e*((1-work)*1.12+work*swing),e*((1-work)*-.045+work*lift),'YXZ')
  })
 }
 root.row(1)
 return carry(root,1.1,1.4,2.6,-.4)
}

// Ships at anchor. Each is as seaworthy as the player's own, and is fitted out
// one at a time so that nobody waits for them.
const names=['Second Cup','Marigold','Patience of Orla','Little Heron','Lanternwake']
const swell=(x,z,t)=>.045*sin(t*.9+x*.31+z*.17)
export function roadstead(scene){
 const fleet=[]
 let wait=0
 return {fleet,update(t,dt,day,clock){
  if(fleet.length<moorings.length&&(wait-=dt)<0){
   const [x,z,yaw,size,hull,fit]=moorings[fleet.length],s=vessel(-90-fleet.length,{id:'west',x,z,yaw},hull)
   Object.assign(s.fit,fit);Object.assign(s,{x,z,yaw,name:names[fleet.length],canvas:.02,crew:0})
   const m=model(s,false)
   m.root.scale.setScalar(size);scene.add(m.root)
   fleet.push({s,m});wait=.4
  }
  fleet.forEach(({s,m},i)=>{
   s.heel=.012*cos(t*.8+i)
   m.update(s,t,dt,swell,null,false,day,clock)
  })
 }}
}
