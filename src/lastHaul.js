import {Vector3} from 'three'
import {haul,netter,netWords,pegs,lineEnd,pegSide,haulTask} from '../shared/lastHaul.js'
import {iceHeight} from '../shared/ice.js'
import {distance,seeded} from '../shared/rules.js'
import {Mason} from './portsMason.js'
import {single} from './props.js'
import {glowball} from './beacons.js'

const {sin,cos,PI,min,max}=Math
const red=0x9c2619,flax=0xbb9964
function talk(g,s,send){
 const nodes={}
 for(const [k,text] of Object.entries(netWords))nodes[k]={text,choices:[]}
 nodes.first.choices.push({say:'How many hands do you need?',to:'hands'})
 nodes.hands.choices.push({say:'Show me.',to:'floats'})
 nodes.floats.choices.push({say:'I’ll take the end.',join:true})
 const mark={id:netter.id,talk:{name:netter.name,voice:netter.voice,exact:true,nodes},
  pick(c){if(!c.join)return false;send('blood',{net:'join'});g.resume();return true}}
 return g.converse({id:'lasthaul',name:haul.name},mark,s.home?'home':'first')
}
export function lineOffer(g,q,send){
 const v=g.w.province,t=g.w.time
 if(q.swim){
  for(const [id,l] of Object.entries(v.encounters?.lifelines||{}))if(l.to===g.p.id&&l.until>t)
   return {text:'Take the lifeline',go:()=>send('blood',{line:+id})}
  return
 }
 const s=v.encounters?.lasthaul
 if(!s?.here||distance(q,haul)>15||q.row||q.deck)return
 const task=haulTask(s,g.p,t)
 if(!task){
  if(distance(q,haul)<3.1)return {text:'Speak to Sivven',go:()=>talk(g,s,send)}
  return
 }
 const d=distance(q,task.at)
 const hint=d<2.08?task.label:(task.op==='hitch'?'Red peg':'Loose end')+' · '+Math.ceil(d)+' m'
 return {text:hint,go:()=>{
  if(d<2.08&&task.ready)send('blood',{net:task.op})
  else g.note(task.op==='hitch'?netWords.peg:netWords.floats)
 }}
}

