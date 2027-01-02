import {atHome} from '../shanty.js'
import {slip,deckY,passage,sundayAt} from '../longSlip.js'
import {movingToWorld} from '../movingSites.js'
import {roadsideReplies} from './roadTalk.js'
import {milkCarts} from './verner.js'
import {mistHookCycle} from '../mistHook.js'
// Turns a region settlement entry into a shared site plan: ground pads,
// rooms, floors, walls, marks, finds, beasts and people through the day.
// Both server and renderer read this same plan.
import {frame} from './frame.js'
import {room,block,from} from '../plan.js'
import {lockedDoor} from '../swing.js'
import {cargoNames} from '../goods.js'
import {seasonAt} from '../season.js'
import {weatherAt} from '../skies.js'
import {isNight} from '../talk.js'
import {streetTime,stopped} from '../rounds.js'
import {placesIn,cramped,seatsAt} from './interiors.js'
import {applySiteReach} from '../stopReach.js'
import {residents,houseDog,placeSize} from '../residents.js'

const {sin,cos,hypot,atan2,min,max,abs,floor,PI}=Math

// Bounds by region x (east is +x).
// Default dimensions (metres, +Z front) for every building type in the contract.
const BUILDINGS={
 cabin:{w:6.2,d:5.0,h:2.5,ridge:1.8,door:1.4,porch:1.4},
 house:{w:8.0,d:6.2,h:2.8,ridge:2.4,door:1.4,porch:1.6},
 store:{w:8.4,d:7.0,h:3.1,ridge:2.2,door:1.7,porch:1.8},
 chapel:{w:7.2,d:10.4,h:3.6,ridge:3.2,door:1.7,porch:1.2},
 school:{w:7.4,d:9.2,h:3.2,ridge:2.5,door:1.6,porch:1.3},
 smithy:{w:7.6,d:6.2,h:3.0,ridge:2.0,door:2.3,porch:0},
 barn:{w:11.0,d:8.4,h:3.6,ridge:3.4,door:2.8,porch:0},
 stable:{w:9.6,d:7.2,h:3.2,ridge:2.6,door:2.4,porch:0},
 hull:{w:6.2,d:11,h:2.15,ridge:2.22,door:5.7,porch:0,shore:true,openFront:true,openDefault:true},
 boathouse:{w:7.4,d:9.2,h:3.1,ridge:2.2,door:2.4,porch:0,shore:true},
 netshed:{w:5.6,d:4.6,h:2.4,ridge:1.5,door:1.5,porch:0,shore:true},
 smokehouse:{w:3.6,d:3.6,h:2.4,ridge:1.4,door:1.2,porch:0},
 icehouse:{w:5.4,d:5.0,h:2.8,ridge:1.8,door:1.5,porch:0},
 mill:{w:8.8,d:7.6,h:3.8,ridge:2.8,door:2.2,porch:0},
 inn:{w:10.4,d:7.6,h:3.2,ridge:2.7,door:1.7,porch:1.9},
 tent:{w:2.8,d:3.4,h:1.9,ridge:.4,door:1.6,porch:0,canvas:true,openDefault:true},
 bigtent:{w:5.6,d:6.8,h:2.6,ridge:1.4,door:2.2,porch:0,canvas:true,openDefault:true},
 leanto:{w:4.2,d:3.0,h:2.3,ridge:.6,door:3.6,porch:0,openFront:true,openDefault:true},
 bunkhouse:{w:11.2,d:6.0,h:2.8,ridge:2.0,door:1.6,porch:1.4},
 cookhouse:{w:7.4,d:6.0,h:2.8,ridge:2.0,door:1.6,porch:1.2},
 cellar:{w:4.4,d:4.8,h:1.8,ridge:1.1,door:1.3,porch:0},
 sugarshack:{w:6.0,d:5.0,h:2.6,ridge:1.8,door:1.5,porch:0},
 henhouse:{w:4.2,d:3.2,h:2.0,ridge:.9,door:1.1,porch:0},
 privy:{w:1.8,d:1.8,h:2.2,ridge:.5,door:.95,porch:0},
 lookout:{w:3.2,d:3.2,h:7.6,ridge:1.2,door:1.2,porch:0,tower:true},
 bandstand:{w:5.4,d:5.4,h:3.0,ridge:2.0,door:2.4,porch:0,pavilion:true,openDefault:true},
 hut:{w:4.2,d:3.8,h:2.3,ridge:1.4,door:1.3,porch:0},
 depot:{w:8.6,d:5.4,h:3.1,ridge:2.1,door:1.8,porch:1.6},
 station:{w:10.6,d:5.8,h:3.3,ridge:2.4,door:1.8,porch:2.0}
}
export const BUILDING_TYPES=new Set(Object.keys(BUILDINGS))

export const PROP_TYPES=new Set([
 'sawhorse','telescope','pump','still','harp','canoe','rowboat','nets','fishrack','fire','woodpile','ropewalk','well','garden','fence','cart',
 'sledge','barrels','crates','trough','hitch','bench','table','vats','washing','sign','lantern','grindstone',
 'stump','beehives','scarecrow','swing','hemp','flag','jetty','footbridge','stones','graves','whitefish','raft','trap',
 'hides','kettle','pitchpot','spindle','easel','loom'
])

export const BEAST_KINDS=new Set(['horse','ox','cow','sheep','goat','pig','hen','duck','goose','gander','dog','cat'])
export const PLACE_SIZES=new Set(['village','cluster','camp','stop'])
export const PLACE_ONS=new Set(['shore','road','bush','island','river','water'])
export const JOB_KINDS=new Set(['delivery','hunt','mystery','rescue','race','build','bandits','escort','collection','wager'])
export const STEP_DOS=new Set(['find','ask','bring','carry','hunt','clear','escort','reach','mend','choose','settle','slay'])

export function graveRow(pr){
 return Array.from({length:pr.n},(_,i)=>({x:(i-(pr.n-1)/2)*1.25,z:pr.old?.66*sin(i*4):-.89}))
}

export function buildingSpec(b){
 const base=BUILDINGS[b.type]||BUILDINGS.cabin
 return {
  ...base,
  w:b.w||base.w,
  d:b.d||base.d,
  h:b.h||base.h,
  ridge:b.ridge??base.ridge,
  door:b.door||base.door,
  porch:b.porch??base.porch,
  open:b.ruin>0||(b.open??!!base.openDefault)
 }
}

// How a building is roofed: which of three looks it has, how steep the roof is
// and whether the gable faces the street. The picture and the light agree on it.
const part=(a,b)=>{const n=sin(a*127.1+b*311.7)*43758.5453;return n-floor(n)}
export const buildSeed=b=>Array.from(String(b.id||b.type)).reduce((n,c)=>(n*31+c.charCodeAt(0))%65521,b.seed||7)
export function roofPitch(b,sp=buildingSpec(b),seed=buildSeed(b)){
 if(b.ridge!=null)return sp.ridge
 const t=b.type,u=part(seed,19)
 if(t==='chapel')return sp.ridge*(1.14+.22*u)
 if(t==='house'||t==='cabin'||t==='inn')return sp.ridge*(.82+.44*u)
 if(t==='school'||t==='station')return sp.ridge*(.96+.28*u)
 if(t==='barn'||t==='stable')return sp.ridge*(1.05+.22*u)
 if(t==='store'||t==='cookhouse'||t==='depot')return sp.ridge*(.76+.28*u)
 return sp.ridge*(.86+.3*u)
}
export function gableFront(b,sp=buildingSpec(b)){
 const v=(b.style??(buildSeed(b)%3))%3
 if(b.type==='barn'&&v===0)return false
 return sp.d>sp.w||b.type==='store'&&v===0||['chapel','school','boathouse','netshed','privy'].includes(b.type)
}

const seedOf=str=>Array.from(String(str||'')).reduce((n,c)=>(n*31+c.charCodeAt(0))%65521,7)
const dyes=[0x79423a,0x315f65,0x975729,0x3a5844,0x654560,0x405877,0x88492c,0x5a4c3b]
const goodLabel=k=>k==='gold'?'coin':(cargoNames[k]||k)
const SHAKEN_LINES=[
 'Keep that iron put away. Folks here are still jumpy after that shot.',
 'Easy with that gun. Nobody here wants trouble.',
 'That shot rattled half the roofs in the place. What do you want?',
 'Put the weapon down first. We remember who was firing here.'
]
export const SHOT_MEMORY=900

// Clock hour 0..24 matching shared/season.js (world time 0 = 06:12 am).
export const hourOf=time=>((((time||0)+620)%2400)+2400)%2400/100

// True when gunfire or violence happened at this settlement recently.
export function siteShaken(placeId,w){
 if(!w||!placeId)return false
 const shot=w.province?.sites?.state?.[placeId+'.shot']
 if(shot!=null&&w.time-shot>=0&&w.time-shot<SHOT_MEMORY)return true
 const book=w.province?.casualties
 if(book){
  const prefix=placeId+'.'
  for(const [k,c] of Object.entries(book)){
   if(k.startsWith(prefix)&&((c.alarm||0)>w.time||(c.back||0)>w.time||(c.at!=null&&w.time-c.at<SHOT_MEMORY)))return true
  }
 }
 return false
}

// Map a person's sex, age and trade to a figure archetype in src/figures.js.
export function roleOf(p){
 const t=String(p.craft||p.role||(typeof p.trade==='string'?p.trade:'')).toLowerCase(),f=p.sex==='f',old=(p.age||35)>=58,young=(p.age||35)<25
 if(f){
  if(/cook|baker|inn/.test(t))return 'goodwife'
  if(/fish|boat|ferry|sail/.test(t))return 'deckhand'
  if(/teach|sister|chapel|preach/.test(t))return old?'abbess':'maid'
  return old?'crone':young?'maid':'goodwife'
 }
 if(/smith|farrier|mill|log|saw|carp|coop|wright|mason/.test(t))return 'smith'
 if(/cook|baker|inn/.test(t))return 'cook'
 if(/store|shop|trad|post|agent|clerk|station|teach|preach/.test(t))return old?'elder':/store|trad/.test(t)?'merchant':'clerk'
 if(/fish|boat|ferry|sail|pilot|guide/.test(t))return 'sailor'
 if(/hunt|trap|scout|lookout|ranger/.test(t))return 'archer'
 if(/rail|dock|team|drover|carter|farm/.test(t))return 'docker'
 return old?'elder':'rover'
}

// Map a free-text daily activity into a figure pose or src/errands.js act.
export function poseOf(act=''){
 const s=String(act||'').toLowerCase()
 if(!s)return undefined
 if(/skips rope|hopscotch/.test(s))return 'skip'
 if(/tosses/.test(s))return 'toss'
 if(/chop|split|axe|log|fell|firewood/.test(s))return 'chop'
 if(/hammer|smith|forge|anvil|shoe|nail|build|carp|coop|wright|caulk/.test(s))return 'hammer'
 if(/saw|plank|board|lumber/.test(s))return 'saw'
 if(/dig|ditch|grave|spade|shovel/.test(s))return 'dig'
 if(/hoe|garden|weed|plant|turnip|potato|patch/.test(s))return 'hoe'
 if(/reap|hay|scythe|mow|harvest/.test(s))return 'reap'
 if(/sweep|clean|broom/.test(s))return 'sweep'
 if(/stir|cook|boil|brew|kettle|soup|syrup|sap|sugar|bake/.test(s))return 'stir'
 if(/well|water|bucket|wash|draw/.test(s))return 'draw'
 if(/fish|angle|cast|rod/.test(s))return 'angle'
 if(/peg|laundry|washing|hang/.test(s))return 'peg'
 if(/accordion|concertina|squeezebox/.test(s))return 'accordion'
 if(/fiddle|violin/.test(s))return 'fiddle'
 if(/lute|guitar|banjo/.test(s))return 'lute'
 if(/sing|hymn|choir/.test(s))return 'sing'
 if(/read|write|tally|keep|book|teach|letter|ledger|post|count|clerk/.test(s))return 'read'
 if(/drink|ale|tea|coffee|mug|tankard/.test(s))return 'sup'
 if(/sit|rest|whittle|knit|eat|supper|meal|wait/.test(s))return 'sit'
 if(/warm|fire|hearth|smoke|stove/.test(s))return 'warm'
 if(/watch|lookout|scan|horizon|guard|spy/.test(s))return 'gaze'
 if(/mend|net|patch|sew|stitch|rope|line|sharpen/.test(s))return 'mend'
 if(/tend|feed|milk|herd|hen|duck|beast|horse|cow|sheep|goat|pig|trap|hide|pack|sort|mill|grind/.test(s))return 'tend'
 if(/browse|shop|sell|trade|market|store|counter|bar|inn|host/.test(s))return 'browse'
 if(/lean|porch|idle|chat|gossip/.test(s))return 'lean'
 return undefined
}

// Held tool from src/throng.js grips matching a villager's current activity.
export function toolOf(act='',pose){
 const p=pose??poseOf(act)
 if(p==='chop')return 'axe'
 if(p==='hammer')return 'hammer'
 if(p==='saw')return 'saw'
 if(p==='dig')return 'spade'
 if(p==='hoe')return 'hoe'
 if(p==='reap')return 'scythe'
 if(p==='sweep')return 'broom'
 if(p==='stir')return 'pan'
 if(p==='draw')return 'bucket'
 if(p==='angle')return 'rod'
 if(p==='read')return 'books'
 if(p==='sup')return 'tankard'
 if(p==='accordion')return 'accordion'
 if(p==='fiddle')return 'fiddle'
 if(p==='lute')return 'lute'
 // Both hands put up the washing. The basket stays at the line.
 return null
}

// Build a lightweight cached walking graph over place.paths.
function pathGraph(site){
 if(site._graph)return site._graph
 const paths=site.settle?.paths||[],nodes=[],edges=[]
 const addNode=(x,z)=>{
  for(let i=0;i<nodes.length;i++)if(hypot(nodes[i][0]-x,nodes[i][1]-z)<1.6)return i
  nodes.push([x,z]);edges.push([]);return nodes.length-1
 }
 for(const seg of paths){
  if(!Array.isArray(seg)||seg.length<4)continue
  const a=addNode(seg[0],seg[1]),b=addNode(seg[2],seg[3])
  if(a===b)continue
  const d=hypot(nodes[b][0]-nodes[a][0],nodes[b][1]-nodes[a][1])
  edges[a].push([b,d]);edges[b].push([a,d])
 }
 // Link nearby endpoints that nearly touch (crossings / tees).
 for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
  const d=hypot(nodes[i][0]-nodes[j][0],nodes[i][1]-nodes[j][1])
  if(d<4.2&&!edges[i].some(e=>e[0]===j)){edges[i].push([j,d]);edges[j].push([i,d])}
 }
 return site._graph={nodes,edges,paths}
}

function nearestPathNode(g,x,z){
 let best=-1,bd=18
 for(let i=0;i<g.nodes.length;i++){
  const d=hypot(g.nodes[i][0]-x,g.nodes[i][1]-z)
  if(d<bd){bd=d;best=i}
 }
 return best>=0?{i:best,d:bd}:null
}

// Where the houses stand, and the ways round them: their corners, a step out
// from the wall, and the ends of the paths, each joined to all it can see.
// What stops a walker at the landmarks built once, about their own middle, as
// [x, z, width, depth, top, bottom] or [x, z, {r}, 0, top, bottom], and what
// there is to stand on. A ramp goes from y at its back to `to` at its front.
const post=i=>[sin(PI/6+i*PI/3)*2.15,cos(PI/6+i*PI/3)*2.15]
const LANDMARKS={
 'pinebar-schooner-hull':{
  solids:[[3.85,0,1.36,.24,5.4]],
  floors:[{x:2.2,z:0,w:4.7,d:1.6,y:5.6},{x:3.85,z:6.4,w:1.4,d:11.2,y:5.6,to:1.4}]},

 'verner-yard-queue':{solids:milkCarts.map(({x,z,a})=>[x+.78*sin(a),z+.78*cos(a),1.8,4.1,1.45,0,a])},
 'verner-cheese-gallows':{solids:[[0,0,1.8,2.8,1.3]]},
 'harrow-stump-bandstand':{
  solids:[[0,0,{r:2.45},0,1.1],...[0,1,2,3,4].map(i=>{const p=post(i),q=post(i+1);return [(p[0]+q[0])/2,(p[1]+q[1])/2,.12,2.2,2.35,1.32,atan2(q[0]-p[0],q[1]-p[1])]})],
  floors:[{x:0,z:0,r:2.35,y:1.32},{x:0,z:2.72,w:1.55,d:1.5,y:1.28,to:.04}]},
 'crawling-pike':{solids:[[0,0,3.4,9.2,1.4]]},
 'marie-jeanne':{solids:[[0,0,3.8,11.8,2.25]]},
 'mudhen-drydock':{solids:[[0,-.9,3.5,7,2.3],[0,3.5,2.5,2.4,2.3]]},
 'cedar-slip-hull':{solids:[[0,0,2.6,11.4,1.9]]},
 'boomhead-gantry':{solids:[[-2.6,0,.5,.5,5],[2.6,0,.5,.5,5],[0,1.4,2.1,4,.95]]},
 'cinder-boiler':{solids:[[0,0,4.4,1.8,1.9]]},
 'milk-trough':{solids:[[0,0,3.85,1.55,.75]]},
 'net-wheel':{solids:[[0,0,3.6,2.9,3]]},
 'sawdust-mountain':{solids:[[0,0,{r:4.3},0,2.4],[-3.2,2,{r:2.2},0,1.3],[2.9,1.9,{r:2},0,1.2],[-2.4,-2.6,{r:2},0,1.1],[2.6,-2.2,{r:1.7},0,1]]},
 'creamery-cellar-stairs':{solids:[[-1.52,0,.52,4.6,1.35],[1.52,0,.52,4.6,1.35]],floors:[{x:0,z:0,w:2.48,d:4.45,y:-.82,to:-.24}]}
}
// The same landmarks as things to walk round.
const landmarkBoxes=site=>(site.settle?.props||[]).flatMap(pr=>(LANDMARKS[pr.custom]?.solids||[]).filter(q=>!q[5]).map(([x,z,w,d,,,turn=0])=>{
 const a=pr.a||0,c=cos(a),n=sin(a)
 return {landmark:true,x:pr.x+c*x+n*z,z:pr.z-n*x+c*z,c:cos(a+turn),n:sin(a+turn),w:w.r||w/2,d:w.r||d/2,front:0,sill:null}
}))
// Beside a landmark, on the side that faces `ang` from its middle.
function beside(pr,ang){
 const [x,z,w,d]=LANDMARKS[pr.custom].solids[0],u=sin(ang),v=cos(ang),r=w.r?w.r+.95:min((w/2+.95)/max(abs(u),1e-6),(d/2+.95)/max(abs(v),1e-6))
 return {x:x+u*r,z:z+v*r}
}

