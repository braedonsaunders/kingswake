// Armed patrols retain their normal rig and gun positions. The heavy
// gear bears on the outside of the wales, away from the boarding lanes.
import {Mason,sides,tau} from './portsMason.js'
import {add,lathe,mix,hash} from './timbers.js'
import {burning} from './flames.js'
const {sin,cos,PI}=Math
const oak=0x7e492b,tar=0x35221c,iron=0x383237,rust=0x80432c,brass=0xc68d4a
const rope=0xc0915e
const arc=(n,point)=>Array.from({length:n+1},(_,i)=>point(i/n))
function strut(b,d,c,a,z,w){
 b.beam('oak',c,a,z,w,w*.84)
 for(const t of [.069,.94]){
  const p=mix(a,z,t)
  d.tube('brass',iron,[mix(a,z,t-.022),mix(a,z,t+.022)],w*.666,8)
  d.tube('brass',brass,[p,add(p,[0,0,w*.76])],w*.113,6)
 }
}
function links(m,h,n,r){
 for(let i=0;i<n;i++)m.at(0,h-i*r*2.68,0,i%2?.23:1.78).tube('brass',i%4?iron:rust,
  arc(10,t=>[cos(t*tau)*r,sin(t*tau)*r*1.65,0]),r*.278,5)
}
function grate(b,d){
 lathe(b,'brass',iron,0,0,0,[[.29,-.32],[.61,-.08],[.65,.09],[.57,.16],[0,.17]],16)
 lathe(b,'oak',0xd84c16,0,0,0,[[.55,.16],[.679,.61],[.53,.91],[.03,1.19]],13)
 for(let i=0;i<14;i++){
  const a=i*tau/14
  b.tube('brass',iron,[[.38,-.19],[.62,.28],[.86,1.11],[.99,1.35]].map(([r,y])=>[r*sin(a),y,r*cos(a)]),.05,6)
  const r=.45*hash(i)
  d.beam('oak',i%2?0x471b13:0xa5360e,[0,.26,0],[r*cos(a),.8+hash(i,6)*.64,r*sin(a)],.179)
 }
 for(const [y,r] of [[.24,.63],[.97,.84],[1.19,.908]])lathe(b,'brass',y===.97?rust:brass,0,y,0,[[r-.06,0],[r+.035,.018],[r+.05,.099],[r,.126]],16)
}
function lockGate(b,fine,k,s,root,palette){
 const d=fine||b,h=s.post===1?4.8:s.post===2?6.05:7.77
 const z=k.half+.39,y=k.floorY,bar=new Mason(),fire=[]
 const spread=k.width(1)-.23
 const posts=s.post?[s.post===1?-1:1]:sides
 for(const e of posts){
  const x=e*spread,head=[x,y+h,z+.68]
  const foot=[x,y-.82,z-.36],knee=[e*(k.width(.78)+.11),k.sheer(.78)+k.wall(.78),k.half*.78]
  strut(b,d,tar,foot,head,.34)
  strut(b,d,oak,knee,mix(foot,head,.637),.244)
  strut(b,d,oak,[e*.46,y+.49,z-.22],mix(foot,head,.46),.207)
  b.tube('oak',rope,[knee,head],.051,6)
  for(let j=0;j<3;j++){
   const t=.33+j*.24
   b.tube('brass',j===2?rust:brass,[mix(foot,head,t),mix(foot,head,t+.028)],.246,9)
  }
  grate(b.at(...head),d.at(...head))
  fire.push(['flame',x,y+h+.24,z+.68,1.52,2.51],['spark',x,y+h+.88,z+.68,1.2,2.9],['halo',x,y+h+1,z+.68,5],['smoke',x,y+h+1.46,z+.68,1.05,1.1])
  const hook=[x+e*1.08,y+h-.74,z+.61]
  strut(b,d,oak,mix(foot,head,.903),hook,.234)
  strut(b,d,tar,mix(foot,head,.714),hook,.178)
  const chain=bar.at(hook[0],0,0)
  links(chain,0,14,.091)
  chain.tube('brass',rust,arc(17,t=>[0,-3.78+.44*cos(t*4.84),.42*sin(t*4.84)]),t=>.137-.116*t,9)
  for(let i=0;i<6;i++){
   const p=mix(foot,head,.12+.041*i)
   d.tube('oak',i%2?rope:tar,[p,add(p,[0,.097,0])],.26,9)
  }
 }
 if(!s.post){
  for(const a of [h-.76,h-1.23])strut(b,d,tar,[-spread-.04,y+a,z+.58],[spread+.04,y+a,z+.58],.294)
  for(let i=-4;i<=4;i++){
   const x=i*spread/5
   b.tube('brass',iron,[[x,y+h-.63,z+.6],[x,y+h-1.43,z+.6],[x,y+h-1.8,z+.6]],t=>.144*(1-t*t),7)
   d.tube('brass',brass,[[x,y+h-.77,z+.4],[x,y+h-.77,z+.799]],.079,8)
  }
 }
 const heat=burning(fire),chain=bar.finish(palette)
 chain.position.set(0,y+h-.74,z+.61)
 root.add(chain,heat)
 return (ship,t,far)=>{
  heat.visible=far<365&&!ship.lost&&!ship.struck
  chain.visible=far<110
  if(chain.visible)chain.rotation.x=.08*sin(t*1.72)-root.rotation.x*.51
 }
}

