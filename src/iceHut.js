import * as T from 'three'
import {shop} from './carriages.js'

// A folding windbreak, open towards the line. All dimensions are
// measured from the angler's feet. The hole faces local -Z.
let pattern
export function iceHut(){
 if(pattern)return pattern.clone()
 const root=pattern=new T.Group(),{box,rod,ring,pipe,finish}=shop(root)
 root.name='Ice fishing shelter'
 const ash=0xa36939,oak=0x583624,rope=0xcbaa76,iron=0x24252a,red=0x922e1e,cream=0xf0d5a2,snow=0xe2edf2
 const peak=2.64,eaves=2.03,pitch=Math.atan2(peak-eaves,1.31)
 for(const side of [-1,1]){
  const x=side*1.21
  for(const z of [-1.04,.86]){
   rod(ash,[x,0,z],[x,eaves+.04,z],.051)
   rod(oak,[x,eaves,z],[0,peak,z],.044)
   for(let i=0;i<3;i++)ring(rope,x,1.93+i*.023,z,.051,.013,2)
   rod(rope,[x,1.79,z],[x*1.43,.09,z*1.29],.009)
   rod(oak,[x*1.41,-.01,z*1.29],[x*1.44,.23,z*1.29],.036)
  }
  box(ash,x,eaves,0,.084,.074,2.47)
  box(red,x,.78,.06,.026,1.51,1.68)
  box(cream,x,1.39,.06,.034,.084,1.66)
  box(oak,x,.11,.06,.092,.13,1.83)
  const roof=new T.Group(),r=shop(roof)
  r.box(red,0,0,0,1.49,.031,2.4)
  r.box(snow,0,.033,.019,1.44,.034,2.3)
  for(const z of [-1.18,1.18])r.box(cream,0,-.019,z,1.51,.065,.051)
  r.finish()
  roof.position.set(.655*side,(peak+eaves)/2,-.08)
  roof.rotation.z=-side*pitch;root.add(roof)
 }
 box(ash,0,peak,-.08,.08,.078,2.53)
 box(red,0,1.03,.84,2.4,2.02,.03)
 box(cream,0,1.39,.86,2.4,.084,.017)
 for(const x of [-1.15,0,1.15])box(ash,x,1.01,.88,.055,2,.034)
 for(let i=0;i<3;i++)box(ash,0,.4,.29+i*.13,1.47,.06,.125)
 for(const x of [-.59,.59])box(oak,x,.185,.43,.14,.37,.32)
 // Fishing pail and a short-handled ice scoop.
 rod(0x49585b,[.71,.03,-.84],[.71,.42,-.84],.167,.211,18)
 rod(0x172d31,[.71,.419,-.84],[.71,.428,-.84],.196,.196,18)
 ring(iron,.71,.42,-.84,.21,.015,2)
 pipe(iron,[[.5,.41,-.84],[.71,.6,-.84],[.92,.41,-.84]],.009)
 rod(ash,[-.78,.05,-.58],[-.55,.05,-1.12],.021)
 ring(iron,-.51,.04,-1.22,.122,.018,2)
 // Blue-black water, thin inner wall, and a rough collar of ice chips.
 const water=new T.Mesh(new T.CircleGeometry(.438,48),new T.MeshBasicMaterial({color:0x0e282d}))
 water.rotation.x=-Math.PI/2;water.position.set(0,.011,-1.45);root.add(water)
 ring(0x36454b,0,.012,-1.45,.437,.016,2)
 // A single sloping bank of slush, with a cylindrical wet inner
 // face. Vary the outer width independently of the height of the lip.
 const pos=[],rgb=[],index=[]
 for(let i=0;i<96;i++){
  const a=i*Math.PI/48,c=Math.cos(a),s=Math.sin(a)
  const h=.045+.012*Math.sin(5*a)+.009*Math.cos(11*a)+.006*Math.cos(25*a)
  const w=.12+.042*Math.cos(4*a)+.016*Math.sin(13*a)+.01*Math.cos(21*a)
  for(const [r,y,t] of [[.428,.005,.17],[.429,h*.7,.39],[.442,h,.79],[.445+w*.36,h*1.13,.93],[.45+w,-.004,.86]]){
   pos.push(r*c,y,r*s-1.45)
   rgb.push(.91*t,.95*t,t)
  }
  for(let j=0;j<4;j++){
   const l=i*5+j,r=(i+1)%96*5+j
   index.push(l,r,l+1,r,r+1,l+1)
  }
 }
 const rim=new T.BufferGeometry()
 rim.setIndex(index)
 rim.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 rim.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 rim.computeVertexNormals()
 const lip=new T.Mesh(rim,new T.MeshLambertMaterial({vertexColors:true}))
 lip.receiveShadow=true;root.add(lip)
 finish()
 return root
}