// Where the houses stand, and the ways round them: their corners, a step out
// from the wall, and the ends of the paths, each joined to all it can see.
function houseBoxes(site){
 return site._boxes??=(site.settle?.buildings||[]).map(b=>({b,sp:buildingSpec(b)})).filter(o=>!o.sp.shore&&!o.sp.tower).map(({b,sp})=>{
  const c=cos(b.a||0),n=sin(b.a||0),porch=sp.porch||0
  return {id:b.id,x:b.x+n*porch/2,z:b.z+c*porch/2,c,n,w:sp.w/2,d:(sp.d+porch)/2,front:sp.d/2+porch/2+1.05,sill:sp.open&&!sp.openFront&&!sp.pavilion?sp.d/2-porch/2-.8:null}
 }).concat(landmarkBoxes(site))
}
const within=(o,x,z,pad)=>abs(o.c*(x-o.x)-o.n*(z-o.z))<o.w+pad&&abs(o.n*(x-o.x)+o.c*(z-o.z))<o.d+pad
function crosses(o,ax,az,bx,bz,pad){
 const u0=o.c*(ax-o.x)-o.n*(az-o.z),v0=o.n*(ax-o.x)+o.c*(az-o.z),du=o.c*(bx-ax)-o.n*(bz-az),dv=o.n*(bx-ax)+o.c*(bz-az)
 let lo=0,hi=1
 for(const [p,d,h] of [[u0,du,o.w+pad],[v0,dv,o.d+pad]]){
  if(abs(d)<1e-9){if(abs(p)>=h)return false;continue}
  const t0=(-h-p)/d,t1=(h-p)/d;lo=max(lo,min(t0,t1));hi=min(hi,max(t0,t1));if(lo>=hi)return false
 }
 return true
}
// Somebody leaning on a wall is closer to it than anyone walks.
function openWay(site,ax,az,bx,bz){
 for(const o of houseBoxes(site))if(crosses(o,ax,az,bx,bz,within(o,ax,az,.3)||within(o,bx,bz,.3)?-.05:.3))return false
 return true
}
function roundabout(site,ax,az,bx,bz){
 const boxes=houseBoxes(site)
 const g=site._round??=(()=>{
  const nodes=[]
  const add=(x,z)=>{if(!boxes.some(o=>within(o,x,z,.4)))nodes.push([x,z])}
  for(const [x,z] of pathGraph(site).nodes)add(x,z)
  for(const o of boxes)for(const u of [-1,1])for(const v of [-1,1]){const x=u*(o.w+.8),z=v*(o.d+.8);add(o.x+o.c*x+o.n*z,o.z-o.n*x+o.c*z)}
  const edges=nodes.map(()=>[])
  for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
   const [x,z]=nodes[i],[u,v]=nodes[j],d=hypot(u-x,v-z)
   if(d<60&&openWay(site,x,z,u,v)){edges[i].push([j,d]);edges[j].push([i,d])}
  }
  return {nodes,edges}
 })()
 const n=g.nodes.length,dist=new Float64Array(n).fill(1e9),prev=new Int32Array(n).fill(-1),done=new Uint8Array(n)
 for(let i=0;i<n;i++)if(openWay(site,ax,az,g.nodes[i][0],g.nodes[i][1]))dist[i]=hypot(g.nodes[i][0]-ax,g.nodes[i][1]-az)
 let last=-1,total=1e9
 for(;;){
  let u=-1,best=total
  for(let i=0;i<n;i++)if(!done[i]&&dist[i]<best){best=dist[i];u=i}
  if(u<0)break
  done[u]=1
  const [x,z]=g.nodes[u],rest=hypot(bx-x,bz-z)
  if(best+rest<total&&openWay(site,x,z,bx,bz)){total=best+rest;last=u}
  for(const [v,w] of g.edges[u])if(best+w<dist[v]){dist[v]=best+w;prev[v]=u}
 }
 if(last<0)return null
 const out=[];for(let u=last;u>=0;u=prev[u])out.push(g.nodes[u])
 return out.reverse()
}
// The way somebody takes on foot: along the paths, out at their own door, in at
// the other, and round whatever house stands between.
// A path to the end of a pier must go by its foot. Use the very same
// floor the player walks, on the way back as well as on the way out.
function jettyAt(site,x,z){
 const piers=site._piers??=(site.floors||[]).filter(f=>f._prop?.type==='jetty')
 for(const f of piers){
  const dx=x-f.x,dz=z-f.z,c=cos(f.a),n=sin(f.a)
  if(abs(c*dx-n*dz)<f.w/2&&abs(n*dx+c*dz)<=f.d/2)return f
 }
}
const gangwayTo=(site,q)=>site.settle?.gangways?.find(path=>{
 const [x,z]=path.at(-1)
 return q.x===x&&q.z===z
})
export function routePoints(site,a,b){
 const cache=site._ways??=new Map(),key=a.x+','+a.z+','+b.x+','+b.z
 let way=cache.get(key)
 if(!way){
  if(cache.size>2400)cache.clear()
  const leave=gangwayTo(site,a),reach=gangwayTo(site,b)
  if(leave||reach){
   const foot=(path,q)=>path?{x:path[0][0],z:path[0][1]}:q
   const via=routePoints(site,foot(leave,a),foot(reach,b))
   way=[...(leave?[...leave].reverse():[]),...via,...(reach||[])]
   cache.set(key,way)
   return way
  }
  const pierA=jettyAt(site,a.x,a.z),pierB=jettyAt(site,b.x,b.z)
  if(pierA||pierB){
   const foot=(p,q)=>p&&(q.x!==p._prop.x||q.z!==p._prop.z)?p._prop:q
   const start=foot(pierA,a),end=foot(pierB,b)
   if(pierA===pierB)way=[[a.x,a.z],[b.x,b.z]]
   else if(start!==a||end!==b)way=[...(start===a?[]:[[a.x,a.z]]),...routePoints(site,start,end),...(end===b?[]:[[b.x,b.z]])]
   if(way){cache.set(key,way);return way}
  }
  const door=q=>{const o=houseBoxes(site).find(o=>!o.landmark&&within(o,q.x,q.z,-.05));return o&&{o,x:o.x+o.n*o.front,z:o.z+o.c*o.front,sill:o.sill!=null&&(q.x-o.x)*o.n+(q.z-o.z)*o.c<o.sill+.3?[[o.x+o.n*o.sill,o.z+o.c*o.sill]]:[]}}
  const out=door(a),into=door(b)
  if(out&&into&&out.o===into.o)way=[[a.x,a.z],...(a.via?[...a.via].reverse():[]),...(b.via||[]),[b.x,b.z]]
  else{
   const s=out||a,t=into||b
   way=alongPaths(site,s,t)
   if(way.some((p,i)=>i&&!openWay(site,way[i-1][0],way[i-1][1],p[0],p[1]))){
    const round=openWay(site,s.x,s.z,t.x,t.z)?[]:roundabout(site,s.x,s.z,t.x,t.z)
    if(round)way=[[s.x,s.z],...round,[t.x,t.z]]
   }
   if(out)way=[[a.x,a.z],...(a.via?[...a.via].reverse():[]),...out.sill,...way]
   if(into)way=[...way,...into.sill,...(b.via||[]),[b.x,b.z]]
  }
  cache.set(key,way)
 }
 return way
}
// Waypoints between two local points, preferring settlement paths when sensible.
function alongPaths(site,a,b){
 const direct=hypot(b.x-a.x,b.z-a.z)
 if(direct<2.5)return [[a.x,a.z],[b.x,b.z]]
 const g=pathGraph(site)
 if(g.nodes.length>=2){
  const s=nearestPathNode(g,a.x,a.z),t=nearestPathNode(g,b.x,b.z)
  if(s&&t&&s.i!==t.i){
   const n=g.nodes.length,dist=new Float64Array(n).fill(1e9),prev=new Int32Array(n).fill(-1),vis=new Uint8Array(n)
   dist[s.i]=0
   for(let step=0;step<n;step++){
    let u=-1,best=1e9
    for(let i=0;i<n;i++)if(!vis[i]&&dist[i]<best){best=dist[i];u=i}
    if(u<0||u===t.i)break
    vis[u]=1
    for(const [v,w] of g.edges[u])if(dist[u]+w<dist[v]){dist[v]=dist[u]+w;prev[v]=u}
   }
   if(dist[t.i]<1e8&&s.d+dist[t.i]+t.d<=direct*1.65+6){
    const pts=[]
    for(let u=t.i;u>=0;u=prev[u])pts.push(g.nodes[u])
    pts.reverse()
    const out=[[a.x,a.z]]
    for(const p of pts){const last=out[out.length-1];if(hypot(p[0]-last[0],p[1]-last[1])>.8)out.push(p)}
    const last=out[out.length-1]
    if(hypot(b.x-last[0],b.z-last[1])>.5)out.push([b.x,b.z])
    return out
   }
  }
 }
 return [[a.x,a.z],[b.x,b.z]]
}

export function samplePolyline(pts,travel){
 let len=0
 for(let i=1;i<pts.length;i++)len+=hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])
 if(len<.05)return {x:pts[0][0],z:pts[0][1],a:0,len:0}
 const want=max(0,min(len,travel))
 let acc=0
 for(let i=1;i<pts.length;i++){
  const dx=pts[i][0]-pts[i-1][0],dz=pts[i][1]-pts[i-1][1],seg=hypot(dx,dz)
  if(seg<.001)continue
  if(acc+seg>=want||i===pts.length-1){
   const u=max(0,min(1,(want-acc)/seg))
   const h=pts[i-1][2],to=pts[i][2]
   const step={x:pts[i-1][0]+dx*u,z:pts[i-1][1]+dz*u,a:atan2(dx,dz),len}
   if(Number.isFinite(h)&&Number.isFinite(to))step.y=h+(to-h)*u
   return step
  }
  acc+=seg
 }
 const last=pts[pts.length-1]
 return {x:last[0],z:last[1],a:0,len}
}

// Distance & closest point from (px,pz) to segment (x0,z0)-(x1,z1).
function segClosest(px,pz,x0,z0,x1,z1){
 const dx=x1-x0,dz=z1-z0,l2=dx*dx+dz*dz
 const t=l2>1e-6?max(0,min(1,((px-x0)*dx+(pz-z0)*dz)/l2)):0
 const cx=x0+dx*t,cz=z0+dz*t
 return {d:hypot(px-cx,pz-cz),x:cx,z:cz,t}
}

// Oriented rectangle overlap check with extra margin.
function bldgOverlap(a,b,pad=0){
 const sat=(p,q)=>{
  const ca=cos(p.a||0),sa=sin(p.a||0)
  for(const [ux,uz,half] of [[ca,-sa,p.w/2+pad/2],[sa,ca,p.d/2+pad/2]]){
   const dc=abs((q.x-p.x)*ux+(q.z-p.z)*uz)
   const cb=cos(q.a||0),sb=sin(q.a||0)
   const proj=abs(cb*ux-sb*uz)*(q.w/2+pad/2)+abs(sb*ux+cb*uz)*(q.d/2+pad/2)
   if(dc>=half+proj)return false
  }
  return true
 }
 return sat(a,b)&&sat(b,a)
}

// Pull overly sparse village/cluster plans inward so houses read as a street (~12-14 m spacing)
// while keeping shore buildings, jetties, road approaches and axis landmarks intact.
function onDeck(site,x,z,pad=.55,y=null){
 return (site.floors||[]).some(f=>{
  if(y!=null&&abs((f.y||0)-y)>.6)return false
  const dx=x-f.x,dz=z-f.z,ca=cos(f.a||0),sa=sin(f.a||0)
  const lx=ca*dx-sa*dz,lz=sa*dx+ca*dz
  return f.r?hypot(lx,lz)<f.r-pad:abs(lx)<(f.w||0)/2-pad&&abs(lz)<(f.d||0)/2-pad
 })
}
function tightenPlan(place){
 if(place.floating||place.fixed)return place
 const buildings=place.buildings||[]
 const landB=buildings.filter(b=>!buildingSpec(b).shore)
 if(landB.length<3)return place
 const nns=landB.map((b,i)=>{
  let best=1e9
  for(let j=0;j<landB.length;j++)if(i!==j)best=min(best,hypot(b.x-landB[j].x,b.z-landB[j].z))
  return best
 }).sort((a,b)=>a-b)
 const medNN=nns[floor(nns.length/2)],p75=nns[min(nns.length-1,floor(nns.length*.75))]
 const refNN=max(medNN,p75*.88)
 if(medNN<=13.5&&p75<=15.5)return place
 let cx=0,cz=0
 for(const b of landB){cx+=b.x;cz+=b.z}
 cx/=landB.length;cz/=landB.length
 if(abs(cx)<6)cx=0
 if(abs(cz)<6)cz=0
 const want=max(.68,min(.92,13.0/refNN))
 const specs=buildings.map(b=>buildingSpec(b))
 const fits=scale=>{
  const boxes=buildings.map((b,i)=>{
   const sp=specs[i],shore=!!sp.shore
   const nx=shore?b.x:(b.custom&&abs(b.x)<=2?b.x:cx+(b.x-cx)*scale)
   const nz=shore?b.z:cz+(b.z-cz)*scale
   return {x:nx,z:nz,a:b.a||0,w:sp.w,d:sp.d+(sp.porch||0)}
  })
  for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
   if(bldgOverlap(boxes[i],boxes[j],2.8))return false
  }
  return true
 }
 let k=1
 for(let s=want;s<.96;s+=.02){if(fits(s)){k=s;break}}
 if(k>=.96)return place
 const movePt=(x,z)=>[cx+(x-cx)*k,cz+(z-cz)*k]
 const deltas=new Map()
 const newB=buildings.map((b,i)=>{
  const sp=specs[i]
  if(sp.shore)return {...b,_src:b}
  const nx=b.custom&&abs(b.x)<=2?b.x:cx+(b.x-cx)*k
  const nz=cz+(b.z-cz)*k
  deltas.set(b.id,[nx-b.x,nz-b.z,b.x,b.z,max(sp.w,sp.d)/2+4])
  return {...b,x:nx,z:nz,_src:b}
 })
 const newBoxes=newB.map((b,i)=>({x:b.x,z:b.z,a:b.a||0,w:specs[i].w,d:specs[i].d+(specs[i].porch||0)}))
 const inAnyBldg=(x,z,pad=1.2)=>newBoxes.some(o=>bldgOverlap(o,{x,z,a:0,w:pad*2,d:pad*2},0))
 const newProps=(place.props||[]).map(pr=>{
  if(pr.type==='jetty'||pr.type==='footbridge'||pr.fixed)return {...pr}
  const nx=pr.custom&&abs(pr.x)<=2?pr.x:cx+(pr.x-cx)*k
  const nz=cz+(pr.z-cz)*k
  let out={...pr,x:nx,z:nz}
  if(Array.isArray(pr.to)){const [tx,tz]=movePt(pr.to[0],pr.to[1]);out.to=[tx,tz]}
  if(inAnyBldg(out.x,out.z,.9)&&!pr.custom){
   const ang=atan2(out.x-cx,out.z-cz)
   for(let step=1;step<=6;step++){
    const tx=out.x+sin(ang)*step*.9,tz=out.z+cos(ang)*step*.9
    if(!inAnyBldg(tx,tz,.9)){out.x=tx;out.z=tz;break}
   }
  }
  return out
 })
 const newFinds=(place.finds||[]).map(f=>{
  for(const [dx,dz,ox,oz,rad] of deltas.values()){
   if(hypot(f.x-ox,f.z-oz)<rad)return {...f,x:f.x+dx,z:f.z+dz}
  }
  const [nx,nz]=movePt(f.x,f.z)
  return {...f,x:nx,z:nz}
 })
 const newBeasts=(place.beasts||[]).map(bs=>{
  const [nx,nz]=movePt(bs.x,bs.z)
  return {...bs,x:nx,z:nz}
 })
 const jetties=newProps.filter(pr=>pr.type==='jetty'||pr.type==='footbridge')
 const r=place.r||45
 const keepOuter=(x,z)=>hypot(x,z)>r*.72||jetties.some(j=>hypot(x-j.x,z-j.z)<7)
 const newPaths=(place.paths||[]).map(([x0,z0,x1,z1,hw])=>{
  const [a0,b0]=keepOuter(x0,z0)?[x0,z0]:movePt(x0,z0)
  const [a1,b1]=keepOuter(x1,z1)?[x1,z1]:movePt(x1,z1)
  return [a0,b0,a1,b1,hw]
 })
 const newPeople=(place.people||[]).map(p=>({
  ...p,
  day:(p.day||[]).map(d=>Array.isArray(d[1])?[d[0],movePt(d[1][0],d[1][1]),...d.slice(2)]:d)
 }))
 const newDoings=place.doings?place.doings.map(d=>{
  // One without a place of its own takes it from the thing it belongs to.
  if(d.fixed||d.x===undefined)return {...d}
  const [nx,nz]=movePt(d.x,d.z)
  return {...d,x:nx,z:nz}
 }):undefined
 return {...place,buildings:newB,props:newProps,finds:newFinds,beasts:newBeasts,paths:newPaths,people:newPeople,...(newDoings?{doings:newDoings}:{}),_tightened:k}
}

// Compute deterministic outdoor street & pair-chat spots along a settlement's main paths.
function streetSpots(site){
 if(site._streetSpots)return site._streetSpots
 const place=site.settle,paths=place.paths||[],buildings=place.buildings||[]
 const boxes=buildings.map(b=>{const sp=buildingSpec(b);return {x:b.x,z:b.z,a:b.a||0,w:sp.w+2.2,d:sp.d+2.2+(sp.porch||0)}})
 const clearSpot=(x,z)=>!boxes.some(o=>bldgOverlap(o,{x,z,a:0,w:1.2,d:1.2},0))&&hypot(x,z)<(place.r||45)-3&&
  (!place.floating&&!place.piled||onDeck(site,x,z,.75,place.piled?site._ground?.(x,z):null))
 const spots=[]
 const sorted=[...paths].sort((a,b)=>hypot(b[2]-b[0],b[3]-b[1])-hypot(a[2]-a[0],a[3]-a[1]))
 for(const [x0,z0,x1,z1,hw] of sorted.slice(0,4)){
  const dx=x1-x0,dz=z1-z0,L=hypot(dx,dz)
  if(L<4)continue
  const ux=dx/L,uz=dz/L,nx=-uz,nz=ux,off=min(2.6,hw+.95)
  const count=max(2,min(5,floor(L/8)))
  for(let i=0;i<count;i++){
   const t=.18+(i+.5)/count*.64,bx=x0+dx*t,bz=z0+dz*t,side=i%2?1:-1
   const sx=bx+nx*side*off,sz=bz+nz*side*off
   if(!clearSpot(sx,sz))continue
   if(spots.length<6&&spots.length%2===0){
    const px=sx+ux*1.75,pz=sz+uz*1.75
    if(clearSpot(px,pz)){
     spots.push({x:sx,z:sz,a:atan2(px-sx,pz-sz),pair:true,act:'chats in the street',pose:'stand'})
     spots.push({x:px,z:pz,a:atan2(sx-px,sz-pz),pair:true,act:'chats in the street',pose:'stand'})
     continue
    }
   }
   spots.push({x:sx,z:sz,a:atan2(-nx*side,-nz*side),pair:false,act:'tends the yard',pose:i%3===0?'sweep':'stand'})
  }
 }
 if(spots.length<4){
  for(const b of buildings){
   const sp=buildingSpec(b),p=from({x:b.x,z:b.z,a:b.a||0},sp.w*.35,sp.d/2+sp.porch+1.6)
   if(clearSpot(p.x,p.z))spots.push({x:p.x,z:p.z,a:b.a||0,pair:false,act:'sweeps the walk',pose:'sweep'})
  }
 }
 return site._streetSpots=spots
}

