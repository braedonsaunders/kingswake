import {boulder,log} from '../backwoods.js'
import {hash} from '../timbers.js'
import {sides,iron} from '../portsMason.js'

const {sin,cos,PI}=Math
const coal=0x201c1d

export function anvil(m){
 m.facets('oak',0x493329,0,0,0,.32,.57,.29,9)
 for(const y of [.1,.48])m.facets('plain',iron,0,y,0,.326-y*.05,.05,.326-y*.05,9)
 m.box('plain',iron,0,.57,0,.53,.09,.39)
 m.box('plain',0x28272a,0,.65,0,.34,.24,.28)
 m.box('plain',0x504a49,.04,.83,0,.65,.1,.33)
 m.box('plain',0x807b73,.04,.93,0,.65,.015,.33)
 m.tube('plain',iron,[[-.26,.85,0],[-.59,.91,0]],t=>.12-.108*t,7)
}

// The door is set down beside the empty pins, leaning back on the wall.
export function leaf(m,w,h,r,tilt=0,col){
 const n=Math.ceil(w/.23),pt=(x,y,z=0)=>[x,y,z+tilt*(h-y)]
 for(let i=0;i<n;i++){
  const x=w*((i+.5)/n-.5)
  m.beam('oak',r&&i<2?coal:col??(i%2?0x725342:0x96755a),pt(x,0),pt(x,h-.045*hash(i)),w/n-.009,.077)
 }
 for(const y of [.29,h-.38]){
  m.beam('oak',iron,pt(-w*.49,y,.05),pt(.33*w,y,.05),.08,.026)
  for(const f of sides)m.box('oak',0x96816a,f*w*.29,y,.07+tilt*(h-y),.033,.033,.024)
 }
 m.beam('oak',0x392e27,pt(-w*.41,.37,-.06),pt(.4*w,h-.48,-.06),.11,.06)
}

export function chalk(m){
 // A blunt stick of chalk, twice round. Dust breaks at the grain.
 for(let j=0;j<3;j++){
  const at=i=>{
   const a=i*PI/18+j*.13,r=.094+.007*j+.003*sin(5*a+j)+.004*hash(i,j)
   return [r*sin(a),1.48+(r+.012)*cos(a),.155]
  }
  m.tube('plain',j===1?0xfff2c8:0xe6d4b4,Array.from({length:35+j*2},(_,i)=>at(i)),t=>.006+.0025*sin(t*57+j),5)
  for(let i=0;i<33;i++){
   const [x,y,z]=at(i)
   m.box('plain',0xe7d8af,x+.034*(hash(i,j)-.5),y-.043*hash(j,i),z,.003+.008*hash(i+2),.005,.004)
  }
 }
 // Rub the dot into the same face as the ring, just proud of the grain.
 for(let j=0;j<5;j++){
  const x=.007*(j-2),h=.017-.002*(j-2)**2
  m.tube('plain',0xfff3d0,[[x-.002,1.48-h,.155],[x+.003,1.48+h,.155]],.005,6)
 }
}

