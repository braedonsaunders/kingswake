import {Group} from 'three'
import {mill,boatman,millWords,witness,plug,braces,boards,raftTop,millTask,millPose} from '../shared/millwright.js'
import {distance,seeded} from '../shared/rules.js'
import {Mason} from './portsMason.js'
import {millCoat,pads} from './millCoat.js'
import {another,beast,coatOf,makeBeast} from './beasts.js'

const {sin,cos,max,PI}=Math
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
function talk(g,s,send){
 const nodes={
  first:{text:millWords.first,choices:[{say:'How do we get her away?',to:'water'}]},
  water:{text:millWords.water,choices:[{say:'What do I cut?',to:'cut'}]},
  cut:{text:millWords.cut,choices:[{say:'Let’s get them out.',join:true}]},
  home:{text:millWords.home,choices:[]}
 }
 const mark={id:boatman.id,talk:{name:boatman.name,voice:boatman.voice,exact:true,nodes},
  pick(c){if(!c.join)return false;send('blood',{mill:'join'});g.resume();return true}}
 return g.converse({id:'millwright',name:mill.name},mark,s.home?'home':'first')
}
export function millOffer(g,q,send){
 const s=g.w.province.encounters?.millwright,t=g.w.time
 if(!s?.here||q.swim||q.row||q.deck||distance(q,mill)>33)return
 const task=millTask(s,{x:q.x,z:q.z,id:g.p.id},t)
 if(!task){
  if(distance(q,witness)<3.15)return {text:'Speak to Venn',go:()=>talk(g,s,send)}
  return
 }
 const d=distance(q,task.at),near=d<2.15
 if(task.op==='clear')return {text:d<2.9?'Spar swinging · step back':'Stand clear',go:()=>{}}
 const a=Math.atan2(task.at.x-q.x,q.z-task.at.z)-q.yaw
 const side=cos(a)<-.65?'behind':cos(a)>.91?'ahead':sin(a)>0?'right':'left'
 const label=task.at===plug?'Plug by the reeds':s.turn===3?'Ramp':'Creaking brace'
 const text=near?(task.ready?task.label:task.op==='wedge'?'Wait for the branch to rise':'Watch the wood flex'):label+' · '+side+' · '+Math.ceil(d)+' m'
 return {text,go:()=>{
  if(task.ready&&near)send('blood',{mill:task.op})
  else g.note(task.at===plug?millWords.water:millWords.cut)
 }}
}

