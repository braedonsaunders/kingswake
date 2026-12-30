import {verge} from '../../shared/roadVerge.js'
import * as T from 'three/webgpu'
import {Mason,sides} from '../portsMason.js'
import {bridgePoint,archSoffit} from '../../shared/bridgePlan.js'
import {reserveAt} from '../../shared/reserves.js'

const {min,max,round,ceil}=Math
const steel=0x3b5254,edge=0x607272,joint=0x28383b,bolt=0x99a59c,ochre=0xd59d4b
const deck=[0x997755,0x876b50,0x8d755d,0xa38463,0x967b58,0x8d7153]
const stone=[0xa39c8c,0x968d7c,0xb7ab90,0xa69c87]
function frame(b,o,d){
 const q=bridgePoint(o,d)
 return b.at(q.x-o.x,q.y,q.z-o.z,q.a)
}
function point(o,d,u,h){
 const q=bridgePoint(o,d,u,h)
 return [q.x-o.x,q.y,q.z-o.z]
}
function lantern(m,x,h){
 m.box('plain',joint,x,h,0,.28,.1,.28)
 m.box('fire',0xffb853,x,h+.1,0,.18,.29,.18)
 m.box('plain',joint,x,h+.39,0,.32,.08,.32)
 for(const f of sides)m.box('plain',joint,x+.092*f,h+.1,0,.024,.29,.2)
}
// Tapered ends break the ice before it can bear on the full width.
function pier(b,o,d){
 const m=frame(b,o,d),q=bridgePoint(o,d),r=o.w/2+.35,bottom=o.level-q.y-4
 const n=ceil((-o.depth-bottom)/.76),lift=(-o.depth-bottom)/n
 for(let i=0;i<n;i++){
  const y=bottom+i*lift,c=stone[i%4],w=.84+(n-i)*.018
  m.box('stone',c,0,y,0,2*r,lift,2*w)
  for(const f of sides){
   const a=[r*f,y,-w*f],k=[(r+w*1.3)*f,y,0],l=[r*f,y,w*f]
   const top=([x,Y,z])=>[x,Y+lift,z]
   for(const [p,q] of [[a,k],[k,l]])m.face('stone',c,p,top(p),top(q),q)
   m.face('stone',c,top(a),top(l),top(k))
  }
 }
 m.box('stone',0xc6bba7,0,-o.depth-.28,0,2*r+.26,.28,2.22)
}
function* floor(b,o,start,end){
 const n=round((end-start)/.25),step=(end-start)/n
 for(let i=0;i<n;i++){
  const m=frame(b,o,start+(i+.5)*step)
  m.box('boardwood',deck[(i*7+o.road)%6],0,-.12,0,o.w,.12,step-.008)
  if(i%64===63)yield
 }
 const wood=o.kind==='king'||o.kind==='covered'
 const cover=wood?'boardwood':'plain',tint=wood?0x795838:steel
 const count=ceil((end-start)/3.6)
 for(let i=0;i<count;i++){
  const a=start+(end-start)*i/count,z=start+(end-start)*(i+1)/count
  for(const u of [-.42,0,.42])b.beam(cover,wood?0x624329:joint,point(o,a,u*o.w,-.32),point(o,z,u*o.w,-.32),.24,.4)
  const m=frame(b,o,a)
  m.box(cover,tint,0,-o.depth,0,o.w+.42,o.depth-.12,.24)
  for(const f of sides){
   const x=f*(o.w/2-.05)
   m.box(cover,tint,x,0,0,.135,1.12,.135)
   for(const [h,w] of [[.13,.2],[.57,.06],[1.08,.1]])b.beam(cover,!wood&&h===1.08?edge:tint,point(o,a,x,h),point(o,z,x,h),w,w)
  }
 }
}
function* through(b,o,start,end){
 const count=max(6,round((end-start)/11)*2),step=(end-start)/count,r=o.w/2+.08
 const high=min(8.4,5.4+(end-start)*.024)
 const d=i=>start+step*i,H=i=>i===0||i===count?0:high-.7*((2*i/count-1)**2)
 const bar=(a,z,w,t=w,c=steel)=>b.beam('plain',c,a,z,w,t)
 for(let i=0;i<=count;i++){
  const m=frame(b,o,d(i)),h=H(i)
  for(const f of sides){
   const x=r*f,pt=(j,y)=>point(o,d(j),x,y)
   if(h){
    for(const g of sides)m.box('plain',steel,x,0,g*.115,.22,h,.073)
    m.box('plain',edge,x,0,0,.078,h,.21)
   }
   if(i<count){
    bar(pt(i,-.27),pt(i+1,-.27),.38,.5)
    bar(pt(i,h),pt(i+1,H(i+1)),.37,.33)
    if(i&&i<count-1){
     const j=i<count/2?i:i+1
     for(const g of sides)bar(point(o,d(j),x+g*.088,H(j)),point(o,d(2*i+1-j),x+g*.088,0),.056,.112,edge)
    }
   }
   // Paired gussets and the two rows of rivets facing the road.
   for(const y of h?[.34,h-.2]:[.34]){
    m.box('plain',joint,x,y-.39,0,.4,.78,.69)
    for(const g of sides)for(const j of [-1,0,1])m.box('plain',bolt,x-f*.209,y+j*.246-.03,g*.24,.046,.06,.06)
   }
   if(!h){
    m.box('plain',joint,x,-.48,0,.52,2.1,.5)
    m.box('plain',ochre,x,1.29,0,.54,.16,.52)
    if(!reserveAt(o.x,o.z))lantern(m,x,1.62)
   }
  }
  if(h){
   m.box('plain',steel,0,h-.24,0,2*r,.3,.23)
   if(i<count-1)for(const f of sides)bar(point(o,d(i),f*r,h-.13),point(o,d(i+1),-f*r,H(i+1)-.13),.09,.09,edge)
   for(const f of sides)m.beam('plain',edge,[r*f,h-1.54,0],[(r-1.47)*f,h-.15,0],.18,.18)
   if(i===1||i===count-1){
    m.box('plain',edge,0,h-.86,0,2*r,.13,.18)
    for(let j=-5;j<5;j++)m.beam('plain',steel,[r*j/5,h-(j%2?.24:.84),0],[r*(j+1)/5,h-(j%2?.84:.24),0],.09)
    m.box('plain',joint,0,h-.93,0,1.28,.84,.29)
    for(const f of sides)m.box('plain',ochre,0,h-.81,f*.15,1,.09,.02)
   }
  }
  yield
 }
}
// Read the lowest closed soffit in the channel, rounded down. Hang
// both boards on the fixed side of the lift, facing approaching boats.
function clearance(b,o){
 if(reserveAt(o.x,o.z))return
 const low=min(...o.p.map(p=>p[1]))-o.level-o.depth
 const label=(Math.floor(low*10)/10).toFixed(1)+'M'
 const at=o.long/2
 for(const f of sides){
  const m=frame(b,o,at).at(f*(o.w/2+.37),0,0,f*Math.PI/2)
  m.box('plain',joint,0,-.54,0,1.86,.63,.14)
  enamel(m.at(0,0,.082),label,-.23,1.66,.44)
 }
}
export function* crossing(kit,o){
 if(o.kind==='lift')return yield* vertical(kit,o)
 if(o.kind==='through'||o.kind==='arch')clearance(kit.b,o)
 if(o.kind==='bascule')return yield* bascule(kit,o)
 const {b}=kit
 yield* floor(b,o,0,o.long)
 if(o.kind==='arch'||o.kind==='culvert')return yield* arch(b,o)
 for(const d of o.piers)pier(b,o,d)
 if(o.kind==='covered')yield* covered(b,o)
 else if(o.kind==='pony')yield* pony(b,o)
 else if(o.kind==='king')king(b,o)
 else for(let i=1;i<o.piers.length;i++)yield* through(b,o,o.piers[i-1],o.piers[i])
}
export function warmBridges(stage,palette){
 const b=new Mason()
 for(const key of ['plain','fire','boardwood','stone','rock','oak'])b.box(key,0xffffff,0,0,0,1,1,1)
 for(const m of b.finish(palette).children){
  stage.warm(m.geometry,m.material)
  if(m.material===palette.plain||m.material===palette.boardwood)stage.warm(m.geometry,m.material,{kind:'moves'})
 }
}
// The two leaves turn on separate trunnions. Build in bridge coordinates,
// then rotate the stage instance about its hinge instead of rebuilding it.
function moving(kit,o,b,d,u,h,axis,angle){
 const {stage,palette,moves}=kit,q=bridgePoint(o,d,u,h)
 const origin=new T.Vector3(q.x,q.y,q.z)
 const dir=axis==='gate'||axis==='exit'||axis==='rail'?new T.Vector3(Math.sin(q.a),0,Math.cos(q.a)):new T.Vector3(Math.cos(q.a),0,-Math.sin(q.a))
 const pivot=new T.Matrix4().makeTranslation(...origin.toArray()),rotation=new T.Matrix4(),pose=new T.Matrix4(),offset=new T.Matrix4().makeTranslation(o.x-q.x,-q.y,o.z-q.z)
 const part=b.finish(palette)
 const handle=stage.add(part,{kind:'moves',shadow:true})
 let last
 moves.push({
  update(state){
   const t=axis==='gate'||axis==='exit'?1-state[axis]:state.lift
   const now=axis==='rail'?state.exit+t:t
   if(now===last)return
   last=now
   if(axis==='hoist')rotation.makeTranslation(0,t*angle,0)
   else if(axis==='rope')rotation.makeScale(1,1+t*angle,1)
   else if(axis==='rail')rotation.makeRotationAxis(dir,(1-state.exit)*angle).setPosition(0,t*o.travel,0)
   else rotation.makeRotationAxis(dir,t*angle)
   handle.move(pose.copy(pivot).multiply(rotation).multiply(offset))
  },
  remove(){handle.remove();for(const m of part.children)m.geometry.dispose()}
 })
}
function keeper(m,x){
 m.box('plain',joint,x,-.58,0,4.1,.48,4.6)
 m.box('boardwood',0x873e29,x,-.1,0,3.6,2.96,4)
 for(const f of sides){
  m.box('plain',0xeddbb3,x,1.1,2*f,2.7,1.25,.09)
  for(const g of sides){
   m.box('fire',0xf9b448,x+g*.64,1.19,2.06*f,1.18,1.06,.04)
   m.box('plain',joint,x+g*.64,1.19,2.1*f,.045,1.06,.05)
  }
  m.box('plain',joint,x,1.76,2.1*f,2.53,.052,.05)
  m.box('plain',joint,x,1.04,2.11*f,2.85,.086,.33)
  m.box('boardwood',0xe6d6ac,x+1.78*f,.04,0,.13,2.86,.18)
  m.beam('plain',joint,[x,3.85,0],[x+2.25*f,2.72,0],.19,4.7)
  m.face('boardwood',0x873e29,[x-1.8*f,2.85,2*f],[x+1.8*f,2.85,2*f],[x,3.82,2*f])
 }
 m.box('boardwood',0x674331,x-1.84,.02,0,.12,2.34,1.02)
 m.box('plain',0xd7cab7,x-1.89,1.37,0,.06,.76,.65)
 m.box('plain',0x824022,x+1.34,3,1,.4,1.4,.48)
 m.box('plain',joint,x+1.34,4.4,1,.55,.15,.61)
}
function* bascule(kit,o){
 const {b}=kit,[a,l,r,z]=o.piers
 for(const d of o.piers)pier(b,o,d)
 yield* floor(b,o,0,l)
 yield* floor(b,o,r,o.long)
 yield* through(b,o,a,l-3)
 yield* through(b,o,r+3,z)
 for(const f of sides){
  const d=f===1?l:r,m=frame(b,o,d),width=o.w/2
  const leaf=new Mason(),end=o.long/2
  yield* floor(leaf,o,min(d,end),max(d,end))
  for(const g of sides){
   const x=g*(width+.1)
   m.box('plain',joint,x,-.8,0,.64,2.14,.84)
   m.box('plain',ochre,x,.56,0,.68,.34,.87)
   const at=t=>point(o,d+t*f,x,2.44-t*.101)
   leaf.beam('plain',steel,at(0),at(17),.31,.28)
   for(let i=0;i<8;i++){
    const s=i*17/8
    leaf.beam('plain',edge,at(s),point(o,d+f*(s+17/8),x,.18),.13)
    leaf.beam('plain',steel,at(s),point(o,d+s*f,x,0),.14)
   }
   // The heels descend beside the fixed girders as the leaves lift.
   const heel=x+g*.77
   leaf.beam('plain',joint,at(0),point(o,d-2.25*f,heel,0),.4)
   leaf.beam('plain',edge,point(o,d+2*f,x,0),point(o,d-2.25*f,heel,0),.36)
   frame(leaf,o,d-2.25*f).box('plain',joint,heel,-.82,0,.72,1.36,1.55)
   lantern(m,x,1.34)
  }
  moving(kit,o,leaf,d,0,0,'lift',-f*1.42)
  // Shut the entering lane first. The other arm stays up for people
  // already crossing to leave the bridge on their right.
  gates(kit,o,d,f)
 }
 lodge(b,o)
 signals(kit,o)
}
// Leave the road clear and hang a single enamel board facing each approach.
function signals(kit,o){
 const {b}=kit,r=o.w/2
 const label=(Math.floor(o.clearance*10)/10).toFixed(1)+'M DOWN'
 for(const side of sides){
  const board=frame(b,o,o.left-1.7).at(side*(r+2.54),0,0,side*Math.PI/2)
  for(const x of [-1.6,1.6])board.box('plain',joint,x,2.69,-.68,.12,.15,1.36)
  board.box('plain',joint,0,2.1,0,4.85,1.48,.17)
  for(const y of [2.17,3.45])board.box('plain',ochre,0,y,.095,4.67,.05,.02)
  enamel(board.at(0,0,.095),label,3.12,3.44,.44)
  enamel(board.at(0,0,.095),'OPENS FOR SHIPS',2.57,4.43,.35)
  for(const at of [o.left,o.right]){
   const post=frame(b,o,at)
   const x=side*(r+2.22)
   post.box('plain',joint,side*(r+1.5),-.3,0,2.09,.35,.69)
   post.box('plain',joint,x,0,0,.23,1.64,.26)
   post.box('plain',joint,x,1,0,.87,.86,.59)
   post.box('plain',ochre,x,1.83,0,1,.1,.72)
  }
 }
 for(const green of [false,true]){
  const bulbs=new Mason()
  for(const at of [o.left,o.right])for(const side of sides){
   const m=frame(bulbs,o,at)
   m.box('fire',green?0x13ff74:0xff1007,side*(r+2.69),1.09,0,.26,.68,.54)
  }
  const part=bulbs.finish(kit.palette)
  part.position.set(o.x,0,o.z);part.updateMatrixWorld()
  const handle=kit.stage.add(part,{shadow:false})
  let lit
  kit.moves.push({
   update(state){if(lit!==state.green){lit=state.green;handle.show(green===lit)}},
   remove(){handle.remove();for(const m of part.children)m.geometry.dispose()}
  })
 }
}
function gates(kit,o,d,f){
 const stop=d-f*5,post=frame(kit.b,o,stop),width=o.w/2
 for(const g of sides){
  const gate=new Mason(),arm=frame(gate,o,stop)
  post.box('plain',joint,-g*width,0,0,.32,1.45,.37)
  for(let i=0;i<6;i++)arm.box('plain',i%2?0xbc351e:0xffedd2,g*(-width+(i+.5)*o.w/12),1,0,o.w/12,.23,.12)
  moving(kit,o,gate,stop,-g*width,1.12,g===f?'gate':'exit',g*Math.PI/2)
  if(o.travel){
   const rail=new Mason(),m=frame(rail,o,d+f*.22)
   m.box('plain',ochre,-g*width/2,.94,0,width,.17,.1)
   moving(kit,o,rail,d+f*.22,-g*width,1.025,'rail',g*Math.PI/2)
  }
 }
}
function lodge(b,o){
 const m=frame(b,o,o.left-7),x=o.w/2+2.5
 keeper(m,x)
 m.box('stone',0xab9e84,x,o.level-m.y-5,0,2.7,m.y-o.level+4.45,3.5)
 lantern(m,x-1.87,2.36)
}
function* tower(kit,o,d,f,iron,trim,height,weights,ropes,returns){
 const {b}=kit,m=frame(b,o,d),w=o.w/2+1.12,H=height
 const wheel=new Mason(),hub=frame(wheel,o,d)
 const centre=-1.68*f
 pier(b,o,d)
 m.box('stone',0xa9a18b,0,o.level-m.y-4,centre,w*2+1.4,m.y-o.level+3.37,4.12)
 m.box('stone',0xc8bca0,0,-.72,centre,w*2+1.66,.55,4.35)
 for(const side of sides){
  const x=w*side
  // Piles and rubbing strakes reach past the cutwaters.
  for(let i=0;i<5;i++){
   const u=(w-1.2+i*.81)*side
   m.round('boardwood',deck[i],u,o.level-m.y-4,1.32*f,.21,5.45,.19,7)
  }
  for(const y of [.24,.94])m.box('boardwood',0x75472a,side*(w+.42),o.level-m.y+y,1.52*f,4.03,.32,.25)
  const step=(H-1.35)/9
  for(const z of [0,-3.36*f]){
   m.box('plain',iron,x,-.22,z,.42,H+.22,.48)
   for(const g of sides)m.box('plain',trim,x+g*.24,-.22,z,.064,H+.22,.66)
   m.box('plain',joint,x,0,z,.83,1.57,.86)
   for(const y of [.15,1.36])m.box('plain',ochre,x,y,z,.86,.14,.89)
  }
  for(let j=0;j<9;j++){
   const y=step*j
   for(const k of sides){
    const z=centre+k*1.68
    m.beam('plain',iron,[x,y,z],[x,y+step,2*centre-z],.22,.2)
    m.box('plain',joint,x,y,z,.59,.66,.84)
    for(const v of [-.16,.16])for(const u of [-.29,.29])m.box('plain',bolt,x+side*.31,y+.29+v,z+u,.05,.075,.075)
   }
   m.box('plain',trim,x,y,centre,.23,.25,3.36)
  }
  // One groove to the span, the other fall to the cast iron weight.
  const wt=frame(weights,o,d)
  wt.box('plain',joint,x,H-5.2,-f*3.36,1.58,3.89,1.17)
  for(let i=0;i<6;i++)wt.box('plain',i===5?ochre:iron,x,H-5.14+i*.61,-f*3.36,1.67,.13,1.3)
  for(const g of sides){
   frame(ropes,o,d).box('plain',joint,x+g*.105,1.45,0,.08,H-1.45,.08)
   frame(returns,o,d).box('plain',joint,x+g*.105,H-1.4,-f*3.36,.08,1.4,.08)
  }
  const at=j=>[x,H+1.68*Math.sin(Math.PI*j/12),centre+1.68*Math.cos(Math.PI*j/12)]
  for(let j=0;j<24;j++){
   hub.beam('plain',trim,at(j),at(j+1),.29,.22)
   if(!(j%3))hub.beam('plain',ochre,[x,H,centre],at(j),.16,.14)
  }
  hub.box('plain',joint,x,H-.29,centre,.9,.58,.58)
  yield
 }
 for(const z of [0,-f*3.36]){
  for(const y of [H-3.8,H-1.36])m.box('plain',iron,0,y,z,w*2,.44,.46)
  for(let j=0;j<6;j++)m.beam('plain',trim,[(j/3-1)*w,H-(j%2?1.15:3.6),z],[((j+1)/3-1)*w,H-(j%2?3.6:1.15),z],.21)
 }
 m.box('plain',iron,0,H-1.18,centre,w*2+1,.42,4.94)
 m.box('plain',trim,0,H-.76,centre,w*2+1.3,.17,5.09)
 for(const side of sides)lantern(m.at(0,0,centre),side*(w-1),H-.6)
 if(o.road===36){
  m.box('boardwood',0x994b34,0,H-.59,centre,4.13,2.74,3.93)
  for(const g of sides){
   for(const x of [-1,0,1])m.box('fire',0xe8ab64,x,H+.27,centre+g*1.99,.78,1.03,.08)
   m.beam('plain',iron,[0,H+3.34,centre],[g*2.54,H+2.08,centre],.28,4.67)
  }
 }else for(const g of sides)m.beam('plain',iron,[0,H+1.91,centre],[g*(w-.52),H-.54,centre],.29,.4)
 moving(kit,o,wheel,d+centre,0,H,'wheel',-f*o.travel/1.68)
 gates(kit,o,d,f)
}
function* vertical(kit,o){
 const {b}=kit,span=new Mason(),weights=new Mason(),ropes=new Mason(),returns=new Mason()
 const iron=o.road===36?0x294c4b:o.id==='bridge35.217'?0x843c2d:steel
 const trim=o.road===36?0x678a79:o.id==='bridge35.217'?0xbe7550:edge
 const H=o.travel+7.6
 yield* floor(b,o,0,o.left)
 yield* floor(b,o,o.right,o.long)
 for(const [a,z] of [[0,o.left],[o.right,o.long]])if(z-a>12){
  const count=ceil((z-a)/3.1)
  for(const f of sides){
   const p=(i,y)=>point(o,a+(z-a)*i/count,f*(o.w/2-.07),y)
   for(let j=0;j<count;j++){
    b.beam('plain',iron,p(j,1.83),p(j+1,1.83),.18)
    b.beam('plain',iron,p(j,0),p(j,1.83),.17)
    b.beam('plain',trim,p(j,j%2?1.83:0),p(j+1,j%2?0:1.83),.13)
   }
  }
 }
 yield* floor(span,o,o.left,o.right)
 yield* through(span,o,o.left,o.right)
 for(const [d,f] of [[o.left,1],[o.right,-1]])yield* tower(kit,o,d,f,iron,trim,H,weights,ropes,returns)
 lodge(b,o)
 signals(kit,o)
 moving(kit,o,span,o.mid,0,0,'hoist',o.travel)
 moving(kit,o,weights,o.mid,0,0,'hoist',-o.travel)
 moving(kit,o,ropes,o.mid,0,H,'rope',-o.travel/(H-1.45))
 moving(kit,o,returns,o.mid,0,H,'rope',o.travel/1.4)
}
// Each masonry bay has a clear opening at the crown. Follow the surveyed
// deck over it so the springing can meet different heights on either bank.
function* arch(b,o){
 const bays=[0,...o.piers,o.long],r=o.w/2
 for(const d of o.piers)pier(b,o,d)
 for(let j=1;j<bays.length;j++){
  const start=bays[j-1],width=bays[j]-start
  const p=(t,x,h)=>point(o,start+t*width,x,h)
  for(let i=0;i<20;i++){
   const t=i/20,u=(i+1)/20,lo=archSoffit(o,t),hi=archSoffit(o,u)
   const tint=stone[(i+j)%4]
   for(const f of sides){
    const x=r*f,a=f>0?t:u,z=f>0?u:t,h=f>0?lo:hi,k=f>0?hi:lo
    b.face('stone',tint,p(a,x,h),p(a,x,-.1),p(z,x,-.1),p(z,x,k))
    const X=x+.09*f
    b.face('stone',i===9||i===10?0xe0cca4:0xc0b199,p(a,X,h),p(a,X,h+.39),p(z,X,k+.39),p(z,X,k))
   }
   b.face('stone',0x897e6d,p(t,r,lo),p(u,r,hi),p(u,-r,hi),p(t,-r,lo))
  }
  yield
 }
}
// Rafter pairs carry the roof of the covered crossing. The openings above
// the siding leave a driver a glimpse of the water and the opposite shore.
function* covered(b,o){
 const count=ceil(o.long/3),r=o.w/2
 for(let i=0;i<=count;i++){
  const d=o.long*i/count,m=frame(b,o,d)
  for(const f of sides){
   m.box('boardwood',0x9d7748,f*r,0,0,.25,4.55,.25)
   m.beam('boardwood',0xb29261,[f*r,3,0],[f*(r-1),4.45,0],.16)
   m.beam('boardwood',0x724527,[f*(r+.38),4.34,0],[0,5.8,0],.2)
   if(i===count)continue
   const e=o.long*(i+1)/count
   const pt=(s,x,y)=>point(o,s,f*x,y)
   b.beam('boardwood',0x834128,pt(d,r,3),pt(e,r,3),.2,.18)
   b.beam('boardwood',0xa57543,pt(d,r-.12,.24),pt(e,r-.12,3),.16)
   const a=f>0?d:e,z=f>0?e:d
   b.face('plain',0x503f35,pt(a,0,5.85),pt(z,0,5.85),pt(z,r+.45,4.39),pt(a,r+.45,4.39))
   b.face('boardwood',0x795634,pt(a,r+.45,4.36),pt(z,r+.45,4.36),pt(z,0,5.82),pt(a,0,5.82))
   const n=ceil((e-d)/.28)
   for(let j=0;j<n;j++)frame(b,o,d+(j+.5)*(e-d)/n).box('boardwood',j%3?0x953722:0x83331e,f*(r+.13),0,0,.1,2.88,(e-d)/n-.013)
  }
  m.box('boardwood',0xc6ac7c,0,4.38,0,o.w+.36,.21,.22)
  if(!i||i===count){
   const f=i?1:-1
   m.face('boardwood',0xa94225,[-r*f,4.55,0],[r*f,4.55,0],[0,5.8,0])
   for(const g of sides){
    m.box('plain',0xeadcc4,g*r,0,f*.21,.32,4.45,.16)
    m.beam('plain',0xe9dbb4,[g*(r+.47),4.38,f*.22],[0,5.89,f*.22],.21)
   }
   lantern(m.at(0,0,f*.19),0,4.57)
  }
  yield
 }
}
function* pony(b,o){
 for(const f of sides){
  const m=frame(b,o,f>0?o.long:0).at(f*(o.w/2-.1),0,0,f>0?0:Math.PI)
  m.box('plain',joint,0,0,0,.1,2.32,.1)
  m.box('plain',0xf8e2a3,0,1.78,0,.93,.66,.18)
  enamel(m.at(0,0,.102),'5T',2.11,.75,.43,0x592e1d)
 }
 const n=ceil(o.long/3)
 for(let i=0;i<n;i++){
  for(const f of sides){
   const x=f*(o.w/2+.06),p=(j,h)=>point(o,o.long*j/n,x,h)
   const top=j=>p(j,j===0||j===n?0:1.92)
   b.beam('plain',0x743c27,top(i),top(i+1),.21,.17)
   if(i){
    b.beam('plain',0x84462b,p(i,0),top(i),.14,.17)
    if(i+1<n){
     b.beam('plain',0x6d372a,p(i,0),top(i+1),.09)
     b.beam('plain',0x6d372a,p(i+1,0),top(i),.09)
    }
   }
  }
  yield
 }
}
function king(b,o){
 const ends=[0,...o.piers,o.long]
 for(let i=1;i<ends.length;i++)for(const f of sides){
  const x=f*o.w/2,mid=(ends[i-1]+ends[i])/2
  const top=point(o,mid,x,2.42)
  b.beam('boardwood',0x8f6434,point(o,mid,x,-.44),top,.22)
  for(const d of [ends[i-1],ends[i]])b.beam('boardwood',0xad8154,point(o,d,x,0),top,.21)
  frame(b,o,mid).box('plain',joint,x,2.21,0,.32,.23,.45)
 }
}
// Enamel numerals are short painted strokes in the same batch as the
// rails. No canvas, texture or typeface has to load on an approach.
const figures={
 0:'1001091A4A59514010',1:'0330 305A 1A5A',2:'0110405153090A5A',3:'0050254556594A0A',4:'404A 400757',
 5:'5000044455594A1A09',6:'5001091A4A5956450405',7:'00501A',8:'1040515445040110 044556594A1A090604',9:'594A1A 5551401001041555',
 ' ':'',D:'0A00105061695A0A',O:'1001091A5A69615010',W:'000A366A60',N:'0A006A60',
 P:'0A005061645505',E:'60000A6A 0555',S:'601001041556696A0A',F:'0A0060 0555',R:'0A005061645505 256A',
 H:'000A 606A 0565',I:'0060 303A 0A6A',T:'0060 303A',M:'0A0035606A','.':'090A'
}
export function enamel(m,value,y,w,h,colour=0xffe9ab){
 const chars=[...value],unit=w/(chars.length*8),u=h/10
 for(const [i,ch] of chars.entries()){
  const at=(s,j)=>[-w/2+unit*(i*8+1+parseInt(s[j],16)),y+h/2-u*parseInt(s[j+1],16),0]
  for(const s of figures[ch].split(' '))for(let j=2;j<s.length;j+=2)m.beam('plain',colour,at(s,j-2),at(s,j),u*1.24,.012)
 }
}
// One opaque group per occupied patch. Its posts share the truss paint
// batch. Only crossing a patch boundary changes the set of instances.
export function roadside(stage,chart,palette){
 const active=new Map()
 let u,v
 return ({x,z})=>{
  const i=Math.floor(x/256),j=Math.floor(z/256)
  if(i===u&&j===v)return
  u=i;v=j
  for(const [key,o] of active)if(Math.abs(o.a-u)>1||Math.abs(o.b-v)>1){
   o.h?.remove()
   o.mesh?.geometry.dispose()
   active.delete(key)
  }
  for(let a=u-1;a<=u+1;a++)for(let b=v-1;b<=v+1;b++){
   const key=a+2048*b
   if(active.has(key))continue
   const o={a,b},post=new Mason()
   active.set(key,o)
   for(const q of verge(chart,a,b)){
    const m=post.at(q.x-a*256,q.y,q.z-b*256,q.a)
    if(!q.number){
     m.box('plain',0x745439,0,-.23,0,.17,1.11,.17)
     m.box('plain',0xf5e6c1,0,.78,0,.18,.29,.18)
     m.box('plain',0x211f1b,0,.84,0,.185,.07,.185)
     continue
    }
    m.box('plain',0x644429,0,-.32,0,.15,2.58,.15)
    m.box('plain',0xe7c58a,0,1.51,0,1.25,.88,.22)
    m.box('plain',0x163334,0,1.55,0,1.16,.8,.235)
    for(const f of sides){
     const n=m.at(0,1.88,0,f<0?Math.PI:0)
     n.face('plain',0xe7c58a,[-.62,-.37,.11],[0,-.62,.11],[.62,-.37,.11])
     n.face('plain',0x163334,[-.58,-.33,.12],[0,-.56,.12],[.58,-.33,.12])
     enamel(n.at(0,0,.13),String(q.number),.034,q.number>99?.96:.69,.48)
    }
   }
   if(!post.batches.plain)continue
   const mesh=o.mesh=post.finish(palette).children[0]
   mesh.position.set(a*256,0,b*256);mesh.updateMatrix()
   o.h=stage.add(mesh,{shadow:true})
  }
 }
}
