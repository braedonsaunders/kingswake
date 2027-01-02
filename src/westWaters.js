import {dispose} from './boatwright.js'
import {newGround} from './newGround.js'
import {Group} from 'three'
import {mooring,relief,ridgeLamp,lampSeat} from '../shared/corkLine.js'
import {Mason,brass,iron} from './portsMason.js'
import {lathe} from './timbers.js'
import {rowboat} from './backwoods.js'
import {bow} from './wool.js'
import {glowball} from './beacons.js'

const {sin,cos,PI,hypot}=Math
const loop=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n*2*PI))

function net(m){
 // The float is a little keg. Three of the hoops left, the fourth a
 // pale groove. One piece of the net still pulls against its bridle.
 lathe(m,'oak',0x985d32,0,-.46,0,[[.01,0],[.35,.03],[.42,.35],[.42,.6],[.35,.93],[.01,.94]],14)
 for(const [h,r] of [[-.36,.38],[.11,.43],[.36,.38]])m.round('plain',iron,0,h,0,r,.052,r,14)
 m.round('oak',0x57371f,0,.42,0,.054,1.34,.042,8)
 for(let j=0;j<8;j++)m.cord(loop(10,t=>[.062*sin(t),1.12+.031*j,.062*cos(t)]),.016,0x986734,5)
 bow(m,0,1.2,.067)
 const p=(i,j)=>[.12*i+.059*(j%2)-.43,.4-j*.127-.057*cos(i*.8),.17+.25*sin(Math.min(1,j*.38)*1.6)+.08*sin(j+i*.6)]
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
  if(i>4&&j>3)continue
  for(const k of [0,j%2?1:-1])m.cord([p(i,j),p(i+k,j+1)],.009,0xb3a283,4)
 }
 m.cord(Array.from({length:8},(_,i)=>p(i,0)),.022,0xd1bb93)
 m.box('plain',0x75665a,.17,.18,.39,.14,.15,.023)
 m.tube('plain',iron,[[-.28,.34,.34],[.12,.09,.47]],.021)
 m.tube('oak',0x652718,[[-.44,.44,.30],[-.26,.33,.34]],.037)
}
function kettle(m){
 lathe(m,'plain',0x3e3938,0,0,0,[[.001,0],[.15,.01],[.28,.08],[.32,.21],[.29,.33],[.32,.37],[.27,.39],[.24,.21]],24)
 for(const f of [-1,1]){
  m.tube('plain',iron,loop(12,t=>[f*.304+.05*sin(t),.27+.057*cos(t),0]),.013,6)
  m.tube('brass',brass,[[0,.08,0],[.06*f,.12,0],[.08*f,.055,0]],.013,6)
 }
 m.tube('plain',iron,Array.from({length:17},(_,i)=>[.335*cos(i*PI/16),.27+.28*sin(i*PI/16),-.15*sin(i*PI/16)]),.011,6)
}
function wreck(group,palette){
 const b=new Mason(),pot=new Mason(),cap=new Mason()
 rowboat({root:group},0,0,0,{L:6.4,B:2,paint:0x1a5c48,trim:0xccb278,oars:false,y:-.35})
 b.tube('oak',0x614530,[[0,-.1,.31],[.14,.87,.12]],.11)
 for(let i=0;i<9;i++)b.tube('oak',0xd4ad7b,[[.14+.09*sin(i),.79,.12+.09*cos(i)],
  [.14+.16*sin(i),1.02+.18*sin(i*3.1),.12+.14*cos(i)]],t=>.041*(1-t),5)
 for(const f of [-1,1])b.cord([[.15,.73,.12],[f*.42,.3,.87],[f*.79,.08,1.35]],.018,0xa39676)
 b.beam('oak',0x795132,[-.87,.08,-1.42],[.91,.08,-.78],.25,.12)
 b.cord([[-.8,0,-.66],[-.94,.27,.42],[-1.12,-1.1,.97]],.022,0xa38661)
 b.put('coil',-.41,.01,-.38,.55,.74)
 b.put('keg',.37,-.22,1.16,.82,.79)
 group.add(b.finish(palette))
 kettle(pot)
 const body=pot.finish(palette);body.position.set(.85,.09,-.82);group.add(body)
 lathe(cap,'plain',0x625953,0,0,0,[[.01,0],[.33,.02],[.338,.05],[.26,.063],[.12,.09],[.01,.095]],24)
 cap.tube('brass',brass,[[-.066,.078,0],[-.057,.145,0],[.057,.145,0],[.066,.078,0]],.014,7)
 const lid=cap.finish(palette);lid.position.set(.065,.38,0);body.add(lid)
 return lid
}
function lantern(m){
 m.round('oak',0x58432d,0,-1,0,.1,2.18,.076,9)
 for(let i=0;i<6;i++)m.cord(loop(12,t=>[.093*sin(t),.94+i*.029,.093*cos(t)]),.016,0xbc8d56,5)
 m.round('brass',brass,0,1.13,0,.14,.08,.26,8)
 m.round('plain',iron,0,1.21,0,.257,.079,.234,8)
 m.round('glass',0xffda90,0,1.29,0,.21,.49,.21,8)
 for(let i=0;i<6;i++)m.at(0,0,0,i*PI/3).round('brass',brass,0,1.24,.211,.017,.56,.019,5)
 m.round('oak',0x281d1b,0,1.24,0,.121,.12,.083,9)
 m.round('plain',iron,0,1.77,0,.31,.155,.079,8)
 m.round('brass',brass,0,1.91,0,.074,.11,.085,8)
 m.tube('plain',iron,loop(14,t=>[.09*sin(t),2.09+.09*cos(t),0]),.016)
}