// The boom was squared and bound with hemp. The lodge is entirely her work.
const woods=[0x826751,0x764c32,0x66442e,0x4f392b,0x957558],sap=0xe7b275
function snag(m,length,r,c,limb=false){
 const a=length*.43,b=length*.56
 m.tube('bark',c,[[0,0,-a],[r*.25,r*.2,0],[0,0,b]],u=>r*(1-.32*u),8)
 for(const side of [-1,1]){
  const z=side<0?-a:b
  m.tube('oak',sap,[[0,0,z],[r*.17,r*.12,z+side*r*.76],[r*.3,-r*.11,z+side*r*1.42]],u=>r*(side<0?1:.7)*(1-.99*u),8)
 }
 if(limb){
  for(const e of [-1,1])m.tube('bark',c,[[0,0,0],[e*r*2.2,r,1.8*r],[e*4*r,4*r,6*r]],u=>r*(.54-.48*u),5)
 }
}
function lodge(palette){
 const r=seeded(219),m=new Mason()
 for(let i=0;i<137;i++){
  const a=i*2.39996,h=i/137,R=4.25*(1-h*h)**.63
  const x=7+R*sin(a),z=R*cos(a)
  if(z< -2&&Math.abs(x-7)<1.24&&h<.4)continue
  const y=.26+3.79*h
  snag(m.at(x,y,z,a+1.1+r()*.84),2.3+r()*3.9,.075+r()*.19,woods[i%5],i%4===0)
 }
 for(let i=0;i<44;i++){
  const a=i*2.4
  if(cos(a)<-.92)continue
  m.tube('bark',woods[i%5],[[7+4.6*sin(a),0,4.6*cos(a)],[7+3.4*sin(a),2,3.4*cos(a)],[7+sin(a),4.12,cos(a)]],u=>.174-.113*u,7)
 }
 for(let j=0;j<4;j++){
  const y=.34+j*.43
  for(const e of [-1,1])snag(m.at(6.82+e*4,y,-3.73+j*.22,PI/2+.038*sin(j)),5.55-j*.19,.256,woods[j])
 }
 for(let j=0;j<155;j++){
  const x=r()*16,z=-4-r()*2.1
  m.tube('oak',sap,[[x,.22,z],[x+.07,.246,z+.06],[x+.16,.265,z+.076]],u=>.035*(1-u*.87),4)
 }
 return m.finish(palette)
}
function spar(palette){
 const b=new Mason()
 b.tube('bark',0x90654a,[[0,0,0],[0,0,2.2],[.05,0,4.53]],u=>.27-.062*u,12)
 for(const z of [.3,4.25]){
  for(let i=0;i<5;i++){
   const loop=[]
   for(let j=0;j<=14;j++){
    const a=j*PI/7
    loop.push([.26*cos(a),.26*sin(a),z+i*.054+.014*sin(a+.7*i)])
   }
   b.cord(loop,.032,0x88582e)
  }
 }
 b.tube('oak',sap,[[0,0,-.01],[0,0,-.15],[.09,.05,-.3]],u=>.272*(1-u*.94),10)
 for(const e of [-1,1])b.tube('oak',sap,[[.12*e,0,4.5],[.19*e,0,4.87],[.11*e,0,5.2+.26*e]],u=>.12*(1-u*.98),6)
 return b.finish(palette)
}
function brush(palette){
 const b=new Mason(),r=seeded(51)
 for(let i=0;i<13;i++)snag(b.at((r()-.5)*.82,i*.054,(r()-.5)*.54,1+r()),1.51+r()*.79,.084,woods[i%5],true)
 return b.finish(palette)
}
function mother(palette,detail){
 const body=makeBeast('beaver',{scale:10.5,seed:18,close:true,soles:pads})
 // Keep her own painted pelt and use the bear's warm undercoat.
 const p=beast('beaver')
 body.mesh.material=another(p)
 body.mesh.material.kw=coatOf('bear').kw
 if(detail){
  const prepare=()=>millCoat(p.levels[0]).then(coat=>{body.pelt=coat})
  if(p.ready)prepare()
  else p.waiting.push(prepare)
 }
 const m=new Mason()
 // Fit the enamel against the lip of the actual head joint.
 for(const e of [-1,1]){
  const a=.014*e
  m.tube('oak',0xc86016,[[a,-.039,-.129],[a,-.056,-.143],[a,-.062,-.144],
   [a,e<0?-.069:-.091,e<0?-.145:-.14]],u=>.015-.003*u,9)
  m.tube('plain',0xf4c477,[[a,e<0?-.068:-.089,e<0?-.145:-.14],[a,e<0?-.072:-.094,e<0?-.145:-.139]],u=>.012*(1-u*.94),8)
  for(let j=0;j<12;j++){
   const y=-.043+.002*j,z=-.128+.003*(j%4),a=sin(j*17+e)
   const hair=Array.from({length:9},(_,i)=>{
    const t=i/8
    return [e*(.026+(.081+.016*a)*t),y+.0032*(j-5)*t-.023*t*t,z-.041*t+(.023+.019*cos(j*7))*t*t]
   })
   m.tube('plain',j%3?0x563c28:0xceb99b,hair,u=>.00067*(1-.94*u),4)
  }
 }
 body.bones.head.add(m.finish(palette))
 return body
}
function raft(palette){
 const m=new Mason(),r=seeded(941)
 for(let j=0;j<boards*4;j++){
  const z=(j+.5)*.25,b=m.at(.08*sin(j),raftTop-.13,z,PI/2+.028*sin(12*j))
  snag(b,2.53+r()*.21,.142,woods[j%5])
 }
 for(const side of [-1,1]){
  const x=side*.94
  m.cord(Array.from({length:boards*8},(_,j)=>[x,raftTop-.112+(j%2?.068:.143),j*.125]),.03,0xb99967)
 }
 return m.finish(palette)
}

function kitsAtHome(root){
 const kits=[]
 for(let j=0;j<3;j++){
  const k=makeBeast('beaver',{seed:45+j,scale:1.94-j*.18})
  root.add(k.group);kits.push(k)
 }
 return kits
}
function yard(root,palette,detail){
 const camp=new Group()
 camp.position.set(mill.x,0,mill.z)
 const jam=lodge(palette),dam=brush(palette),ma=mother(palette,detail),kits=kitsAtHome(camp)
 camp.add(jam,dam,ma.group)
 const spars=braces.map(p=>{
  const o=spar(palette)
  o.position.set(p.x-mill.x,.43,p.z-mill.z)
  camp.add(o)
  return o
 })
 const m=new Mason(),stream=new Mason(),wedge=new Mason()
 const r=seeded(93)
 for(const side of [-1,1]){
  for(let i=0;i<7;i++)snag(m.at(17+side*2,.23+.16*i,-18+.1*sin(i),PI/2+.07*r()),2.67+r()*.28,.143,woods[i%5])
  for(let i=0;i<65;i++){
   const x=17+side*(1.05+r()*2.1),z=-18-r()*2.8,h=.5+r()*.97
   m.tube('plain',i%2?0x977337:0x858045,[[x,.08,z],[x+.08,h*.8,z],[x+.29,h,z+.12]],u=>.024-.018*u,4)
   if(i%7===0)m.tube('plain',0x643b24,[[x+.08,h*.8,z],[x+.125,h+.04,z]],.033,5)
  }
 }
 for(let i=0;i<38;i++){
  const x=r()*1.53-.765,z=-r()*1.74,y=.229+r()*.11
  stream.tube('plain',i%3?0x85a8a9:0xb5d2d2,[[x,y,z],[x+.04,y+.025,z+.25],[x+.075,y+.05,z+.42]],u=>.035-.033*u,4)
 }
 wedge.tube('bark',0x84472b,[[0,0,0],[.51,.75,0],[.57,1.97,.22]],u=>.115-.065*u,7)
 wedge.tube('oak',sap,[[.57,1.97,.22],[.56,2.16,.23]],u=>.055-.051*u,6)
 const chips=new Mason()
 for(let i=0;i<19;i++){
  const x=(r()-.5)*.87,y=r()*.58,z=r()*.64-.42
  chips.tube('oak',sap,[[x,y,z],[x+.037,y+.04,z+.02],[x+.113,y+.022,z+.06]],u=>.028*(1-u*.95),4)
 }
 const dust=chips.finish(palette)
 const post=wedge.finish(palette),run=stream.finish(palette)
 post.position.set(17,.11,-18)
 camp.add(m.finish(palette),post,run,dust);root.add(camp)
 return {camp,dam,ma,kits,spars,post,run,dust}
}

