import {petView,stroke} from './petHand.js'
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
  const land=kind==='market'?{x,z}:{x:n.i*.75,z:n.j*.75}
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
  // Where the sills are all taken by shop fronts, a second one waits at the market.
  if(n&&add({...p,x:n.i*.75,z:n.j*.75,y:d.level(n.i*.75,n.j*.75)},0,0,0,'market')&&spots.length>2)break
 }
 // A short market with no gate may have only two stalls. A cat
 // waiting for the next landing sleeps beside the drying rack.
 if(spots.length<3){
  const rack=d.lots.find(p=>p.type==='rack')
  const n=rack&&map.near(rack.x-Math.sign(rack.x)*(rack.w/2+1),rack.z,3)
  if(n){
   const x=n.i*.75,z=n.j*.75
   add({x,z,y:d.level(x,z)},0,0,0,'market')
  }
 }
 return spots
}
export function makeCats(g){
 let town,all=[],pet
 function leave(){
  for(const c of all){c.group.removeFromParent();c.dispose()}
  town=pet=null;all=[]
 }
 function arrive(d){
  town=d
  all=perches(d).map((home,i)=>{
   const cat=makeCat((i+abs(d.seed))%5)
   g.scenery.add(cat.group)
   return {...cat,...home,home,phase:6.1*i,sit:1,time:0,rest:g.clock+(home.kind==='sill'?155:32+i*13)}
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
  const {home:h,path:r,back}=c,t=c.time+=dt,speed=back?.68:1.78,duration=r.length/speed,leap=h.kind==='market'?0:.55
  const s=back?duration+leap-t:t,dx=c.x,dz=c.z
  c.jump=0
  if(back&&s<=0){c.path=null;c.rest=g.clock+(h.kind==='sill'?155:34);c.x=h.x;c.y=h.y;c.z=h.z;return}
  if(s<leap){
   const f=ease(s/leap),p=h.land
   c.jump=sin(f*PI)*(back?-1:1)
   c.x=h.x+(p.x-h.x)*f;c.z=h.z+(p.z-h.z)*f
   c.y=h.y+(town.level(p.x,p.z)-h.y)*f+.4*sin(f*PI)
  }else{
   const d=min(r.length,(s-leap)*speed)
   let j=1;while(j<r.run.length-1&&r.run[j]<d)j++
   const [x,z]=r.points[j-1],[u,v]=r.points[j],f=(d-r.run[j-1])/max(.001,r.run[j]-r.run[j-1])
   c.x=x+(u-x)*f;c.z=z+(v-z)*f;c.y=town.level(c.x,c.z)
   if(d===r.length)return 0
  }
  if(hypot(dx-c.x,dz-c.z)<.0001)return
  c.a=atan2(dx-c.x,dz-c.z)
  return speed
 }
 function update(dt){
  const q=g.walker,d=q&&!g.p.soar&&g.townAt?.()
  if(d!==town){if(town)leave();if(d)arrive(d)}
  if(!d)return
  const me=d.local(q.x,q.z),t=g.clock,dog=g.dogs?.state?.()
  for(const c of all){
   const x=c.x-me.x,z=c.z-me.z,last=c.far,far=c.far=hypot(x,z)
   c.group.visible=far<95
   if(pet===c&&(far>1.8||t-c.at>3.6||q.swim||g.mode!=='play'))pet=null
   if(!c.group.visible)continue
   if(far>12&&(c.lag=(c.lag||0)+dt)<.08)continue
   const step=far>12?c.lag:dt;c.lag=0
   const lean=pet===c?ease((t-c.at-.58)*3)*ease((3.3-t+c.at)*3):0
   const arch=dog&&!pet&&hypot(c.x-dog.x,c.z-dog.z)<2.3
   const u=g.w.time+c.phase,rest=u%41,cycle=c.kind==='sill'?210:90
   const age=(u+cycle*.5)%cycle
   if(!c.route){escape(c,{x:0,z:0});c.route=c.path}
   const path=c.route,turn=path?path.length/1.78+11:0
   c.back=age>turn;c.time=c.back?age-turn:age
   c.path=path&&c.time<(c.back?path.length/.68+1:turn)?path:null
   if(!c.path)Object.assign(c,c.home)
   const speed=c.path?move(c,0)||0:0
   const w=d.world(c.x,c.z),sill=c.kind==='sill'&&!c.path
   const sleep=!arch&&pet!==c&&!speed&&far>1.05&&(sill||rest<17)
   const face=arch?atan2(c.x-dog.x,c.z-dog.z):far<2.4&&!sleep?atan2(x,z):c.home.a+(sill?1.31:0)
   if(!speed)c.a=c.home.a+(sill?1.31:0)
   const want={look:!sleep&&far<4?max(-.6,min(.6,wrap(face-c.a))):.16*sin(u*.8),lean,jump:c.jump}
   if(!speed){
    if(arch)want.arch=true
    else if(sleep)want[c.kind==='market'||sill&&rest<17?'side':'loaf']=true
    else if(pet===c)want.sit=true
    else if(rest>17&&rest<20)want.stretch=true
    else if(rest>27&&rest<33)want.wash=true
    else want.sit=true
   }
   c.sit+=((speed?0:1)-c.sit)*(1-exp(-step*11))
   c.group.position.set(w.x,c.y,w.z);c.group.rotation.y=c.a-d.yaw
   c.pose(u,step,speed,want,far)
  }
 }
 function near(){
  const q=g.walker
  if(!q||q.swim||q.lift||g.p.flight||pet||g.dogs?.petting)return
  for(const c of all)if(c.far<1.62&&abs(q.y-c.y)<1.3&&c.sit>.9){
   const {x,y,z}=c.group.position
   if((x-q.x)*sin(q.yaw)-(z-q.z)*cos(q.yaw)>.64*c.far)return {x,y,z,c}
  }
 }
 function use(o){
  g.stowTool?.();pet=o.c;pet.at=g.clock;pet.rest=g.clock+25;g.sound?.play('cloth',.46)
 }
 function lean(camera){
  if(pet)petView(camera,pet,g.clock-pet.at,3.6,true)
 }
 const hand=()=>pet&&stroke(pet,g.clock-pet.at,3.6,true)
 return {update,leave,hand,lean,near,use,get petting(){return !!pet},get all(){return all}}
}