function lockCloth(g,badge){
 g.save()
 g.fillStyle='#58171a';g.fillRect(0,0,512,512)
 g.fillStyle='#e4b25c'
 for(const x of [21,479])g.fillRect(x,0,12,512)
 for(let x=52;x<490;x+=43){
  g.fillStyle='#f3cd7c'
  g.fill(new Path2D('M'+x+' 34h28v32l-14 18-14-18Z'))
 }
 if(badge){
  g.lineWidth=26;g.strokeStyle='#e4b25c'
  g.beginPath();g.arc(256,233,85,PI,tau);g.stroke()
  g.fill(new Path2D('M139 213H373V365L256 419 139 365Z'))
  g.fillStyle='#311b25'
  g.beginPath();g.arc(256,280,32,0,tau);g.fill()
  g.fill(new Path2D('M256 272L282 359H230Z'))
 }
 g.restore()
}

// Rissek's boarding call. The big drums are double headed with
// tensioning diamonds all round and a second striker for the roll.
const red=0x972626,bone=0xf2d189
function warDrum(b,d){
 const ring=(x,r,t)=>[x,r*cos(t*tau),r*sin(t*tau)]
 b.tube('oak',red,[[-.57,0,0],[.57,0,0]],1.41,28)
 for(const e of sides){
  const x=e*.59
  for(const [r,w,c] of [[1.43,.087,tar],[1.33,.043,brass],[.97,.052,red],[.46,.064,red]])
   b.tube('brass',c,arc(30,t=>ring(x,r,t)),w,6)
  for(let i=0;i<28;i++){
   const t=i/28
   const a=ring(x,1.42,t),p=ring(x,1.42,t+1/28),o=[x,0,0]
   b.face('oak',bone,...(e>0?[o,a,p]:[o,p,a]))
   d.round('brass',brass,...ring(e*.682,1.433,t),.05,.052,.052,7)
   if(i%2===0){
    const center=ring(x,1.46,t)
    b.tube('oak',rope,[ring(-x,1.46,t-1/28),center,ring(-x,1.46,t+1/28)],.031,5)
    d.tube('brass',iron,[ring(x*.67,1.48,t-.006),ring(x*.67,1.48,t+.006)],.065,6)
   }
  }
 }
}
function pressGang(b,fine,k,s,root,palette){
 const d=fine||b,beaters=[],z=k.half*.729,y=k.floorY+2.68
 for(const e of sides){
  const x=e*(k.width(.729)+.622),m=b.at(x,y,z),a=d.at(x,y,z)
  warDrum(m,a)
  const pair=new Mason()
  for(const u of sides){
   const t=.729+u*1.78/k.half
   const step=k.outer(e,t,k.wall(t)-.58,.1)
   const top=[x,y+2.12,z+u*1.85]
   strut(b,d,tar,step,top,.249)
   strut(b,d,oak,step,[x,y-.86,z-u*1.03],.159)
   m.tube('oak',rope,[[0,2.02,u*1.845],[0,.91,u*1.08]],.073,7)
   const head=[0,3.87,u*2.4]
   m.tube('brass',brass,[[0,1.93,u*1.83],[0,2.74,u*1.97],[0,3.44,u*2.12],head],t=>.279*(1-t*t)+.018,9)
   for(let j=0;j<5;j++)a.tube('oak',rope,[[0,1.73+j*.057,u*1.84],[0,1.78+j*.057,u*1.84]],.19,9)
   const arm=pair.at(0,0,u*1.638)
   m.beam('brass',iron,[-e*.24,-1.13,u*1.638],[e*.83,-1.13,u*1.638],.155)
   arm.tube('oak',oak,[[0,0,0],[0,1.13,-u*1.08]],.077,8)
   arm.round('oak',tar,0,1.13,-u*1.08,.185,.171,.171,10)
  }
  strut(m,a,tar,[0,1.95,-1.94],[0,1.95,1.94],.268)
  strut(m,a,oak,[0,-1.47,-1.94],[0,-1.47,1.94],.275)
  // Knotted diamond net between the lower stretcher and the wale.
  const knot=(i,j)=>[-e*.73*j,-1.47-2.03*j,1.77*i]
  for(let i=-6;i<6;i++){
   const path=arc(8,t=>knot((i+(Math.round(t*8)%2?.5:0))/6,t))
   a.tube('oak',rope,path,.021,5)
   a.tube('oak',rope,arc(8,t=>knot((i+1-(Math.round(t*8)%2?.5:0))/6,t)),.021,5)
  }
  const arms=pair.finish(palette)
  arms.position.set(x+e*.79,y-1.13,z)
  root.add(arms);beaters.push(arms)
 }
 return (ship,t,far)=>{
  for(const arms of beaters){
   arms.visible=far<110
   if(arms.visible)arms.rotation.z=-Math.sign(arms.position.x)*(ship.lost?.22:.16+.16*sin(t*(ship.aimAt>t?18:7)))
  }
 }
}

