import {flag} from './portsStreet.js'
import {wheel} from './farmYard.js'
import {oak,honey,iron,sides,tau} from './portsMason.js'

// The apron ends two metres behind the mill. Hang each wheel off the
// outer edge, with the axle carried on a pair of cribs in the lake.
export function powderMill(m,p,k){
 if(k===2)return
 const z=-p.d/2-3.25,h=1.26,r=3.15
 if(!k){
  if(p.work==='mill'){
   flag(m,6,0,5.55,7,2.6,0xb43525)
   m.box('oak',honey,6,.9,5.55,1.68,.13,.16)
  }else flag(m,-3.7,1,0,10,3.2,0xb43525)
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

// A pair of copper boots over the arch and a shelf of felt ones on the
// old stone coping. Only the big pair are allowed nails in the soles.
export function bootGate(b,p,k){
 if(!k)return
 const copper=0xb36132,red=0x833421,dark=0x43251c
 function boot(m,r,colour,sole){
  m.facets('oak',sole,0,0,0,.18*r,.064*r,.18*r,10)
  m.facets('oak',colour,0,.06*r,0,.17*r,.49*r,.192*r,10)
  m.facets('oak',sole,0,.52*r,0,.215*r,.077*r,.222*r,10)
  m.facets('plain',dark,0,.596*r,0,.167*r,.005*r,.167*r,10)
  for(let j=1;j<=3;j++){
   const z=j*.094*r,h=(.27-.027*j)*r
   m.round('oak',sole,0,.008*r,z,.17*r,.055*r,.17*r,10)
   m.round('oak',colour,0,.06*r,z,.168*r,h,.105*r,10)
  }
 }
 if(k===1){
  b.beam('oak',dark,[0,7.57,1.69],[0,7.57,2.66],.16)
  for(const f of sides){
   const h=f<0?5.81:5.55
   b.cord([[0,7.53,2.5],[f*.23,7.14,2.48],[f*.42,h+1,2.47]],.044,0xb18851)
   boot(b.at(f*.42,h,2.47,f*1.35),1.85,copper,0xe0b35f)
  }
 }else for(let j=0;j<6;j++){
  const x=-(p.w+p.opening)/4+(j-2.5)*.255
  boot(b.at(x,.78,1.96+.026*(j%2),.19*Math.sin(j)),.58,j<2?red:j<4?0xb9a684:0x4a675e,dark)
 }
}
