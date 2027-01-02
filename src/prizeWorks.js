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

export const patrols={gate:{yard:lockGate,cloth:lockCloth}}
