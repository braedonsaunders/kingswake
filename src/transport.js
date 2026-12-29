import * as T from 'three'
import {snowTracks} from './snowTracks.js'
import {bearingIce,iceHeight} from '../shared/ice.js'
import {tied} from '../shared/floatplane.js'
import {ridePanel} from './ridePanel.js'
import {rideCamera} from './rideCamera.js'
import {rideSound} from './rideSound.js'
import {floatplane} from './floatplane.js'
import {machines,closeTo,priceOf,stockAt,wrap} from '../shared/transport.js'
import {country,driveStep,park,report} from '../shared/driving.js'
import {flyStep,trimmed} from '../shared/flying.js'
import {distance} from '../shared/rules.js'
import {seasonAt} from '../shared/season.js'
import {stands,track} from '../shared/roads.js'
import {coach,shop} from './carriages.js'
import {trunks,trunkAccess} from '../shared/trunks.js'
import {nearby} from '../shared/goods.js'
import {rideDust} from './rideDust.js'
import {glow} from './throng.js'
import {pad} from './pad.js'
const {cos,sin,abs,min,max,sign,hypot,exp,atan2}=Math
let postModel
function post(){
 const root=new T.Group(),{box,rod,ring,finish}=shop(root)
 for(const x of [-.79,.79]){
  box(0x65351a,x,.51,0,.155,1.42,.155)
  box(0x211e1b,x,1.16,0,.172,.058,.172)
  ring(0xb59258,x,.96,.105,.074,.015)
 }
 rod(0x764527,[-.97,.85,0],[.97,.85,0],.08)
 box(0x184239,0,1.35,0,1.72,.44,.096)
 for(const y of [1.16,1.54])box(0xe5b45d,0,y,0,1.7,.026,.112)
 finish()
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=104
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#f6d990';ctx.font='bold 69px Georgia';ctx.textAlign='center';ctx.fillText('STABLES',256,78)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const board=new T.Mesh(new T.PlaneGeometry(1.57,.32),new T.MeshBasicMaterial({transparent:true,map,depthWrite:false}))
 board.position.set(0,1.35,.053);root.add(board)
 const other=board.clone();other.position.z=-.053;other.rotation.y=Math.PI;root.add(other)
 return root
}
// Whatever you drive, you drive here: a hundred and more small steps of
// shared/driving.js or shared/flying.js in every frame, and the picture is of
// exactly that. The lake is told a dozen times a second where you have got to.
export function transport(g,{note,send}){
 const drawn=new Map(),yards=new Map(),panel=ridePanel(g),chase=rideCamera(g),sound=rideSound(g)
 let told=-10,harm=0,mine=null,world=null,ride=null,pending=null,tracks,dust,scenery,dusty=0,leaving=0,bumped=-9,skidded=-9
 const list=()=>Object.values(g.w.province.vehicles||{})
 const current=()=>g.w.province.vehicles?.[g.walker?.ride]
 const take=id=>send('transport',{op:'take',id})
 function hold(){
  if(!pending)return
  const q=g.walker
  if(!q||(!g.holding()&&!pad.down('interact'))||distance(q,pending.item)>3.75){pending=null;return}
  if(performance.now()*.001-pending.at>.72){take(pending.item.id);pending=null}
 }
 function offer(q){
  if(q.ride)return {still:true,text:'',go:stop}
  if(q.deck||q.row||q.depth>.2||q.aboard||q.rung)return
  const score=v=>distance(q,v)-((v.x-q.x)*sin(q.yaw)-(v.z-q.z)*cos(q.yaw))*.7
  const v=[...list().filter(o=>closeTo(q,o)),...stockAt(g.w,q,3.75,g.shore)].filter(o=>o.kind==='plane'?tied(o):!q.swim).sort((a,b)=>score(a)-score(b))[0]
  if(!v)return
  const name=machines[v.kind].name,trunk=trunkHere(q,v)
  if(trunk)return {text:'Open '+trunk.name.toLowerCase(),go:()=>g.inventory.open(trunk)}
  if(v.owner===g.p.id)return {vehicle:true,text:(v.kind==='plane'?'Pilot · ':'Ride · ')+name,go:()=>take(v.id)}
  if(v.owner)return {still:true,text:name+' · Privately owned',go:()=>{}}
  const cost=priceOf(v)
  const line=cost?'Buy '+name+' · '+cost+' crowns':'Claim abandoned '+name.toLowerCase()
  const pct=pending?.item.id===v.id?' · '+Math.min(100,Math.round((performance.now()*.001-pending.at)*139))+'%':''
  return {vehicle:true,still:true,text:line+'<br>Hold <kbd>E</kbd>'+pct,go:()=>{
   if(g.p.gold<cost)return note('You need '+cost+' crowns.')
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
  leaving=leaving?0:g.clock+6
 }
 function board(v){
  world=country(g.shore,g.w.province,{});mine={id:v.id,s:v.kind==='plane'?trimmed(v):park(world,v)};harm=0;leaving=0;told=-10
  chase.start(v);g.sound.play(v.kind==='car'||v.kind==='plane'?'valve':'horse',.65)
 }
 // Said by the lake when it does not believe a word of it, or has moved her itself.
 function event(m){
  if(m.op!=='back'||!mine||mine.id!==m.id)return
  const v=current();if(!v)return
  Object.assign(v,m.at,{v:0,turn:0});const {s}=mine,near=hypot(s.x-m.at.x,s.z-m.at.z)<6
  if(near){Object.assign(s,m.at);s.u*=.3;s.w=s.r=0}else mine.s=v.kind==='plane'?trimmed(v):park(world,v)
 }
 const curve=x=>sign(x)*(.35*abs(x)+.65*x*x)
 function controls(v,input,held){
  const plane=v.kind==='plane',car=v.kind==='car',keys=held('KeyW')-held('KeyS')
  const trigger=pad.on?pad.value(7)-pad.value(6):0,go=keys||trigger
  // The left stick steers and does nothing else.
  const stick=pad.on?curve(pad.L.x):0,turn=max(-1,min(1,held('KeyD')-held('KeyA')+stick)),A=held('Space')||(pad.on&&pad.down('jump')?1:0)
  if(leaving){
   if(leaving<g.clock||go>.3){leaving=0}
   else return {go:0,turn,climb:0,brake:true}
  }
  if(plane)return {go,turn,climb:max(-1,min(1,held('Space')-held('KeyX')+(pad.on?curve(pad.L.y):0))),brake:go<0}
  const fast=car||(pad.on&&!keys?true:!!input.run)
  return {go,turn,fast,brake:!car&&v.kind!=='horse'&&!!A,hand:car&&!!A,jump:v.kind==='horse'&&!!A}
 }
 function drive(input,dt,held){
  const q=g.walker,v=current()
  if(!v)return
  if(mine?.id!==v.id)board(v)
  const {s}=mine,plane=v.kind==='plane',c=g.mode==='play'?controls(v,input,held):{go:0,turn:0,brake:!plane}
  world.sky.rain=g.weather?.rain||0;world.sky.snow=seasonAt(g.w).snow
  world.parked=list().filter(o=>o.id!==v.id&&o.kind!=='plane'&&hypot(o.x-s.x,o.z-s.z)<14).flatMap(o=>[-.8,.8].map(k=>({x:o.x+sin(o.yaw)*k,z:o.z-cos(o.yaw)*k,y:o.y,height:1.6,radius:.7,R:.72})))
  if(plane){
   s.hp=v.hp;s.fuel=s.fuel==null?v.fuel:min(v.fuel+.6,max(0,s.fuel-s.power*dt))
   if(abs(s.fuel-v.fuel)>3)s.fuel=v.fuel
   const air=s.air;flyStep(g.shore,g.w.province,s,c,dt,g.seaWave?(x,z)=>.45*g.seaWave(x,z,g.clock):null)
   harm=max(harm,s.harm)
   if(air&&!s.air||s.splash>.1)landed(s)
  }else driveStep(world,s,c,dt)
  // What there is to feel.
  if(s.knock>1.1&&g.clock-bumped>.32){
   bumped=g.clock;const k=min(1,s.knock/11),at={x:s.x,y:s.y+.6,z:s.z}
   if(v.kind==='horse'){g.sound.emit('thump',{v:.3+.6*k,at});if(k>.4)g.sound.emit('horse',{v:.6,at})}
   else{g.sound.emit(k>.3?'ride-crash':'ride-bump',{v:.35+.65*k,at});if(v.kind!=='car'&&!plane&&k>.35)g.sound.emit('horse',{v:.6,at,delay:.15})}
   g.shake?.(.05+.3*k);pad.rumble?.(.25+.75*k,.2+.5*k,90+220*k)
  }else if(s.bump>.3&&!plane){pad.rumble?.(.1*s.bump,.25*s.bump,40);if(s.bump>.55&&g.clock-bumped>.4){bumped=g.clock;g.sound.emit(v.kind==='horse'?'hoof':'ride-bump',{v:min(1,s.bump*.7),at:{x:s.x,y:s.y,z:s.z}})}}
  if(s.skid>.45&&g.clock-skidded>.3&&!plane){skidded=g.clock;g.sound.emit('ride-skid',{v:.3+.6*s.skid,rate:.9+.2*Math.random(),at:{x:s.x,y:s.y,z:s.z}})}
  if(leaving&&abs(s.u)<.7&&!s.air){leaving=0;tell(v,s,true);send('transport',{op:'stop'})}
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
  harm=0;const same=mine.last&&['x','y','z','yaw','v','steer','throttle'].every(k=>mine.last[k]===line[k])
  if(same&&g.clock-mine.said<.9)return
  mine.last=line;mine.said=g.clock;send('transport',line)
 }
 // ---- Pictures ------------------------------------------------------------------
 const face={wheels:null}
 function draw(scene,chart,dt,eye){
  const visible=new Set(),riding=g.walker?.ride
  scenery=scene;self.moving=false
  ride=null
  if(!riding||mine&&mine.id!==riding){mine=null}
  if(!riding)panel.hide()
  for(const [o,m] of yards)if(distance(o,eye)>140){m.removeFromParent();yards.delete(o)}
  for(const o of stands)if(distance(o,eye)<125&&!yards.has(o)){
   const m=(postModel??=post()).clone(),x=o.x-sin(o.yaw)*3+cos(o.yaw)*2.75,z=o.z+cos(o.yaw)*3+sin(o.yaw)*2.75
   m.position.set(x,chart.height(x,z),z);m.rotation.y=-o.yaw;scene.add(m);yards.set(o,m)
  }
  for(const v of [...list(),...stockAt(g.w,eye,160,chart).map(q=>({...q,y:q.kind==='plane'?0:chart.height(q.x,q.z)}))]){
   const plane=v.kind==='plane',own=riding===v.id&&mine?.id===v.id,d=distance(eye,v)
   if(!own&&d>(plane?650:220))continue
   visible.add(v.id)
   let m=drawn.get(v.id)
   if(!m){
    m=plane?floatplane():coach(v.kind);m.root.name='vehicle-'+v.id;scene.add(m.root);drawn.set(v.id,m)
    m.at={x:v.x,y:v.y,z:v.z,yaw:v.yaw,pitch:0,roll:0}
   }
   if(own)same(m,mine.s,v);else other(m,v,chart,dt)
   const a=m.at,see=m.see,player=own?g.p:g.players.find(p=>p.travel?.ride===v.id)
   m.root.position.set(a.x,a.y+a.lift,a.z);m.root.rotation.set(a.pitch,-a.yaw,a.roll,'YXZ');m.yaw=a.yaw
   const moving=abs(see.v)>.05
   // Something this quick has to have its shadow drawn anew in every frame.
   if(moving&&d<45)self.moving=true
   if(plane&&m.air&&!see.air&&!own&&d<140){if(!see.onIce)g.ripple?.(a.x,a.z,2.2,{wet:2});g.sound.emit?.(see.onIce?'step-gravel':'splash',{v:.8,at:a})}
   m.air=see.air
   if(see.onIce&&moving&&d<60)(tracks??=snowTracks(scene)).pass(m,see,g.clock)
   else if(!see.onIce||d>=60)m.track=null
   m.update(player,g.clock,dt,see,own?0:d,g.day,own&&chase.inside)
   if(player&&g.day<.42&&(v.kind==='car'||!plane&&v.kind!=='horse'))beam(a,v.kind)
   if(!plane&&moving&&d<90)kick(v,a,see,dt,chart)
   if(own){ride=m;ride.dt=dt}
  }
  tracks?.finish(g.clock);dust?.update(dt,g.day)
  sound.update(dt,ride?mine.s:null,ride)
  for(const [id,m] of drawn)if(!visible.has(id)){m.dispose();drawn.delete(id)}
 }
 // Lamps show the way ahead of a cart, and further ahead of a car.
 function beam(a,kind){const car=kind==='car';for(const [d,I] of car?[[4,34],[10,60]]:[[2.4,20]])glow.add(a.x+sin(a.yaw)*d,a.y+1.5+d*.06,a.z-cos(a.yaw)*d,I)}
 // What the wheels throw up behind them.
 const dry=[.42,.32,.21],dirt=[.25,.19,.12],snowy=[.86,.9,.95],wet=[.5,.55,.58]
 function kick(v,a,see,dt,chart){
  const speed=abs(see.v),slide=see.skid||0,road=track(a.x,a.z),rain=g.weather?.rain>.1,snow=see.onIce||seasonAt(g.w).snow>.25
  if(see.air||speed<3&&!slide)return
  const much=(rain?.25:snow?.7:road?1:.42)*min(1,(speed-2)/11)+slide*1.6
  dusty+=much*dt*(v.kind==='car'?26:15);const tone=rain?wet:snow?snowy:road?dry:dirt
  for(;dusty>1;dusty--){
   const horse=v.kind==='horse',side=Math.random()<.5?-1:1,b=horse?.6*side:v.kind==='car'?1.4:.9,f=horse?.12*side:.76*side
   const x=a.x-sin(a.yaw)*b+cos(a.yaw)*f,z=a.z+cos(a.yaw)*b+sin(a.yaw)*f,k=.25*see.v
   ;(dust??=rideDust(scenery)).puff(x,chart.height(x,z)+.05,z,sin(a.yaw)*k+(Math.random()-.5),-cos(a.yaw)*k+(Math.random()-.5),tone,(rain?.16:.2)+.25*slide,horse?.55:.75+.05*speed)
  }
 }
 // Mine: exactly as she was worked out a moment ago.
 function same(m,s,v){
  const plane=s.kind==='plane',a=m.at
  Object.assign(a,{x:s.x,y:s.y,z:s.z,yaw:s.yaw,pitch:s.pitch,roll:plane?-s.roll:s.roll,lift:plane&&!s.air?(s.onIce?.311:0):0})
  if(plane)a.lift=m.lift=(m.lift??a.lift)+(a.lift-(m.lift??a.lift))*.12
  m.see=Object.assign(m.see||{},{id:v.id,kind:s.kind,v:s.u,turn:s.r,steer:s.steer,onIce:plane?s.onIce:s.y<=iceHeight+.12&&bearingIce(g.shore,s.x,s.z),wheels:s.wheels,skid:s.skid,spin:s.spin,air:s.air,throttle:s.power,lift:s.lift||0,bank:s.roll,pitch:s.pitch,vy:s.vy})
 }
 // Somebody else's: carried on from what was last heard, and drawn after that.
 function other(m,v,chart,dt){
  const plane=v.kind==='plane',a=m.at
  if(m.x!==v.x||m.z!==v.z||m.heading!==v.yaw){m.x=v.x;m.z=v.z;m.heading=v.yaw;m.age=0}else m.age=min(.25,(m.age||0)+dt)
  const t=1-exp(-dt*13),late=abs(v.v)>.05?min(.25,m.age+.05):0,yaw=v.yaw+v.turn*late*.5
  const X=v.x+sin(yaw)*v.v*late,Z=v.z-cos(yaw)*v.v*late,far=hypot(X-a.x,Z-a.z)>12,k=far?1:t
  a.x+=(X-a.x)*k;a.z+=(Z-a.z)*k;a.y+=(v.y+(v.vy||0)*late-a.y)*k;a.yaw+=wrap(v.yaw+v.turn*late-a.yaw)*k
  let pitch=v.pitch,roll=plane?-(v.bank||0):v.roll
  // One that has never been driven stands as the ground lies.
  if(pitch==null||roll==null){
   if(!m.lie){const h=(l,f)=>chart.height(v.x+sin(v.yaw)*l+cos(v.yaw)*f,v.z-cos(v.yaw)*l+sin(v.yaw)*f);m.lie=v.onIce?[0,0]:[atan2(h(1,0)-h(-1,0),2),atan2(h(0,.8)-h(0,-.8),1.6)]}
   [pitch,roll]=m.lie}
  a.pitch+=(pitch-a.pitch)*k;a.roll+=(roll-a.roll)*k
  a.lift=plane&&!v.air?(v.onIce?.311:.022*sin(g.clock*2.6+v.x)):0
  m.see=v
 }
 function camera(cam,chart){
  if(!ride)return panel.hide()
  chase.pose(cam,chart,mine.s,ride,min(.1,ride.dt||.016));panel.draw({...current(),...ride.see,stall:mine.s.air&&mine.s.slow>.5,x:mine.s.x,z:mine.s.z,y:mine.s.y,yaw:mine.s.yaw,leaving},cam,chart)
 }
 function floats(){
  const s=mine?.s
  if(ride&&s?.kind==='plane'&&!s.air&&!s.onIce)return {x:s.x,z:s.z,floats:true,yaw:s.yaw,length:4.6,beam:2.56,speed:s.u}
 }
 // In the seat the trunk is the first thing the pack opens beside itself.
 const trunk=()=>current()&&!current().air?nearby(g.w,{...g.p,travel:g.walker}).find(c=>c.vehicle&&c.id===g.walker.ride):undefined
 const self={moving:false,trunk,hold,offer,stop,floats,event,service(){if(current()?.kind==='plane')send('transport',{op:'service'})},view:()=>chase.swap(),drive,draw,camera,turn:chase.turn,get own(){return mine?.s}}
 return self
}
