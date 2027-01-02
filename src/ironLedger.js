// The dwarf bank's strong-room is bolted through the beams between the
// partners. Pike still runs up the trader's colours on the after hoist.
import {Mason,sides,tau} from './portsMason.js'
import {lathe,slab,hash,band} from './timbers.js'
import {deckLoads} from '../shared/hullDeck.js'
import {liveries} from '../shared/navy.js'

const {cos,sin}=Math
const iron=0x363337,scale=0x505051,edge=0x84613c,bronze=0xc19355,tar=0x39251d
export const bankCourse={depth:.34,brace:.61}

function wheel(m){
 // A screw shank through the hub. Opposed locking bars run into the jambs.
 const boss=(z,r,d,c)=>m.tube('brass',c,[[0,0,z],[0,0,z+d]],r,24)
 for(const e of sides){
  const y=e*.143
  m.beam('brass',edge,[0,y,0],[e*.69,y,0],.067,.055)
  for(const x of [.29,.58])m.beam('brass',scale,[e*x,y-.085,.02],[e*x,y+.085,.02],.081,.084)
 }
 boss(0,.22,.046,iron);boss(.04,.15,.051,bronze);boss(.09,.089,.163,iron);boss(.25,.098,.038,bronze)
 const p=(i,r,z)=>[r*cos(i*tau),r*sin(i*tau),z]
 m.tube('brass',bronze,Array.from({length:49},(_,i)=>p(i/48,.374,.226)),.032,10)
 for(let i=0;i<6;i++){
  const a=i/6
  m.tube('brass',iron,[p(a,.066,.21),p(a,.37,.225)],t=>.036-.016*t,8)
  m.tube('brass',edge,[p(a,.335,.224),p(a,.398,.224)],.044,9)
 }
 m.tube('oak',tar,[[.372,0,.22],[.372,0,.365],[.372,0,.41]],t=>.032+.011*sin(t*3),10)
}

function vault(b,fine,k,s,lights){
 const {y,z,w,d,h}=deckLoads(s).find(o=>o.kind==='vault')
 const m=b.at(0,y,z),f=fine.at(0,y,z)
 for(const e of sides){
  const side=m.at(e*(w-.055),0,0,e*tau/4),face=m.at(0,0,e*(d-.04),e<0?tau/2:0)
  for(const [a,r] of [[side,d],[face,w]]){
   for(let j=0;j<4;j++){
    const low=j*.57,high=low+.565
    slab(a,'brass',j%2?0x504948:0x484545,[[-r,low,0],[r,low,0],[r,high,0],[-r,high,0]],.073)
   }
   for(const x of [r-.09,.08-r]){
    a.beam('brass',iron,[x,0,0],[x,2.31,0],.133,.078)
    for(let i=0;i<10;i++)a.tube('brass',i%4?edge:bronze,[[x,.14+i*.22,.037],[x,.14+i*.22,.061]],.032,7)
   }
   for(const v of [.09,2.22])a.beam('oak',tar,[-r,v,-.02],[r,v,-.02],.156,.146)
  }
  // The lamps are behind deep bull's eyes and iron guards.
  const eye=side.at(.2,1.67,.01)
  for(const [r,c,a,b] of [[.308,iron,0,.08],[.255,edge,.08,.117],[.213,iron,.117,.143]]){
   eye.tube('brass',c,[[0,0,a],[0,0,b]],r,28)
   band(eye,'brass',28,(i,v)=>{
    const u=tau*i/28,x=sin(u)*(r-v*.059),y=cos(u)*(r-v*.059)
    return [[x,y,b],[0,0,1],x,y,c]
   })
  }
  for(const [material,r,z,bulge] of [['fire',.198,.141,0],['glass',.212,.143,.038]]){
   band(eye,material,32,(i,v)=>{
    const a=tau*i/32,x=sin(a)*v,y=cos(a)*v
    return [[r*x,r*y,z+bulge*(1-v)],[x*.36,y*.36,1],x,y,material==='glass'?0xffd892:0xffb851,1-v*.32]
   })
  }
  for(let j=-1;j<2;j++)eye.tube('brass',iron,[[j*.113,-.231,.125],[j*.113,-.112,.192],[j*.113,.11,.192],[j*.113,.231,.125]],.018,7)
  lights.push(['halo',e*(w+.18),y+1.67,z-e*.2,1.51])
  side.beam('brass',iron,[-d,.48,.033],[d,.48,.033],.087,.07)
  for(let i=0;i<8;i++){
   const x=(i-3.5)*.24
   side.tube('brass',edge,[[x,.48,.06],[x,.48,.09]],.028,8)
  }
  // The weather cap sheds water over the corners.
  const roof=[[0,h,-d-.057],[0,h,d+.057],[e*(w+.022),2.31,d+.057],[e*(w+.022),2.31,-d-.057]]
  slab(m,'brass',scale,e>0?roof:roof.reverse(),.074)
  m.beam('brass',edge,[0,h-.07,d],[e*w,2.27,d],.102,.157)
  m.beam('brass',iron,[0,h-.07,-d],[e*w,2.27,-d],.102,.157)
  for(const v of sides){
   const end=[[0,h,v*d],[0,2.21,v*d],[e*w,2.21,v*d]]
   m.face('oak',tar,...(v===e?end:end.reverse()))
  }
 }
 const door=m.at(0,0,d+.02)
 door.box('brass',0x251f1b,0,1.14,0,1.31,2.03,.095)
 for(let j=0;j<8;j++)door.beam('oak',j%3?0x55352a:0x66412b,[(j-3.5)*.15,.2,.056],[(j-3.5)*.15,2.09,.056],.148,.073)
 for(const v of [.32,.61,1.72,1.98]){
  door.beam('brass',scale,[-.61,v,.11],[.64,v,.11],.09,.06)
  for(let i=-3;i<=3;i++)f.tube('brass',edge,[[i*.17,v,d+.155],[i*.17,v,d+.182]],.024,7)
  door.tube('brass',bronze,[[-.63,v-.085,.128],[-.63,v+.085,.128]],.054,12)
 }
 wheel(f.at(0,1.18,d+.13))

 // Riveted stovepipe with a gauze spark trap under a rain hood.
 const stack=m.at(-.36,0,-.52),top=10.8
 lathe(stack,'brass',iron,0,0,0,[[.48,2.24],[.47,2.59],[.35,2.91],[.33,3.17],[.32,top-.69],[.47,top-.48],[.46,top-.39]],28)
 for(let i=0;i<6;i++){
  const v=2.64+i*1.45
  lathe(stack,'brass',i%2?scale:edge,0,v,0,[[.325,0],[.37,.02],[.37,.114],[.322,.12]],24)
  for(let j=0;j<10;j++){
   const a=tau*j/10
   f.tube('brass',i%2?edge:iron,[[.36,.067,0],[.396,.067,0]].map(([x,y])=>[x*cos(a)-.36,y+v,x*sin(a)-.52]),.023,6)
  }
 }
 for(let i=0;i<16;i++){
  const a=tau*i/16,x=.415*sin(a),z=.415*cos(a)
  stack.beam('brass',iron,[x,top-.48,z],[x,top+.07,z],.037)
 }
 lathe(stack,'brass',0x2d2625,0,top,0,[[0,-.01],[.596,0],[.61,.068],[.15,.305],[0,.326]],32)
 for(const e of sides)m.tube('brass',iron,[[-.36,8.54,-.52],[e*.8,2.31,.94]],.024,6)
 lights.push(['smoke',-.36,y+top,z-.52,.72,4.4])
}

