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
export function drying(kit){
 const {part,rng}=kit
 const cord=u=>[-6+12*u,3.14-.29*sin(u*PI),6.6+.09*sin(PI*u)]
 const line=part(m=>{
  for(const x of [-6,6])m.box('oak',old,x,0,6.6,.13,3.32,.13)
  m.cord(Array.from({length:16},(_,i)=>cord(i/15)),.012,0x91795e)
  washing(m,u=>cord(u*.36),4.32,rng)
  washing(m,u=>cord(.48+u*.52),6.24,rng)
 })
 const shirt=part(m=>washing(m,u=>cord((4.36+u*1.6)/12),1.6,rng,true))
 const stain=part(m=>print(m.at(-.89,1.31,8.78,PI)))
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
