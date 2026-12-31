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
// Both the price and the cut list are computed on the server. The client
// sends only its intended rise and site, never a proposed cost or post depth.
const buried="The ground is too high here. Start with a higher foundation."
// A floor laid into a bank cuts its own bed in it, up to this deep.
export const deepest=1.25
// Up to four turns of the spade, none of them wider than a save may hold, and
// none where the ground is low enough already.
const quarters=[[-.75,-.75],[.75,-.75],[-.75,.75],[.75,.75]]
export const grading=(b,site,t)=>quarters.filter(([u,v])=>[-1,0,1].some(i=>[-1,0,1].some(j=>t.height(b.x+u+i,b.z+v+j)>site.y-.3))).map(([u,v])=>({x:b.x+u,z:b.z+v,y:Math.round((site.y+.6)*100)/100,r:2.15,level:Math.round((site.y-.3)*100)/100}))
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
  const y=t.floor(q.x,b.mine,q.z)
  high=Math.max(high,y);low=Math.min(low,y)
  feet.push(q)
 }
 const y=b.on?b.floor:Number.isFinite(b.datum)?b.datum:high+(b.block?.3:b.kind==='deck'?.11:.01)
 const site={y,cost}
 if(!b.on&&b.kind!=='wall'&&(b.block||homes[b.kind]))site.baseDepth=Math.max(.45,Math.ceil((y-low+.28)*4)/4)
 if(b.block)site.cost={wood:2,stone:3+Math.ceil(site.baseDepth*2)}
 if(!Number.isFinite(y)||Math.abs(y-b.mine)>1.2||high-low>1.4||y<high-.04)return {...site,error:'Level the rock under the plan'}
 for(const q of feet)for(let dy=.08;dy<=head+.25;dy+=.3)
  if(t.solid(q.x,y+Math.min(dy,head),q.z))return {...site,error:'Clear the wall or ceiling first'}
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
  const y=tied?b.datum:top+(b.block?.3+(b.rise||0)*.5:0)
  const site={y,cost,tied}
  if(b.block){
   site.baseDepth=Math.max(.75,Math.ceil((y-low+.28)*4)/4)
   site.cost={wood:2,stone:3+Math.ceil(site.baseDepth*2)}
   if(site.baseDepth>6)site.error='Foundation deeper than 6 m. Use a trestle here.'
  }
  if(tied&&y<high+.065)high-y<=deepest?site.cut=Math.round((high+.3-y)*100)/100:site.error=buried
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
  return {y,cost,error:rough>(b.kind==='garden'?2.6:b.kind==='lamp'?1.4:1.7)?'Too uneven. Level it with the spade, or try close by.':''}
 }
 const high=pieces[b.kind]?survey(t,b).high:groundTop(b,t,w,d)
 const rise=b.trestle?Math.min(16,Math.max(0,Math.round(b.rise||0))):0
 const base=(33+20*Math.max(0,Math.ceil((high*100-25)/20))+rise*50)/100
 const tied=b.trestle&&Number.isFinite(b.datum)
 const y=tied?b.datum:base
 const door=doorway(b,.22),entry=y-Math.max(-.55,t.height(door.x,door.z))
 const steps=pieces[b.kind]||entry<=.45?0:Math.min(6,Math.ceil(entry/.24))
 const ladder=!pieces[b.kind]&&entry>1.65?Math.ceil(entry*4)/4:0
 const approach=ladder?{ladder}:steps?{steps}:{}
 if(!b.trestle)return {y,cost,...approach}
 const posts=[]
 let length=0
 for(const u of [-w/2+.25,w/2-.25])for(const v of [-d/2+.25,d/2-.25]){
  const q=at(b,u,v)
  const depth=Math.max(.42,y-t.height(q.x,q.z)+.35)
  posts.push(Math.ceil(depth*10)/10)
  length+=depth
 }
 const tallest=Math.max(...posts)
 const cut=tied&&y<high+.065&&pieces[b.kind]&&high-y<=deepest?Math.round((high+.3-y)*100)/100:0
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
