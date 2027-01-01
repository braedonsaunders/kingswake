import {Group} from 'three'
import {beast,makeBeast} from './beasts.js'
import {model} from './craft.js'
import {Mason} from './portsMason.js'
import {makePerson} from './people.js'
import {dyed} from './figures.js'
import {outfit} from './wardrobe.js'
import {seeded} from '../shared/rules.js'
import {likeness} from './visages.js'
import {enqueue,PRI} from './streamQueue.js'
import {offset} from '../shared/navy.js'
const {sin,cos,PI,atan2,hypot,min,max}=Math
const gold=0xdca34d,hide=0x6d3625
const coat=()=>dyed('sailor',likeness('Bell hand','sailor',{top:0x338080},null,'gral'))
let yoke,line,net

function tackle(palette){
 if(yoke)return
 const a=new Mason(),b=new Mason(),c=new Mason()
 for(const z of [-.74,-.38]){
  const loop=Array.from({length:19},(_,j)=>[.254*sin(j*PI/9),.357*cos(j*PI/9),z])
  a.tube('oak',hide,loop,.057,6)
  a.tube('brass',gold,loop.map(([x,y,z])=>[x,y,z-.046]),.022,5)
 }
 for(const s of [-1,1]){
  a.tube('brass',gold,[[.12*s,.28,-.8],[.148*s,.35,-.32],[.1*s,.26,.16]],.038,7)
  b.cord([[s*.14,.33,0],[s*.21,.41,2],[0,.97,4.86]],.034,0xe5c594,6)
  for(let j=0;j<8;j++){
   c.cord(Array.from({length:8},(_,i)=>{
    const r=.053+.37*sin(i*.44),u=(j+s*i*.5)*PI/4
    return [cos(u)*r,-i*.135,sin(u)*r]
   }),.016,0xb79664,4)
  }
 }
 c.cord([[-.76,.27,0],[0,0,0]],.024)
 c.facets('oak',hide,0,-.79,0,.25,.5,.24,8)
 yoke=a.finish(palette);line=b.finish(palette);net=c.finish(palette)
}

export function prepareTow(palette){
 enqueue({key:'sturgeon-tow',priority:PRI.BG,afterCurtain:true,run:()=>{
  beast('sturgeon');model('barge','gral');tackle(palette);coat()
 }})
}

export function tow(m,palette){
 const root=new Group(),wild=m.kind==='sturgeon',fish=[]
 let drover,barge,stringer
 if(!wild){
  tackle(palette)
  if(m.hostile)for(let i=0;i<min(4,m.hands.length+1);i++){
   const kind=i?'cutthroat':'raider'
   enqueue({key:'hook:'+i,priority:PRI.NEAR,afterCurtain:true,run:()=>dyed(kind,outfit(kind,seeded(740+i),'gral'))})
  }
  barge=model('barge','gral').root.clone()
  root.add(barge)
  drover=makePerson('settler','sailor',false)
  drover.group.children[0].material=coat()
  drover.group.position.set(0,.624,-6.6);drover.group.rotation.y=0
  barge.add(drover.group)
  if(m.stringer){stringer=net.clone();root.add(stringer)}
 }
 for(const s of wild?[0]:[-1,1]){
  const b=makeBeast('sturgeon',{seed:s+1}),rope=wild?null:line.clone()
  if(!wild){b.bones.hips.add(yoke.clone());root.add(rope)}
  root.add(b.group)
  fish.push({s,b,rope})
 }
 return {root,fish,drover,barge,stringer,dispose(){
  root.removeFromParent()
  for(const o of fish)o.b.dispose()
  drover?.group.children[0].skeleton?.dispose()
 }}
}
function knock(g,answer){
 for(const delay of [0,.29,1.06])g.sound?.emit('knock',{delay,pan:answer?.34:-.21,v:1.38,rate:answer?.93:.62})
}

export function swimAlong(e,at,t,dt,d,wave,g){
 const {vis,m}=e,{barge,drover,stringer}=vis
 const sea=(x,z)=>typeof wave==='function'?wave(x,z):0
 const lag=1-Math.exp(-dt*9)
 if(barge){
  barge.position.set(at.x,sea(at.x,at.z),at.z)
  const bow=offset(at,0,-8)
  barge.rotation.set(atan2(sea(bow.x,bow.z)-barge.position.y,8),-at.yaw,.018*sin(t*1.5),'YXZ')
  drover.update(t,0,0,false,{id:923,act:m.state==='ram'?'point':'idle'},t)
  if(m.hands.includes(g.p.id)){
   if(!e.heard&&at.age<10){e.heard=true;knock(g,false)}
   if(!e.answer&&m.state==='reply'){e.answer=true;knock(g,true)}
  }
  if(stringer){
   const ship=g.players.find(o=>o.id===m.who)?.ship
   stringer.visible=!!ship&&m.actAt==null
   if(ship){
    const a=offset(ship,m.side-1.58,1)
    stringer.position.set(a.x,.94+sea(a.x,a.z),a.z);stringer.rotation.y=-ship.yaw
   }
  }
  if(at.age<12)g.trails?.pass(m.id,at.x,at.z,at.yaw,3,17,4.9)
 }
 for(const o of vis.fish){
  const {s,b,rope}=o,body=b.group
  const a=s?offset(at,s*1.84,-13.08):at
  let x=a.x,z=a.z,yaw=at.yaw,run=0,speed=at.speed
  if(s===1&&m.mark){
   const u=x-m.mark.x,v=z-m.mark.z
   run=min(1,max(0,1-(m.strike-t)/2.7))
   yaw=atan2(-u,v)
   x-=u*run;z-=v*run;speed=hypot(u,v)/2.7
  }
  const dive=s?run===1?max(0,t-m.strike)*3:0:max(0,3-at.age,3-at.left)
  // The scutes break the surface first, then the snout, then the tail.
  const surge=.13*max(0,cos(t*1.1+s))**3
  const y=sea(x,z)-.043+.091*sin(t*2+s)+surge-dive
  body.rotation.x=surge*.65+.05*sin(t*2+s+.9)
  if(!s&&o.ready){
   x=body.position.x+lag*(x-body.position.x);z=body.position.z+lag*(z-body.position.z)
  }
  o.ready=true
  body.position.set(x,y,z)
  body.rotation.y=-yaw
  b.update(t,dt,speed,{},d)
  if(rope){
   rope.visible=s<0||!m.mark
   rope.position.set(x,y,z)
   rope.rotation.set(atan2(y-barge.position.y-8*barge.rotation.x,4.86),-yaw,0,'YXZ')
  }
  if(d<110&&dive<.4){
   g.trails?.pass(m.id+s,x,z,yaw,max(2,speed),4,.94)
   if(t>(o.at||0)){o.at=t+.22;g.ripple?.(x-sin(yaw),z+cos(yaw),.62)}
  }
 }
}