// Automatically give every building a yard: lawn clearing (stops crops & tall weeds),
// door-to-street dirt path, fence/hedge on 2-3 sides, woodpile, privy, garden, laundry & tools.
function planYards(place,clear,dirt,solids){
 const buildings=place.buildings||[],props=place.props||[],paths=place.paths||[],finds=place.finds||[]
 const r=place.r||45,isStop=place.size==='stop',cover=isStop?{sight:true}:{lawn:true}
 const boxes=buildings.map(b=>{const sp=buildingSpec(b);return {b,sp,x:b.x,z:b.z,a:b.a||0,w:sp.w,d:sp.d+(sp.porch||0)}})
 for(const [x0,z0,x1,z1,hw=1] of paths){
  clear.push({x0,z0,x1,z1,r:(isStop?min(hw,.8):hw)+(isStop?2.2:2.8),...cover,path:true})
 }
 if(paths.length){
  const p0=paths[0],farEnd=hypot(p0[0],p0[1])>hypot(p0[2],p0[3])?[p0[0],p0[1]]:[p0[2],p0[3]]
  if(isStop&&!(place.sight&&place.sight.length)){
   const L=hypot(farEnd[0],farEnd[1])||1,reach=max(L,28)
   clear.push({x0:farEnd[0]/L*reach,z0:farEnd[1]/L*reach,x1:0,z1:0,r:3.2,sight:true})
  }
  for(const lm of [...buildings.filter(b=>b.custom||['chapel','bandstand','mill','lookout'].includes(b.type)),...props.filter(pr=>pr.custom)]){
   clear.push({x0:farEnd[0],z0:farEnd[1],x1:lm.x,z1:lm.z,r:isStop?3.2:4.2,...cover})
  }
 }
 const doorPaths=[]
 const DOMESTIC=new Set(['house','cabin','hut','bunkhouse','cookhouse','inn'])
 const NO_FENCE=new Set(['tent','bigtent','leanto','bandstand','lookout','boathouse','netshed','privy','cellar'])
 const YARD_CIVIC=new Set(['store','school','chapel','station','depot'])
 const YARD_FARM=new Set(['barn','stable','henhouse'])
 const hedgeSpeciesOf=(b,v)=>(b.type==='chapel'||b.type==='cookhouse'||b.type==='bunkhouse'||b.type==='store'||b.type==='inn'||b.type==='depot')?(v<.82?'cedar':'lilac'):(v<.52?'cedar':v<.76?'lilac':v<.9?'currant':'rose')
 const shrubSpeciesOf=(b,v)=>b.type==='chapel'||b.type==='school'?(v<.55?'lilac':v<.85?'rose':'cedar'):b.type==='house'||b.type==='inn'?(v<.4?'lilac':v<.75?'rose':v<.92?'currant':'cedar'):(b.type==='cabin'||b.type==='hut'||b.type==='cookhouse'||b.type==='bunkhouse')?(v<.42?'currant':v<.78?'rose':'lilac'):(v<.45?'currant':v<.75?'cedar':'rose')
 for(const entry of boxes){
  const {b,sp}=entry,a=b.a||0,o={x:b.x,z:b.z,a}
  const ca=cos(a),sa=sin(a)
  const bSeed=seedOf(place.id+'.'+b.id+'.yard')
  const rng=(k)=>{const v=sin(bSeed*17.3+k*91.7)*43758.5453;return v-floor(v)}
  const doorOut=from(o,0,sp.d/2+sp.porch+.45)
  const apronL=from(o,-.7,sp.d/2+sp.porch+.8),apronR=from(o,.7,sp.d/2+sp.porch+.8)
  dirt.push([apronL.x,apronL.z,apronR.x,apronR.z,isStop?.8:1.35])
  if(paths.length){
   let best=null
   for(const [x0,z0,x1,z1] of paths){
    const c=segClosest(doorOut.x,doorOut.z,x0,z0,x1,z1)
    if(!best||c.d<best.d)best=c
   }
   if(best&&best.d>1.0&&best.d<26){
    dirt.push([doorOut.x,doorOut.z,best.x,best.z,isStop?.75:.9])
    clear.push({x0:doorOut.x,z0:doorOut.z,x1:best.x,z1:best.z,r:1.7,...cover,path:true})
    doorPaths.push([doorOut.x,doorOut.z,best.x,best.z,1.1])
   }
  }
  if(b.ruin||b.yard===false||(b.custom&&b.yard!==true)||NO_FENCE.has(b.type)||sp.shore){
   clear.push({x:b.x,z:b.z,a,w:sp.w+(isStop?2.4:5.5),d:sp.d+(isStop?2.4:5.5)+(sp.porch||0),...cover})
   continue
  }
  let left=3.2+rng(1)*1.5,right=3.2+rng(2)*1.5,back=3.8+rng(3)*1.8,front=sp.porch+2.6+rng(4)*1.1
  for(const ob of boxes){
   if(ob.b===b)continue
   const dx=ob.x-b.x,dz=ob.z-b.z
   const lx=ca*dx-sa*dz,lz=sa*dx+ca*dz
   const orad=hypot(ob.w,ob.d)/2+1.2
   if(abs(lz)<sp.d/2+back+orad){
    if(lx<0)left=min(left,max(.9,-lx-sp.w/2-orad))
    if(lx>0)right=min(right,max(.9,lx-sp.w/2-orad))
   }
   if(abs(lx)<sp.w/2+max(left,right)+orad){
    if(lz<0)back=min(back,max(1.0,-lz-sp.d/2-orad))
    if(lz>0)front=min(front,max(sp.porch+.9,lz-sp.d/2-orad))
   }
  }
  for(const [x0,z0,x1,z1,hw] of paths){
   for(const [dir,isX,sign] of [['left',true,-1],['right',true,1],['back',false,-1],['front',false,1]]){
    const cur=dir==='left'?left:dir==='right'?right:dir==='back'?back:front
    const pt=from(o,isX?sign*(sp.w/2+cur):0,isX?0:sign*(sp.d/2+cur))
    const c=segClosest(pt.x,pt.z,x0,z0,x1,z1)
    if(c.d<hw+.9){
     const shrink=max(.8,cur-(hw+1.0-c.d))
     if(dir==='left')left=shrink;else if(dir==='right')right=shrink;else if(dir==='back')back=shrink;else front=max(sp.porch+.8,shrink)
    }
   }
  }
  const yw=sp.w+left+right,yd=sp.d+back+front
  const yc=from(o,(right-left)/2,(front-back)/2)
  clear.push({x:yc.x,z:yc.z,a,w:yw+1.8,d:yd+1.8,...cover})
  clear.push({x:b.x,z:b.z,a,w:sp.w+2.0,d:sp.d+2.0+(sp.porch||0)})

  const taken=[]
  const spotFree=(lx,lz,rad=1.2)=>{
   const p=from(o,lx,lz)
   if(hypot(p.x,p.z)>r-2.5)return false
   if(abs(lx)<max(1.5,sp.door*.85)&&lz>sp.d/2-.2&&lz<sp.d/2+front+2.4)return false
   for(const ob of boxes){
    if(ob.b===b)continue
    if(bldgOverlap(ob,{x:p.x,z:p.z,a:0,w:rad*2+1.2,d:rad*2+1.2},0))return false
   }
   for(const pr of props)if(hypot(p.x-pr.x,p.z-pr.z)<rad+1.05)return false
   for(const f of finds)if(hypot(p.x-f.x,p.z-f.z)<rad+1.1)return false
   for(const [x0,z0,x1,z1,hw] of paths)if(segClosest(p.x,p.z,x0,z0,x1,z1).d<hw+rad+.15)return false
   for(const [x0,z0,x1,z1,hw] of doorPaths)if(segClosest(p.x,p.z,x0,z0,x1,z1).d<hw+rad)return false
   for(const t of taken)if(hypot(lx-t[0],lz-t[1])<rad+t[2]+.25)return false
   return true
  }
  const claim=(lx,lz,rad)=>{taken.push([lx,lz,rad])}

  const domestic=DOMESTIC.has(b.type),civic=YARD_CIVIC.has(b.type),farm=YARD_FARM.has(b.type)
  const style=b.type==='chapel'||(domestic&&rng(5)<.24)?'hedge':(civic||(b.type==='house'||b.type==='inn')&&rng(6)<.55)?'pale':'rail'
  const yard={
   x0:-sp.w/2-left,x1:sp.w/2+right,z0:-sp.d/2-back,z1:sp.d/2+front,
   left,right,back,front,style,hedgeSpecies:style==='hedge'?hedgeSpeciesOf(b,rng(25)):null,
   sides:{back:back>=1.8,left:left>=1.6&&(rng(7)<.82||!civic),right:right>=1.6&&(rng(8)<.82||!civic),front:front>=sp.porch+2.0&&!farm&&rng(9)<(civic?.56:.78)},
   gateW:max(2.4,sp.door+1.2),
   walkFrom:sp.d/2+sp.porch+.75,
   woodpile:null,privy:null,garden:null,washing:null,shrubs:[],tools:[]
  }
  const hasWood=props.some(pr=>pr.type==='woodpile'&&hypot(pr.x-b.x,pr.z-b.z)<10)
  if(!hasWood&&!farm&&b.type!=='chapel'){
   for(const side of rng(10)<.5?[-1,1]:[1,-1]){
    const wx=side*(sp.w/2+1.05),wz=-sp.d*.15
    if((side<0?left:right)>=2.0&&spotFree(wx,wz,1.25)){
     yard.woodpile={x:wx,z:wz,side}
     claim(wx,wz,1.35);break
    }
   }
  }
  const hasPrivy=buildings.some(ob=>ob.type==='privy'&&hypot(ob.x-b.x,ob.z-b.z)<15)
  if(domestic&&!hasPrivy&&back>=2.2){
   for(const side of rng(11)<.5?[-1,1]:[1,-1]){
    const px=side*(sp.w/2+min(side<0?left:right,2.3)-.65),pz=-sp.d/2-back+1.05
    if(spotFree(px,pz,1.05)){
     yard.privy={x:px,z:pz,a:side<0?.35:-.35}
     claim(px,pz,1.1)
     const wp=from(o,px,pz)
     solids.push({x:wp.x,z:wp.z,r:.62,y:0,top:2.2,_y0:0,_h:2.2,_b:b})
     break
    }
   }
  }
  const hasGarden=props.some(pr=>pr.type==='garden'&&hypot(pr.x-b.x,pr.z-b.z)<10)
  if((domestic||b.type==='school')&&!hasGarden){
   if(back>=2.3&&spotFree(0,-sp.d/2-1.7,1.25)){
    yard.garden={x:0,z:-sp.d/2-1.7,w:min(3.5,sp.w*.5),d:1.85}
    claim(0,-sp.d/2-1.7,1.35)
   }else{
    for(const side of rng(12)<.5?[1,-1]:[-1,1]){
     const gx=side*(sp.w/2+1.75),gz=-sp.d*.1
     if((side<0?left:right)>=2.5&&spotFree(gx,gz,1.2)){
      yard.garden={x:gx,z:gz,w:1.8,d:2.6}
      claim(gx,gz,1.3);break
     }
    }
   }
  }
  const hasWash=props.some(pr=>pr.type==='washing'&&hypot(pr.x-b.x,pr.z-b.z)<11)
  if(domestic&&!hasWash&&rng(13)<.72){
   for(const side of rng(14)<.5?[1,-1]:[-1,1]){
    if((side<0?left:right)>=1.9){
     const lx=side*(sp.w/2+min(side<0?left:right,2.5)-.45)
     const zA=-sp.d/2-min(back-.4,1.1),zB=sp.d*.25
     if(zB-zA>=2.1&&spotFree(lx,(zA+zB)/2,.85)&&spotFree(lx,zA,.55)&&spotFree(lx,zB,.55)){
      yard.washing={x0:lx,z0:zA,x1:lx,z1:zB}
      claim(lx,(zA+zB)/2,.85);break
     }
    }
   }
  }
  const f=rng(15)<.5?1:-1
  const tryTool=(kind,lx,lz,ta=0,rad=.65)=>{
   if(spotFree(lx,lz,rad)){yard.tools.push({kind,x:lx,z:lz,a:ta});claim(lx,lz,rad)}
  }
  tryTool('barrel',f*(sp.w/2-.2),sp.d/2+sp.porch+.55,0,.55)
  if(rng(16)<.65)tryTool('bucket',f*(sp.w/2-.95),sp.d/2+sp.porch+.6,0,.4)
  if(domestic||civic)tryTool('bench',-f*(sp.w*.32),sp.d/2+sp.porch+.7,0,.75)
  if(domestic&&rng(17)<.55)tryTool('wheelbarrow',-f*(sp.w/2+1.25),sp.d*.2,f*.7,.8)
  if(farm||b.type==='smithy'||b.type==='mill'){
   tryTool('trough',f*(sp.w/2+1.2),sp.d*.1,PI/2,.8)
   tryTool('hay',-f*(sp.w/2+1.3),-sp.d*.2,rng(18)*3,.9)
  }
  if(domestic&&rng(19)<.5)tryTool('basket',-f*(sp.w*.45),sp.d/2+sp.porch+.65,0,.4)
  if(domestic||civic){
   const sz=yard.sides.front?yard.z1-.55:sp.d/2+sp.porch+1.25
   const sxBase=yard.sides.front?yard.gateW/2+.78:sp.w/2+.55
   for(const side of rng(20)<.5?[-1,1]:[1,-1]){
    const sx=side*min(sxBase,(side<0?-yard.x0:yard.x1)-.55)
    if(spotFree(sx,sz,.72)){yard.shrubs.push({x:sx,z:sz,r:.68+rng(21+side)*.22,species:shrubSpeciesOf(b,rng(26+yard.shrubs.length))});claim(sx,sz,.72)}
    if(yard.shrubs.length>=2)break
   }
   if(!yard.shrubs.length){
    for(const side of [-1,1]){
     const sx=side*(sp.w/2+.75),sz2=sp.d*.32
     if(spotFree(sx,sz2,.7)){yard.shrubs.push({x:sx,z:sz2,r:.72,species:shrubSpeciesOf(b,rng(28))});claim(sx,sz2,.7);break}
    }
   }
  }
  b._yard=yard
 }
}

function scheduledTarget(p,hour){
 if(!p?.day?.length)return p?.home??null
 const sorted=[...p.day].sort((a,b)=>a[0]-b[0])
 let idx=sorted.length-1
 for(let i=0;i<sorted.length;i++)if(sorted[i][0]<=hour)idx=i
 const t=sorted[idx][1]
 return t==='home'?p.home:t
}

// Everybody who lives there: those written into the place, and those the place calls for.
export const folkOf=place=>place?.folk||place?.people||[]

// Deterministic slot among everyone sharing the same station at this hour.
function stationSlot(place,person,key,hour){
 const people=folkOf(place)
 let slot=-1,count=0
 for(const o of people){
  const t=scheduledTarget(o,hour)
  const k=Array.isArray(t)?t[0]+','+t[1]:t
  if(k!==key)continue
  if(o.id===person.id)slot=count
  count++
 }
 return slot<0?{slot:0,count:1}:{slot,count}
}

// Who is in a room at this hour, and which place in it is whose. Whoever keeps
// it stands where the work is; those who came to sit get the seats first; the
// rest take a seat or stand about, as they are made.
const actAt=(p,hour)=>{const d=p.day;if(!d?.length)return '';const l=[...d].sort((a,b)=>a[0]-b[0]);let i=l.length-1;l.forEach((e,k)=>{if(e[0]<=hour)i=k});return l[i][2]||''}
const SHOP_BUILDINGS=new Set(['store','inn','smithy','cookhouse'])
export const opensAsShop=b=>{const sp=buildingSpec(b);return !!(!b.ruin&&sp.open&&!sp.tower&&SHOP_BUILDINGS.has(b.type))}
export const trades=p=>!!(p.trade&&typeof p.trade==='object'&&Object.keys(p.trade.sells||{}).length)
const keeps=(p,b)=>trades(p)&&p.home===b.id||b.type==='inn'&&p.home===b.id&&/\binn/i.test(p.craft||p.role||(typeof p.trade==='string'?p.trade:''))
const roofed=b=>{const sp=buildingSpec(b);return !(b.ruin>=.4)&&sp.open&&!sp.tower&&!cramped(b,sp)}
function allotted(site,b,hour,wet){
 const place=site.settle,people=folkOf(place)
 const turns=site._turns??=[...new Set(people.flatMap(p=>(p.day||[]).map(d=>d[0])))].sort((a,c)=>a-c)
 let k=0;for(const t of turns)if(t<=hour)k++
 const book=site._rooms??=new Map(),key=b.id+'|'+k+(wet?'|w':'')
 let got=book.get(key);if(got)return got
 book.set(key,got=new Map())
 const all=placesIn(b,buildingSpec(b)),seats=[...all.seats],stands=[...all.stands],here=[]
 const ids=new Set((place.buildings||[]).map(o=>o.id))
 for(const p of people){
  let t=scheduledTarget(p,hour);const out=Array.isArray(t)||!ids.has(t)
  if(out&&wet)t=shelterTarget(site,p)==='home'?p.home:shelterTarget(site,p)
  if(t===b.id)here.push({p,pose:out&&wet?'sit':poseOf(actAt(p,hour)),seed:seedOf(place.id+'.'+p.id)})
 }
 const give=(o,list,i)=>{if(i<0)return false;got.set(o.p.id,list.splice(i,1)[0]);return true}
 for(const o of here)if(keeps(o.p,b))give(o,stands,stands.findIndex(q=>q.keeper))
 for(const o of here)if(!got.has(o.p.id)&&['sit','sup'].includes(o.pose))give(o,seats,seats.length?0:-1)
 for(const o of here)if(!got.has(o.p.id)&&o.pose)give(o,stands,[stands.findIndex(q=>q.for===o.pose),stands.findIndex(q=>q.keeper&&!here.some(o=>keeps(o.p,b))),stands.findIndex(q=>!q.keeper)].find(i=>i>=0)??-1)
 for(const o of here)if(!got.has(o.p.id)){const free=stands.findIndex(q=>!q.keeper);if(seats.length&&(o.seed%5<3||free<0))give(o,seats,o.seed%min(3,seats.length));else give(o,stands,free)}
 // Fuller than it was built for: they stand by the door.
 here.filter(o=>!got.has(o.p.id)).forEach((o,i)=>got.set(o.p.id,{x:(i%2?1:-1)*(.45+.9*floor(i/2)),z:buildingSpec(b).d/2-1.15,a:PI+(i%2?.4:-.4)}))
 return got
}
// The rooms of a village as the light and the weather see them: a box with a
// gable over it, turned so that the ridge runs down its length.
export function roofsOf(site){
 // An open shed or awning can shelter a floor without enclosing a room.
 const out=[...site.settle?.roofs||[]]
 for(const b of site.settle?.buildings||[]){
  const sp=buildingSpec(b);if(b.ruin>=.4||!sp.open||sp.tower||sp.pavilion)continue
  const y=b._y||0,w=sp.w-.24,d=sp.d-.24,cloth=sp.canvas||sp.openFront,long=b.type==='hull'||!!sp.canvas||!sp.openFront&&gableFront(b,sp)
  out.push({x:b.x,z:b.z,a:(b.a||0)+(long?0:PI/2),w:long?w:d,d:long?d:w,y0:y-.3,y1:y+sp.h,gable:cloth?sp.ridge*.9:roofPitch(b,sp)*.97,pane:sp.openFront?.6:cloth?.5:.16,village:true})
 }
 return out
}
const inRoom=(b,q)=>{const o={x:b.x,z:b.z,a:b.a||0},p=from(o,q.x,q.z);return {x:p.x,z:p.z,a:o.a+q.a,via:q.via?.map(([x,z])=>{const v=from(o,x,z);return [v.x,v.z]}),y:(b._y||0)+(buildingSpec(b).pavilion?.45:.08)+(q.y||0),seated:!!q.seat,table:!!q.table}}

