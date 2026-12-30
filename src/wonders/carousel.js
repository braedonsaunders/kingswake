import {tau,sides,brass,iron} from '../portsMason.js'
import {spin} from '../../shared/wonders.js'

const {sin,cos,PI}=Math,cream=0xffe6b4,red=0xae3527,teal=0x236260

// The miller knew the stripes went round. He had no information about antlers.
function horse(b,i){
 const coat=i%2?0xc67b46:cream
 b.beam('plain',coat,[-.61,1.24,0],[.56,1.27,0],.55,.54)
 b.beam('plain',coat,[.42,1.24,0],[.67,1.93,0],.34,.4)
 b.beam('plain',coat,[.61,1.93,0],[1.12,1.74,0],.34,.38)
 b.beam('plain',iron,[.45,1.42,0],[.48,1.99,0],.14,.45)
 b.beam('plain',iron,[-.52,1.45,0],[-.96,.88,0],.14,.2)
 for(const f of sides){
  for(const s of sides){
   const a=[s*.42,1.19,f*.18],k=[s*.63,.87+.12*f*s,f*.18],h=[s*.52,.55+.12*f*s,f*.18]
   b.beam('plain',coat,a,k,.155)
   b.beam('plain',coat,k,h,.12)
   b.box('plain',iron,h[0],h[1]-.08,h[2],.2,.13,.145)
  }
  b.beam('plain',coat,[.64,2,f*.11],[.54,2.29,f*.18],.113)
  b.round('plain',iron,.77,1.93,f*.192,.046,.075)
  for(let j=-2;j<=2;j++)b.beam('plain',iron,[j*.22-.08,1,f*.276],[j*.22+.07,1.52,f*.276],.082,.03)
  if(i%3===1){
   b.beam('plain',cream,[.57,2,f*.12],[.38,2.58,f*.42],.068)
   b.beam('plain',cream,[.5,2.27,f*.27],[.79,2.51,f*.36],.053)
  }
  b.beam('plain',red,[.94,1.63,f*.208],[1.04,1.98,f*.208],.063)
 }
 b.box('plain',red,-.09,1.42,0,.54,.13,.62)
 b.box('plain',teal,-.09,1.52,0,.44,.079,.58)
 b.round('brass',brass,-.52,.32,0,.033,3.66)
}
function sails(m){
 for(let i=0;i<4;i++){
  const point=(r,w)=>{const a=i*PI/2+.3;return [sin(a)*r+cos(a)*w,cos(a)*r-sin(a)*w,0]}
  m.beam('plain',red,point(0,0),point(3.95,0),.15)
  m.beam('plain',cream,point(1,.9),point(3.95,.9),.072)
  for(let j=0;j<12;j++)m.beam('plain',cream,point(1+j*.25,0),point(1+j*.25,.9),.17,.075)
 }
 m.box('plain',red,0,-.24,0,.48,.48,.38)
}
export function carousel(m,far,kit){
 m.round('plain',teal,0,-.56,0,4.15,.85,4.15,24)
 m.round('plain',cream,0,.2,0,4.17,.12,4.17,24)
 m.round('plain',red,0,.32,0,1,3.68,.79,12)
 m.round('plain',cream,0,3.88,0,4.5,.55,4.5,24)
 m.round('plain',teal,0,4.4,0,4.61,1.64,.73,24)
 m.round('plain',cream,0,5.4,0,1.28,3.8,.88,12)
 m.round('plain',red,0,9.2,0,1.12,1.17,.08,12)
 for(let i=0;i<24;i++){
  const b=m.at(0,0,0,i*tau/24)
  b.box('plain',i%2?red:teal,0,3.95,4.47,1.07,.41,.1)
  if(far)continue
  b.round('brass',brass,0,4.05,4.54,.092,.17)
  if(i%2)b.beam('plain',cream,[0,4.38,4.57],[0,5.98,.89],.14)
 }
 if(far){
  sails(m.at(0,8.35,1.3))
  for(let j=0;j<8;j++){
   const b=m.at(0,0,0,j*PI/4)
   b.box('plain',j%2?0xc67b46:cream,0,1,3,1.52,.78,.55)
   b.box('plain',brass,-.52,.32,3,.062,3.62,.062)
   b.box('plain',cream,.57,1.64,3,.48,.47,.46)
  }
  return
 }
 const rotor=kit.moving(sails,...m.point(0,8.35,1.32),m.a)
 rotor.rotation.order='YXZ'
 const horses=kit.moving(b=>{for(let j=0;j<8;j++)horse(b.at(0,0,0,j*PI/4).at(0,0,3),j)},m.x,m.y,m.z)
 kit.turn=({g})=>{
  const a=spin(g.w.time)
  rotor.rotation.z=-a*.65
  horses.rotation.y=m.a+a
 }
}
