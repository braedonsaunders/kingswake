// Crow's fighting tops and yards still use the frigate's running rigging.
// Rake aft, with room to work the swivels even under the lower course.
import {Mason} from './portsMason.js'
import {gunAt} from '../shared/navy.js'
import {lathe,band,hash} from './timbers.js'
const {sin,cos,PI}=Math
const wrought=0x443936,tar=0x2e2420,copper=0xa36746
export function crowSpar(q,i){
 q.height=[21.6,26.4,17.4][i]
 q.head=q.height*.906
 q.fall=q.head-(i===2?7.6:5.6)
 q.width*=1.09
 q.r*=1.08
}

// Four cuts of the plain canvas share the existing map. Re-use its
// weathered undercloth but give each cut its own repairs and rents.
export function crowCloth(g,badge,random){
 const n=badge?1:2,side=g.canvas.width/n
 const bolt=document.createElement('canvas')
 bolt.width=bolt.height=side
 bolt.getContext('2d').drawImage(g.canvas,0,0,side,side)
 for(let p=0;p<n*n;p++){
  g.save();g.setTransform(side/512,0,0,side/512,(p%2)*side,Math.floor(p/2)*side)
  g.beginPath();g.rect(0,0,512,512);g.clip()
  g.drawImage(bolt,0,0,512,512)
  if(badge){
   // The wing tips are three strips of a captured ensign.
   g.save();g.globalCompositeOperation='screen'
   g.fillStyle='#921b13'
   g.beginPath();g.moveTo(237,250)
   for(const [x,y] of [[139,192],[39,81],[78,167],[36,143],[95,218],[54,199],[129,258],[92,252],[180,291],[219,294],[170,356],[225,345],[251,311],[311,300],[332,313],[327,289],[298,272],[357,255],[431,185],[386,213],[455,119],[411,157],[458,50],[365,174],[283,217]])g.lineTo(x,y)
   g.closePath();g.fill()
   g.globalAlpha=.74;g.lineWidth=1.2;g.setLineDash([2,2]);g.strokeStyle='#da925d';g.stroke()
   g.restore()
  }
  const repairs=badge?[[392,338,84,118,-.06],[44,321,70,121,.05],[91,270,37,83,-.09]]:[
   [[22,52,87,58,.04],[428,378,65,80,-.11]],[[333,28,84,95,.12],[48,292,59,70,.12]],
   [[49,75,75,101,.06],[76,153,86,54,-.04],[297,376,75,91,-.14]],[[166,327,80,84,.04],[463,97,47,174,.01]]
  ][p]
  for(const [x,y,w,h,a] of repairs){
   g.save();g.translate(x,y);g.rotate(a)
   g.beginPath()
   for(const [x,y,u,v] of [[0,0,w,0],[w,0,0,h],[w,h,-w,0],[0,h,0,-h]]){
    const n=Math.ceil((w+h)*.18)
    for(let i=0;i<n;i++)g.lineTo(x+u*i/n+random()*3,y+v*i/n+random()*3)
   }
   g.closePath();g.lineWidth=4;g.strokeStyle='#110d0ca6';g.stroke()
   g.globalCompositeOperation='screen';g.fillStyle='#741408';g.fill()
   g.strokeStyle='#c97848a0';g.lineWidth=.88;g.stroke()
   g.setLineDash([2,1.6]);g.lineWidth=1.3
   for(const d of [4,8])g.strokeRect(d,d,w-2*d,h-2*d)
   g.clip();g.globalCompositeOperation='source-over'
   for(let i=0;i<h;i+=2){g.fillStyle=i%6?'#29090830':'#da895325';g.fillRect(0,i,w,.89)}
   for(let i=0;i<w;i+=3){g.fillStyle=i%9?'#ecae7833':'#180f0840';g.fillRect(i,0,.83,h)}
   g.restore()
  }
  for(let i=0;i<14;i++){
   const x=i%2?512:0,y=37+random()*423,w=(x?-1:1)*(4+random()**2*44)
   g.beginPath();g.moveTo(x,y-5)
   for(let j=1;j<=10;j++)g.lineTo(x+w*j*.1,y-5+j+4*random())
   for(let j=9;j>=0;j--)g.lineTo(x+w*j*.1,y+14-j+3*random())
   g.closePath()
   g.strokeStyle='#0e0908';g.lineWidth=5;g.stroke()
   g.strokeStyle='#a78061';g.lineWidth=2.2;g.stroke()
   g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.fill()
   g.globalCompositeOperation='source-over'
   for(let j=0;j<7;j++){
    const t=random()*.77
    g.beginPath();g.moveTo(x+w*t,y-3+10*t)
    g.lineTo(x+w*t+random()*3-1.5,y+1+random()*14)
    g.strokeStyle=j%3?'#534035':'#c1996c';g.lineWidth=.8+random();g.stroke()
   }
  }
  g.restore()
 }
}