// Pulling a village together can leave somebody's favourite corner of the yard
// inside a wall. They stand beside the house instead.
function outside(site,x,z){
 for(const o of houseBoxes(site)){
  if(!within(o,x,z,.4))continue
  const u=o.c*(x-o.x)-o.n*(z-o.z),v=o.n*(x-o.x)+o.c*(z-o.z),side=o.w-abs(u),end=o.d-abs(v)
  const U=side<end&&v<o.d-1?(u<0?-1:1)*(o.w+.75):u,V=U===u?(v<0&&v<-o.d+2?-1:1)*(o.d+.85):v
  return [o.x+o.c*U+o.n*V,o.z-o.n*U+o.c*V]
 }
 return [x,z]
}
// Resolve a station target (building id, prop id, 'home', or [x,z]) in local coords.
function stationSpot(site,person,target,hour,wet){
 const place=site.settle,buildings=place.buildings||[],props=place.props||[]
 if(Array.isArray(target)){
  const [x,z]=outside(site,...target),{slot,count}=stationSlot(place,person,target[0]+','+target[1],hour)
  const ySpec=target.length>=3&&Number.isFinite(target[2])?target[2]:null
  if(count>1){
   const ang=slot/count*PI*2,px=x+sin(ang)*.95,pz=z+cos(ang)*.95
   return {x:px,z:pz,y:ySpec??site._ground?.(px,pz)??0,elevated:ySpec!=null,a:ang+PI,indoors:false,hidden:false}
  }
  return {x,z,y:ySpec??site._ground?.(x,z)??0,elevated:ySpec!=null,a:0,indoors:false,hidden:false}
 }
 const id=target==='home'?person.home:target
 const b=buildings.find(o=>o.id===id)
 if(b){
  const sp=buildingSpec(b),by=b._y||0,a=b.a||0
  const sleeping=(target==='home'||id===person.home)&&(hour>=21||hour<5.5)&&!(b.type==='inn'&&keeps(person,b))
  if(roofed(b)&&!sleeping){
   const q=allotted(site,b,hour,wet).get(person.id)||allotted(site,b,hour,true).get(person.id)||{x:0,z:sp.d/2-1.15,a:0}
   return {...inRoom(b,q),indoors:!sp.pavilion,elevated:true,hidden:false,building:b.id}
  }
  const {slot,count}=stationSlot(place,person,id,hour)
  const sx=count>1?(slot-(count-1)/2)*min(1.15,max(.8,sp.w*.6/(count-1))):0
  const doorAt=from({x:b.x,z:b.z,a},sx,sp.d/2+sp.porch+1.15)
  // Asleep, or crept under the canvas until it stops.
  if(sleeping||wet&&(target==='home'||sp.open&&cramped(b,sp))){
   return {x:doorAt.x,z:doorAt.z,y:site._ground?.(doorAt.x,doorAt.z)??by,a,indoors:true,hidden:true,building:b.id}
  }
  // A closed house, or one too low to stand up in: just outside the front of it.
  return {x:doorAt.x,z:doorAt.z,y:site._ground?.(doorAt.x,doorAt.z)??by,a,indoors:false,hidden:false,building:b.id}
 }
 const pr=props.find(o=>o.id===id)
 if(pr){
  const a=pr.a||0,{slot,count}=stationSlot(place,person,id,hour)
  if(pr.type==='jetty'&&Array.isArray(pr.to)){
   const u=count===1?.5:.28+.44*(slot/(count-1))
   const mx=pr.x+(pr.to[0]-pr.x)*u,mz=pr.z+(pr.to[1]-pr.z)*u
   return {x:mx,z:mz,y:pr._y??.45,a:atan2(pr.to[0]-pr.x,pr.to[1]-pr.z),indoors:false,elevated:true,hidden:false,jetty:pr}
  }
  if(LANDMARKS[pr.custom]){
   const ang=count>1?slot/count*PI*2:0,q=beside(pr,ang),p=from({x:pr.x,z:pr.z,a},q.x,q.z)
   return {x:p.x,z:p.z,y:site._ground?.(p.x,p.z)??0,a:a+ang+PI,indoors:false,hidden:false}
  }
  const built=seatsAt[pr.type]?.[slot]
  if(built&&(pr.type==='bench'||['sit','sup'].includes(poseOf(actAt(person,hour))))){
   const p=from({x:pr.x,z:pr.z,a},built[0],built[1]);return {x:p.x,z:p.z,y:site._ground?.(p.x,p.z)??0,a:a+built[2],seated:true,built:true,table:pr.type==='table',indoors:false,hidden:false}
  }
  const r=pr.type==='fire'?1.65:pr.type==='table'?1.55:count>1?1.5:1.35
  const ang=a+(count>1?slot/count*PI*2:0)
  const p=from({x:pr.x,z:pr.z,a:ang},0,r)
  return {x:p.x,z:p.z,y:site._ground?.(p.x,p.z)??0,a:ang+PI,indoors:false,hidden:false}
 }
 // Fallback: home or center.
 if(person.home&&target!=='home')return stationSpot(site,person,'home',hour,wet)
 return {x:0,z:0,y:site._ground?.(0,0)??0,a:0,indoors:false,hidden:false}
}

// Find a fallback open shelter when a storm hits someone without a home.
function shelterTarget(site,person){
 if(person.home)return 'home'
 const open=(site.settle?.buildings||[]).find(b=>!buildingSpec(b).pavilion&&roofed(b))
 return open?open.id:null
}

// Nobody stands inside anything. Whatever spot was meant, out of doors they
// take the nearest free ground to it.
function freeGround(site,q){
 if(q.hidden||q.elevated||q.seated||q.indoors||site.settle.floating)return q
 const taken=(x,z)=>bumps(site,x,z,.32)||houseBoxes(site).some(o=>within(o,x,z,.2))
 if(!taken(q.x,q.z))return q
 for(let r=.3;r<5;r+=.25)for(let i=0;i<16;i++){
  const a=(q.a||0)+PI+(i%2?1:-1)*Math.ceil(i/2)*PI/8,x=q.x+sin(a)*r,z=q.z+cos(a)*r
  if(!taken(x,z))return {...q,x,z,y:site._ground?.(x,z)??q.y}
 }
 return q
}

// What somebody means to do at this hour, and the spot where it is done.
function intention(site,person,hour,wet){
 const day=person.day
 if(!day?.length){const spot=freeGround(site,stationSpot(site,person,'home',hour,wet));return {spot,act:'',pose:spot.seated?'sit':undefined,tool:null,shelter:false}}
 const sorted=[...day].sort((a,b)=>a[0]-b[0])
 let idx=sorted.length-1
 for(let i=0;i<sorted.length;i++)if(sorted[i][0]<=hour)idx=i
 const [,target,act='']=sorted[idx]
 // Shelter indoors during rain/storm if scheduled outdoors.
 const rawSpot=stationSpot(site,person,target,hour,false)
 // Guarantee ~1/3 of residents are outdoors on the main street / in talking pairs by day.
 let streetPick=null
 const folk=folkOf(site.settle)
 if(!wet&&hour>=7&&hour<19&&folk.length>=3&&rawSpot.indoors&&!(person.trade&&typeof person.trade==='object')&&!person.stayIn){
  const sSpots=streetSpots(site)
  if(sSpots.length){
   const blockIdx=floor(hour/2)+seedOf(site.id||'s')
   const wantOut=Math.ceil(folk.length/3)
   let alreadyOut=0
   const eligible=[]
   for(const fp of folk){
    const fday=fp.day?.length?[...fp.day].sort((a,b)=>a[0]-b[0]):null
    let ft='home'
    if(fday){let fi=fday.length-1;for(let j=0;j<fday.length;j++)if(fday[j][0]<=hour)fi=j;ft=fday[fi][1]}
    const fs=stationSpot(site,fp,ft,hour,false)
    if(!fs.indoors&&!fs.hidden)alreadyOut++
    else if(!(fp.trade&&typeof fp.trade==='object')&&!fp.stayIn)eligible.push(fp)
   }
   const minPair=folk.length>=6?2:0
   const need=max(minPair,wantOut-alreadyOut)
   if(need>0&&eligible.length){
    const rot=blockIdx%eligible.length
    const count=min(need,eligible.length),loneSpot=sSpots.find(sp=>!sp.pair)||sSpots[0]
    for(let j=0;j<count;j++){
     if(eligible[(rot+j)%eligible.length].id===person.id){
      const sp=count<2?loneSpot:sSpots[j%sSpots.length]
      streetPick={x:sp.x,z:sp.z,y:site._ground?.(sp.x,sp.z)??0,a:sp.a,indoors:false,hidden:false,pair:count>=2&&sp.pair,act:sp.act,pose:sp.pose}
      break
     }
    }
   }
  }
 }
 const shelterId=wet&&!rawSpot.indoors?shelterTarget(site,person):null
 const shelter=!!shelterId
 const spot=freeGround(site,streetPick||(shelter?stationSpot(site,person,shelterId,hour,true):stationSpot(site,person,target,hour,wet)))
 const baseAct=streetPick?streetPick.act:(shelter?'shelters from the storm':act)
 let pose=streetPick?streetPick.pose:(shelter?'sit':poseOf(baseAct))
 // On a seat one sits, and nobody sits where there is none.
 if(!streetPick&&spot.seated&&!['fiddle','accordion','lute'].includes(pose))pose=spot.table&&/eat|meal|supper|dinner|breakfast|drink|ale\b|tea\b|coffee|soup/.test(baseAct.toLowerCase())?'dine':'sit'
 else if(!streetPick&&spot.indoors&&pose==='sit')pose=undefined
 const tool=streetPick?toolOf(baseAct,pose):(shelter?null:toolOf(baseAct,pose))
 return {spot,act:baseAct,pose,tool,shelter}
}

// It is wet from the first good soaking until it has properly eased off, so
// that nobody runs in and out with every drop.
function wetSpells(site,start){
 const out=[];let wet=false
 for(let t=start;t<start+2400;t+=20){
  const w=weatherAt(t,site.x,site.z),r=w.rain||0,st=w.storm||0,now=wet?r>.3||st>.4:r>.45||st>.55
  if(now!==wet||t===start){wet=now;out.push([t,wet])}
 }
 return out
}

// One day of one person, from three in the morning, as a string of walks that
// each begin where the one before had got to. Whatever changes their mind, they
// go there on foot. Everybody works it out from the lake's clock alone, so it
// comes out the same for whoever is looking.
const dawn=300-620
function dayOf(site,person,n,weather,slice=false){
 const start=n*2400+dawn,given=weather&&((weather.rain||0)>.45||(weather.storm||0)>.55)
 const book=site._days&&site._days.ground===site._ground?site._days:site._days={ground:site._ground,plans:new Map(),wet:new Map()}
 const key=person.id+'|'+n+(weather?given?'|w':'|d':'')
 const kept=book.plans.get(key)
 if(kept)return slice?NONE:kept
 const steps=planDay(site,person,n,weather,start,given,book,key)
 if(slice)return steps
 let next=steps.next()
 while(!next.done)next=steps.next()
 return next.value
}
function* planDay(site,person,n,weather,start,given,book,key){
 if(book.plans.size>240){book.plans.clear();book.wet.clear()}
 if(!weather&&!book.wet.has(n))book.wet.set(n,wetSpells(site,start))
 const spells=weather?[[start,given]]:book.wet.get(n),wetAt=t=>{let w=spells[0][1];for(const [at,v] of spells)if(at<=t+.001)w=v;return w}
 yield
 const turns=new Set([5.5,7,19,21]);for(let h=4;h<27;h+=2)turns.add(h%24)
 for(const o of folkOf(site.settle))for(const d of o.day||[])turns.add(d[0])
 const times=[...[...turns].map(h=>start+((h-3+24)%24)*100),...spells.map(o=>o[0])].filter(t=>t>start).sort((a,b)=>a-b)
 const sudden=new Set(spells.map(o=>o[0]))
 const mean=t=>intention(site,person,hourOf(t+.02),wetAt(t)),sign=o=>[o.spot.x.toFixed(2),o.spot.z.toFixed(2),!!o.spot.hidden,o.act,o.shelter].join()
 let to=mean(start),mark=sign(to)
 const legs=[{id:0,t:start,way:[[to.spot.x,to.spot.z],[to.spot.x,to.spot.z]],len:0,speed:1,to,arrive:start}]
 for(const t of times){
  const next=mean(t),m=sign(next)
  if(m===mark)continue
  yield
  // The hour strikes for all of them, but one still has a button to do up and
  // another a word to finish. Rain hurries them.
  const last=legs[legs.length-1],go=max(last.t+.5,t+seedOf(person.id+'|'+Math.round(t-start))%(sudden.has(t)?6:64))
  last.until=go;const at=legAt(site,person,last,go),way=routePoints(site,{x:at.x,z:at.z,via:at.via},next.spot)
  let len=0;for(let i=1;i<way.length;i++)len+=hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1])
  const speed=next.shelter?2.1:1.22
  if(len<.3)len=0
  legs.push({id:legs.length,t:go,way,len,speed,to:next,arrive:go+len/speed});mark=m
 }
 // By three in the morning everybody is back where the next day finds them.
 const end=legs[legs.length-1];end.until=start+2400;end.last=true
 book.plans.set(key,legs)
 return legs
}

