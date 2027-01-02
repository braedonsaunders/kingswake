// The birds fly from the clear side of each stage. Their baskets travel
// down the inside fall so the keeper can reach them from the after rail.
import {sides,tau} from './portsMason.js'
import {lathe,hash,ringed} from './timbers.js'
import {makeBird} from './wildfowl.js'
import {beast} from './beasts.js'
import {bump,PRI} from './streamQueue.js'
import {away} from './figures.js'
const {sin,cos,min,max,atan2,PI}=Math
const elm=0x805135,tar=0x372722,iron=0x464246,rope=0xa58055,white=0xe9dfc7

function mail(b){
 // Staves under two alternating courses of willow. Hide tubes keep
 // the messages dry on the climb.
 lathe(b,'oak',0x784721,0,0,0,[[.27,0],[.295,.1],[.345,.54],[.302,.54],[.25,.07],[0,.065]],16)
 for(let i=0;i<12;i++){
  const a=tau*i/12
  b.beam('oak',0xa87546,[.275*sin(a),0,.275*cos(a)],[.36*sin(a),.575,.36*cos(a)],.033)
 }
 for(let i=0;i<11;i++){
  const y=.075+.045*i
  b.tube('oak',i%3?0xaf8758:0x93653b,Array.from({length:37},(_,j)=>{
   const a=j*tau/36,r=.308+.053*i/10+.016*cos(6*a+i*PI)
   return [r*sin(a),y,r*cos(a)]
  }),.022,5)
 }
 for(const e of sides){
  const m=b.at(e*.126,.083,e*.066)
  lathe(m,'oak',e<0?tar:0x914726,0,0,0,[[.088,0],[.088,.55],[.101,.55],[.098,.644],[0,.644]],10)
  for(const h of [.47,.59])lathe(m,'brass',0xb38342,0,h,0,[[.103,0],[.105,.033]],10)
  b.tube('hemp',rope,[[e*.34,.45,0],[e*.27,.76,0],[0,1,0]],.022,6)
 }
}
function moult(f,x,y,z,i){
 // A loose vane with a broken tip. Alternate the pale down and dark bars.
 const m=f.at(x,y,z,hash(i)*tau),t=i%3?white:0x6e5a4c
 const p=(u,v)=>[.035*u*u+v*.035*max(0,sin(PI*u))**.68,.009+u*u*.024+Math.abs(v)*.008,u*.294]
 for(const e of sides)for(let j=0;j<7;j++){
  const a=j/7,c=(j+1)/7
  const row=[p(a,0),p(c,0),p(c,e),p(a,j===4?e*.27:e)]
  m.face('oak',t,...(e<0?row.reverse():row))
 }
 m.tube('oak',0xb29b7b,[p(-.12,0),p(0,0),p(.5,0),p(1,0)],.003,4)
}
function landing(b,f,e,w,d){
 for(const v of sides){
  const tip=[e*w*.9,-.14,v*d*.74]
  b.beam('oak',tar,[-e*.34,-.14,v*d*.74],tip,.178,.182)
  b.beam('oak',elm,[0,-1.52,v*.09],tip,.138)
  b.beam('brass',iron,[tip[0],-.256,tip[2]],[tip[0],.115,tip[2]],.074,.215)
 }
 for(let i=0;i<11;i++){
  const z=d*(i-5)/5.5,tip=w*(1-.133*(z/d)**4)
  b.beam('oak',i%2?0x935e3e:0x75452d,[-e*.36,0,z],[e*tip,0,z],.11,d*.176)
  if(i%2)continue
  const x=e*(tip-.09),l=.112+.39*hash(i,w)
  f.face('oak',0xdcd5bd,[x,.059,z-.04],[x-e*l,.059,z-.015],[x-e*l*.67,.059,z+.052],[x,.059,z+.074])
 }
 // Worn turf and white trails down the landing edge.
 b.beam('oak',tar,[e*w*.88,.103,-d],[e*w*.88,.103,d],.15,.135)
 for(let j=0;j<17;j++){
  const z=(hash(j,d)-.5)*1.95*d,x=e*w*.88
  f.tube('oak',j%3?0xd6ccb5:0x9e9076,[[x-e*.051,.153,z],[x,.185,z],[x+e*.08,.181,z+.016],[x+e*.081,.15-.115*hash(j,9),z+.026]],t=>.029-.024*t,5)
  if(j%3===0)moult(f,x*.64,.055,z*.82,j)
 }
}
function rook(b,f,k,e,roosts,lights){
 const t=e<0?.43:.79,z=k.half*t,x=(k.width(t)+.035)*e,y=k.sheer(t)+k.wall(t)
 const m=b.at(x,y,z),detail=f.at(x,y,z),h=e<0?15.5:20.2
 const stem=u=>[e*.098*u,u,u*.079]
 const line=Array.from({length:13},(_,i)=>stem(-1.33+(h+1.33)*i/12))
 m.tube('oak',elm,line,t=>.283-.166*t,16)
 for(const v of sides){
  const foot=[e*(k.width(t+v*.115)-Math.abs(x)),.02,v*k.half*.115]
  m.beam('oak',tar,foot,stem(3.44),.165)
  m.tube('hemp',tar,[foot,stem(h-1)],.038,7)
 }
 // Ratlines on twin rope falls above the inboard edge.
 const step=(v,d)=>[e*(.098*v-.28),v,.079*v+d]
 for(const v of sides)m.tube('hemp',tar,[step(0,.31*v),step(h-1,.31*v)],.031,6)
 for(let i=1;i*.39<h-1;i++)m.beam('oak',elm,step(i*.39,-.32),step(i*.39,.32),.045)
 for(const u of [-.71,0,.26,3.52,6.4,h-5.1,h-1,h-.17]){
  const r=.304-.16*(u+1)/h
  m.tube('brass',iron,[stem(u),stem(u+.14)],r,14)
  detail.tube('hemp',rope,ringed(stem(u+.16),[0,1,0],r-.018,.024,4),.022,6)
 }
 for(const [height,w,d] of [[3,1.62,.82],[h-5,2.09,1.08],[h-1.01,2.55,1.24]]){
  const p=stem(height),q=m.at(...p)
  landing(q,detail.at(...p),e,w,d)
  if(height>3)roosts.push([x+p[0]+e*w*.88,y+height+.18,z+p[2],e])
  if(height===3){
   const a=q.at(e*.62,0,0)
   a.tube('hemp',rope,[[0,-1.21,0],[0,-.04,0]],.026,6)
   mail(detail.at(p[0]+e*.62,height-2.21,p[2]))
  }
 }
 const top=stem(h)
 m.beam('oak',tar,[top[0],h,top[2]-1.65],[top[0],h,top[2]+1.65],.145)
 for(const v of sides){
  const a=m.at(top[0],h,top[2]+v*1.4)
  a.tube('hemp',rope,[[0,0,0],[0,-1.1,0],[e*.46,-1.96,.37]],.022,6)
  for(let j=0;j<16;j++){
   const p=(u,t)=>[e*(.36*u+.088*sin(9*u)),-u*1.86,t*.48*(1-u*.74)+u*.51]
   const row=[p(j/16,0),p(j/16,1),p((j+1)/16,1),p((j+1)/16,0)]
   a.face('canvas',j<3?white:0x903a24,...row);a.face('canvas',j<3?white:0x903a24,...row.reverse())
  }
 }
 lathe(m,'fire',0xffbd65,top[0],h,top[2],[[.13,0],[.127,.39]],12)
 lathe(m,'brass',iron,top[0],h+.39,top[2],[[.195,0],[.029,.124]],12)
 lights.push(['halo',x+top[0],y+h+.19,z+top[2],2.7])
}