export function ashes(m,b,p,kit){
 const {w,d,seed,ruin:r}=p
 for(let i=0;i<r*53;i++){
  const x=(hash(seed,i)-.5)*w*.87,z=(hash(seed+1,i)-.5)*d*.87
  const a=m.at(x,.01,z,hash(seed+2,i)*PI),L=.1+hash(seed+3,i)**3
  a.box('oak',i%4?coal:0x827970,0,0,0,L,.025+.073*L,L*.26)
  if(i%7===1)a.box('fire',0xa12709,0,.03+L*.073,0,.08,.012,.024)
 }
 if(r>.28){
  for(let i=0;i<28;i++){
   const x=(hash(seed+22,i)-.5)*w*.94,z=(hash(seed+29,i)-.5)*d*.94
   const size=.5+hash(seed+8,i)*1.78
   boulder(m,x,.026,z,size,.15*size,size*.62,{fine:1,moss:0,tint:i%3?0x302928:0x625955,seed:i,a:x})
  }
  for(const f of sides){
   const x=f*w*.32,z=f*d*.32
   m.beam('oak',coal,[x,.13,-z],[-.16*x,.34,z],.22,.24)
   log(m,[x,.14,z],[x*.77,.25,-z],.096,{tint:coal,end:0x645047,sides:5})
   if(r<.8){
    log(m,[x,.09,z],[x*.56,1.1,z*.57],.14,{tint:coal,end:coal,top:.088,sides:6})
    log(m,[x*.56,1.1,z*.57],[x*.34,.2,-z],.126,{tint:coal,end:coal,sides:6})
   }
  }
  const [x,y,z]=m.point(-w*.23,.1,d*.21)
  kit.chimneys.push({x,y,z,r:.21+r*.22,stoked:true})
  if(kit.site?.id==='shanty-bay'&&r>.53){
   // What remains of a roof fire. Two eddies catch on the ridge,
   // still blowing in the same wind as the smoke in the yard.
   for(const f of sides)kit.chimneys.push({x:x+f*.85,y:y+1.6+r*2.9,z:z+.34*f,r:1.5+r*1.65,stoked:true})
  }
 }
 if(b.id==='longhouse'&&r<.8){
  for(const f of sides){
   const z=f*d*.41
   for(const s of sides){
    const x=s*w*.44
    m.beam('oak',coal,[x-.15,p.h-.5,z],[x-.1,p.h+.44,z],.13)
    m.beam('oak',coal,[x,p.h,z],[x+.08,p.h+.27,z],.09)
    m.beam('oak',coal,[x,p.h-1.46,z],[x-s*1.43,p.h,z],.28)
    m.beam('oak',coal,[x,p.h,z],[x*(s===f?.26:.82),p.h+(s===f?2.93:.84),z],.31)
   }
   m.beam('oak',coal,[-w*.49,p.h,z],[w*.49,p.h,z],.39)
  }
 }
 if(b.id==='marlow'){
  const a=m.at(.18,.1,2,-.7)
  a.box('oak',0x81624a,0,-.087,0,1.36,.09,.37)
  a.facets('oak',0xbe8640,0,0,0,.08,.09,.13,9)
  a.facets('oak',0xe1ad59,0,.09,0,.13,.06,.084,9)
  a.facets('oak',0xcf9440,0,.14,.088,.064,.105,.08,8)
  a.facets('oak',0xe0ad58,0,.245,.088,.08,.053,.044,8)
  a.box('oak',0x9f4927,0,.21,.19,.08,.033,.112)
  for(const f of sides)a.box('plain',coal,f*.072,.246,.11,.017,.018,.02)
  a.beam('oak',0xc78641,[0,.074,-.07],[0,.16,-.21],.071)
 }
}

// The last shackle has torn out the rail. The broken end hangs
// over the lake. Nothing solid projects into the walking line.
export function brokenChain(end,width){
 const b=end.at(width*.41,0,-9.35)
 // A flared mooring bitt set right through the stringer, cap broken
 // off across the grain. The loose rail has fallen onto the fish box.
 b.put('crate',-.092,.006,-.79,.1,.96)
 b.beam('oak',0x74503a,[0,-.46,0],[.013,.89,.07],.216)
 b.beam('oak',0x956b48,[-.014,.71,.01],[-.14,.56,-1.22],.114)
 b.box('plain',iron,0,.16,.012,.25,.107,.28)
 b.box('oak',0x977452,-.035,.74,.04,.43,.126,.22)
 for(const f of sides)b.round('plain',iron,.04*f,.798,.035,.018,.015,.018,6)
 for(let i=0;i<7;i++){
  const x=.054*sin(i*2),z=.054*cos(i*2)
  b.tube('oak',i%2?0xb68a5a:0x795735,[[x,.81,z+.07],[x,.9,z+.07],[x*1.25,.89+.046*hash(i),z*1.5+.06]],t=>.026*(1-t),5)
 }
 for(let i=0;i<5;i++)b.cord(Array.from({length:17},(_,j)=>[.145*sin(j*PI/8),.54+.022*i,.145*cos(j*PI/8)+.04]),.013,0xbb9467)
 const link=(m,a,d,hole=0)=>m.tube('plain',iron,Array.from({length:21},(_,j)=>{
  const k=hole+j*(PI-hole)*.1
  return [a*sin(k),d*cos(k),0]
 }),.018,7)
 link(b.at(-.116,.59,.04,PI/2),.098,.14)
 for(let i=0;i<5;i++)link(b.at(-.159-.012*sin(i*2),.426-.132*i,.04,PI/2*i),.051,.083)
 link(b.at(-.192,.071,.04,.21),.124,.125,.41)
 b.box('brass',0xac8245,-.262,.15,.05,.044,.066,.05)
}

