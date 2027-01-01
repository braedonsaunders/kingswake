import {sleeve} from '../../shared/stillPool.js'
import {lathe} from '../timbers.js'
import {washing} from '../portsYards.js'

const {PI,sin,cos}=Math
const black=0x281e19,old=0x524338
// A soot impression on plaster or cloth. The last finger has a second angle.
function print(m){
 m.round('plain',black,0,0,0,.118,.136,.017,12)
 for(let i=0;i<4;i++){
  const x=.061*i-.092,h=[.21,.26,.29,.26][i]
  m.tube('plain',black,[[x,.03,0],[x*1.24,.178,0],[x*1.31-(i?0:.04),h,0]],.024,7)
 }
 m.tube('plain',black,[[.066,-.057,0],[.16,.01,0],[.181,.082,0]],.034,7)
}
function linen(m,shadow){
 // Paired rows across the shoulder and the body. Each band takes its own
 // dye. Keep the folds on the cloth when the impression comes off flat.
 const [neck,top,cuff,end,arm,waist,hem,tail]=sleeve
 const middle=[0,.54],pit=[.32,.28]
 const row=(a,b,u)=>a.map((v,j)=>v+(b[j]-v)*u)
 for(const side of [-1,1]){
  const point=([x,y])=>[side*x,y,shadow?0:.028*sin(26*x+side*y*1.8)*(.83-y)]
  for(const [a,b,c,d,n] of [[middle,neck,[0,.28],[.11,.28],4],[neck,top,[.11,.28],pit,4],[top,cuff,arm,end,4],[top,arm,pit,pit,1],[[0,.28],pit,[0,-.16],waist,6],[[0,-.16],waist,tail,hem,5]]){
   const band=(i,j)=>point(row(row(a,c,i/n),row(b,d,i/n),j/6))
   for(let i=0;i<n;i++)for(let j=0;j<6;j++){
    const tone=shadow?0x67503b:i%3===0?0x254a65:0xf2e3be
    const corners=[band(i,j),band(i,j+1),band(i+1,j+1),band(i+1,j)]
    m.face(shadow?'lime':'washing',tone,...corners)
    m.face(shadow?'lime':'washing',tone,...corners.reverse())
   }
  }
 }
 if(!shadow)for(const s of [-1,1])m.box('oak',0x744721,.27*s,.54,0,.034,.19,.081)
}
export function drying(kit){
 const {part,rng}=kit
 const cord=u=>[-6+12*u,3.14-.29*sin(u*PI),6.6+.09*sin(PI*u)]
 const line=part(m=>{
  for(const x of [-6,6])m.box('oak',old,x,0,6.6,.13,3.32,.13)
  m.cord(Array.from({length:16},(_,i)=>cord(i/15)),.012,0x91795e)
  washing(m,u=>cord(u*.36),4.32,rng)
  washing(m,u=>cord(.48+u*.52),6.24,rng)
 })
 const shirt=part(m=>linen(m.at(-.89,2.19,6.68),false))
 const stain=part(m=>{
  linen(m.at(-1.39,2.19,8.82),true)
  print(m.at(-1.39,2.18,8.76,PI))
 })
 line.visible=shirt.visible=stain.visible=false
 return (visible,p)=>{
  const step=p.jobs?.open?.['tide.wash']?.s
  line.visible=visible
  stain.visible=visible&&step>=1
  shirt.visible=visible&&!(step>=2)
 }
}
export function kettle({b,part,ground}){
 const m=b.at(3,ground(3,1),1)
 for(const s of [-1,1])m.beam('oak',old,[s*.82,-.37,0],[s*.72,1.35,0],.088)
 m.beam('oak',old,[-.97,1.26,0],[.97,1.26,0],.082)
 lathe(m,'brass',0x594534,0,.37,0,[[.18,0],[.32,.07],[.37,.31],[.32,.42],[.34,.46],[.31,.46],[.29,.43],[.32,.16],[0,.08]],28)
 m.tube('brass',old,Array.from({length:19},(_,i)=>[.338*cos(i*PI/18),.74+.51*sin(i*PI/18),0]),.015,8)
 const y=ground(6,0)
 b.box('canvas',0xcdbe99,6,y+.34,0,.045,1.5,2.4)
 for(const s of [-1,1])b.box('oak',old,6,y-.38,s*1.2,.085,2.35,.085)
 const fingers=part(m=>{
  const q=m.at(5.956,y+1.07,0,-PI/2)
  print(q)
  for(let i=0;i<3;i++)q.tube('plain',black,Array.from({length:24},(_,j)=>[.11+.058*cos(i*2.1+j*.37),.69-.03*j,.013]),.01)
 })
 fingers.visible=false
 return p=>{fingers.visible=p.jobs.open['tide.kettle']?.s>=1}
}
export function lastRib({b,ground,site}){
 const y=ground(0,24),bed=ground(0,30)
 b.tube('oak',old,[[-2.5,y-.52,23],[-1,y+.25,24],[0,y+.73,24],[.51,y+1.47,24]],.145,9)
 b.cord([[.33,y+1.22,24],[.18,-site.y+.04,27],[0,bed+.12,30]],.025,0xba9959)
 b.round('brass',0x958374,0,bed+.113,30,.108,.17,.086,10)
}
export function landingCuts({b,ground}){
 const y=ground(0,19)
 b.round('rock',0x554e43,0,y-.44,19,1.38,.82,1.66,12)
 for(const s of [-1,0,1])b.beam('marble',0xf1dca5,[s*.27,y+.27,18.06],[s*.27-.13,y+.41,19.15],.064)
}

