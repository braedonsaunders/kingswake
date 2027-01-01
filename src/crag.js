import * as T from 'three'
import {Mason} from './portsMason.js'
import {canvasFor,yard} from './shipwright.js'
import {warmLayout} from './webgpu/warmLayout.js'
import {seeded} from '../shared/rules.js'
import book from './wildCast.js'
const {min,max,sin,cos,PI,floor}=Math

// Two spans of a single thin skin, read from the same fingers as the
// sculpt. Pull each bay tight at the knuckles. The trailing edge is slack.
function web(side,u,v){
 const fingers=book.galebreaker.fingers
 const x=u*4,i=min(3,floor(x)),k=x-i
 const notch=(a,w,h)=>h*max(0,1-Math.abs(u-a)/w)
 const tear=side>0?notch(.86,.018,.085)+notch(.391,.011,.11):notch(.18,.017,.14)+notch(.68,.023,.08)
 const t=v-(.089*sin(k*PI)+tear+.009*sin(151*u))*v**6
 const j=t<.47?0:t<.777?1:2,l=[0,.47,.777,1],f=(t-l[j])/(l[j+1]-l[j])
 const [a,b,c]=fingers[i][j].map((_,axis)=>{
  const along=n=>fingers[n][j][axis]*(1-f)+fingers[n][j+1][axis]*f
  return along(i)*(1-k)+along(i+1)*k
 })
 return [side*(2.65-a),b-1.71+.076*sin(k*PI)*sin(v*2.89),1.22-c]
}
const hem=[[.325,.29],[.412,.331],[.44,.305],[.63,.36],[.684,.58],[.649,.71],[.59,.708],[.56,.817],[.343,.762],[.303,.637],[.324,.549],[.292,.437]]
function patagium(){
 // Keep the old reef band, seams and part of the broken sun. This was
 // cut from a human sail, across the grain, then tarred around the wire.
 const m=canvasFor({fit:{paint:'human',sail:'plain',crest:'sun'}},true,512)
 const canvas=m.map.image,piece=document.createElement('canvas')
 piece.width=piece.height=512
 piece.getContext('2d').drawImage(canvas,0,0)
 canvas.width=canvas.height=1024
 const g=canvas.getContext('2d'),r=seeded(715)
 m.normalScale.setScalar(.18)
 for(const s of [-1,1]){
  g.save()
  g.translate(0,s>0?512:0)
  g.scale(2,1)
  const skin=g.createLinearGradient(0,0,0,512)
  skin.addColorStop(0,'#211f22');skin.addColorStop(.53,'#635655');skin.addColorStop(.92,'#82716b');skin.addColorStop(1,'#342f30')
  g.fillStyle=skin;g.fillRect(0,0,512,512)
  for(let i=0;i<=4;i++){
   const x=i*128,shade=g.createLinearGradient(x-33,0,x+33,0)
   shade.addColorStop(0,'#221a1700');shade.addColorStop(.5,'#1e1415e0');shade.addColorStop(1,'#221a1700')
   g.fillStyle=shade;g.fillRect(x-33,0,66,512)
  }
  function vein(x,y,a,l,w){
   g.lineWidth=w;g.strokeStyle=w>.96?'#331a1c96':'#441c2059'
   g.beginPath();g.moveTo(x,y)
   const forks=[]
   for(let i=0;i<8;i++){
    a+=(r()-.5)*.52;x+=l*sin(a)*.125;y+=l*cos(a)*.125
    g.lineTo(x,y)
    if(w>.48&&i%3===1)forks.push([x,y,a+(r()>.5?.61:-.61),l*(.4+.18*r()),w*.58])
   }
   g.stroke()
   for(const branch of forks)vein(...branch)
  }
  for(let i=0;i<32;i++)vein(128*(i%5),r()*380,(r()-.5)*1.59,92+r()*114,1.15+r()*.53)
  for(let i=0;i<770;i++){
   const x=r()*512,y=r()*512
   g.strokeStyle=i%2?'#dcc4ad17':'#160e131b';g.lineWidth=.25+r()
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+14*r()-7,y+27,x+9*r()-5,y+r()*95);g.stroke()
  }
  if(s>0){
   g.save();g.beginPath()
   for(const [u,v] of hem)g.lineTo(512*u,512*v)
   g.closePath();g.strokeStyle='#201813';g.lineWidth=9;g.stroke();g.clip()
   g.drawImage(piece,174,197,324,317)
   g.fillStyle='#2e231c7b';g.fillRect(0,0,512,512)
   for(let i=0;i<220;i++){
    const [u,v]=hem[floor(r()*hem.length)],x=u*512+r()*100-50,y=v*512+r()*152-76
    g.fillStyle='#291f1b1a';g.beginPath();g.ellipse(x,y,1+r()*7,2+r()*29,.14,0,2*PI);g.fill()
   }
   g.restore()
  }
  g.restore()
 }
 m.map.needsUpdate=true
 return m
}

