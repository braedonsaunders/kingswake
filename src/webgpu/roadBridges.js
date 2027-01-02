import {newGround} from '../newGround.js'
import {bridgeKeeper} from '../../shared/eventPeople.js'
import {absent,reactionAt} from '../../shared/citizens.js'
import {reactFigure} from '../reactFigure.js'
import {lotRevision} from '../../shared/lots.js'
import {verge,forgetVerges} from '../../shared/roadVerge.js'
import * as T from 'three/webgpu'
import {Mason,sides} from '../portsMason.js'
import {makePerson} from '../people.js'
import {wear} from '../figures.js'
import {bridgePoint,archSoffit,leafAngle} from '../../shared/bridgePlan.js'
import {reserveAt} from '../../shared/reserves.js'

const {min,max,round,ceil}=Math
const oak=0x61402a,honey=0x987046,edge=0x635344,joint=0x312721,ochre=0xd59d4b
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
function basket(m,x,y,z){
 m.facets('plain',joint,x,y,z,.123,.14,.21,7)
 for(const f of sides)for(const g of sides){
  m.beam('plain',joint,[x+f*.12,y+.07,z+g*.12],[x+f*.18,y+.41,z+g*.18],.034)
  m.facets('fire',f>0?0xffa533:0xe45e1a,x+.061*f,y+.12,z+.067*g,.095,.29+.11*f*g,.007,5)
 }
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
function* floor(b,o,start,end,leaf=false){
 const n=round((end-start)/.25),step=(end-start)/n
 for(let i=0;i<n;i++){
  const c=deck[(i*7+o.road)%6],d=start+(i+.5)*step
  if(o.p.length>2){
   // Fan the boards through a bend. Square ends would leave daylight
   // at the outer rail where the survey changes bearing.
   const rim=(s,f)=>{
    const p=bridgePoint(o,s),a=bridgePoint(o,s-1),z=bridgePoint(o,s+1)
    const t=Math.atan2(z.x-a.x,z.z-a.z)
    return [p.x-o.x+Math.cos(t)*f*o.w/2,p.y,p.z-o.z-Math.sin(t)*f*o.w/2]
   }
   const a=d-step*.5+.004,z=d+step*.5-.004
   const top=[rim(a,1),rim(a,-1),rim(z,-1),rim(z,1)],base=top.map(([x,y,z])=>[x,y-.12,z])
   b.face('boardwood',c,...top)
   for(let j=0;j<4;j++){
    const k=(j+1)%4
    b.face('boardwood',c,top[k],top[j],base[j],base[k])
   }
   b.face('boardwood',c,...base.reverse())
  }else frame(b,o,d).box('boardwood',c,0,-.12,0,o.w,.12,step-.008)
  if(i%64===63)yield
 }
 const wood=o.kind==='king'||o.kind==='bascule'
 const cover=leaf||o.kind==='king'?'boardwood':wood?'oak':'plain',tint=wood?0x795838:0x3b5254
 const count=ceil((end-start)/3.6)
 for(let i=0;i<count;i++){
  const a=start+(end-start)*i/count,z=start+(end-start)*(i+1)/count
  for(const u of [-.42,0,.42])b.beam(cover,wood?0x624329:joint,point(o,a,u*o.w,-.32),point(o,z,u*o.w,-.32),.24,.4)
  const m=frame(b,o,a)
  m.box(cover,tint,0,-o.depth,0,o.w+.42,o.depth-.12,.24)
  if(!o.fork)for(const f of sides){
   const x=f*(o.w/2-.05)
   m.box(cover,tint,x,0,0,.135,1.12,.135)
   for(const [h,w] of [[.13,.2],[.57,.06],[1.08,.1]])b.beam(cover,!wood&&h===1.08?edge:tint,point(o,a,x,h),point(o,z,x,h),w,w)
  }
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
 if(o.kind==='arch')clearance(kit.b,o)
 if(o.kind==='bascule')return yield* bascule(kit,o)
 const {b}=kit
 yield* floor(b,o,0,o.long)
 if(o.kind==='arch'||o.kind==='culvert')return yield* arch(b,o)
 for(const d of o.piers)pier(b,o,d)
 king(b,o)
}
export function warmBridges(stage,palette){
 const b=new Mason()
 for(const key of ['plain','fire','boardwood','stone','rock','dressed','oak'])b.box(key,0xffffff,0,0,0,1,1,1)
 for(const m of b.finish(palette).children){
  stage.warm(m.geometry,m.material)
  if(m.material===palette.plain||m.material===palette.boardwood)stage.warm(m.geometry,m.material,{kind:'moves'})
 }
}
// The two leaves turn on separate trunnions. Build in bridge coordinates,
// then rotate the stage instance about its hinge instead of rebuilding it.
function moving(kit,o,b,d,u,h,axis,angle,reach=0){
 const {stage,palette,moves}=kit,q=bridgePoint(o,d,u,h)
 const origin=new T.Vector3(q.x,q.y,q.z)
 const dir=axis==='gate'||axis==='exit'?new T.Vector3(Math.sin(q.a),0,Math.cos(q.a)):new T.Vector3(Math.cos(q.a),0,-Math.sin(q.a))
 const pivot=new T.Matrix4().makeTranslation(...origin.toArray()),rotation=new T.Matrix4(),pose=new T.Matrix4(),offset=new T.Matrix4().makeTranslation(o.x-q.x,-q.y,o.z-q.z)
 const part=b.finish(palette)
 const handle=stage.add(part,{kind:'moves',shadow:true})
 let last
 moves.push({
  update(state){
   const t=axis==='gate'||axis==='exit'?1-state[axis]:state.lift
   if(t===last)return
   last=t
   // Equal throws on the deck and balance beam keep the chains plumb.
   if(reach){
    const step=reach*(Math.cos(t*angle)-1)
    rotation.makeTranslation(step*Math.sin(q.a),-reach*Math.sin(t*angle),step*Math.cos(q.a))
   }else rotation.makeRotationAxis(dir,t*angle)
   handle.move(pose.copy(pivot).multiply(rotation).multiply(offset))
  },
  remove(){handle.remove();for(const m of part.children)m.geometry.dispose()}
 })
}
function watch(kit,o){
 const keeper=bridgeKeeper(o)
 const {x,y,z,a}=o.booth,m=kit.b.at(x-o.x,y,z-o.z,a)
 // The sheltered side is closed with logs. On the road side the keeper
 // works through the opening under the eaves, in sight of both gates.
 m.box('oak',oak,-.27,-.25,0,3.38,.25,3.04)
 for(const f of sides){
  m.box('oak',oak,-1.94,-1.58,f,.21,1.44,.2)
  m.beam('oak',oak,[-1.94,-1.5,f],[1.02,-.27,f],.18)
  m.box('oak',oak,-.27,-.41,f,3.38,.16,.17)
  for(let i=0;i<4;i++){
   m.box('oak',i%2?oak:honey,0,i*.22,1.22*f,2.52,.214,.19)
   m.box('oak',oak,1.03*f,i*.22,0,.185,.216,2.66)
  }
  for(const j of sides){
   m.box('oak',oak,j*1.04,0,f*1.2,.194,2.26,.192)
   m.beam('oak',honey,[j*1.04,1.61,f*1.21],[j*.53,2.19,f*1.21],.136)
  }
  m.box('oak',honey,0,2.11,f*1.2,2.39,.18,.21)
  m.face('oak',oak,[-1.11*f,2.24,1.22*f],[1.11*f,2.24,1.22*f],[0,3.39,1.22*f])
  m.beam('oak',0x58412e,[0,3.42,0],[f*1.57,1.99,0],.184,3.13)
  m.beam('oak',honey,[0,3.51,1.54],[f*1.6,2.06,1.54],.16)
 }
 for(let j=0;j<6;j++)m.box('oak',j%2?oak:honey,1.03,.88+j*.221,0,.185,.218,2.59)
 m.box('dressed',0x918270,.61,0,-.66,.56,3.73,.58)
 m.box('dressed',0x756354,.61,3.68,-.66,.71,.18,.73)
 m.box('dressed',0x695446,.28,0,-.66,.69,.25,.83)
 basket(m,.22,.25,-.66)
 m.box('oak',oak,.44,.14,-.66,.094,1.13,.71)
 m.box('oak',honey,.19,1.27,-.66,.64,.085,.84)
 for(const f of sides)m.beam('oak',oak,[.44,.71,-.66+f*.34],[-.12,1.24,-.66+f*.34],.068)
 m.box('oak',oak,-.12,1.23,-.66,.081,.083,.78)
 for(let i=0;i<3;i++){
  const z=-.92+i*.23
  m.tube('plain',joint,[[-.12,1.26,z],[-.12,.9,z]],.013,5)
  m.facets('plain',i===1?0x6c4a2f:0x82452c,-.12,.69,z,.047,.22,.095,7)
 }
 m.box('oak',oak,-1.27,2.045,.72,.56,.09,.1)
 m.round('plain',ochre,-1.52,1.84,.72,.177,.24,.082,12)
 m.round('plain',ochre,-1.52,1.8,.72,.206,.044,.187,12)
 m.round('plain',joint,-1.52,1.75,.72,.036,.09,.036,7)
 // Oak cheeks carry the drum. The free end disappears below the sill.
 for(const v of [-.43,.14]){
  m.box('oak',honey,-.66,.024,v,.178,1.16,.13)
  m.box('plain',joint,-.66,1.147,v,.216,.044,.143)
 }
 m.tube('oak',honey,[[-.82,1.18,-.09],[-.82,.03,-.09]],.032,6)
 for(const f of sides){
  m.box('oak',honey,0,.88,f*1.22,2.43,.079,.31)
  m.box('oak',honey,f*1.03,.88,0,.29,.079,2.51)
  for(let i=0;i<6;i++){
   const v=.23+i*.226
   m.beam('oak',i%2?oak:honey,[f*v,3.28-.91*v,-1.566],[f*(v+.21),3.11-.91*v,-1.566],.2,.09)
  }
 }
 let person,gear,wheel
 const palm=new T.Vector3(),along=new T.Vector3()
 kit.moves.push({
  update(state,time,range,w,population){
   if(range>125){
    if(gear)gear.visible=false
    return
   }
   if(!person){
    gear=new T.Group()
    gear.position.set(x-o.x,y,z-o.z)
    gear.rotation.y=a
    kit.root.add(gear)
    const arm=new Mason()
    arm.tube('plain',oak,[[0,0,-.84],[0,0,.06]],.116,10)
    for(let i=0;i<8;i++){
     const p=-.67+.053*i
     arm.tube('plain',honey,[[0,0,p],[0,0,p+.05]],.157,10)
    }
    const rim=Array.from({length:21},(_,j)=>[.31*Math.sin(j*Math.PI/10),.31*Math.cos(j*Math.PI/10),0])
    arm.tube('plain',honey,rim,.043,6)
    for(let j=0;j<20;j+=5)arm.beam('plain',oak,[0,0,0],rim[j],.058)
    arm.tube('plain',oak,[[0,.31,0],[0,.31,.21]],.036,8)
    wheel=arm.finish(kit.palette)
    wheel.position.set(-.66,1.18,.32)
    person=wear(makePerson('settler','docker',true),o.id)
    person.group.shotId=keeper.key
    person.group.position.set(-.17,.01,.54)
    person.group.rotation.y=Math.PI/2
    gear.add(wheel,person.group)
   }
   gear.visible=true
   const {bones}=person,pull=state.gate*.65+state.exit*.35
   const angle=.36-.81*pull-state.lift*Math.PI*6
   wheel.rotation.z=angle
   person.group.visible=!w||!absent(w,keeper.key)
   if(!person.group.visible)return
   const fear=w&&reactionAt(w,keeper.key)
   population?.track(keeper.key,keeper,person.group,keeper.x,keeper.y,keeper.z,keeper.angle,fear?.clip||'tend')
   person.update(time)
   if(fear){reactFigure(person,fear);return}
   bones.head.rotation.y+=.5*Math.sin(time*.93)*(1-state.gate)+.36*state.gate
   bones.head.rotation.x+=.21*Math.sin(pull*Math.PI)
   // The hand tracks the turning grip in the keeper's own frame.
   bones.chest.rotation.x-=.09*(1-pull)
   person.hold(1,palm.set(.11,1.17+.31*Math.cos(angle),-.49-.31*Math.sin(angle)),along.set(-1,0,0))
   person.grasp(1,1)
   person.hold(-1,palm.set(-.25,.91,-.32),along.set(0,0,-1))
  },
  remove(){
   if(!person)return
   gear.removeFromParent()
   for(const m of wheel.children)m.geometry.dispose()
   person.group.children[0].skeleton.dispose()
  }
 })
}
function bearing(b,o,d,f){
 const m=frame(b,o,d),height=m.y-o.level,r=o.w/2+.22
 // Stagger the joints and leave individual granite faces proud of the pier.
 const grey=[0x918482,0x958787,0xa69a92,0x8e8581,0xaba19b]
 const n=ceil((height+2)/.64),h=(height+2-o.depth)/n
 for(let i=0;i<n;i++){
  const y=-height-2+i*h,k=i%2?5:4
  for(let j=0;j<k;j++){
   const u=(j+.5)*2*r/k-r
   m.box('dressed',grey[(i*3+j*2)%5],u,y,0,2*r/k+.01,h+.006,1.52+.05*((i*7+j*3)%4))
  }
 }
 m.box('dressed',0xb9aca1,0,-o.depth-.25,0,2*r+.3,.26,1.94)
 for(const g of sides){
  for(const a of [-.57,.51]){
   m.round('oak',0x614332,g*(r+a),-height-3,f*.93,.148,4.61,.137,8)
  }
  for(const y of [.32,1.04])m.box('oak',0x76503b,g*r,y-height,f*1.08,1.72,.22,.16)
  const x=g*(r-.13)
  m.box('plain',joint,x,-.69,0,.47,1.21,1.12)
  m.box('oak',oak,x,.52,0,.5,.12,1.17)
  m.tube('plain',edge,[[x,0,0],[x+g*1.15,0,0]],.19,10)
 }
}
function* bascule(kit,o){
 const {b}=kit,{left,right,mid}=o
 yield* floor(b,o,0,left)
 yield* floor(b,o,right,o.long)
 for(const f of sides){
  const d=f===1?left:right,leaf=new Mason(),m=frame(leaf,o,d)
  bearing(b,o,d,f)
  yield* floor(leaf,o,min(d,mid),max(d,mid),true)
  const beam=new Mason(),chains=new Mason(),stand=frame(b,o,d),arm=frame(beam,o,d),tie=frame(chains,o,d)
  const H=6.84,L=f*o.radius*.64,tail=-f*4.06
  // The through beam sits behind the pivot so the deck can pass it.
  stand.box('oak',oak,0,H-.57,-f*1.03,o.w+1.68,.42,.43)
  for(const g of sides){
   const x=g*(o.w/2+.49)
   stand.box('oak',oak,x,0,0,.48,H+.28,.54)
   stand.box('oak',honey,x,.41,-f*1.05,.32,H-.62,.31)
   for(const y of [.71,2.58,4.61,H-.52])stand.box('oak',oak,x,y,-f*.49,.53,.23,1.49)
   stand.beam('oak',oak,[x,0,-f*3.62],[x,H-.44,0],.346)
   stand.beam('oak',honey,[x,H-2,-f*1.04],[x*.46,H-.34,-f*1.04],.255)
   stand.beam('oak',oak,[x,.05,-f*3.89],[x,.05,.43],.43)
   stand.box('dressed',0x948578,x,-.66,0,.83,1.13,1.41)
   stand.tube('plain',joint,[[x-g*.41,H,0],[x+g*1.08,H,0]],.164,10)
   // Beams and chains pass outside the posts, including at full lift.
   const u=x+g*.61
   arm.beam('plain',oak,[u,H,tail],[u,H,L+.34*f],.42,.36)
   arm.beam('plain',honey,[u,H+.13,tail],[u,H+1.46,0],.25)
   arm.beam('plain',honey,[u,H+1.46,0],[u,H+.13,L],.25)
   for(let j=-1;j<=4;j++){
    const z=L*j/5
    arm.box('plain',oak,u,H,z,.21,j<0?.73:1.46*(1-j/5)+.09,.23)
    arm.box('plain',joint,u,H-.24,z,.39,.49,.125)
   }
   for(let j=0;j<4;j++)arm.box('plain',j%2?0x675344:0x816f58,u,H-.72+.369*j,tail+f*.93,.94,.36,2.12)
   for(const k of sides)arm.box('plain',joint,u,H-.76,tail+f*(.93+.72*k),1.02,1.56,.116)
   arm.box('plain',joint,u,H-.28,L,.462,.56,.33)
   // A short heel on the outside of each hinge takes the first strain.
   const heel=g*(o.w/2+1.12)
   m.box('boardwood',oak,g*(o.w/2-.14),-.67,f*o.radius*.5,.29,.48,o.radius)
   m.beam('boardwood',oak,[g*o.w/2,-.34,f*1.61],[heel,0,0],.29)
   m.beam('boardwood',oak,[heel,0,f*.26],[heel,0,-f*1.79],.41)
   for(const t of [1.2,1.64])m.box('boardwood',joint,heel,-.29,-f*t,.52,.58,.29)
   m.box('boardwood',joint,g*o.w*.5,-.44,L,2.81,.28,.31)
   // Alternating links seen edge on and face on.
   const step=(H+.16)/27
   for(let j=0;j<27;j++){
    const y=-.23+step*(j+.5),p=(a,h)=>[u+(j%2?0:a),y+h,L+(j%2?a:0)]
    tie.tube('plain',joint,[p(0,-.18),p(.092,-.1),p(.092,.1),p(0,.18),p(-.092,.1),p(-.092,-.1),p(0,-.18)],.028,4)
   }
  }
  moving(kit,o,leaf,d,0,0,'lift',-f*leafAngle)
  moving(kit,o,beam,d,0,H,'lift',-f*leafAngle)
  moving(kit,o,chains,d,0,0,'lift',-f*leafAngle,L)
  gates(kit,o,d,f)
 }
 watch(kit,o)
 signals(kit,o)
}
// Red and green lenses still give the boatman his signal.
function signals(kit,o){
 const {b}=kit,r=o.w/2
 for(const side of sides)for(const at of [o.left,o.right]){
  const post=frame(b,o,at),x=side*(r+.57)
  post.box('oak',oak,x,.55,0,.67,.46,.71)
  post.facets('plain',joint,x,1.45,0,.47,.41,.072,6)
  for(const f of sides)post.box('plain',joint,x,.98,.213*f,.59,.49,.052)

 }
 for(const green of [false,true]){
  const bulbs=new Mason()
  for(const at of [o.left,o.right])for(const side of sides){
   const m=frame(bulbs,o,at)
   m.facets('fire',green?0x3aa75c:0xd1421e,side*(r+.57),1.01,0,.306,.44,.276,8)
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
  const x=-g*width
  post.box('oak',oak,x,0,0,.32,1.45,.37)
  post.box('plain',joint,x,0,0,.41,.18,.45)
  post.box('plain',joint,x,1.32,0,.36,.086,.41)
  post.tube('plain',edge,[[x,1.12,-.23],[x,1.12,.23]],.11,8)
  arm.box('plain',honey,x*.5,1,0,width,.226,.129)
  for(const t of [.15,.24,.89])arm.box('plain',joint,t*x,.963,0,.087,.287,.157)
  moving(kit,o,gate,stop,-g*width,1.12,g===f?'gate':'exit',g*Math.PI/2)
 }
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
 M:'0A0035606A','.':'090A'
}
function enamel(m,value,y,w,h,colour=0xffe9ab){
 const chars=[...value],unit=w/(chars.length*8),u=h/10
 for(const [i,ch] of chars.entries()){
  const at=(s,j)=>[-w/2+unit*(i*8+1+parseInt(s[j],16)),y+h/2-u*parseInt(s[j+1],16),0]
  for(const s of figures[ch].split(' '))for(let j=2;j<s.length;j+=2)m.beam('plain',colour,at(s,j-2),at(s,j),u*1.24,.012)
 }
}
// One opaque group per occupied patch. Its posts share the truss paint
// batch. A newly surveyed front path can take a post out of this batch.
export function roadside(stage,chart,palette){
 const came=newGround((chart.source||chart).country,150,600)
 const active=new Map()
 let u,v,revision
 return ({x,z})=>{
  const i=Math.floor(x/256),j=Math.floor(z/256)
  const under=came()
  if(under)forgetVerges(chart,under)
  else if(i===u&&j===v&&revision===lotRevision)return
  u=i;v=j;revision=lotRevision
  for(const [key,o] of active)if(Math.abs(o.a-u)>1||Math.abs(o.b-v)>1||o.posts!==verge(chart,o.a,o.b)){
   o.h?.remove()
   o.mesh?.geometry.dispose()
   active.delete(key)
  }
  for(let a=u-1;a<=u+1;a++)for(let b=v-1;b<=v+1;b++){
   const key=a+2048*b
   if(active.has(key))continue
   const o={a,b,posts:verge(chart,a,b)},post=new Mason()
   active.set(key,o)
   for(const q of o.posts){
    const m=post.at(q.x-a*256,q.y,q.z-b*256,q.a)
    m.box('plain',0x745439,0,-.23,0,.17,1.11,.17)
    m.box('plain',0xf5e6c1,0,.78,0,.18,.29,.18)
    m.box('plain',0x211f1b,0,.84,0,.185,.07,.185)
   }
   if(!post.batches.plain)continue
   const mesh=o.mesh=post.finish(palette).children[0]
   mesh.position.set(a*256,0,b*256);mesh.updateMatrix()
   o.h=stage.add(mesh,{shadow:true})
  }
 }
}
