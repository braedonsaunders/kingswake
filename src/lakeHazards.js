import {glowball} from './beacons.js'
import {makeSkiff} from './boats.js'
import {makePerson} from './people.js'
import {errand} from './errands.js'
import * as T from 'three'
import {Mason,iron,honey,oak,sides} from './portsMason.js'
import {dispose} from './boatwright.js'
import {boomArm,netYaw} from '../shared/lakeHazards.js'

const {cos,sin,PI}=Math
const red=0xe7311d,linen=0xffeab3,tar=0x342422
function pennant(b,x,y,w,h){
 for(let i=0;i<12;i++){
  const u=i/12,v=(i+1)/12
  const point=(t,k)=>[x+w*t,y+.08*sin(9*t)+h*k-.17*t,.19*sin(t*7)]
  b.face('flag',i===2?linen:red,point(u,0),point(v,0),point(v,1),point(u,1),1,[u,0,v,0,v,1,u,1])
 }
}
function timber(b,x,y,z,length,r,i){
 const start=x+.14*cos(i*8),end=x+length+.27*sin(i*81),bark=[0x754327,0x503227,0x63391d,0x946341][i%4]
 b.tube('oak',bark,[[start,y,z],[end,y,z]],r,10)
 for(const side of sides){
  const at=side<0?start:end,mid=[at,y,z]
  const rim=(k,d)=>[at,y+d*cos(k*PI/5),z+side*d*sin(k*PI/5)]
  for(let j=0;j<10;j++){
   b.face('oak',honey,mid,rim(j,r),rim(j+1,r))
   b.face('oak',oak,[at+side*.007,y,z],[at+side*.007,...rim(j,r*.52).slice(1)],[at+side*.007,...rim(j+1,r*.52).slice(1)])
  }
 }
 for(let j=0;j<5;j++){
  const u=start+.8+(length-2)*(.5+.48*sin(i*43+j*23)),a=j*1.27
  b.beam('oak',j%2?tar:oak,[u,y+r*cos(a),z+r*sin(a)],[u+.31+.44*Math.abs(cos(i+j)),y+r*cos(a),z+r*sin(a)],.027,.044)
 }
}
function boom(palette){
 const b=new Mason(),pitch=.39
 for(let i=0;i<3;i++){
  const x=.36+i*8.76
  for(let j=0;j<7;j++)timber(b,x,j>4?.36:0,(j>4?j-5.5:j-2)*pitch,7.96,.18+.026*sin(j*17+i),i*7+j)
  for(const u of [x+1,x+7]){
   b.box('oak',oak,u,.21,0,.29,.12,2.36)
   for(const k of [-.09,0,.09])b.cord([[u+k,-.22,1],[u+k,.36,1.05],[u+k,.61,.31],[u+k,.61,-.31],[u+k,.36,-1.05],[u+k,-.22,-1]],.04,0xb89864)
  }
  if(i)for(const f of sides){
   b.beam('plain',iron,[x-1.2,.16,f*.8],[x+.47,.2,f*.8],.08)
   for(let j=0;j<9;j++){
    const ring=[]
    for(let k=0;k<=10;k++){
     const a=k*PI/5,q=.068*sin(a)
     ring.push([x-1+j*.16+.12*cos(a),.26+(j%2?q:0),f*.8+(j%2?0:q)])
    }
    b.tube('plain',iron,ring,.021,5)
   }
  }
 }
 b.round('oak',oak,25,.1,0,.16,5.85,.074)
 for(let j=0;j<6;j++)b.round('plain',j%2?linen:red,25,1+j*.44,0,.15-j*.007,.44,.143-j*.007)
 for(const f of sides)b.beam('oak',honey,[23.7,.28,f*.94],[25,1.89,0],.14)
 b.cord([[19,.39,0],[22,2.75,0],[25,5.92,0]],.028)
 pennant(b,25,4.4,2.88,1.48)
 b.round('plain',iron,25,5.98,0,.27,.17,.23)
 b.round('fire',0xffad3c,25,6.15,0,.18,.39,.18)
 b.round('plain',tar,25,6.54,0,.3,.19,.07)
 const root=b.finish(palette)
 // The green band mark the end already made fast.
 const band=new Mason()
 band.round('plain',0x28885b,25,1,0,.17,2.65,.13)
 const fast=band.finish(palette)
 root.add(fast)
 return {root,fast}
}
export function buildHazard(m,palette){
 const root=new T.Group()
 if(m.kind==='net')return trap(palette)
 if(m.kind==='wagon')return wagon(palette)
 const arms=sides.map(()=>boom(palette))
 for(const arm of arms)root.add(arm.root)
 return {root,arms,dispose:()=>dispose(root)}
}
export function updateHazard(e,at,t,dt,wave,g){
 const {vis,m}=e
 const height=(x,z)=>typeof wave==='function'?wave(x,z):0
 const y=height(at.x,at.z)
 vis.root.position.set(at.x,y,at.z)
 if(m.kind==='net')return haulNet(e,t,dt,g,height,y)
 if(m.kind==='wagon')return rightWagon(e,t,y,g)
 for(let i=0;i<2;i++){
  const side=sides[i],arm=vis.arms[i],q=boomArm(m,side,t)
  const rise=height(q.x,q.z)-y
  arm.root.rotation.set(.044*sin(t*1.9+side),-q.yaw+(i?0:PI),Math.atan2(rise,25),'YXZ')
  arm.fast.visible=m.state==='safe'||m.held===side
 }
 if(e.snortCueAt&&t>=e.snortCueAt&&m.state!=='safe'){
  g.sound?.emit('bell',{at:{x:at.x,y:2,z:at.z},v:.88,r:480})
  e.snortCueAt=0
 }
}

