// Fit to the outside of the rail. The hinges are clear of cargo, gun
// crews and the swept path of the oars even on the smallest craft.
import {fightingRail,galleryRise} from './shipCarving.js'
import {burning} from './flames.js'
import {Mason} from './portsMason.js'
import {lathe,slab} from './timbers.js'
import {liveries} from '../shared/navy.js'
import {rigged,seaPrizes} from '../shared/seaPrizes.js'
const tar=0x251d23,brass=0xe3ab4f,red=0x943629,bone=0xffde8a,iron=0x49464f
const {PI,sin,cos}=Math
function loop(b,x,y,z,r,t,metal=brass){
 b.tube('brass',metal,Array.from({length:25},(_,i)=>[x,y+r*cos(i*PI/12),z+r*sin(i*PI/12)]),t,8)
}
export function cage(b,x=0,y=0,z=0){
 const m=b.at(x,y,z)
 lathe(m,'brass',tar,0,0,0,[[.18,0],[.31,.08],[.32,.14],[.24,.2],[.24,.79],[.36,.85],[.36,.89],[.14,1.09],[.07,1.17]],12)
 lathe(m,'glass',bone,0,0,0,[[.252,.2],[.272,.38],[.25,.79]],12)
 for(let i=0;i<8;i++){
  const u=.28*sin(i*PI/4),v=.28*cos(i*PI/4)
  m.beam('brass',brass,[u,.16,v],[u,.82,v],.033)
 }
 for(const h of [.16,.5,.81])lathe(m,'brass',brass,0,h,0,[[.29,0],[.29,.035]],12)
 loop(m,0,1.22,0,.12,.024)
 for(const sign of [-1,1]){
  const w=m.at(0,.2,sign*.29,sign*.52)
  w.box('oak',red,.2,.3,0,.39,.62,.04)
  for(const j of [.08,.51])w.box('brass',brass,.2,j,0,.42,.052,.057)
 }
}
export function bellFloat(m){
 lathe(m,'oak',red,0,0,0,[[.27,-.17],[.43,.04],[.44,.18],[.36,.32],[.001,.33]],16)
 for(const h of [.04,.2])lathe(m,'brass',brass,0,h,0,[[.445,0],[.444,.035]],16)
 for(const e of [-1,1])m.beam('oak',tar,[e*.32,.2,0],[e*.32,1.14,0],.078)
 m.beam('brass',brass,[-.42,1.15,0],[.42,1.15,0],.068)
 lathe(m,'brass',brass,0,.53,0,[[.28,0],[.28,.05],[.17,.19],[.14,.37],[.05,.45],[.04,.62]],16)
 lathe(m,'brass',tar,0,.42,0,[[.01,0],[.065,.06],[.015,.2]],10)
}
function shears(m){
 m.beam('oak',tar,[0,-.5,0],[0,1.32,0],.115)
 for(const s of [-1,1]){
  const z=s*.046
  loop(m,z,.36,s*.28,.188,.05)
  m.beam('brass',brass,[z,.48,s*.2],[z,1.23,-s*.13],.092)
  slab(m,'brass',bone,[[z,1.13,0],[z,2.08,-s*.69],[z,1.62,-s*.563],[z,1.12,-s*.18]],.072)
  m.beam('brass',iron,[z,1.12,-s*.17],[z,1.62,-s*.55],.063)
 }
 m.beam('brass',brass,[-.17,.95,0],[.17,.95,0],.17)
}
export function mount(s,k,sign){
 const t=sign*.87,castle=fightingRail(s,k,sign),gallery=galleryRise(s.hull,t)
 // The lit gallery flares out over the gun deck and stands higher aft.
 const rim=Math.max(castle,gallery-.28),over=gallery?.68:castle?.32:0
 const q=Math.min(1.24,.38+k.half*.066)
 return {x:sign*(k.width(t)+over+.31*q),y:k.sheer(t)+k.wall(t)+rim+.32*q,z:t*k.half,q}
}
// Stitched, forked signal flags and a suspended brass weighing beam.
// Both the trophy and its parent use the same profile at different scales.
export function colours(b,h,cloth){
 b.beam('oak',tar,[0,0,0],[0,h,0],h*.034)
 for(const f of [.54,.94,1])b.box('brass',brass,0,h*f,0,h*.054,h*.023,h*.054)
 for(let i=0;i<12;i++){
  const point=(u,v)=>[sin(u*9)*.058*h,(.94-v*.35+u*.07)*h,(u*.74-Math.abs(.5-Math.abs(v-.5))*Math.max(0,u-.45)*.68)*h]
  for(let j=0;j<4;j++){
   const face=[point(i/12,j/4),point(i/12,(j+1)/4),point((i+1)/12,(j+1)/4),point((i+1)/12,j/4)]
   const dye=i===2||i===3?bone:i===1||i===4?brass:cloth
   b.face('plain',dye,...face);b.face('plain',dye,...face.reverse())
  }
 }
}
function balance(b,r){
 const p=(x,y,z)=>[x*r,y*r,z*r]
 b.beam('brass',brass,p(0,0,0),p(0,1.69,0),r*.08)
 loop(b,0,1.7*r,0,.14*r,.04*r)
 for(const side of [-1,1]){
  const y=1.39+side*.15
  b.beam('brass',brass,p(0,1.39,0),p(0,y,side),r*.095)
  for(let i=0;i<3;i++){
   const a=2*PI*i/3
   b.beam('brass',iron,p(0,y,side),p(.336*sin(a),y-.68,side+.336*cos(a)),r*.025)
  }
  lathe(b,'brass',brass,0,(y-.84)*r,side*r,[[.01,0],[.21,.04],[.34,.16],[.36,.2],[.31,.21],[.01,.035]].map(([x,h])=>[x*r,h*r]),16)
 }
}
export function prizeRig(b,k,s,lights,root,palette){
 const {half,width,sheer}=k
 for(const sign of [-1,1]){
  const bow=sign<0
  const key=s.relics?.[bow?'bow':'stern']
  if(!seaPrizes[key]||!rigged(s,key))continue
  const {x,y,z,q}=mount(s,k,sign)
  const m=new Mason()
  for(const h of [-.49,-.32])m.beam('brass',brass,[0,h,0],[-sign*.48,h,0],.096)
  if(key==='raid')colours(m,1.94,red)
  else if(key==='assize')balance(m,.94)
  else if(bow){
   m.beam('oak',tar,[0,-.5,0],[0,1.87,0],.11)
   m.beam('brass',brass,[0,1.85,.19],[0,1.85,-.94],.093)
   m.beam('brass',brass,[0,1.42,0],[0,1.84,-.42],.073)
   cage(m,0,.52,-.72)
   lights.push(['halo',x,y+q,z-.72*q,2.8])
  }else shears(m)
  const piece=m.finish(palette)
  piece.name=seaPrizes[key].name
  piece.position.set(x,y,z);piece.scale.setScalar(q);root.add(piece)
 }
 if(s.hunt==='raid'){
  for(const sign of [-1,1]){
   const x=sign*width(sign*.85),z=sign*half*.85,h=sign<0?13:17
   b.beam('oak',tar,[x,sheer(sign*.85),z],[0,h*.64,z+sign*3],.34)
   const colour=parseInt(liveries[s.ruse?.paint||'human'][1].slice(1),16)
   colours(b.at(x,sheer(sign*.85),z,sign<0?PI:0),h,sign<0?red:colour)
  }
 }
 if(s.hunt==='assize'){
  if(s.post)colours(b.at(0,5,half),10,s.post===1?red:bone)
  else{
   for(const side of [-1,1]){
    const x=side*width(.82)
    b.beam('oak',tar,[x,sheer(.82),half*.82],[0,14,half],.59)
    b.beam('brass',brass,[x,7,half*.82],[0,17,half],.21)
   }
   balance(b.at(0,11,half),8.4)
  }
 }
 if(s.hunt==='night'){
  // The sweep of the stolen lamplighter's yard runs fore and aft.
  // Three copper cages at different heights hang beyond the stern.
  const z=half*.78,shutters=[]
  for(const e of [-1,1]){
   const x=e*width(.78)
   b.beam('oak',tar,[x,sheer(.78),z],[e*.32,10,z+2.4],.26)
   b.beam('plain',iron,[x,sheer(.61),half*.61],[e*.32,10,z+2.4],.08)
   b.beam('brass',brass,[x,sheer(.78),z],[e*.33,7,z+1.56],.08)
  }
  b.beam('oak',red,[0,8,z-.8],[0,13,z+10],.38)
  b.beam('oak',tar,[0,6,z+1.4],[0,11.8,z+7.5],.24)
  for(let i=0;i<3;i++){
   const u=z+4.96+2.29*i,y=4.98-i*.58
   b.beam('plain',tar,[0,y+1.93,u],[0,10.68+i*1.06,u],.077)
   const frame=new Mason()
   cage(frame)
   const lamp=frame.finish(palette)
   lamp.position.set(0,y,u);lamp.scale.setScalar(1.55);root.add(lamp)
   lights.push(['halo',0,y+.8,u,4.5],['wick',0,y+.44,u,.22,.5])
   shutters.push(['halo',0,y+.8,u,7],['wick',0,y+.44,u,.48,.86])
  }
  const glow=burning(shutters)
  root.add(glow)
  return (ship,t)=>{glow.visible=!!ship.ruse&&ship.unlit&&ship.aimAt>t}
 }
 if(s.hunt!=='tongs')return
 // The paired hooked davits of the turnkey's three prison ships.
 const tall=s.post?6.6:10.5,z=-half*.76
 for(const e of [-1,1]){
  const x=e*width(-.76),m=b.at(x,sheer(-.76),z)
  const curve=[[0,0,0],[0,tall*.52,-1],[0,tall*.89,-3],[0,tall,-4.7],[0,tall,-6],[0,tall-.87,-7],[0,tall-2,-7],[0,tall-2.68,-6],[0,tall-2.66,-5.3]]
  m.tube('plain',tar,curve,t=>.61-.54*t*t,10)
  m.tube('brass',brass,curve.map(([a,y,d])=>[a+e*.52,y,d]),t=>.092*(1-t)+.016,8)
  for(let j=1;j<=4;j++){
   const h=tall*j*.12
   m.box('brass',j===2?red:brass,0,h,-j*.23,1.22,.25,1.26)
  }
  m.beam('oak',tar,[0,.18,2.37],[0,tall*.77,-2.4],.38)
 }
 const y=sheer(-.76)+tall
 b.beam('brass',iron,[-width(-.76),y,-half*.76-5],[width(-.76),y,-half*.76-5],.28)
 if(s.post!==2){
  const u=z-5,m=new Mason()
  loop(m,0,y-1.02,u,.61,.136)
  m.beam('brass',brass,[0,y,u],[0,y-.44,u],.106)
  m.beam('brass',brass,[0,y-1.61,u],[0,y-3.92,u],.29)
  for(const d of [0,.4])m.beam('brass',brass,[0,y-3.31-d,u],[0,y-3.31-d,u-.76],.22)
  const cord=new Mason()
  cord.beam('plain',tar,[0,0,0],[0,-1,0],.084)
  const rope=cord.finish(palette)
  rope.position.set(0,y,u);root.add(rope)
  const key=m.finish(palette)
  root.add(key)
  return (ship,t)=>{
   const chase=ship.ruse
   key.visible=(ship.post===1||!!chase?.spare)&&!chase?.stage
   rope.visible=false
   if(!chase){key.position.y=0;return}
   const left=(chase.openUntil||0)-t
   key.position.y=-2.25*Math.max(0,Math.min(1,8-left,left))
   if(key.visible&&key.position.y<-.01){rope.scale.y=-key.position.y;rope.visible=true}
  }
 }
}