export function dragMarks(kit){
 const {b,ground}=kit
 for(const f of sides){
  const at=(i,off)=>{
   const z=2+i*.35,x=-4.7+1.1*sin(i*.083)+f*(.28+.13*cos(i*.28))+off+.024*sin(i*1.2)
   return [x,ground(x,z)+.022,z]
  }
  for(let i=0;i<78;i++){
   const w=.019+hash(i,f)*.068
   if(hash(f,i)<.15)continue
   b.face('rock',0x463831,at(i,-w),at(i+1,-w),at(i+1,w),at(i,w),.52)
   if(i%3)b.face('rock',0x816950,at(i,w),at(i+1,w),at(i+1,2*w),at(i,1.45*w))
  }
 }

 for(let i=0;i<68;i++){
  const x=-6+hash(i,4)*14-7,z=15+hash(i,9)*10
  if(x>-6.6&&x< -2.3)continue
  const L=hash(8,i)*1.5+.17
  boulder(b,x,ground(x,z),z,L,.46*L,L*.71,{fine:1,moss:0,tint:i%3?0x877968:0x595552,seed:i,a:i})
 }
 for(let i=0;i<27;i++){
  const x=-7+hash(i,6)*7,z=15+hash(i,10)*10
  const dx=.25+hash(i,1)*1.23,dz=sin(i)*.82
  b.beam('oak',i%3?0x392e24:0x786045,[x,ground(x,z)+.05,z],[x+dx,ground(x+dx,z+dz)+.04,z+dz],.056,.109)
 }
 // Four billets across each course, the way their father stacked it.
 if(!kit.part)return
 const stack=kit.part(m=>{
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
   const q=m.at(0,.071+.129*i,0,i%2?PI/2:0),x=(j-1.5)*.157
   log(q,[x,0,-.395],[x+.017,0,.34+.08*hash(i,j)],.078,{tint:j%2?0x584234:0x75513a,top:.072})
  }
 },11.05,ground(11.05,-3.45),-3.45,-.3)
 stack.visible=false
 return ({g})=>{
  const supplied=!!g.p?.jobs?.done?.['shanty.morning']
  if(supplied&&!stack.visible&&g.p.jobs.open?.['shanty.cut']?.s===0)g.sound?.emit('split',{at:{...kit.toWorld(11.05,-3.45),y:kit.site.y+stack.position.y},r:7,v:.38})
  stack.visible=supplied
 }
}

// A bundle of live willow by the well and the two pairs over the
// bending form. Leave the work apron at the shed clear for the canoe.
export function morningWork({b,ground}){
 const at=(x,z,a=0)=>b.at(x,ground(x,z),z,a)
 const well=at(-4.94,2.3)
 well.put('fishbasket',0,0,0,.23,1.2)
 for(let i=0;i<13;i++){
  const a=i*2.4,h=1.06+.7*hash(i),r=.07+.07*hash(i,8)
  const tip=(t,k=1)=>[r*sin(a)*k+.13*t*t,h*t,r*cos(a)*k]
  well.tube('oak',i%2?0x866039:0x736038,[tip(0),tip(.39),tip(.7,1.28),tip(1,2.1)],t=>.019-.013*t,5)
  well.tube('oak',0x736038,[tip(.7,1.28),tip(.93,2.6)],.005,4)
 }
 const bench=at(-23.6,24.64,.1)
 for(const f of sides){
  bench.box('oak',0x775439,f*.61,-.22,0,.16,.81,.65)
  bench.box('oak',0x9b7651,0,.58,f*.18,2.1,.09,.34)
 }
 for(let i=0;i<4;i++){
  const z=.156*(i-1.5),r=i<2?.68:.51
  const pt=t=>[r*sin(t),.63+.38*(1-cos(t)),z]
  for(let j=-6;j<6;j++)bench.beam('oak',i%2?0xe4b482:0xc88b5a,pt(j*.22),pt((j+1)*.22),.034,.114)
  for(let j=0;j<(i<2?2:1);j++)bench.box('oak',coal,j*.05,.649,z,.012,.006,.104)
 }
 const pot=at(4.72,29.89)
 pot.put('bucket',0,0,0,.2,1.26)
 pot.facets('plain',0x211718,0,.29,0,.17,.035,.17,15)
 pot.beam('oak',0x906f46,[0,.23,0],[.25,.68,0],.04,.067)
}