// --- A few steps, and back. Nobody spends six hours on one board. Whoever has
// got to where they work does a while of it, sees to something near by, looks
// at the weather, and goes back to it. Worked out for the whole of a stay at
// once and from nothing but the clock, so that everybody sees the same turn.
const NONE=[],pacing=1.05
const chores={
 woodpile:[1.15,'chop','splits kindling'],ropewalk:[1.1,'mend','twists hemp'],well:[1.35,'draw','draws water'],hemp:[1.1,'tend','combs hemp'],
 fire:[1.6,'warm','warms their hands'],garden:[1.7,'hoe','weeds a row'],washing:[1,'peg','hangs the wash'],nets:[1.4,'mend','mends a mesh'],fishrack:[1.2,'tend','turns the fish'],
 grindstone:[1,'mend','sharpens a blade'],trough:[1.1,'tend','fills the trough'],hitch:[1.1,'tend','checks a knot'],beehives:[1.2,'tend','listens to the hives'],crates:[1.25,'tend','counts crates'],barrels:[1.25,'tend','taps the barrels'],
 cart:[1.9,'tend','looks at a wheel'],sledge:[1.9,'tend','checks the runners'],canoe:[1.3,'mend','pitches a seam'],rowboat:[1.5,'mend','caulks a seam'],raft:[1.6,'tend','tightens a lashing'],
 sign:[1.2,undefined,'straightens the sign'],flag:[1.2,'gaze','watches the flag'],stones:[1.9,'gaze','looks at the stones'],hides:[1.2,'tend','scrapes a hide'],kettle:[1.1,'stir','stirs the kettle'],pitchpot:[1.4,'stir','stirs the pitch'],
 spindle:[1,'mend','spins thread'],loom:[1,'mend','weaves a belt'],easel:[1.1,'gaze','looks at the picture'],trap:[1,'tend','sets a spring'],scarecrow:[1.2,'tend','props up the scarecrow'],lantern:[1,'tend','trims the wick'],stump:[1.2,'chop','splits kindling'],table:[1.6,'browse','looks over the table']
}
// The floor of a room or of its porch, for whoever is on their way across it.
function roomFloor(site,x,z){
 const rooms=site._floors??=(site.settle.buildings||[]).map(b=>({b,sp:buildingSpec(b),c:cos(b.a||0),n:sin(b.a||0)})).filter(({b,sp})=>sp.open&&!sp.tower&&(!sp.shore||roofed(b)))
 for(const {b,sp,c,n} of rooms){
  const u=c*(x-b.x)-n*(z-b.z),v=n*(x-b.x)+c*(z-b.z)
  if(abs(u)<sp.w/2&&v>-sp.d/2&&v<sp.d/2+(sp.porch||0))return (b._y||0)+(sp.pavilion?.45:.08)
 }
 return null
}
function bumps(site,x,z,pad){
 for(const o of site.solids){
  if(o._b&&!o.r)continue
  if(o.r){if(hypot(x-o.x,z-o.z)<o.r+pad)return true;continue}
  const c=cos(o.a||0),n=sin(o.a||0),u=c*(x-o.x)-n*(z-o.z),v=n*(x-o.x)+c*(z-o.z)
  if(abs(u)<o.w/2+pad&&abs(v)<o.d/2+pad)return true
 }
 return false
}
// Room to stand: outside every house, clear of what is in the way, dry, level.
function standable(site,x,z,y0){
 if(hypot(x,z)>(site.r||45)+6||houseBoxes(site).some(o=>within(o,x,z,.45))||bumps(site,x,z,.32))return false
 if((site.settle?.floating||site.settle?.piled)&&!onDeck(site,x,z,.55,site.settle.piled?y0:null))return false
 // A walled court has dry ground on both sides of the wall.
 if(site.settle?.enclosed&&!onDeck(site,x,z,1))return false
 const y=site._ground?.(x,z);if(y==null)return true
 return abs(y-y0)<1.3&&(site.y||0)+y>.25
}
const longOf=way=>{let n=0;for(let i=1;i<way.length;i++)n+=hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1]);return n}
function errandsNear(site,person,leg,rnd){
 const {spot,pose,tool}=leg.to,place=site.settle,y0=site._ground?.(spot.x,spot.z)??spot.y,out=[]
 if(spot.indoors||spot.building&&spot.elevated){
  // About the room, wherever nobody else has a place at that hour.
  const b=(place.buildings||[]).find(o=>o.id===spot.building);if(!b)return out
  const hour=hourOf(leg.t),taken=new Set([...allotted(site,b,hour,false).values(),...allotted(site,b,hour,true).values()]),all=placesIn(b,buildingSpec(b))
  for(const q of all.stands)if(!taken.has(q)&&(!q.keeper||keeps(person,b)))out.push({...inRoom(b,q),indoors:spot.indoors,elevated:true,hidden:false,building:b.id,pose:q.for||[undefined,'gaze','lean','browse'][floor(rnd()*3)],act:'has a look round'})
  // Behind a counter there is a step to either side of it.
  if(keeps(person,b))for(const f of [-1,1]){const c=cos(b.a||0),n=sin(b.a||0),k=.75*f;out.push({...spot,x:spot.x+c*k,z:spot.z-n*k,via:spot.via,near:true,pose:f<0?'browse':'read',tool:f<0?null:'books',act:'sees to the shelves'})}
  return out
 }
 if(spot.jetty){
  const [x1,z1]=spot.jetty.to,L=hypot(x1-spot.jetty.x,z1-spot.jetty.z)||1,ux=(x1-spot.jetty.x)/L,uz=(z1-spot.jetty.z)/L,u=(spot.x-spot.jetty.x)*ux+(spot.z-spot.jetty.z)*uz
  for(const k of [-2.6,-1.4,1.4,2.6])if(u+k>.6&&u+k<L-.5)out.push({...spot,x:spot.x+ux*k,z:spot.z+uz*k,a:spot.a+(k<0?PI*.5:-PI*.5),pose:pose==='angle'?'angle':'gaze',tool:pose==='angle'?tool:null,act:pose==='angle'?undefined:'looks at the water'})
  return out
 }
 if(spot.elevated&&!spot.building&&site.settle?.floating){
  for(const [dx,dz] of [[0,-.9],[0,.9],[-.7,0],[.7,0]]){
   const nx=spot.x+dx,nz=spot.z+dz
   if(onDeck(site,nx,nz,.32,spot.y))out.push({...spot,x:nx,z:nz,near:true,a:atan2(dx,dz),pose:'gaze',tool:null,act:'checks the bearings'})
  }
  return out
 }
 for(const pr of place.props||[]){
  const c=chores[pr.type];if(!c||pr.custom)continue
  const d=hypot(pr.x-spot.x,pr.z-spot.z);if(d>11||d<1)continue
  for(let k=0;k<4;k++){
   const back=atan2(spot.x-pr.x,spot.z-pr.z)+(k?(k%2?1:-1)*(.6+.5*k):(rnd()-.5)*.6),x=pr.x+sin(back)*c[0],z=pr.z+cos(back)*c[0]
   if(!standable(site,x,z,y0))continue
   out.push({x,z,y:site._ground?.(x,z)??y0,a:back+PI,indoors:false,hidden:false,pose:c[1],tool:toolOf('',c[1]),act:c[2],work:true,pile:pr.type==='woodpile'?pr:null});break
  }
 }
 for(let k=0;k<7&&out.length<9;k++){
  const a=rnd()*PI*2,r=2.6+3.4*rnd(),x=spot.x+sin(a)*r,z=spot.z+cos(a)*r
  if(standable(site,x,z,y0))out.push({x,z,y:site._ground?.(x,z)??y0,a:a+(rnd()-.5)*1.4,indoors:false,hidden:false,pose:rnd()<.55?'gaze':undefined,tool:null,act:'looks about'})
 }
 return out
}
function roundOf(site,person,leg){
 const {spot,pose,shelter}=leg.to,until=leg.until??leg.t+2400
 if(spot.hidden||spot.pair||gangwayTo(site,spot)||until-leg.arrive<24)return null
 let seed=seedOf((site.id||'')+'.'+person.id+'|'+leg.id+'|'+Math.round(hourOf(leg.t)*10))+1
 const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647
 for(let i=0;i<4;i++)rnd()
 // Working hands stay at it longer than idle ones, and whoever sits, longest.
 const settled=spot.seated||['sit','dine','fiddle','accordion','lute','sing','angle','read','mend'].includes(pose),stay=()=>settled?34+44*rnd():pose?18+20*rnd():9+11*rnd()
 const list=errandsNear(site,person,leg,rnd),stops=[]
 while(list.length&&stops.length<5){
  const i=floor(rnd()*list.length*(list.some(q=>q.work)?.75:1)),[q]=list.splice(min(i,list.length-1),1)
  if(stops.every(o=>hypot(o.x-q.x,o.z-q.z)>.9))stops.push(q)
 }
 if(!stops.length)return null
 // Pick an end before plotting the walk. Each long side of the pile
 // has room for two axes. Try the nearer side first.
 for(const q of stops)if(q.pile){
  const p=q.pile,a=p.a||0,c=cos(a),n=sin(a),side=(q.z-p.z)*c+(q.x-p.x)*n<0?-1:1
  const end=folkOf(site.settle).indexOf(person)%4<2?-1:1
  for(let k=0;k<4;k++){
   const u=(k%2?-end:end)*1.05,v=(k<2?side:-side)*1.15
   const x=p.x+c*u+n*v,z=p.z-n*u+c*v
   if(!standable(site,x,z,q.y))continue
   q.x=x;q.z=z;q.y=site._ground?.(x,z)??q.y;q.a=a+(v>0?PI:0);break
  }
  delete q.pile
 }
 const out=[{t:leg.arrive,arrive:leg.arrive,q:spot,way:null}]
 let at=spot,t=leg.arrive+stay()*(.4+.6*rnd()),i=0,out_=0
 // Back before the bell, so that the next walk starts from somewhere sensible.
 for(let n=0;n<160;n++){
  // Home again after one errand or two.
  const home=out_>0&&(settled||out_>1||rnd()<.45),q=home?spot:stops[i++%stops.length]
  if(q===at){out_=0;continue}
  const way=q.near||at.near&&q===spot?[[at.x,at.z],[q.x,q.z]]:routePoints(site,at,q),len=longOf(way)
  if(len>22||!spot.indoors&&way.length>2&&len>2.4*hypot(q.x-at.x,q.z-at.z)+4){if(home)break;out_=0;if(n>40)break;continue}
  const arrive=t+len/pacing
  if(arrive+(leg.last?60:4)>until)break
  out.push({t,arrive,q,way});at=q;out_=home?0:out_+1
  t=arrive+(q===spot?stay():q.work?12+12*rnd():6+8*rnd())
 }
 // The last of the day ends where the next one begins.
 while(leg.last&&out[out.length-1].q!==spot)out.pop()
 return out.length>1?out:null
}

// How far they have got with it, and once there, what they are doing.
function legAt(site,person,leg,time){
 const hour=hourOf(time),night=hour>=21||hour<5.5,{spot,act,pose,tool,shelter}=leg.to
 const ground=(x,z)=>site._ground?.(x,z)??spot.y
 if(time<leg.arrive){
  const step=samplePolyline(leg.way,(time-leg.t)*leg.speed)
  const deck=jettyAt(site,step.x,step.z)
  const onWalk=site.settle?.gangways&&step.y!=null
  const raised=deck!=null||onWalk||!!spot.elevated&&!spot.building&&!spot.jetty&&!gangwayTo(site,spot)
  const wy=onWalk?step.y:deck?.y??(raised?spot.y:ground(step.x,step.z))
  return {x:step.x,z:step.z,y:wy,elevated:raised,a:step.a,indoors:false,hidden:false,moving:true,building:spot.building,towardJetty:spot.jetty?.id,act:'walking',pose:undefined,tool:night?'lantern':null,go:leg.t,stop:min(leg.arrive,leg.until??leg.arrive)}
 }
 const turn=(leg.round??=roundOf(site,person,leg)||NONE)
 let home=leg.arrive
 if(turn.length>1){
  let lo=0,hi=turn.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(turn[m].t<=time)lo=m;else hi=m-1}
  const {q,way,t,arrive}=turn[lo]
  home=arrive
  if(time<arrive){
   const step=samplePolyline(way,(time-t)*pacing),y=roomFloor(site,step.x,step.z)
   return {x:step.x,z:step.z,y:spot.elevated&&!spot.building?spot.y:(y??ground(step.x,step.z)),elevated:y!=null||!!spot.jetty||(!!spot.elevated&&!spot.building),a:step.a,indoors:!!spot.indoors,hidden:false,moving:true,building:spot.building,act:'walking',pose:undefined,tool:night?'lantern':null,go:t,stop:arrive,...(spot.jetty?{y:spot.y,jetty:spot.jetty}:{})}
  }
  if(q!==spot)return {...q,moving:false,act:q.act??act,pose:q.pose,tool:q.tool??null,since:arrive}
 }
 return {...spot,moving:false,act,pose,tool,since:home}
}

const workPosts={
 wren:[1.08,21.33,2.45,'mend'],marrow:[15,27.6,1.05,'hammer'],
 betsy:[-22,24,-1.3,'mend'],tom:[-25,24,1.3,'hammer']
}
// Where a villager is right now.
function alone(site,person,time,weather,w){
 if(person.taken&&w?.shanty&&!atHome(w)||person.fromShanty&&atHome(w))return {x:0,y:0,z:0,hidden:true}
 // Keep the teachers at their work even when it rains.
 if(site.id==='shanty-bay'&&atHome(w)){
  const post=workPosts[person.id]
  if(post){
   const [x,z,a,pose]=post
   return {x,z,a,y:site._ground?.(x,z)??0,pose,tool:toolOf('',pose),act:person.day[0][2],hidden:false,moving:false}
  }
 }
 if(site.settle?.fogOnly&&!mistHookCycle(time,w?.province?.sites?.state).active)return {x:0,y:0,z:0,hidden:true}
 if(person.days&&site.inDays&&!site.inDays(person.days,w||{time}))return {x:0,y:0,z:0,hidden:true}
 if(person.nightOnly&&site.nightGuest)return site.nightGuest(site,person,time,intention)
 const legs=dayOf(site,person,floor((time-dawn)/2400),weather)
 let leg=legs[0];for(const o of legs)if(o.t<=time)leg=o;else break
 return legAt(site,person,leg,time)
}

// Keep chairs first, then standing neighbours. Somebody coming through
// takes a step sideways. Nothing depends on who was drawn first or last.
const seated=q=>q.seated||q.pose==='sit'||q.pose==='dine'
const priority=q=>seated(q)?0:q.moving?2:1
const tooNear=(q,r,gap)=>abs(q.x-r.x)<gap&&abs(q.z-r.z)<gap&&abs((q.y??0)-(r.y??0))<1&&hypot(q.x-r.x,q.z-r.z)<gap
function clearStep(s,q,x,z,leaving=false){
 const deck=q.jetty||s.settle.floating||onDeck(s,q.x,q.z,0)&&(q.elevated||s._ground&&s._ground(q.x,q.z)+s.y<.2)
 if(deck&&!onDeck(s,x,z,.22))return false
 if(!deck&&s._ground){
  const y=s._ground(x,z)
  if(y+s.y<.16||abs(y-s._ground(q.x,q.z))>.55)return false
 }
 // Somebody already close to a fire may still step, so long as it is away.
 for(const f of s.settle.props||[])if(f.type==='fire'){const d=hypot(f.x-x,f.z-z);if(d<1.15&&!(leaving&&d>=hypot(f.x-q.x,f.z-q.z)))return false}
 // A porch and its room share one roof box. Test the actual walls.
 // A route grazing a wall may step back out on its own side.
 for(const o of s.solids||[])if(o._b&&!o.r&&!o.lock&&abs(x-o.x)<o.w+o.d+3&&abs(z-o.z)<o.w+o.d+3){
  const wall={x:o.x,z:o.z,w:o.w/2,d:o.d/2,c:cos(o.a||0),n:sin(o.a||0)}
  if(within(wall,x,z,.15))return false
  if(within(wall,q.x,q.z,0)){
   const dx=q.x-o.x,dz=q.z-o.z,u=wall.c*dx-wall.n*dz,v=wall.n*dx+wall.c*dz
   if(wall.w-abs(u)<wall.d-abs(v)?u*(wall.c*(x-o.x)-wall.n*(z-o.z))<0:v*(wall.n*(x-o.x)+wall.c*(z-o.z))<0)return false
  }else if(crosses(wall,q.x,q.z,x,z,0))return false
 }
 return !bumps(s,x,z,.19)
}
const chopping=q=>!q.moving&&q.pose==='chop'
export function giveRoom(s,spots){
 const placed=[]
 for(const q of spots.filter(q=>!q.hidden).sort((a,b)=>priority(a)-priority(b))){
  const sitting=seated(q)
  const other=placed.find(r=>tooNear(q,r,sitting?.6:.81))
  if(other){
   const angle=q.moving?(q.a||0)+PI/2:atan2(q.x-other.x,q.z-other.z)
   const d=hypot(q.x-other.x,q.z-other.z)
   // Walk round a neighbour on an arc. Just moving away along the
   // line between them would swap sides as their paths cross.
   // On the same line the projection is zero apart from rounding.
   // Keep to one side instead of swapping on every sample.
   const side=(q.x-other.x)*sin(angle)+(q.z-other.z)*cos(angle)
   const start=q.moving?Math.sqrt(max(0,.82*.82-d*d+side*side))-abs(side):.82-d
   // A walker only steps aside, and brushes past where there is no room.
   // Falling back or darting ahead, or a wide detour, is a jump.
   search:for(let step=max(.05,start);step<(q.moving?1.25:2.4);step+=.14){
    for(let i=0;i<16;i++){
     const a=angle+(q.moving&&side<-.0001?PI:0)+(i%2?1:-1)*Math.ceil(i/2)*PI/8,x=q.x+step*sin(a),z=q.z+step*cos(a)
     if(q.moving&&abs((x-q.x)*sin(q.a||0)+(z-q.z)*cos(q.a||0))>.5)continue
     if(placed.some(r=>tooNear({x,z,y:q.y},r,.81))||!clearStep(s,q,x,z))continue
     q.x=x;q.z=z
     if(!q.elevated&&!q.jetty&&!q.indoors&&s._ground)q.y=s._ground(x,z)
     if(sitting){q.seated=false;q.pose='gaze'}
     if(!q.moving&&!other.moving&&!seated(other)&&!chopping(q)&&!chopping(other)&&q.act===other.act){
      q.a=atan2(other.x-x,other.z-z);other.a=q.a+PI
     }
     break search
    }
   }
  }
  placed.push(q)
 }
}

