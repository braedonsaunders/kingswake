// Two stowaways on the night packet between Still Water and Lungehold. Supper
// comes out once a watch. Even a late arrival sees the same empty tin.
import {isNight} from '../shared/talk.js'
import {Mason,iron,brass,pigments} from './portsMason.js'
import {dispose} from './boatwright.js'
import {burning} from './flames.js'

const {PI,sin,cos,min,max}=Math
const packet=-100000603
function supper(){
 const b=new Mason(),p=new Mason(),lid=new Mason(),lamp=new Mason(),crumbs=new Mason()
 for(let i=-1;i<=1;i++)b.box('oak',i?0xad8050:0xc4986a,0,-.03,i*.22,3.34,.06,.215)
 for(const f of [-1,1]){
  b.box('oak',0x72513a,1.52*f,-.108,0,.15,.105,.66)
  for(const z of [-.22,0,.22])b.round('plain',iron,1.52*f,0,z,.012,.004)
 }
 b.round('plain',0x456578,-1.25,0,0,.195,.036,.23,24)
 b.round('plain',0xfff2d3,-1.25,.036,0,.218,.004,.218,24)
 p.put('pie',-1.25,.04,0,0,1.29)
 for(let i=0;i<21;i++)crumbs.round('plain',i%3?0xde9b45:0x953d30,-1.25+.009*i*cos(i*5),.04,.01*i*sin(i*5),.007+i%4*.003,.012,.003,6)
 b.box('plain',iron,-1.25,.018,-.225,.16,.036,.061)
 for(const x of [-.052,.052])b.box('plain',brass,-1.25+x,.04,-.224,.027,.055,.041)
 lid.round('plain',0x77858c,0,0,0,.19,.023,.19,22)
 lid.round('plain',0xa2a7a2,0,.023,0,.187,.062,.055,22)
 lid.round('plain',0x574638,0,.084,0,.05,.012,.046)
 lid.round('plain',brass,0,.096,0,.021,.026,.033)
 lid.round('plain',0x4c362a,0,.122,0,.034,.012,.031)
 lid.round('plain',0x393f42,0,.02,0,.193,.009,.193,22)
 lamp.round('plain',brass,0,0,0,.062,.025,.055)
 lamp.round('plain',brass,0,.136,0,.069,.036,.032)
 for(const f of [-1,1]){
  lamp.box('plain',iron,0,.115,f*.05,.009,.21,.009)
  lamp.box('plain',iron,f*.05,.08,0,.009,.12,.009)
 }
 lamp.box('oak',0xa77a43,0,.22,0,.018,.017,.46)
 const pal=pigments().palette,group=b.finish(pal),pie=p.finish(pal),cover=lid.finish(pal),lantern=lamp.finish(pal),bits=crumbs.finish(pal)
 const wick=burning([['wick',0,.026,0,.05,.1],['halo',0,.085,0,.65,.65]])
 lantern.add(wick);group.add(pie,cover,lantern,bits)
 group.position.set(0,1.14,.81)
 return {group,pie,cover,lantern,bits,wick}
}
export function packetThieves(g,enter){
 let table,pair,last
 return (time,dt)=>{
  const l=g.traffic?.live.get(packet),deck=l?.rig?.root
  const aboard=deck&&l.d<(table?105:88)&&isNight(time)&&l.damage?.sunk==null&&!l.s.laid
  if(table&&(!aboard||deck!==table.group.parent)){
   for(const a of pair){a.body.group.removeFromParent();a.body.dispose()}
   dispose(table.group);table=pair=last=null
  }
  if(!aboard)return
  if(!table){
   const h={id:'stowaway',kind:'raccoon',seed:l.o.seed,passenger:true}
   pair=[enter(h,0),enter(h,1)]
   table=supper();deck.add(table.group)
   for(const a of pair)table.group.add(a.body.group)
  }
  const {pie,cover,lantern,bits,wick}=table
  const t=(time%2400-1470+210)%210,step=(a,b)=>{
   const u=min(1,max(0,(t-a)/(b-a)))
   return u*u*(3-2*u)
  }
  const take=step(1,5),leave=step(11,15),swipe=step(6.2,6.68),turn=step(9.4,11)
  const x=.99-1.63*take+1.63*leave,walk=sin(PI*take)+sin(PI*leave)
  const eaten=t>=6.65&&t<180
  pie.visible=!eaten;bits.visible=eaten
  wick.visible=t<6||t>7.6
  const carry=step(.35,1)*(1-step(5,5.6))+step(10.5,11)*(1-step(15,15.5))
  lantern.position.set(x-.33+.66*(turn-step(16,17)),.008+carry*(.045+.019*sin(t*10)),.28*step(4,5.6)*(1-step(10.2,11)))
  lantern.rotation.x=.19*walk*carry*sin(9*t)
  const rattle=t>6.65&&t<7.45?.14*sin((t-6.65)*31)*(7.45-t):0
  const tilt=1.4+.27*swipe-.27*step(176,177)+rattle-.31*sin(swipe*PI)
  cover.rotation.x=tilt
  cover.position.set(-1.25,.045+.19*sin(tilt),-.225-.19*cos(tilt))
  if(last!=null&&last<6.68&&t>=6.68&&t-last<.6)g.sound?.emit('pan',{at:{x:l.x,y:1.25,z:l.z},v:.32,r:28,rate:1.53})
  last=t
  for(let j=0;j<2;j++){
   const {body}=pair[j],side=j?1:-1,peck=step(5.3,6.2)*(1-step(7.3,8+j*.5))
   body.group.position.set(x-.19*peck,0,side*.165)
   body.group.rotation.y=PI*(.5+side*(turn-step(16,17)))+-side*.3*peck
   body.update(time+.31*j,dt,walk*.66,{graze:peck,look:.55*sin(t*2+j),sit:step(17,18)*(1-step(208,209)),up:.38*step(8,8.5)*(1-turn)},l.d)
  }
 }
}