// Stop the net to the rail at both ends of the waist. Keep the centre
// clear for the gangway, and the meshes above the port lids.
function rail(b,fine,k,side,a,end){
 const station=(u,v)=>{
  const t=a+(end-a)*u
  return [side*(k.width(t)-k.inward(k.wall(t))+.125*sin(PI*u)*sin(PI*v)),k.sheer(t)+k.wall(t)+.82*v-.055*sin(PI*u),k.half*t]
 }
 for(let i=0;i<=4;i++){
  const p=station(i/4,0),top=station(i/4,1)
  p[1]-=.28
  b.beam('oak',tar,p,top,.104,.13)
  const m=b.at(...top)
  m.beam('brass',wrought,[0,-.16,0],[0,.067,0],.124,.142)
  if(fine&&i%2){
   b.put('falconet',top[0],top[1]+.31,top[2],-side*(i===1?1.34:1.54),.87)
   lathe(m,'brass',copper,0,0,0,[[.074,.065],[.074,.086],[.052,.095],[.042,.124]],10)
  }
 }
 b.tube('oak',0x644330,Array.from({length:13},(_,i)=>station(i/12,1)),.063,8)
 if(!fine)return
 const n=a<0?20:12
 for(let i=-3;i<n;i++)for(const e of [-1,1]){
  const cord=[]
  for(let j=0;j<=4;j++)if(i+j>=0&&i+j<=n)cord.push(station((i+j)/n,e<0?1-j/4:j/4))
  fine.cord(cord,.013,0x886949,4)
 }
}

function link(m,i){
 m.tube('brass',i%3?wrought:0x6f4a36,Array.from({length:13},(_,j)=>[.04*cos(j*PI/6),.079*sin(j*PI/6),0]),.013,5)
}

export function crowGear(b,fine,k,root,palette,own){
 const tackle=new Mason()
 for(const side of [-1,1]){
  rail(b,fine,k,side,-.8,-.48)
  rail(b,fine,k,side,.34,.527)
  // Quarterdeck drums, axes fore and aft, taking the pull across two
  // knees. The chain leads out over the side to a hanging grapnel.
  const t=.815,x=side*(k.width(t)-.87),z=t*k.half
  const m=b.at(x,k.floorY,z,side*PI/2)
  for(const e of [-1,1]){
   m.beam('oak',0x593722,[e*.73,.09,-.54],[e*.73,.09,.64],.19,.18)
   m.beam('oak',tar,[e*.73,.11,.43],[e*.73,1.24,1.06],.16)
   m.beam('brass',wrought,[e*.73,1.2,1.05],[e*.73,1.48,1.05],.18)
   m.tube('brass',0x8d6149,[[e*.73,1.34,1.14],[e*.73,1.34,1.176]],.046,8)
   for(const d of [-.38,.34])lathe(m,'brass',copper,e*.73,.18,d,[[.04,0],[.04,.032],[0,.035]],6)
  }
  m.beam('oak',0x513427,[-.72,1.32,1.05],[.72,1.32,1.05],.15,.152)
  m.tube('brass',wrought,[[-.17,1.345,1.05],[.17,1.345,1.05]],.105,16)
  if(!fine)continue
  wear(fine,k,side)
  const near=fine.at(x,k.floorY,z,side*PI/2)
  // Five strokes to a prize on the outboard face of the cheek.
  for(let i=0;i<14;i++){
   const x=(i%5)*.047+Math.floor(i/5)*.29-.58
   near.beam('oak',0xcf9963,[x,1.261,1.132],[x+(i%5===4?-.22:.014),1.383,1.132],.012,.012)
  }
  m.put('windlass',0,.18,0,0,1.18)
  for(let i=-3;i<=3;i++){
   const u=i*.079
   near.tube('brass',i%2?wrought:0x684733,Array.from({length:21},(_,j)=>[u,.7+.27*cos(j*PI/10),.27*sin(j*PI/10)]),.045,6)
  }
  for(let i=0;i<12;i++){
   const a=i*.12
   const p=near.at(0,.94+.39*a-.06*sin(a*PI),.01+a*.89)
   p.tube('brass',wrought,Array.from({length:13},(_,j)=>{
    const u=.04*cos(j*PI/6),v=.079*sin(j*PI/6)
    return [i%2?u:0,.44*v+(i%2?0:u),.9*v-(i%2?0:.44*u)]
   }),.013,5)
  }
  const drop=tackle.at(x+side*1.19,0,0)
  for(let i=0;i<13;i++)link(drop.at(0,-i*.126,0,i%2*PI/2),i)
  for(let i=0;i<4;i++){
   const arm=drop.at(0,-1.54,0,i*PI/2+.32)
   arm.tube('brass',wrought,Array.from({length:17},(_,j)=>{
    const a=j*PI/17
    return [.17*(1-cos(a)),-.12-.33*sin(a),0]
   }),u=>.042*(1-u**4),8)
  }
  drop.tube('brass',wrought,[[0,-1.5,0],[0,-1.8,0]],.051,10)
 }
 if(!fine)return
 const hooks=tackle.finish(palette)
 hooks.position.set(0,k.floorY+1.45,.815*k.half)
 root.add(hooks)
 const ruby=palette.ruby=palette.glass.clone()
 own.push(ruby)
 ruby.emissive.setHex(0xff1a08)
 return (ship,t,far)=>{
  const lost=ship.ruse?.broken||ship.hp<k.hp*.18
  hooks.visible=hooks.matrixWorldAutoUpdate=far<110&&!lost
  if(hooks.visible){
   hooks.rotation.x=-root.rotation.x*.84+(ship.ruse?.stage===2?.22:.084)*sin(2.19*t)
  }
  ruby.emissiveIntensity=ship.unlit||lost?0:2.2+.26*sin(t*7)
 }
}