export function bankShip(b,fine,k,s,root,palette,lights){
 vault(b,fine,k,s,lights)
 // Independent courses follow the turn of the bilge below the ports.
 for(const e of sides)for(let i=0;i<23;i++){
  const a=-.826+i*.07,point=(u,v,p)=>k.skinAt(e,a+.0694*u,.638+.31*v,p)
  const c=[0x504640,0x414043,0x534c46,0x484445][Math.floor(4*hash(i,e))]
  for(let j=0;j<2;j++){
   const row=[point(j*.5,0,.117),point((j+1)*.5,0,.117),point((j+1)*.5,1,.117),point(j*.5,1,.117)]
   slab(b,'brass',c,e<0?row:row.reverse(),.049)
  }
  b.beam('brass',iron,point(.05,0,.128),point(.05,1,.128),.073,.054)
  for(const u of [.05,.94])for(const v of [.105,.5,.899])fine.tube('brass',u<.1?edge:iron,[point(u,v,.116),point(u,v,.179)],.03,6)
 }
 // The copied colours fall with the first shot through the hoist.
 const flag=new Mason(),paint=parseInt(liveries[s.ruse?.paint||'human'][1].slice(1),16)
 const z=k.half*.87,x=k.width(.87)-.1
 const staff=b.at(x,k.floorY,z)
 staff.tube('oak',tar,[[0,0,0],[0,7.23,1.37]],t=>.119-.066*t,12)
 for(const t of [.08,.26,.84,.987])staff.tube('brass',bronze,[[0,7.23*t,1.37*t],[0,7.23*t+.113,1.37*t+.02]],.132-.058*t,10)
 staff.tube('hemp',tar,[[0,.93,0],[0,7.1,1.54],[0,.31,.21]],.018,5)
 for(let j=0;j<32;j++){
  const p=(i,v)=>{const u=i/32;return [.085*sin(11*u)*u+.25*sin(u*5),7-v*1.44-.36*u,1.43+3.91*u-.29*v-.78*sin(v*tau/2)*u**4]}
  const q=[p(j,0),p(j,1),p(j+1,1),p(j+1,0)]
  for(const face of [q,[...q].reverse()])flag.face('canvas',j===3?bronze:paint,...face)
 }
 const pole=flag.finish(palette)
 pole.position.set(x,k.floorY,z);root.add(pole)
 return (ship,t)=>{
  pole.visible=!ship.ruse?.stage&&!ship.ruse?.broken&&ship.hp>0
  pole.rotation.y=.053*sin(t*1.6)-root.rotation.z*.12
  pole.position.x=x-1.3*sin(pole.rotation.y)
 }
}

export function bankCloth(g,badge){
 g.fillStyle='#162c32';g.fillRect(0,0,512,512)
 g.fillStyle='#bf8747'
 for(const x of [19,483])g.fillRect(x,0,10,512)
 if(!badge)return
 // A book under lock. The two halves leave the spine in shadow.
 g.fillStyle='#e4bb78'
 for(const e of sides){
  g.save();g.translate(256,267);g.scale(e,1)
  g.fill(new Path2D('M8 -44 Q64 -81 153 -60 V113 Q73 91 8 128 Z M8 142 Q63 107 167 130 L167 145 Q68 125 8 157Z'))
  g.restore()
 }
 g.strokeStyle='#e4bb78';g.lineWidth=23
 g.stroke(new Path2D('M199 225V165C199 86 313 86 313 165V225'))
 g.fillStyle='#162c32';g.beginPath();g.arc(256,287,31,0,tau);g.fill()
 g.fillRect(242,304,28,48)
}