// Bored and scored corks threaded onto tarred line. The cut ends are
// paler than the bark. Ice gathers along the low edge of the net.
function cork(m,h,w,c,ice){
 m.round('oak',c,0,-h*.42,0,w*.93,h*.84,w,9)
 m.round('oak',c,0,h*.42,0,w,.068*h,w*.82,9)
 m.round('oak',c,0,-h*.49,0,w*.82,.07*h,w*.93,9)
 for(const side of [-1,1]){
  const y=side*h*.42
  m.round('plain',0xe2b877,0,y-.006,0,w*.993,.009,w*.994,9)
  m.round('hemp',0x503624,0,side*h*.29,0,w*1.045,.009,w*1.04,9)
 }
 if(ice)m.tube('plain',0xabc7c5,[[0,-h*.36,w*.7],[.003,-h*.56,w*.7],[.004,-h*.5-ice,w*.62]],u=>.012*(1-u*.95),5)
}
function mantle(palette){
 const m=new Mason(),r=seeded(419)
 for(let row=0;row<5;row++){
  const n=15+row*3,ring=[]
  for(let j=0;j<n;j++){
   const a=(j/n+.5*row/n)*2*PI
   const x=(.237+.029*row)*sin(a),z=(.19+.031*row)*cos(a)
   const y=1.555-.09*row+.047*Math.abs(sin(a))-.069*cos(a)+.046*r()
   if(row>=1&&cos(a)>.32)continue
   const b=m.at(x,y,z,a)
   ring.push([x,y,z])
   cork(b,.116+.023*r(),.037+r()*.007,[0xb36b35,0x965329,0xc9884b,0x6a412c][j%4],row>2?.034+.074*r():0)
   if(j%2===0)b.cord([[0,.068,0],[0,.12,-.013]],.009,flax)
  }
  if(row===0)ring.push(ring[0])
  m.cord(ring,.014,0x633b23)
 }
 for(const a of [-1,1]){
  const b=m.at(.062*a,1.48,.236,a*.21)
  b.cord([[0,.091,0],[.045*a,0,.03],[0,-.083,.017],[.017,-.27,.025]],.014,red)
  b.round('brass',0xe4ad64,0,-.25,.02,.029,.08,.022,8)
 }
 return m.finish(palette)
}
function gear(palette){
 const m=new Mason()
 for(const side of [-1,1]){
  const b=m.at(6*side,0,7)
  b.round('oak',0x743d24,0,-.1,0,.092,.9,.069,9)
  b.round('plain',0xe1bc84,0,.798,0,.073,.017,.068,9)
  for(let j=0;j<5;j++)b.round('hemp',flax,0,.36+.035*j,0,.099,.035,.099,11)
  b.cord([[0,.37,0],[-1.1*side,.023,-.62],[-3*side,.022,-1.3],[-6*side,.021,-3]],.022,flax)
 }
 for(let j=0;j<18;j++){
  const a=j*.46,r=.44+.07*sin(a*3)
  m.cord(Array.from({length:20},(_,k)=>[r*cos(a+k*.34),.015+j*.008,4+.32*sin(a+k*.34)]),.014,j>14?red:flax,5)
 }
 // The sheet hanging to dry above the ice is visible before the netter.
 for(const x of [-5.2,-1.8]){
  m.tube('oak',0x59351e,[[x,-.13,-1],[x,.89,-1],[x+.18,3.66,-1.15]],u=>.092-u*.057,8)
  m.cord([[x+.16,3.1,-1.13],[x-.9,.08,-3.65]],.014,flax)
 }
 const node=(i,j)=>[-5.04+i*.17,3.15-.23*j-.71*sin(PI*i/20),-1.11+.13*sin(i*.47+j*.3)]
 for(let i=0;i<20;i++)for(let j=0;j<8;j++){
  const k=(i+j)%2
  m.cord([node(i+k,j),node(i+1-k,j+1)],.009,0x7b573a,4)
 }
 m.cord(Array.from({length:21},(_,i)=>node(i,0)),.02,flax)
 for(let i=0;i<=20;i+=2)cork(m.at(...node(i,0)),.2,.086,0xd7964b,.17)
 for(let j=0;j<12;j++)m.tube('plain',0xd0e3ea,[node(j+1,8),node(j+1,8).map((a,i)=>i===1?a-.15-.14*sin(j):a)],u=>.022*(1-.9*u),5)
 m.tube('oak',0x78482a,[[-1.72,2.61,-1.31],[-1.46,2.53,.36],[-1.28,2.47,1.1]],.055,7)
 m.cord([[-1.62,3.52,-1.14],[-1.31,2.47,.9],[-1.31,2.37,.9]],.016,flax)
 const group=m.finish(palette),lamp=single('shiplamp',{close:true}),halo=glowball(0xffae55,2.48)
 lamp.position.set(-1.31,1.71,.9);lamp.scale.setScalar(1.6)
 halo.position.set(-1.31,2.02,.9);halo.material.uniforms.power.value=.58
 group.add(lamp,halo)
 return group
}

function fishery(palette){
 const group=gear(palette),cloak=mantle(palette),m=new Mason()
 group.position.set(haul.x,iceHeight,haul.z)
 cork(m,.32,.086,0xe0a461,0)
 const float=m.finish(palette),floats=[]
 const line=new Mason()
 for(let j=0;j<13;j++){
  const f=j?float.clone():float
  f.position.set(.14*sin(j*.8),.09,.52+j*.25)
  group.add(f);floats.push(f)
 }
 line.cord([[0,.11,.53],...floats.map(f=>f.position.toArray()),[0,.07,4]],.021,flax)
 const wool=new Mason()
 for(let j=0;j<6;j++)wool.round('plain',red,0,j*.033,0,.086,.035,.09,9)
 wool.tube('plain',red,[[0,.07,0],[.11,0,0],[.15,-.27,0]],u=>.043-u*.022,5)
 const flag=wool.finish(palette)
 const tracks=new Mason()
 for(let j=-1;j<=1;j++)for(let i=0;i<33;i++){
  const b=tracks.at(j*1.25-.43*i+.14*(i%2),.006,2+i*.49+j*.5,-.75)
  b.round('plain',0x8095a0,0,0,0,.071,.005,.069,7)
  b.round('plain',0x859ca6,0,0,.128,.088,.004,.081,8)
 }
 const prints=tracks.finish(palette),rope=line.finish(palette)
 group.add(rope,prints,cloak,flag)
 return {group,cloak,floats,flag,rope,prints}
}