// A few captured shields still cover the net posts. Split oak, a beaten
// iron rim and the pale cuts where an axe has gone through the paint.
export function crowShield(m,r,seed){
 const at=(i,q,z)=>{
  const a=i*PI/16,d=r*q*(1-.068*Math.max(0,cos(a*3+seed))**32)
  return [cos(a)*d,sin(a)*d,z]
 }
 for(let i=0;i<32;i++){
  const body=seed%2?0x58352c:0x2a3436
  m.face('oak',body,at(i,.93,.024),at(i+1,.93,.024),[0,0,.08])
  m.face('oak',tar,at(i,1,-.05),at(i+1,1,-.05),at(i+1,1,.02),at(i,1,.02))
  m.face('brass',i%7?0x705340:0xb59065,at(i,1,.02),at(i+1,1,.02),at(i+1,.92,.029),at(i,.92,.029))
  m.face('brass',wrought,at(i,.27,.061),at(i+1,.27,.061),[0,0,.145])
  if(!(i%4))m.tube('brass',copper,[at(i,.82,.029),at(i,.82,.052)],.014,6)
 }
 for(let j=0;j<6;j++){
  const i=Math.floor(hash(seed,j)*32),z=hash(j,seed)
  m.face('oak',j%2?0xad8155:tar,at(i,.9,.034),at(i+.32,.9,.034),at(i+2,.56-.26*z,.067))
 }
}

// Scorch is deepest at the port sills. A little salt gathers at the
// lower wale and the old holes are plugged with shorter lengths of oak.
function wear(fine,k,side){
 for(let i=0;i<k.guns;i++){
  const z=gunAt(k.h,i)
  for(const sign of [-1,1]){
   band(fine,'oak',9,(j,e)=>{
    const h=j*.062+.385,u=z+sign*(.26+(e?.04+.13*hash(i,j):0))
    return [k.outer(side,u/k.half,h,.025),[side,0,0],u,h,e?0x272225:0x100c0b]
   })
  }
 }
 for(const z of side>0?[3.62,-6.4]:[-1.7,7.1]){
  const t=z/k.half
  const x=k.skinAt(side,t,.691,.062)
  const a=Math.atan((k.width(t+.01)-k.width(t-.01))/(k.half*.02))
  const m=fine.at(...x,side*(PI/2+a))
  for(let j=0;j<21;j++){
   const p=j=>{
    const q=j*2*PI/21,r=.21+.142*hash(j%21,z)
    return [r*cos(q),r*sin(q)*.83,.035]
   }
   m.face('oak',j%4?0x241914:0x573c2c,p(j),p(j+1),[0,0,.038])
  }
  for(let j=-1;j<=1;j++){
   const y=j*.132,w=.41+hash(z,j)*.3
   m.beam('oak',j?0x604332:0x846247,[-w,y-.024,.069],[w-.1,y+.024,.069],.124,.052)
   for(const e of [-1,1])m.tube('brass',wrought,[[e*(w-.18),y,.069],[e*(w-.18),y,.109]],.022,6)
  }
 }
 for(let i=0;i<135;i++){
  const z=hash(i,side)*1.24-.62,y=.607+.012*hash(i,8)
  const p=(t,u)=>k.skinAt(side,t,u,.054)
  const q=[p(z,y),p(z+.002+.009*hash(i,3),y),p(z+.001,y-.003-.011*hash(i,4))]
  fine.face('oak',i%3?0x655c50:0x908577,...(side>0?q:q.reverse()))
 }
}
