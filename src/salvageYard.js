// The two tows lead through separate sheer legs. The broken ship's
// floor timbers hang in slings outboard of the guns, never on the stairs.
import {Mason} from './portsMason.js'
import {mix,hash} from './timbers.js'
const {sin,cos,PI}=Math
const brown=0x64432f,tar=0x2b2625,green=0x3f625e,iron=0x434141,cable=0x816c4d

function fishplate(b,a,z,r){
 b.tube('oak',brown,[a,mix(a,z,.92),z],t=>r*(1-.28*t),14)
 for(const d of [.035,.14,.59,.86,.969]){
  const q=r*(1.07-.28*d)
  b.tube('brass',d<.5?iron:green,[mix(a,z,d-.009),mix(a,z,d+.009)],q,14)
  for(const side of [-1,1]){
   const [x,y,u]=mix(a,z,d)
   b.tube('brass',0xad8158,[[x+side*(q-.027),y,u],[x+side*(q+.023),y,u]],.036,7)
  }
 }
}

function wreck(p){
 // The spalled outer edge, iron dogs, grown knees and weed on the ribs.
 const edge=(d,u,v)=>[d+.13*(v/3)**2,u+.41*(v/3)**2,v]
 for(let i=0;i<4;i++){
  const a=-3+hash(i,1)*.89,z=3-hash(i,2)*.85,y=-.22+.139*i
  const path=Array.from({length:11},(_,j)=>edge(0,y,a+(z-a)*j*.1))
  for(let j=1;j<path.length;j++)p.beam('oak',i%2?0x493528:0x614739,path[j-1],path[j],.143,.17)
  for(let j=0;j<5;j++)p.tube('oak',j%2?brown:0x867154,[edge(0,y-.055+.023*j,z-.03),edge(.04,y-.063+.021*j,z+.12+.39*hash(j,i))],t=>.027-.025*t,5)
 }
 for(let i=-2;i<=2;i++){
  const v=i*.96,m=p.at(...edge(0,0,v))
  const points=Array.from({length:20},(_,j)=>{
   const a=j/19*(.82+hash(i,0)*.67)
   return [-.04+.78*(1-cos(a)),.12+1.64*sin(a),0]
  })
  m.tube('oak',i%2?0x66503c:0x503727,points,t=>.122-.053*t,10)
  for(const y of [-.18,.06])m.tube('brass',iron,[[-.12,y,0],[.14,y,0]],.038,8)
  m.beam('brass',green,[.092,-.26,0],[.092,.19,0],.031,.15)
  for(let j=0;j<6;j++){
   const x=.086+.027*j,d=.21+hash(i,j)*.86
   m.tube('oak',j%2?0x3b4930:0x626039,[[x,0,0],[x,-.28,.1],[x+.05,-d,.14*sin(i+j)]],t=>.033*(1-.93*t),5)
  }
 }
}