// Axles, spokes and the wet underside are the first things in sight.
// As the line takes the weight the canvas and the driver come up.
function wagon(palette){
 const b=new Mason(),root=new T.Group(),body=new T.Group()
 const paint=0x215158
 for(let i=0;i<11;i++)b.box('oak',i%2?oak:honey,0,-.15,(i-5)*.394,2.24,.16,.38)
 for(const f of sides){
  b.box('oak',tar,f*.77,-.39,0,.23,.25,4.65)
  for(let i=0;i<4;i++)b.box('oak',i===3?honey:paint,1.08*f,.202*i,0,.09,.194,4.25)
  for(let i=-2;i<=2;i++){
   b.box('oak',oak,1.165*f,-.16,i,.093,1.05,.1)
   for(const y of [.12,.67])b.box('plain',iron,1.22*f,y,i,.03,.061,.062)
  }
  b.box('oak',paint,0,0,f*2.12,2.18,.77,.09)
  b.box('oak',honey,0,.77,f*2.12,2.25,.06,.12)
  b.beam('oak',tar,[f*.83,-.22,-1.95],[f*.53,.18,-3.75],.125)
  const z=f*1.47,r=f<0?.62:.8
  b.beam('plain',iron,[-1.62,-.42,z],[1.62,-.42,z],.17)
  for(const side of sides){
   const x=side*1.43
   const rim=(k,R)=>[x,R*sin(k*PI/12)-.42,z+R*cos(k*PI/12)]
   const arc=R=>Array.from({length:25},(_,i)=>rim(i,R))
   b.tube('oak',red,arc(r),.088,8)
   b.tube('plain',iron,arc(r+.075),.038,6)
   b.tube('oak',oak,[[x-.18,-.42,z],[x+.18,-.42,z]],.16)
   for(let k=0;k<24;k+=2)b.beam('oak',honey,rim(k,0),rim(k,r),.069)
   b.beam('plain',iron,[x-.22,-.42,z],[x+.22,-.42,z],.13)
  }
 }
 const hoop=(i,z)=>[1.16*cos(i*PI/12),.77+1.36*sin(i*PI/12),z]
 for(const z of [-2,-1,0,1,2]){
  b.tube('oak',oak,Array.from({length:13},(_,i)=>hoop(i,z)),.05)
  if(z===2)continue
  for(let i=0;i<12;i++){
   const color=z===-1?0xb79763:linen
   const a=hoop(i,z),c=hoop(i+1,z),d=hoop(i+1,z+1),f=hoop(i,z+1)
   b.face('canvas',color,a,c,d,f)
   b.face('canvas',color,f,d,c,a)
  }
 }
 for(let i=0;i<12;i++)b.face('canvas',linen,[0,.77,-2],hoop(i+1,-2),hoop(i,-2))
 for(const x of [-.86,.76])b.box('oak',oak,x,.02,.66,.5,.72,1)
 // Brass buckles and leather straps on the mailbag beside the driver.
 const sack=new Mason()
 sack.box('canvas',0x834323,.76,.74,.8,.56,.52,.38)
 for(const x of [.58,.94]){
  sack.box('plain',tar,x,.73,.8,.065,.56,.4)
  sack.box('brass',honey,x,1,1.01,.095,.093,.031)
 }
 const mail=sack.finish(palette)
 // The scarf is tied to the end of the rear axle.
 pennant(b.at(1.56,-.38,1.47),0,0,1.27,.34)
 body.add(b.finish(palette))
 const flap=new Mason()
 for(let i=0;i<12;i++)flap.face('canvas',linen,[0,.77,2],hoop(i,2),hoop(i+1,2))
 const door=flap.finish(palette)
 body.add(door,mail)
 const person=makePerson('settler','merchant',true)
 person.group.position.set(0,.02,1.4)
 person.group.rotation.y=PI
 const wave=errand(person.group)
 body.add(person.group)
 root.add(body)
 return {root,body,door,mail,person,wave,actor:{id:47,tool:'hands'},dispose:()=>dispose(root)}
}
function rightWagon(e,t,y,g){
 const {m,vis}=e,up=m.state==='safe',turn=m.lift==null?0:Math.min(1,Math.max(0,(t-m.lift)/3.2))
 const k=turn*turn*(3-2*turn)
 vis.root.rotation.y=-m.yaw
 vis.body.rotation.z=PI*(1-k)+.14*sin(t*1.76)
 vis.body.position.y=.28+.31*sin(k*PI)
 vis.door.visible=!up
 vis.mail.visible=!m.soaked
 vis.person.group.visible=up
 if(up){
  vis.person.update(t,0,0,false,vis.actor,t)
  vis.wave.do('wave',1,t,vis.actor)
 }else if(e.snortCueAt&&t>=e.snortCueAt){
  g.sound?.emit('knock',{at:{x:m.x0,y,z:m.z0},v:1,rate:.8,r:470})
  e.taps=(e.taps||0)+1
  e.snortCueAt=t+(e.taps%3?.39:9)
 }
}

