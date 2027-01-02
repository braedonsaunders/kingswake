import {newGround} from './newGround.js'
import {westWaters} from './westWaters.js'
import {Group,MathUtils} from 'three'
import {Mason,brass,iron} from './portsMason.js'
import {warren,posts,spans,cleared} from '../shared/sluice.js'
import {vessel,hulls} from '../shared/navy.js'
import {piece} from '../shared/kitOut.js'
import {bearingIce,iceHeight} from '../shared/ice.js'

const {PI,abs}=Math
const ash=0x62452c,pale=0xbd9465,fir=0x1b5948,ivory=0xf5e5b4
const silver=key=>piece(key,[12]),fur=key=>piece(key,[10])
const guardKit={hand:silver('spear'),head:silver('helm'),body:silver('coat'),hands:silver('plates'),legs:silver('mailLegs'),feet:silver('greaves')}
const lampKit={head:fur('furHat'),body:fur('furCoat'),hands:fur('furMitts'),legs:fur('furLegs'),feet:fur('furBoots')}
// Curved laths around a glass oil cell. A brass crown throws the rain
// clear of the vent. The lower ribs turn back in under the belly.
function lens(b,x,y,z,s){
 const m=b.at(x,y,z)
 m.round('fire',0xffb653,0,-.42*s,0,.29*s,.84*s,.29*s,8)
 for(const f of [-1,1]){
  m.round('brass',brass,0,f*.46*s-.05*s,0,.41*s,.1*s,.41*s,8)
  for(let j=0;j<8;j++){
   const q=m.at(0,0,0,j*PI/4)
   q.beam('plain',fir,[0,f*.45*s,.36*s],[0,f*.85*s,.07*s],.085*s)
   if(f>0)q.beam('plain',iron,[0,-.46*s,.31*s],[0,.46*s,.31*s],.035*s)
  }
 }
}
function station(b,z,high){
 const m=b.at(0,0,z)
 // Split arch, broad feet and a pair of high swept ears like the
 // cutwater of the boats below it.
 for(const f of [-1,1]){
  const q=m.at(0,0,0,PI*(1-f)/2)
  q.round('oak',ash,1.22,-8,0,.38,10.4,.3,9)
  q.round('brass',brass,1.22,2.12,0,.35,.16,.35,9)
  q.beam('oak',ash,[1.24,.58,0],[.46,4.8,0],.38)
  q.tube('oak',pale,[[.6,.7,0],[.56,5.4,0],[.97,8.1,0],[1.64,9.5,0],[2.68,10.62,0]],t=>.26-.235*t,8)
  q.tube('brass',brass,[[.69,6.05,0],[1.52,7.48,0],[2.48,8.23,0],[3.24,8.56,0]],t=>.125-.11*t,6)
  q.beam('oak',ash,[.41,6.36,0],[2.33,8.22,0],.17)
  q.beam('plain',fir,[.15,7.8,0],[2.38,8.24,0],.26,.32)
  q.cord([[2.22,8.22,0],[2.22,6.39,0]],.042)
  lens(q,2.22,5.48,0,1.15)
  for(const h of [.52,1.68,3.88,4.24])q.round('plain',iron,.57,h,0,.334,.14,.334,8)
  q.beam('plain',iron,[.21,1.1,0],[1.76,1.1,0],.46,.46)
  q.tube('brass',brass,[[1.58,1.1,0],[1.89,1.1,0]],.34,10)
 }
 m.round('oak',ash,0,3.4,0,.26,high?12:7,.1,9)
 for(const h of [2.44,4.42,7.05])m.box('oak',pale,0,h,0,2,.2,.45)
 if(!high)return
 // The watch flies the cut swallowtail, edged and stitched on both sides.
 for(const f of [-1,1]){
  const q=m.at(0,0,0,PI*(1-f)/2)
  q.beam('oak',pale,[0,14.38,0],[.03,14.55,1.51],.13)
  const a=[0,14.39,.09],b=[0,14.55,1.49],c=[0,10,1.49],d=[0,11.47,.82],e=[0,10,.09]
  q.face('flag',fir,a,b,c,d);q.face('flag',fir,a,d,e)
  for(let i=0;i<3;i++){
   const y=13.96-i*.54,w=.31+i*.1
   q.face('flag',ivory,[.028,y,.8],[.028,y-.76,.8+w],[.028,y-.56,.8],[.028,y-.76,.8-w])
  }
 }
 lens(m,0,15.78,0,1.2)
}
function spar(m,r){
 const end=r-.13
 for(const f of [-1,1]){
  m.tube('oak',ash,[[f*.27,0,.32],[f*.26,0,end*.7],[f*.14,0,end]],t=>.24-.087*t,9)
  m.tube('oak',pale,[[f*.37,1.28,.55],[f*.33,1.05,r*.53],[f*.17,.41,end]],t=>.1-.034*t,7)
  m.cord([[f*.39,1.5,.44],[f*.35,1.41,r*.32],[f*.27,.94,r*.72],[f*.17,.4,end]],.042)
 }
 for(let i=1;i<11;i++){
  const z=end*i/11,h=1.3-.83*(i/11)**1.52
  m.box('plain',iron,0,-.23,z,.93-.022*i,.51,.16)
  for(const f of [-1,1]){
   const x=f*(.346-.0015*i*i)
   m.beam('oak',i%2?fir:pale,[x,.1,z-.64],[x,h,z],.135)
   m.beam('oak',fir,[x,.1,z+.64],[x,h,z],.135)
  }
  if(i%3===1){
   m.round('brass',brass,0,h-.1,z,.24,.23,.27,8)
   lens(m,0,h+.52,z,.55)
  }
 }
 m.tube('brass',brass,[[0,.04,end-.65],[0,.04,end]],.295,9)
}
function crossing(palette,{z,r}){
 const m=new Mason(),group=new Group()
 spar(m,r)
 const arm=m.finish(palette),arms=[arm,arm.clone()]
 arms.forEach((a,i)=>{
  const pivot=new Group()
  pivot.position.set(0,1.1,z+(i?r:-r))
  if(i)pivot.rotation.y=PI
  pivot.add(a);group.add(pivot)
 })
 return {z,r,group,arms,up:0}
}
export function makeWarren(scene,chart,g,palette){
 const marks=westWaters(scene,chart,g,palette)
 const root=new Group(),gates=[],ships=[],guards=[],cutters=warren.stations.map(([x,z],i)=>{
  const s=vessel(-83501-i,{id:'oak',x,z,yaw:-PI/2},'mackinaw')
  s.fit.prow='elf'
  return Object.assign(s,{name:['Six Trips','Little Cup','Kindling','Last Measure'][i],ensign:'elf',crew:4,active:true,anchor:false,canvas:.56,sail:2,watchBoat:true})
 })
 root.position.x=warren.x;root.name='Warren Bay'
 const came=newGround((chart.source||chart).country,200,800)
 let raised=false,stations
 function assemble(){
  const b=new Mason()
  for(const z of posts)station(b,z,z===2310||z===2429||z===2598||z===2742)
  for(const z of [1510,1670,1860,2005,2275,2500,2850,3020,3165,3390]){
   const h=chart.height(warren.x,z)
   b.round('oak',ash,0,h-1,z,.28,10,.13,7)
   b.round('brass',brass,0,h+8.4,z,.29,.25,.29,7)
   lens(b,0,h+9.38,z,1.45)
  }
  if(stations){
   stations.removeFromParent()
   stations.traverse(m=>{if(!m.isGoods&&!m.geometry?.userData.shared)m.geometry?.dispose()})
  }
  stations=b.finish(palette);root.add(stations)
  if(gates.length)return
  for(const span of spans){
   const gate=crossing(palette,span)
   gates.push(gate);root.add(gate.group)
  }
  scene.add(root)
 }
 function update(dt,eye){
  marks(eye)
  ships.length=guards.length=0
  if(abs(eye.x-warren.x)>900||eye.z<770||eye.z>4170){root.visible=raised=false;return}
  if(came()?.(warren.x-32,1450,2040)||!gates.length)assemble()
  root.visible=true
  const open=[]
  for(const p of g.players||[]){
   const s=p.travel&&!p.travel.aboard?null:p.ship,q=s||p.travel
   if(!q||!(s?.active||q.row)||abs(q.x-warren.x)>138)continue
   const pilot=s?.wheel>0&&g.players.find(o=>o.id===s.wheel)
   const leaving=q.x>warren.x-(s?hulls[s.hull].L:8)&&Math.sin(q.yaw)<0
   if(q.x>=warren.x||leaving||cleared(pilot||p,s,s&&hulls[s.hull].tier))open.push(q.z)
  }
  // The packet, lake traders and followers have standing leave. Use their
  // visible positions so the spars rise for the same hull a passenger sees.
  for(const q of g.traffic.live.values())if(abs(q.x-warren.x)<85)open.push(q.z)
  for(const {at} of g.galleys.list)if(abs(at.x-warren.x)<138)open.push(at.z)
  for(const s of g.w.province.berths||[])if(s.escort&&abs(s.x-warren.x)<138)open.push(s.z)
  for(const gate of gates){
   const lift=open.some(z=>abs(z-gate.z)<gate.r+12)
   gate.group.visible=abs(eye.z-gate.z)<750
   gate.up=!raised?+lift:MathUtils.damp(gate.up,+lift,lift?1.15:.48,dt)
   for(const arm of gate.arms)arm.rotation.x=-gate.up*1.25
  }
  raised=true
  cutters.forEach((ship,i)=>{
   const [x,z]=warren.stations[i]
   if(bearingIce(chart,x,z)){
    for(const f of [-1,1])if(bearingIce(chart,x,z+f*1.25))
     guards.push({id:i*2+(f+1)/2,key:'firWatch.'+i+'.'+f,as:f<0?'guard':'sailor',people:'elf',seed:1551+i*22+f,role:'watch',saved:true,mobile:true,walk:false,size:1,
      kitRev:1,kit:f<0?guardKit:lampKit,at:{x,y:iceHeight,z:z+f*1.25,a:-PI/2,clip:'idle',prop:f>0?'lantern':null}})
   }else{
    const mark=g.w.fleet?.warren?.[i]
    if(mark)Object.assign(ship,mark)
    ships.push(ship)
   }
  })
 }
 return {update,ships,guards}
}

// Odo borrowed the same winches and oil cells. The arms point outwards,
// leaving one navigable gap in the centre. The long lines are batched.
export function callanderBoom(b,bright){
 for(const f of [-1,1]){
  const m=b.at(0,0,0,f===1?0:PI)
  station(m,10,true)
  spar(m.at(0,0,10),16)
  for(let i=0;i<100;i++){
   const z=26+i*4.1
   m.tube('oak',ash,[[0,.04,z],[0,.04,z+4.08]],.205,6)
   m.round('oak',pale,0,-.37,z,.118,2.13,.093,6)
   if(!bright&&i%12)continue
   if(i<6)lens(m,0,2.17,z,.6)
   else{
    m.round('fire',0xffbc6d,0,1.74,z,.176,.44,.176,6)
    m.round('brass',brass,0,2.18,z,.226,.191,.053,6)
   }
  }
 }
}
