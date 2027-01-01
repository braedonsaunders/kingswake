import {Vector3} from 'three'
import {GLOW,SMOKE} from './vapour.js'
import {burning} from './flames.js'
import {heat,ashMark} from './webgpu/spellMarks.js'
import {frostRadius} from '../shared/ice.js'
import {flight} from '../shared/spells.js'

const {sin,cos,min,max,floor,hypot,PI}=Math
const gold=[4,1.87,.44],white=[8,8.8,10],blue=[.6,1.76,4],ash=[.115,.074,.069],steam=[1.5,1.65,1.85]
const hit={fire:'split',frost:'iceboom',bolt:'thunder-near',mend:'lantern',light:'bell'}
const tau=2*PI,rand=i=>{const v=sin(127.17*i+16.1)*4271.71;return v-floor(v)}
const point=(q,x,y,z)=>({x:q.x+x,y:q.y+y,z:q.z+z})
const fade=u=>min(1,max(0,u))
const flicker=t=>.81+.12*sin(t*32)+.07*cos(t*57)
export function spellLight(mist,g,scene){
 const heard=new Map(),pos=new Vector3()
 const dot=(q,r,col,k=1,h=1)=>mist.add(GLOW,q.x,q.y,q.z,r,0,0,k,col,0,h)
 const puff=(q,r,i,u,k,col,hot=0)=>mist.add(SMOKE,q.x,q.y,q.z,r,rand(i),u,k,col,hot)
 let camera,n=0,flames,charred=-1e5
 function begin(view,t){
  n=0;camera=view;g.arc=0;heat.value.z=0
  ashMark.value.w=fade((charred+18-t)/7)
 }
 function tongue(q,w,h,sway){
  if(!flames){
   flames=burning(Array.from({length:144},()=>['flame',0,0,0,1,1]))
   flames.renderOrder=3;flames.frustumCulled=false;scene.add(flames)
  }
  if(n>=144)return
  const {site,habit}=flames.geometry.attributes
  site.setXYZW(n,q.x,q.y,q.z,w)
  habit.setXYZW(n,0,rand(n),sway,h);n++
 }
 function end(){
  if(!flames)return
  flames.visible=n>0;flames.geometry.instanceCount=n
  if(n)for(const a of ['site','habit'])flames.geometry.attributes[a].needsUpdate=true
 }
 // A displaced midpoint becomes the root of the next, finer split.
 // All levels of a fork stay fixed for the life of a single stroke.
 function arc(a,b,r,k,seed,level=4,branch=true){
  if(k<=.01)return
  if(!level){
   mist.line(a,b,r,white,k)
   mist.line(a,b,r*5,blue,k*.18)
   return
  }
  const len=hypot(a.x-b.x,a.y-b.y,a.z-b.z)
  const d=()=>len*(rand(++seed)-.5)*.32
  const m={x:(a.x+b.x)*.5+d(),y:(a.y+b.y)*.5+d(),z:(a.z+b.z)*.5+d()}
  arc(a,m,r,k,seed+14,level-1,branch)
  if(branch&&level>=2&&rand(seed+71)<.54){
   const tip=point(m,(b.x-a.x)*.37+d()*2.8,(b.y-a.y)*.45+d()*2.8,(b.z-a.z)*.37+d()*2.8)
   arc(m,tip,r*.53,k*.49,seed+37,level-1,false)
  }
  arc(m,b,r*.96,k,seed+82,level-1,branch)
 }
 function fire(q,t,r,k,v){
  const a=t*5,flight=!!v,h=r*k
  pos.copy(q).project(camera)
  if(pos.z>0&&pos.z<1){
   const width=min(.22,2.35*h/pos.copy(q).distanceTo(camera.position))
   pos.project(camera)
   heat.value.set(.5+pos.x*.5,.5-pos.y*.5-width*.52,width,t*21)
  }
  // Rolling coals under the tongues. Dark smoke occludes the embers
  // in patches. The wind pulls successive roots off the leading edge.
  for(let i=0;i<10;i++){
   const u=(i/10+t*1.79)%1,b=i*2.4+a,d=r*(.26+.59*rand(i))*(1-u*.52)
   const p=point(q,cos(b)*d,sin(b*.9)*d*.58-h*.43,sin(b)*d)
   if(v){p.x-=v.x*u*r*.14;p.y-=v.y*u*r*.14;p.z-=v.z*u*r*.14}
   tongue(p,h*(.66+.76*rand(i)),h*(1.02+1.52*rand(i+14))*(1-u*.49),.32*sin(i+a))
   if(i%2===0)puff(point(p,0,d*.61,0),r*.78,i,u,.55*k,ash,.02)
   dot(p,r*.42,[3.4,.49,.028],k*.56)
  }
  for(let i=0;i<48;i++){
   const u=(i/48+t*(1.12+rand(i)))%1,b=i*2.4,d=r*(.8+u*1.57)
   const p=point(q,cos(b)*d,u*r*(1+rand(i)*3),sin(b)*d)
   if(flight){p.x-=v.x*u*.165;p.y-=v.y*u*.165;p.z-=v.z*u*.165}
   mist.line(p,point(p,.04*r,r*.15,-.05*r),r*.037,gold,k*(1-u))
  }
 }
 function star(q,t,r,k){
  dot(q,r*2.65,gold,.054*k)
  dot(q,r*.52,[9,5,1.4],k)
  dot(q,r*.2,white,k*2)
  for(let i=0;i<8;i++){
   const a=PI*i/4+.06*sin(t*2),l=r*(i%2?.46:i%4?.87:1.68)
   mist.line(q,point(q,cos(a)*l,sin(a)*l,0),r*.056,gold,k*.53)
  }
  for(let i=0;i<47;i++){
   const a=i*2.4+t*.5,u=(t*.28+rand(i))%1,d=r*(.4+1.6*rand(i+4))
   dot(point(q,d*cos(a),(u-.5)*r*4,d*sin(a)),r*(.015+.043*rand(i)),gold,k*.76*sin(u*PI))
  }
 }
 function thread(q,t,key,r,k,v){
  if(k<.015)return
  if(key==='fire')return fire(q,t,r,k,v)
  if(key==='light')return star(q,t,r,k)
  if(key==='mend')return
  if(key==='bolt'){
   const seed=floor(t*15),l=v?2.1:1
   for(let i=0;i<4;i++){
    const a=rand(i+seed)*tau
    arc(q,point(q,cos(a)*r*l,sin(a)*r*l,cos(3*a)*r),r*.027,k*.84,i*909+seed,3)
   }
   dot(q,r*.22,white,k)
   if(v)arc(point(q,-v.x*.065,-v.y*.065,-v.z*.065),q,r*.077,k,seed)
   return
  }
  for(let i=0;i<76;i++){
   const a=i*2.4+t*4,b=t*6+i*8.13,d=r*(.31+rand(i)*.74)
   const p=point(q,d*cos(a),d*sin(a)*cos(b),d*sin(a)*sin(b))
   const l=r*(.16+rand(i+1)*.66)
   mist.line(p,point(p,l*cos(b),l*sin(b),l*sin(a)),r*.034,i%3?blue:white,k*(.47+.7*rand(i)))
   if(i%5===0){
    const u=(t*1.3+i*.13)%1
    puff(point(p,0,-u*u*r*2,0),r*(.4+u),i,u,k*.29*sin(PI*u),steam)
   }
  }
 }
 function strike(f,u,t){
  const i=u<.115?0:u<.236?1:2,age=u-[0,.115,.236][i]
  const k=age<.08?1-i*.19:.084*fade(1-u*1.5)
  const start=point(f.pos,f.v.x*.026,f.v.y*.026,f.v.z*.026)
  arc(start,f,.024,k,57*i+f.id,5)
  let prev=f
  for(const q of f.arcs||[]){arc(prev,q,.055,k,f.id+i+59,5);prev=q}
  for(let j=0;j<5;j++){
   const a=j*2.4+i*.7,r=1+rand(j+i)*2
   arc(f,point(f,r*cos(a),.17+rand(j*9)*.56,r*sin(a)),.032,k*.75,78*j+i)
  }
  const gap=pos.copy(f).distanceTo(camera.position)
  g.arc=max(g.arc,k*fade(1-gap/74)*1.24)
  dot(f,2.1,blue,k*.33)
  if(f.water)for(let j=0;j<17;j++){
   const a=j*2.4,d=(.6+u)*rand(j)
   puff(point(f,d*cos(a),u*(.4+rand(j)*1.4),d*sin(a)),.13+u*.41,j,u,.56*fade(1-u),steam)
  }
  return k
 }
 function burst(f,u,t){
  if(f.scorch&&!f.steam){charred=f.land;ashMark.value.set(f.x,f.y,f.z,1)}
  for(let i=0;i<43;i++){
   const a=i*2.4,h=rand(i),v=1+3*h,d=u*(1.5+rand(i+8)*3.8)
   const y=u*(v-6*u),p=point(f,cos(a)*d,max(0,y),sin(a)*d)
   const size=(f.water?.079:.139)*(.35+h)
   if(y>0){
    if(i%2===0)tongue(p,size*1.84,size*3.1,sin(a)*.57)
    dot(p,size,gold,.8)
   }else if(f.steam){
    const age=u-v/6
    puff(point(p,0,age*.93,0),.12+age*.55,i,u,fade(1-age*2.3)*.6,steam)
   }
  }
  if(u<.37)fire(point(f,0,.2,0),t,.68,1-u/.37)
  if(!f.steam)puff(point(f,0,.8*u,0),.36+u,f.id,u,.63*(1-u),ash)
 }
 function flowers(f,t){
  const u=t-f.land,left=f.until-t
  if(u>2.1&&left>1.47)return
  const r=frostRadius(f,t),k=u>2?fade(1.47-left):fade((2.1-u)*2)
  for(let i=0;i<33;i++){
   const a=i*2.4+f.id,d=r*(.79+.21*rand(i))
   const base=point(f,d*sin(a),.008,d*cos(a))
   for(let j=-2;j<=2;j++){
    const b=a+j*.39,l=(.09+.29*rand(i*17+j))*k
    const q=point(base,l*sin(b),.018+l*.13,l*cos(b))
    if(u<2.1)mist.line(base,q,.019,blue,k*.48)
    else if(j===0)arc(base,point(f,0,.008,0),.016,k*.29,i,3,false)
   }
  }
 }
 // The server fires down the sight line. Let the cast leave the fingers
 // or staff first, meeting that line in the first few metres of travel.
 function released(f,t,tip){
  const q=flight(f,t)
  if(!tip||t>=f.start+.18)return q
  const k=fade(1-(t-f.start)/min(.18,f.land-f.start))
  return point(q,(tip.x-f.pos.x)*k,(tip.y-f.pos.y)*k,(tip.z-f.pos.z)*k)
 }
 function draw(f,t,crew,tip){
  const key=f.spell,u=t-f.land
  let q=u<0?released(f,t,tip):f
  if(f.plate&&u>=0)flowers(f,t)
  if(u>1.1)return
  if(!heard.has(f.id)&&u>=0){
   const eye=g.walker||g.p.ship
   g.sound.near(hit[key],q,eye,key==='bolt'?.95:.64)
   if(key==='bolt'||f.steam){
    const d=hypot(eye.x-q.x,eye.z-q.z)
    if(d<100)g.sound.emit(f.steam?'hiss':'thunder-far',{at:point(q,0,0,0),delay:d/340+(f.steam?.22:.31),v:.48})
   }
   heard.set(f.id,t)
   if(heard.size>60)heard.delete(heard.keys().next().value)
  }
  let power=9*fade((.4-u)*2.5),reach=7
  if(u<0){
   const age=t-f.start,k=tip?fade(age/.18):1
   const speed=k===1?f.v:{x:f.v.x*k,y:f.v.y*k,z:f.v.z*k}
   thread(q,t,key,(key==='light'?.153:.226)*(.38+.62*k),1,speed)
   if(key==='fire'||key==='frost')for(let j=1;j<22;j++){
    const v=j/22
    if(v*.21>=age)break
    const b=released(f,t-v*.21,tip)
    puff(point(b,0,v*v*(key==='fire'?.48:-.51),0),.15+v*.29,j,v,(key==='fire'?.16:.36)*(1-v),key==='fire'?ash:steam)
   }
  }else if(key==='fire')burst(f,u,t)
  else if(key==='bolt'){power=strike(f,u,t)*230;reach=34}
  else if(key==='mend'){
   const k=fade(1-u)
   const friend=crew.get(f.to)
   if(friend?.group.visible){
    q=friend.bones.chest.getWorldPosition(new Vector3())
    restore(friend,f.to===f.by?1:fade(u*2.1),k)
   }else puff(point(q,0,.1+u*.54,0),.12+u*.3,8,u,.14*k,steam)
   if(f.to!==f.by)for(let j=0;j<11;j++){
    const v=(u*1.86+j/11)%1
    pos.copy(f.pos).lerp(q,v);pos.y+=sin(PI*v)*.23
    dot(pos,.026,gold,k*sin(v*PI))
   }
   power=3*k
  }
  if(key==='fire')power*=flicker(t)
  if(power&&(!g.handLight||f.by===g.p.id||key==='bolt'))g.handLight={at:q,colour:{fire:0xff650d,bolt:0xa1d6ff,frost:0x83ceff,mend:0xffa444,light:0xffd588}[key],power,reach}
 }
 // Follow both forearms through a stroke of the oar or a step on deck.
 const wrist=new Vector3(),arm=new Vector3(),side=new Vector3(),front=new Vector3()
 function restore(man,progress,opacity){
  if(!man?.group.visible||opacity<=0)return
  const k=opacity*fade(progress*3)
  for(const s of [-1,1]){
   man.bones['hand'+s].getWorldPosition(wrist)
   man.bones['elbow'+s].getWorldPosition(arm).sub(wrist)
   side.subVectors(camera.position,wrist).cross(arm).normalize()
   front.crossVectors(arm,side).normalize()
   dot(wrist,.122,gold,.29*k)
   for(let i=-1;i<=1;i++){
    let prev
    for(let j=0;j<=12;j++){
     const u=j/12*progress,a=i*(.4+u*.94)+.23*sin(u*13+i),r=.052+u*.034
     const next=wrist.clone().addScaledVector(arm,u).addScaledVector(side,r*sin(a)).addScaledVector(front,r*cos(a))
     if(prev)mist.line(prev,next,i?.007:.011,gold,(1-u*.48)*k)
     prev=next
    }
   }
  }
  man.bones.head.getWorldPosition(pos)
  puff(point(pos,0,.08+progress*.14,0),.19,81,progress,.2*k,steam)
 }
 return {begin,thread,draw,end,arc,restore}
}
