import {iron,brass,sides,tau} from '../portsMason.js'
import {windAt} from '../../shared/navy.js'
import {age} from './ironwork.js'

const {sin,cos,min,max,PI}=Math
const wood=0x99552e,bark=0x543627,cut=0xd39853,red=0xad3621,tar=0x302925
const elapsed=(kit,id)=>max(0,age(kit,id))
function frame(b,x,h,d){
 for(const f of sides)b.beam('plain',wood,[x,-.39,f*d],[x,h,0],.18)
 b.box('plain',bark,x,.41,0,.19,.125,d*1.86)
 b.box('plain',iron,x,h-.24,0,.23,.21,.42)
}
export function reels(m,far,kit){
 const b=m.at(0,0,0,.41),h=2.23
 for(const side of sides)frame(b,2.42*side,h+.13,1.27)
 function drum(q){
  const rim=(x,i,r=1.85)=>[x,r*sin(i*tau/16),r*cos(i*tau/16)]
  q.tube('plain',bark,[[-2.65,0,0],[2.65,0,0]],.138,10)
  for(const f of sides){
   const x=f*2.09
   q.tube('plain',cut,[[x-.16,0,0],[x+.16,0,0]],.286,10)
   for(let i=0;i<16;i++){
    q.beam('plain',wood,rim(x,i),rim(x,i+1),.125)
    if(i%2)continue
    q.beam('plain',cut,[x,0,0],rim(x,i),.117)
    q.beam('plain',iron,rim(x,i,1.58),rim(x,i,1.78),.133)
   }
  }
  for(let i=0;i<16;i+=2)q.beam('plain',wood,rim(-2.2,i),rim(2.2,i),.116)
  // The cork line and the lead line stay on their own edges of the net.
  const knot=(i,j)=>rim(-1.94+i*.194,j*.4+(i%2)*.2,1.914-.122*sin(j*PI/5)**2)
  // Set each cord flat against the drum, one face on each side.
  const cord=(a,b)=>{
   const c=[a[0]+.026,a[1],a[2]],d=[b[0]+.026,b[1],b[2]]
   q.face('plain',tar,a,b,d,c)
   q.face('plain',tar,c,d,b,a)
  }
  for(let i=0;i<20;i++){
   for(const j of [0,25]){
    const a=knot(i,j),c=knot(i+1,j)
    q.beam('plain',tar,a,c,.043)
    if(i%2===0)q.facets('plain',j?iron:i%6?cut:red,...a,.115,.15,.099,7)
   }
   for(let j=0;j<25;j++){
    if(far){if(i%3===0&&j%2===0)q.beam('plain',tar,knot(i,j),knot(i,j+2),.045);continue}
    const a=knot(i,j),c=knot(i+1,j)
    cord(a,c)
    cord(i%2?a:c,knot(i%2?i+1:i,j+1))
   }
  }
  q.beam('plain',red,[-2.66,0,0],[-2.66,-.95,0],.116)
  q.tube('plain',cut,[[-2.66,-.95,0],[-3.02,-.95,0]],.071)
 }
 if(far)return drum(b.at(0,h,0))
 const wheel=(kit.moving||kit.part)(drum,...b.point(0,h,0),b.a)
 wheel.rotation.order='YXZ'
 kit.turn=({g})=>{
  const t=g.w.time,u=min(1,elapsed(kit,'crank-reels')/6)
  wheel.rotation.x=.093*t+.38*sin(t/12)+.07*sin(t/4)+tau*3*(1-(1-u)**2)
 }
}

