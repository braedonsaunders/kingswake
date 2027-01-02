import {otherCivic} from './otherWards.js'
// High-Anchor. Each ward is named for its crossing. The last two coordinates
// are the spring, on the level side of that same junction, clear of the carts.
const seats=[
 ['Anchor Market',33167,-8730,33174.62,-8697.65,0x922f27,['market','shop','inn','shop']],
 ['The Wool Green',32892,-9269,32871,-9265,0x466145,['row','shop','workshop','stable']],
 ['Goldsmiths’ Rise',33457,-8900,33476,-8908,0x943532,['shop','workshop','smithy','shop']],
 ['The High Steps',34059,-9609,34080,-9613,0x324571,['house','school','bath','house']],
 ['The Carters',34090,-8525,34105,-8510,0x765532,['stable','warehouse','inn','smithy']],
 ['The Dye Vats',34764,-8884,34749,-8869,0x3c4c89,['workshop','warehouse','row','shop']],
 ['Belfry Hill',33427,-10125,33412,-10110,0x42564b,['chapel','house','school','house']],
 ['The North Watch',34740,-10154,34740,-10175,0x60313c,['smithy','stable','inn','workshop']],
 ['Ragged Hem',34225,-7934,34217,-7915,0x826445,['row','row','workshop','inn']],
 ['Tanners’ Bank',34951,-7896,34930,-7900,0x713c28,['workshop','warehouse','workshop','row']]
]
// The ten largest suitable fronts beside these crossings in the survey.
// Keep the original dimensions, path and door, including after a rebake.
export const hillMill='L-306.118210887948380'
const halls=['L-242.235485100129','L-306.25888471351555','L-242.23886412215421',
 'L-306.56016628136344','L-242.27117235825941','L-241.152508924539429',
 'L-306.254455651275796','L-305.60859235233528','L-242.46483030791529','L-241.75445123756205']
export const anchorSeats=seats.map(([name,x,z,wx,wz,colour,trades],i)=>{
 const ward={city:'crown',people:'human',name,colour,paved:true}
 return {name,x,z,wx,wz,colour,trades,i,hall:halls[i],inner:{...ward,tier:3},outer:{...ward,tier:2}}
})
function nearest(x,z){
 let best,low=Infinity
 for(const s of anchorSeats){
  const d=(s.x-x)**2+(s.z-z)**2
  if(d<low){low=d;best=s}
 }
 return best
}
export function anchorWard(x,z){
 const d=(x-33800)**2+(z+9150)**2
 if(d>4000**2)return null
 const s=nearest(x,z)
 return d<=1400**2?s.inner:s.outer
}

// A trade street follows the survey frontage, never the rear of a house.
// Preserve civic lots, and the scale and doors of each surveyed plan.
export function dressAnchor(lot){
 const {x,z,seed,kind}=lot
 if(!anchorWard(x,z))return lot
 const s=nearest(x,z),p=lot.road||lot
 lot.city='crown'
 if(lot.id===hillMill){
  Object.assign(lot,{kind:'mill',floors:3,colour:s.colour})
  return lot
 }
 if(lot.id===s.hall){
  Object.assign(lot,{kind:'hall',seat:s.name,colour:s.colour,floors:3})
  return lot
 }
 // Continue the flanking quarters of the old stair along the same streets.
 const across=(x-33128.8)*.972+(z+8496.7)*.235
 if((x-33128.8)**2+(z+8496.7)**2<300**2){
  lot.people=across< -95?'krell':across<0?'elf':across>95?'orc':'human'
 }
 const dx=p.x-s.x,dz=p.z-s.z
 const guild=Math.abs(.55*(p.x-33214)-.835*(p.z+9058))<6&&p.x>33010&&p.x<33670
 if(kind==='house'||kind==='row'){
  if(guild)lot.kind=['shop','workshop','smithy','shop'][seed%4]
  else if(dx*dx+dz*dz<145**2&&seed%7<4)lot.kind=s.trades[seed%4]
  else if(s.i===8)lot.kind='row'
  if(s.i===3)lot.floors=Math.max(3,lot.floors)
  if(s.i===8)lot.floors=Math.min(2,lot.floors)
 }
 if(s.i===9&&lot.kind==='workshop'&&seed%3)lot.trade='tanner'
 return lot
}

