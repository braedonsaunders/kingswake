import * as T from 'three'
import {Mason,iron,honey,oak,sides} from './portsMason.js'
import {dispose} from './boatwright.js'
import {boomArm} from '../shared/lakeHazards.js'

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
 const arms=sides.map(()=>boom(palette))
 for(const arm of arms)root.add(arm.root)
 return {root,arms,dispose:()=>dispose(root)}
}
export function updateHazard(e,at,t,d,wave,g){
 const {vis,m}=e
 const height=(x,z)=>typeof wave==='function'?wave(x,z):0
 const y=height(at.x,at.z)
 vis.root.position.set(at.x,y,at.z)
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
