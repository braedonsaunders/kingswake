// High-Anchor. Keep the lower shell in the same batch as the house. The
// joinery and contents stream independently, like the hall behind the keep.
import {sides,oak,honey,iron,brass,soot} from './portsMason.js'
import {entry} from './portsStreet.js'
import {furnishRoom} from './settle/rooms.js'

export function homeFront(b,p,l,k){
 const {door,ceiling:h}=p.inside,X=p.w/2,Z=p.d/2,wing=X-door/2
 if(!k){
  const m=l.style.id==='elf'?'oak':'granite',c=m==='oak'?oak:l.rock
  b.box(m,c,0,-.1,-Z+.075,p.w,h+.1,.15)
  for(const f of sides){
   b.box(m,c,f*(X-.075),-.1,0,.15,h+.1,p.d-.3)
   b.box(m,c,f*(X-wing/2),-.1,Z-.075,wing,h+.1,.15)
  }
  b.box(m,c,0,2.65,Z-.075,door,h-2.65,.15)
  b.box('oak',soot,0,h-.12,0,p.w-.3,.12,p.d-.3)
 }
 entry(b,0,Z+.11,door,2.65,k,l.dye,p)
}
export function homeRoom(b,p,l){
 const {w,d,seed}=p,{door,ceiling:h}=p.inside
 const sp={w,d,h,door,race:l.style.id,wood:l.style.wood,stone:l.rock}
 const front=[{kind:'door',at:0,w:door,y0:.08,y1:2.71}]
 furnishRoom({},b.at(0,-.052,0),{type:'house',id:seed},sp,{
  seed:seed%65521,place:{id:'crown'},ridge:0,frontGable:true,holes:{front},
  hearth:{x:w/2-1.07,z:-d/2+1.07},look:{wallStyle:'plaster',trim:l.style.rim}
 })
}

import {balance} from './portsTrades.js'
import {chain} from './portsFronts.js'

const {PI,sin}=Math
const fir=0x51372b,green=0x305355,cream=0xe9d4a4,rust=0x8c4932
const curve=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))

// The quay scales used to stand under the bins. One smaller scuttle here,
// fed from above, leaves both sides of the weighing aisle open.
function bin(b){
 b.box('oak',honey,0,2.08,0,1.55,1.06,1.65)
 for(let j=0;j<4;j++){
  const m=b.at(0,0,0,j*PI/2),w=j%2?.825:.775,d=1.6-w
  m.face('oak',oak,[-.21,1.3,.21],[.21,1.3,.21],[w,2.08,d],[-w,2.08,d])
  for(const y of [2.08,2.93])m.box('plain',iron,0,y,d,w*2,.095,.046)
  for(const x of [-.5,0,.5])m.box('oak',fir,x,2.17,d,.042,.76,.025)
 }
 for(const f of sides)for(const t of sides){
  b.box('oak',fir,f*.69,0,t*.73,.16,2.2,.16)
  b.box('plain',iron,f*.69,.04,t*.73,.19,.26,.19)
 }
 b.box('plain',iron,0,1.13,0,.46,.19,.46)
 b.beam('oak',honey,[0,1.17,0],[0,.87,.94],.42,.22)
 b.put('sack',0,0,1.13,.2,1.12)
 b.put('grain',.48,0,1.19,.55,.78)
 b.put('sack',-.42,0,-1.19,1,.94)
}
// Battened counter from the old parcels desk.
function counter(m,y,w){
 m.box('oak',green,0,.08,0,w-.13,y-.19,1.03)
 m.box('oak',oak,0,y-.11,0,w,.11,1.23)
 for(const f of sides){
  m.box('oak',fir,0,.03,f*.51,w-.08,.12,.12)
  for(let j=-3;j<=3;j++)m.box('oak',honey,j*(w-.16)/6,.13,f*.52,.046,y-.24,.04)
 }
}
function weigh(b,p,k){
 if(!k){
  for(const [x,z] of p.solids.slice(0,8))b.box('oak',fir,x,0,z,.25,3.75,.25)
  for(const f of sides){
   const m=b.at(0,0,0,f===1?0:PI)
   m.face('slate',green,[0,5.7,7.9],[2.72,3.56,7.9],[2.72,3.56,-7.9],[0,5.7,-7.9])
   m.face('oak',oak,[0,5.59,-7.9],[2.72,3.45,-7.9],[2.72,3.45,7.9],[0,5.59,7.9])
   m.box('oak',fir,2.7,3.33,0,.16,.28,15.86)
  }
  b.box('oak',fir,0,5.57,0,.22,.23,16.37)
 }else if(k===1){
  for(const z of [-7.92,-7,-2,2,7,7.92]){
   b.box('oak',fir,0,3.37,z,4.38,.21,.2)
   b.box('oak',oak,0,3.53,z,.19,2.09,.18)
   for(const f of sides){
    b.beam('oak',oak,[0,5.59,z],[2.78*f,3.41,z],.21)
    b.beam('oak',honey,[0,3.54,z],[1.41*f,4.43,z],.115)
   }
  }
  for(const [x,z] of p.solids.slice(0,8)){
   b.box('stone',0x948573,x,0,z,.34,.42,.34)
   b.box('plain',iron,x,.41,z,.31,.1,.31)
   for(const f of sides)b.beam('oak',oak,[x,2.52,z],[x,3.47,z+f*.91],.14)
  }
  for(const f of sides){
   b.box('oak',fir,f*1.43,3.41,0,.2,.2,15.84)
   b.lamp(0,3.38,7.92*f,1.28)
  }
  const m=b.at(0,0,-4.45,-PI/2)
  counter(m,.94,3.68)
  bin(b.at(0,0,4.6))
  b.lamp(0,3.36,2)
 }else{
  const m=b.at(0,0,-4.45,-PI/2)
  balance(m)
  m.put('ledger',-.3,.95,-.36,.23,.78)
  m.put('inkwell',.2,.95,-.34,-.28,.9)
  for(const f of sides){
   b.round('brass',brass,0,5.76,7.86*f,.112,.68,.025)
   for(let i=-4;i<=4;i++)b.box('oak',honey,i*.43,3.62,f*7.9,.064,1.84-Math.abs(i)*.34,.07)
  }
 }
}