// Distances along each curtain at which surveyed roads cross the line.
// All widths include the two piers. Wide openings carry the king's road.
const curtain=[
 [32817,-8701,33065,-9090,[[58.41],[88.78],[142.39],[215.41,14],[410.4]]],
 [33065,-9090,33611,-8731,[[23.4],[140.73,12],[283.57],[431.12,12]]],
 [33611,-8731,33411,-8418,[[46.22],[143.17],[245,14],[289.52]]],
 // The old high curtain commands the six streets coming down the ridge.
 [33460,-9494,34230,-9494,[[67.4],[245.88],[419.78,14],[602.89,14],[672.25],[754.53]]]
]
export const anchorCivic=[]
for(const [x,z,X,Z,gates] of curtain){
 const L=Math.hypot(X-x,Z-z),c=(X-x)/L,s=(Z-z)/L,yaw=Math.atan2(-s,c)
 function piece(kind,a,w,h){
  if(z===-9494)h+=kind==='wall'?4:7
  anchorCivic.push({kind,x:x+c*a,z:z+s*a,w,h,yaw,city:'crown'})
 }
 function run(a,b){
  const n=Math.ceil((b-a)/6)
  for(let i=0;i<n;i++)piece('wall',a+(i+.5)*(b-a)/n,(b-a)/n,6.2)
 }
 let start=x===32817?-13:0
 for(const [at,w=10] of gates){
  run(start,at-w/2)
  piece('arch',at,w,w>10?11:9)
  start=at+w/2
 }
 run(start,L+(X===33411?7:0))
 piece('bastion',x===32817?-10:0,6,13)
 if(z===-9494)for(const at of [151,338,503,L])piece('bastion',at,7,17)
 if(X===33411)piece('bastion',L+4,6,13)
}
export const anchorSquares=[]
for(const {i,x,z,wx,wz,colour} of anchorSeats){
 anchorCivic.push({kind:'well',city:'crown',x:wx,z:wz,w:3,h:3.5,yaw:Math.atan2(x-wx,z-wz),colour})
 anchorSquares.push({x:wx,z:wz,r:i===0?22:i===1||i===6?21:6,green:i===1||i===6})
}

// Anchor Market. The four rows follow the axes of the king's road
// and the cross street. A break between threes leaves four ways in.
export const marketOrigin={x:anchorSeats[0].wx,z:anchorSeats[0].wz,yaw:-.575}
function onSquare(kind,u,v,a,w,h,trader){
 const {x,z,yaw}=marketOrigin,c=Math.cos(yaw),s=Math.sin(yaw)
 anchorCivic.push({kind,city:'crown',x:x+c*u+s*v,z:z-s*u+c*v,yaw:yaw+a,w,h,trader})
}
for(let i=0;i<4;i++){
 const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
 for(const [j,u] of [-12,-7.5,-3,3,7.5,12].entries()){
  onSquare('stall',c*u-s*15,-s*u-c*15,a,3.84,3.1,i*6+j)
 }
}
onSquare('cart',-7,6,.33,2.6,2)
onSquare('cart',7,-6,2.93,2.6,2)

// Local buckets are shared by the bake, navigation and munitions. Doorways
// are reserved against construction but passable under the lintel.
const cells=new Map(),key=(x,z)=>x+4096*z
function index(o){
 const r=Math.ceil(o.w/2)+3
 const shape={...o,c:Math.cos(o.yaw||0),s:Math.sin(o.yaw||0)}
 for(let i=Math.floor((o.x-r)/64);i<=Math.floor((o.x+r)/64);i++)
 for(let j=Math.floor((o.z-r)/64);j<=Math.floor((o.z+r)/64);j++){
  const k=key(i,j)
  if(!cells.has(k))cells.set(k,[])
  cells.get(k).push(shape)
 }
}
for(const o of [...anchorCivic,...otherCivic])if(o.kind!=='lamp')index(o)
// Bound by the sheet owner so the plan itself needs no sheet imports.
let excluded
export function setWardExclusions(test){excluded=test}
function hit(x,z,pad,includeBanks,y,chart){
 for(let i=Math.floor((x-pad)/64);i<=Math.floor((x+pad)/64);i++)
 for(let j=Math.floor((z-pad)/64);j<=Math.floor((z+pad)/64);j++){
  const group=cells.get(key(i,j))
  if(!group)continue
  for(const o of group){
   if(!includeBanks&&o.kind==='bank')continue
   const a=x-o.x,b=z-o.z,arch=o.kind==='arch',u=Math.abs(a*o.c-b*o.s)
   if(o.kind==='well'||o.kind==='bastion'){
    if(a*a+b*b>(o.w/2+pad)**2)continue
   }else if(u>o.w/2+pad||Math.abs(a*o.s+b*o.c)>(arch?1.7:o.kind==='stall'?1.06:o.kind==='cart'?2:.93)+pad)continue
   if(excluded?.(o.x,o.z,o.w/2))continue
   if(!chart)return true
   const h=y-chart.height(o.x,o.z)
   if(o.kind==='stall'&&u<1.64-pad){
    if(a*o.s+b*o.c<.39-pad&&h<2.25)continue
    if(pad===0&&h>1.12&&h<2.25)continue
   }
   if(h>o.h+(arch?5.3:0)+pad||h< -3-pad)continue
   if(arch){
    const radius=o.w/2-1.25
    const ceiling=o.city==='crown'?5.72-Math.max(0,u+pad-.61*radius):2.72+Math.sqrt(Math.max(0,radius**2-(u+pad)**2))
    if(u+pad<radius&&h+pad<ceiling)continue
   }
   return true
  }
 }
 return false
}
export const wardSolid=(x,y,z,pad=0,chart)=>hit(x,z,pad,true,y,chart)
export function wardReserved(x,z,r=0,includeBanks=true){
 return hit(x,z,r,includeBanks)||anchorSquares.some(p=>(x-p.x)**2+(z-p.z)**2<(r+p.r)**2)
}
export function anchorOpen(x,z,pad=0,includeBanks=true){
 return x>32000-pad&&x<35300+pad&&z> -10500-pad&&z< -7500+pad&&wardReserved(x,z,pad+2,includeBanks)
}
