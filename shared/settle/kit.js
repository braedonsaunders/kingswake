// Turns a region settlement entry into a shared site plan: ground pads,
// rooms, floors, walls, marks, finds, beasts and people through the day.
// Both server and renderer read this same plan.
import {room,block,from} from '../plan.js'
import {cargoNames} from '../goods.js'
import {seasonAt} from '../season.js'
import {weatherAt} from '../skies.js'
import {isNight} from '../talk.js'
import {streetTime,stopped} from '../rounds.js'

const {sin,cos,hypot,atan2,min,max,abs,floor,PI}=Math

// Bounds by region x (east is +x).
export const REGION_BOUNDS={
 farWest:[-Infinity,-24000],
 west:[-24000,-11000],
 middle:[-11000,8000],
 east:[8000,26000],
 farEast:[26000,Infinity]
}

// Default dimensions (metres, +Z front) for every building type in the contract.
export const BUILDINGS={
 cabin:{w:6.2,d:5.0,h:2.5,ridge:1.8,door:1.4,porch:1.4},
 house:{w:8.0,d:6.2,h:2.8,ridge:2.4,door:1.4,porch:1.6},
 store:{w:8.4,d:7.0,h:3.1,ridge:2.2,door:1.7,porch:1.8},
 chapel:{w:7.2,d:10.4,h:3.6,ridge:3.2,door:1.7,porch:1.2},
 school:{w:7.4,d:9.2,h:3.2,ridge:2.5,door:1.6,porch:1.3},
 smithy:{w:7.6,d:6.2,h:3.0,ridge:2.0,door:2.3,porch:0},
 barn:{w:11.0,d:8.4,h:3.6,ridge:3.4,door:2.8,porch:0},
 stable:{w:9.6,d:7.2,h:3.2,ridge:2.6,door:2.4,porch:0},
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
 'canoe','rowboat','nets','fishrack','fire','woodpile','sawhorse','well','garden','fence','cart',
 'sledge','barrels','crates','trough','hitch','bench','table','washing','sign','lantern','grindstone',
 'stump','beehives','scarecrow','swing','pump','flag','jetty','footbridge','stones','raft','trap',
 'hides','kettle','still','telescope','easel','piano'
])

export const BEAST_KINDS=new Set(['horse','ox','cow','sheep','goat','pig','hen','duck','dog','cat'])
export const PLACE_SIZES=new Set(['village','cluster','camp','stop'])
export const PLACE_ONS=new Set(['shore','road','bush','island','river'])
export const JOB_KINDS=new Set(['delivery','hunt','mystery','rescue','race','build','bandits','escort','collection','wager'])
export const STEP_DOS=new Set(['find','ask','bring','carry','hunt','clear','escort','reach','mend','choose'])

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
  open:b.open??!!base.openDefault
 }
}

const seedOf=str=>Array.from(String(str||'')).reduce((n,c)=>(n*31+c.charCodeAt(0))%65521,7)
const dyes=[0x79423a,0x315f65,0x975729,0x3a5844,0x654560,0x405877,0x88492c,0x5a4c3b]
const goodLabel=k=>k==='gold'?'crowns':(cargoNames[k]||k)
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
 if(/store|shop|trad|post|agent|clerk|station|telegraph|teach|preach/.test(t))return old?'elder':/store|trad/.test(t)?'merchant':'clerk'
 if(/fish|boat|ferry|sail|pilot|guide/.test(t))return 'sailor'
 if(/hunt|trap|scout|lookout|ranger/.test(t))return 'archer'
 if(/rail|dock|team|drover|carter|farm/.test(t))return 'docker'
 return old?'elder':'rover'
}

