import * as T from 'three'
import {streetRandom} from '../shared/streets.js'
import {reserved} from '../shared/grove.js'
import {leafy,sward} from './foliage.js'
import {paint,stroke,tau,windy} from './wildPlants.js'

const {sin,cos,abs,min,max}=Math
const {smoothstep}=T.MathUtils

export function litter(){
 const g=new T.BufferGeometry(),position=[0,0,.07],color=[.64,.51,.43],index=[]
 const outline=[[0,-.7],[.16,-.34],[.29,-.44],[.25,-.16],[.62,-.3],[.41,.03],[.51,.11],[.25,.29],[.03,.24],[0,.52]]
 const count=outline.length*2-2
 for(let i=0;i<count;i++){
  const [x,z]=outline[i<outline.length?i:count-i]
  position.push(x*(i<outline.length?1:-1),.08+.059*sin(i*3),z)
  const b=(i<outline.length?1:.74)*(.74+.26*abs(sin(i)))
  color.push(b,b*.87,b*.58)
  index.push(0,1+(i+1)%count,i+1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(index)
 g.computeVertexNormals()
 return g
}

// The same curled leaves gather in the duff. Only trees in the near
// cache participate. The moving instances have their own tiny upload so
// fluttering leaves never cause a re-batch of the standing forest.
export function leafFall(batch,clock,quality){
 const twigs=[]
 const leaf=batch.group('Windblown leaves',litter(),new T.MeshLambertMaterial({
  vertexColors:true,side:T.DoubleSide
 }),180)
 const p=new T.Object3D()
 function draw(x,y,z,a,s,hue,kind){
  if(s<.004)return
  p.position.set(x,y,z)
  p.rotation.set(.84*sin(a),a*.71,cos(a*1.79)*.78)
  p.scale.set(s,1.3*s,s*1.15)
  p.updateMatrix()
  if(kind===2)leaf(p.matrix,.85,.13+.28*hue,.034)
  else if(kind===1)leaf(p.matrix,.59,.45+.24*hue,.059)
  else leaf(p.matrix,.095,.14+.085*hue,.042)
 }
 function frame(g){
  const {x:dx,y:dz}=clock.heading.value
  const wind=1+(g.weather?.storm||0)
  batch.begin()
  for(const n of twigs){
   const kind=n.form%4
   const log=g.w?.province?.logs?.[n.id]
   if(log){
    const age=g.clock-n.start-1.41
    if(age<0||age>1.57)continue
    for(let j=0;j<31;j++){
     const a=n.angle+j*2.399
     const t=min(1,age/(.8+.75*abs(sin(a*11))))
     const reach=min(n.height*.84,11)*(.63+.34*sin(9*a))
     const l=(1.2+2.1*t)*cos(4*a)
     const rise=(.72+4*t*(1.2+abs(sin(3*a))))*(1-t)
     const x=n.x+log.dx*reach+log.dz*l+t*dx
     const z=n.z+log.dz*reach-log.dx*l+t*dz
     draw(x,log.y+rise,z,a+9*t,.12*(1-t*t),abs(sin(a)),kind)
    }
   }else if(quality!=='low'){
    // Differing release periods keep a stand from shedding in unison.
    const phase=n.angle*33.72+g.clock/(8.6+3.4*cos(n.angle))
    const t=(phase-Math.floor(phase))*1.93
    if(t>=1)continue
    const a=n.angle+Math.floor(phase)*2.399
    const u=(n.s*1.81+1.6*t)*sin(a)
    const slip=t*wind*2.1
    const x=n.x+u+dx*slip+.36*cos(t*17+a)
    const y=n.y+n.height*.57*(1-t)+.16*sin(t*21)
    const z=n.z+n.s*1.67*cos(a)+dz*slip+.48*sin(t*17+a)
    const s=.115*smoothstep(t,0,.08)*(1-smoothstep(t,.83,1))
    draw(x,y,z,a+14*t,s,abs(cos(a)),kind)
   }
  }
  batch.end()
 }
 return {twigs,frame}
}

// The transition from a shaded mat of humus to individual needles. Position
// these against a local tangent plane instead of the horizontal water plane.
function duff(){
 const r=streetRandom(428781)
 const map=paint(512,512,c=>{
  const shade=c.createRadialGradient(256,256,25,256,256,253)
  shade.addColorStop(0,'#160e09ef')
  shade.addColorStop(.23,'#311d12da')
  shade.addColorStop(.53,'#492c18ac')
  shade.addColorStop(.89,'#5841212a')
  shade.addColorStop(1,'#402e1500')
  c.fillStyle=shade;c.fillRect(0,0,512,512)
  const colors=['#6b4c28','#c0974f','#a87639','#97482c','#614528','#392116','#7d5d2a','#976e3a']
  for(let j=0;j<14642;j++){
   const a=tau*r(),d=26+r()*205
   const x=256+cos(a)*d,y=256+sin(a)*d
   const b=tau*r(),l=2+r()*14
   c.globalAlpha=(1-d/252)*(.63+.37*r())
   stroke(c,colors[j%8],.81+r()*1.3,x,y,x+l*cos(b),y+l*sin(b))
   if(j%21===0){
    c.fillStyle=colors[7-j%8]
    c.beginPath();c.ellipse(x,y,l*.78,l*.39,b,0,tau);c.fill()
    stroke(c,'#e6bd64',.67,x,y,x+l*.63*cos(b),y+l*.63*sin(b))
   }
  }
 })
 map.anisotropy=4
 const m=new T.MeshLambertMaterial({transparent:true,map,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 return m
}

export function bedding(group,chart){
 const layer=group('Pine duff',new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),duff(),250)
 const m=new T.Matrix4()
 return function anchor(n,distance){
  const stone=n.type==='rock'
  const r=stone?n.s*2.21:.71+3.51*n.radius
  if(distance>20*20||n.y<.07)return
  const {x,y,z}=n
  if(n.gradient?.revision!==chart.version||!n.gradient){
   const a=r*.47
   const dx=(chart.height(x+a,z)-chart.height(x-a,z))/(2*a)
   const dz=(chart.height(x,z+a)-chart.height(x,z-a))/(2*a)
   n.gradient={dx,dz,revision:chart.version}
  }
  const {dx,dz}=n.gradient
  const scale=r*(1-T.MathUtils.smoothstep(distance,14**2,20**2))
  const c=scale*cos(n.angle),s=scale*sin(n.angle)
  m.set(c,0,-s,x,c*dx+s*dz,1,c*dz-s*dx,y+.019,s,0,c,z,0,0,0,1)
  if(stone)layer(m,.34,.48,.59)
  else layer(m)
 }
}

// A fruiting body has a fluted skirt, pale gills and a sunken amber cap.
function chanterelle(){
 const g=new T.BufferGeometry(),position=[],color=[],index=[]
 const rings=[[.023,-.041],[.019,.063],[.067,.096],[.079,.133],[.054,.122],[.001,.089]]
 for(let i=0;i<rings.length;i++){
  const [radius,y]=rings[i]
  for(let j=0;j<9;j++){
   const a=j*tau/9
   const w=sin(3*a)+.51*cos(4*a)
   const d=radius*(1+.16*w)
   position.push(cos(a)*d+.19*y,y+.16*radius*w,sin(a)*d)
   if(i<3)color.push(.71,.47,.17)
   else color.push(.84,.32,.037)
   if(i){
    const b=9*i+j,c=9*i+(j+1)%9
    index.push(b-9,b,c-9,b,c,c-9)
   }
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(index)
 g.computeVertexNormals()
 return g
}
export function lowGrowth(group,clock,quality,chart){
 if(quality==='low')return ()=>{}
 const mat=windy(leafy(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})),clock,'BLADE')
 const kinds=[1,2,3].map(i=>group('Fescue • blades '+i,sward(i,quality==='high'?58:42,{width:.0135,reach:.62,wild:1.25}),mat,900))
 const gold=group('Forest chanterelles',chanterelle(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),110,true)
 const p=new T.Object3D(),land=(chart.source||chart).country
 return function tuft(x,y,z,h,d,k,angle,excluded){
  if(h===0)return
  if(k<4||k===6||k===7||k===12||k===13){
   const grass=kinds[Math.floor(abs(angle*7)%3)]
   p.position.set(x,y-.061,z)
   p.rotation.set(0,angle,0)
   p.scale.set(.95,k===6||k===7?.5*h:1.05*h,.95)
   p.updateMatrix()
   const s=.74+.25*sin(angle)
   if(k===1||k===2)grass(p.matrix,s*1.85,s*1.28,s*.95)
   else grass(p.matrix,s*1.2,s*1.3,s*1.2)
  }
  if(d>64||y<1||cos(angle*37)<.984||sin(angle)<.5||land&&land.kind(x,z)!==0)return
  for(let j=0;j<4;j++){
   const a=angle+j*2.399
   const size=(.54+.43*abs(sin(7*a)))*(1-T.MathUtils.smoothstep(d,36,64))
   const u=x+cos(a)*.18,v=z+sin(a)*.16
   if(reserved(chart.source||chart,u,v)||excluded({x:u,z:v}))continue
   const level=chart.height(u,v)
   if(abs(y-level)>.14)continue
   p.position.set(u,level,v)
   p.rotation.set(.24*sin(2*a),a,.26*cos(a))
   p.scale.setScalar(size)
   p.updateMatrix()
   gold(p.matrix,.81+.18*sin(2*a))
  }
 }
}
