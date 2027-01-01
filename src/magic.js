import {castingPose} from './spellPose.js'
import {spellLight} from './spellLight.js'
import {Mason} from './portsMason.js'
import {Group,DoubleSide,MeshStandardMaterial,Vector3} from 'three'
import {vapour,GLOW,SMOKE} from './vapour.js'
import {cutPoint,wakeAge,firstLight,flight,spells} from '../shared/spells.js'

const {min,max,sin,cos,PI,hypot}=Math
const fade=u=>min(1,max(0,u)),smooth=u=>fade(u)**2*(3-2*fade(u))
const gold=[4,1.74,.38],silver=[1.2,3.3,4],white=[5,4.7,3.3]
// Follow the contour of the actual granite for every point of a stroke.
// One broken ring, seven cuts. No decals across a cleft or above the skyline.
// A shallow V with a broken outer lip. The dark root and the pale cut
// are lit by the same sun as the cliff. Only the narrow seam shines.
function bevel(points,side,material){
 const stone=new Mason()
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j]
  if(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)>.28)continue
  const du=(b.x-a.x)*.911+(b.z-a.z)*.412,dy=b.y-a.y,d=hypot(du,dy)||1
  function edge(q,r,h){
   const w=r*(1+.19*sin(88*q.y+27*q.x)),x=dy/d*w,z=h*side
   return [q.x+.911*x+.412*z,q.y-du/d*w,q.z+.412*x-.911*z]
  }
  const shape=[[-.074,-.14],[-.045,.012],[-.012,-.018],[.013,-.018],[.045,.012],[.084,-.14]]
  for(let i=1;i<shape.length;i++)stone.face('stone',[0,0x706962,0xb8ad9f,0x202231,0x46404a,0x95897e][i],
   edge(a,...shape[i-1]),edge(b,...shape[i-1]),edge(b,...shape[i]),edge(a,...shape[i]),.76+.22*sin(33*j))
 }
 return stone.finish({stone:material})
}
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
  q=at(l-.092)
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
 let mist,runes=[],last=-1,rock,carved
 const hand=new Vector3()
 const spark=(q,r,c,k=1,h=1)=>mist.add(GLOW,q.x,q.y,q.z,r,0,0,k,c,0,h)
 function glow(q,n){
  g.lamps.move(q.x,q.y,q.z,n,1)
 }
 function wisp(q,t,k){
  glow(q,13*k)
  effects.thread(q,t,'light',.113,k)
 }
 let effects,prior,veiled=false
 const tendril=new Vector3()
 return camera=>{
  const p=g.p,t=g.w.time,age=wakeAge(p,t),eye=camera.position
  if(g.walker?.ride){
   camera.getWorldDirection(hand)
   g.castAim={yaw:Math.atan2(hand.x,-hand.z),pitch:Math.asin(hand.y)}
  }else g.castAim=null
  const near=hypot(eye.x+35466,eye.z-4895)<112
  const awake=age>=0,light=p.wisp?.until>t
  if(awake!==veiled){document.body.classList.toggle('awakening',awake);veiled=awake}
  if(rock)rock.visible=near
  if(near&&runes.length<7){
   if(!rock){
    rock=new Group()
    carved=new MeshStandardMaterial({vertexColors:true,side:DoubleSide,roughness:.94})
    scene.add(rock)
   }
   const i=runes.length
   const side=i%3===1?1:-1,sign=inscription(chart,11+i*9,side)
   runes.push(sign)
   if(sign.length)rock.add(bevel(sign,side,carved))
  }
  g.conjuring=g.handLight=null
  const {fields,enemies,tracks}=g.w.province
  const warning=e=>e.casting?.release>t&&e.hp>0
  if(!mist&&!near&&!awake&&!light&&!p.awakened&&!enemies?.some(warning)&&!Object.values(tracks||{}).some(warning)&&!fields?.some(f=>f.spell)&&!g.players.some(o=>o.wisp||o.cast))return
  if(!mist){mist=vapour(3600,{close:true});effects=spellLight(mist,g);scene.add(mist.mesh)}
  mist.begin()
  if(near)for(const [i,sign] of runes.entries()){
   const k=awake?smooth((age-1-(6-i)*.85)/1.55)*smooth((24-age)/4):light?.62:p.awakened?.105*(1-g.day):0
   if(!k||!sign.length)continue
   const q=sign[0]
   glow(q,k*4)
   for(const [j,v] of sign.entries())if(!awake||j<sign.length*min(1,k*3)){
    spark(v,.068,i===6?silver:gold,k*(.49+.21*sin(j*.27+t*3)))
   }
  }
  function curl(side,k,c){
   for(let j=0;j<84;j++){
    const u=j/84,a=2*PI*u*2.05+t*2.44,r=.022+.013*cos(u*5+t)
    tendril.set(side*(.306+.036*cos(a)-.084*u),-.208+.103*u+r*sin(a)-.26*(1-k),-.69-.065*sin(a)-u*.09).applyQuaternion(camera.quaternion).add(eye)
    spark(tendril,.004+.006*sin(u*PI),j%17?c:white,k*k*sin(u*PI)*1.57)
   }
  }
  if(awake){
   const rise=smooth((age-9)/4),u=smooth((age-firstLight)/2.7),k=rise*(1-smooth((age-18)/1.6))
   if(k)g.conjuring={k,push:smooth((age-17.5)*1.6),colour:0xffdd85,focus:'hand'}
   if(age>=firstLight&&last<firstLight)g.sound.play('bell',.34)
   last=age
   for(let i=0;i<11&&age>7&&age<17;i++){
    const a=(i/11+t*.63)%1
    hand.set(-.09+.06*sin(i*3)*a,-.15+a*.24,-.32-a*.85).applyQuaternion(camera.quaternion).add(eye)
    mist.add(SMOKE,hand.x,hand.y,hand.z,.036+.13*a,i/11,a,.078*sin(a*PI),silver)
   }
   if(k&&age<18.5){curl(-1,k,silver);curl(1,k,gold)}
   if(rise){
    hand.set(.18+.42*u,-.091+.36*u,-.81-1.8*u).applyQuaternion(camera.quaternion).add(eye)
    const power=rise*smooth((age-12)/5)
    effects.thread(hand,t,'light',.041+.067*u,power)
    g.handLight={at:hand,colour:0xffcf78,power:power*(2+10*u),reach:9}
   }
  }else last=-1
  function charge(c,q){
   const k=fade((t-c.start)/(c.release-c.start))
   effects.thread(q,t,c.key,.09+.23*k,.4+k)
   glow(q,6+8*k)
  }
  function tell(e){
   if(!warning(e)||hypot(e.x-eye.x,e.z-eye.z)>68)return
   charge(e.casting,e.casting.pos)
  }
  for(const e of enemies||[])tell(e)
  for(const id in tracks)tell(tracks[id])
  if(p.cast){prior=p.cast;g.priming=null}
  else if(prior&&prior.release>t+.15&&(prior.hp!=null||t>prior.start+.35))prior=null
  if(g.priming){prior=g.priming;g.priming=null}
  if(prior&&t<prior.release+.44&&t>=prior.start-.15&&!p.down){
   const c=g.conjuring=castingPose(prior,t,p),key=prior.key
   const k=c.k*(1-c.push),lens=Math.tan(camera.fov*PI/360)/Math.tan(51*PI/360)
   hand.copy(c.tip).multiplyScalar(.1);hand.x*=lens;hand.y*=lens
   hand.applyQuaternion(camera.quaternion).add(eye)
   g.handLight={at:hand,colour:c.colour,power:(c.staff?9:2.1)*k,reach:6}
   effects.thread(hand,t,key,(.049+.024*k)*(c.staff?2.48:key==='bolt'?1.35:1),k)
   if(c.focus==='hand')curl(1,c.k,key==='fire'?gold:silver)
  }
  for(const f of fields||[])if(f.spell&&hypot(f.x-eye.x,f.z-eye.z)<105){
   effects.draw(f,t)
   if(f.by===p.id&&f.spell!=='mend'&&t<f.land+.4){
    const at=t<f.land?flight(f,t):f
    g.handLight={at,colour:spells[f.spell].colour,power:9*fade((f.land+.4-t)*2.5),reach:7}
   }
  }
  for(const o of g.players){
   if(o!==p&&o.id!==p.id&&o.cast&&o.travel&&o.cast.release>t){
    const a=o.travel,d=o.cast.focus==='staff'?1.54:o.cast.focus==='wand'?.87:.49
    charge(o.cast,{x:a.x+d*sin(a.yaw)+.24*cos(a.yaw),y:a.y+1.44+.28*d,z:a.z-d*cos(a.yaw)+.24*sin(a.yaw)})
   }
   if(o.waking!=null||!(o.wisp?.until>t))continue
   const a=o.travel||o.ship
   if(!a||hypot(eye.x-a.x,eye.z-a.z)>95)continue
   const q=o.wisp.at||{x:a.x+.6*cos(a.yaw)+1.25*sin(a.yaw),z:a.z+.6*sin(a.yaw)-1.25*cos(a.yaw),y:(a.y||0)+2.08+.12*sin(t*2)}
   wisp(q,t,fade(o.wisp.until-t))
  }
  mist.end()
 }
}
