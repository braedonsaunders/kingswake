import {homes, homeFloor} from './homes.js'
import {pieces,survey,pieceFloor} from './carpentry.js'
import {stepsFloor} from './joinery.js'
import {works,isWork,lie,moorage,jettyCost,wharfFloor,onStaging,isPier} from './works.js'

// Coordinates in a plan's local frame. Front is positive Z. Matching quarter
// turn math here and in Three keeps the steps flush at the edges of plots.
export function at(b,u,v){
 const c=[1,0,-1,0][b.r],s=[0,1,0,-1][b.r]
 return {x:b.x+c*u+s*v,z:b.z-s*u+c*v}
}
export function local(b,p){
 const x=p.x-b.x,z=p.z-b.z
 return [ [x,z],[-z,x],[-x,-z],[z,-x] ][b.r]
}
export function doorway(b,gap=.68){
 if(b.ladderEdge!=null)return at({...b,r:(b.r+b.ladderEdge)%4},0,1.36)
 const size=homes[b.kind]||pieces[b.kind]||works[b.kind]
 return at(b,0,size.d/2+gap)
}
export const supportsStilts=kind=>['cottage','smithy','watchtower','beacon','canopy','deck','window','rail','arch','trophy','cabin','tavern'].includes(kind)
export function floorAt(b,x,z,feet){
 if(works[b.kind]?.span){
  const [u,v]=local(b,{x,z}),{w,d}=works[b.kind]
  return Math.abs(u)<=w/2+.02&&Math.abs(v)<=d/2+.02?b.y:-Infinity
 }
 if(b.stage&&onStaging(b.stage,x,z))return b.stage[4]
 if(b.joinery)return Math.max(pieceFloor(b,x,z,feet),stepsFloor(b,x,z))
 return pieces[b.kind]?pieceFloor(b,x,z,feet):isPier(b.kind)?wharfFloor(b,x,z):homeFloor(b,x,z,feet)
}
function groundTop(b,t,w,d){
 let high=-Infinity
 for(let u=-w/2;u<=w/2;u+=.5)for(let v=-d/2;v<=d/2;v+=.5){
  const q=at(b,u,v)
  high=Math.max(high,t.height(q.x,q.z))
 }
 return high
}
function lieOf(b,t,w,d){
 let low=Infinity
 for(const i of [-1,0,1])for(const j of [-1,0,1]){const q=at(b,i*w/2,j*d/2);low=Math.min(low,t.height(q.x,q.z))}
 return {low}
}
// Both the price and the cut list are computed on the server. The client
// sends only its intended rise and site, never a proposed cost or post depth.
const buried='The bank is more than 6 m high here. Start further up or further down.'
// Whatever rock or earth is in the way of a plan is cut out with it, up to this deep.
export const deepest=6
const cm=v=>Math.round(v*100)/100
// Square cuts, side by side, no wider than the plan, so that nothing next door
// loses its footing. The top is open to the sky, or as high as the room needs.
export function grading(b,site,t){
 const plan=pieces[b.kind]||homes[b.kind]||works[b.kind]||{w:3,d:3},edge=homes[b.kind]?.35:.12,out=[]
 const [w,d]=b.r%2?[plan.d,plan.w]:[plan.w,plan.d],lo=cm(site.y-(site.bed??.3))
 const bay=(x,z,w,d)=>{
  const side=1.5,nx=Math.ceil(w/side/2),nz=Math.ceil(d/side/2),box=cm(Math.max(w/nx,d/nz)/2+.02)
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const e={x:cm(x+w*((i+.5)/nx-.5)),z:cm(z+d*((j+.5)/nz-.5)),r:cm(box*Math.SQRT2+.005),box}
   let high=-Infinity,stone=false
   for(let u=-1;u<=1;u+=.25)for(let v=-1;v<=1;v+=.25){
    const X=e.x+u*box,Z=e.z+v*box
    high=Math.max(high,t.height(X,Z))
    if(site.head)for(let y=site.y+.08;y<=site.y+site.head;y+=.3)if(t.solid(X,y,Z)){stone=true;break}
   }
   if(site.head?!stone:high<=lo+.02)continue
   // A lid of rock too thin to stay up comes down with the rest.
   const hi=cm(site.head&&high>site.y+site.head+2.5?site.y+site.head+.3:high+.4)
   out.push({x:e.x,y:cm((lo+hi)/2),z:e.z,r:e.r,box,lo,hi})
  }
 }
 bay(b.x,b.z,w+edge*2,d+edge*2)
 // A door has to open on to something.
 if(homes[b.kind]&&b.kind!=='wall'&&!site.head){const q=doorway(b,edge+.7);bay(q.x,q.z,1.7,1.7)}
 return out
}
// Use the same floor the builder stands on, even if there is another
// floor or a house directly overhead. Never use a client-supplied height.
function mineFooting(b,t,plan){
 const {w,d,cost}=plan
 const head=b.kind==='lamp'?2.45:b.kind==='torch'?1.7:b.kind==='deck'?.16:b.kind==='gardenBench'||b.kind.endsWith('Chest')?1:homes[b.kind]?.top??(b.kind==='canopy'?3.7:2.8)
 let high=-Infinity,low=Infinity
 const feet=[]
 const nx=Math.ceil(w*2),nz=Math.ceil(d*2)
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
  const q=at(b,w*(i/nx-.5),d*(j/nz-.5))
  feet.push(q)
  // Rock that stands in the plan is cut away and is no floor.
  if(t.solid(q.x,b.mine+.9,q.z))continue
  const y=t.floor(q.x,b.mine,q.z)
  if(y>b.mine+.6)continue
  high=Math.max(high,y);low=Math.min(low,y)
 }
 if(high===-Infinity)high=low=b.mine
 // A hump in the floor goes too.
 high=Math.min(high,b.mine+.25)
 low=Math.max(low,b.mine-4)
 const y=b.on?b.floor:Number.isFinite(b.datum)?b.datum:Math.max(high,b.mine-1)+(b.block?.3:b.kind==='deck'?.11:.01)
 const site={y,cost}
 if(!b.on&&b.kind!=='wall'&&(b.block||homes[b.kind]))site.baseDepth=Math.max(.45,Math.ceil((y-low+.28)*4)/4)
 if(b.block)site.cost={wood:2,stone:3+Math.ceil(site.baseDepth*2)}
 if(!Number.isFinite(y)||Math.abs(y-b.mine)>3.6)return {...site,error:'Too far above or below you'}
 const inRock=feet.some(q=>{for(let dy=.08;dy<=head+.25;dy+=.3)if(t.solid(q.x,y+Math.min(dy,head),q.z))return true})
 if(inRock||!b.on&&high>y-.04)Object.assign(site,{cut:cm(head),head,bed:b.on?0:b.block?.3:b.kind==='deck'?.11:.01})
 return site
}

