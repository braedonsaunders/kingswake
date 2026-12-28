import {homes, homeFloor} from './homes.js'
import {pieces,pieceHeight,pieceFloor} from './carpentry.js'
import {frameCoords,houseCollision} from './joinery.js'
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
 if(b.stage&&onStaging(b.stage,x,z))return b.stage[4]
 return pieces[b.kind]?pieceFloor(b,x,z,feet):isPier(b.kind)?wharfFloor(b,x,z):homeFloor(b,x,z)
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
export function footing(b,t,plan){
 const {w,d,cost}=plan
 if(b.kind==='wall')return {y:t.height(b.x,b.z),cost}
 if(!b.trestle&&pieces[b.kind])return {y:pieceHeight(t,b),cost}
 if(isPier(b.kind)){const m=moorage(b,t);return {...m,cost:jettyCost(b,m.jetty||0)}}
 if(isWork(b.kind)&&!works[b.kind].floor){
  const {low,high,y}=lie(b,t),rough=high-low
  return {y,cost,error:rough>(b.kind==='garden'?2.6:b.kind==='lamp'?1.4:1.7)?'Too uneven. Level it with the spade, or try close by.':''}
 }
 const high=groundTop(b,t,w,d)
 const rise=b.trestle?Math.min(16,Math.max(0,Math.round(b.rise||0))):0
 const base=(33+20*Math.max(0,Math.ceil((high*100-25)/20))+rise*50)/100
 const tied=b.trestle&&Number.isFinite(b.datum)&&b.datum>=high+.065&&b.datum>=.3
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
 const error=tallest>18?'Piles exceed 18 m. Lower the floor or move inland.':''
 return {y,tied:!!tied,cost:{...cost,wood:(cost.wood||0)+1+Math.ceil(length/6)},posts,rise,...approach,error}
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
export function nearestLadder(w,p){
 for(const b of w.builds){
  if(!b.done)continue
  if(b.kind==='deck'&&b.joinery&&p.y<b.y-.4&&Math.max(Math.abs(p.x-b.x),Math.abs(p.z-b.z))<3){
   for(let i=0;i<4;i++){
    const rung=b.joinery['e0'+i]
    if(rung?.kind!=='ladder'||p.y<b.y-rung.drop-1)continue
    const [u,v]=frameCoords(b,p.x,p.z,i)
    if(Math.abs(u)>.88||v<1.41||v>2.78)continue
    const entry={...b,ladderEdge:i},exit=doorway(entry)
    if(!houseCollision(b,exit.x,b.y,exit.z))return entry
   }
  }
  if(!b.ladder)continue
  const q=doorway(b,.89)
  if(Math.hypot(q.x-p.x,q.z-p.z)<1.55&&p.y<b.y-.4&&p.y>=b.y-b.ladder-1)return b
 }
 return null
}

// Tie a trestle bay to a neighbouring floor, even when the rock below
// drops away. The server resolves the plan ID and remeasures every pile.
export function tieFloor(b,builds,id){
 if(!b.trestle||!supportsStilts(b.kind)||b.rise||!Number.isInteger(id))return false
 const other=builds.find(e=>e.id===id)
 if(!other||!Number.isFinite(other.y)||other.kind==='wall'||!pieces[other.kind]&&!homes[other.kind])return false
 const dimensions=o=>{
  const plan=pieces[o.kind]||homes[o.kind]
  return o.r%2?[plan.d,plan.w]:[plan.w,plan.d]
 }
 const [w,d]=dimensions(b),[u,v]=dimensions(other)
 const dx=Math.abs(b.x-other.x),dz=Math.abs(b.z-other.z)
 if(!(Math.abs(dx-(u+w)/2)<.02&&dz<.02||Math.abs(dz-(v+d)/2)<.02&&dx<.02))return false
 b.tie=id
 b.datum=other.y
 return true
}