function pressCloth(g,badge){
 g.save()
 g.fillStyle='#73151c';g.fillRect(0,0,512,512)
 g.fillStyle='#301922'
 for(const y of [0,423])g.fillRect(0,y,512,89)
 g.fillStyle='#dea655'
 for(const y of [12,75,431,492])g.fillRect(0,y,512,6)
 for(let x=0;x<512;x+=64){
  g.fill(new Path2D('M'+x+' 26l26 20-26 20-26-20ZM'+x+' 442l26 20-26 20-26-20Z'))
 }
 if(badge){
  g.translate(256,256)
  g.fillStyle='#ffdf99'
  for(const side of sides){
   g.save();g.scale(side,1);g.rotate(.67)
   g.fillRect(-11,-153,22,321)
   g.fill(new Path2D('M-62 -135L32 -152Q69 -179 76 -206Q105 -146 90 -69Q33 -120 -62 -108Z'))
   g.restore()
  }
  g.beginPath();g.arc(0,0,66,0,tau);g.fill()
  g.fillStyle='#471321';g.fill(new Path2D('M-46 -27L-17 -6 0 -37 17 -6 46 -27 33 23H-33ZM-31 29H31V37H-31Z'))
 }
 g.restore()
}

// The Snip. The two arms of the line cutter pivot on the same pin.
// Only the small chain weights move, so the swept blades stay in the
// regular hull batch all the way to the horizon.
function snip(b,fine,k,s,root,palette){
 const d=fine||b,drop=new Mason(),z=k.half*.874,y=k.floorY+2.56
 for(const e of sides){
  const x=e*(k.width(.874)+.22),m=b.at(x,y,z),a=d.at(x,y,z)
  for(const side of sides){
   const t=.874+side*.103
   const step=k.outer(e,t,k.wall(t)-.36,.06)
   strut(b,d,tar,step,[x,y,z],.158)
   const ring=arc(20,t=>[side*.102,-1.49+.683*cos(t*tau),side*(.69+.45*sin(t*tau))])
   m.tube('brass',brass,ring,.094,8)
   const base=[side*.102,-.91,side*.49]
   m.beam('brass',brass,base,[side*.102,.39,-side*.25],.201,.254)
   const edge=t=>[side*.102,3.85*t,-side*t*(1.52+.5*t*t)]
   const back=t=>add(edge(t),[0,.05,-side*(1-t)*(.42+.56*t)])
   for(let i=0;i<12;i++){
    const p=i/12,q=(i+1)/12
    const face=[edge(p),edge(q),back(q),back(p)]
    m.face('brass',0x537075,...face)
    m.face('brass',0x537075,...face.reverse())
   }
   m.tube('brass',0xe7f1ed,arc(12,edge),t=>.086*(1-t)+.01,7)
   m.tube('brass',iron,arc(12,back),t=>.1*(1-t*t)+.008,7)
   for(const j of [1,2,3,4])a.round('brass',brass,...mix(edge(j/10),back(j/10),.63),.072,.056,.056,7)
   const cleat=k.outer(e,t,k.wall(t),.05)
   a.tube('oak',rope,[cleat,[x,y-1.49,z+side*.85],[x+side*.102,y-.94,z+side*.59]],.039,6)
  }
  m.tube('brass',brass,[[-.344,0,0],[.344,0,0]],.337,14)
  for(const f of sides)m.round('brass',iron,f*.343,0,0,.093,.24,.24,13)
  // The clerk of the rig keeps spare twine on a bronze pin by the ratlines.
  const pin=k.outer(e,.666,k.wall(.666),.02),reel=d.at(...pin)
  lathe(reel,'brass',brass,0,0,0,[[.114,-.14],[.102,.076],[.211,.109],[.223,.153],[.063,.17],[.063,.69],[.22,.72],[.205,.789],[0,.79]],13)
  for(let i=0;i<13;i++)lathe(reel,'oak',i%4?red:bone,0,.17+.042*i,0,[[.176,0],[.191,.02],[.176,.042]],12)
  strut(m,a,tar,[0,-.62,0],[e*.92,-.62,0],.122)
  const chain=drop.at(x+e*.86,0,0)
  links(chain,0,10,.068)
  chain.round('brass',iron,0,-1.94,0,.251,.251,.251,11)
  chain.tube('brass',brass,arc(15,t=>[.242*cos(t*tau),-1.94,.242*sin(t*tau)]),.032,6)
 }
 const shot=drop.finish(palette)
 shot.position.set(0,y-.62,z);root.add(shot)
 return (ship,t,far)=>{
  shot.visible=far<110
  if(shot.visible)shot.rotation.x=ship.aimAt>t?-.68:.147*sin(t*2.4)-root.rotation.x
 }
}

function snipCloth(g,badge){
 g.save()
 g.fillStyle='#103c43';g.fillRect(0,0,512,512)
 g.fillStyle='#bf5531';g.fill(new Path2D('M-8 346L530 96V160L-8 410Z'))
 g.strokeStyle='#ffe5a7';g.lineWidth=5
 g.setLineDash([12,9])
 for(const y of [361,395])g.stroke(new Path2D('M-8 '+y+'l538 -250'))
 if(badge){
  g.translate(256,300)
  g.fillStyle=g.strokeStyle;g.setLineDash([]);g.lineWidth=17
  for(const e of sides){
   g.save();g.scale(e,1)
   g.beginPath();g.ellipse(55,83,38,52,-.39,0,tau);g.stroke()
   g.fill(new Path2D('M24 62L54 42 -96 -224Q-130 -154 24 62Z'))
   g.restore()
  }
  g.beginPath();g.arc(0,-22,10,0,tau);g.fillStyle='#253e42';g.fill()
 }
 g.restore()
}

export const patrols={
 gate:{yard:lockGate,cloth:lockCloth},
 press:{yard:pressGang,cloth:pressCloth},
 snip:{yard:snip,cloth:snipCloth}
}
