// The same wrought signs as the harbour shops, read from both directions
// on the road. The chain hangs out over the watering trough.
import {shopSign} from '../portsIronwork.js'
import {sides,tau,oak,honey,brass,iron,soot} from '../portsMason.js'
import {turns,hang} from '../cordage.js'
import {treadwheel} from '../treadwheel.js'
const {sin,cos,PI}=Math

export function aleStake(m){
 const a=m.at(-1.21,0,0,PI/2)
 a.box('oak',oak,0,1.47,0,.23,4.16,.23)
 a.box('oak',honey,0,3.57,0,.34,.095,.34)
 a.facets('brass',brass,0,3.61,0,.15,.3,.021,8)
 for(const y of [.2,.87,2.34,3.28])a.box('plain',iron,0,y,0,.256,.084,.256)
 shopSign(a,0,3.37,.1,0x822d19,'inn')
 for(const f of sides){
  m.box('oak',oak,f*.76,.12,.1,.19,.56,.95)
  m.box('oak',honey,.26,.48,.1+f*.42,2.12,.41,.09)
  m.box('oak',oak,.26+f*1.05,.48,.1,.1,.41,.9)
  m.box('plain',iron,.26+f*.85,.48,.1,.074,.44,.96)
  m.round('oak',oak,1.38*f,-.43,-.61,.095,1.78,.075,7)
 }
 m.box('oak',soot,.26,.28,.1,2.1,.14,.85)
 m.box('spring',0x68877d,.26,.56,.1,2.02,.023,.74)
 m.beam('oak',honey,[-1.52,1.19,-.61],[1.54,1.19,-.61],.122)
 m.cord(turns(1.38,.83,-.61,.1,.022,4),.022)
 m.cord(hang([1.39,.84,-.69],[.85,1.25,-.6],.43),.018)
}

export function ferryMark(m){
 // Hung from a high pole so the boatman can see the call from the other
 // bank. Ochre points out to the lake, white back towards the house.
 const q=m.at(-1.11,0,0)
 q.round('oak',oak,0,.6,0,.089,3.7,.064,9)
 q.round('brass',brass,0,4.3,0,.095,.18,.036,9)
 q.beam('oak',honey,[-.22,4.13,0],[1.35,4.13,0],.066)
 q.cord(turns(0,3.83,0,.068,.016,5),.016)
 q.cord([[0,.64,.1],[.09,4.11,.08],[1.17,4.11,.08]],.011)
 for(let i=0;i<5;i++){
  const x=.16+i*.19
  const p=(u,t)=>[u,4.09-t*(.94+.18*sin(u*3)),.08+.067*sin(u*9)*t]
  q.face('flag',i===2?0xf2e8bd:0xbc431e,p(x,1),p(x+.19,1),p(x+.19,0),p(x,0))
 }
 shopSign(q,0,2.87,-.1,0x204352,'boats')
 // A spare sweep and a coil ready at the foot of the bell.
 m.beam('oak',honey,[1.41,.04,.18],[.85,2.56,.12],.057)
 m.beam('oak',oak,[1.46,-.07,.18],[1.33,.51,.18],.158,.045)
 m.cord(turns(.77,.08,.34,.27,.021,4),.021)
}

export function runningWheel(m){
 treadwheel(m,0,0,0,1.45,1.22)
 for(const f of sides){
  const x=f*.62
  for(const r of [.22,1.35])m.tube('plain',iron,Array.from({length:17},(_,i)=>[x,r*sin(i*PI/8),r*cos(i*PI/8)]),.038,5)
  for(let k=0;k<8;k++){
   const a=k*tau/8
   m.beam('oak',k%2?0x91623c:oak,[x,.18*sin(a),.18*cos(a)],[x,1.4*sin(a),1.4*cos(a)],.107,.085)
   m.beam('brass',brass,[x,1.36*sin(a),1.36*cos(a)],[x+f*.063,1.36*sin(a),1.36*cos(a)],.061)
  }
 }
 // Drive the small lantern pinion on the landward side of the bearings.
 m.tube('oak',oak,[[-1.57,0,0],[1.17,0,0]],.14,10)
 for(const x of [-1.48,-1.13])m.tube('oak',honey,[[x-.06,0,0],[x+.06,0,0]],.45,12)
 for(let i=0;i<12;i++){
  const a=i*tau/12,y=.35*sin(a),z=.35*cos(a)
  m.beam('oak',oak,[-1.49,y,z],[-1.12,y,z],.077)
 }
}
