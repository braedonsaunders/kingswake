import {rigOf,eachRig} from './iceFleet.js'
import {sailStep} from './iceRig.js'
import {sailWind} from './navy.js'
import {walkable,nearbyGround,townAt} from './lakeside.js'
import {nearbyGrove,bulk,field} from './grove.js'
import {bushNear} from './forestThings.js'
import {farmBlocked} from './farms.js'
import {bridgeTime} from './bridgePlan.js'
import {track,roadAt,roadBlocked,rideBridge} from './roads.js'
import {bearingIce,iceHeight} from './ice.js'

// How a wagon, a cart and a horse go over the ground. Whoever drives one works
// this out on their own machine, some two hundred and forty times a second, and
// tells the lake where it has got to. A body with weight stands on four springs;
// the tyres hold until they slip; and nothing that is run into takes away more
// than the part of the speed that was aimed at it.
const {sin,cos,abs,min,max,hypot,atan2,tanh,exp,sqrt,sign,ceil,PI}=Math
const clamp=(v,a,b)=>min(b,max(a,v)),wrap=a=>atan2(sin(a),cos(a)),G=9.81
// a, b: from the middle to the front and the back axle. h: how high the weight is.
// power and pull: what is there at speed, and at a standstill. step: the highest
// stone the wheels climb. pole: from the front axle to the middle of the horse.
export const makes={
 ...eachRig(r=>({front:r.half,back:r.half,width:r.width})),
 wagon:{a:1.25,b:1.25,half:.8,h:.52,power:78,pull:7.8,brake:9.4,drag:.0046,Iz:1.75,Ip:1.25,Ir:.45,freq:1.75,damp:.3,lock:.64,quick:2.9,front:1.62,back:1.7,width:.9,stone:.5,reverse:5.5},
 buggy:{a:.76,b:.76,half:.72,h:.75,brake:5.2,drag:.006,Iz:.95,Ip:.7,Ir:.42,freq:1.55,damp:.26,lock:.82,quick:2,front:1.25,back:1.3,width:.82,stone:.46,pole:1.54,pace:10.5,reverse:1.6},
 carriage:{a:1.25,b:1.25,half:.7,h:.95,brake:4.4,drag:.007,Iz:1.7,Ip:1.5,Ir:.8,freq:1.45,damp:.3,lock:.74,quick:1.6,front:1.85,back:1.95,width:.86,stone:.46,pole:1.95,pace:9.4,reverse:1.3},
 horse:{pace:13,front:1,back:.85,width:.34}
}
// What the ground is like under a wheel. bite: how well a tyre or a hoof holds.
export function country(chart,land,sky={}){
 const source=chart.source||chart
 const world={chart,land,sky,road:(x,z)=>track(x,z),roadAt:(x,z,r)=>roadAt(x,z,r),
  height:(x,z,y)=>nearbyGround(chart,{x,y,z,ride:true},x,z,world.land),
  iced:(x,z,y)=>y<iceHeight+.12&&bearingIce(chart,x,z),
  bite(x,z,y){
   if(world.iced(x,z,y))return .27
   const wet=sky.rain>.15?.86:1,snow=sky.snow>.25
   return (world.road(x,z)?1.02:snow?.52:.8)*wet
  },
  // Trees and rocks that still stand, and whatever else is parked about: {x,z,y,R}.
  near:(x,z,r)=>{const list=nearbyGrove(source,x,z,r).filter(o=>!world.land.felled?.[o.id]);if(source.country)list.push(...bushNear(source,x,z,r,world.land.builds));for(const o of world.parked||[])if(abs(o.x-x)<r+2&&abs(o.z-z)<r+2)list.push(o);return list},
  material:(x,z,y)=>roadBlocked(x,z,y)||farmBlocked(source,x,z,y,world.land)?'fence':chart.height(x,z)<-.55?'water':'wall',
  // Room for one corner of a vehicle. Deep water is as good as a wall.
  free(x,z,q){
   const p={x:q.x,y:q.y+.05,z:q.z,ride:q.id||'new'}
   return walkable(chart,p,x,z,world.land,false)&&!p.swim&&!(p.wade>.62)
  }}
 return world
}
// What the lake is told of it.
export function report(id,s){
 const n=(x,k=1e3)=>Math.round(x*k)/k
 return {op:'move',id,x:n(s.x),y:n(s.y),z:n(s.z),yaw:n(s.yaw,1e4),v:n(s.u,100),turn:n(s.r),steer:n(s.steer),pitch:n(s.pitch),roll:n(s.roll),...(rigOf(s)?{hike:n(s.hike||0),articulation:n(s.articulation),throttle:n(s.pull)}:s.kind==='wagon'?{throttle:n(abs(s.pull),100),skid:n(s.skid,100),locked:!!s.locked}:{})}
}
export const wheelsOf=m=>[[m.a,-1],[m.a,1],[-m.b,-1],[-m.b,1]]
// Set down on its wheels and at rest.
export function park(world,v){
 const m=makes[v.kind],s={id:v.id,kind:v.kind,x:v.x,y:v.y,z:v.z,yaw:v.yaw,u:v.v||0,w:0,r:0,vy:0,pitch:0,roll:0,vp:0,vr:0,steer:0,pull:0,air:false,skid:0,spin:0,bump:0,knock:0,wade:0}
 if(rigOf(v))return Object.assign(s,{wheels:[],articulation:v.articulation||0})
 s.wheels=v.kind==='horse'?[]:wheelsOf(m).map(()=>({g:v.y,load:1,drop:0,down:true}))
 if(s.wheels.length){const g=wheelsOf(m).map(([l,f])=>{const p=corner(s,l,f*m.half);return world.height(p.x,p.z,s.y+.3)});s.y=g.reduce((a,b)=>a+b,0)/4;s.pitch=atan2((g[0]+g[1]-g[2]-g[3])/2,m.a+m.b);s.roll=atan2((g[1]+g[3]-g[0]-g[2])/2,2*m.half);g.forEach((h,i)=>s.wheels[i].g=h)}
 else s.y=world.height(s.x,s.z,s.y+.3)
 return s
}
const corner=(s,l,f)=>({x:s.x+sin(s.yaw)*l+cos(s.yaw)*f,z:s.z-cos(s.yaw)*l+sin(s.yaw)*f})
// A wheel rolls over the smaller stones, and feels the ruts between them.
function under(world,m,x,z,y,stones,road){
 let g=world.height(x,z,y)
 for(const o of stones){
  const R=o.radius+.16,d=((o.x-x)**2+(o.z-z)**2)/(R*R);if(d>=1)continue
  g=max(g,o.y+min(o.height,.4)*(1-d)**.8)
 }
 if(world.iced(x,z,g))return g
 return g+(road?.012*sin(x*3.1+z*1.7)*sin(z*2.3-x*.9):.075*(field(x*.62,z*.62)-.5)+.03*(field(x*1.9+7,z*1.9)-.5))
}
// How much of the speed goes into what has been run into. Bounces a little, and
// turns the vehicle about the corner that was hit. Gives back how hard it was.
export function strike(s,m,px,pz,nx,nz,give=.24){
 const c=cos(s.yaw),n=sin(s.yaw),rx=px-s.x,rz=pz-s.z,I=m.Iz||.9
 let vx=n*s.u+c*s.w,vz=-c*s.u+n*s.w
 // Velocity of that corner, spin and all: yaw goes clockwise seen from above.
 const wx=vx-s.r*rz,wz=vz+s.r*rx,into=wx*nx+wz*nz
 if(into>=0)return 0
 const arm=rx*nz-rz*nx,j=-(1+give)*into/(1+arm*arm/I)
 vx+=j*nx;vz+=j*nz;s.r+=arm*j/I
 // Scraping along it costs a little too.
 const tx=-nz,tz=nx,along=vx*tx+vz*tz,rub=clamp(-along,-.22*j,.22*j);vx+=rub*tx;vz+=rub*tz
 s.u=n*vx-c*vz;s.w=c*vx+n*vz
 return -into
}
function collide(world,s,m,trees){
 let hard=0
 const c=cos(s.yaw),n=sin(s.yaw),soft=min(.5,m.width-.02)
 // The corners are round, so that a trunk they catch turns the vehicle past itself.
 const record=(force,o)=>{
  if(force>max(hard,s.knock))s.material=o.type==='rock'?'rock':o.type==='vehicle'?'vehicle':'tree'
  hard=max(hard,force)
 }
 const round=(o,R,cx,cz,front,back,width)=>{
  R+=soft;front-=soft;back-=soft;width-=soft
  const dx=o.x-cx,dz=o.z-cz,l=dx*n-dz*c,f=dx*c+dz*n
  const L=clamp(l,-back,front),F=clamp(f,-width,width),a=l-L,b=f-F,d=hypot(a,b)
  if(d>=R)return
  let nl,nf,deep
  if(d>1e-4){nl=-a/d;nf=-b/d;deep=R-d}
  else{const e=min(front-l,back+l),g=width-abs(f);if(e<g){nl=l>0?-1:1;nf=0;deep=e+R}else{nl=0;nf=f>0?-1:1;deep=g+R}}
  const nx=nl*n+nf*c,nz=-nl*c+nf*n
  record(strike(s,m,cx+n*L+c*F,cz-c*L+n*F,nx,nz),o)
  // Out of it, but gently, so that nothing is ever thrown.
  const out=min(deep,.05);s.x+=nx*out;s.z+=nz*out
 }
 for(const o of trees){
  const R=o.R??(o.type==='rock'?bulk(o)-.08:max(.12,bulk(o)-.24))
  if(o.y>s.y+1.6||o.y+o.height<s.y)continue
  round(o,R,s.x,s.z,m.front,m.back,m.width)
  if(m.pole){const h=m.a+m.pole,a=s.yaw+.8*s.steer,x=s.x+n*m.a+sin(a)*m.pole,z=s.z-c*m.a-cos(a)*m.pole;if((o.x-x)**2+(o.z-z)**2<(R+.42)**2){const d=hypot(x-o.x,z-o.z)||1;record(strike(s,m,x,z,(x-o.x)/d,(z-o.z)/d,.1),o);const out=min(R+.42-d,.05);s.x+=(x-o.x)/d*out;s.z+=(z-o.z)/d*out}}
 }
 return hard
}
// Walls, quays, deep water: feel for them with the corners, and find out which
// way is out by trying round about.
function walls(world,s,m,last){
 let hard=0
 const reach=m.pole?m.a+m.pole+.9:m.front
 const probes=m.pole?[[reach,0],[m.front,-m.width],[m.front,m.width],[-m.back,-m.width],[-m.back,m.width]]:[[reach,-m.width],[reach,0],[reach,m.width],[0,-m.width],[0,m.width],[-m.back,-m.width],[-m.back,0],[-m.back,m.width]]
 for(const [l,f] of probes){
  const p=corner(s,l,f)
  if(world.free(p.x,p.z,s))continue
  // A broken plate is a limit on travel, not a wall that can kick one
  // wheel sideways. Keep the last supported pose and let her back away.
  if(s.kind==='wagon'&&world.iced(last.x,last.z,s.y)&&world.chart.water(p.x,p.z)&&!bearingIce(world.chart,p.x,p.z)){
   const was=corner(last,l,f)
   if(world.free(was.x,was.z,s)){
    const hit=hypot(s.u,s.w)
    s.x=last.x;s.z=last.z;s.yaw=last.yaw
    s.u=s.w=s.r=s.pull=0;s.material='ice'
    return max(hard,hit)
   }
  }
  let nx=0,nz=0
  for(let i=0;i<12;i++){const a=i*PI/6,x=p.x+sin(a)*.4,z=p.z-cos(a)*.4;if(world.free(x,z,s)){nx+=sin(a);nz-=cos(a)}}
  let d=hypot(nx,nz)
  if(d<.5){nx=s.x-p.x;nz=s.z-p.z;d=hypot(nx,nz)||1}
  nx/=d;nz/=d
  const force=strike(s,m,p.x,p.z,nx,nz,.18)
  if(force>max(hard,s.knock))s.material=world.material?.(p.x,p.z,s.y)||'wall'
  hard=max(hard,force)
  s.x+=nx*.02;s.z+=nz*.02
 }
 return hard
}
// c: go and turn from -1 to 1, brake, hand (the brake that slides the tail) and
// fast. Everything about how it stands and moves is left in s.
export function driveStep(world,s,c,dt){
 if(rigOf(s))return sailStep(world,s,c,dt,sailWind(world.land.vehicles[s.id],world.sky.time??0,s.yaw))
 const n=max(1,ceil(min(dt,.1)*240)),h=min(dt,.1)/n,m=makes[s.kind]
 if(rideBridge(s,bridgeTime(world.land))){
  s.u=s.w=s.r=s.vy=s.pitch=s.roll=s.knock=0
  for(const wheel of s.wheels)wheel.g=s.y
  return
 }
 // The school horse walks through crowded streets, even on a loose rein.
 if(world.land?.vehicles?.[s.id]?.schoolHorse&&townAt(world.chart,s.x,s.z))c={...c,slow:true}
 const grove=world.near(s.x,s.z,7),big=[],stones=[]
 for(const o of grove)(o.type==='rock'&&o.height<=(m.stone??1.15)?stones:big).push(o)
 const last={x:s.x,z:s.z,yaw:s.yaw}
 s.knock=0;s.bump=0;s.material='tree'
 for(let i=0;i<n;i++){
  if(s.kind==='horse')trot(world,s,m,c,h,big,stones)
  else roll(world,s,m,c,h,stones)
  s.knock=max(s.knock,collide(world,s,m,s.kind==='horse'&&s.lift>.25?big.filter(o=>o.type!=='rock'||o.height>s.lift+.3):big))
  if(i%2===n%2||n<3||s.kind==='wagon'&&i===n-1){
   s.knock=max(s.knock,walls(world,s,m,last))
   last.x=s.x;last.z=s.z;last.yaw=s.yaw
  }
 }
 s.yaw=wrap(s.yaw)
 return s
}
function roll(world,s,m,c,h,stones){
 const turn=clamp(c.turn||0,-1,1),speed=abs(s.u),road=world.road(s.x,s.z),bite=world.bite(s.x,s.z,s.y)
 // --- the wheel in the hands: as much as the tyres will hold and a little more,
 // so that it bites at any speed. The hand brake lets go of that, for whoever wants to slide
 const lock=min(m.lock,.012+(c.hand?1.7:1.06)*bite*G*(m.a+m.b)/max(speed*speed,1))
 const drift=speed>3&&s.u>0?atan2(s.w,speed):0
 const want=clamp(turn*lock+(abs(drift)>.07?drift*.7:0),-m.lock,m.lock)
 s.steer+=clamp(want-s.steer,-m.quick*h*(want*s.steer<0||abs(want)<abs(s.steer)?1.7:1),m.quick*h*(want*s.steer<0||abs(want)<abs(s.steer)?1.7:1))
 // --- springs. Each corner stands on its own bit of ground
 const k=(2*PI*m.freq)**2/4,damp=2*m.damp*2*PI*m.freq/4,rest=G/(4*k),lists=wheelsOf(m)
 let up=0,tp=0,tr=0,nf=0,nb=0
 lists.forEach(([l,f],i)=>{
  const q=s.wheels[i],p=corner(s,l,f*m.half),g=under(world,m,p.x,p.z,s.y+.35,stones,road)
  const rise=clamp((g-q.g)/h,-7,7);q.g=g
  const body=s.y+l*sin(s.pitch)+f*m.half*sin(s.roll),move=s.vy+l*s.vp+f*m.half*s.vr
  const deep=g-body+rest
  let F=deep>0?max(0,k*deep+damp*(rise-move)+(deep>rest+.13?k*5*(deep-rest-.13):0)):0
  F=min(F,G*2.2);q.down=F>0;q.drop=clamp(g-body,-.13,.17);q.load=F
  up+=F;tp+=F*l;tr+=F*f*m.half;if(l>0)nf+=F;else nb+=F
  s.bump=max(s.bump,F/G-.62)
 })
 s.air=up<G*.05
 // --- tyres. An axle holds as much as it carries, along and across together
 const hill=clamp(((s.wheels[0].g+s.wheels[1].g-s.wheels[2].g-s.wheels[3].g)/2)/(m.a+m.b),-1,1),side=clamp(((s.wheels[1].g+s.wheels[3].g-s.wheels[0].g-s.wheels[2].g)/2)/(2*m.half),-1,1)
 const cd=cos(s.steer),sd=sin(s.steer),vf=s.w+m.a*s.r,vb=s.w-m.b*s.r
 const lf=s.u*cd+vf*sd,af=-s.u*sd+vf*cd
 const hold=(slip,long)=>-tanh(slip/(.115*abs(long)+.3))
 let go=clamp(c.go||0,-1,1),brake=clamp(+c.brake||0,0,1),drive=0
 if(go*s.u<0&&speed>.4){brake=max(brake,abs(go));go=0}
 if(m.pole){
  // The horse leans into it, and is in no hurry to stop.
  const aim=go<0?go*m.reverse:go*m.pace*(c.fast?1:.68)*(road?1:.86)*(world.iced(s.x,s.z,s.y)?1.1:1)
  const pull=brake?0:clamp((aim-s.u)*1.7,aim?-1.2:-.9,go<0?1.6:3.1)
  s.pull+=clamp(pull-s.pull,-5*h,3.4*h);drive=s.pull
 }else{
  s.pull+=clamp((brake?0:go*(go<0?.6:1)*(c.fast===false?.78:1))-s.pull,-6*h,2.6*h)
  drive=s.pull*min(m.pull,m.power/max(speed,.1));if(s.u<-m.reverse&&s.pull<0)drive=0
 }
 const stop=brake*m.brake*(speed>.05?sign(s.u):0)
 // Front.
 const mf=bite*nf,Fl=clamp((m.pole?drive:0)-stop*.58,-mf,mf),Fs=hold(af,lf)*mf*sqrt(max(.06,1-(Fl/(mf||1))**2))
 // Back. A locked or a spinning wheel holds a good deal less across.
 const mb=bite*nb*(m.pole?1:1.06);let Bl=(m.pole?0:drive)-stop*.42,loose=1
 // Full steam in a bend would only throw the tail out. Whoever fires her knows
 // that: the back wheels are asked for no more than they can give there, and the
 // rest of the push comes without troubling them, so that she still gathers speed.
 const most=mb*(.88-.5*abs(turn)),keen=!m.pole&&!brake&&abs(Bl)>mb&&speed<5
 let push=0
 if(!m.pole&&!brake&&!c.hand){const asked=clamp(Bl,-.88*mb,.88*mb);Bl=clamp(Bl,-most,most);push=(asked-Bl)*.9}
 // Wheels hard over scrub, and hold her back. With a foot on it most of that is made good.
 const scrub=-Fs*sd,ease=!m.pole&&!brake&&!c.hand&&go*s.u>=0&&scrub*go<0?-scrub*.72*min(1,abs(go)*1.4):0
 if(c.hand&&!m.pole){Bl=-sign(s.u)*mb*.72*min(1,speed);loose=.42}
 s.locked=!m.pole&&!s.air&&speed>1.6&&(!!c.hand||!!brake&&abs(Bl)>mb)
 s.spin=mb>0&&(keen||!m.pole&&abs(Bl)>mb)?min(1,s.spin+h*5):max(0,s.spin-h*4)
 if(abs(Bl)>mb){Bl=sign(Bl)*mb*.86;loose=min(loose,.55)}
 const Bs=hold(vb,s.u)*mb*loose*sqrt(max(.08,1-(Bl/(mb||1))**2))
 const water=s.wade>0?s.wade*1.6*s.u:0,still=(road?.3:1.45+.03*speed)*(world.iced(s.x,s.z,s.y)?.24:1)*(m.pole?.55:1)
 const Fu=Fl*cd-Fs*sd+Bl+push+ease-G*hill/hypot(1,hill)*(up>0?1:0)-m.drag*s.u*abs(s.u)-water-still*tanh(s.u*3)*(up>0?1:0)
 const Fw=Fs*cd+Fl*sd+Bs-G*side/hypot(1,side)*(up>0?1:0)*.35
 const du=Fu+s.w*s.r,dw=Fw-s.u*s.r,dr=(m.a*(Fs*cd+Fl*sd)-m.b*Bs)/m.Iz
 s.u+=du*h;s.w+=dw*h;s.r+=dr*h;s.r*=exp(-h*(s.air?.2:.9))
 // At rest it stays where it is put.
 if(!go&&!s.air&&abs(s.u)<.16&&abs(s.w)<.16&&abs(hill)<.35){s.u*=exp(-h*22);s.w*=exp(-h*22);s.r*=exp(-h*22);if(abs(s.u)<.004)s.u=0}
 s.skid=s.air?0:s.locked?min(1,speed*.12):clamp((hypot(vb,s.spin*4)-.9-.05*speed)/3.2,0,1)
 // --- the body on its springs: squats, dives and leans out of a bend
 s.vy+=(up-G)*h;s.vp+=((tp+1.25*m.h*(Fl*cd+Bl))/m.Ip)*h;s.vr+=((tr+1.1*m.h*(Fs*cd+Bs))/m.Ir)*h
 if(s.air){s.vp*=exp(-h*.8);s.vr*=exp(-h*.8)}
 s.y+=s.vy*h;s.pitch=clamp(s.pitch+s.vp*h,-.7,.7);s.roll=clamp(s.roll+s.vr*h,-.6,.6)
 const c1=cos(s.yaw),n1=sin(s.yaw)
 s.x+=(n1*s.u+c1*s.w)*h;s.z+=(-c1*s.u+n1*s.w)*h;s.yaw+=s.r*h
}
// A horse goes where it looks. It gathers speed and loses it, leans into a
// bend, takes the smaller rocks in its stride and jumps what is higher.
function trot(world,s,m,c,h,big,stones){
 const turn=clamp(c.turn||0,-1,1),speed=abs(s.u),road=world.road(s.x,s.z),ice=world.iced(s.x,s.z,s.y)
 let go=clamp(c.go||0,-1,1),brake=clamp(+c.brake||0,0,1)
 if(go<0&&s.u>.5){brake=max(brake,-go);go=0}
 const pace=go<=0?0:c.slow?2.4*min(1,max(.65,go*2.2)):go*m.pace*(s.pace??1)*(c.fast?1:.42)
 const aim=brake?0:go<0?go*1.7:pace*(road?1:.93)*(ice?.7:1)
 const rate=(brake?7.5:aim>s.u?4.4-2.2*speed/m.pace:go?3.6:2.6)*(ice?.55:1)
 if(!s.air)s.u+=clamp(aim-s.u,-rate*h,rate*h)
 const free=!s.air&&abs(turn)<.05
 let lead=clamp(speed<.6?2.1*turn:turn*min(2.3,(ice?5:9.5)/max(speed,1.6)),-2.4,2.4)*(s.u<-.1?-1:1)
 // With a loose rein on a road, a horse follows the ruts round a bend.
 if(free&&!ice&&s.u>.6){
  const rt=world.roadAt?.(s.x,s.z,3.5)
  if(rt&&rt.edge<=1){
   const d1=wrap(rt.yaw-s.yaw),d2=wrap(rt.yaw+PI-s.yaw),head=abs(d1)<=abs(d2)?rt.yaw:wrap(rt.yaw+PI)
   if(abs(wrap(head-s.yaw))<.72){
    const look=clamp(speed*.35,1.5,4.5),at=world.roadAt?.(rt.x+sin(head)*look,rt.z-cos(head)*look,3.5)
    const dir=at&&at.road===rt.road?(abs(wrap(at.yaw-head))<=abs(wrap(at.yaw+PI-head))?at.yaw:wrap(at.yaw+PI)):head
    const off=(s.x-rt.x)*cos(head)+(s.z-rt.z)*sin(head)
    lead=clamp(wrap(dir-clamp(off*.16,-.35,.35)-s.yaw)*2.2,-1.1,1.1)
   }
  }
 }
 s.steer+=(turn*.5-s.steer)*(1-exp(-h*(free?14:7)))
 s.r+=(lead-s.r)*(1-exp(-h*(s.air?.6:free?14:6)))
 s.w*=exp(-h*(ice?2.2:12))
 const at=(l)=>{const p=corner(s,l,0);return under(world,m,p.x,p.z,s.y+.7,stones,true)}
 const front=at(.62),back=at(-.62),g=(front+back)/2
 // What is coming, and whether it is worth leaving the ground for.
 if(!s.air&&s.u>3.2){
  const far=s.u*.3+1,p=corner(s,far,0)
  const high=[...stones,...big.filter(o=>o.type==='rock')].some(o=>o.height>.32&&o.height<1.25&&hypot(o.x-p.x,o.z-p.z)<o.radius+.35)
  if(high)c={...c,jump:true}
 }
 if(!s.air&&c.jump&&s.u>1.5&&!s.landed){s.air=true;s.vy=3.5+min(1,s.u*.09);s.landed=.45}
 if(s.landed&&!s.air)s.landed=max(0,s.landed-h)
 if(s.air){
  s.vy-=G*h;s.y+=s.vy*h
  if(s.y<=g&&s.vy<0){s.air=false;s.bump=max(s.bump,min(1,-s.vy*.14));s.y=g;s.vy=0}
 }else{
  if(g<s.y-.55&&speed>4){s.air=true;s.vy=min(0,s.vy)}
  else{const old=s.y;s.y+=(g-s.y)*(1-exp(-h*17));s.vy=clamp((s.y-old)/h,-3,3)}
 }
 s.lift=max(0,s.y-g)
 const slope=s.air?clamp(s.vy*.09,-.3,.34):clamp(atan2(front-back,1.24),-.5,.5)
 s.pitch+=(slope-s.pitch)*(1-exp(-h*9));s.roll+=(clamp(-s.r*s.u*.022,-.24,.24)-s.roll)*(1-exp(-h*7))
 const c1=cos(s.yaw),n1=sin(s.yaw)
 s.x+=(n1*s.u+c1*s.w)*h;s.z+=(-c1*s.u+n1*s.w)*h;s.yaw+=s.r*h
}
