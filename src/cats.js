import {makeCat} from './cat.js'
import {rounds,way} from '../shared/rounds.js'
const {sin,cos,atan2,hypot,min,max,abs,exp,PI}=Math
const wrap=a=>atan2(sin(a),cos(a))
const ease=k=>min(1,max(0,k))
export function perches(d){
 const {map}=rounds(d),spots=[]
 function add(p,u,v,h,kind){
  const a=p.a||0,x=p.x+cos(a)*u+sin(a)*v,z=p.z-sin(a)*u+cos(a)*v
  const n=map.near(x+1.1*sin(a),z+1.1*cos(a),3)
  if(!n)return
  const land={x:n.i*.75,z:n.j*.75}
  if(hypot(land.x-x,land.z-z)>2.7||abs(d.level(land.x,land.z)-p.y)>.5)return
  spots.push({x,z,y:p.y+h,a:a+PI,kind,land})
  return true
 }
 for(const p of d.lots)if(p.type==='cargo'&&p.seed%5!==2&&!['glass','marsh'].includes(d.port.kind)&&add(p,.977,-.061,.977,'barrel'))break
 const gates=d.lots.find(p=>p.type==='gate')
 if(gates)add(gates,-(gates.w+gates.opening)/4,2.04,.78,'wall')
 for(const p of d.lots)if(p.type==='house'&&p.use==='shop'&&!p.inside){
  const n=max(2,Math.floor(p.w/2.43)),dx=(p.w-.34)/n
  if(add(p,dx*(n-1)/2,p.d/2+.29,1.03,'sill'))break
 }
 const fish=p=>p.local?['west','tarn'].includes(d.port.id):p.trader%8===2
 for(const p of d.lots.filter(p=>p.type==='stall').sort((a,b)=>Number(fish(b))-Number(fish(a)))){
  const n=map.near(p.x+2*sin(p.a)+cos(p.a),p.z+2*cos(p.a)-sin(p.a),2)
  if(n&&add({...p,x:n.i*.75,z:n.j*.75,y:d.level(n.i*.75,n.j*.75)},0,0,0,'market'))break
 }
 return spots
}
export function makeCats(g){
 let town,all=[],pet,bent=0
 function leave(){
  for(const c of all)c.group.removeFromParent()
  town=pet=null;all=[];bent=0
 }
 function arrive(d){
  town=d
  all=perches(d).map((home,i)=>{
   const cat=makeCat((i+abs(d.seed))%4)
   g.scenery.add(cat.group)
   return {...cat,...home,home,phase:6.1*i,sit:1,time:0,rest:g.clock+18+i*11}
  })
 }
 function escape(c,me){
  const {map,ok}=rounds(town),a=c.home.land
  let best=-1,to
  for(const q of ok){
   const n=hypot(a.x-q.x,a.z-q.z)
   if(n<3||n>10||q.act==='knock')continue
   const score=hypot(q.x-me.x,q.z-me.z)-abs(n-6)
   if(score>best){best=score;to=q}
  }
  const path=to&&way(map,a,to)
  if(!path||path.length<1||path.length>20)return
  c.path=path;c.time=0;c.back=false
 }
 function move(c,dt){
  const {home:h,path:r,back}=c,t=c.time+=dt,duration=r.length/1.7
  const s=back?duration+.55-t:t,dx=c.x,dz=c.z
  if(s<.55){
   const f=ease(s/.55),p=h.land
   c.x=h.x+(p.x-h.x)*f;c.z=h.z+(p.z-h.z)*f
   c.y=h.y+(town.level(p.x,p.z)-h.y)*f+.4*sin(f*PI)
   if(back&&s<=0){c.path=null;c.rest=g.clock+34;return}
  }else{
   const d=min(r.length,(s-.55)*1.7)
   let j=1;while(j<r.run.length-1&&r.run[j]<d)j++
   const [x,z]=r.points[j-1],[u,v]=r.points[j],f=(d-r.run[j-1])/max(.001,r.run[j]-r.run[j-1])
   c.x=x+(u-x)*f;c.z=z+(v-z)*f;c.y=town.level(c.x,c.z)
   if(d===r.length&&!back&&t>duration+10&&c.far>3){c.time=0;c.back=true}
  }
  if(hypot(dx-c.x,dz-c.z)<.0001)return
  c.a+=wrap(atan2(dx-c.x,dz-c.z)-c.a)*(1-exp(-dt*17))
  return true
 }
 function update(dt){
  const q=g.walker,d=q&&!g.p.soar&&g.townAt?.()
  if(d!==town){if(town)leave();if(d)arrive(d)}
  if(!d)return
  const me=d.local(q.x,q.z),t=g.clock
  for(const c of all){
   const x=c.x-me.x,z=c.z-me.z,last=c.far,far=c.far=hypot(x,z)
   c.group.visible=far<50
   if(pet===c&&(far>1.8||t-c.at>3.6||q.swim||g.mode!=='play'))pet=null
   if(!c.group.visible)continue
   const stroke=pet===c?ease((t-c.at)*3)*ease((3.6-t+c.at)*3):0
   if(!c.path&&!stroke&&(far<3.4&&far<last&&g.pace>.65||t>c.rest&&far>4))escape(c,me)
   const walk=c.path&&move(c,dt)
   if(!walk&&(!c.path||stroke))c.a+=wrap((far<2.4?atan2(x,z):c.home.a)-c.a)*(1-exp(-dt*4))
   c.sit+=((walk?0:1)-c.sit)*(1-exp(-dt*11))
   const w=d.world(c.x,c.z),u=t+c.phase
   c.group.position.set(w.x,c.y,w.z);c.group.rotation.y=c.a-d.yaw
   c.pose(u,c.sit,walk?1:0,stroke,far<1.8||walk?0:ease(1.9+3*sin(u*.43)),far<4?max(-.6,min(.6,wrap(atan2(x,z)-c.a))):.26*sin(u*.8))
  }
 }
 function near(){
  const q=g.walker
  if(!q||q.swim||q.lift||g.p.flight||pet)return
  for(const c of all)if(c.far<1.62&&abs(q.y-c.y)<1.3&&c.sit>.9){
   const {x,y,z}=c.group.position
   if((x-q.x)*sin(q.yaw)-(z-q.z)*cos(q.yaw)>.64*c.far)return {x,y,z,c}
  }
 }
 function use(o){
  g.stowTool?.();pet=o.c;pet.at=g.clock;pet.rest=g.clock+25;g.sound?.play('cloth',.46)
 }
 function lean(camera,dt){
  const q=g.walker,k=pet?ease((g.clock-pet.at)*2)*ease((3.6-g.clock+pet.at)*2):0
  bent+=(k-bent)*(1-exp(-dt*8))
  if(!pet||!q)return
  const w=pet.group.position,dx=w.x-camera.position.x,dz=w.z-camera.position.z
  camera.position.y-=max(0,camera.position.y-w.y-.86)*bent
  q.yaw+=wrap(atan2(dx,-dz)-q.yaw)*bent*(1-exp(-dt*14))
  q.pitch+=(atan2(w.y+.34-camera.position.y,hypot(dx,dz))-q.pitch)*bent*(1-exp(-dt*14))
 }
 function hand(){
  if(!pet)return null
  const t=g.clock-pet.at,k=ease((t-.46)*3)*ease((3.4-t)*3)
  return k?{t,k,far:max(.57,min(.76,pet.far-.16)),size:.62}:null
 }
 return {update,leave,hand,lean,near,use,get all(){return all}}
}