// Leave in pairs. A hard downstroke clears the ledge, then bank into a
// climbing circuit outboard of both spars. Return to the perches out of sight.
export function roostFlight([x,y,z,e],u,t){
 const a=1-Math.exp(-u*1.32),r=5+min(1,u*.4)*6,theta=.62*u
 return {x:x+e*(a*5+r*(1-cos(theta))),y:y+a*(5.8+sin(t*.91))+.72*Math.sin(min(PI,u*4)),
  z:z-r*sin(theta),yaw:-e*atan2(6.6*(1-a)+r*.62*sin(theta),r*.62*cos(theta)),roll:e*a*.42}
}

// Request both poses when this particular hull enters the build queue.
// Nothing is fetched for a lake without the rookery in sight.
export function prepareRoost(){
 for(const kind of ['eagleperch','eaglefly']){
  beast(kind)
  bump('beast:'+kind,PRI.NEAR,false)
 }
}

export function rookery(b,fine,k,s,root,palette,lights,own){
 const roosts=[]
 for(const e of sides)rook(b,fine,k,e,roosts,lights)
 // The mortar sits in a braced bed outboard of the hold.
 const x=-k.width(0)-.56,y=k.sheer(0)
 const m=b.at(x,y,0)
 for(const v of sides){
  m.beam('oak',tar,[-.91,.26,v*.63],[.74,.26,v*.63],.28)
  m.beam('oak',elm,[-.81,.24,v*.63],[.58,-.91,v*.63],.22)
 }
 lathe(m,'brass',iron,0,.28,0,[[.79,0],[.8,.31],[.57,.67],[.51,1.66],[.648,1.78],[.64,1.98],[.438,1.98],[.4,.74],[0,.6]],32)
 for(const v of [.44,.86,1.3])lathe(m,'brass',0x946339,0,v,0,[[.77-v*.17,0],[.77-v*.17,.094]],28)
 for(let j=0;j<18;j++){
  const t=.62+.31*hash(j,2)
  moult(fine,(hash(j,3)-.5)*k.width(t)*1.55,k.floorY+.057,t*k.half,j)
 }
 const perch=beast('eagleperch'),flight=beast('eaglefly')
 const birds=roosts.map((p,i)=>{
  const bird=makeBird('eagle',{scale:1.14+.07*i})
  root.add(bird.group);own.push(bird)
  return bird
 })
 let launch,last
 return (ship,t,far)=>{
  const dt=min(.14,max(0,t-(last??t)))
  last=t
  if(far>370){launch=undefined;for(const bird of birds)bird.group.visible=false;return}
  if(t<launch)launch=undefined
  if(launch==null&&perch.ready&&flight.ready&&(far<78||ship.ruse?.stage||ship.hp<=0))launch=t

  for(const [i,bird] of birds.entries()){
   const u=max(0,t-(launch??t)-i*.26),[x,y,z,e]=roosts[i],{group,pose}=bird
   group.visible=true
   pose.air=u>0
   if(pose.air){
    const p=roostFlight(roosts[i],u,t)
    group.position.set(p.x,p.y,p.z);group.rotation.set(.38*Math.exp(-u),p.yaw,p.roll,'YXZ')
    pose.power=u<2?.94:.29+.27*sin(t*1.36+i)
   }else{
    group.position.set(x,y,z);group.rotation.set(0,-e*1.32,0)
    pose.turn=.67*sin(t*1.85+i*4);pose.nod=.21*sin(3*t+i)
   }
   // A bird may be at the eye while its ship is two mast lengths off.
   const a=group.matrixWorld.elements
   bird.draw(dt,away(a[12],a[13],a[14]))
  }
 }
}

export function roostCloth(g,badge){
 g.fillStyle='#673025';g.fillRect(0,0,512,512)
 g.fillStyle='#dfcb9e'
 for(const x of [15,486])g.fillRect(x,0,11,512)
 if(!badge)return
 g.save();g.translate(256,249)
 for(const e of sides){
  g.save();g.scale(e,1)
  g.fill(new Path2D('M0 42L54 -38L200 -138Q201 -95 122 -42L189 -66Q178 -26 104 -3L158 -15Q134 23 65 35L23 61L55 131L4 115L0 135Z'))
  g.restore()
 }
 g.fill(new Path2D('M-26 39L-24 -31 Q-4 -85 45 -50L17 -45L8 21Z'))
 g.restore()
}