export function footing(b,t,plan){
 if(Number.isFinite(b.hook))return {y:b.hook,cost:plan.cost,error:''}
 if(Number.isFinite(b.mine))return mineFooting(b,t,plan)
 const {w,d,cost}=plan
 if(b.on){
  const drop=homes[b.kind]&&b.kind!=='wall'?b.floor-b.ledge:0
  return {y:b.floor,cost,...drop>1.65?{ladder:Math.ceil(drop*4)/4}:drop>.45?{steps:Math.min(6,Math.ceil(drop/.24))}:{},error:b.flaw||''}
 }
 if(b.kind==='wall')return {y:t.height(b.x,b.z),cost}
 if(!b.trestle&&pieces[b.kind]){
  const {low,high,y:top}=survey(t,b)
  const tied=Number.isFinite(b.datum)
  // A plank floor on a steep bank goes in at the foot of it.
  const bench=!tied&&!b.block&&high-Math.max(0,low)>1.2?Math.max(.33,cm(low+.33)):null
  const y=tied?b.datum:bench??top+(b.block?.3+(b.rise||0)*.5:0)
  const site={y,cost,tied}
  if(b.block){
   site.baseDepth=Math.max(.75,Math.ceil((y-low+.28)*4)/4)
   site.cost={wood:2,stone:3+Math.ceil(site.baseDepth*2)}
   if(site.baseDepth>6)site.error='Foundation deeper than 6 m. Use a trestle here.'
  }
  if((tied||bench!==null)&&y<high+.065)high-y<=deepest?site.cut=cm(high+.3-y):site.error=buried
  return site
 }
 if(works[b.kind]?.span){
  const high=groundTop(b,t,w,d),{low}=lie(b,t)
  const y=.33+.2*Math.max(0,Math.ceil((high-.25)/.2))
  return {y,cost,error:y-low>9?'Too deep for the posts here.':''}
 }
 if(isPier(b.kind)){const m=moorage(b,t);return {...m,cost:jettyCost(b,m.jetty||0)}}
 if(isWork(b.kind)&&!works[b.kind].floor){
  const {low,high,y}=lie(b,t),rough=high-low
  if(rough<=(b.kind==='garden'?2.6:b.kind==='lamp'?1.4:1.7))return {y,cost,error:''}
  const flat=Math.max(.2,cm(low+.02))
  return high-flat<=deepest?{y:flat,cost,cut:cm(high-flat),bed:0,error:''}:{y,cost,error:buried}
 }
 const high=pieces[b.kind]?survey(t,b).high:groundTop(b,t,w,d)
 const rise=b.trestle?Math.min(16,Math.max(0,Math.round(b.rise||0))):0
 const base=(33+20*Math.max(0,Math.ceil((high*100-25)/20))+rise*50)/100
 const tied=b.trestle&&Number.isFinite(b.datum)
 // The stone under a house reaches three metres down. On a steeper bank it is
 // set into the hill.
 let y=tied?b.datum:base,bank=0
 if(!b.trestle&&!pieces[b.kind]){
  const {low}=lieOf(b,t,w,d)
  if(y-low>3.1){y=Math.max(.33,cm(low+2.9));if(high-y>deepest)return {y,cost,error:buried};if(high>y-.065)bank=cm(high+.3-y)}
 }
 const door=doorway(b,.22),entry=y-Math.max(-.55,t.height(door.x,door.z))
 const steps=pieces[b.kind]||entry<=.45?0:Math.min(6,Math.ceil(entry/.24))
 const ladder=!pieces[b.kind]&&entry>1.65?Math.ceil(entry*4)/4:0
 const approach=ladder?{ladder}:steps?{steps}:{}
 if(!b.trestle)return {y,cost,...approach,...bank&&{cut:bank}}
 const posts=[]
 let length=0
 for(const u of [-w/2+.25,w/2-.25])for(const v of [-d/2+.25,d/2-.25]){
  const q=at(b,u,v)
  const depth=Math.max(.42,y-t.height(q.x,q.z)+.35)
  posts.push(Math.ceil(depth*10)/10)
  length+=depth
 }
 const tallest=Math.max(...posts)
 const cut=tied&&y<high+.065&&pieces[b.kind]&&high-y<=deepest?cm(high+.3-y):0
 const error=tied&&y<high+.065&&!cut?buried:tallest>18?'Piles exceed 18 m. Lower the floor or move inland.':''
 return {y,tied:!!tied,cost:{...cost,wood:(cost.wood||0)+1+Math.ceil(length/6)},posts,rise,...approach,error,...cut&&{cut}}
}
export function approachFloor(b,x,z){
 if(!b.steps&&!b.ladder)return -Infinity
 const [u,v]=local(b,{x,z})
 const run=v-homes[b.kind].d/2
 if(Math.abs(u)>.86||run<0)return -Infinity
 if(b.ladder)return run<=.75?b.y:-Infinity
 const stair=Math.floor(run/.32)
 return stair<b.steps?b.y-(stair+1)*.235:-Infinity
}
export function hitsPost(b,x,y,z,pad=.16){
 if(!b.posts||y>=b.y-.3)return false
 const [u,v]=local(b,{x,z}),{w,d}=homes[b.kind]||pieces[b.kind]
 return Math.abs(Math.abs(u)-w/2+.25)<.13+pad&&Math.abs(Math.abs(v)-d/2+.25)<.13+pad
}
// Tie a trestle bay to a neighbouring floor, even when the rock below
// drops away. The server resolves the plan ID and remeasures every pile.
export function tieFloor(b,builds,id){
 if((b.kind!=='deck'&&(!b.trestle||b.rise))||!supportsStilts(b.kind)||!Number.isInteger(id))return false
 const other=builds.find(e=>e.id===id)
 if(!other||!Number.isFinite(other.y)||other.kind==='wall'||!pieces[other.kind]&&!homes[other.kind])return false
 const dimensions=o=>{
  const plan=pieces[o.kind]||homes[o.kind]
  return o.r%2?[plan.d,plan.w]:[plan.w,plan.d]
 }
 const [w,d]=dimensions(b),[u,v]=dimensions(other)
 const dx=Math.abs(b.x-other.x),dz=Math.abs(b.z-other.z)
 const aligned=b.grid&&b.kind==='deck'&&other.kind==='deck'&&dx%3===0&&dz%3===0&&Math.max(dx,dz)<=9
 if(!aligned&&!(Math.abs(dx-(u+w)/2)<.02&&dz<.02||Math.abs(dz-(v+d)/2)<.02&&dx<.02))return false
 b.tie=id
 // Half a metre at a time above or below the neighbour, when somebody asks for a step.
 const step=Number.isInteger(b.step)?Math.max(-16,Math.min(16,b.step)):0
 b.datum=Math.round((other.y+step*.5)*1000)/1000
 return true
}

// World cells have 3 m centres. Continue an older or free-placed floor on
// its own lattice, even across an empty bay. Blueprints count immediately.
export function gridBay(b,builds,preferred){
 b.grid=true
 let anchor,best=Infinity
 for(const q of builds){
  if(q.kind!=='deck'||Math.max(Math.abs(q.x-b.x),Math.abs(q.z-b.z))>=10.5)continue
  const d=(q.x-b.x)**2+(q.z-b.z)**2
  if(q.id===preferred){anchor=q;break}
  if(d<best){best=d;anchor=q}
 }
 const cell=(x,origin=0)=>origin+Math.round((x-origin)/3)*3
 b.x=cell(b.x,anchor?.x)
 b.z=cell(b.z,anchor?.z)
 if(anchor)tieFloor(b,builds,anchor.id)
 return b
}
