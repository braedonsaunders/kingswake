import {reek} from './reek.js'
import {flightsNear,flights} from '../shared/flights.js'
import {tidyLook} from '../shared/looks.js'
import {floatplane} from './floatplane.js'
import {rideDust} from './rideDust.js'
import {rideSound} from './rideSound.js'
// The mail overhead, and whoever is up there for the pleasure of it. Where they
// are comes from the clock (shared/flights.js), so nothing is sent and nobody
// sees them anywhere else. Here they get wings, a pilot, a wake and a voice.
const {hypot,min,max,random,sin,cos,abs}=Math
const aloft=1900,afloat=520,earshot=430
const cloth=[0x784532,0x394755,0x516040,0x67445d,0x903b32,0x33635b]
export function pilotOf(f){
 const n=f.id.length*3+f.pilot.length,woman=f.face[0]==='w'
 return {id:-70001-flights.indexOf(f),look:tidyLook({face:f.face,sex:woman?'w':'m',hat:{name:n%2?'peaked':'tuque',tint:0x4a3322},wear:[woman?'blouse':'shirt','trousers','boots','coat'],top:cloth[n%6],bottom:0x33302c,second:0x5a3b22})}
}
export function airmail(g){
 const drawn=new Map(),seen=[],sound=rideSound(g);let air,smoke
 const trail=[],foam=[.62,.68,.7]
 function draw(scene,chart,dt,eye,flying){
  flightsNear(chart,g.w.time,g.w.province.flights,eye,aloft,seen)
  const live=new Set();let heard=null,near=earshot
  self.moving=false
  for(const v of seen){
   const d=hypot(v.x-eye.x,v.y-eye.y,v.z-eye.z)
   if(!v.air&&!v.down&&d>afloat)continue
   live.add(v.id)
   let m=drawn.get(v.id)
   if(!m){m=floatplane(v.look);m.root.name='flight-'+v.id;m.pilot=pilotOf(v.flight);m.at={};m.see=v;scene.add(m.root);drawn.set(v.id,m)}
   const wet=!v.air&&!v.down,lift=wet?(v.onIce?.311:.022*sin(g.clock*2.6+v.x)):0
   m.lift=(m.lift??lift)+(lift-(m.lift??lift))*(1-Math.exp(-dt*12))
   Object.assign(m.at,{x:v.x,y:v.y,z:v.z,yaw:v.yaw})
   m.root.position.set(v.x,v.y+m.lift,v.z);m.root.rotation.set(v.pitch,-v.yaw,-v.bank,'YXZ')
   if(d<45&&v.v>.05)self.moving=true
   m.update(d<(m.manned?150:125)&&!(v.crashed>=0)?m.pilot:null,g.clock,dt,v,d,g.day,false);m.manned=d<150
   // Off the water, down on it, and what she leaves behind her on it.
   if(m.air&&!v.air&&d<260){
    if(v.crashed>=0){g.sound.emit?.('ride-crash',{v:1,at:m.at});g.sound.emit?.('plunge',{v:1,at:m.at});for(let i=0;i<26;i++)dust(scene).puff(v.x+(random()-.5)*5,v.y+.2,v.z+(random()-.5)*5,(random()-.5)*4,(random()-.5)*4,foam,.7,1.5,5+4*random(),true)}
    else{g.ripple?.(v.x,v.z,2.2,{wet:2});g.sound.emit?.(v.onIce?'step-gravel':'splash',{v:.7,at:m.at})}
   }
   m.air=v.air
   if(wet&&v.v>2&&d<170&&!v.onIce){
    m.wash=(m.wash||0)+dt*v.v*.5;if(m.wash>1.6){m.wash=0;g.ripple?.(v.x-2*sin(v.yaw),v.z+2*cos(v.yaw),1.1,{wet:1})}
    m.spray=(m.spray||0)+dt*min(26,v.v*2.2);for(;m.spray>1;m.spray--)for(const s of [-1,1]){const c=cos(v.yaw),n=sin(v.yaw),x=v.x+s*1.16*c-n*.4,z=v.z+s*1.16*n+c*.4,out=s*(1.2+random());dust(scene).puff(x,.08,z,out*c-n*1.4,out*n+c*1.4,foam,.42,.2+.02*v.v,1+.1*v.v,true)}
   }
   if((v.hurt<90||v.down)&&d<900&&!(v.crashed>70)){
    if(!smoke){smoke=reek(128);smoke.mesh.matrixAutoUpdate=smoke.mesh.matrixWorldAutoUpdate=false;scene.add(smoke.mesh)}
    m.smoke=(m.smoke||0)+dt*(v.crashed>=0?24:v.down?18:7)
    for(;m.smoke>1;m.smoke--)trail.push({x:v.x+(random()-.5)*1.2,y:v.y+1.8,z:v.z+(random()-.5)*1.2,
     at:g.clock,seed:random(),lift:v.crashed>=0?3.2:1.1,wide:v.down?2.9:1.5,alpha:v.down?.8:.5})
   }
   if((v.throttle>.02||v.v>9)&&!(v.crashed>=0)&&d<near){near=d;heard=m;m.see=v}
  }
  if(smoke&&trail.length){
   while(trail.length&&(trail.length>128||g.clock-trail[0].at>=1.8))trail.shift()
   for(let i=0;i<trail.length;i++){
    const p=trail[i],age=(g.clock-p.at)/1.8
    smoke.site.setXYZW(i,p.x,p.y+age*p.lift,p.z,.12+p.wide*Math.sqrt(age))
    smoke.habit.setXYZ(i,.03+age*.4,p.seed,p.alpha*(1-age)**1.4)
   }
   smoke.m.uniforms.density.value=scene.fog?.density||0
   smoke.mesh.geometry.instanceCount=trail.length;smoke.mesh.visible=trail.length>0
   smoke.site.needsUpdate=smoke.habit.needsUpdate=true
  }
  air?.update(dt,g.day)
  const v=heard?.see
  sound.update(dt,v?{kind:'plane',u:v.v,power:v.throttle,air:v.air,onIce:v.onIce}:null,heard,v?.95*(1-near/earshot)**2*(flying?.35:1):0)
  for(const [id,m] of drawn)if(!live.has(id)){m.dispose();drawn.delete(id)}
 }
 const dust=scene=>air??=rideDust(scene)
 const self={moving:false,draw,seen}
 return self
}