export function watchMill(root,g,chart,palette){
 let kit,creak=0,cry=0,swing,board
 const bridges=[]
 const shore=(x,z)=>chart.height(mill.x+x,mill.z+z)
 return (q,v,t,dt)=>{
  let n=0
  for(const id in v.encounters?.rafts){
   const b=v.encounters.rafts[id]
   if(distance(b,q)>140)continue
   board??=raft(palette)
   const o=bridges[n++]??=board.clone()
   if(!o.parent)root.add(o)
   o.visible=true
   o.rotation.y=Math.atan2(b.fx,b.fz)
   const rise=smooth((t-b.until+32)*1.3)
   o.position.set(b.x,-(1-rise)*.8+.018*sin(t*2),b.z)
  }
  for(let i=n;i<bridges.length;i++)bridges[i].visible=false
  const d=distance(q,mill),s=v.encounters?.millwright
  if(!kit&&d<540)kit=yard(root,palette,g.options.quality!=='low')
  if(!kit)return
  const {camp,ma,kits,dam,run,post,spars,dust}=kit
  camp.visible=!!s?.here&&d<132
  if(!camp.visible)return
  const done=s.home?t-s.home:0,noise=!!s.open
  const {x,z,yaw,moving}=millPose(s,t)
  const ground=shore(x,z)
  ma.group.position.set(x,max(-1.24,ground),z)
  ma.group.rotation.y=yaw
  ma.update(t,dt,moving?.29:0,{graze:noise?.82:0,look:.37*sin(.86*t),alert:noise?0:.6,swim:ground<-.9?1:0,floor:ground<-.9?null:shore},d*.11)
  if(ma.pelt&&Math.hypot(q.x-mill.x-x,q.z-mill.z-z)<23)ma.mesh.geometry=ma.pelt
  for(let j=0;j<3;j++){
   const k=kits[j],p=smooth((done-j*.74-.76)/4),u=smooth((p-.46)/.54)
   k.group.visible=done>0&&p>0
   if(!k.group.visible)continue
   k.group.position.set(7+(x-7)*p+.55*(j-1),1.43*(1-p)+.23+u*(3.05+max(-1.24,ground)),-3.78+(z+4.24)*p+.54*j)
   k.group.rotation.y=.4*sin(t*1.64+j)
   k.update(t,dt,p<1?.54:0,{look:.41*sin(t+j)},d*.6)
  }
  dam.position.set(17,.21-(noise?.74:0),-18)
  post.visible=noise&&s.wedged
  run.visible=noise
  run.position.set(17,0,-18-(t*1.7)%1)
  dust.visible=noise&&s.turn<3
  if(dust.visible){
   const progress=(t-s.away)%1
   dust.position.set(braces[s.turn].x-mill.x,1.01-progress*progress*1.3,-4.86-progress*.38)
   dust.rotation.y=progress*1.32
  }
  for(let i=0;i<3;i++){
   const o=spars[i],active=i===s.turn&&noise
   const lash=active&&s.swing?smooth(1+(t-s.swing)*2.2):0
   const fall=i<s.turn?(i+1===s.turn?smooth((t-s.cutAt+.45)*2.25):1):lash
   const flex=active?sin(t*16)*(s.swing?.067:.014):0
   o.rotation.x=-.93+flex+fall*(i===2?.22:.91)+(i===2?.48*smooth(done):0)
   o.rotation.y=fall*(i===2?0:i?-1.65:1.65)
  }
  if(d>41)return
  if(!s.home&&t>cry){
   cry=t+5.68
   for(let i=0;i<3;i++)g.sound?.emit('chitter',{at:{...braces[2],y:1},delay:i*.23,rate:1.21+i*.08,v:.52})
  }
  if(noise&&s.turn<3&&(t>creak||s.swing&&s.swing!==swing)){
   creak=t+1.74;swing=s.swing
   g.sound?.emit('creak',{at:{...braces[s.turn],y:.9},v:s.swing?1.4:.86,rate:s.swing?.67:.88})
  }
 }
}
