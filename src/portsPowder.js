import {flag} from './portsStreet.js'
import {wheel} from './farmYard.js'
import {oak,honey,iron,sides,tau} from './portsMason.js'

// The apron ends two metres behind the mill. Hang each wheel off the
// outer edge, with the axle carried on a pair of cribs in the lake.
export function powderMill(m,p,k){
 if(k===2)return
 const z=-p.d/2-3.25,h=1.26,r=3.15
 if(!k){
  flag(m,-3.7,1,0,10,3.2,0xb43525)
  m.beam('oak',oak,[0,h,-4.7],[0,h,z-1.37],.46)
  for(const f of sides){
   m.box('oak',oak,0,-6,z+f*.97,.55,h+6,.38)
   m.box('brass',iron,0,h-.24,z+f*.97,.8,.51,.46)
  }
  for(let i=0;i<16;i++){
   const a=i*tau/16,x=r*Math.cos(a),y=r*Math.sin(a)
   m.beam('oak',i%2?honey:oak,[x*.9,h+y*.9,z],[x*1.07,h+y*1.07,z],.15,1.36)
   for(const f of sides)m.beam('oak',oak,[0,h,z+f*.58],[x,h+y,z+f*.58],.14)
  }
 }else for(const f of sides)wheel(m,0,h,z+f*.59,r,Math.PI/2)
}