// --- A step round somebody. A walk is known from end to end by the clock, so
// the whole of the step is worked out at once: it begins before they meet, ends
// after, keeps to one side and never goes sideways faster than a person can.
// Position is still only a matter of the time and the world.
const BEAT=.25,BLOCK=6,MARGIN=3,SHIFT=.22,STEPS=5,ROOM=.76,HOLD=1,LINGER=1.2,APART=.6,GIVE=.07,LEAN=2,SOON=.18,CROWD=8,SHORT=.08,HAND=.03,MOVE=.15,HARD=3,WALLED=10
// Everybody on their own line at one beat of lake time.
function glance(v,k){
 let got=v.book.glances.get(k)
 if(got)return got
 if(v.book.glances.size>600)v.book.glances.clear()
 got={at:v.people.map(p=>alone(v.site,p,k*BEAT,v.weather,v.w))}
 v.book.glances.set(k,got)
 return got
}
// The places kept for those who are at rest then, as they stand to their lines.
function places(v,k){
 const g=glance(v,k)
 if(g.places)return g.places
 const room=g.at.map(q=>q.hidden||q.moving?null:{...q})
 // Whoever got there first keeps the place, and a newcomer takes the next one.
 // Somebody only just gone still counts, so nobody closes up on their heels.
 const just=g.at.map((q,i)=>{
  if(!q.moving||q.go==null||k*BEAT-q.go>=LINGER)return null
  const was=alone(v.site,v.people[i],q.go-.05,v.weather,v.w)
  return was.hidden||was.moving?null:{...was}
 })
 // Most beats find everybody where the last one did.
 let same=''
 for(const [n,list] of [room,just].entries())list.forEach((q,i)=>{if(q)same+=n+':'+i+':'+[q.x,q.y,q.z,q.a,q.pose,q.tool,q.act,q.seated,q.since,q.jetty,q.elevated,q.indoors]+';';});
 if(v.book.last?.same===same)return g.places=v.book.last.places
 giveRoom(v.site,[...room,...just].filter(Boolean).sort((a,b)=>(a.since??0)-(b.since??0)))
 // Where each has been put, to one side of their line, and how they took it.
 g.places=room.map((r,i)=>{
  if(!r)return null
  const q=g.at[i],took={}
  for(const key of ['pose','seated','a','tool'])if(r[key]!==q[key])took[key]=r[key]
  return [r.x-q.x,r.z-q.z,took]
 })
 v.book.last={same,places:g.places}
 return g.places
}
// Somebody's place, eased across any change of mind about it.
function kept(v,i,time){
 let x=0,z=0,sum=0
 for(let k=Math.ceil((time-HOLD)/BEAT);k*BEAT<time+HOLD;k++){
  const d=places(v,k)[i]
  if(!d)continue
  const g=HOLD-abs(k*BEAT-time)
  x+=d[0]*g;z+=d[1]*g;sum+=g
 }
 return sum?[x/sum,z/sum]:[0,0]
}
// How a walk starts from, and comes to, the places kept at its two ends. The
// part of that place along the way is eased off in a second. The part to one
// side is where the step to one side starts from and finishes. A door at either
// end holds nobody to anything.
function ends(v,i,q){
 const key=i+'|'+q.go+'|ends'
 let got=v.book.courses.get(key)
 if(got)return got
 const at=t=>alone(v.site,v.people[i],t,v.weather,v.w),span=min(1,q.stop-q.go)
 got={span,along:[[0,0],[0,0]],side:[null,null]}
 for(const [n,time,past,from,to] of [[0,q.go,q.go-.05,q.go,min(q.stop,q.go+.5)],[1,q.stop,q.stop+.05,max(q.go,q.stop-.5),q.stop]]){
  const other=at(past)
  if(other.hidden)continue
  got.side[n]=[0,0]
  if(other.moving)continue
  const a=at(from+.001),b=at(to-.001),l=hypot(b.x-a.x,b.z-a.z)||1,fx=(b.x-a.x)/l,fz=(b.z-a.z)/l
  const [x,z]=kept(v,i,time),k=x*fx+z*fz
  got.along[n]=[fx*k,fz*k];got.side[n]=[x-fx*k,z-fz*k]
 }
 v.book.courses.set(key,got)
 return got
}
function easing(v,i,q,time){
 const e=ends(v,i,q)
 if(!(e.span>0))return [0,0]
 const a=max(0,1-(time-q.go)/e.span),b=max(0,1-(q.stop-time)/e.span)
 return [e.along[0][0]*a+e.along[1][0]*b,e.along[0][1]*a+e.along[1][1]*b]
}
// The step to one side through one block of a walk. The first pass keeps clear
// of those at rest. Each pass after also keeps clear of whoever set out
// earlier, as the pass before left them.
function course(v,i,go,stop,block,pass){
 const key=i+'|'+go+'|'+block+'|'+pass
 let got=v.book.courses.get(key)
 if(got)return got
 if(v.book.courses.size>400)v.book.courses.clear()
 const from=max(go,block*BLOCK-MARGIN),to=min(stop,(block+1)*BLOCK+MARGIN)
 const first=Math.ceil((from+SOON)/BEAT),last=Math.floor((to-SOON)/BEAT),n=max(0,last-first+1)
 const e=ends(v,i,{go,stop})
 got={from,to,first,begun:from===go?e.side[0]:null,done:to===stop?e.side[1]:null,x:new Float64Array(n),z:new Float64Array(n)}
 v.book.courses.set(key,got)
 if(!n)return got
 const line=[],near=[]
 let crowded=false
 for(let k=first;k<=last;k++){
  const q=glance(v,k).at[i],[bx,bz]=easing(v,i,q,k*BEAT)
  const a=glance(v,max(first,k-2)).at[i],b=glance(v,min(last,k+2)).at[i]
  let fx=b.x-a.x,fz=b.z-a.z
  const l=hypot(fx,fz)
  if(l>.01){fx/=l;fz/=l}else{fx=sin(q.a||0);fz=cos(q.a||0)}
  const x=q.x+bx,z=q.z+bz,others=[]
  glance(v,k).at.forEach((r,j)=>{
   if(j===i||r.hidden||abs((q.y??0)-(r.y??0))>=1||abs(r.x-x)>4||abs(r.z-z)>4)return
   let ox,oz
   if(r.moving){
    if(pass<2||r.go==null||r.go>go||r.go===go&&j>i)return
    const [ex,ez]=easing(v,j,r,k*BEAT),[sx,sz]=aside(v,j,r,k*BEAT,pass-1)
    ox=r.x+ex+sx;oz=r.z+ez+sz
   }else{const [dx,dz]=kept(v,j,k*BEAT);ox=r.x+dx;oz=r.z+dz}
   others.push(j,ox,oz)
   if(hypot(ox-x,oz-z)<ROOM)crowded=true
  })
  line.push({q,x,z,nx:-fz,nz:fx});near.push(others)
 }
 for(const side of [got.begun,got.done])if(side&&hypot(side[0],side[1])>.05)crowded=true
 // Nothing in the way.
 if(!crowded)return got
 // What each place to stand costs on its own account.
 const wide=STEPS*2+1,here=[],reach=STEPS*SHIFT
 for(let m=0;m<n;m++){
  const {x,z,nx,nz}=line[m],was=line[m-1],others=near[m]
  const about=v.things.filter(([tx,tz,room])=>abs(x-tx)<room+reach&&abs(z-tz)<room+reach)
  const cost=new Float64Array(wide)
  for(let s=0;s<wide;s++){
   const o=(s-STEPS)*SHIFT,u=x+nx*o,w=z+nz*o
   let c=SHORT*o*o+HAND*max(0,-o)
   for(let h=0;h<others.length;h+=3){
    let dx=u-others[h+1],dz=w-others[h+2]
    // Between beats too, or two meeting head on pass through each other.
    if(was){
     const p=near[m-1]
     let g=p.length-3
     while(g>=0&&p[g]!==others[h])g-=3
     if(g>=0){
      const ax=was.x+was.nx*o-p[g+1],az=was.z+was.nz*o-p[g+2],du=dx-ax,dv=dz-az,l=du*du+dv*dv
      const t=l?max(0,min(1,-(ax*du+az*dv)/l)):0
      dx=ax+du*t;dz=az+dv*t
     }
    }
    const d2=dx*dx+dz*dz
    if(d2<ROOM*ROOM){const lack=ROOM-Math.sqrt(d2);c+=CROWD*lack*lack}
   }
   if(o)for(const [tx,tz,room] of about){
    if(abs(u-tx)>=room||abs(w-tz)>=room)continue
    const lack=max(0,room-hypot(u-tx,w-tz))-max(0,room-hypot(x-tx,z-tz))
    if(lack>0)c+=HARD*lack*lack
   }
   cost[s]=c
  }
  here.push(cost)
 }
 // The cheapest way through, a step at a time, from side to side. Asking about
 // walls is the dear part, so only the places on the chosen way are asked
 // about, and the way is chosen again round any that will not do.
 const asked=new Int32Array(n),path=new Int8Array(n),far=LEAN*SHIFT+.01
 const cost=[],back=[]
 for(let m=0;m<n;m++){cost.push(new Float64Array(wide));back.push(new Int8Array(wide))}
 const ask=(m,s)=>{
  if(s===STEPS||asked[m]>>s&1)return true
  asked[m]|=1<<s
  const {q,x,z,nx,nz}=line[m],o=(s-STEPS)*SHIFT
  if(clearStep(v.site,q,x+nx*o,z+nz*o,true))return true
  here[m][s]+=WALLED
  return false
 }
 for(let turn=0;;turn++){
  for(let m=0;m<n;m++){
   const {nx,nz}=line[m],was=line[m-1]
   for(let s=0;s<wide;s++){
    const o=(s-STEPS)*SHIFT
    let c=here[m][s]
    if(m){
     // Measured over the ground, since where a route turns a corner the
     // same step to the side is somewhere else.
     let best=Infinity,at=0
     for(let p=0;p<wide;p++){
      const po=(p-STEPS)*SHIFT,dx=nx*o-was.nx*po,dz=nz*o-was.nz*po,d2=dx*dx+dz*dz
      // A sidestep around a corner may add to the forward stride.
      // Charge for the actual distance between footfalls as well as
      // the change of offset. Reserve some pace for giving way.
      const stride2=(line[m].x-was.x+dx)**2+(line[m].z-was.z+dz)**2
      let t=cost[m-1][p]+MOVE*d2+max(0,stride2-(BEAT*2.45)**2)*WALLED
      if(d2>far*far){const over=Math.sqrt(d2)-far;t+=WALLED*(1+4*over*over)}
      if(t<best){best=t;at=p}
     }
     c+=best;back[m][s]=at
    }else if(got.begun){
     const d=o-(got.begun[0]*nx+got.begun[1]*nz)
     c+=abs(d)>LEAN*SHIFT?WALLED*4*d*d:MOVE*d*d
    }
    cost[m][s]=c
   }
  }
  let s=STEPS,best=Infinity
  for(let p=0;p<wide;p++){
   let t=cost[n-1][p]+.001*abs(p-STEPS)
   if(got.done){
    const d=(p-STEPS)*SHIFT-(got.done[0]*line[n-1].nx+got.done[1]*line[n-1].nz)
    t+=abs(d)>LEAN*SHIFT?WALLED*4*d*d:MOVE*d*d
   }
   if(t<best){best=t;s=p}
  }
  for(let m=n-1;m>=0;m--){path[m]=s;s=back[m][s]}
  let clear=true
  for(let m=0;m<n;m++)if(!ask(m,path[m]))clear=false
  if(clear)break
  // Too much in the way to find by trying: ask about everywhere.
  if(turn===2)for(let m=0;m<n;m++)for(let s=0;s<wide;s++)ask(m,s)
  if(turn>2)break
 }
 for(let m=0;m<n;m++){
  const o=(path[m]-STEPS)*SHIFT
  got.x[m]=line[m].nx*o;got.z[m]=line[m].nz*o
 }
 return got
}
// Read a course between its beats. Where the walk begins or ends, it starts
// from or comes to the place kept there.
function read(c,time){
 const n=c.x.length
 if(!n){
  const a=c.begun||[0,0],b=c.done||[0,0],t=max(0,min(1,(time-c.from)/(c.to-c.from||1)))
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
 }
 let m=Math.floor(time/BEAT)-c.first,a,b,t
 if(m<0){a=c.begun||[c.x[0],c.z[0]];b=[c.x[0],c.z[0]];t=(time-c.from)/(c.first*BEAT-c.from||1)}
 else if(m>=n-1){const end=(c.first+n-1)*BEAT;a=[c.x[n-1],c.z[n-1]];b=c.done||a;t=(time-end)/(c.to-end||1)}
 else{a=[c.x[m],c.z[m]];b=[c.x[m+1],c.z[m+1]];t=time/BEAT-c.first-m}
 t=max(0,min(1,t))
 return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
}
// One block hands over to the next across a second.
function aside(v,i,q,time,pass){
 if(q.go==null)return [0,0]
 const block=Math.floor((time+.5)/BLOCK),past=time+.5-block*BLOCK
 const one=read(course(v,i,q.go,q.stop,block,pass),time)
 if(past>=1||(block*BLOCK)-.5<=q.go)return one
 const old=read(course(v,i,q.go,q.stop,block-1,pass),time)
 return [old[0]+(one[0]-old[0])*past,old[1]+(one[1]-old[1])*past]
}
// Fires and furniture, as [x, z, how near is too near]. A long box is a row
// of rounds.
function thingsOf(s){
 const kept=s._things
 if(kept&&kept.solids===s.solids&&kept.count===s.solids?.length)return kept
 const out=(s.settle.props||[]).filter(p=>p.type==='fire').map(p=>[p.x,p.z,.7])
 for(const o of s.solids||[]){
  if(o.r){out.push([o.x,o.z,o.r+.22]);continue}
  if(o._b)continue
  const long=max(o.w,o.d),short=min(o.w,o.d),n=max(1,Math.ceil(long/max(short,.3))),a=(o.a||0)+(o.w>=o.d?PI/2:0)
  for(let i=0;i<n;i++){const k=n>1?(long-short)*(i/(n-1)-.5):0;out.push([o.x+sin(a)*k,o.z+cos(a)*k,short/2+.22])}
 }
 out.solids=s.solids;out.count=s.solids?.length
 return s._things=out
}
// What has been worked out for this village, while nothing it rests on changes.
function view(site,people,time,weather,wet,w){
 // Days are planned differently with no weather given, and with rain.
 let open=weather?wet?'w':'d':''
 if((site.id==='shanty-bay'||people.some(p=>p.fromShanty))&&atHome(w))open+='home'
 if(site.inDays)for(const p of people)if(p.days)open+=site.inDays(p.days,w||{time})?1:0
 if(site.settle?.fogOnly)open+=JSON.stringify(w?.province?.sites?.state?.['mist-hook.horn'])
 let book=site._beats
 if(!book||book.open!==open||book.ground!==site._ground||book.solids!==site.solids||book.count!==site.solids?.length)book=site._beats={open,ground:site._ground,solids:site.solids,count:site.solids?.length,glances:new Map(),courses:new Map()}
 return {site,people,weather,w,book,things:thingsOf(site)}
}
// Where somebody is at this time, given their own line q.
function footing(v,i,q,time){
 if(!q.moving){const [x,z]=kept(v,i,time);return [q.x+x,q.z+z]}
 const [ex,ez]=easing(v,i,q,time),[sx,sz]=aside(v,i,q,time,3)
 return [q.x+ex+sx,q.z+ez+sz]
}

// A single sample for the whole room at this exact lake time. Never carry
// positions over to another time, day, weather or survey.
const samples=new WeakMap()
// What is still too close after the step gives way a little, smoothly: the one
// walking to the one at rest, the one standing to the one sat down, and two
// alike by half each.
function nudge(site,spots,at,time){
 // How readily each gives way. It comes and goes with the walk, so that
 // stopping does not move anybody.
 const push=at.map(()=>[0,0]),yields=spots.map(q=>q.moving?.1+max(0,min(1,time-q.go||0,q.stop-time||0)):q.seated||q.pose==='sit'||q.pose==='dine'?.02:.1)
 for(let i=1;i<at.length;i++)if(at[i])for(let j=0;j<i;j++)if(at[j]){
  const dx=at[i][0]-at[j][0],dz=at[i][1]-at[j][1],d=hypot(dx,dz)
  if(d>=APART||d<.001||abs((spots[i].y??0)-(spots[j].y??0))>=1)continue
  const share=yields[i]/(yields[i]+yields[j])
  const give=(APART-d)*min(1,d/.4)/d
  push[i][0]+=dx*give*share;push[i][1]+=dz*give*share
  push[j][0]-=dx*give*(1-share);push[j][1]-=dz*give*(1-share)
 }
 return at.map((p,i)=>{
  if(!p)return p
  const l=hypot(...push[i])
  if(l<.001)return p
  // Against a wall or an edge, go what part of the way there is room for.
  for(let k=min(1,GIVE/l),n=0;n<3;n++,k/=2){
   const x=p[0]+push[i][0]*k,z=p[1]+push[i][1]*k
   if(clearStep(site,{...spots[i],x:p[0],z:p[1]},x,z,true))return [x,z]
  }
  return p
 })
}
export function personAt(site,person,time=600,weather,w){
 if(site.id==='shanty-bay'){
  if(atHome(w))site=beforeFire(site)
  else if(person.taken)return {hidden:true,x:0,y:0,z:0}
 }
 if(site.id==='kestrel-mill'&&person.id==='roy'&&w?.province?.jobs?.changes?.['mill.file']?.nightShift){
  const hour=hourOf(time)
  if(hour>=21||hour<4)return {x:0,z:6.53,y:site._ground?.(0,6.53)||0,a:Math.PI,indoors:false,moving:false,hidden:false,pose:'hammer',tool:'hammer',act:'breaks the teeth off the night order'}
 }
 if(site.id==='long-slip'&&w){
  const state=w.province?.sites?.state,run=state?.[passage]
  const witness=state?.['long-slip.witness']
  if(witness?.until>time&&person.id===witness.who)
   return {x:-8.6,z:85.25,y:-1.2,elevated:true,a:-2.5,indoors:false,moving:false,hidden:false,pose:'gaze',act:'has a hand on the last shore'}
  if(person.id==='kee'&&run?.helm!=null){
   const pose=sundayAt(time,w)
   if(pose.ready){
    const q=movingToWorld(6.34,-1.69,pose)
    return {x:q.x-slip.x,z:q.z-slip.z,y:deckY+pose.y,elevated:true,a:1.17-pose.yaw,indoors:false,moving:false,hidden:false,pose:'gaze',act:'takes up the free end'}
   }
  }
  const hour=hourOf(time)
  if(person.id==='kee'&&state?.['long-slip.proof']>time)
   return {x:-14.5,z:76.02,y:.32,elevated:true,a:Math.PI,indoors:false,moving:false,hidden:false,pose:'gaze',act:'holds the red boat steady'}
  if((state?.['long-slip.pennies']||state?.['long-slip.hands'])&&person.id==='kee'&&hour>=5&&hour<9)
   return {x:4.8,z:32,y:.68,elevated:true,a:1.57,indoors:false,moving:false,hidden:false,pose:'angle',act:'fishes before breakfast'}
  if(state?.['long-slip.hands']&&hour>=8&&hour<11){
   const watch={may:[-5.57,21,'tally','books'],pipet:[-8.46,22,'sweep','broom'],loam:[-6.94,18.7,'hammer','hammer']}[person.id]
   if(watch){
    const [x,z,pose,tool]=watch
    return {x,z,y:1.1,elevated:true,a:Math.atan2(-7-x,20.1-z),indoors:false,moving:false,hidden:false,pose,tool,act:'works a household’s day for Sunday'}
   }
  }
 }
 const meet=site.settle?.gathering,changes=w?.province?.jobs?.changes
 if(meet&&changes?.[meet.start]){
  const result=changes[meet.end],hour=hourOf(time)
  // The first verdict must not pull witnesses out of a companion's dialogue.
  const inSession=!result||time<result.until
  const seat=inSession?meet.spots[person.id]:hour>=18&&hour<20&&(meet[result.end]?.[person.id]||meet.supper?.[person.id])
  if(seat){
   const [x,z,a]=seat
   return {x,z,a,y:site._ground?.(x,z)??0,indoors:false,moving:false,hidden:false,pose:'gaze',act:result?'at supper':'at the hearing'}
  }
 }
 if(person.returns&&w&&!w.province?.jobs?.changes?.[person.returns])return {hidden:true,x:0,z:0,y:0}

 site.seat?.()
 const people=site.survivors||folkOf(site.settle),index=people.indexOf(person)
 if(index<0||people.length<2)return alone(site,person,time,weather,w)
 const wet=weather&&((weather.rain||0)>.45||(weather.storm||0)>.55)
 let frame=samples.get(site)
 if(!frame||frame.time!==time||frame.wet!==wet||frame.w!==w||frame.ground!==site._ground){
  const spots=people.map(p=>alone(site,p,time,weather,w)),line=spots.map(q=>({...q}))
  const v=view(site,people,time,weather,wet,w),settled=places(v,Math.round(time/BEAT))
  spots.forEach((q,i)=>{if(!q.hidden&&!q.moving&&settled[i])Object.assign(q,settled[i][2])})
  // When a neighbour crosses the block, pause the axe. Sending the
  // walker around it at the last moment can send them through a wall.
  for(const q of spots)if(!q.hidden&&chopping(q)&&spots.some(r=>r!==q&&!r.hidden&&tooNear(q,r,1.85))){q.pose='gaze';q.tool=null}
  // Where everybody stands, given their own lines at some time.
  const stand=(list,t)=>{
   let other=null
   const at=list.map((q,i)=>{
    if(q.hidden)return null
    // A walk with no known beginning cannot be planned. Those are spaced
    // where they are.
    if(q.moving&&q.go==null){
     if(!other)giveRoom(site,other=list.map(r=>({...r})))
     return [other[i].x,other[i].z]
    }
    return footing(v,i,q,t)
   })
   return nudge(site,list,nudge(site,list,at,t),t)
  }
  const at=stand(line,time)
  // Those walking face the way they are really going, sidestep and all.
  const next=line.map((q,i)=>q.moving?alone(site,people[i],time+.01,weather,w):q)
  const then=line.some(q=>q.moving&&!q.hidden)?stand(next,time+.01):null
  spots.forEach((q,i)=>{
   if(q.hidden)return
   const [x,z]=at[i]
   if(q.moving&&next[i].moving&&!next[i].hidden){
    const u=then[i][0]-x,n=then[i][1]-z,d=hypot(u,n)
    q.a=d>.0001&&d<.12?atan2(u,n):line[i].a
   }
   if(x===q.x&&z===q.z)return
   q.x=x;q.z=z
   if(!q.elevated&&!q.jetty&&!q.indoors&&site._ground)q.y=site._ground(x,z)
  })
  samples.set(site,frame={time,wet,w,ground:site._ground,spots})
 }
 return {...frame.spots[index]}
}