export function westWaters(scene,chart,g,palette){
 const came=newGround((chart.source||chart).country,150,600)
 let buoy,boat,lid,lamp,flame,glow,lens,lit,kindled=-10,last=0
 return eye=>{
  const t=g.clock,book=g.p?.jobs
  const mark=hypot(eye.x-mooring.x,eye.z-mooring.z),out=hypot(eye.x-relief.x,eye.z-relief.z)
  if(mark<270&&!buoy){
   const b=new Mason();net(b);buoy=b.finish(palette);scene.add(buoy)
  }
  if(buoy&&(buoy.visible=mark<270)){
   buoy.position.set(mooring.x,.064*sin(1.8*t),mooring.z)
   buoy.rotation.set(.05*sin(t),.5,.13*cos(t*.85))
  }
  if(out<295&&!boat){
   boat=new Group();lid=wreck(boat,palette);scene.add(boat)
  }
  if(boat&&(boat.visible=out<295)){
   const taken=book?.done['still.colours']||book?.open['still.colours']?.s===2
   lid.parent.visible=!taken
   const k=t*2.38
   boat.position.set(relief.x,-.073+.066*sin(k),relief.z)
   boat.rotation.set(.08*sin(k*.5),.76,.26+.075*cos(k),'YXZ')
   lid.rotation.z=-.14-.38*Math.max(0,sin(k))
   if(!taken&&out<70&&last>0&&sin(k)<=0){
    g.sound?.emit('metal',{at:boat.position,v:.52,rate:1.56,r:70})
    g.sound?.spelled?.cue('A loose lid knocks against an iron pot',boat.position,{secs:2.2})
   }
   last=sin(k)
  }
  if(lamp&&came()?.(ridgeLamp.x-32,ridgeLamp.z-32,64)){
   lamp.remove(glow,lens);dispose(lamp);lamp=null
  }
  if(hypot(eye.x-ridgeLamp.x,eye.z-ridgeLamp.z)<460&&!lamp){
   const b=new Mason(),fire=new Mason()
   // The lamplighter's seat is two split boards on a pair of oak stumps.
   const x=lampSeat.x-ridgeLamp.x,z=lampSeat.z-ridgeLamp.z
   const h=chart.height(lampSeat.x,lampSeat.z)-chart.height(ridgeLamp.x,ridgeLamp.z)+.48
   for(const f of [-1,1]){
    b.box('oak',f===1?0x867053:0x957655,x+.106*f,h-.047,z,.2,.094,2.88)
    b.round('oak',0x4b3728,x,h-1.32,z+f*1.13,.17,1.22,.14,9)
    b.box('oak',0x68452b,x,h-.15,z+f*1.13,.51,.12,.2)
    for(const sign of [-1,1])b.round('plain',iron,x+.11*sign,h,z+f*1.13,.018,.006,.018,6)
   }
   lantern(b);lamp=b.finish(palette)
   lamp.position.set(ridgeLamp.x,chart.height(ridgeLamp.x,ridgeLamp.z),ridgeLamp.z)
   fire.round('brass',brass,0,1.35,0,.044,.024,.026,9)
   fire.round('hemp',0x2f180c,0,1.37,0,.013,.048,.009,6)
   lathe(fire,'fire',0xff9126,0,1.398,0,[[.009,0],[.032,.02],[.04,.06],[.024,.11],[.008,.172],[0,.201]],10)
   flame=fire.finish(palette)
   glow??=glowball(0xffad48,6);glow.position.y=1.47
   lens??=glowball(0xff922e,-.95);lens.position.y=1.47
   lamp.add(flame,lens,glow);scene.add(lamp)
  }
  if(lamp){
   const d=eye.distanceTo(lamp.position)
   lamp.visible=d<460
   // No camera cut in the Borrower's shadow. A match, the wick
   // catching, then a double glint in the glass for the answering window.
   const on=!!book?.done['haddo.light']
   if(on&&lit===false&&d<9){
    kindled=t
    g.sound?.emit('match',{at:lamp.position,v:.91})
    g.sound?.emit('lantern',{at:lamp.position,v:.66,delay:.32})
   }
   lit=on
   flame.visible=glow.visible=lens.visible=on
   if(!on)return
   const age=t-kindled,flicker=1+.023*sin(t*18)+.018*sin(t*32)
   const size=flicker*(1+.98*Math.exp(-3.6*age))
   flame.scale.y=size
   flame.position.y=1.35*(1-size)
   const answer=Math.exp(-50*(age-1.22)**2)+Math.exp(-50*(age-2.14)**2)
   lens.material.uniforms.power.value=.42*size+.49*answer
   glow.material.uniforms.power.value=(.87+.08*sin(t*12))*Math.min(1,d/36)
  }
 }
}