// The lanterns stay above the floats. The cut ends fall apart below
// them while Ned pulls across from his other string of traps.
function trap(palette){
 const root=new T.Group(),halves=[],lights=[]
 for(const side of sides){
  const b=new Mason()
  for(let j=0;j<32;j++){
   const x=side*j*.5,y=.085+.082*cos(.82*j)
   b.cord([[x,y,0],[x+side*.5,.085+.082*cos(.82*(j+1)),0]],.032,linen)
   b.round('oak',j%4?0xefa850:red,x,y-.095,0,.128,.24,.124)
   b.round('plain',linen,x,y+.046,0,.13,.1,.126)
   for(const f of sides)b.tube('plain',0x94ab8e,[[x,y,0],[x+.24*f,-.25,0],[x,-.57,0]],.011,4)
  }
  const x=16*side
  b.round('oak',red,x,-.38,0,.44,.78,.34)
  for(const h of [-.08,.29])b.round('plain',linen,x,h,0,.42,.09,.4)
  b.round('oak',honey,x,.37,0,.065,1.72)
  b.round('plain',iron,x,1.91,0,.29,.12)
  b.round('fire',0xffc755,x,2.03,0,.215,.52)
  for(const f of sides)b.box('plain',tar,x+f*.222,2.02,0,.037,.56,.044)
  b.round('plain',iron,x,2.55,0,.33,.28,.13)
  const half=b.finish(palette)
  const glow=glowball(0xffbc52,3.2)
  glow.position.set(x,2.28,0)
  glow.material.uniforms.power.value=.72
  lights.push(glow);half.add(glow)
  halves.push(half);root.add(half)
 }
 const skiff=makeSkiff(),person=makePerson('settler','sailor',true)
 // The planks are shared by every skiff on the lake.
 for(const part of skiff.children)if(part.isMesh)part.geometry.userData.shared=true
 person.group.position.z=.55
 skiff.add(person.group);root.add(skiff)
 const reach=errand(person.group)
 return {root,halves,skiff,person,reach,actor:{id:63,tool:'hands'},dispose(){
  for(const light of lights)light.material.dispose()
  dispose(root)
 }}
}
function haulNet(e,t,dt,g,height,y){
 const {vis,m}=e,{root,halves,skiff,person,actor}=vis,age=m.state==='safe'?t-m.actAt:0
 const yaw=netYaw(m,t)
 root.rotation.y=-yaw
 for(let i=0;i<2;i++){
  const side=sides[i],o=halves[i],x=16*side
  const dy=height(m.x0+x*cos(yaw),m.z0+x*sin(yaw))-y
  o.rotation.z=Math.atan(dy/x)
  o.position.x=side*Math.min(5,age*1.7)
 }
 const x=m.side*12,z=-Math.max(4,42-age*4.6),beat=t*3,pull=age<8?.75:0
 skiff.position.set(x,height(m.x0+x*cos(yaw)-z*sin(yaw),m.z0+x*sin(yaw)+z*cos(yaw))-y,z)
 skiff.rotation.set(.035*cos(t),PI,.068*sin(t*2))
 skiff.oars(pull,pull,beat,1,dt,1-(g.day??1))
 person.update(t,0,0,false,actor,t)
 const b=person.bones
 if(age>=7)vis.reach.do('wave',1,t,actor)
 else{
  b.chest.rotation.x=-.08+pull*.24*sin(beat)
  for(const f of sides){
   b['arm'+f].rotation.x=.67+pull*.21*sin(beat)
   b['elbow'+f].rotation.x=.84-pull*.24*sin(beat)
  }
 }
 b.hips.position.y=.46
 for(const f of sides){
  b['thigh'+f].rotation.x=1.42
  b['calf'+f].rotation.x=-1.38
 }
 if(e.snortCueAt&&t>=e.snortCueAt){
  g.sound?.emit('bell',{at:{x:m.x0,y:1,z:m.z0},v:.64,r:440})
  e.snortCueAt=0
 }
}
