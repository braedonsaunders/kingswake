// The same surveyed rooms, keepers and stools as the harbour and villages.
// The main room starts at plan.offset. Its right wall, when present, is
// shared with the stairwell. Front and rear landings stay clear.
import {lotPlan,stairGap} from '../../../shared/lotPlan.js'
import {frame} from '../../../shared/settle/frame.js'
import {furnishRoomSteps,framedPrint} from '../../settle/rooms.js'
import {sides} from '../../portsMason.js'
import {lathe} from '../../timbers.js'
import {profile} from './profile.js'
const {PI,min,ceil}=Math

function openings(plan,i,type){
 const {w,d}=plan.room,{offset,door,lintel,stairs}=plan
 const window=at=>({kind:'window',at,w:min(1.05,w*.16),y0:1.12,y1:2.34})
 const gap=(at,w)=>({kind:'door',at,w,y0:.08,y1:.08+lintel})
 const front=i?[window(0)]:[gap(-offset,door)]
 for(const f of sides){
  const at=f*(w*.29)-offset
  if(Math.abs(at)+.96<w/2&&(i||w*.29>door/2+.81))front.push(window(at))
 }
 const left=[window(d*.17)],right=[]
 if(type==='chapel'){
  left.push(window(-d*.19))
  if(!stairs)right.push(window(d*.19),window(-d*.17))
 }else if(!stairs)right.push(window(-d*.18))
 if(stairs){
  // A doorway faces in, so its x in this wall runs opposite local z.
  const {z,w}=stairGap(plan)
  right.push(gap(-z,w))
  right.push(gap(z,w))
 }
 return {front,left,right,back:type==='house'&&w>6.5?[window(0)]:[]}
}

function stair(m,plan,level,levels,holes){
 const {w,d,h,stairs:s}=plan,X=w/2,Z=d/2,{wood,rim}=m.style
 const L=s.x-s.w/2,R=s.x+s.w/2,z=s.d/2
 const well=m.at(s.x,0,0)
 if(!level)well.box('oak',wood,0,-.11,0,s.w+.35,.109,d-.25)
 if(level<levels-1){
  const n=ceil(h/.18),t=s.d/n
  for(let j=0;j<n;j++){
   const y=h*j/n,v=z-(j+.5)*t
   well.box('oak',wood,0,y-.052,v,s.w+.13,h/n+.05,t+.006,.72)
   well.box('oak',rim,0,y+h/n-.042,v+.016,s.w+.14,.043,t+.032,.91)
   if(!(j%2))well.box('oak',wood,-s.w/2,y,v,.064,1,.065)
  }
  for(const f of sides){
   const x=f*(s.w/2+.023)
   well.beam('oak',wood,[x,-.1,z],[x,h-.1,-z],.1,.23)
   well.beam('oak',rim,[x,.97,z],[x,h+.97,-z],.078)
   well.box('oak',wood,0,h-.135,f*(z+Z)/2,s.w+.31,.134,Z-z)
  }
  for(const u of [0,1]){
   const v=(1-2*u)*z
   well.box('oak',wood,-s.w/2,h*u,v,.107,1.04,.11)
   lathe(well,'oak',rim,-s.w/2,h*u+1.04,v,[[.09,0],[.06,.05],[.08,.087],[0,.178]],8)
  }
 }else{
  well.box('oak',wood,0,h-.19,0,s.w+.31,.18,d)
  for(const y of [.12,.93])m.box('oak',rim,L,y,0,.09,.09,s.d)
  for(let j=0;j<=9;j++)m.box('oak',wood,L,0,z-s.d*j/9,.062,1,.062)
 }
 m.box('oak',wood,R+.09,0,0,.17,h,d)
 for(const f of sides)m.box('oak',wood,X-.77,0,f*(Z-.13),1.36,h,.18)
 // The other side of the wainscot is the stair's lining.
 const wall=m.at(L-.15,0,0,PI/2)
 let end=-Z
 for(const gap of holes){
  const a=gap.at-gap.w/2,b=gap.at+gap.w/2
  wall.panel('oak',wood,(a+end)/2,0,0,a-end,h)
  wall.panel('oak',wood,gap.at,plan.lintel,0,gap.w,h-plan.lintel)
  for(const x of [a-.04,b+.04])wall.box('oak',rim,x,0,0,.08,plan.lintel+.1,.28)
  end=b
 }
 wall.panel('oak',wood,(end+Z)/2,0,0,Z-end,h)
 framedPrint(well.at(0,0,-Z+.23),'pilot',0,1.48,0,.73,.82,wood)
 well.lamp(0,h-.26,-Z+.61,.82)
}

export function room(m,lot,opts){
 const steps=roomSteps(m,lot,opts)
 while(!steps.next().done){}
}
export function* roomSteps(m,lot,opts={}){
 const plan=lotPlan(lot)
 if(!plan.enter)return
 const {l,race,seed}=profile(lot),{stairs,h,offset}=plan
 const levels=stairs?lot.floors:1
 for(let i=0;i<levels;i++){
  const a=m.at(0,h*i,0)
  a.style=l.style
  const type=i?'house':plan.type,b={id:lot.id+'.'+i,type}
  const sp={...plan.room,h:h-.11,door:plan.door,race,wood:l.style.wood,stone:l.rock,ridge:0,open:true}
  const holes=openings(plan,i,type),n=(seed+i*1717)%65521
  const hearth=frame(b,sp,n).find(q=>q.stack)
  // The surveyed hearth is normally in the corner. In a stair house
  // keep the stove on the back wall, a pace in from the landing.
  if(stairs&&hearth){
   if(type==='house'){hearth.x-=.83;hearth.z=-sp.d/2+.78}
   if(type==='school'||type==='chapel')hearth.x=-Math.abs(hearth.x)
  }
  const work=a.at(offset,0,0)
  const wallStyle=race==='orc'?'log':race==='dwarf'?'brick':'plaster'
  yield* furnishRoomSteps(opts,work.at(0,-.08,0),b,sp,{seed:n,place:l.port,holes,hearth,stairs,ridge:0,frontGable:true,
   look:{wallStyle,trim:l.style.rim}})
  if(type==='smithy')work.put('anvil',.3,0,-sp.d/2+1.7,.35,1.22)
  work.box('oak',l.style.wood,0,h-.17,0,sp.w,.169,sp.d)
  if(stairs)stair(a,plan,i,levels,holes.right)
  yield
 }
}