// The librarian keeps the old leaves wet. A page taken out of this water
// will crumble. A pair of rings and the clamp sit on the reading ledge.
export function library(kit){
 const {part}=kit
 const shelves=part(m=>{
  const q=m.at(9,0,-7.7)
  for(const x of [-1.63,0,1.63]){
   q.box('oak',old,x,0,-.5,.13,3.72,.16)
   q.box('granite',0x6b695e,x,-.08,0,.3,1.14,1.18)
  }
  for(const y of [.14,.57,1,1.93,2.44,2.95,3.46]){
   q.box('oak',old,0,y,-.4,3.44,.088,.65)
   if(y===1||y>3)continue
   for(let i=0;i<23;i++){
    const x=(i-11)*.137
    if(!x||x>0&&y===1.93||i%9===3)continue
    const h=.24+.112*(.5+.5*sin(i*22+y*29))
    q.box('canvas',[0x492e24,0x784c2b,0x465447,0x7b6758][i%4],x,y+.09,-.33,.128,h,.34)
    for(const u of [.12,.75])q.box('brass',0xb29054,x,y+.09+h*u,-.15,.119,.016,.019)
   }
  }
  q.box('granite',0x5a534c,0,.84,0,3.63,.16,1.53)
  q.box('glass',0x29484a,0,1.01,0,3.37,.034,1.26)
  q.box('spring',0x06131d,0,1.015,0,3.36,.015,1.25)
  for(const z of [-.71,.71])q.box('oak',old,0,.97,z,3.65,.16,.12)
  for(const x of [-1.76,1.76])q.box('oak',old,x,.97,0,.13,.16,1.41)
  for(const x of [-1,1]){
   q.box('brass',0x584832,x,1,.06,.33,.105,.29)
   q.tube('brass',0xca994d,Array.from({length:33},(_,i)=>[x+.26*cos(i*.18-1.25),1.36+.26*sin(i*.18-1.25),.06]),.038,10)
  }
  q.box('brass',0x634f3a,0,1.04,0,.42,.14,.42)
  for(let i=0;i<5;i++)q.box('brass',0xb58843,i*.061-.12,1.17,.04,.038,.1,.08)
  q.beam('oak',old,[.19,1.13,.13],[.56,1.54,.13],.074)
 })
 const page=part(m=>{
  const q=m.at(9.88,1.04,-7.36,.16)
  q.box('canvas',0xdfcc95,0,0,0,.52,.011,.36)
  for(let i=-4;i<5;i++)q.box('plain',old,.04*sin(i),.012,i*.03,.29+.071*cos(i),.003,.009)
 })
 const stamp=part(m=>{
  m.beam('oak',old,[9.59,2.1,-7.79],[9.76,2.75,-7.79],.045)
  m.box('brass',0xa5814b,9.76,2.67,-7.79,.34,.13,.11)
 })
 const reed=part(m=>m.beam('oak',0xb69845,[9,1.11,-7.7],[9.04,1.79,-7.7],.019))
 const halves=part(m=>{
  m.beam('oak',0xb69845,[9,1.11,-7.7],[9.02,1.42,-7.7],.019)
  m.beam('oak',0xb69845,[8.76,1.033,-7.49],[8.44,1.033,-7.31],.019)
 })
 for(const o of [shelves,page,stamp,reed,halves])o.visible=false
 return (shown,p)=>{
  const done=p.jobs?.done,open=p.jobs?.open
  shelves.visible=!!(shown&&(open?.['tide.press']||done?.['tide.press']))
  page.visible=shelves.visible&&done?.['tide.press']?.e==='shelf'
  stamp.visible=shelves.visible&&done?.['tide.nail']?.e==='show'
  reed.visible=shelves.visible&&open?.['tide.reed']?.s===2
  halves.visible=!!(shelves.visible&&(open?.['tide.reed']?.s>2||done?.['tide.reed']))
 }
}

export function press(b){
 for(let i=0;i<7;i++)b.box(i%3?'canvas':'oak',i%3?0xc1ae84:old,0,.781+i*.029,0,.81,.027,.49)
 for(const x of [-.3,.3]){
  b.tube('brass',0x926234,[[x,.79,0],[x,1.23,0]],.026,9)
  b.round('brass',0x705333,x,1.02,0,.098,.036,.061,9)
  b.round('rock',0x827968,x*.45,1.04,0,.16,.092,.128,11)
 }
 b.tube('moss',0x9c9d56,[[.08,.878,.15],[.02,.878,.29],[-.11,.86,.325]],.011,6)
 for(let i=0;i<4;i++)b.round('moss',0x696342,-.03*i,.881,.29+.028*sin(i*3),.046,.009,.03,8)
}