// A sail stretched between two spars. The cut corner leaves space below
// for the mender and a way through under the head rope.
function sail(b,k){
 const head=t=>6.48-t*1.57-.49*sin(PI*t)
 const at=(u,v)=>[sin(PI*v)*(.32*sin(PI*u)+.046*sin(u*44)),head(u)-v*(3.27-1.7*u),6-12*u]
 if(!k){
  for(const f of sides)b.round('oak',oak,0,0,6*f,.2,f>0?7:5.4,.118,9)
  for(let j=0;j<20;j++)for(let i=0;i<4;i++){
   const x=j/20,X=x+.05,y=i/4,Y=y+.25,c=j<2||j===17?green:i===3&&j===4?0xc4a274:j%2?cream:0xd8c49b
   const a=at(x,y),e=at(X,y),g=at(X,Y),h=at(x,Y)
   b.face('canvas',c,a,e,g,h);b.face('canvas',c,h,g,e,a)
  }
 }else if(k===1){
  for(const y of [0,1])b.cord(curve(20,t=>at(t,y)),.034,0x8a6849)
  for(const f of sides){
   for(const y of [.33,.59,f>0?6.51:4.93])b.round('plain',iron,0,y,f*6,y>1?.15:.212,.12,y>1?.15:.21,9)
   b.lamp(0,2.97,f*5.47,1.12)
   b.beam('oak',fir,[0,3,6*f],[0,3,5.35*f],.11)
  }
  counter(b.at(.26,0,3,PI/2),.91,3.62)
  b.put('barrel',-.31,0,-4.86,.44,1.22)
  b.put('netheap',0,0,-3.33,.3,1.3)
  b.put('coil',.34,0,-4.29,.5,1.14)
 }else{
  for(let i=1;i<20;i++)b.cord(curve(4,t=>at(i/20,t)),.009,0x927959,4)
  const m=b.at(.26,.91,3,PI/2)
  for(let i=0;i<3;i++)m.tube('canvas',i===1?green:cream,[[-1.73,.1+.17*(i===2),-.42+i*.18],[.27+i*.16,.1+.17*(i===2),-.42+i*.18]],.097,10)
  m.box('canvas',cream,-.41,.002,.18,1.93,.019,.73)
  m.put('coil',1.12,0,.03,.78,.96)
  m.put('trowel',.32,.024,.09,-.97,.74)
 }
}

function chains(b,p,k){
 if(k!==1)return
 const winch=p.work==='winch',w=winch?2.66:3.78
 // The stair falls away towards the lake. Sink the seaward feet and
 // keep the pins and winding bars level.
 for(const f of sides)for(const x of sides)b.box('oak',fir,x*(w/2-.23),-.48,.61*f,.21,winch?.91:1.42,.24)
 if(winch){
  b.box('oak',oak,0,.34,0,w,.13,1.92)
  b.put('capstan',0,.47,0,.14,1)
  b.put('coil',.85,.47,.37,.15,.79)
  b.put('bucket',-.88,.47,.41,.38,.8)
 }else{
  b.box('oak',oak,0,.81,0,w,.13,1.58)
  for(const f of sides){
   b.box('oak',fir,f*1.67,.89,-.61,.21,1.94,.23)
   b.box('plain',iron,f*1.67,2.62,-.61,.27,.18,.27)
  }
  chain(b,[-1.73,2.6,-.58],[1.73,2.6,-.58],.97,8,rust)
  chain(b,[-1.59,1.08,.36],[1.59,1.08,.36],0,6)
  b.put('hammer',1.16,.95,-.22,.44)
 }
}
export function workyard(b,p,k){
 if(p.work==='weigh')weigh(b,p,k)
 if(p.work==='sail')sail(b,k)
 if(p.work==='chain'||p.work==='winch')chains(b,p,k)
}
