import {roof} from '../portsStreet.js'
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

// Low breast-shot race. The head is held behind the stop boards. Leave
// the lower part open so the tail water runs back into the same brook.
export function millRace(m){
 for(const f of sides){
  const x=f*.86
  for(const z of [-6,-4,-2.39,1.69]){
   m.round('oak',oak,x,-4,z,.105,3.37,.101,8)
   m.round('plain',iron,x,-.84,z,.117,.08,.117,8)
  }
  for(let j=0;j<5;j++)m.box('oak',j%2?honey:oak,x,-2.16+j*.225,-4.08,.133,.217,4.23)
  m.box('oak',0x554032,x,-2.23,.12,.12,.38,4.3)
  m.box('oak',honey,x,-1.06,-4.08,.164,.085,4.29)
  m.beam('oak',oak,[x,-1.13,-4],[x,-.11,-.65],.14)
 }
 for(let i=0;i<8;i++)m.box('oak',oak,0,-2.14,-6+i*.51,1.68,.13,.506)
 m.box('spring',0x567c73,0,-1.38,-4.13,1.57,.04,4.27)
 for(let i=0;i<13;i++){
  const x=-.72+i*.12,end=-1.47+.11*sin(i*9)
  m.tube('spring',i%3?0x98b3a6:0xe1ede3,[[x,-1.36,-2.1],[x,-1.455,-1.79],[x,-1.79,end],[x,-2.17,end+.08]],.074,5)
 }
}

export function froth(m){
 for(let i=0;i<21;i++){
  const x=.66*sin(i*8),z=-1.22+.23*cos(i*2)
  m.facets('spring',0xc2dbce,x,-2.03+.07*sin(i*6),z,.045+.034*cos(i*7),.07,.052,5)
  m.beam('spring',0xa8cbc0,[x,-1.328,z-2.13],[x,-1.328,z-1.77],.013)
 }
}

export function flour(m){
 for(const [x,z,h] of [[-.38,-.3,.86],[.25,-.34,.77],[-.21,.24,.66],[.43,.29,.81]]){
  const sack=m.at(x,0,z)
  const c=h>.8?0xd6bb88:0xb79c70
  sack.round('canvas',c,0,0,0,.25,h*.67,.324,9)
  sack.round('canvas',c,0,h*.67,0,.324,h*.33,.084,9)
  sack.round('canvas',c,0,h,0,.084,.12,.154,9)
  sack.cord(turns(0,h-.02,0,.1,.012,4),.012)
  for(const y of [.31,.37])sack.round('plain',0x8a422a,0,h*y,0,.26+.11*y,.028,.265+.11*y,9)
 }
}

export function ferryStage(m){
 const q=m.at(0,0,1.45)
 ferryMark(q)
 q.round('oak',oak,1.09,-1.36,0,.11,3.91,.091,8)
 q.beam('oak',honey,[.27,2.44,0],[1.32,2.44,0],.14)
 q.beam('oak',oak,[.66,2.38,0],[1.09,1.94,0],.112)
 for(const f of sides){
  m.box('oak',oak,f*.88,-.32,3.9,.2,.21,9.2)
  for(const z of [.18,3.72,7.94]){
   m.round('oak',oak,1.09*f,-5,z,.115,5.63,.1,8)
   m.round('plain',iron,1.09*f,.46,z,.114,.076,.114,8)
   m.cord(turns(1.09*f,.18,z,.116,.022,4),.022)
  }
 }
 for(let i=0;i<31;i++){
  const z=-.534+i*.296
  m.box('oak',[0x936541,0xa17a53,0x976e4a][i%3],0,-.114,z,2.34+.06*sin(i*3),.114,.285)
  for(const f of sides)m.round('plain',iron,.88*f,-.01,z,.019,.017,.018,5)
 }
}

export function ferryRoof(m){
 roof(m,2.32,2.96,2.34,1.02,0x4c5754)
 for(const f of sides){
  const x=1.43*f
  for(const t of sides){
   m.box('oak',oak,x,-.8,1.12*t,.16,3.19,.16)
   m.beam('oak',honey,[x,1.77,1.12*t],[x*.62,2.32,1.12*t],.113)
   m.beam('oak',oak,[1.88*f,2.22,1.23*t],[0,3.29,1.23*t],.14)
  }
  m.box('oak',honey,0,2.21,1.12*f,3.09,.15,.14)
  m.box('oak',oak,x,2.16,0,.17,.15,3.12)
  for(let i=0;i<4;i++)m.box('oak',i%2?honey:oak,x,.16+i*.181,0,.077,.172,2.14)
  m.box('oak',oak,x*.65,-.44,-.81,.16,.9,.42)
 }
 for(let i=0;i<10;i++)m.box('oak',i%2?oak:0x805938,0,.04+i*.183,-1.14,2.88,.177,.078)
 m.box('oak',honey,0,.42,-.81,2.56,.091,.48)
 m.box('oak',honey,0,.85,-1.03,2.56,.17,.07)
 m.cord(hang([-1.43,2.04,1.16],[1.43,2.04,1.16],.13),.022)
}