// Wherever somebody sits down out of doors in the course of a dry day, somebody
// has rolled a log or carried a stool. In the village's own coordinates.
export function seatsOutdoors(site){
 if(site._stools)return site._stools
 const out=[],dry={rain:0,storm:0},sat=['sit','dine']
 const add=(q,pose)=>{if(!sat.includes(pose)||q.indoors||q.hidden||q.built||q.elevated&&q.building||out.some(o=>hypot(o.x-q.x,o.z-q.z)<.45))return;out.push({x:q.x,z:q.z,y:q.jetty||q.elevated?q.y:null,a:q.a||0,fire:(site.settle.props||[]).some(p=>p.type==='fire'&&hypot(p.x-q.x,p.z-q.z)<2.6)})}
 for(const p of folkOf(site.settle))for(const leg of dayOf(site,p,0,dry)){
  add(leg.to.spot,leg.to.pose)
  for(const o of (leg.round??=roundOf(site,p,leg)||NONE))if(o.q!==leg.to.spot)add(o.q,o.q.pose)
 }
 return site._stools=out
}

// The second hello is a separate call across the yard.
export const passingLine=person=>person?.lines?.hello?.[1]

// Build a shared/talk.js conversation tree from a person's lines and trade.
export function buildTalk(place,person){
 const occ0=person.craft||person.role||(typeof person.trade==='string'?person.trade:'')
 if(place._h&&!place._loaded&&!person.lines)return {name:person.name+(occ0?', '+occ0:''),voice:person.name,nodes:{},_slim:true}
 const L=person.lines||{},met='met.'+place.id+'.'+person.id
 const pick=a=>Array.isArray(a)?a[0]:a
 const hello=pick(L.hello)||'Good day.'
 const choices=[],nodes={}
 // Finish each answer at the same set of questions, in any order.
 for(const [key,say,lines] of L.questions||[]){
  choices.push({say,to:key+0,flag:met})
  lines.forEach((line,i)=>{
   const more=i+1<lines.length?[{say:'Go on.',to:key+(i+1)}]:choices
   nodes[key+i]={text:'“'+line+'”',line,choices:more}
  })
 }
 if(L.guardian)for(const [i,to] of ['bell','answered'].entries())choices.push({say:'Who keeps the stone rings?',to,flag:met,when:p=>!!p.gifts?.deepcurrent===!!i})
 if(L.about?.length)choices.push({say:'Tell me about '+place.name+'.',to:'about0',flag:met})
 if(L.trouble?.length)choices.push({say:'Any trouble hereabouts?',to:'trouble0',flag:met})
 const trade=person.trade&&typeof person.trade==='object'?person.trade:null
 const when=trade?.standing?p=>(p.standing?.[place.race]??0)>=trade.standing:undefined
 if(trade?.sells){
  for(const [k,price] of Object.entries(trade.sells)){
   if(price>0)choices.push({when,say:'Buy '+goodLabel(k),cost:{gold:price},give:{[k]:1},sound:'coin',flag:met,to:'bought'})
  }
 }
 if(trade?.buys){
  for(const [k,price] of Object.entries(trade.buys)){
   if(price>0)choices.push({when,say:'Sell '+goodLabel(k),cost:{[k]:1},give:{gold:price},sound:'coin',flag:met,to:'sold'})
  }
 }
 if(Array.isArray(person.deals)){
  person.deals.forEach((dl,di)=>{
   const to='deal'+di
   choices.push({
    say:dl.say,to,
    ...(dl.cost?{cost:dl.cost}:{}),...(dl.give?{give:dl.give}:{}),
    ...(dl.keep?{keep:dl.keep}:{}),...(dl.once?{once:true}:{}),
    ...(dl.sound?{sound:dl.sound}:{}),...(dl.tells?{tells:dl.tells}:{}),
    flag:dl.flag?[met,...[dl.flag].flat()]:met
   })
  })
 }
 const homeB=(place.buildings||[]).find(b=>b.id===person.home)
 const occ=person.craft||person.role||(typeof person.trade==='string'?person.trade:'')
 if(!place.town&&(person.orderBed||homeB?.type==='inn'||/\binn/i.test(occ))){
  choices.push({say:person.orderBed?'Sleep in my bunk until morning.':'Take a bed until morning.',bed:true,flag:met,leave:true,
   ...person.orderBed&&{when:p=>p.jobs?.orders?.[person.orderBed]?.state==='joined'}})
 }
 const local=roadsideReplies(place,person)
 if(local)for(const [to,{say,line,when,tale}] of Object.entries(local)){
  choices.push({say,to,when,flag:tale?[met,tale]:met})
  nodes[to]={text:'“'+line+'”',line,choices:[]}
 }
 choices.push({say:'Good day to you.',flag:met,leave:true})
 if(L.guardian)for(const [i,line] of L.guardian.entries())nodes[i?'answered':'bell']={text:'“'+line+'”',line,choices:choices.slice(-1)}
 const addOpen=(id,text,when)=>{
  if(!text)return
  nodes[id]={opens:true,when,text:'“'+text+'”',line:text,choices}
 }
 const slot=seedOf(place.id+'.'+person.id),isMet=p=>!!p?.tales?.includes(met)
 const moodTurn=w=>(((floor((w?.time??0)/100)+slot)%3)+3)%3===0
 const shakenLine=SHAKEN_LINES[slot%SHAKEN_LINES.length]
 addOpen('shaken',shakenLine,(_p,w)=>siteShaken(place.id,w))
 if(L.winter?.length)addOpen('winter',pick(L.winter),(p,w)=>isMet(p)&&moodTurn(w)&&seasonAt(w).snow>.35)
 if(L.rain?.length)addOpen('rain',pick(L.rain),(p,w)=>isMet(p)&&moodTurn(w)&&weatherAt(w.time,place.x,place.z).rain>.45)
 if(L.evening?.length)addOpen('evening',pick(L.evening),(p,w)=>isMet(p)&&moodTurn(w)&&(isNight(w.time)||hourOf(w.time)>=18.5))
 if(L.known?.length)addOpen('known',pick(L.known),(p,w)=>isMet(p)&&moodTurn(w)&&p.ways?.includes(place.id))
 if(L.again?.length)addOpen('again',pick(L.again),isMet)
 nodes.first={text:'“'+hello+'”',line:hello,choices}
 if(L.about?.length){
  L.about.forEach((line,i)=>{
   const next=i+1<L.about.length?[{say:'Go on.',to:'about'+(i+1)}]:[]
   nodes['about'+i]={text:'“'+line+'”',line,choices:next}
  })
 }
 if(L.trouble?.length){
  L.trouble.forEach((line,i)=>{
   const next=i+1<L.trouble.length?[{say:'Anything else?',to:'trouble'+(i+1)}]:[]
   nodes['trouble'+i]={text:'“'+line+'”',line,choices:next}
  })
 }
 if(Array.isArray(person.deals)){
  person.deals.forEach((dl,di)=>{
   nodes['deal'+di]={text:'“'+dl.reply+'”',line:dl.reply,choices}
  })
 }
 nodes.bought={text:'“There you are. Fair weight.”',line:'There you are. Fair weight.',choices}
 nodes.sold={text:'“I can use that. Here is your coin.”',line:'I can use that. Here is your coin.',choices}
 return {name:person.name+(occ?', '+occ:''),voice:person.name,nodes}
}

// Live folk list for shared/sitePeople.js and src/settle/life.js.
export function settlePeople(site,ground,time=600,weather,law,w){
 const place=site.settle
 const out=[]
 for(const p of folkOf(place)){
  const key=site.id+'.'+p.id
  const at=personAt(site,p,law?streetTime(law,key,time):time,weather,w)
  if(at.hidden)continue
  const stop=law?stopped(law,key,time):null
  const seed=seedOf(key)
  out.push({
   id:p.id,name:p.name,x:at.x,z:at.z,y:at.y??ground?.(at.x,at.z)??0,
   a:stop?stop.a-PI-(site.yaw||0):(at.a||0),
   as:roleOf(p),dye:dyes[seed%dyes.length],pose:stop?'chat':at.pose,tool:stop?null:at.tool,
   turns:!at.moving&&!stop,person:p,indoors:at.indoors,
   far:95,walk:true,saved:true
  })
 }
 return out
}

const seatedSites=[]