// The birch bends above the cut stump. The dasher is tied to the tip,
// so its travel is the vertical part of the arc the tip describes.
export function churn(m,far,kit){
 const b=m.at(.59,0,0),white=0xe9dfc4
 b.round('plain',bark,0,-.35,0,.78,1.08,.58,11)
 b.round('plain',cut,0,.725,0,.566,.02,.566,11)
 for(let i=0;i<7;i++){
  const q=b.at(0,0,0,i*tau/7)
  q.beam('plain',bark,[0,-.18,.96],[0,.43,.48],.22)
 }
 for(let i=0;i<16;i++){
  const stave=(j,y,r)=>[r*sin(j*PI/8),y,r*cos(j*PI/8)]
  b.face('plain',[cut,0xb77439,0xc58946,0xba692d][i%4],stave(i,.74,.446),stave(i+1,.74,.446),stave(i+1,2.01,.31),stave(i,2.01,.31))
 }
 for(const y of [.78,1.16,1.73,1.92]){
  const r=.54-.107*y
  b.round('plain',iron,0,y,0,r,.072,r-.006,16,false)
  if(!far)b.box('plain',brass,0,y+.012,r,.055,.05,.028)
 }
 b.round('plain',wood,0,2,0,.343,.072,.336,16)
 b.round('plain',iron,0,2.07,0,.105,.037)
 for(const side of sides)b.box('plain',iron,side*.44,.738,0,.25,.054,.13)
 b.tube('plain',white,[[-2.84,-.36,0],[-2.82,1.64,0],[-2.64,3,0]],.123,9)
 if(!far)for(let i=0;i<11;i++){
  const y=.26*i+.2,x=-2.82+max(0,y-1.64)*.13
  b.box('plain',tar,x+sin(i)*.061,y,.112,.07+.05*sin(i),.023,.025)
 }
 function birch(q){
  q.tube('plain',white,[[0,-.08,0],[.25,1.02,0],[.72,1.65,0],[1.51,1.87,0],[2.64,1.25,0]],.084,9)
  for(let i=0;i<4;i++){
   const x=.76+.41*i,y=x<1.51?1.67+(x-.76)*.27:1.87-(x-1.51)*.55,z=i%2?.39:-.32
   q.tube('plain',bark,[[x,y,0],[x+.14,y+.32,z],[x+.51,y+.35,z*1.28]],.03)
   if(!far)for(let j=0;j<8;j++){
    const a=i+j*2.4,u=.52*sin(a),v=.52*cos(a)
    q.spray(12,[x+.18,y+.31,z],[x+.37+u,y+.26+.21*sin(j),z+v],[v,.39,-u],[u,.34,v],{bow:.08})
   }
  }
  q.round('plain',iron,2.64,1.1,0,.105,.22)
 }
 function rod(q){
  q.round('plain',cut,0,-2.58,0,.051,1.55)
  q.round('plain',iron,0,-1.21,0,.018,1.25)
  q.round('plain',red,0,-1.31,0,.073,.23)
  q.beam('plain',wood,[0,-1.15,0],[0,-1.15,.76],.081)
  q.beam('plain',red,[-.23,-1.15,.76],[.23,-1.15,.76],.092)
  q.round('plain',bark,0,-2.66,.76,.025,1.51)
  q.round('plain',cut,0,-2.87,.76,.055,.24)
 }
 if(far){birch(b.at(-2.64,3,0));return rod(b.at(0,4.25,0))}
 const part=kit.moving||kit.part
 const top=part(birch,...b.point(-2.64,3,0),b.a),dasher=part(rod,...b.point(0,4.25,0),b.a)
 kit.turn=({g})=>{
  const t=g.w.time,u=min(5,elapsed(kit,'pump-churn')*1.57),gust=windAt(t)
  const a=.021*sin(t*2.3)*gust.speed/10-.156*sin(PI*u)**2
  top.rotation.z=a
  dasher.position.set(...b.point(2.64*(cos(a)-1)-1.25*sin(a),3+2.64*sin(a)+1.25*cos(a),0))
  dasher.rotation.z=.59*a
 }
}

export function candles(m,far,kit){
 for(const f of sides)frame(m,1.37*f,3.33,.83)
 m.box('plain',bark,0,3.16,0,3.19,.21,.19)
 m.round('plain',iron,0,2.71,0,.077,.65)
 for(let i=0;i<7;i++){
  const a=i*tau/7
  m.facets('plain',0x524740,.76*sin(a),-.1,.76*cos(a),.24,.36,.19,7)
 }
 m.fire(0,.09,0,1.05,.48,{lit:true})
 m.round('plain',tar,0,.37,0,.52,.25,.89,16)
 m.round('plain',iron,0,.62,0,.89,.57,1.02,16)
 m.round('plain',tar,0,1.17,0,1.054,.088,1.06,16)
 m.round('plain',0xe4ad54,0,1.26,0,.965,.013,.965,16)
 m.effect('smoke',-.25,1.32,-.36,.18,.05)
 for(const f of sides)m.tube('plain',iron,[[.89*f,.8,0],[1.16*f,1,0],[1.16*f,1.18,0],[.98*f,1.19,0]],.062)
 function wheel(b){
  b.round('plain',wood,0,-.08,0,.22,.18)
  b.round('plain',iron,0,0,0,.062,1.08)
  for(let i=0;i<12;i++){
   const q=b.at(0,0,0,i*tau/12)
   q.box('plain',cut,0,-.045,.55,.072,.087,1.11)
   q.beam('plain',wood,[0,0,.98],[.49,0,.98*cos(PI/6)],.065)
   if(i%3===0){
    q.box('plain',red,0,-.04,1.14,.091,.088,.29)
    q.beam('plain',bark,[0,.54,0],[0,.03,.99],.031)
   }
   q.round('plain',tar,0,-.28,.807,.014,.26)
   q.round('plain',i%3?0xffedbd:0xf4d594,0,-.943,.807,.063,.71,.035,9)
   if(!far)q.round('plain',0xfff4cc,0,-.99,.807,.019,.074,.027)
  }
 }
 if(far)return wheel(m.at(0,2.6,0))
 const rack=(kit.moving||kit.part)(wheel,...m.point(0,2.6,0),m.a)
 kit.turn=({g})=>{
  const t=g.w.time,u=min(1,elapsed(kit,'dip-wick')/2.6)
  rack.position.y=m.y+2.61-.57*max(.5+.5*sin(t*.68),sin(PI*u)**2)
  rack.rotation.y=m.a+t*.093+PI*.5*u*u*(3-2*u)
 }
}
