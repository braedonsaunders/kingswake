import {sign} from '../backwoods.js'
import {rankOf} from '../../shared/orders.js'
import {brass,iron} from '../portsMason.js'
const gold=0xf9af15,pine=0xac7042,tar=0x4c3021,white=0xffefb7,blue=0x185468
const sides=[-1,1]
// The same removable shop front fits over the slip's floating casks.
export function frontage(m){
 for(const x of [-2.4,2.4]){
  m.round('oak',tar,x,-.38,1.4,.1,3.2)
  m.round('brass',brass,x,2.8,1.4,.14,.31,.025)
  m.beam('oak',pine,[x,2.76,1.4],[x,3.25,-1.35],.14)
  m.lamp(x,2.43,1.63,1.25)
  for(let i=0;i<6;i++)m.box('oak',i%2?blue:0x276776,x*.82,.12+i*.18,1.36,1.12,.176,.11)
  m.box('oak',pine,x*.82,1.19,1.36,1.24,.09,.32)
 }
 for(let i=-5;i<=5;i++){
  const x=i*.48,colour=i%2?gold:white
  m.face('canvas',colour,[x-.24,3.36,-1.46],[x-.24,2.76,1.55],[x+.24,2.76,1.55],[x+.24,3.36,-1.46],.6)
  m.box('canvas',colour,x,2.46,1.54,.48,.32,.036)
  m.face('canvas',colour,[x-.24,2.48,1.56],[x,2.26,1.56],[x+.24,2.48,1.56],null,.6)
 }
 m.box('oak',tar,0,2.59,1.48,5.26,.13,.12)
}
function onion(m){
 m.round('plain',0xc75e36,0,0,0,.18,.38,.29)
 m.round('plain',0xf07d4f,0,.36,0,.32,.087)
 m.round('plain',tar,0,.44,0,.28,.009)
 m.round('plain',0xe1ae68,0,.45,0,.16,.12,.058)
 for(let i=0;i<7;i++)m.at(0,.56,0,i*2.4).tube('plain',i%2?0x578621:0x7eab32,[[0,0,0],[0,.24,.06],[0,.31+i*.05,.17]],.024)
}
// The assayer strikes one, two or three bars below the shoulder.
// The iron eye swings on a pin. Only the rim and foot polish up in use.
function weight(m,i,h){
 const body=[0x996132,0xc2853c,0xa87233][i],worn=0xe6b55a
 m.facets('brass',0x623b23,0,0,0,.122,.02,.136,12)
 m.facets('brass',worn,0,.02,0,.136,.012,.133,12)
 m.facets('brass',body,0,.032,0,.133,h-.057,.112,12)
 m.facets('brass',worn,0,h-.025,0,.112,.025,.082,12)
 m.box('plain',iron,0,h,0,.052,.052,.053)
 const eye=Array.from({length:21},(_,j)=>{
  const a=Math.PI*j/10
  return [.067*Math.sin(a),h+.094-.067*Math.cos(a),.017*Math.cos(a)*(i-1)]
 })
 m.tube('brass',worn,eye,.015,7)
 for(let j=0;j<=i;j++){
  const x=(j-i/2)*.036
  m.beam('plain',0x43271a,[x,h*.5-.028,.123],[x,h*.5+.026,.116],.018,.012)
  m.box('brass',worn,x,h*.5-.03,.125,.017,.008,.006)
 }
 for(let j=0;j<6;j++){
  const a=m.at(0,0,0,Math.sin(j*3.7+i)*1.37)
  a.box('plain',tar,0,.017,.134,.008+.006*(j%3),.014,.003)
 }
}
export function balance(kit){
 const {site,b,ground,moving}=kit
 if(!moving)return
 const water=-site.y,roof=moving(frontage,0,ground(0,4),4)
 // The weighing house keeps its own scales even when the awning goes to sea.
 const lintel=2.54
 sign(kit,'LOW WATER',{x:0,y:lintel,z:3.65,w:2.52,h:.41,border:true,lit:true,wood:['#22515b','#13353f']})
 for(const f of sides){
  b.beam('oak',tar,[f*.93,lintel+.16,3.59],[f*1.42,lintel+.51,2.43],.09)
  b.box('brass',gold,f*1.29,lintel-.21,3.65,.054,.42,.078)
 }
 // The counters have feet on the slope. One sells net twine, the other
 // keeps the brass weights, from a handful of salt to a sack of meal.
 const counter=moving(m=>{
  for(const f of sides){
   const a=m.at(f*1.97,0,1.36)
   for(const u of [-.46,.46]){
    a.box('oak',tar,u,-.86,0,.13,2.08,.16)
    for(const h of [.13,1.07])a.box('brass',gold,u,h,.09,.144,.053,.041)
   }
   a.box('oak',pine,0,.06,.02,1.11,.1,.24)
   a.beam('oak',pine,[-.41,.18,.1],[.41,1.05,.1],.078)
   for(let i=0;i<3;i++){
    const x=(i-1)*.31,h=.14+i*.059
    if(f<0)weight(a.at(x,1.28,0,.42-i*.14),i,h)
    else{
     a.round('canvas',[white,blue,gold][i],x,1.28,0,.127,h,.106,10)
     a.round('oak',pine,x,1.28+h,0,.136,.047)
    }
   }
  }
 },0,ground(0,4),4)
 const axle=moving(m=>{
  for(const z of [-1.86,1.86]){
   m.box('oak',tar,0,-.16,z,13.2,.36,.28)
   m.box('oak',gold,0,.12,z,13.32,.09,.32)
   for(const side of sides){
    m.beam('oak',pine,[side*5,0,z],[0,1.32,z],.18)
    for(let i=1;i<=5;i++)m.box('brass',brass,side*i,-.08,z,.065,.2,.31)
   }
  }
  m.box('oak',blue,0,1.16,0,.38,.33,4.7)
  m.round('brass',brass,0,1.48,0,.38,.93,.076)
 },0,water+6.05,22)
 // Two yellow swallowtails make the gap under the balance visible from the lake.
 for(const side of sides){
  const m=b.at(side*2.32,water,23.86)
  m.round('oak',pine,0,3.88,0,.12,4.8,.078)
  m.round('brass',gold,0,8.68,0,.15,.26,.058)
  m.lamp(0,4.02,.24,1.4)
  const flag=m.at(0,8.44,0,side<0?Math.PI:0)
  for(let i=0;i<8;i++){
   const at=(j,y)=>[j*.48,y+.13*Math.sin(j*.83)-j*.046,.26*Math.sin(j*1.22)]
   for(const f of [-1,1]){
    const inner=j=>j<5?0:(j-5)*.225
    flag.face('flag',i===1?blue:i===2?white:gold,at(i,.77*f),at(i+1,.77*f),at(i+1,inner(i+1)*f),at(i,inner(i)*f))
   }
  }
 }
 const pans=[]
 for(const side of sides){
  const x=side*5.88
  for(const z of [20.14,23.86]){
   b.round('oak',tar,side*2.32,water-5,z,.18,9.12)
   b.beam('oak',pine,[side*2.32,water+3.65,z],[0,water+6,z],.29)
   b.box('plain',iron,side*2.32,water+3.32,z,.42,.23,.42)
  }
  pans.push(moving(m=>{
   for(let i=-4;i<=4;i++)m.box('oak',i%2?pine:gold,0,0,i*.41,1.65,.12,.405)
   for(const f of sides){
    m.box('oak',blue,0,-.2,f*1.53,1.76,.2,.17)
    for(const e of sides)m.cord([[e*.79,0,f*1.8],[0,2.22,f*1.86],[0,5.12,f*1.86]],.048)
   }
   m.put(side<0?'coil':'barrel',0,.13,0,.24,.91)
  },x,water+1,22))
 }
 b.box('plain',iron,0,water+5.89,22,.27,.27,5.26)
 const key=moving(m=>{
  m.box('oak',blue,0,0,0,1.08,.68,.65)
  for(const x of [-.41,.41])m.box('brass',brass,x,0,0,.048,.71,.69)
  m.box('brass',brass,0,.35,.35,.16,.19,.05)
  m.put('coil',0,.7,0,0,.67)
 },-2.36,ground(-2.36,6),6)
 const pocket=moving(m=>{
  m.box('canvas',gold,0,0,0,.66,.76,.03)
  m.box('canvas',white,0,.62,0,.67,.07,.04)
 },0,water+4.97,24.3)
 const pots=moving(m=>{for(let i=0;i<3;i++)onion(m.at(i*.71,0,0))},2.2,ground(2.2,4.9),4.9)
 const slate=moving(m=>{
  m.box('oak',tar,0,.03,0,1.45,.93,.08)
  m.box('plain',blue,0,.09,.05,1.33,.81,.034)
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)m.box('plain',white,(j-1)*.38,.21+i*.13,.074,.13+.11*Math.sin(i+j),.024,.01)
 },2.95,ground(2.95,5.96),5.96,-1.57)
 kit.turn=({g,t})=>{
  const rank=rankOf(g.p,'shoalwalkers'),jobs=g.p?.jobs
  const angle=.095*Math.sin(.82*t)
  axle.rotation.z=angle
  for(const o of pans)o.position.y=water+1+o.position.x*Math.sin(angle)
  key.visible=rank>=3;pocket.visible=rank>=4
  pots.visible=!!jobs?.done?.['shoal.onion']
  slate.visible=pots.visible
  counter.visible=roof.visible=!pots.visible&&!(jobs?.open?.['shoal.onion']?.s>0)
 }
}