let material
const spans=[]
function hands(level=0){
 if(spans[level])return spans[level]
 material??=patagium()
 const wings=spans[level]=[]
 for(const s of [-1,1]){
  const geo=new T.PlaneGeometry(1,1,[104,36,16][level],[17,9,4][level]),{position,uv}=geo.attributes
  for(let i=0;i<position.count;i++){
   const u=uv.getX(i),v=1-uv.getY(i)
   position.setXYZ(i,...web(s,u,v))
   uv.setXY(i,u,(s>0?.5:1)-v*.5)
  }
  geo.computeVertexNormals()
  geo.setAttribute('lastSail',position.clone())
  geo.userData.shared=true
  const sail=new T.Mesh(geo,material)
  sail.receiveShadow=sail.castShadow=true
  wings.push(sail)
 }
 return wings
}

let seam
function darn(){
 if(seam)return seam.clone()
 const b=new Mason(),r=seeded(419)
 for(let j=0;j<hem.length;j++){
  const [x,y]=hem[j],[u,v]=hem[(j+1)%hem.length],d=Math.hypot(x-u,y-v)
  for(let k=.009;k<d;k+=.019+r()*.042){
   const a=x+(u-x)*k/d,c=y+(v-y)*k/d
   const path=[[1,0],[.85,1],[-.82,1],[-1,0],[-.73,-1],[.93,-1],[1,0]].map(([f,h])=>{
    const p=web(1,a+f*(v-y)*.018/d,c-f*(u-x)*.024/d+f*.006)
    p[1]+=(.016+r()*.012)*h
    return p
   })
   b.tube('gilt',r()<.5?0x64412a:0x3a322b,path,.008+r()*.004,5)
  }
 }
 seam=b.finish(yard())
 seam.traverse(o=>{if(o.geometry)o.geometry.userData.shared=true})
 return seam.clone()
}

