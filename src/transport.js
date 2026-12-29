import {snowTracks} from './snowTracks.js'
import {bearingIce,iceHeight} from '../shared/ice.js'
import {tied} from '../shared/floatplane.js'
import {ridePanel} from './ridePanel.js'
import {floatplane} from './floatplane.js'

import * as T from 'three'
import {machines,clamp,closeTo,priceOf,stockAt,wrap} from '../shared/transport.js'
import {distance} from '../shared/rules.js'
import {stands,track} from '../shared/roads.js'
import {coach,shop} from './carriages.js'
import {pad} from './pad.js'
const {cos,sin,abs,min,max}=Math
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
export function transport(g,{note,send}){
 const drawn=new Map(),yards=new Map()
 let last=-10,lastGo=0,lastTurn=0,look=0,lift=0,handle=null,beat=0,ride=null
 const list=()=>Object.values(g.w.province.vehicles||{})
 const current=()=>g.w.province.vehicles?.[g.walker?.ride]
 let pending=null,tracks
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
  const name=machines[v.kind].name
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
 const stop=()=>send('transport',{op:'stop'})
 const panel=ridePanel(g)
 function drive(input,dt,held){
  const q=g.walker,v=current()
  if(!v)return
  const plane=v.kind==='plane',engine=plane||v.kind==='car'
  if(handle!==v.id){
   handle=v.id;last=-1;look=lift=beat=0
   g.sound.play(engine?'valve':'horse',.65)
  }
  const button=pad.on?pad.value(7)-pad.value(6):0
  const go=button||(plane?held('KeyW')-held('KeyS'):input.fwd),turn=input.right
  const climb=plane?(held('Space')-held('KeyX')||pad.L.y):0
  const brake=plane?go<0:input.jump||go<0&&v.v>0
  if(g.clock-last>.05||lastGo!==go&&(!go||go*lastGo<=0)||!turn&&lastTurn){
   lastGo=go;lastTurn=turn
   send('transport',{op:'drive',go,turn,climb,fast:!!(input.run||button>.72),brake})
   last=g.clock
  }
  if(abs(go)+abs(turn)>.1){
   look*=Math.exp(-dt*.38)
   lift*=Math.exp(-dt*.95)
  }
  if(abs(v.v)>1){
   beat-=dt*abs(v.v)
   if(beat<0){
    g.sound.play(engine?'valve':track(v.x,v.z)?'step-gravel':'step-forest',.38)
    beat=engine?Math.max(11,abs(v.v)*.62):1.46
   }
  }
  g.pace=0
  q.yaw=v.yaw;q.pitch=0
 }
 function draw(scene,chart,dt,eye){
  const visible=new Set()
  const ground=(x,z)=>bearingIce(chart,x,z)?iceHeight:chart.height(x,z)
  ride=null
  if(!g.walker?.ride){handle=null;panel.hide()}
  for(const [o,m] of yards)if(distance(o,eye)>140){m.removeFromParent();yards.delete(o)}
  for(const o of stands)if(distance(o,eye)<125&&!yards.has(o)){
   const m=(postModel??=post()).clone(),x=o.x-sin(o.yaw)*3+cos(o.yaw)*2.75,z=o.z+cos(o.yaw)*3+sin(o.yaw)*2.75
   m.position.set(x,chart.height(x,z),z);m.rotation.y=-o.yaw;scene.add(m);yards.set(o,m)
  }
  for(const v of [...list(),...stockAt(g.w,eye,160,chart).map(q=>({...q,y:q.kind==='plane'?0:chart.height(q.x,q.z)}))]){
   const plane=v.kind==='plane',mine=g.walker?.ride===v.id,d=distance(eye,v)
   if(!mine&&d>(plane?650:140))continue
   visible.add(v.id)
   let m=drawn.get(v.id)
   if(!m){
    m=plane?floatplane():coach(v.kind);m.root.name='vehicle-'+v.id;scene.add(m.root);drawn.set(v.id,m)
    m.root.position.set(v.x,v.y,v.z);m.yaw=v.yaw
   }
   const moving=abs(v.v)>.01,player=mine?g.p:g.players.find(p=>p.travel?.ride===v.id)
   // Predict from the last packet between server ticks. Use a continuous
   // visual roll and pitch as well as a continuous heading.
   if(m.x!==v.x||m.z!==v.z||m.heading!==v.yaw){
    m.x=v.x;m.z=v.z;m.heading=v.yaw;m.age=0
   }else m.age=min(.12,(m.age||0)+dt)
   const a=m.root.position,t=1-Math.exp(-dt*15),late=moving?min(.21,(g.line?.lag?.()??m.age)+.042):0
   a.x+=(v.x+sin(v.yaw)*v.v*late-a.x)*t
   a.z+=(v.z-cos(v.yaw)*v.v*late-a.z)*t
   const base=plane?max(0,v.y+(v.vy||0)*late):v.y
   if(plane&&m.air&&!v.air)m.touch=min(1,abs(m.drop||0)*.18)
   m.touch=(m.touch||0)*Math.exp(-dt*3.8);m.drop=v.vy
   const settle=plane&&!v.air?(v.onIce?.182:.075+.022*sin(g.clock*2.6)+.105*m.touch):0
   a.y+=(base+settle-a.y)*t
   if(plane)a.y=max(a.y,v.onIce?v.y+.182:.055)
   m.yaw+=wrap(v.yaw+v.turn*late-m.yaw)*t
   const u=sin(m.yaw)*.7,w=-cos(m.yaw)*.7
   const grade=v.onIce?0:plane?v.pitch||0:Math.atan2(ground(a.x+u,a.z+w)-ground(a.x-u,a.z-w),1.4)
   m.grade=(m.grade||0)+(clamp(grade,-.38,.38)-(m.grade||0))*t
   const roll=plane?-(v.bank||0)*clamp((a.y-.1)/2,0,1):clamp(-v.turn*v.v*(v.kind==='horse'?.009:.004),-.12,.12)
   m.roll=((m.roll??roll)-roll)*Math.exp(-dt*(plane?9:10))+roll
   if(plane)m.roll=clamp(m.roll,-a.y*.47,a.y*.47)
   const pitch=v.onIce?0:plane?clamp(m.grade,-a.y*.36,.04+a.y*.36)+.05*m.touch:m.grade
   m.root.rotation.set(pitch,-m.yaw,m.roll,'YXZ')
   if(plane&&m.air&&!v.air&&d<100){
    if(!v.onIce)g.ripple?.(a.x,a.z,2.2,{wet:2})
    g.sound.emit?.(v.onIce?'step-gravel':'splash',{v:.8,at:a})
   }
   m.air=v.air
   if(v.onIce&&moving&&d<60)(tracks??=snowTracks(scene)).pass(m,v,g.clock)
   else if(!v.onIce||d>=60)m.track=null
   m.update(player,g.clock,dt,v,mine?0:d,!plane&&!v.onIce&&moving&&track(a.x,a.z)&&!(g.weather?.rain>.1),g.day)
   if(mine){
    ride=m;ride.dt=dt
    Object.assign(g.walker,{x:a.x,y:a.y+(plane?1:0),z:a.z,yaw:m.yaw})
   }
  }
  tracks?.finish(g.clock)
  for(const [id,m] of drawn)if(!visible.has(id)){m.dispose();drawn.delete(id)}
 }
 function camera(cam,chart){
  if(!ride)return panel.hide()
  const v=current(),a=ride.root.position
  ride.chase=(ride.chase??ride.yaw)+wrap(ride.yaw-(ride.chase??ride.yaw))*(1-Math.exp(-min(.1,ride.dt||.016)*8))
  const yaw=ride.chase+look,s=sin(yaw),c=cos(yaw)
  const height=machines[v.kind].seat+.46,r=v.kind==='plane'?12:v.kind==='horse'?4.7:6.4
  const dx=-s*r,dz=c*r
  let high=a.y+height+(v.kind==='plane'?3.38:1.22)-lift*r
  for(let i=1;i<=6;i++)high=max(high,a.y+height+(chart.height(a.x+dx*i/6,a.z+dz*i/6)+.39-a.y-height)*6/i)
  cam.position.set(a.x+dx,high,a.z+dz)
  cam.lookAt(a.x+s*1.1,a.y+height-.4,a.z-c*1.1)
  panel.draw(v,cam,chart)
 }
 function floats(){
  const v=current()
  if(ride&&v?.kind==='plane'&&!v.air&&!v.onIce){
   const {x,z}=ride.root.position
   return {x,z,floats:true,yaw:ride.yaw,length:4.6,beam:2.56,speed:v.v}
  }
 }
 return {hold,offer,stop,floats,service(){if(current()?.kind==='plane')send('transport',{op:'service'})},drive,draw,camera,turn(x,y){look=wrap(look+x);lift=clamp(lift+y,-.65,.46)}}
}