// Map a free-text daily activity into a figure pose or src/errands.js act.
export function poseOf(act=''){
 const s=String(act||'').toLowerCase()
 if(!s)return undefined
 if(/chop|split|axe|log|fell|firewood/.test(s))return 'chop'
 if(/hammer|smith|forge|anvil|shoe|nail|build|carp|coop|wright|caulk/.test(s))return 'hammer'
 if(/saw|plank|board|lumber/.test(s))return 'saw'
 if(/dig|ditch|grave|spade|shovel/.test(s))return 'dig'
 if(/hoe|garden|weed|plant|turnip|potato|patch/.test(s))return 'hoe'
 if(/reap|hay|scythe|mow|harvest/.test(s))return 'reap'
 if(/sweep|clean|broom/.test(s))return 'sweep'
 if(/stir|cook|boil|brew|kettle|soup|syrup|sap|sugar|bake/.test(s))return 'stir'
 if(/well|water|bucket|pump|wash|draw/.test(s))return 'draw'
 if(/fish|angle|cast|rod/.test(s))return 'angle'
 if(/peg|laundry|washing|hang/.test(s))return 'peg'
 if(/fiddle|violin/.test(s))return 'fiddle'
 if(/lute|guitar|banjo/.test(s))return 'lute'
 if(/sing|hymn|choir/.test(s))return 'sing'
 if(/read|write|tally|keep|book|teach|letter|ledger|telegraph|post|count|clerk/.test(s))return 'read'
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
 if(p==='fiddle')return 'fiddle'
 if(p==='lute')return 'lute'
 if(p==='peg')return 'handbasket'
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
function houseBoxes(site){
 return site._boxes??=(site.settle?.buildings||[]).map(b=>({b,sp:buildingSpec(b)})).filter(o=>!o.sp.shore&&!o.sp.tower).map(({b,sp})=>{
  const c=cos(b.a||0),n=sin(b.a||0),porch=sp.porch||0
  return {id:b.id,x:b.x+n*porch/2,z:b.z+c*porch/2,c,n,w:sp.w/2,d:(sp.d+porch)/2,front:sp.d/2+porch/2+1.05}
 })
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
export function routePoints(site,a,b){
 const cache=site._ways??=new Map(),key=a.x+','+a.z+','+b.x+','+b.z
 let way=cache.get(key)
 if(!way){
  if(cache.size>600)cache.clear()
  const door=q=>{const o=houseBoxes(site).find(o=>within(o,q.x,q.z,-.05));return o&&{o,x:o.x+o.n*o.front,z:o.z+o.c*o.front}}
  const out=door(a),into=door(b)
  if(out&&into&&out.o===into.o)way=[[a.x,a.z],[b.x,b.z]]
  else{
   const s=out||a,t=into||b
   way=alongPaths(site,s,t)
   if(way.some((p,i)=>i&&!openWay(site,way[i-1][0],way[i-1][1],p[0],p[1]))){
    const round=openWay(site,s.x,s.z,t.x,t.z)?[]:roundabout(site,s.x,s.z,t.x,t.z)
    if(round)way=[[s.x,s.z],...round,[t.x,t.z]]
   }
   if(out)way=[[a.x,a.z],...way]
   if(into)way=[...way,[b.x,b.z]]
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
   return {x:pts[i-1][0]+dx*u,z:pts[i-1][1]+dz*u,a:atan2(dx,dz),len}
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
function tightenPlan(place){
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
  if(pr.type==='jetty'||pr.type==='footbridge')return {...pr}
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
 return {...place,buildings:newB,props:newProps,finds:newFinds,beasts:newBeasts,paths:newPaths,people:newPeople,_tightened:k}
}

// Compute deterministic outdoor street & pair-chat spots along a settlement's main paths.
function streetSpots(site){
 if(site._streetSpots)return site._streetSpots
 const place=site.settle,paths=place.paths||[],buildings=place.buildings||[]
 const boxes=buildings.map(b=>{const sp=buildingSpec(b);return {x:b.x,z:b.z,a:b.a||0,w:sp.w+2.2,d:sp.d+2.2+(sp.porch||0)}})
 const clearSpot=(x,z)=>!boxes.some(o=>bldgOverlap(o,{x,z,a:0,w:1.2,d:1.2},0))&&hypot(x,z)<(place.r||45)-3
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
 const r=place.r||45
 const boxes=buildings.map(b=>{const sp=buildingSpec(b);return {b,sp,x:b.x,z:b.z,a:b.a||0,w:sp.w,d:sp.d+(sp.porch||0)}})
 for(const [x0,z0,x1,z1,hw] of paths){
  clear.push({x0,z0,x1,z1,r:hw+2.8,lawn:true,path:true})
 }
 if(paths.length){
  const p0=paths[0],farEnd=hypot(p0[0],p0[1])>hypot(p0[2],p0[3])?[p0[0],p0[1]]:[p0[2],p0[3]]
  for(const lm of [...buildings.filter(b=>b.custom||['chapel','bandstand','mill','lookout'].includes(b.type)),...props.filter(pr=>pr.custom)]){
   clear.push({x0:farEnd[0],z0:farEnd[1],x1:lm.x,z1:lm.z,r:4.2,lawn:true})
  }
 }
 const doorPaths=[]
 const DOMESTIC=new Set(['house','cabin','hut','bunkhouse','cookhouse','inn'])
 const NO_FENCE=new Set(['tent','bigtent','leanto','bandstand','lookout','boathouse','netshed','privy','cellar'])
 const YARD_CIVIC=new Set(['store','school','chapel','station','depot'])
 const YARD_FARM=new Set(['barn','stable','henhouse'])
 for(const entry of boxes){
  const {b,sp}=entry,a=b.a||0,o={x:b.x,z:b.z,a}
  const ca=cos(a),sa=sin(a)
  const bSeed=seedOf(place.id+'.'+b.id+'.yard')
  const rng=(k)=>{const v=sin(bSeed*17.3+k*91.7)*43758.5453;return v-floor(v)}
  const doorOut=from(o,0,sp.d/2+sp.porch+.45)
  const apronL=from(o,-.7,sp.d/2+sp.porch+.8),apronR=from(o,.7,sp.d/2+sp.porch+.8)
  dirt.push([apronL.x,apronL.z,apronR.x,apronR.z,1.35])
  if(paths.length){
   let best=null
   for(const [x0,z0,x1,z1] of paths){
    const c=segClosest(doorOut.x,doorOut.z,x0,z0,x1,z1)
    if(!best||c.d<best.d)best=c
   }
   if(best&&best.d>1.0&&best.d<26){
    dirt.push([doorOut.x,doorOut.z,best.x,best.z,.9])
    clear.push({x0:doorOut.x,z0:doorOut.z,x1:best.x,z1:best.z,r:1.7,lawn:true,path:true})
    doorPaths.push([doorOut.x,doorOut.z,best.x,best.z,1.1])
   }
  }
  if(NO_FENCE.has(b.type)||sp.shore){
   clear.push({x:b.x,z:b.z,a,w:sp.w+5.5,d:sp.d+5.5+(sp.porch||0),lawn:true})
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
  clear.push({x:yc.x,z:yc.z,a,w:yw+1.8,d:yd+1.8,lawn:true})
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
   left,right,back,front,style,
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
    if(spotFree(sx,sz,.72)){yard.shrubs.push({x:sx,z:sz,r:.68+rng(21+side)*.22});claim(sx,sz,.72)}
    if(yard.shrubs.length>=2)break
   }
   if(!yard.shrubs.length){
    for(const side of [-1,1]){
     const sx=side*(sp.w/2+.75),sz2=sp.d*.32
     if(spotFree(sx,sz2,.7)){yard.shrubs.push({x:sx,z:sz2,r:.72});claim(sx,sz2,.7);break}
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

// Deterministic slot among everyone sharing the same station at this hour.
function stationSlot(place,person,key,hour){
 const people=place?.people||[]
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

// Resolve a station target (building id, prop id, 'home', or [x,z]) in local coords.
function stationSpot(site,person,target,hour,wet){
 const place=site.settle,buildings=place.buildings||[],props=place.props||[]
 if(Array.isArray(target)){
  const [x,z]=target,{slot,count}=stationSlot(place,person,x+','+z,hour)
  if(count>1){
   const ang=slot/count*PI*2,px=x+sin(ang)*.95,pz=z+cos(ang)*.95
   return {x:px,z:pz,y:site._ground?.(px,pz)??0,a:ang+PI,indoors:false,hidden:false}
  }
  return {x,z,y:site._ground?.(x,z)??0,a:0,indoors:false,hidden:false}
 }
 const id=target==='home'?person.home:target
 const b=buildings.find(o=>o.id===id)
 if(b){
  const sp=buildingSpec(b),by=b._y||0,a=b.a||0
  const sleeping=(target==='home'||id===person.home)&&(hour>=21||hour<5.5)
  if(sp.open&&!sp.tower){
   // Spread multiple people inside an open building by active slot so nobody stacks.
   const {slot,count}=stationSlot(place,person,id,hour)
   const keeper=!!(person.trade&&typeof person.trade==='object')&&person.home===b.id
   const cols=max(2,min(3,count)),rows=max(1,Math.ceil(count/cols))
   const col=slot%cols,row=floor(slot/cols)
   const sx=keeper&&count===1?0:(col-(cols-1)/2)*min(1.5,sp.w*.55/max(1,cols-1))
   const sz=keeper?(b.type==='store'?-sp.d*.28:-sp.d*.18):(rows===1?.15*sp.d:(row/(rows-1)-.5)*min(2.2,sp.d*.45))
   const p=from({x:b.x,z:b.z,a},sx,sz)
   return {x:p.x,z:p.z,y:by+(sp.pavilion?.45:.08),a,indoors:!sp.pavilion,elevated:true,hidden:false,building:b.id}
  }
  const {slot,count}=stationSlot(place,person,id,hour)
  const sx=count>1?(slot-(count-1)/2)*min(1.15,max(.8,sp.w*.6/(count-1))):0
  const doorAt=from({x:b.x,z:b.z,a},sx,sp.d/2+sp.porch+1.15)
  if(sleeping||wet&&target==='home'){
   return {x:doorAt.x,z:doorAt.z,y:site._ground?.(doorAt.x,doorAt.z)??by,a,indoors:true,hidden:true,building:b.id}
  }
  // Closed building during the day: stand just outside the front door.
  return {x:doorAt.x,z:doorAt.z,y:site._ground?.(doorAt.x,doorAt.z)??by,a,indoors:false,hidden:false,building:b.id}
 }
 const pr=props.find(o=>o.id===id)
 if(pr){
  const a=pr.a||0,{slot,count}=stationSlot(place,person,id,hour)
  if(pr.type==='jetty'&&Array.isArray(pr.to)){
   const u=count===1?.5:.28+.44*(slot/(count-1))
   const mx=pr.x+(pr.to[0]-pr.x)*u,mz=pr.z+(pr.to[1]-pr.z)*u
   return {x:mx,z:mz,y:pr._y??.45,a:atan2(pr.to[0]-pr.x,pr.to[1]-pr.z),indoors:false,elevated:true,hidden:false}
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
 const open=(site.settle?.buildings||[]).find(b=>{const sp=buildingSpec(b);return sp.open&&!sp.pavilion&&!sp.tower})
 return open?open.id:null
}

// What somebody means to do at this hour, and the spot where it is done.
function intention(site,person,hour,wet){
 const day=person.day
 if(!day?.length)return {spot:stationSpot(site,person,'home',hour,wet),act:'',pose:undefined,tool:null,shelter:false}
 const sorted=[...day].sort((a,b)=>a[0]-b[0])
 let idx=sorted.length-1
 for(let i=0;i<sorted.length;i++)if(sorted[i][0]<=hour)idx=i
 const [,target,act='']=sorted[idx]
 // Shelter indoors during rain/storm if scheduled outdoors.
 const rawSpot=stationSpot(site,person,target,hour,false)
 // Guarantee ~1/3 of residents are outdoors on the main street / in talking pairs by day.
 let streetPick=null
 const folk=site.settle?.people||[]
 if(!wet&&hour>=7&&hour<19&&folk.length>=3&&rawSpot.indoors&&!(person.trade&&typeof person.trade==='object')){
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
    else if(!(fp.trade&&typeof fp.trade==='object'))eligible.push(fp)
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
 const spot=streetPick||(shelter?stationSpot(site,person,shelterId,hour,true):stationSpot(site,person,target,hour,wet))
 const baseAct=streetPick?streetPick.act:(shelter?'shelters from the storm':act)
 const pose=streetPick?streetPick.pose:(shelter?'sit':poseOf(baseAct))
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
function dayOf(site,person,n,weather){
 const start=n*2400+dawn,given=weather&&((weather.rain||0)>.45||(weather.storm||0)>.55)
 const book=site._days&&site._days.ground===site._ground?site._days:site._days={ground:site._ground,plans:new Map(),wet:new Map()}
 const key=person.id+'|'+n+(weather?given?'|w':'|d':'')
 const kept=book.plans.get(key)
 if(kept)return kept
 if(book.plans.size>240){book.plans.clear();book.wet.clear()}
 if(!weather&&!book.wet.has(n))book.wet.set(n,wetSpells(site,start))
 const spells=weather?[[start,given]]:book.wet.get(n),wetAt=t=>{let w=spells[0][1];for(const [at,v] of spells)if(at<=t+.001)w=v;return w}
 const turns=new Set([5.5,7,19,21]);for(let h=4;h<27;h+=2)turns.add(h%24)
 for(const o of site.settle?.people||[])for(const d of o.day||[])turns.add(d[0])
 const times=[...[...turns].map(h=>start+((h-3+24)%24)*100),...spells.map(o=>o[0])].filter(t=>t>start).sort((a,b)=>a-b)
 const sudden=new Set(spells.map(o=>o[0]))
 const mean=t=>intention(site,person,hourOf(t+.02),wetAt(t)),sign=o=>[o.spot.x.toFixed(2),o.spot.z.toFixed(2),!!o.spot.hidden,o.act,o.shelter].join()
 let to=mean(start),mark=sign(to)
 const legs=[{t:start,way:[[to.spot.x,to.spot.z],[to.spot.x,to.spot.z]],len:0,speed:1,to,arrive:start}]
 for(const t of times){
  const next=mean(t),m=sign(next)
  if(m===mark)continue
  // The hour strikes for all of them, but one still has a button to do up and
  // another a word to finish. Rain hurries them.
  const last=legs[legs.length-1],go=max(last.t+.5,t+seedOf(person.id+'|'+Math.round(t-start))%(sudden.has(t)?6:64))
  const at=legAt(site,person,last,go),way=routePoints(site,{x:at.x,z:at.z},next.spot)
  let len=0;for(let i=1;i<way.length;i++)len+=hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1])
  const speed=next.shelter?2.1:1.22
  if(len<.3)len=0
  legs.push({t:go,way,len,speed,to:next,arrive:go+len/speed});mark=m
 }
 book.plans.set(key,legs)
 return legs
}

// How far they have got with it, and once there, what they are doing.
function legAt(site,person,leg,time){
 const hour=hourOf(time),night=hour>=21||hour<5.5,{spot,act,pose,tool,shelter}=leg.to
 const ground=(x,z)=>site._ground?.(x,z)??spot.y
 if(time<leg.arrive){
  const step=samplePolyline(leg.way,(time-leg.t)*leg.speed)
  return {x:step.x,z:step.z,y:ground(step.x,step.z),a:step.a,indoors:false,hidden:false,moving:true,building:spot.building,act:'walking',pose:undefined,tool:night?'lantern':null}
 }
 // Outdoor folk take a turn along the nearest path now and then, so a village
 // is lived in between the hours too.
 if(person.day?.length&&!shelter&&!spot.indoors&&!spot.hidden&&!spot.pair&&!['sit','fiddle','lute','sing','read','angle'].includes(pose)){
  const g=pathGraph(site),near=g.nodes.length>=2?nearestPathNode(g,spot.x,spot.z):null
  if(near&&near.d<11&&g.edges[near.i].length){
   const seed=seedOf((site.id||'')+'.'+person.id),period=58+(seed%19),since=time-leg.arrive-9-(seed%23)
   const edge=g.edges[near.i][seed%g.edges[near.i].length],a=g.nodes[near.i],b=g.nodes[edge[0]],dx=b[0]-a[0],dz=b[1]-a[1],L=hypot(dx,dz)
   const reach=min(L,5.5+(seed%4)),goal={x:a[0]+dx/L*reach,z:a[1]+dz/L*reach}
   // Paths are drawn from house to house. A stroll stays out of doors.
   if(L>2&&since>0&&!houseBoxes(site).some(o=>within(o,goal.x,goal.z,.3))){
    const phase=since%period
    const way=routePoints(site,spot,goal);let len=0;for(let i=1;i<way.length;i++)len+=hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1])
    const walk=len/1.15,pause=3.2
    if(len>1.8&&len<16&&phase<walk*2+pause){
     const back=phase>=walk+pause,still=!back&&phase>=walk
     const step=samplePolyline(way,back?len-(phase-walk-pause)*1.15:min(len,phase*1.15)),y=ground(step.x,step.z)
     if(still)return {x:step.x,z:step.z,y,a:step.a,indoors:false,hidden:false,moving:false,building:spot.building,act,pose:'gaze',tool}
     return {x:step.x,z:step.z,y,a:step.a+(back?PI:0),indoors:false,hidden:false,moving:true,building:spot.building,act:'errand',pose:undefined,tool:night?'lantern':null}
    }
   }
  }
 }
 return {...spot,moving:false,act,pose,tool}
}

// Where a villager is right now.
export function personAt(site,person,time=600,weather){
 const legs=dayOf(site,person,floor((time-dawn)/2400),weather)
 let leg=legs[0];for(const o of legs)if(o.t<=time)leg=o;else break
 return legAt(site,person,leg,time)
}

// Build a shared/talk.js conversation tree from a person's lines and trade.
export function buildTalk(place,person){
 const occ0=person.craft||person.role||(typeof person.trade==='string'?person.trade:'')
 if(place._h&&!place._loaded&&!person.lines)return {name:person.name+(occ0?', '+occ0:''),voice:person.name,nodes:{},_slim:true}
 const L=person.lines||{},met='met.'+place.id+'.'+person.id
 const pick=a=>Array.isArray(a)?a[0]:a
 const hello=pick(L.hello)||'Good day.'
 const choices=[]
 if(L.about?.length)choices.push({say:'Tell me about '+place.name+'.',to:'about0',flag:met})
 if(L.trouble?.length)choices.push({say:'Any trouble hereabouts?',to:'trouble0',flag:met})
 const trade=person.trade&&typeof person.trade==='object'?person.trade:null
 if(trade?.sells){
  for(const [k,price] of Object.entries(trade.sells)){
   if(price>0)choices.push({say:'Buy '+goodLabel(k)+' ('+price+' crowns)',cost:{gold:price},give:{[k]:1},sound:'coin',flag:met,to:'bought'})
  }
 }
 if(trade?.buys){
  for(const [k,price] of Object.entries(trade.buys)){
   if(price>0)choices.push({say:'Sell '+goodLabel(k)+' (+'+price+' crowns)',cost:{[k]:1},give:{gold:price},sound:'coin',flag:met,to:'sold'})
  }
 }
 const homeB=(place.buildings||[]).find(b=>b.id===person.home)
 const occ=person.craft||person.role||(typeof person.trade==='string'?person.trade:'')
 if(homeB?.type==='inn'||/\binn/i.test(occ)){
  choices.push({say:'Take a bed until morning.',bed:true,flag:met,leave:true})
 }
 choices.push({say:'Good day to you.',flag:met,leave:true})
 const nodes={}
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
 nodes.bought={text:'“There you are. Fair weight.”',line:'There you are. Fair weight.',choices}
 nodes.sold={text:'“I can use that. Here is your coin.”',line:'I can use that. Here is your coin.',choices}
 return {name:person.name+(occ?', '+occ:''),voice:person.name,nodes}
}

// Live folk list for shared/sitePeople.js and src/settle/life.js.
export function settlePeople(site,ground,time=600,weather,law){
 const place=site.settle
 if(!place?.people?.length)return []
 const out=[]
 for(const p of place.people){
  const key=site.id+'.'+p.id
  const at=personAt(site,p,law?streetTime(law,key,time):time,weather)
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
export function planPlace(rawPlace,{register=false}={}) {
 const place=tightenPlan(rawPlace)
 const seed=seedOf(place.id),buildings=place.buildings||[],props=place.props||[],people=place.people||[],finds=place.finds||[]
 const shape=[],clear=[],floors=[],solids=[],rooms=[],marks=[],sounds=[],dirt=(place.paths||[]).map(p=>[...p])
 let tall=5
 // Keep trees out of the heart of a settlement while leaving grass.
 clear.push({x:0,z:0,r:min(place.r||45,14),lawn:true})
 // Buildings: pads, rooms/solids, porches, lookout decks.
 for(const b of buildings){
  const sp=buildingSpec(b),a=b.a||0,by=b.y||0,o={x:b.x,z:b.z,a,y:by}
  tall=max(tall,sp.h+sp.ridge+1.5)
  if(!sp.shore){
   shape.push({x:b.x,z:b.z,w:sp.w+2.4,d:sp.d+2.4+(sp.porch||0),y:(place.y??0)+by,fall:3.4,_b:b})
  }
  clear.push({x:b.x,z:b.z,w:sp.w+4,d:sp.d+4+(sp.porch||0),lawn:true})
  clear.push({x:b.x,z:b.z,w:sp.w+1.6,d:sp.d+1.6})
  // Also keep trees back from the front doorway.
  const front=from(o,0,sp.d/2+sp.porch+2)
  clear.push({x:front.x,z:front.z,r:3.2,lawn:true})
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
   for(const sl of R.solids)solids.push({...sl,_y0:.08,_h:sp.h,_b:b})
   rooms.push({...R.dark,_y0:R.dark.y0-by,_y1:R.dark.y1-by,_b:b})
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
 // Props: clearings, walkable jetties & footbridges, modest solids, spatial fire sound.
 for(const pr of props){
  clear.push({x:pr.x,z:pr.z,r:2.2,lawn:true})
  if(pr.type==='fire')sounds.push({key:'fire',x:pr.x,z:pr.z,y:1,r:16,v:.36})
  if((pr.type==='jetty'||pr.type==='footbridge')&&Array.isArray(pr.to)){
   const [x1,z1]=pr.to,dx=x1-pr.x,dz=z1-pr.z,L=hypot(dx,dz)||1,a=atan2(dx,dz),w=pr.w||(pr.type==='jetty'?2.2:1.6)
   const mx=(pr.x+x1)/2,mz=(pr.z+z1)/2
   const y=pr.type==='jetty'?.45:0
   floors.push({x:mx,z:mz,a,w,d:L+.4,y,_prop:pr})
   clear.push({x0:pr.x,z0:pr.z,x1,z1,r:w/2+1.2,lawn:true,path:true})
  }else if(pr.type==='fence'&&Array.isArray(pr.to)){
   const [x1,z1]=pr.to,dx=x1-pr.x,dz=z1-pr.z,L=hypot(dx,dz)||1,a=atan2(dx,dz)
   solids.push({x:(pr.x+x1)/2,z:(pr.z+z1)/2,a,w:.22,d:L,y:0,top:1.15,_prop:pr})
  }else if(pr.type==='well'){
   solids.push({x:pr.x,z:pr.z,r:.85,y:0,top:2.2,_prop:pr})
  }else if(pr.type==='cart'||pr.type==='sledge'){
   solids.push({x:pr.x,z:pr.z,a:pr.a||0,w:1.8,d:2.8,y:0,top:1.3,_prop:pr})
  }else if(pr.type==='woodpile'){
   solids.push({x:pr.x,z:pr.z,a:pr.a||0,w:2.6,d:.95,y:0,top:1.3,_prop:pr})
  }else if(pr.type==='still'||pr.type==='piano'){
   solids.push({x:pr.x,z:pr.z,a:pr.a||0,w:1.5,d:.8,y:0,top:1.4,_prop:pr})
  }else if(pr.type==='stones'){
   solids.push({x:pr.x,z:pr.z,r:1.0,y:0,top:1.1,_prop:pr})
  }
 }
 // Automatic house yards: lawn clearings, door-to-street paths, fences/hedges, woodpiles, privies, gardens, laundry, tools.
 planYards(place,clear,dirt,solids)
 // Gentle daytime village murmur for populated places (read by src/audioPlaces.js).
 if(place.size==='village'||people.length>=5){
  sounds.push({key:'crowd',x:0,z:0,y:1.6,r:min(68,(place.r||45)+14),v:place.size==='village'?.22:.14,when:'day'})
 }
 // Finds: once per traveller.
 for(const f of finds){
  marks.push({
   id:'find.'+f.id,find:f,x:f.x,z:f.z,y:f.y||0,_y0:f.y||0,_find:f,
   reach:2.3,label:f.label,once:'player',read:[f.label,f.text],give:f.give,empty:'Already looked through.',...(place._h&&!place._loaded&&!f.text?{_slim:true}:{})
  })
 }
 // Expand beasts into individual entries for rendering.
 const settleBeasts=[]
 for(const [bi,bs] of (place.beasts||[]).entries()){
  const n=max(1,bs.n||1)
  for(let k=0;k<n;k++){
   const ang=k*2.39996+bi*1.7,rad=n===1?0:1.1+1.3*(k/n)
   settleBeasts.push({
    kind:bs.kind,x:bs.x+sin(ang)*rad,z:bs.z+cos(ang)*rad,a:bs.a??ang,
    r:bs.r??(bs.kind==='hen'||bs.kind==='duck'?4.5:bs.kind==='dog'?7:3.5),
    coat:bs.coat,size:bs.size
   })
  }
 }
 // Guarantee villages and settled clusters have a dog and backyard hens even if unauthored.
 if(place.size==='village'||(place.size==='cluster'&&buildings.length>=3)){
  if(!settleBeasts.some(bs=>bs.kind==='dog')){
   const p0=place.paths?.[0]
   const dx=p0?(p0[0]+p0[2])*.5:2,dz=p0?(p0[1]+p0[3])*.5:4
   settleBeasts.push({kind:'dog',x:dx,z:dz,a:0,r:8})
  }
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
 const view={village:660,cluster:520,camp:380,stop:340}[place.size]||480
 const site={
  id:place.id,settle:place,seed,build:'settle',way:true,small:true,
  name:place.name,kind:place.kind,far:place.kind,line:place.text,
  x:place.x,z:place.z,y:place.y??0,yaw:place.yaw||0,c:cos(place.yaw||0),n:sin(place.yaw||0),r:place.r||45,tall,view,
  shape,clear,dirt,floors,solids,rooms,marks,sounds,folk:[],beasts:settleBeasts,
  beacon:place.size==='village'||place.size==='cluster'?[(()=>{
   const lm=props.find(pr=>pr.type==='fire'||pr.type==='lantern')||buildings.find(b=>b.type==='inn'||b.type==='store'||b.type==='chapel')||buildings[0]
   return {x:lm?.x||0,z:lm?.z||0,y:lm?.type==='fire'?1.2:2.8,colour:0xffaa55,size:place.size==='village'?2.8:2.0,night:true,far:true}
  })()]:null
 }
 // People marks: dynamic position from personAt(site, person, time).
 for(const p of people){
  const mid=personAt(site,p,600)
  const talk=buildTalk(place,p)
  marks.push({
   id:p.id,personId:p.id,x:mid.x,z:mid.z,y:mid.y||0,reach:3.2,
   label:'Talk to '+p.name,talk,
   at(time){return personAt(site,p,time)},
   when(_book,_night,w){return !personAt(site,p,w?.time??600).hidden}
  })
 }
 if(register)seatedSites.push(site)
 return site
}

// Seat every settlement and its buildings onto the real terrain height.
// Called once by shared/atlas.js decodeAtlas before country.settle.
let baseGround=null
export const groundBase=(x,z)=>baseGround?baseGround(x,z):0

// Seat one settlement site onto real terrain height.
export function seatSite(s,baseHeight){
 const c=cos(s.yaw||0),n=sin(s.yaw||0)
 const world=(x,z)=>[s.x+c*x+n*z,s.z-n*x+c*z]
 if(s.settle.y==null)s.y=baseHeight(s.x,s.z)
 else s.y=s.settle.y
 s._ground=(x,z)=>{const [wx,wz]=world(x,z);return baseHeight(wx,wz)-s.y}
 for(const b of s.settle.buildings||[]){
  if(b.y!=null){b._y=b.y;continue}
  const sp=buildingSpec(b),[wx,wz]=world(b.x,b.z)
  const h=baseHeight(wx,wz)
  b._y=(sp.shore?max(.4,h):h)-s.y
  if(b._src)b._src._y=b._y
 }
 for(const sh of s.shape)if(sh._b)sh.y=s.y+(sh._b._y||0)-.02
 for(const f of s.floors){
  if(f._b){
   const by=f._b._y||0
   f.y=by+(f._y0||0)
   if(f._to0!==undefined)f.to=by+f._to0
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
  else if(sl._prop){const py=s._ground(sl.x,sl.z),h=sl._h??((sl.top-sl.y)||1.2);sl._h=h;sl.y=py;sl.top=py+h}
 }
 for(const rm of s.rooms)if(rm._b){const by=rm._b._y||0;rm.y0=by+rm._y0;rm.y1=by+rm._y1}
 for(const m of s.marks){
  if(m._b){m.y=(m._b._y||0)+(m._y0||0);if(m.go&&m.go._b)m.go.y=(m.go._b._y||0)+(m.go._y0||0)}
  else if(m._find){
   const host=(s.settle.buildings||[]).find(b=>{
    const sp=buildingSpec(b),dx=m.x-b.x,dz=m.z-b.z,ca=cos(b.a||0),sa=sin(b.a||0)
    return abs(ca*dx-sa*dz)<sp.w/2&&abs(sa*dx+ca*dz)<sp.d/2
   })
   m.y=(host?(host._y||0)+.08:s._ground(m.x,m.z))+(m._y0||0)
  }else if(m.personId){
   const p=(s.settle.people||[]).find(o=>o.id===m.personId)
   if(p){const at=personAt(s,p,600);m.x=at.x;m.z=at.z;m.y=at.y}
  }
 }
}

export function seatSettle(baseHeight){
 baseGround=baseHeight
 for(const s of seatedSites)seatSite(s,baseHeight)
}