export function watchNet(root,g,palette){
 // The same braided hemp spans a moving pair of hands or an ice peg.
 const m=new Mason(),lines=[]
 m.cord([[0,0,0],[0,0,1]],.016,flax)
 const span=m.finish(palette)
 // The swimmer can grab the red bight even when a wave hides the corks.
 const loops=[],sling=new Mason()
 for(const side of [-1,1]){
  cork(sling.at(.167*side,-.08,0),.29,.063,0xd99554,0)
  sling.cord([[0,.19,0],[side*.16,.074,0],[side*.165,-.29,0],[side*.13,-.52,0],[0,-.61,0]],.024,flax)
  sling.tube('plain',red,[[side*.136,-.5,0],[side*.076,-.59,0],[0,-.61,0]],.032,8)
  sling.cord([[0,.19,0],[.072*side,.27,0],[0,.38,0]],.018,red)
 }
 const loop=sling.finish(palette)
 function stretch(i,a,b,y,h){
  const o=lines[i]??=span.clone()
  if(!o.parent)root.add(o)
  o.visible=true
  o.position.set(a.x,y,a.z)
  o.lookAt(b.x,h,b.z)
  o.scale.z=Math.hypot(a.x-b.x,h-y,a.z-b.z)
 }
 const hand=new Vector3(),knot={x:haul.x,z:haul.z+.53}
 let kit,called,heard
 return (q,v,t)=>{
  const s=v.encounters?.lasthaul,d=distance(q,haul)
  let n=0
  for(const id in v.encounters?.lifelines){
   const l=v.encounters.lifelines[id]
   if(l.until<=t)continue
   const travel=k=>k===g.p.id?g.walker:g.players.find(p=>p.id===k)?.travel
   const a=travel(+id),b=travel(l.to)
   if(!a||!b||distance(q,a)>=90)continue
   const o=loops[n]??=loop.clone()
   if(!o.parent)root.add(o)
   const u=Math.min(.45,1.12/Math.max(.1,distance(a,b)))
   o.visible=true
   o.position.set(b.x+(a.x-b.x)*u,b.y+.77+.045*sin(t*4),b.z+(a.z-b.z)*u)
   o.rotation.set(.14*sin(t*3),Math.atan2(a.x-b.x,a.z-b.z),.12*cos(t*3))
   stretch(n++,a,o.position,a.y+1.09,o.position.y+.38)
  }
  for(let i=n;i<loops.length;i++)loops[i].visible=false
  if(s?.here&&d<55&&s.paid&&!s.home){
   const worker=s.hands.find(id=>id!==s.paid)??s.paid
   const end=s.hitched?pegs[pegSide(s)]:worker===g.p.id?g.walker:g.players.find(p=>p.id===worker)?.travel
   if(end&&distance(lineEnd,end)<11)stretch(n++,lineEnd,end,.2,s.hitched?.48:1.09)
  }
  const person=g.population?.live.get('lasthaul.netter')
  if(s?.here&&!s.home&&d<110&&person){
   if(!g.population.palm(person.hand,1,hand))hand.set(.055,1.19,-.41)
   const a=person.a
   stretch(n++,knot,{x:person.x+cos(a)*hand.x+sin(a)*hand.z,z:person.z+cos(a)*hand.z-sin(a)*hand.x},.19,hand.y+person.y)
  }
  for(let i=n;i<lines.length;i++)lines[i].visible=false
  if(!kit&&d<550){kit=fishery(palette);root.add(kit.group)}
  if(!kit)return
  const {group,cloak,floats,flag,rope,prints}=kit
  group.visible=!!s?.here&&d<145
  if(!group.visible)return
  if(d<48)g.lamps?.move(haul.x-1.31,2.1,haul.z+.9,13+sin(t*4)*.5,1)
  cloak.visible=!!person
  if(person){
   cloak.rotation.y=person.a+PI
   cloak.position.y=.013*sin(3*t)
  }
  prints.visible=!!s.home
  const b=t-s.pull,stand=s.pull&&b>=-1.96&&b<.61&&!s.paid
  flag.visible=s.turn>=3&&!s.hitched&&!s.home
  if(flag.visible)flag.position.set(pegs[pegSide(s)].x-haul.x,.57,7)
  rope.visible=!s.home
  for(let j=0;j<floats.length;j++){
   const f=floats[j]
   f.visible=!s.home
   const k=stand?min(1,max(0,(b+1.96-j*.047)*3.9)):0
   f.rotation.x=(1-k)*1.57+.061*sin(t*2+j)
   f.position.y=.091+k*(.084+.056*sin(9*t+j))
  }
  if(stand&&called!==s.pull&&d<35){
   called=s.pull;g.sound?.emit?.('knock',{at:{...lineEnd,y:.16},r:36,v:.6})
  }
  if(d<16&&s.hands.includes(g.p.id)){
   const at=s.home||s.spoke
   if(at&&heard!==at&&t-at<3){
    heard=at
    g.sound?.words?.(netWords[s.home?'home':s.turn>=6?'fear':'peg'],{by:netter.name,voice:netter.voice,at:{...haul,y:1.72}})
   }
  }
 }
}