// Turn one settlement definition into a shared/sites.js site plan.
// Nothing stands on a doorstep. Whatever is left loose in the way to an open
// door is slid along the wall, by as much as it is wide.
const LOOSE={lantern:.3,sign:.4,barrels:.6,crates:.7,stump:.6,fire:.8,kettle:.6,flag:.3,grindstone:.6,trough:1.1,ropewalk:.8,stones:1,table:1,bench:1,well:1,woodpile:1.4,cart:1.6,sledge:1.6,hitch:1.6,washing:2}
function clearDoorsteps(buildings,props){
 for(const b of buildings){
  const sp=buildingSpec(b)
  if(!sp.open||sp.tower||sp.shore||sp.pavilion)continue
  const a=b.a||0,c=cos(a),n=sin(a)
  for(const pr of props){
   const wide=!pr.custom&&!pr.to&&LOOSE[pr.type]
   if(!wide)continue
   const dx=pr.x-b.x,dz=pr.z-b.z,u=c*dx-n*dz,v=n*dx+c*dz,clear=sp.door/2+.35+wide
   if(abs(u)>=clear||v<sp.d/2-.3||v>sp.d/2+(sp.porch||0)+1.4+wide)continue
   const shift=(u<0?-clear:clear)-u
   pr.x+=c*shift;pr.z-=n*shift
  }
 }
}
export function planPlace(rawPlace,{register=false}={}) {
 const place=tightenPlan(rawPlace)
 // Whatever somebody can go to needs a name.
 for(const [i,o] of (place.props||[]).entries())o.id??=o.type+'.'+i
 place.race??='human'
 place.folk=[...place.people||[],...residents(place)]
 const seed=seedOf(place.id),buildings=place.buildings||[],props=place.props||[],people=place.people||[],finds=place.finds||[]
 clearDoorsteps(buildings,props)
 const isStop=place.size==='stop',cover=isStop?{sight:true}:{lawn:true}
 const shape=[],clear=[],floors=[],solids=[],rooms=[],marks=[],sounds=[],dirt=(place.paths||[]).map(([x0,z0,x1,z1,w=1])=>[x0,z0,x1,z1,isStop?min(w,.8):w])
 let tall=place.tall||5
 // Keep trees out of the heart while leaving wild undergrowth right up to stops.
 clear.push(isStop?{x:0,z:0,r:min(place.r||15,3.2),sight:true}:{x:0,z:0,r:min(place.r||45,14),lawn:true})
 // Shores and greens that people have kept open.
 for(const o of place.open||[])clear.push({...o,...cover})
 if(place.pad)shape.push({...place.pad})
 // Buildings: pads, rooms/solids, porches, lookout decks.
 for(const b of buildings){
  const sp=buildingSpec(b),a=b.a||0,by=b.y||0,o={x:b.x,z:b.z,a,y:by}
  tall=max(tall,sp.h+sp.ridge+1.5)
  if(!sp.shore&&!place.floating&&!place.piled){
   shape.push({x:b.x,z:b.z,w:sp.w+2.4,d:sp.d+2.4+(sp.porch||0),y:(place.y??0)+by,fall:3.4,_b:b})
  }
  clear.push({x:b.x,z:b.z,w:sp.w+(isStop?2.4:4),d:sp.d+(isStop?2.4:4)+(sp.porch||0),...cover})
  clear.push({x:b.x,z:b.z,w:sp.w+1.6,d:sp.d+1.6})
  // Also keep trees back from the front doorway.
  const front=from(o,0,sp.d/2+sp.porch+2)
  clear.push({x:front.x,z:front.z,r:isStop?2.4:3.2,...cover})
  if(sp.tower){
   const top=sp.h
   const deck={x:b.x,z:b.z,a,w:sp.w,d:sp.d,y:by+top,_y0:top,_b:b}
   floors.push(deck)
   for(const fx of [-1,1])for(const fz of [-1,1]){
    const p=from(o,fx*(sp.w/2-.2),fz*(sp.d/2-.2))
    solids.push({x:p.x,z:p.z,r:.22,y:by,top:by+top+2.5,_y0:0,_h:top+2.5,_b:b})
   }
   const foot=from(o,0,sp.d/2+.9)
   marks.push(
    {id:'up.'+b.id,x:foot.x,z:foot.z,y:by,_y0:0,_b:b,reach:2,label:'Climb '+(b.name||'the lookout'),sound:'wood',go:{x:b.x,z:b.z,y:by+top,_y0:top,_b:b}},
    {id:'down.'+b.id,x:b.x,z:b.z,y:by+top,_y0:top,_b:b,reach:2.2,label:'Climb down',sound:'wood',go:{x:foot.x,z:foot.z,y:by,_y0:0,_b:b}}
   )
   continue
  }
  if(sp.pavilion){
   const fl={x:b.x,z:b.z,a,w:sp.w,d:sp.d,y:by+.45,_y0:.45,_b:b}
   const step=from(o,0,sp.d/2+.55)
   floors.push(fl,{x:step.x,z:step.z,a,w:2.2,d:1.1,y:by+.45,to:by,_y0:.45,_to0:0,_b:b})
   for(const fx of [-1,1])for(const fz of [-1,1]){
    const p=from(o,fx*(sp.w/2-.25),fz*(sp.d/2-.25))
    solids.push({x:p.x,z:p.z,r:.16,y:by,top:by+sp.h,_y0:0,_h:sp.h,_b:b})
   }
   continue
  }
  if(sp.open){
   const doors=sp.openFront?[{side:'f',at:0,w:sp.w-.5}]:[{side:'f',at:0,w:sp.door}]
   if(b.type==='boathouse')doors.push({side:'b',at:0,w:sp.w-.8})
   const R=room({x:b.x,z:b.z,a,w:sp.w,d:sp.d,y:by+.08,top:sp.h,t:.26,doors})
   floors.push({...R.floor,_y0:.08,_b:b})
   if(!place.floating&&!place.piled)shape.push({...R.cut,_dy:.08-.45,_b:b})
   for(const q of frame(b,sp,buildSeed(b))){
    if(q.h<.32||!b.ruin&&b.type!=='hull'&&!q.stack&&!q.anvil)continue
    solids.push({...block(o,q.x,q.z,q.w,q.d,q.h),a:a+q.a,_y0:.08,_h:q.h,_b:b})
   }
   if(!b.ruin&&b.type!=='hull')for(const sl of R.solids)solids.push({...sl,_y0:.08,_h:sp.h,_b:b})
   if(!(b.ruin>=.4))rooms.push({...R.dark,_y0:R.dark.y0-by,_y1:R.dark.y1-by,_b:b})
   if(b.type==='store'&&!b.ruin){
    solids.push({...block(o,0,sp.d/2-.1,sp.door+.1,.24,sp.h),_y0:0,_h:sp.h,_b:b,lock:b.id})
    const step=from(o,0,sp.d/2+.8)
    marks.push({id:'door.'+b.id,x:step.x,z:step.z,y:by+.08,_y0:.08,_b:b,reach:1.7,label:'Closed until 7 am  ·  Break the door open',force:b.id,when:book=>lockedDoor(book,place.id,b.id)})
   }
   if(sp.porch){
    const pm=from(o,0,sp.d/2+sp.porch/2)
    floors.push({x:pm.x,z:pm.z,a,w:sp.w,d:sp.porch,y:by+.08,_y0:.08,_b:b})
    const st=from(o,0,sp.d/2+sp.porch+.45)
    floors.push({x:st.x,z:st.z,a,w:max(1.6,sp.door+.3),d:.9,y:by+.08,to:by,_y0:.08,_to0:0,_b:b})
   }
  }else{
   solids.push({...block(o,0,0,sp.w+.15,sp.d+.15,sp.h+.2),_y0:0,_h:sp.h+.2,_b:b})
   if(sp.porch){
    const pm=from(o,0,sp.d/2+sp.porch/2)
    floors.push({x:pm.x,z:pm.z,a,w:sp.w,d:sp.porch,y:by+.08,_y0:.08,_b:b})
   }
  }
 }
 for(const wall of place.walls||[])solids.push({...wall,d:.6,y:-2,top:4.6})
 // Props: clearings, walkable jetties & footbridges, modest solids, spatial fire sound.
 for(const pr of props){
  clear.push({x:pr.x,z:pr.z,r:isStop?1.8:2.2,...cover})
  if(pr.type==='fire')sounds.push({key:'fire',x:pr.x,z:pr.z,y:1,r:16,v:.36})
  if(pr.days)continue
  const built=LANDMARKS[pr.custom]
  if(built){
   const o={x:pr.x,z:pr.z,a:pr.a||0}
   for(const [x,z,w,d,top,low=0,turn=0] of built.solids){
    const p=from(o,x,z);solids.push({x:p.x,z:p.z,...(w.r?{r:w.r}:{w,d,a:o.a+turn}),y:low,top,_y0:low,_h:top-low,_on:pr})
   }
   for(const f of built.floors||[])floors.push({...f,...from(o,f.x,f.z),...(f.r?{}:{a:o.a}),_y0:f.y,...(f.to===undefined?{}:{_to0:f.to}),_on:pr})
   continue
  }
  if((pr.type==='jetty'||pr.type==='footbridge')&&Array.isArray(pr.to)){
   const [x1,z1]=pr.to,dx=x1-pr.x,dz=z1-pr.z,L=hypot(dx,dz)||1,a=atan2(dx,dz),w=pr.w||(pr.type==='jetty'?2.2:1.6)
   const mx=(pr.x+x1)/2,mz=(pr.z+z1)/2
   const y=pr.type==='jetty'?.45:0
   floors.push({x:mx,z:mz,a,w,d:L+.4,y,_prop:pr})
   clear.push({x0:pr.x,z0:pr.z,x1,z1,r:w/2+1.2,...cover,path:true})
  }else if(pr.type==='fence'&&Array.isArray(pr.to)){
   const [x1,z1]=pr.to,dx=x1-pr.x,dz=z1-pr.z,L=hypot(dx,dz)||1,a=atan2(dx,dz)
   solids.push({x:(pr.x+x1)/2,z:(pr.z+z1)/2,a,w:.22,d:L,y:0,top:1.15,_prop:pr})
  }else if(pr.type==='well'){
   solids.push({x:pr.x,z:pr.z,r:.85,y:0,top:2.2,_prop:pr})
  }else if(pr.type==='cart'||pr.type==='sledge'){
   solids.push({x:pr.x,z:pr.z,a:pr.a||0,w:1.8,d:2.8,y:0,top:1.3,_prop:pr})
  }else if(pr.type==='woodpile'){
   solids.push({x:pr.x,z:pr.z,a:pr.a||0,w:2.6,d:.95,y:0,top:1.3,_prop:pr})
  }else if(pr.type==='ropewalk'){
   solids.push({x:pr.x,z:pr.z,a:pr.a||0,w:pr.w||7,d:.55,y:0,top:1.4,_prop:pr})
  }else if(pr.type==='still'||pr.type==='harp'||pr.type==='pitchpot'||pr.type==='loom'){
   solids.push({x:pr.x,z:pr.z,a:pr.a||0,w:1.5,d:.8,y:0,top:1.4,_prop:pr})
  }else if(pr.type==='graves'){
   for(const q of graveRow(pr)){
    const pt=from(pr,q.x,q.z)
    clear.push({...pt,r:1.44,...cover})
    solids.push({...pt,a:pr.a||0,w:.72,d:.17,y:0,top:pr.old?.76:1.15,_prop:pr})
   }
  }else if(pr.type==='whitefish'){
   solids.push({x:pr.x,z:pr.z,r:.94,y:0,top:1.43,_prop:pr})
  }else if(pr.type==='stones'){
   solids.push({x:pr.x,z:pr.z,r:1.0,y:0,top:1.1,_prop:pr})
  }
 }
 // Walkable decks (floating barges or fixed water-crib piers, including sloped floors & spiral stairs) and rail coamings.
 if(place.floating||place.decks?.length||place.rails?.length){
  for(const dk of place.decks||[]){
   const f={x:dk.x||0,z:dk.z||0,a:dk.a||0,...(dk.r?{r:dk.r}:{w:dk.w,d:dk.d}),y:dk.y||0,_float:!!place.floating}
   for(const k of ["to","turns","rise","from","hand","hole","arc","stair"])if(dk[k]!==undefined)f[k]=dk[k]
   floors.push(f)
  }
  for(const rl of place.rails||[])solids.push({x:rl.x||0,z:rl.z||0,a:rl.a||0,...(rl.r?{r:rl.r}:{w:rl.w,d:rl.d}),y:rl.y||0,top:rl.top??1.1,_float:!!place.floating})
 }
 // Automatic house yards: lawn clearings, door-to-street paths, fences/hedges, woodpiles, privies, gardens, laundry, tools.
 if(!place.floating&&!(place.decks&&place.decks.length))planYards(place,clear,dirt,solids)
 // Gentle daytime village murmur for populated places (read by src/audioPlaces.js).
 if(!place.ruin&&(place.size==='village'||place.folk.length>=5)){
  sounds.push({key:'crowd',x:0,z:0,y:1.6,r:min(68,(place.r||45)+14),v:place.size==='village'?.22:.14,when:'day'})
 }
 // Finds: once per traveller.
 for(const f of finds){
  marks.push({
   ...(place.id==='shanty-bay'?{when:(_s,_n,w)=>!atHome(w)}:{}),
   id:'find.'+f.id,find:f,x:f.x,z:f.z,y:f.y||0,_y0:f.y||0,_find:f,
   reach:f.reach||2.3,label:f.label,once:f.once===false?false:'player',
   read:typeof f.read==='function'?f.read:[f.label,f.text],
   ...(f.give?{give:f.give}:{}),...(f.keep?{keep:f.keep}:{}),...(f.when?{when:f.when}:{}),...(f.flag?{flag:f.flag}:{}),...(f.heard?{heard:f.heard}:{}),...(f.needs?{needs:f.needs}:{}),...(f.shut?{shut:f.shut}:{}),...(f.take?{take:f.take}:{}),
   empty:f.empty||'Already looked through.',...(place._h&&!place._loaded&&!f.text&&typeof f.read!=='function'?{_slim:true}:{})
  })
 }
 // Expand beasts into individual entries for rendering.
 const settleBeasts=[]
 for(const [bi,bs] of (place.beasts||[]).entries()){
  const n=max(1,bs.n||1)
  for(let k=0;k<n;k++){
   const ang=k*2.39996+bi*1.7,rad=n===1?0:1.1+1.3*(k/n)
   const b={
    kind:bs.kind,x:bs.x+sin(ang)*rad,z:bs.z+cos(ang)*rad,a:bs.a??ang,
    r:bs.r??(bs.kind==='hen'||bs.kind==='duck'||bs.kind==='goose'||bs.kind==='gander'?4.5:bs.kind==='dog'?7:3.5),
    coat:bs.coat,size:bs.size
   }
   if(bs.id!=null)b.id=n===1?bs.id:bs.id+'_'+k
   for(const key of ['name','shy','routine','rosette','graze','y','walk','run','returnAfter'])if(bs[key]!==undefined)b[key]=bs[key]
   settleBeasts.push(b)
  }
 }
 // There is a dog wherever people live, and villages and settled clusters keep
 // backyard hens even if nobody wrote them in.
 const lane=place.paths?.[0]
 if(!place.floating)houseDog(place.size==='village'?'village':placeSize({settle:place}),settleBeasts,lane?(lane[0]+lane[2])*.5:2,lane?(lane[1]+lane[3])*.5:4)
 if(!place.floating&&(place.size==='village'||(place.size==='cluster'&&buildings.length>=3))){
  if(!settleBeasts.some(bs=>bs.kind==='hen')){
   const home=buildings.find(b=>['house','cabin','barn','inn','cookhouse'].includes(b.type))
   if(home){
    const sp=buildingSpec(home),hp=from({x:home.x,z:home.z,a:home.a||0},sp.w/2+1.8,-sp.d*.15)
    for(let hk=0;hk<4;hk++){
     const ang=hk*1.57+.4
     settleBeasts.push({kind:'hen',x:hp.x+sin(ang)*1.2,z:hp.z+cos(ang)*1.2,a:ang,r:4.5})
    }
   }
  }
 }
 const view=max({village:660,cluster:520,camp:380,stop:340}[place.size]||480,place.view||0)
 const site={
  id:place.id,settle:place,seed,build:place.roadside?'roadside':'settle',way:true,
  ...(place.fogOnly?{fogOnly:true}:{}),...(place.crawler?{crawler:place.crawler}:{}),
  ...(place.uncharted?{uncharted:true,secret:true}:{}),
  name:place.name,kind:place.kind,far:place.kind,line:place.text,
  x:place.x,z:place.z,y:place.y??0,yaw:place.yaw||0,c:cos(place.yaw||0),n:sin(place.yaw||0),r:place.r||45,tall,view,
  shape,clear,dirt,floors,solids,rooms,marks,sounds,folk:[],beasts:settleBeasts,...(place.band?{band:place.band}:{}),
  beacon:place.noBeacon?null:place.beacons?.length?place.beacons.map(o=>({...o})):(place.size==='village'||place.size==='cluster'?[(()=>{
   const lm=props.find(pr=>pr.type==='fire'||pr.type==='lantern')||buildings.find(b=>b.type==='inn'||b.type==='store'||b.type==='chapel')||buildings[0]
   return {x:lm?.x||0,z:lm?.z||0,y:lm?.type==='fire'?1.2:2.8,colour:0xffaa55,size:place.size==='village'?2.8:2.0,night:true,far:true}
  })()]:null)
 }
 // People marks: dynamic position from personAt(site, person, time).
 for(const p of people){
  // Computing a day's walks also samples a day's weather. Before the
  // survey arrives this plan would be thrown away on the first seating.
  let mid
  const position=()=>mid??=personAt(site,p,600)
  const talk=buildTalk(place,p)
  marks.push({
   id:p.id,personId:p.id,reach:3.2,
   get x(){return position().x},get z(){return position().z},get y(){return position().y||0},
   seat(){mid=undefined},
   *plan(){
    yield* dayOf(site,p,0,undefined,true)
    position()
   },
   label:'Talk to '+p.name,talk,
   at(time,w){return personAt(site,p,time,undefined,w)},
   when(_book,_night,w){return !personAt(site,p,w?.time??600,undefined,w).hidden}
  })
 }
 // A wild stop leaves only its footpath. A view takes out tall things
 // without turning the flowers under them into a village lawn.
 if(place.wild){site.clear=[];site.dirt=(place.paths||[]).map(p=>[...p])}
 for(const [x,z,width] of place.sight||[])site.clear.push({x0:x,z0:z,x1:0,z1:0,r:width/2,sight:true})
 for(const [x,z,r] of place.bare||[])site.clear.push({x,z,r})
 applySiteReach(site,buildingSpec)
 // A caller can ask for a threshold or deck elevation by id before the
 // first spatial query, including on the very first night after a load.
 if(register&&place.roadside){
  let height=site.y
  Object.defineProperty(site,'y',{enumerable:true,configurable:true,
   get(){site.seat?.();return height},set(y){height=y}})
 }
 if(place.id==='shanty-bay'&&place.ruin)site.survivors=people.filter(p=>!p.taken)
 if(register)seatedSites.push(site)
 return site
}

// Both states use the very same floor plan. The intact walls, roof,
// doorway and stairs are obtained from the ordinary house builder.
const intact=new WeakMap()
export function beforeFire(s){
 if(!s.settle.ruin)return s
 s.seat?.()
 let whole=intact.get(s)
 if(!whole){
  const place=s.settle
  whole=planPlace({...place,ruin:false,buildings:place.buildings.map(b=>({...b,ruin:0,open:true,yard:false})),
   props:place.props.map(p=>({...p})),finds:[]})
  whole.index=s.index
  intact.set(s,whole)
 }
 if(!whole._ground||whole.survey!==s._ground){
  seatSite(whole,groundBase)
  whole.survey=s._ground
 }
 return whole
}

// Seat every settlement and its buildings onto the real terrain height.
// Called once by shared/atlas.js decodeAtlas before country.settle.
let baseGround=null
export const groundBase=(x,z)=>baseGround?baseGround(x,z):0

// Seat one settlement site onto real terrain height.
export function seatSite(s,baseHeight){
 const c=cos(s.yaw||0),n=sin(s.yaw||0)
 const world=(x,z)=>[s.x+c*x+n*z,s.z-n*x+c*z]
 if(s.settle.floating){
  s.y=s.settle.y??.45
  s._ground=()=>0
  for(const b of s.settle.buildings||[]){b._y=b.y??0;if(b._src)b._src._y=b._y}
 }else if(s.settle.on==="water"&&s.settle.decks?.length){
  // Fixed open-water crib/shoal piers stay anchored at lake level; residents and
  // marks follow the primary deck plane (including tilted floors).
  s.y=s.settle.y??0
  s._ground=(x,z)=>{
   let best=-Infinity
   for(const f of s.floors){
    if(f.turns||f.y>(s.settle.walkHeight??4.5))continue
    if(f.r){
     const d=hypot(x-f.x,z-f.z)
     if(d<=f.r&&d>=(f.hole||0)&&f.y>best)best=f.y
    }else{
     const cf=f.a?cos(f.a):1,sf=f.a?sin(f.a):0,dx=x-f.x,dz=z-f.z
     const u=cf*dx-sf*dz,v=sf*dx+cf*dz
     if(abs(u)<=f.w/2&&abs(v)<=f.d/2){
      const h=f.to===undefined?f.y:f.y+(f.to-f.y)*(v/f.d+.5)
      if(h>best)best=h
     }
    }
   }
   return best>-Infinity?best:s.settle.piled?baseHeight(...world(x,z))-s.y:0
  }
  for(const b of s.settle.buildings||[]){b._y=b.y??0;if(b._src)b._src._y=b._y}
 }else{
  if(s.settle.y==null)s.y=baseHeight(s.x,s.z)
  else s.y=s.settle.y
  s._ground=(x,z)=>{const [wx,wz]=world(x,z);return baseHeight(wx,wz)-s.y}
  const pad=s.settle.pad
  if(pad){
   const ground=s._ground
   s._ground=(x,z)=>abs(x-pad.x)<pad.w/2&&abs(z-pad.z)<pad.d/2?0:ground(x,z)
  }
  for(const b of s.settle.buildings||[]){
   if(b.y!=null){b._y=b.y;continue}
   const sp=buildingSpec(b),[wx,wz]=world(b.x,b.z)
   const h=baseHeight(wx,wz)
   // The survey puts some shore villages on the low flats. Their houses stand
   // on a few inches of fill there, clear of the spring water.
   b._y=max(sp.shore?.4:.65,h)-s.y
   if(b._src)b._src._y=b._y
  }
 }
 for(const sh of s.shape)if(sh._b)sh.y=s.y+(sh._b._y||0)+(sh._dy??-.02)
 // The ground was levelled for one house after another, and the last of them
 // had its way with the floors of its neighbours. Where two of them disagree,
 // each keeps what is under its own roof, and the step lies between them.
 for(let i=s.shape.length;i--;)if(s.shape[i]._own)s.shape.splice(i,1)
 const pads=s.shape.filter(o=>o._b&&!o.room)
 if(!s.settle.floating)for(const b of s.settle.buildings||[]){
  const sp=buildingSpec(b),y=b._y||0;if(sp.tower)continue
  const r=hypot(sp.w,sp.d)/2
  if(!sp.shore&&!pads.some(o=>o._b!==b&&abs((o._b._y||0)-y)>.05&&hypot(max(0,abs(b.x-o.x)-o.w/2),max(0,abs(b.z-o.z)-o.d/2))<r+o.fall))continue
  s.shape.push({x:b.x,z:b.z,w:sp.w+.5,d:sp.d+.5,turn:[cos(b.a||0),sin(b.a||0)],y:s.y+y-.05,fall:1.3,_own:true,...(sp.shore?{mode:'cut'}:{})})
 }
 // Include the full blend beyond a rotated corner. Recompute on resurvey.
 s.shapeEdge=max(0,...s.shape.map(o=>hypot(o.x,o.z)+(o.ring?o.ring+o.t/2+o.out:o.w?hypot(o.w,o.d)/2+(o.fall||4):o.r+(o.fall||0))))
 for(const f of s.floors){
  if(f._b){
   const by=f._b._y||0
   f.y=by+(f._y0||0)
   if(f._to0!==undefined)f.to=by+f._to0
  }else if(f._on){
   const h=s._ground(f._on.x,f._on.z);f.y=h+f._y0;if(f._to0!==undefined)f.to=h+f._to0
  }else if(f._prop){
   const pr=f._prop,[x1,z1]=pr.to
   const h0=s._ground(pr.x,pr.z),h1=s._ground(x1,z1)
   if(pr.type==='jetty'){
    const jy=max(.45-s.y,h0-.05)
    f.y=jy;pr._y=jy
   }else{
    f.y=max(h0,h1)+.15;pr._y=f.y
   }
  }
 }
 for(const sl of s.solids){
  if(sl._b){const by=sl._b._y||0;sl.y=by+(sl._y0||0);sl.top=sl.y+(sl._h||3)}
  else if(sl._on){sl.y=s._ground(sl._on.x,sl._on.z)+sl._y0;sl.top=sl.y+sl._h}
  else if(sl._prop){
   const pr=sl._prop,py=s._ground(sl.x,sl.z),h=sl._h??((sl.top-sl.y)||1.2)
   sl._h=h;sl.y=py;sl.top=py+h
   // Park across the contour so the wheels touch and the shafts point
   // downhill. Turn the solid with the cart, leaving the survey alone.
   if(pr.type==='cart'){
    const original=pr._heading??=pr.a||0
    let best=Infinity
    for(let i=0;i<48;i++){
     const a=original+i*PI/24
     const at=(u,v)=>s._ground(pr.x+cos(a)*u+sin(a)*v,pr.z-sin(a)*u+cos(a)*v)
     const gap=abs(at(.82,0)-at(-.82,0))
     if(!i&&gap<.12){sl.a=pr.a=original;break}
     const cost=gap+max(0,at(0,2.45)-py-.36)+max(0,at(0,-1.1)-py-.56)+.002*min(i,48-i)
     if(cost<best){best=cost;sl.a=pr.a=a}
    }
   }
  }
 }
 for(const rm of s.rooms)if(rm._b){const by=rm._b._y||0;rm.y0=by+rm._y0;rm.y1=by+rm._y1}
 for(const m of s.marks){
  if(m._b){m.y=(m._b._y||0)+(m._y0||0);if(m.go&&m.go._b)m.go.y=(m.go._b._y||0)+(m.go._y0||0)}
  else if(m._find){
   // A find rests on its support, even over deep water or sloping ground.
   const {level,on}=m._find
   if(level!=null){m.y=level-s.y;continue}
   const prop=on&&s.settle.props?.find(q=>q.id===on)
   if(prop){m.y=(prop._y??s._ground(prop.x,prop.z))+m._y0;continue}
   const host=(s.settle.buildings||[]).find(b=>{
    const sp=buildingSpec(b),dx=m.x-b.x,dz=m.z-b.z,ca=cos(b.a||0),sa=sin(b.a||0)
    return abs(ca*dx-sa*dz)<sp.w/2&&abs(sa*dx+ca*dz)<sp.d/2
   })
   m.y=(host?(host._y||0)+.08:s._ground(m.x,m.z))+(m._y0||0)
  }else if(m.personId)m.seat()
 }
}

export function* seatSteps(baseHeight,changed){
 baseGround=baseHeight
 for(const s of seatedSites)if(!changed||changed(s)){
  // Move the whole village in one turn. A day's walk can take longer
  // than all the houses, so give the survey queue each leg separately.
  // Until then the position getters can plan a walk on first use.
  // A distant stop must not open a laser sheet (or plan the whole
  // village's day) at startup. Survey changes still refit nearby houses.
  if(s.settle.roadside&&!changed){
   s.seat=()=>{s.seat=null;seatSite(s,baseHeight)}
   continue
  }
  s.seat=null
  seatSite(s,baseHeight)
  yield
  if(!s.settle.roadside)for(const m of s.marks)if(m.personId){yield* m.plan();yield}
 }
}
export function seatSettle(baseHeight,changed){
 const steps=seatSteps(baseHeight,changed)
 while(!steps.next().done){}
}
