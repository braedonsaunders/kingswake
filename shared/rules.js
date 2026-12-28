import {pieces,pieceError,pieceFloor,pieceCollision} from './carpentry.js'
import {furnitureCollision} from './workshop.js'
import {homeCollision} from './homes.js'
import {supportsStilts,footing,floorAt,hitsPost} from './foundation.js'
import {encounters} from './combat.js'
import {works,isWork,workCollision} from './works.js'
import {sites} from './discover.js'
export const goods = {wood:'Timber',stone:'Stone',ore:'Iron',food:'Rations',gold:'Crowns'}
export const plans = {
  cottage: {name:'Hearth hall', w:5, d:5, cost:{wood:6,stone:4}, desc:'Shelter for the first guild. Each new hall adds another worker.'},
  wall:{name:'Rampart', w:4,d:1,cost:{stone:3},desc:'A solid barrier of dressed stone.'},
  smithy:{name:'Forge',w:6,d:5,cost:{wood:8,stone:6,ore:2},desc:'Unlock steelwork, heavy machinery and commissioned weapons.'},
  watchtower:{name:'Guard tower',w:4,d:4,cost:{wood:6,stone:8},desc:'Archers defend a radius of 18 paces.'},
  beacon:{name:'Harbour light',w:5,d:5,cost:{stone:14,wood:8,gold:10},desc:'Light the free harbour after securing a trade route.'},
  keep:{name:'Citadel',w:16,d:12,cost:{stone:36,wood:20,gold:18},desc:'Seat of the free council. Doubles crowns from trade.'},
  ...pieces,
  ...works
}
export const crafts={
  meal:{name:'Trail bread',cost:{food:1},desc:'Restore 32 health and 46 hunger.'},
  bow:{name:'Yew bow',cost:{wood:4,stone:2},desc:'Hunt raiders from 30 paces. Arrows replenish at camp.'},
  drill:{name:'Crank borer',cost:{wood:3,ore:2,stone:4},desc:'Drive a boat-sized cut through the ridge. Requires a forge or 3 digs.'},
  steel:{name:'Forge steel blade',cost:{ore:4,wood:3},desc:'Deal 46 damage. Requires the forge and 3 ranks in mining.'},
  order:{name:'Commission blade',cost:{gold:6},desc:'Buy the same steel blade from the town smith. Requires a forge.'},
  coat:{name:'Riveted coat',cost:{ore:3,gold:3},desc:'Halve damage from attacks. Requires a forge.'},
  glass:{name:'Beacon lens',cost:{stone:5,ore:2},desc:'Focus the light over open water. Requires a trade or the glassmakers.'},
  axe:{name:'Hardwood haft',cost:{wood:3,ore:1},desc:'Double cutting power. Split a trunk in one stroke.'},
}
export const talents={
  logger:['Forester','Double timber yield.','logging',3],
  mason:['Stonecutter','Take extra stone and iron from outcrops.','mining',3],
  guard:['Riposte','A timed guard damages the attacker.','fighting',2],
  sailor:['Lakeborn','Row and swim 45% faster.','sailing',2],
  artisan:['Master builder','Double the speed of all your building crews.','building',2],
}
export const tools=['axe','pick','shovel','sword','hammer','bow','drill','lantern']
// What to press for a tool, for somebody who has the wrong one in their hands.
const brief={axe:'axe',pick:'pick',shovel:'spade',hammer:'mallet',sword:'sword',bow:'bow'}
export const reach=(p,k)=>{const i=p.belt?.indexOf(k)??-1;return i<0?'Take the '+brief[k]+' from your gear  ·  I':'Press '+(i+1)+' for the '+brief[k]}
export const names={axe:'Woodsman’s axe',pick:'Iron pick',shovel:'Spade',sword:'Arming sword',hammer:'Mallet',bow:'Yew bow',drill:'Crank borer',lantern:'Storm lantern'}
export const destination={x:0,z:-29}, dock={x:0,z:12}, spawn={x:0,z:34}
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function seeded(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export const afford=(stock,cost)=>Object.entries(cost).every(([k,n])=>stock[k]>=n)
export const built=(w,k)=>w.builds.find(b=>b.kind===k&&b.done)
export function size(b){
 const {w,d}=plans[b.kind]
 return b.r%2?[d,w]:[w,d]
}
export function inside(b,p,pad=0){
 const [x,z]=size(b)
 return Math.abs(p.x-b.x)<x/2+pad&&Math.abs(p.z-b.z)<z/2+pad
}
// Original town and ruins, shared by rendering, navigation and the planner.
export const townSites=[
 ['keep',-7,-43,.15],['beacon',12,-33,-.5],['smithy',-8,-30,-.5],['cottage',4,-37,.3],['cottage',8,-43,1.3],
 ['watchtower',-22,-33,.2],['wall',-19,-34,0],['wall',-15,-34,0],['cottage',-2,-35,-.4],
 ['watchtower',-19,.3,-.1],['wall',-16,.5,0],['wall',-12,.5,0],['beacon',26,-.7,-.2],['watchtower',-35,33,-.4]
].map(([kind,x,z,rot])=>({kind,x,z,rot,r:0}))
export function structureCollision(b,p,pad=0){
 if(b.furniture?.length&&furnitureCollision(b,p.x,p.y,p.z,pad))return true
 if(hitsPost(b,p.x,p.y,p.z,pad))return true
 if(pieces[b.kind])return pieceCollision(b,p.x,p.y,p.z)
 if(b.rot!=null){
  const dx=p.x-b.x,dz=p.z-b.z,c=Math.cos(b.rot),s=Math.sin(b.rot)
  const {w,d}=plans[b.kind]
  return Math.abs(p.y-b.y)<4&&Math.abs(c*dx-s*dz)<w/2+pad&&Math.abs(s*dx+c*dz)<d/2+pad
 }
 if(!b.posts&&!(isWork(b.kind)&&!works[b.kind].floor)&&p.y<b.y-.53&&p.y>b.y-3.5&&inside(b,p,pad))return true
 if(isWork(b.kind)&&!works[b.kind].floor)return workCollision(b,p.x,p.y,p.z,pad)
 return homeCollision(b,p.x,p.y,p.z,pad)
}
export function landingHeight(x,z){
 return Math.abs(x+2.15)<1.05&&z>=10.2&&z<=15||Math.abs(x-2.1)<1.05&&z>=-26.5&&z<=-21.7?.33:-Infinity
}
// A skiff within one stride of either jetty can step onto its boards.
export function skiffLanding(p){
 const north=p.z<0,cx=north?2.1:-2.15,cz=north?-24.1:12.6
 const dx=Math.max(0,Math.abs(p.x-cx)-1.05),dz=Math.max(0,Math.abs(p.z-cz)-2.4)
 if(dx*dx+dz*dz>1.46*1.46)return null
 return {x:cx+Math.min(.38,Math.max(-.38,p.x-cx)),y:.33,z:cz+Math.min(1.91,Math.max(-1.91,p.z-cz))}
}
// Ships at anchor off the homestead: x, z, heading, scale, hull, dress.
export const moorings=[
 [-33,15,1.3,.6,'swift',{paint:'ox',rig:'lug'}],[40,16.5,-1.1,.7,'heron',{rig:'lateen',paint:'night'}],
 [-29,-18,.6,.66,'trader',{crest:'star'}],[17,-20,-.7,.72,'swift',{rig:'lateen',paint:'fog'}],[57,-4,-2,.74,'brig',{rig:'square',paint:'ox'}]
]
// A hull is a long lens: broad amidships and nothing at the ends.
const beam={swift:[14,4.2],heron:[19,4.35],trader:[21,6.9],brig:[25,6.35]},roads=moorings.map(([x,z,yaw,k,hull])=>({x,z,c:Math.cos(yaw),s:Math.sin(yaw),L:beam[hull][0]*k/2+.7,B:beam[hull][1]*k/2+.55}))
const alongside=(x,z)=>roads.some(r=>{const u=x-r.x,v=z-r.z,f=(u*r.s-v*r.c)/r.L,o=(u*r.c+v*r.s)/r.B;return f*f+o*o<1})
// Open water within a long step of somebody, to set a skiff down on.
export function slip(w,t,p){
 const at=p.mooring
 if(at&&distance(at,p)<2.7&&navigable(w,t,at.x,at.z))return at
 for(let r=0;r<=3.75;r+=.45)for(let i=0;i<16;i++){
  const x=p.x+r*Math.sin(p.yaw+i*Math.PI/8),z=p.z-r*Math.cos(p.yaw+i*Math.PI/8)
  if(Math.abs(x)<67&&Math.abs(z)<67&&navigable(w,t,x,z))return {x,z}
 }
 return null
}
export function navigable(w,t,x,z){
 return !alongside(x,z)&&t.canBoat(x,z)&&landingHeight(x,z)<0&&!w.builds.some(b=>b.done&&(b.y<2.12&&floorAt(b,x,z)>-Infinity||hitsPost(b,x,0,z,.44)))
}
export function placeError(w,b,terrain){
 if(isWork(b.kind))return 'For a town of your own, out on the lake'
 const [sx,sz]=size(b)
 if(Math.abs(b.x)+sx/2>64||Math.abs(b.z)+sz/2>64)return 'Beyond the survey'
 if(encounters.some(e=>!e.route&&inside(b,e,3)))return 'Hostile encampment'
 if(sites.some(s=>inside(b,s,1))||townSites.some(p=>Math.abs(b.x-p.x)<(sx+size(p)[0])/2&&Math.abs(b.z-p.z)<(sz+size(p)[1])/2))return 'Historic site'
 if(b.trestle){
  if(!supportsStilts(b.kind))return 'Select a smaller building'
  const {error}=footing(b,terrain,plans[b.kind])
  if(error)return error
 }else if(pieces[b.kind]){
  const error=pieceError(terrain,b)
  if(error)return error
 }else{
 const y=terrain.height(b.x,b.z)
 if(y<0.25)return 'Choose dry land or add trestles with T'
 for(const u of [-.43,0,.43])for(const v of [-.43,0,.43]){
  const h=terrain.height(b.x+u*sx,b.z+v*sz)
  if(h<-.8||Math.abs(h-y)>2.8)return 'Slope too steep. Try trestles with T'
 }
 }
 if(Object.values(w.logs||{}).some(log=>inside(b,log,.6)))return 'Split the fallen log first'
 if(w.builds.some(p=>Math.abs(b.x-p.x)<(sx+size(p)[0])/2-.01&&Math.abs(b.z-p.z)<(sz+size(p)[1])/2-.01))return 'Site occupied'
 if((Math.abs(b.x)<sx/2+16&&b.z<-26+sz/2&&b.z>-54-sz/2)||inside(b,spawn,1)||inside(b,dock,4)||inside(b,{x:2.1,z:-24},2.5))return 'Leave the landing clear'
 if(w.builds.length>=180)return 'District full'
 return ''
}
export function resources(terrain){
 const rng=seeded(781),nodes=[]
 function add(x,z,type){
  const y=terrain.height(x,z)
  if(y<.45||Math.abs(y-terrain.height(x+.8,z))>1.5||nodes.some(n=>Math.hypot(n.x-x,n.z-z)<1.8))return
  nodes.push({x,y,z,type,id:nodes.length,s:.8+rng()*.47})
 }
 for(const a of [[-3,31,'pine'],[3,31,'rock'],[5,34,'berry'],[-5,36,'pine'],[6,28,'pine'],[-5,25,'rock'],[2,39,'rock'],[-8,27,'berry'],[10,32,'rock']])add(...a)
 for(let i=0;i<1900;i++){
  const x=rng()*128-64,z=rng()*122-61
  if((Math.abs(x)<18&&z<-24&&z>-54)||(Math.abs(x)<5&&z>8&&z<41)||(Math.abs(x)<6&&Math.abs(z)<9)||Math.hypot(Math.abs(x)-13,z-28)<5.5)continue
  const r=rng()
  add(x,z,r<.69?'pine':r<.91?'rock':'berry')
 }
 return nodes
}
export function aimNode(p,nodes,w,terrain){
 let best=null,score=Infinity
 const sin=Math.sin(p.yaw),cos=Math.cos(p.yaw)
 for(const n of nodes){
  if(w.felled[n.id]||Math.abs(n.y-p.y)>3)continue
  const dx=n.x-p.x,dz=n.z-p.z,t=dx*sin-dz*cos,side=Math.abs(dx*cos+dz*sin)
  if(t<-.25||t>4.6||side>.77+t*.17)continue
  const s=side*2.2+t*.44
  if(s<score&&terrain.height(n.x,n.z)>n.y-1.1){score=s;best=n}
 }
 return best
}
export function heading(yaw,pitch=0){
 return {x:Math.sin(yaw)*Math.cos(pitch),y:Math.sin(pitch),z:-Math.cos(yaw)*Math.cos(pitch)}
}
export const strokes=[
 {name:'Detail',r:.46,fill:.50,depth:.19},
 {name:'Spade',r:.79,fill:.82,depth:.32},
 {name:'Bank',r:1.45,fill:1.16,depth:.44},
 {name:'Grade',r:1.25,fill:1.25,depth:.4,level:true}
]
// Diameter is an integer number of centimetres on the wire. Keep the
// four quick presets and let a builder fine-tune the active tool.
export function brushAt(stroke,width){
 const preset=strokes[stroke]||strokes[2]
 if(!Number.isInteger(width)||width<70||width>320||width%5)return preset
 const r=width/200
 return {...preset,r,fill:r,depth:Math.min(.48,r*.385)}
}
export function spoilFor(stroke,width){
 const brush=brushAt(stroke,width)
 if(brush===strokes[stroke])return [1,4,8,6][stroke]
 return Math.min(8,Math.max(1,Math.round(brush.r**2*4.5)))
}
export function digTarget(t,p,tool,stroke=2,width){
 const brush=brushAt(stroke,width)
 const r=tool==='drill'?2.15:brush.r,eye={x:p.x,y:p.boat?1.18:p.y+1.4,z:p.z}
 const boat=p.boat&&(tool==='drill'||stroke===2)
 const v=heading(p.yaw,boat?0:p.pitch)
 const hit=t.ray(eye,v,5.7)
 if(!hit)return null
 if(brush.level&&tool!=='drill')return {x:hit.x,y:hit.y,z:hit.z,r,level:p.y}
 const d=tool==='drill'||stroke===2&&r>=1?.46:r<.45?.04:-r*.2
 return {x:hit.x+v.x*d,y:boat?.35:hit.y+v.y*d,z:hit.z+v.z*d,r}
}
// Place the mound just beneath the surface. One pass adds a walkable step.
// A wall, lake bed or tunnel ceiling uses its own local normal.
export function fillTarget(t,p,stroke=2,width){
 const brush=brushAt(stroke,width)
 const eye={x:p.x,y:p.boat?1.18:p.y+1.4,z:p.z}
 const v=heading(p.yaw,p.pitch)
 const h=t.ray(eye,v,6.5)
 if(!h)return null
 const {x,y,z}=h,d=.16
 const dx=t.density(x+d,y,z)-t.density(x-d,y,z)
 const dy=t.density(x,y+d,z)-t.density(x,y-d,z)
 const dz=t.density(x,y,z+d)-t.density(x,y,z-d)
 if(brush.level)return {x,y,z,r:brush.fill,fill:true,level:p.y}
 const scale=(brush.fill-brush.depth)/(Math.hypot(dx,dy,dz)||1)
 return {x:x-dx*scale,y:y-dy*scale,z:z-dz*scale,r:brush.fill,fill:true}
}
export function objective(w,p){
 const h=built(w,'cottage'),a=w.builds.find(b=>!b.done&&b.kind==='cottage')
 if(!h){
  if(a)return ['Raise the hall',a.short?'Gather '+goods[a.short].toLowerCase()+' for the crew':'Help with your mallet or let the crew work',a]
  if(w.stock.wood<6){
   const log=Object.values(w.logs||{}).sort((a,b)=>distance(p,a)-distance(p,b))[0]
   if(log)return ['Timber down','Face the fallen trunk and split it with the axe',log]
   return ['A shore of our own','Face a tree and hold to chop with the axe',null,'pine']
  }
  if(w.stock.stone<4)return ['A shore of our own','Break four stone from an ironstone boulder with the pick',null,'rock']
  return ['A shore of our own','Survey the shore and plan a hearth hall  ·  B']
 }
 if(!w.guild)return ['A place by the fire','Meet the guilds at your hall  ·  E',h]
 if(!w.trades){
  if(p.z< -19)return ['Across the divide','Visit the merchants at the north landing  ·  E',destination]
  if(!p.boat&&p.z>9)return ['The closed road','Launch your skiff at the shore  ·  E',dock]
  return ['The closed road',p.boat&&!p.gear.drill?'Cut with a spade, then craft a borer with C. Or row around.':'Row around the ridge or bore through at water level', {x:0,z:p.z>3?4:-26}]
 }
 if(w.raid)return ['Hold the shore','Return home and defeat the raiders',w.enemies.find(e=>e.hp>0&&e.raid)||h]
 if(!w.secured)return ['Return to the hall','Bring the charter home',h]
 if(!built(w,'beacon'))return ['The free harbour','Raise a harbour light in survey view  ·  B',w.builds.find(b=>b.kind==='beacon')]
 if(!w.lit)return ['The free harbour',p.gear.glass||w.found?.light?'Light the beacon  ·  E':'Craft a beacon lens  ·  C',built(w,'beacon')]
 return ['Free waters','Expand your hold or sail north for trade',destination]
}
