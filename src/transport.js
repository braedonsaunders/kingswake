import {floatplane} from './floatplane.js'
import {tied} from '../shared/floatplane.js'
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
 let last=-10,look=0,lift=0,handle=null,beat=0,ride=null
 const list=()=>Object.values(g.w.province.vehicles||{})
 const current=()=>g.w.province.vehicles?.[g.walker?.ride]
 let pending=null
 const take=id=>send('transport',{op:'take',id})
 function hold(){
  if(!pending)return
  const q=g.walker
  if(!q||(!g.holding()&&!pad.down('interact'))||distance(q,pending.item)>3.75){pending=null;return}
  if(performance.now()*.001-pending.at>.72){take(pending.item.id);pending=null}
 }
 function offer(q){
  if(q.ride)return {still:true,text:controls(),go:stop}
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
 function controls(){
  const v=current()
  if(!v)return ''
  if(v.kind==='plane'){
   const speed=Math.round(v.v*3.6),state=v.stall?'Stall · Lower the nose':v.air?'Altitude '+Math.round(v.y)+' m':v.v>=17?'Ready to lift off':'Lift off at 62 km/h'
   const status=state+' · '+speed+' km/h · Boiler '+Math.ceil(v.fuel)+' s · Condition '+v.hp+'%'
   const service=v.hp<100?'Repair · 2 timber + 1 iron':'Feed boiler · 1 timber'
   const lever=pad.on?'RT Power · LT Brake / reverse · LS Steer and climb':'W Power · S Brake / reverse · A D Steer · Space Climb · X Descend'
   return status+'<br>'+lever+(tied(v)?'<br>'+(pad.on?'Y':'R')+' '+service+' · <kbd>E</kbd> Moor':'')
  }
  return machines[v.kind].name+' · '+Math.round(abs(v.v)*3.6)+' km/h · '+(track(v.x,v.z)?'Road':'Off road')+'<br>'+(pad.on?'LS Steer · RT Go · LT Brake / reverse · <kbd>E</kbd> Get off':'W S Go / reverse · A D Steer · Shift Faster · Space Brake · E Get off')
 }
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
  const climb=plane?(held('Space')-held('KeyX')||-pad.L.y):0
  const brake=plane?go<0:input.jump||go<0&&v.v>0
  if(g.clock-last>.075){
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
  ride=null
  if(!g.walker?.ride)handle=null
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
    m=plane?floatplane():coach(v.kind);scene.add(m.root);drawn.set(v.id,m)
    m.root.position.set(v.x,v.y,v.z);m.yaw=v.yaw
   }
   const moving=abs(v.v)>.01,player=mine?g.p:g.players.find(p=>p.travel?.ride===v.id)
   const a=m.root.position,t=1-Math.exp(-dt*14),late=moving?min(.19,(g.line?.lag?.()||0)+.055):0
   a.x+=(v.x+sin(v.yaw)*v.v*late-a.x)*t
   a.z+=(v.z-cos(v.yaw)*v.v*late-a.z)*t
   a.y+=(v.y+(v.vy||0)*late-a.y)*t
   m.yaw+=wrap(v.yaw+v.turn*late-m.yaw)*t
   const u=sin(m.yaw)*.7,w=-cos(m.yaw)*.7
   const grade=plane?v.pitch||0:Math.atan2(chart.height(a.x+u,a.z+w)-chart.height(a.x-u,a.z-w),1.4)
   m.grade=(m.grade||0)+(clamp(grade,-.38,.38)-(m.grade||0))*t
   m.root.rotation.set(m.grade,-m.yaw,plane?-(v.bank||0):clamp(-v.turn*v.v*.008,-.1,.1),'YXZ')
   if(plane&&m.air&&!v.air&&d<100){
    g.ripple?.(a.x,a.z,2.2,{wet:2})
    g.sound.emit?.('splash',{v:.8,at:a})
   }
   m.air=v.air
   m.update(player,g.clock,dt,v,mine?0:d,!plane&&moving&&track(a.x,a.z)&&!(g.weather?.rain>.1))
   if(mine){
    ride=m
    Object.assign(g.walker,{x:a.x,y:a.y+(plane?1:0),z:a.z,yaw:m.yaw})
   }
  }
  for(const [id,m] of drawn)if(!visible.has(id)){m.dispose();drawn.delete(id)}
 }
 function camera(cam,chart){
  if(!ride)return
  const v=current(),a=ride.root.position,yaw=ride.yaw+look,s=sin(yaw),c=cos(yaw)
  const height=machines[v.kind].seat+.46,r=v.kind==='plane'?12:v.kind==='horse'?4.7:6.4
  const dx=-s*r,dz=c*r
  let high=a.y+height+(v.kind==='plane'?3.38:1.22)-lift*r
  for(let i=1;i<=6;i++)high=max(high,a.y+height+(chart.height(a.x+dx*i/6,a.z+dz*i/6)+.39-a.y-height)*6/i)
  cam.position.set(a.x+dx,high,a.z+dz)
  cam.lookAt(a.x+s*1.1,a.y+height-.4,a.z-c*1.1)
 }
 function floats(){
  const v=current()
  if(ride&&v?.kind==='plane'&&!v.air){
   const {x,z}=ride.root.position
   return {x,z,floats:true,yaw:ride.yaw,length:4.6,beam:2.56,speed:v.v}
  }
 }
 return {hold,offer,stop,floats,service(){if(current()?.kind==='plane')send('transport',{op:'service'})},drive,controls,draw,camera,turn(x,y){look=wrap(look+x);lift=clamp(lift+y,-.65,.46)}}
}