export function salvageYard(b,fine,k,root,palette,lights){
 const height=k.floorY+9.8,z=k.half*.782
 const loads=[]
 for(const e of [-1,1]){
  const x=e*(k.width(.78)-.73),head=[x+e*2.62,height,z]
  const toe=u=>[e*(k.width(u)-.6),k.floorY,u*k.half]
  for(const u of [.65,.9]){
   const foot=toe(u)
   fishplate(b,foot,head,.245)
   const tie=[e*(k.width(u)-1.83),k.floorY+.16,foot[2]]
   b.beam('oak',tar,tie,foot,.295)
   b.beam('oak',brown,tie,mix(foot,head,.23),.165)
   b.tube('brass',iron,[foot,mix(foot,head,.07)],.271,12)
   if(fine){
    b.put('block',...mix(foot,head,.78),0,1.31)
    fine.cord([tie,head],.037,cable,6)
   }
  }
  const axle=[e*2.2,k.floorY+.18,z]
  b.tube('plain',tar,[axle,head],.055,7)
  b.tube('plain',tar,[[e*2.4,k.floorY+.18,z+3],head],.043,7)
  const tip=b.at(...head)
  tip.tube('oak',tar,[[0,0,-1.75],[0,0,1.75]],.211,16)
  for(const u of [-1.51,-.31,.31,1.51])tip.tube('brass',green,[[0,0,u-.08],[0,0,u+.08]],.24,14)
  if(fine)tip.put('shiplamp',0,-.79,0,0,1.47)
  lights.push(['halo',head[0],height-.58,z,2.7])
  const m=b.at(x,k.floorY,z,e*PI/2)
  m.beam('oak',tar,[-1,.13,0],[1,.13,0],.36,.26)
  for(const v of [-.78,.78])m.beam('oak',brown,[v,.13,-.62],[v,.13,.68],.24)
  if(!fine)continue
  m.put('windlass',0,.24,0,0,1.24)
  for(const u of [-1,1]){
   fine.cord([[x,k.floorY+.96,z+u*.21],[head[0],height+.18,z+u*1.35]],.046,cable,6)
   const pivot=b.at(...head)
   pivot.put('block',0,-.6,u*1.35,0,1.92)
  }
  // The purchase and the weight swing about the same pin.
  const rig=new Mason()
  const fall=e>0?7.29:6.73
  for(const u of [-1,1]){
   for(const off of [-.08,.08])rig.tube('oak',cable,[[off,0,u*1.35],[off,-fall+.92,u*1.41]],.039,6)
   rig.tube('brass',iron,[[0,.99-fall,u*1.41],[0,-fall-.32,u*1.41]],.058,10)
   for(const j of [-1,1])rig.tube('brass',0x695444,[[0,.74-fall,u*1.41],[j*.29,-fall-.09,u*1.41],[0,-fall-.38,u*1.41]],.035,7)
  }
  wreck(rig.at(0,-fall,0,e<0?PI:0))
  const load=rig.finish(palette)
  load.position.set(...head);root.add(load)
  loads.push(load)
 }
 if(!fine)return
 return (s,t,far)=>{
  for(let i=0;i<loads.length;i++){
   const load=loads[i]
   load.visible=load.matrixWorldAutoUpdate=far<510&&!s.ruse?.broken&&!(s.ruse?.stage>(i?0:1))
   if(!load.visible)continue
   load.rotation.z=-root.rotation.z*.57+.024*sin(t*1.35+i*1.6)
   load.rotation.x=-root.rotation.x*.61+.042*sin(t*1.09+i*2)
  }
 }
}

// A fluke and the hook beneath it. The tow cogs fly only the fluke.
export function salvageCloth(g,badge,post){
 g.save()
 g.fillStyle=post?'#567371':'#204854';g.fillRect(0,0,512,512)
 for(let i=0;i<12;i++){
  g.fillStyle=i%3===0?'#142f3a33':'#80a39718'
  g.fillRect(43*i,0,40,512)
 }
 g.fillStyle='#aac1ac'
 for(const x of [13,491])g.fillRect(x,0,7,512)
 if(badge){
  g.translate(256,post?275:229)
  g.scale(.88,1.08)
  for(const e of [-1,1]){
   g.save();g.scale(e,1)
   g.beginPath()
   g.moveTo(-1,23)
   g.bezierCurveTo(23,-83,116,-40,223,-151)
   g.bezierCurveTo(186,-43,160,9,94,17)
   g.quadraticCurveTo(20,20,-1,75)
   g.fill()
   g.fillStyle='#27484b'
   g.beginPath();g.moveTo(103,4);g.lineTo(163,-54);g.lineTo(132,-4);g.fill()
   g.restore()
  }
  if(!post){
   g.fillStyle='#d6a665'
   g.beginPath();g.moveTo(-12,69)
   g.bezierCurveTo(-12,158,-77,157,-90,98)
   g.lineTo(-70,114);g.lineTo(-91,54);g.lineTo(-137,102);g.lineTo(-116,94)
   g.bezierCurveTo(-111,210,13,201,13,69)
   g.lineTo(0,92);g.fill()
  }
 }
 g.restore()
}

// A sprung light by the sheer legs. Bed the patch against the curve
// over the leaded frame, leaving the centre light clear for the lookout.
export function boardLights(b,k,lights){
 for(const side of [-1,1]){
  const {a:start,b:end,y,head}=lights[side===1?0:lights.length-1]
  for(const j of [-1,0,1]){
   const point=t=>{
    const z=start-.13+(end-start+.26)*t,u=z/k.half
    return k.outer(side,u,(y+head)*.5+j*.265+side*(t-.5)*.69-k.sheer(u),.147)
   }
   for(let i=0;i<5;i++)b.beam('oak',j?0x543722:0x6f5036,point(i/5),point((i+1)/5),.089,.233)
   for(const t of [.054,.94]){
    const [x,h,z]=point(t)
    b.tube('brass',iron,[[x,h,z],[x+side*.071,h,z]],.036,9)
   }
  }
 }
}
