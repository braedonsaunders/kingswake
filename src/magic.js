import {Vector3} from 'three'
import {vapour,GLOW,SMOKE} from './vapour.js'
import {cutPoint,wakeAge,firstLight} from '../shared/spells.js'

const {min,max,sin,cos,PI,hypot}=Math
const fade=u=>min(1,max(0,u)),smooth=u=>fade(u)**2*(3-2*fade(u))
const gold=[4,1.74,.38],silver=[1.2,3.3,4],white=[5,4.7,3.3]
// Follow the contour of the actual granite for every point of a stroke.
// One broken ring, seven cuts. No decals across a cleft or above the skyline.
function inscription(chart,u,side){
 const points=[]
 function pin(x,y){
  const at=v=>cutPoint(u+x,2+side*v)
  let l=0,r=15,q=at(r)
  if(chart.height(q.x,q.z)<y)return
  for(let i=0;i<10;i++){
   const v=(l+r)/2;q=at(v)
   if(chart.height(q.x,q.z)>y)r=v
   else l=v
  }
  q=at(l-.17)
  points.push({...q,y})
 }
 for(let i=0;i<=94;i++){
  const a=.3+5.62*i/94
  pin(.89*sin(a),2.48+.89*cos(a))
 }
 for(let j=-3;j<=3;j++){
  const a=PI+j*.72
  for(let i=0;i<13;i++){
   const r=.56+i*.052
   pin(r*sin(a),2.48+r*cos(a))
  }
 }
 for(let i=0;i<33;i++)pin(0,2.28+i*.051)
 return points
}
export function magicView(scene,g,chart){
 let mist,runes=[],last=-1
 const hand=new Vector3()
 const spark=(q,r,c,k=1,h=1)=>mist.add(GLOW,q.x,q.y,q.z,r,0,0,k,c,0,h)
 function glow(q,n){
  g.lamps.move(q.x,q.y,q.z,n,1)
 }
 function wisp(q,t,k){
  glow(q,14*k)
  spark(q,.68,silver,.12*k)
  spark(q,.107,white,2*k,1.64)
  for(let i=0;i<43;i++){
   const a=i*2.4+t*2,r=.1+.05*sin(3*a+t),u=i/43
   spark({x:q.x+cos(a)*r,y:q.y+.38*(u-.5)+.04*sin(a),z:q.z+sin(a)*r},.028+.018*sin(a*2),i%3?gold:silver,k)
  }
 }
 return camera=>{
  const p=g.p,t=g.w.time,age=wakeAge(p,t),eye=camera.position
  if(g.walker?.ride){
   camera.getWorldDirection(hand)
   g.castAim={yaw:Math.atan2(hand.x,-hand.z),pitch:Math.asin(hand.y)}
  }else g.castAim=null
  const near=hypot(eye.x+35466,eye.z-4895)<112
  const awake=age>=0,light=p.wisp?.until>t
  if(near&&runes.length<7){
   const i=runes.length
   runes.push(inscription(chart,11+i*9,i%3===1?1:-1))
  }
  g.conjuring=null
  if(!mist&&!near&&!awake&&!light)return
  if(!mist){mist=vapour(2400,{close:true});scene.add(mist.mesh)}
  mist.begin()
  if(near&&(awake||light))for(const [i,sign] of runes.entries()){
   const k=awake?smooth((age-1-i*.54)/2)*smooth((21-age)/4):.36
   if(!k||!sign.length)continue
   const q=sign[0]
   glow(q,k*7)
   for(const [j,v] of sign.entries())if(j<sign.length*min(1,k*3)){
    spark(v,.078,i===6?silver:gold,k*(.62+.25*sin(j*.27+t*3)))
   }
  }
  if(awake){
   const rise=smooth((age-9)/4),u=smooth((age-firstLight)/2.7),k=rise*(1-smooth((age-18)/1.6))
   if(k)g.conjuring={k,push:smooth((age-17.5)*1.6),colour:0x91eeff}
   if(age>=firstLight&&last<firstLight)g.sound.play('bell',.34)
   last=age
   for(let i=0;i<15&&age>7&&age<17;i++){
    const a=(i/15+t*.63)%1
    hand.set(-.09+.06*sin(i*3)*a,-.15+a*.24,-.32-a*.85).applyQuaternion(camera.quaternion).add(eye)
    mist.add(SMOKE,hand.x,hand.y,hand.z,.05+.19*a,i/15,a,.16*sin(a*PI),silver)
   }
   if(k)for(const side of [-1,1]){
    hand.set(side*.23,-.125,-.61).applyQuaternion(camera.quaternion).add(eye)
    spark(hand,.176,silver,k*.46);glow(hand,k*.69)
    for(let j=0;j<27;j++){
     const a=j*2.4+t*4,r=.025+.037*(j%6)
     spark({x:hand.x+cos(a)*r,y:hand.y+sin(a)*r,z:hand.z+.11*cos(a*1.6)},.008,j%3?gold:white,k*3)
    }
   }
   if(u>0){
    hand.set(.23+.37*u,-.11+.38*u,-.59-2*u).applyQuaternion(camera.quaternion).add(eye)
    wisp(hand,t,fade(u*4))
   }
  }else last=-1
  for(const o of g.players){
   if(o.waking!=null||!(o.wisp?.until>t))continue
   const a=o.travel||o.ship
   if(!a||hypot(eye.x-a.x,eye.z-a.z)>95)continue
   const q=o.wisp.at||{x:a.x+.6*cos(a.yaw)+1.25*sin(a.yaw),z:a.z+.6*sin(a.yaw)-1.25*cos(a.yaw),y:(a.y||0)+2.08+.12*sin(t*2)}
   wisp(q,t,fade(o.wisp.until-t))
  }
  mist.end()
 }
}
