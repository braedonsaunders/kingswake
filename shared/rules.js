import {stature} from './posture.js'
import {arms,thrown} from './weapons.js'
import {guns} from './arms.js'
import {pieces,pieceCollision} from './carpentry.js'
import {furnitureCollision} from './workshop.js'
import {homeCollision} from './homes.js'
import {hitsPost} from './foundation.js'
import {works,isWork,workCollision,malletReach} from './works.js'
export const goods = {wood:'Timber',stone:'Stone',ore:'Iron',food:'Rations',gold:'Crowns'}
export const plans = {
  cottage: {name:'Hearth hall', w:5, d:5, cost:{wood:6,stone:4}, desc:'A fire under a good roof. Each new hall adds another worker.'},
  wall:{name:'Rampart', w:4,d:1,cost:{stone:3},desc:'A solid barrier of dressed stone.'},
  smithy:{name:'Forge',w:6,d:5,cost:{wood:8,stone:6,ore:2},desc:'Unlock steelwork, heavy machinery and commissioned weapons.'},
  watchtower:{name:'Guard tower',w:4,d:4,cost:{wood:6,stone:8},desc:'Whoever works here watches the shore after dark.'},
  beacon:{name:'Harbour light',w:5,d:5,cost:{stone:14,wood:8,gold:10},desc:'A light on your own shore, for boats still out after dark.'},
  keep:{name:'Citadel',w:16,d:12,cost:{stone:36,wood:20,gold:18},desc:'Four towers and a gate, for a town that means to stay.'},
  ...pieces,
  ...works
}
export const crafts={
  meal:{name:'Trail bread',cost:{food:1},desc:'Bake a loaf for your pack. Restores 32 health and 46 hunger when eaten.'},
  bow:{name:'Yew bow',cost:{wood:4,stone:2},desc:'Shoot up to 30 metres. You never run out of arrows.'},
  drill:{name:'Crank borer',cost:{wood:3,ore:2,stone:4},desc:'Drive a passage through rock and hill. Requires a forge or 3 ranks in mining.'},
  steel:{name:'Forge steel blade',cost:{ore:4,wood:3},desc:'Deal 46 damage. Requires the forge and 3 ranks in mining.'},
  order:{name:'Commission blade',cost:{gold:6},desc:'Buy the same steel blade from the town smith. Requires a forge.'},
  coat:{name:'Riveted coat',cost:{ore:3,gold:3},desc:'Stops a quarter of every blow and a fifth of every shot. Requires a forge.'},
  glass:{name:'Beacon lens',cost:{stone:5,ore:2},desc:'Fit it to your lantern, and the light reaches half as far again. Requires a forge.'},
  skiff:{name:'Rowing skiff',cost:{wood:12,ore:2},desc:'A boat of your own. Put it in the water from any shore. Every town also keeps one at its pier.'},
  axe:{name:'Hardwood haft',cost:{wood:3,ore:1},desc:'Double cutting power. Split a trunk in one stroke.'},
}
export const talents={
  logger:['Forester','Double timber yield.','logging',3],
  mason:['Stonecutter','Take extra stone and iron from outcrops.','mining',3],
  guard:['Riposte','A timed guard damages the attacker.','fighting',2],
  sailor:['Lakeborn','Swim 45% faster.','sailing',2],
  artisan:['Master builder','Double the speed of all your building crews.','building',2],
}
export const tools=['axe','pick','shovel','sword','hammer','bow','drill','lantern','grain',...Object.keys(guns),...Object.keys(arms),...Object.keys(thrown)]
const said=k=>Object.fromEntries(Object.entries({...arms,...thrown}).map(([n,o])=>[n,o[k]]))
// What to press for a tool, for somebody who has the wrong one in their hands.
const brief={axe:'axe',pick:'pick',shovel:'spade',hammer:'mallet',sword:'sword',bow:'bow',grain:'grain',...said('brief')}
export const reach=(p,k)=>{const i=p.belt?.indexOf(k)??-1;return i<0?'Take the '+brief[k]+' from your gear  ·  I':'Press '+(i+1)+' for the '+brief[k]}
export const names={axe:'Woodsman’s axe',pick:'Iron pick',shovel:'Spade',sword:'Cutlass',hammer:'Mallet',bow:'Yew bow',drill:'Crank borer',lantern:'Storm lantern',grain:'Grain',...Object.fromEntries(Object.entries(guns).map(([k,g])=>[k,g.name])),...said('name')}
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function seeded(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export const afford=(stock,cost)=>Object.entries(cost).every(([k,n])=>stock[k]>=n)
export const built=(w,k)=>w.province.builds.some(b=>b.kind===k&&b.done)
export function size(b){
 const {w,d}=plans[b.kind]
 return b.r%2?[d,w]:[w,d]
}
export function inside(b,p,pad=0){
 const [x,z]=size(b)
 return Math.abs(p.x-b.x)<x/2+pad&&Math.abs(p.z-b.z)<z/2+pad
}
// The plan a mallet would land on: the nearest in reach with no finished house
// in between. want: which of the buildings will do.
const shut=new Set(['cabin','cottage','tavern','smithy','watchtower','beacon']),closed=k=>shut.has(k)
export function underMallet(builds,q,want=b=>!b.done){
 const clear=b=>{
  const [w,d]=size(b),x=Math.max(b.x-w/2,Math.min(b.x+w/2,q.x)),z=Math.max(b.z-d/2,Math.min(b.z+d/2,q.z)),n=Math.max(1,Math.ceil(Math.hypot(x-q.x,z-q.z)/.25))
  for(const o of builds)if(o!==b&&o.done&&(!Number.isFinite(o.mine)||Math.abs(o.y-q.y)<2.8)&&closed(o.kind)&&Math.abs(o.x-q.x)<14&&Math.abs(o.z-q.z)<14)for(let i=0;i<=n;i++)if(inside(o,{x:q.x+(x-q.x)*i/n,z:q.z+(z-q.z)*i/n},-.3))return false
  return true
 }
 return builds.filter(b=>want(b)&&(!Number.isFinite(b.mine)||Math.abs(b.y-q.y)<2.8)&&inside(b,q,malletReach)).sort((a,b)=>distance(a,q)-distance(b,q)).find(clear)
}
export function structureCollision(b,p,pad=0){
 if((b.furniture?.length||b.upper)&&furnitureCollision(b,p.x,p.y,p.z,pad))return true
 if(hitsPost(b,p.x,p.y,p.z,pad))return true
 if(pieces[b.kind])return pieceCollision(b,p.x,p.y,p.z,stature(p))
 if(!b.posts&&!b.on&&!(isWork(b.kind)&&!works[b.kind].floor)&&p.y<b.y-.53&&p.y>b.y-3.5&&inside(b,p,pad))return true
 if(isWork(b.kind)&&!works[b.kind].floor)return workCollision(b,p.x,p.y,p.z,pad)
 return homeCollision(b,p.x,p.y,p.z,pad)
}
export function heading(yaw,pitch=0){
 return {x:Math.sin(yaw)*Math.cos(pitch),y:Math.sin(pitch),z:-Math.cos(yaw)*Math.cos(pitch)}
}
export const strokes=[
 {name:'Detail',r:.46,fill:.50,depth:.19},
 {name:'Spade',r:.79,fill:.82,depth:.32},
 {name:'Bank',r:1.45,fill:1.16,depth:.44},
 {name:'Grade',r:1.25,fill:1.25,depth:.4,level:true},
 {name:'Shaft',r:1,shaft:true,hint:'2 × 2 m · Down one section'},
 {name:'Steps',r:1.16,steps:true,hint:'Look up or down · Walk between cuts'},
 {name:'Ramp',r:1.16,ramp:true,hint:'Look up or down · Walk between cuts'},
 {name:'Blast',r:2.15,blast:true,hint:'1 Ammo · Stand back 6 m in 5 s'},
 {name:'Plank dam',r:1,water:'seal',hint:'Seal the leak · 3 timber'},
 {name:'Hand pump',r:.4,water:'pump',hint:'2 timber and 1 iron · Hold to pump'},
 {name:'Steam pump',r:.4,water:'steam',hint:'Upgrade the hand pump · 4 iron and 1 tool'},
 {name:'Shaft ladder',r:.3,fit:'ladder',hint:'Face a wall · 1 timber per 5 m'},
 {name:'Timber prop',r:.2,fit:'prop',hint:'Brace the roof · 2 timber'},
 {name:'Shaft lift',r:.5,fit:'hoist',hint:'Face a ladder · 5 timber, 3 iron and a tool'},
 {name:'Track and cart',r:.5,fit:'track',hint:'Look at the floor where it starts · [ and ] turn it by degrees · Shift with them sets its length · It follows the bends'}
]
// Diameter is an integer number of centimetres on the wire. Keep the
// four quick presets and let a builder fine-tune the active tool.
export function brushAt(stroke,width){
 const preset=strokes[stroke]||strokes[2]
 if(preset.hint||!Number.isInteger(width)||width<70||width>320||width%5)return preset
 const r=width/200
 return {...preset,r,fill:r,depth:Math.min(.48,r*.385)}
}
export function spoilFor(stroke,width){
 const brush=brushAt(stroke,width)
 if(brush===strokes[stroke])return [1,4,8,6][stroke]??8
 return Math.min(8,Math.max(1,Math.round(brush.r**2*4.5)))
}
// The Grade works on the whole column under the blade: whatever is missing below
// the height is filled in, and whatever stands above it goes, in one stroke. How
// deep a hole is makes no difference. lo and hi are the ends of that column.
const rim=[[0,0]];for(let i=0;i<8;i++)for(const k of [.5,.9])rim.push([k*Math.sin(i*Math.PI/4),k*Math.cos(i*Math.PI/4)])
const cm=v=>Math.round(v*100)/100
// Where a level stroke lands. There is always a place: the ground they look at,
// or the height itself where it lies over a hole, however deep, or simply a few
// steps ahead. Nobody is ever told to aim better.
const far=12
function levelSpot(t,p,level){
 const eye={x:p.x,y:p.y+1.4,z:p.z},v=heading(p.yaw,p.pitch),flat=Math.hypot(v.x,v.z)
 const at=t.ray(eye,v,far),seen=at?Math.hypot(at.x-eye.x,at.y-eye.y,at.z-eye.z):Infinity
 const d=v.y<0&&eye.y>level?(eye.y-level)/-v.y:Infinity
 if(at&&seen<=d+.02)return at
 const out=Math.min(d,far),k=out*flat>3.5||d<far?out:3.5/Math.max(flat,.01)
 return {x:eye.x+v.x*k,y:level,z:eye.z+v.z*k}
}
export function levelTarget(t,p,r,level,fill){
 const top=(x,z,y)=>t.floor?t.floor(x,y,z):t.height(x,z)
 const at=levelSpot(t,p,level),{x,z}=at
 if(fill){
  let y=Infinity
  for(const [a,b] of rim)y=Math.min(y,top(x+a*r,z+b*r,level))
  if(y>=level-.04)return {x,y:Math.max(at.y,level),z,r,fill:true,level}
  return {x,y,z,r,fill:true,level,lo:cm(y-.6),hi:level}
 }
 let y=-Infinity,open=-Infinity
 for(const [a,b] of rim){y=Math.max(y,top(x+a*r,z+b*r,Math.max(at.y,level)+r));open=Math.max(open,t.height(x+a*r,z+b*r))}
 if(y<=level+.04)return {x,y:Math.min(at.y,level),z,r,level}
 // A bank comes down whole. Into a high hillside it is a passage one can stand up in.
 const hi=open-level<=4?open+.3:Math.max(at.y+r,level+2.3)
 return {x,y:Math.min(y,hi),z,r,level,lo:level,hi:cm(hi)}
}
// level: a height that was set for the grade. Without one it is where they stand.
export const miningGrade=skill=>skill>=80?3:skill>=20?2:1
export function digTarget(t,p,tool,stroke=2,width,level=p.y,skill=0){
 const brush=tool==='shovel'?brushAt(stroke,width):strokes[2],grade=miningGrade(skill)
 const r=tool==='drill'?[0,1.83,2,2.15][grade]:tool==='pick'?[0,.72,.91,1.12][grade]:brush.r,eye={x:p.x,y:p.y+1.4,z:p.z}
 const v=heading(p.yaw,p.pitch)
 if(brush.shaft){
  const {x,y,z}=p
  return {x,y,z,r:Math.SQRT2,box:1,lo:cm(y-2),hi:cm(y+.44)}
 }
 if(brush.steps||brush.ramp){
  // Leave a short tread under the boots. The grade continues under
  // the next cut, even if the player took a shorter stride this time.
  const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw),s=p.pitch>.06?1:-1
  const x=p.x+dx*1.42,z=p.z+dz*1.42,y=cm(p.y+s*.36)
  const a={x,y,z,r,lo:y,hi:cm(Math.max(y,p.y)+2.45)}
  if(brush.ramp){
   a.dx=dx*s*.25;a.dz=dz*s*.25
   a.lo=y-r*.25
  }
  return a
 }
 if(brush.level)return levelTarget(t,p,r,level)
 const hit=t.ray(eye,v,5.7)
 if(!hit)return null
 const d=tool==='pick'?.18:tool==='drill'||brush.blast||stroke===2&&r>=1?.46:r<.45?.04:-r*.2
 return {x:hit.x+v.x*d,y:hit.y+v.y*d,z:hit.z+v.z*d,r}
}
// Place the mound just beneath the surface. One pass adds a walkable step.
// A wall, lake bed or tunnel ceiling uses its own local normal.
export function fillTarget(t,p,stroke=2,width,level=p.y){
 const brush=strokes[stroke]?.hint?strokes[1]:brushAt(stroke,width)
 const eye={x:p.x,y:p.y+1.4,z:p.z}
 const v=heading(p.yaw,p.pitch)
 if(brush.level)return levelTarget(t,p,brush.fill,level,true)
 const h=t.ray(eye,v,6.5)
 if(!h)return null
 const {x,y,z}=h,d=.16
 const dx=t.density(x+d,y,z)-t.density(x-d,y,z)
 const dy=t.density(x,y+d,z)-t.density(x,y-d,z)
 const dz=t.density(x,y,z+d)-t.density(x,y,z-d)
 const scale=(brush.fill-brush.depth)/(Math.hypot(dx,dy,dz)||1)
 return {x:x-dx*scale,y:y-dy*scale,z:z-dz*scale,r:brush.fill,fill:true}
}
