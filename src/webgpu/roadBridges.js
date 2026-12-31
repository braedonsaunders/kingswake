import {bridgeKeeper} from '../../shared/eventPeople.js'
import {absent,reactionAt} from '../../shared/citizens.js'
import {reactFigure} from '../reactFigure.js'
import {verge} from '../../shared/roadVerge.js'
import * as T from 'three/webgpu'
import {Mason,sides} from '../portsMason.js'
import {makePerson} from '../people.js'
import {wear} from '../figures.js'
import {bridgePoint,archSoffit,leafAngle} from '../../shared/bridgePlan.js'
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
  const c=deck[(i*7+o.road)%6],d=start+(i+.5)*step
  if(o.channel&&o.p.length>2){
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
 for(const key of ['plain','fire','boardwood','stone','rock','dressed','oak'])b.box(key,0xffffff,0,0,0,1,1,1)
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
   rotation.makeRotationAxis(dir,t*angle)
   handle.move(pose.copy(pivot).multiply(rotation).multiply(offset))
  },
  remove(){handle.remove();for(const m of part.children)m.geometry.dispose()}
 })
}
function watch(kit,o){
 const keeper=bridgeKeeper(o)
 const {x,y,z,a}=o.booth,m=kit.b.at(x-o.x,y,z-o.z,a)
 const wood=0x924f36,cream=0xffedc2,tar=0x373d3e
 // A porch cantilevered off the abutment. The keeper can see the road
 // and both approaches through the three windows beside the brake.
 m.box('oak',0x49352b,-.27,-.25,0,3.38,.25,3.04)
 for(const f of sides){
  m.box('plain',joint,-1.94,-1.58,f,.21,1.44,.2)
  m.beam('plain',joint,[-1.94,-1.5,f],[1.02,-.27,f],.18,.18)
  m.box('plain',joint,-.27,-.41,f,3.38,.16,.17)
  for(let i=0;i<6;i++){
   m.box('boardwood',wood,0,i*.16,1.22*f,2.17,.154,.1)
   m.box('boardwood',wood,1.03*f,i*.16,0,.1,.154,2.4)
  }
  // Sills, sash bars and the strip of clapboards under the eaves.
  for(const [r,w] of [[m.at(0,0,f*1.22),2.15],[m.at(f*1.03,0,0,Math.PI/2),2.4]]){
   r.box('plain',cream,0,.94,0,w,.095,.19)
   r.box('plain',wood,0,2.02,0,w,.24,.13)
   r.box('plain',cream,0,1.8,0,w,.036,.059)
   r.box('plain',cream,0,2,0,w,.044,.12)
   r.box('plain',cream,0,2.19,0,w+.12,.084,.21)
   r.box('plain',tar,0,.92,0,w,.04,.158)
   for(const j of sides)r.box('plain',cream,j*w*.24,1.02,0,.036,1.02,.06)
  }
  for(const j of sides)m.box('plain',cream,j*1.04,0,f*1.2,.135,2.26,.155)
  m.beam('plain',tar,[0,2.59,0],[f*1.39,2.18,0],.14,2.92)
  m.face('plain',wood,[-1.11*f,2.24,1.22*f],[1.11*f,2.24,1.22*f],[0,2.59,1.22*f])
 }
 m.box('plain',0x663c2d,-1.092,0,-.59,.055,1.04,.81)
 for(const f of sides){
  m.box('plain',cream,-1.11,0,-.59+.38*f,.08,2.05,.066)
  m.box('plain',cream,-1.12,.56+f*.39,-.59,.043,.055,.64)
 }
 m.box('brass',ochre,-1.14,.83,-.32,.08,.07,.057)
 // The brake has a slotted quadrant and a stop at either end.
 m.box('plain',0x743624,-.65,.87,.54,.66,.11,1.13)
 m.box('brass',ochre,-.65,.97,.54,.66,.02,1.13)
 for(const f of sides){
  m.box('plain',steel,-.66,.99,.35+f*.049,.4,.072,.049)
  m.box('brass',ochre,-.66,1.062,.35+f*.049,.4,.018,.053)
  m.box('plain',tar,-.66+.17*f,1.08,.35,.038,.055,.16)
 }
 m.tube('brass',ochre,[[-.66,1.04,.248],[-.66,1.04,.45]],.039,10)
 // Porcelain dials, brass rims and a red needle on the line cabinet.
 m.box('plain',0x245551,-.78,.99,.81,.23,.34,.45)
 for(const h of [.995,1.29])m.box('brass',ochre,-.78,h,.81,.26,.031,.49)
 for(const f of sides){
  const z=.81+f*.103
  for(const side of sides){
   const x=-.78+side*.16,at=(r,t)=>[x,1.16+r*Math.cos(t),z+side*r*Math.sin(t)]
   m.tube('brass',ochre,[[-.78+side*.114,1.16,z],[x+side*.004,1.16,z]],.085,16)
   for(let i=0;i<16;i++){
    const t=i*Math.PI/8,u=(i+1)*Math.PI/8
    m.face('plain',cream,[x,1.16,z],at(.075,t),at(.075,u))
    m.face('brass',ochre,at(.075,t),at(.085,t),at(.085,u),at(.075,u))
    if(Math.cos(t)>-.1)m.beam('plain',joint,at(.054,t),at(.071,t),.005)
   }
   m.beam('plain',0xb82616,[x+side*.004,1.15,z],[x+side*.004,1.209,z+f*.028],.009)
  }
  m.round('brass',ochre,-.77,1.32,z,.036,.043,.032,9)
 }
 m.round('plain',tar,.68,0,-.67,.29,.91,.27,10)
 m.round('plain',joint,.68,.91,-.67,.092,2.23,.092,9)
 m.round('plain',tar,.68,3.14,-.67,.16,.11,.16,9)
 lantern(m.at(0,0,1.36),-.92,1.04)
 // Bell on a bracket at the road window.
 m.box('oak',tar,-1.31,2.13,.72,.62,.09,.1)
 m.round('brass',ochre,-1.52,1.84,.72,.177,.24,.082,12)
 m.round('brass',ochre,-1.52,1.8,.72,.206,.044,.187,12)
 m.round('plain',joint,-1.52,1.75,.72,.036,.09,.036,7)
 let person,gear,lever
 const palm=new T.Vector3(),along=new T.Vector3()
 kit.moves.push({
  update(state,time,range,w,population){
   if(range>125){
    if(gear)gear.visible=false
    return
   }
   if(!person){
    const windows=new Mason(),arm=new Mason()
    for(const f of sides){
     windows.panel('glass',0xabcbd7,0,1.03,f*1.22,2.04,1)
     windows.at(f*1.03,0,0,Math.PI/2).panel('glass',0xb4d2d8,0,1.03,0,2.36,1)
    }
    gear=windows.finish(kit.palette)
    gear.position.set(x-o.x,y,z-o.z)
    gear.rotation.y=a
    kit.root.add(gear)
    arm.round('plain',joint,0,0,0,.022,.32,.015,9)
    arm.round('brass',ochre,0,.29,0,.036,.038,.034,10)
    arm.round('plain',0xbb3520,0,.328,0,.034,.104,.038,12)
    arm.round('brass',ochre,0,.432,0,.039,.024,.032,10)
    lever=arm.finish(kit.palette)
    lever.position.set(-.66,1.04,.35)
    person=wear(makePerson('settler','docker',true),o.id)
    person.group.shotId=keeper.key
    person.group.position.set(-.17,.01,.54)
    person.group.rotation.y=Math.PI/2
    gear.add(lever,person.group)
   }
   gear.visible=true
   const {bones}=person,pull=state.gate*.65+state.exit*.35
   const angle=.39-.83*pull
   lever.rotation.z=angle
   person.group.visible=!w||!absent(w,keeper.key)
   if(!person.group.visible)return
   const fear=w&&reactionAt(w,keeper.key)
   population?.track(keeper.key,keeper,person.group,keeper.x,keeper.y,keeper.z,keeper.angle,fear?.clip||'tend')
   person.update(time)
   if(fear){reactFigure(person,fear);return}
   bones.head.rotation.y+=.5*Math.sin(time*.93)*(1-state.gate)+.36*state.gate
   bones.head.rotation.x+=.21*Math.sin(pull*Math.PI)
   // The hand follows the grip in the keeper's frame. The other hand
   // rests on the desk as the keeper leans over the brake.
   bones.chest.rotation.x-=.12*(1-pull)
   person.hold(1,palm.set(.19,1.03+.38*Math.cos(angle),-.49-.38*Math.sin(angle)),along.set(0,Math.cos(angle),-Math.sin(angle)))
   person.grasp(1,1)
   person.hold(-1,palm.set(-.25,.995,-.32),along.set(0,0,-1))
  },
  remove(){
   if(!person)return
   person.group.removeFromParent()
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
 m.box('stone',0xb9aca1,0,-o.depth-.25,0,2*r+.3,.26,1.94)
 for(const g of sides){
  for(const a of [-.57,.51]){
   m.round('boardwood',0x614332,g*(r+a),-height-3,f*.93,.148,4.61,.137,8)
  }
  for(const y of [.32,1.04])m.box('oak',0x76503b,g*r,y-height,f*1.08,1.72,.22,.16)
  const x=g*(r-.13)
  m.box('plain',joint,x,-.69,0,.47,1.21,1.12)
  m.box('plain',steel,x,.52,0,.5,.12,1.17)
  m.tube('plain',edge,[[x,0,0],[x+g*1.15,0,0]],.19,10)
 }
}
function* bascule(kit,o){
 const {b}=kit,{left,right,mid}=o
 yield* floor(b,o,0,left)
 yield* floor(b,o,right,o.long)
 if(o.piers.length===4){
  const a=o.piers[0],z=o.piers[3]
  pier(b,o,a);pier(b,o,z)
  yield* through(b,o,a,left-3)
  yield* through(b,o,right+3,z)
 }
 for(const f of sides){
  const d=f===1?left:right,leaf=new Mason(),m=frame(leaf,o,d)
  bearing(b,o,d,f)
  yield* floor(leaf,o,min(d,mid),max(d,mid))
  const count=ceil(o.radius/2.25),step=o.radius/count
  for(const g of sides){
   const x=g*(o.w/2+.045),heel=x+g*.95
   for(let i=0;i<count;i++){
    const from=d+f*i*step,to=from+f*step
    const run=(h,w,t,c)=>leaf.beam('plain',c,point(o,from,x,h),point(o,to,x,h),w,t)
    run(-.38,.15,.54,steel)
    run(-.61,.22,.083,joint)
    run(-.128,.22,.071,edge)
    frame(leaf,o,from).box('plain',joint,x,-.6,0,.213,.5,.091)
   }
   // The counterweight hangs outside the pier and swings down with
   // the leaf. At full opening it clears the fender and the road.
   const arm=min(1,o.radius/16,o.clearance/2.5)
   m.beam('plain',steel,[x,0,f*1.95],[heel,0,0],.25)
   m.beam('plain',joint,[heel,0,f*.29],[heel,-.32,-f*2.75*arm],.27)
   m.beam('plain',steel,[heel,.31,0],[heel,.16,-f*2.73*arm],.18)
   for(let i=0;i<5;i++)m.box('plain',i===3?edge:joint,heel,-.99+.26*i,-f*2.53*arm,.99,.249,1.42*arm)
   for(const j of sides)m.box('plain',steel,heel,-1.01,(-f*2.53+j*.46)*arm,1.025,1.34,.09)
   m.box('plain',ochre,heel,-.14,0,.53,.28,.32)
  }
  moving(kit,o,leaf,d,0,0,'lift',-f*leafAngle)
  gates(kit,o,d,f)
 }
 watch(kit,o)
 signals(kit,o)
}
// Leave the road clear and hang a single enamel board facing each approach.
function signals(kit,o){
 const {b}=kit,r=o.w/2
 const label=(Math.floor(o.clearance*10)/10).toFixed(1)+'M DOWN'
 for(const side of sides){
  const board=frame(b,o,o.left-2.67).at(side*(r+.32),0,0,side*Math.PI/2)
  board.box('plain',joint,0,0,0,.12,1.18,.13)
  board.box('plain',joint,0,.46,0,3.37,.96,.14)
  for(const y of [.50,1.36])board.box('plain',ochre,0,y,.08,3.28,.031,.02)
  enamel(board.at(0,0,.081),label,1.12,2.34,.27)
  enamel(board.at(0,0,.081),'OPENS FOR SHIPS',.74,3.04,.23)
  for(const at of [o.left,o.right]){
   const post=frame(b,o,at)
   const x=side*(r+.29)
   post.box('plain',joint,x,.55,0,.62,.17,.69)
   post.box('plain',joint,x,.71,0,.19,.46,.2)
   post.box('plain',joint,x,.95,0,.49,.62,.47)
   post.box('plain',ochre,x,1.55,0,.61,.075,.59)
  }
 }
 for(const green of [false,true]){
  const bulbs=new Mason()
  for(const at of [o.left,o.right])for(const side of sides){
   const m=frame(bulbs,o,at)
   m.box('fire',green?0x13ff74:0xff1007,side*(r+.57),1.04,0,.17,.42,.3)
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
  post.box('plain',steel,x,0,0,.32,1.45,.37)
  post.box('plain',joint,x,0,0,.41,.18,.45)
  post.box('brass',ochre,x,1.43,0,.36,.045,.41)
  post.box('plain',joint,x,1.475,0,.39,.072,.45)
  for(const k of sides){
   post.box('plain',joint,x,.29,k*.186,.22,.56,.024)
   for(let j=0;j<4;j++)post.box('plain',edge,x,.55+j*.059,k*.21,.17,.022,.04)
   post.tube('brass',ochre,[[x,1.12,k*.18],[x,1.12,k*.236]],.12,12)
   post.box('plain',edge,x,1.046,k*.22,.15,.15,.045)
  }
  for(let i=0;i<6;i++)arm.box('plain',i%2?0xbc351e:0xffedd2,g*(-width+(i+.5)*o.w/12),1,0,o.w/12,.23,.12)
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
