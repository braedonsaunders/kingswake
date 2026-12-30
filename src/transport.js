import {showLoad} from './haulage.js'
import {driver,onFoot,offerRoad,unload,acknowledge} from './wayfarers.js'
import {ours} from '../shared/clans.js'
import {rideInput} from './rideInput.js'
import {rideSurface} from './rideSurface.js'
import {followRide} from './rideMotion.js'
import {snowTracks} from './snowTracks.js'
import {bearingIce,iceHeight} from '../shared/ice.js'
import {tied} from '../shared/floatplane.js'
import {ridePanel} from './ridePanel.js'
import {rideCamera} from './rideCamera.js'
import {rideSound} from './rideSound.js'
import {floatplane} from './floatplane.js'
import {seats,spare,driverOf,closeTo,stockAt,wrap} from '../shared/transport.js'
import {country,driveStep,park,report} from '../shared/driving.js'
import {flyStep,trimmed} from '../shared/flying.js'
import {distance} from '../shared/rules.js'
import {seasonAt} from '../shared/season.js'
import {roadFloor} from '../shared/roads.js'
import {aside} from '../shared/bodies.js'
import {walkable} from '../shared/lakeside.js'
import {called,dressUp,wayOut} from './dealers.js'
import {coach} from './carriages.js'
import {trunks,trunkAccess} from '../shared/trunks.js'
import {nearby} from '../shared/goods.js'
import {rideDust} from './rideDust.js'
import {pad} from './pad.js'
import {airmail} from './airmail.js'
import {qcReact} from './quebecLife.js'
const {cos,sin,abs,min,max,hypot,atan2}=Math
// Whatever you drive, you drive here: a hundred and more small steps of
// shared/driving.js or shared/flying.js in every frame, and the picture is of
// exactly that. The lake is told a dozen times a second where you have got to.
export function transport(g,{note,send}){
 const skipLesson=()=>{if(g.p?.planeLesson)send('transport',{op:'lesson-skip'})}
 window.addEventListener('keydown',e=>{
  if(e.code==='Backspace'&&g.mode==='play'&&g.p?.planeLesson&&g.walker?.ride&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName||'')){
   e.preventDefault();skipLesson()
  }
 })
 const drawn=new Map(),panel=ridePanel(g,{skip:skipLesson}),chase=rideCamera(g),sound=rideSound(g),mail=airmail(g)
 let told=-10,harm=0,mine=null,world=null,ride=null,pending=null,tracks,marks,dust,scenery,leaving=0,leaveWait=false,bumped=-9,skidded=-9,stuckFor=0
 const list=()=>Object.values(g.w.province.vehicles||{})
 const current=()=>g.w.province.vehicles?.[g.walker?.ride]||g.w.traffic?.find(v=>v.id===g.walker?.ride)
 const take=id=>send('transport',{op:'take',id})
 function hold(){
  if(!pending)return
  const q=g.walker
  if(!q||(!g.holding()&&!pad.down('interact'))||distance(q,pending.item)>5.2){pending=null;return}
  if(performance.now()*.001-pending.at>.72){take(pending.item.id);pending=null}
 }
 function offer(q){
  if(q.ride)return {still:true,text:'',go:stop}
  if(q.deck||q.row||q.depth>.2||q.aboard||q.rung)return
  const score=v=>distance(q,v)-((v.x-q.x)*sin(q.yaw)-(v.z-q.z)*cos(q.yaw))*.7
  // Whoever has their back to it means something else.
  const facing=o=>{const d=distance(q,o);return d<1.5||((o.x-q.x)*sin(q.yaw)-(o.z-q.z)*cos(q.yaw))/d>.3}
  const v=[...list(),...stockAt(g.w,q,5.2).filter(o=>o.find)].filter(o=>closeTo(q,o)&&facing(o)&&(o.kind==='plane'?tied(o):!q.swim)).sort((a,b)=>score(a)-score(b))[0]
  if(!v)return offerRoad(g,q,send)
  const name=called(v),trunk=trunkHere(q,v)
  if(trunk)return {text:'Open '+trunk.name.toLowerCase(),go:()=>g.inventory.open(trunk)}
  if(ours(v.owner,g.p)&&!driverOf(v,g.players))return {vehicle:true,text:(v.kind==='plane'?'Pilot · ':'Ride · ')+name,go:()=>take(v.id)}
  if(v.owner&&spare(v,g.players))return {vehicle:true,text:'Ride along · '+name,go:()=>send('transport',{op:'passenger',id:v.id})}
  if(v.owner)return {still:true,text:name+' · Privately owned',go:()=>{}}
  const line='Take '+name.replace(/^The /,'the ')
  const pct=pending?.item.id===v.id?' · '+Math.min(100,Math.round((performance.now()*.001-pending.at)*139))+'%':''
  return {vehicle:true,still:true,text:line+'<br>Hold <kbd>E</kbd>'+pct,go:()=>{
   pending={at:performance.now()*.001,item:v}
  }}
 }
 // Beside the lid it is the trunk that is meant, and not the reins.
 function trunkHere(q,v){
  if(v.kind==='plane'||!trunkAccess(g.w.province,{...g.p,travel:q},v))return
  const along=(q.x-v.x)*sin(v.yaw)-(q.z-v.z)*cos(v.yaw),at=trunks[v.kind].at
  if(along<-(v.kind==='horse'?.28:at*.62))return nearby(g.w,{...g.p,travel:q}).find(c=>c.vehicle&&c.id===v.id)
 }
 // Getting off is one press: she is brought to a stand first.
 function stop(){
  const s=mine?.s;if(!s)return send('transport',{op:'stop'})
  if(s.kind==='plane'&&s.air)return note('Land and stop first')
  if(leaving){leaving=0;leaveWait=false;return}
  leaving=g.clock+6;leaveWait=true
 }
 function board(v){
  world=country(g.shore,g.w.province,{});mine={id:v.id,s:v.kind==='plane'?trimmed(v):park(world,v)};harm=0;leaving=0;leaveWait=false;told=-10
  chase.start(v);g.sound.play(v.kind==='car'||v.kind==='plane'?'valve':'horse',.65)
 }
 // Said by the lake when it does not believe a word of it, or has moved her itself.
 function crash(s,force,material){
  if(!(force>=.12)||g.clock-bumped<.32&&force<lastForce+2)return
  lastForce=force;bumped=g.clock
  const k=min(1,force/11)
  sound.impact(s.kind,material,k)
  g.shake?.(.025+.35*k);pad.rumble?.(.12+.85*k,.1+.7*k,65+230*k)
  if(!scenery||material==='person')return
  const tone=material==='water'||material==='ice'?wet:material==='rock'?snowy:dirt
  for(let i=0;i<18*k;i++){
   const r=Math.random()*6.28
   dust.puff(s.x+sin(s.yaw)*1.4,s.y+.45,s.z-cos(s.yaw)*1.4,cos(r)*3*k,sin(r)*3*k,tone,.5,.12+.2*k,2*k)
  }
 }
 let lastForce=0
 function event(m){
  if(m.op==='impact'&&mine?.id===m.id)return crash(mine.s,m.force,m.material)
  if(m.op!=='back'||!mine||mine.id!==m.id)return
  if(m.placed)g.placed=m.placed
  const v=current();if(!v)return
  Object.assign(v,m.at,{v:0,turn:0});const {s}=mine,near=hypot(s.x-m.at.x,s.z-m.at.z)<6
  if(near&&['way','vehicle','fence'].includes(m.why))crash(s,abs(s.u),m.why==='way'?'wall':m.why)
  if(near){Object.assign(s,m.at);s.u*=.3;s.w=s.r=0}else mine.s=v.kind==='plane'?trimmed(v):park(world,v)
 }
 // Somebody has gone under the wheels, or over the bonnet. She feels it, and goes on.
 const bulky={moose:.62,bear:.7,deer:.86}
 function ran(m){
  const s=mine?.s;if(!s)return
  const k=min(1,(m.at.fling?.v||0)/14);s.u*=bulky[g.w.enemies?.find?.(e=>e.id===m.enemy)?.kind]||.94
  s.vy=(s.vy||0)+.5*k;s.vr=(s.vr||0)+(m.at.fling?.side||1)*.35*k
  g.shake?.(.05+.16*k);pad.rumble?.(.35+.5*k,.3+.5*k,130)
 }
 function controls(v,input,held){
  const c=rideInput(v.kind,input,held,pad)
  if(leaving){
   if(c.go<=.15)leaveWait=false
   if(leaving<g.clock||!leaveWait&&c.go>.35){leaving=0;leaveWait=false}
   else return {go:0,turn:c.turn,climb:0,brake:true}
  }
  return c
 }
 function drive(input,dt,held){
  const q=g.walker,v=current()
  if(!v)return
  if(q.passenger){mine=null;leaving=0;leaveWait=false;g.pace=0;return}
  if(mine?.id!==v.id)board(v)
  if(g.mode==='play'&&g.p?.planeLesson&&pad.on&&pad.hit('prev')){skipLesson();return}
  const {s}=mine,plane=v.kind==='plane',c=g.mode==='play'?controls(v,input,held):{go:0,turn:0,brake:!plane}
  world.land=g.w.province
  world.sky.rain=g.weather?.rain||0;world.sky.snow=seasonAt(g.w).snow
  world.parked=list().concat(g.w.traffic||[]).filter(o=>o.id!==v.id&&o.kind!=='plane'&&o.kind!=='walk'&&hypot(o.x-s.x,o.z-s.z)<14).flatMap(o=>[-.8,.8].map(k=>({x:o.x+sin(o.yaw)*k,z:o.z-cos(o.yaw)*k,y:o.y,type:'vehicle',height:1.6,radius:.7,R:.72})))
  if(plane){
   s.hp=v.hp;s.fuel=s.fuel==null?v.fuel:min(v.fuel+.6,max(0,s.fuel-s.power*dt))
   if(abs(s.fuel-v.fuel)>3)s.fuel=v.fuel
   const air=s.air;flyStep(g.shore,g.w.province,s,c,dt,g.seaWave?(x,z)=>g.seaWave(x,z,g.clock):null)
   harm=max(harm,s.harm)
   if(air&&!s.air||s.splash>.1)landed(s)
  }else driveStep(world,s,c,dt)
  // What there is to feel.
  if(s.knock>.12){
   crash(s,s.knock,s.material)
  }else if(s.bump>.3&&!plane){pad.rumble?.(.1*s.bump,.25*s.bump,40);if(s.bump>.55&&g.clock-bumped>.4){bumped=g.clock;lastForce=0;g.sound.emit(v.kind==='horse'?'hoof':'ride-bump',{v:min(1,s.bump*.7),at:{x:s.x,y:s.y,z:s.z}})}}
  if(s.skid>.45&&g.clock-skidded>.3&&!plane){skidded=g.clock;g.sound.emit('ride-skid',{v:.3+.6*s.skid,rate:.9+.2*Math.random(),at:{x:s.x,y:s.y,z:s.z}})}
  if(v.kind==='horse'&&(s.knock>.12||s.skid>.45||(abs(s.u)>6.5&&s.bump>.35)))qcReact(g,'horse',{x:s.x,y:s.y,z:s.z})
  if(!plane&&v.kind!=='horse'){
   if((s.spin>.5||s.wade>.25)&&abs(s.u)<.85&&abs(c.go)>.3){stuckFor+=dt;if(stuckFor>.6){stuckFor=0;qcReact(g,'stuck',{x:s.x,y:s.y,z:s.z})}}else stuckFor=0
  }
  if(leaving&&abs(s.u)<.7&&!s.air){leaving=0;leaveWait=false;tell(v,s,true);send('transport',{op:'stop'})}
  tell(v,s)
  g.pace=0
  Object.assign(q,{x:s.x,y:s.y+(plane?1:0),z:s.z,yaw:s.yaw,pitch:0})
 }
 function landed(s){
  const at={x:s.x,y:s.y,z:s.z},k=min(1,.3+s.splash)
  if(s.onIce)g.sound.emit('step-gravel',{v:k,at});else{g.sound.emit('splash',{v:k,at});g.ripple?.(s.x,s.z,2+2*k,{wet:2})}
  g.shake?.(.06+.12*k);pad.rumble?.(.4*k,.3,130)
 }
 function tell(v,s,now){
  if(!now&&g.clock-told<.08)return
  told=g.clock
  // Standing still needs no telling, but it does need saying once.
  const line=report(v.id,s,harm)
  harm=0;const same=mine.last&&['x','y','z','yaw','v','steer','throttle','locked','skid'].every(k=>mine.last[k]===line[k])
  if(same&&g.clock-mine.said<.9)return
  mine.last=line;mine.said=g.clock;send('transport',line)
 }
 // ---- Pictures ------------------------------------------------------------------
 function lead(m,v,dt,ground,d){
  const {way}=m.led,a=m.root.position,to=way[m.led.i],dx=to.x-a.x,dz=to.z-a.z,l=hypot(dx,dz),last=m.led.i===way.length-1,pace=v.kind==='horse'?1.9:2.4
  if(l<.25){if(last)return false;m.led.i++;return true}
  const aim=last&&l<1.4?v.yaw:atan2(dx,-dz);m.yaw+=wrap(aim-m.yaw)*(1-Math.exp(-dt*3.4))
  const s=min(1,pace*dt/l);a.x+=dx*s;a.z+=dz*s;a.y+=(max(v.y-.3,ground(a.x,a.z))-a.y)*(1-Math.exp(-dt*8))
  m.root.rotation.set(0,-m.yaw,0,'YXZ');m.update(null,g.clock,dt,{...v,v:pace},d,g.day,false)
  return true
 }
 // What rolls up to somebody moves them aside, before the lake has to.
 function shove(chart,v,d){
  const q=g.walker;if(d>8||!q||q.ride||q.deck||q.aboard||q.row||q.swim)return d<12
  const to=aside(v,q.x,q.z,q.y);if(!to)return true
  crash(v,abs(v.v),'person')
  const step={...q,ride:v.id};if(walkable(chart,step,to.x,to.z,g.w.province)&&!step.swim){q.x=step.x;q.y=step.y;q.z=step.z}
  return true
 }
 function draw(scene,chart,dt,eye){
  const visible=new Set(),riding=g.walker?.ride
  scenery=scene;self.moving=false
  dust??=rideDust(scene)
  ride=null
  let heard,range=38
  if(!riding||mine&&mine.id!==riding){mine=null}
  if(!riding)panel.hide()
  for(const v of [...list(),...g.w.traffic||[],...stockAt(g.w,eye,650)]){
   const plane=v.kind==='plane',aboard=riding===v.id,own=aboard&&mine?.id===v.id,d=aboard?0:distance(eye,v)
   if(!own&&d>(plane?650:220))continue
   visible.add(v.id)
   let m=drawn.get(v.id)
   if(!m){
    m=v.kind==='walk'?onFoot(v):plane?floatplane(v.look):coach(v.kind,v.look);dressUp(m,v);m.root.name='vehicle-'+v.id;scene.add(m.root);drawn.set(v.id,m)
    m.at={x:v.x,y:v.y,z:v.z,yaw:v.yaw,pitch:0,roll:0}
    if(v.led&&g.w.time-v.led[1]<4){const way=wayOut(v.led[0],v);if(way){m.led={way,i:1};m.root.position.set(way[0].x,v.y,way[0].z);m.yaw=v.yaw+(v.kind==='horse'?1.57:0)}}
   }
   if(m.led){
    if(!aboard&&!v.v&&lead(m,v,dt,chart.height,d))continue
    m.led=null
   }
   if(own)same(m,mine.s,v);else followRide(m,v,chart,dt,g.clock,v.id<0?g.w.time-g.w.stamp:null)
   const a=m.at,see=m.see,player=v.id<0?driver(m,v):own?g.p:driverOf(v,g.players)||undefined
   if(plane&&!see.air&&!see.onIce&&!own){
    a.y=g.seaWave?.(a.x,a.z,g.clock)??a.y
    if(abs(see.v)>.3)g.trails?.pass('plane'+v.id,a.x,a.z,a.yaw,see.v,4.6,2.56)
   }
   showLoad(m,v)
   m.root.position.set(a.x,a.y+a.lift,a.z);m.root.rotation.set(a.pitch,-a.yaw,a.roll,'YXZ');m.yaw=a.yaw
   const moving=abs(see.v)>.05
   if(player&&v.kind!=='walk'&&d<range&&(moving||v.kind==='car'||see.throttle)){
    const r=hypot(a.x-eye.x,a.y-eye.y,a.z-eye.z)
    if(r<range){heard=m;range=r}
   }
   // Something this quick has to have its shadow drawn anew in every frame.
   if(moving&&d<45)self.moving=true
   if(plane&&m.air&&!see.air&&!own&&d<140){if(!see.onIce)g.ripple?.(a.x,a.z,2.2,{wet:2});g.sound.emit?.(see.onIce?'step-gravel':'splash',{v:.8,at:a})}
   m.air=see.air
   if(see.onIce&&moving&&d<60)(tracks??=snowTracks(scene)).pass(m,see,g.clock)
   else if(!see.onIce||d>=60)m.track=null
   m.update(player,g.clock,dt,see,own?0:d,g.day,own&&chase.inside,v.id<0?null:g.players)
   if(v.id<0)acknowledge(m,see,g,d,dt)
   m.company?.update(g.clock,dt,see,d,g.day)
   m.passengers?.(m.guests||g.players,g.clock,v.id,aboard&&!own&&chase.inside?g.p.id:null)
   if(m.lamp){
    m.lamp.visible=g.day<.42
    if(m.lamp.visible&&d<28)g.lamps.move(a.x,a.y+1.23,a.z,5)
   }
   if(v.kind==='walk')continue
   if(g.day<.42&&d<38&&!plane&&v.kind!=='horse')beam(a,v.kind,!!player,chart)
   if(!plane&&moving&&d<90)kick(m,a,see,dt,chart)
   else m.leftMark=m.rightMark=null
   if(!own&&!v.air&&(moving||m.near))m.near=shove(chart,{id:v.id,kind:v.kind,v:see.v,x:a.x,y:a.y,z:a.z,yaw:m.yaw},d)
   if(aboard){
    ride=m;ride.dt=dt
    if(!own&&g.walker.passenger){
     if(!m.riding){m.riding=true;chase.start(a)}
     const [x,,z]=seats[v.kind][g.walker.passenger-1]
     Object.assign(g.walker,{x:a.x+x*cos(a.yaw)-z*sin(a.yaw),z:a.z+x*sin(a.yaw)+z*cos(a.yaw),y:a.y,yaw:a.yaw})
    }
   }else m.riding=false
  }
  g.haulage?.update()
  mail.draw(scene,chart,dt,eye,ride?.see?.kind==='plane');if(mail.moving)self.moving=true
  tracks?.finish(g.clock);marks?.finish(g.clock);dust.update(dt,g.day)
  const source=ride||heard
  sound.update(dt,source?(ride&&mine?mine.s:{...source.see,u:source.see.v,power:source.see.throttle}):null,source,ride?1:.68*(1-range/38)**2)
  for(const [id,m] of drawn)if(!visible.has(id)){unload(m);m.dispose();drawn.delete(id)}
 }
 // Lamps show the way ahead of a cart, and further ahead of a car.
 function beam(a,kind,driven,chart){
  const car=kind==='car',from=car?3:kind==='buggy'?3.5:4.5,to=car?25:10
  const x=sin(a.yaw),z=-cos(a.yaw)
  if(!driven)return g.lamps.move(a.x+1.7*x,a.y+1.55,a.z+1.7*z,10)
  const y=d=>{
   const X=a.x+x*d,Z=a.z+z*d
   return max(chart.height(X,Z),roadFloor(X,Z,a.y+d*sin(a.pitch)))
  }
  const start=y(from),slope=max(-.24,min(.24,(y(to)-start)/(to-from)))
  g.lamps.move(a.x+x*from,start+2.05,a.z+z*from,car?24:18,0,{x,z,slope,length:to-from})
 }
 // What the wheels throw up behind them.
 const dry=[.42,.32,.21],dirt=[.25,.19,.12],snowy=[.86,.9,.95],wet=[.5,.55,.58]
 function kick(m,a,see,dt,chart){
  const speed=abs(see.v),slide=see.skid||0,rain=g.weather?.rain>.1,snow=seasonAt(g.w).snow>.25
  if(!see.locked||see.air)m.leftMark=m.rightMark=null
  if(see.air||speed<1.6)return
  const horse=see.kind==='horse',car=see.kind==='car',n=sin(a.yaw),c=cos(a.yaw)
  const back=horse?.55:car?1.25:see.kind==='buggy'?.76:1.25
  for(const side of [-1,1]){
   const f=(horse?.14:car?.82:.72)*side,x=a.x-n*back+c*f,z=a.z+c*back+n*f
   const {kind,y}=rideSurface(chart,x,a.y,z,see.onIce,snow)
   const spray=kind==='water',powder=kind==='snow',road=kind==='road'
   if(see.locked&&!spray&&!powder)(marks??=snowTracks(scenery,true)).skid(m,g.clock,side,x,y,z)
   else m[side<0?'leftMark':'rightMark']=null
   if(kind==='board')continue
   const rate=(spray?2.6:powder?1.4:rain?.22:road?1:.42)*min(1,speed/12)+slide
   const key=side<0?'dustLeft':'dustRight'
   m[key]=(m[key]||0)+rate*dt*(car?16:10)
   for(;m[key]>=1;m[key]--){
    const k=.17*see.v,out=side*(spray?2.4:powder?1:.35)*Math.random()
    const tone=spray?wet:powder?snowy:rain?wet:road?dry:dirt
    dust.puff(x,y+.05,z,n*k+c*out,-c*k+n*out,tone,(spray?.72:powder?.55:rain?.16:.28)+.18*slide,spray?.32:horse?.48:.68+.035*speed,spray?2.5:powder?1.15:.65,spray)
   }
  }
 }
 // Mine: exactly as she was worked out a moment ago.
 function same(m,s,v){
  const plane=s.kind==='plane',a=m.at
  Object.assign(a,{x:s.x,y:s.y,z:s.z,yaw:s.yaw,pitch:s.pitch,roll:plane?-s.roll:s.roll,lift:plane&&!s.air?(s.onIce?.311:0):0})
  if(plane)a.lift=m.lift=(m.lift??a.lift)+(a.lift-(m.lift??a.lift))*.12
  m.see=Object.assign(m.see||{},{id:v.id,kind:s.kind,v:s.u,turn:s.r,steer:s.steer,onIce:plane?s.onIce:s.y<=iceHeight+.12&&bearingIce(g.shore,s.x,s.z),wheels:s.wheels,skid:s.skid,spin:s.spin,locked:s.locked,air:s.air,throttle:plane?s.power:abs(s.pull),lift:s.lift||0,bank:s.roll,pitch:s.pitch,vy:s.vy})
 }
 // What you ride along in, and whether the seat in front is empty and yours to take.
 const riding=()=>list().find(v=>v.id===g.walker?.ride)||(g.w.traffic||[]).find(v=>v.id===g.walker?.ride)
 const reins=()=>{const v=riding();return !!v&&ours(v.owner,g.p)&&!driverOf(v,g.players)}
 function camera(cam,chart){
  if(!ride)return panel.hide()
  if(g.walker.passenger){
   const v=riding();if(v)panel.draw({...v,...ride.see,yaw:ride.at.yaw,passenger:true,free:reins()},cam,chart);else panel.hide()
   return chase.pose(cam,chart,{...ride.see,u:ride.see.v,passenger:g.walker.passenger},ride,min(.1,ride.dt||.016))
  }
  if(!mine)return
  chase.pose(cam,chart,mine.s,ride,min(.1,ride.dt||.016));panel.draw({...current(),...ride.see,stall:mine.s.air&&mine.s.slow>.5,x:mine.s.x,z:mine.s.z,y:mine.s.y,yaw:mine.s.yaw,leaving},cam,chart)
 }
 function floats(){
  const s=mine?.s
  if(ride&&s?.kind==='plane'&&!s.air&&!s.onIce)return {x:s.x,z:s.z,floats:true,yaw:s.yaw,length:4.6,beam:2.56,speed:s.u}
 }
 // In the seat the trunk is the first thing the pack opens beside itself.
 const trunk=()=>current()&&!current().air?nearby(g.w,{...g.p,travel:g.walker}).find(c=>c.vehicle&&c.id===g.walker.ride):undefined
 const canReach=q=>{const v=current();return !!q?.ride&&!!v&&v.kind!=='plane'&&!v.air&&abs(mine?.s?.u??v.v??0)<2.2}
 const self={moving:false,mail,trunk,hold,offer,stop,floats,event,ran,canReach,aim:()=>chase.aim,service(){if(g.walker?.passenger)return ride&&reins()&&send('transport',{op:'reins'});if(current()?.kind==='plane')send('transport',{op:'service'})},view:()=>chase.swap(),drive,draw,camera,turn:chase.turn,get own(){return mine?.s}}
 return self
}