let eyes
function stare(){
 if(eyes)return eyes.clone()
 const m=new Mason()
 for(const s of [-1,1]){
  // A shallow cornea within the cut socket. The top lid hides the iris.
  function at(i,k){
   const a=i*PI/20,u=cos(a)*.064*k,h=sin(a)*.053*k
   const r=.024-.030*k*k
   return [s*(.322+.78*u+.62*r),.118+h-.21*u-.28*max(0,h),-.518+.62*u-.78*r]
  }
  for(let i=0;i<40;i++)for(let j=0;j<7;j++){
   const r=j/7,t=(j+1)/7
   const tint=j>4?0x282321:[0xa69876,0x90846b,0x81765f,0xac9f7d][(i*7+j)%4]
   const face=[at(i,r),at(i,t),at(i+1,t),at(i+1,r)]
   m.face('plain',tint,...(s>0?face.reverse():face))
  }
  const slit=(t,h)=>{
   const u=.011*h*(1-t*t),r=.026-.012*t*t
   return [s*(.322+.78*u+.62*r),.116+.031*t,-.518+.62*u-.78*r]
  }
  for(let j=-5;j<5;j++){
   const face=[slit(j/5,-1),slit(j/5,1),slit((j+1)/5,1),slit((j+1)/5,-1)]
   m.face('plain',0x080708,...(s>0?face.reverse():face))
  }
  m.tube('plain',0x352e26,Array.from({length:21},(_,i)=>at(i,.91)),.014,7)
  m.tube('plain',0xffffed,[at(6,.36),at(8,.29)],.005,7)
 }
 eyes=m.finish(yard())
 eyes.traverse(o=>{if(o.geometry)o.geometry.userData.shared=true})
 return eyes.clone()
}
export function prepareCrag(root){
 hands(1);hands(2)
 for(const o of [...hands(),...darn().children,...stare().children]){
  const sample=o.clone()
  sample.geometry=o.geometry.clone()
  warmLayout(root,sample)
 }
}
// The two hands can land on different shelves. Bend from the shoulder
// and counter-turn the wrist so the folded sail keeps its original pitch.
// Each turn also moves the contact across the slope. Sample again there.
const knuckle=new T.Vector3()
function plant(wing,wrist,s,ground,weight){
 const angle=s*wing.rotation.z
 let bend=angle
 for(let i=0;i<5;i++){
  wing.rotation.z=s*bend
  wing.localToWorld(knuckle.copy(wrist.position))
  const gap=knuckle.y-ground(knuckle.x,knuckle.z)-.154
  if(Math.abs(gap)<.006)break
  const lever=-s*wrist.position.x*cos(bend)+wrist.position.y*sin(bend)
  bend=max(.36,min(1.32,bend+.87*gap/max(.9,lever)))
 }
 const turn=s*(bend-angle)*weight
 wing.rotation.z=s*angle+turn
 wrist.rotation.z-=turn
}
export function cragPose(mesh,b,skin){
 const [left,right]=hands().map(o=>o.clone())
 b['wrist-1'].add(left);b.wrist1.add(right)
 const gaze=stare()
 b.head.add(gaze)
 const wire=darn()
 b.wrist1.add(wire)
 mesh.boundingSphere.radius=8
 let flap=0,step=0,flight
 return (t,dt,speed=0,w={},d=0)=>{
  gaze.visible=d<32
  wire.visible=d<52
  const level=d<44?0:d<168?1:2,spans=hands(level)
  left.geometry=spans[0].geometry;right.geometry=spans[1].geometry
  mesh.geometry=skin.levels[level]
  mesh.visible=left.visible=right.visible=skin.ready
  const air=w.air?1:0,snap=w.swing||0,load=w.wind||0,fall=w.fall||0
  flight=flight==null?air:flight+(air-flight)*min(1,dt*5)
  step+=dt*speed*2.14
  flap+=dt*(w.dive?1.24:3.83)
  const f=flight*(1-fall),walk=min(1,speed*.55)*(1-f),breath=sin(t*1.77)
  b.hips.position.y=1.393+.016*breath+.089*f*sin(flap-.48)+.048*walk*cos(2*step)-fall*.81
  b.hips.rotation.set(.08*load-.37*snap+.13*f,.07*walk*sin(step),fall*1.16+f*(w.dive?0:.18))
  b.neck.rotation.set(.14*breath+.21*load-.38*f-.43*snap,(w.look||0)*.54,.068*sin(t*.89))
  b.head.rotation.set(-.105*breath-.11*load+.16*f+.062*sin(t*1.17),.115*sin(t*.79),.084*sin(t*1.76))
  b.nape.rotation.x=.063*sin(t*3.8)+.092*load+.049*flight*sin(flap)
  b.ruff.rotation.x=.045*sin(t*3.17)+.16*load+.082*flight*sin(flap-.32)
  b.jaw.rotation.x=.021-.33*load-.54*snap
  for(let i=0;i<3;i++)b['tail'+i].rotation.y=.11*sin(t*1.6-.51*i)
  for(const s of [-1,1]){
   const stride=walk*s*sin(step),sweep=(w.move==='sweep'||w.move==='crosswind'?snap:0)
   const wing=b['wing'+s],wrist=b['wrist'+s]
   const beat=w.dive?.12:.51*sin(flap)
   wing.rotation.set(0,.24*s*stride,s*((.808+.034*breath-.12*stride-.51*load)*(1-f)+f*beat-.7*sweep))
   wrist.rotation.set(0,s*((1.292+s*.061-.51*load)*(1-f)-.93*sweep),s*((-1.025+s*.04)*(1-f)+.31*sin(flap-.82)*f))
   const plantWeight=min(1,(126-d)/28)*(1-flight)*(1-fall)*(1-load)*(1-snap)*(1-walk)
   if(w.ground&&plantWeight>.01)plant(wing,wrist,s,w.ground,plantWeight)
   b['leg'+s].rotation.x=(w.dive?.57:-.73)*f+.49*stride
   b['foot'+s].rotation.x=(w.dive?-.48:.43)*f-.32*stride
  }
 }
}
