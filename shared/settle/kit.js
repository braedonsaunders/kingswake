// Turns a region settlement entry into a shared site plan: ground pads,
// rooms, floors, walls, marks, finds, beasts and people through the day.
// Both server and renderer read this same plan.
import {room,block,from} from '../plan.js'
import {cargoNames} from '../goods.js'
import {seasonAt} from '../season.js'
import {weatherAt} from '../skies.js'
import {isNight} from '../talk.js'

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

// Waypoints between two local points, preferring settlement paths when sensible.
export function routePoints(site,a,b){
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

function samplePolyline(pts,travel){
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

// Resolve a station target (building id, prop id, 'home', or [x,z]) in local coords.
function stationSpot(site,person,target,hour,wet){
 const place=site.settle,buildings=place.buildings||[],props=place.props||[]
 if(Array.isArray(target)){
  const [x,z]=target
  return {x,z,y:site._ground?.(x,z)??0,a:0,indoors:false,hidden:false}
 }
 const id=target==='home'?person.home:target
 const b=buildings.find(o=>o.id===id)
 if(b){
  const sp=buildingSpec(b),by=b._y||0,a=b.a||0
  const sleeping=target==='home'&&(hour>=21||hour<5.5)
  if(sp.open&&!sp.tower){
   // Stand cleanly inside, slightly back from the door so they never block entry.
   const off=b.type==='store'?-sp.d*.30:-sp.d*.12
   const p=from({x:b.x,z:b.z,a},0,off)
   return {x:p.x,z:p.z,y:by+(sp.pavilion?.45:.08),a,indoors:!sp.pavilion,elevated:true,hidden:false,building:b.id}
  }
  const doorAt=from({x:b.x,z:b.z,a},0,sp.d/2+sp.porch+1.15)
  if(sleeping||wet&&target==='home'){
   return {x:doorAt.x,z:doorAt.z,y:site._ground?.(doorAt.x,doorAt.z)??by,a,indoors:true,hidden:true,building:b.id}
  }
  // Closed building during the day: stand just outside the front door.
  return {x:doorAt.x,z:doorAt.z,y:site._ground?.(doorAt.x,doorAt.z)??by,a,indoors:false,hidden:false,building:b.id}
 }
 const pr=props.find(o=>o.id===id)
 if(pr){
  const a=pr.a||0
  if(pr.type==='jetty'&&Array.isArray(pr.to)){
   const mx=(pr.x+pr.to[0])*.5,mz=(pr.z+pr.to[1])*.5
   return {x:mx,z:mz,y:pr._y??.45,a:atan2(pr.to[0]-pr.x,pr.to[1]-pr.z),indoors:false,elevated:true,hidden:false}
  }
  const p=from({x:pr.x,z:pr.z,a},0,1.35)
  return {x:p.x,z:p.z,y:site._ground?.(p.x,p.z)??0,a:a+PI,indoors:false,hidden:false}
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

// Where a villager is right now, walking smoothly along paths between day stations.
export function personAt(site,person,time=600,weather){
 const hour=hourOf(time),day=person.day,night=hour>=21||hour<5.5
 const w=weather??weatherAt(time,site.x,site.z)
 const wet=(w.rain||0)>.45||(w.storm||0)>.55
 if(!day?.length){
  const s=stationSpot(site,person,'home',hour,wet)
  return {...s,moving:false,act:'',pose:undefined,tool:null}
 }
 const sorted=[...day].sort((a,b)=>a[0]-b[0])
 let idx=sorted.length-1
 for(let i=0;i<sorted.length;i++)if(sorted[i][0]<=hour)idx=i
 const cur=sorted[idx],prev=sorted[(idx-1+sorted.length)%sorted.length]
 const [,target,act='']=cur
 // Shelter indoors during rain/storm if scheduled outdoors.
 const rawSpot=stationSpot(site,person,target,hour,false)
 const shelterId=wet&&!rawSpot.indoors?shelterTarget(site,person):null
 const shelter=!!shelterId
 const spot=shelter?stationSpot(site,person,shelterId,hour,true):stationSpot(site,person,target,hour,wet)
 const baseAct=shelter?'shelters from the storm':act
 const pose=shelter?'sit':poseOf(baseAct)
 const tool=shelter?null:toolOf(baseAct,pose)

 // Smooth transition along settlement paths when moving from previous station to current.
 if(!shelter&&sorted.length>1&&prev[1]!==target){
  const elapsed=((hour-cur[0]+24)%24)*100 // world seconds since station began
  const prevHour=(cur[0]-.05+24)%24
  const fromSpot=stationSpot(site,person,prev[1],prevHour,false)
  const pts=routePoints(site,fromSpot,spot)
  let total=0
  for(let i=1;i<pts.length;i++)total+=hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])
  const walkSpeed=1.22,walkDur=total/walkSpeed
  if(total>1.2&&elapsed>=0&&elapsed<walkDur){
   const step=samplePolyline(pts,elapsed*walkSpeed)
   return {
    x:step.x,z:step.z,y:site._ground?.(step.x,step.z)??spot.y,a:step.a,
    indoors:false,hidden:false,moving:true,building:spot.building,
    act:'walking',pose:undefined,tool:night?'lantern':null
   }
  }
 }

 // Gentle deterministic mid-shift stroll along the nearest path for outdoor folk
 // so a village feels lived-in even between scheduled hour changes.
 if(!shelter&&!spot.indoors&&!spot.hidden&&!['sit','fiddle','lute','sing','read','angle'].includes(pose)){
  const g=pathGraph(site),near=g.nodes.length>=2?nearestPathNode(g,spot.x,spot.z):null
  if(near&&near.d<11&&g.edges[near.i].length){
   const pSeed=seedOf((site.id||'')+'.'+person.id)
   const period=58+(pSeed%19),phase=((time+pSeed*7)%period+period)%period
   const edge=g.edges[near.i][pSeed%g.edges[near.i].length]
   const a=g.nodes[near.i],b=g.nodes[edge[0]],dx=b[0]-a[0],dz=b[1]-a[1],L=hypot(dx,dz)
   if(L>2){
    const reach=min(L,5.5+(pSeed%4))
    const goal={x:a[0]+dx/L*reach,z:a[1]+dz/L*reach}
    const leg=hypot(goal.x-spot.x,goal.z-spot.z),walkT=leg/1.15,pauseT=3.2
    if(leg>1.8&&phase<walkT*2+pauseT){
     if(phase<walkT){
      const u=phase/walkT,x=spot.x+(goal.x-spot.x)*u,z=spot.z+(goal.z-spot.z)*u
      return {x,z,y:site._ground?.(x,z)??spot.y,a:atan2(goal.x-spot.x,goal.z-spot.z),indoors:false,hidden:false,moving:true,building:spot.building,act:'errand',pose:undefined,tool:night?'lantern':null}
     }
     if(phase<walkT+pauseT){
      return {x:goal.x,z:goal.z,y:site._ground?.(goal.x,goal.z)??spot.y,a:atan2(goal.x-spot.x,goal.z-spot.z),indoors:false,hidden:false,moving:false,building:spot.building,act:baseAct,pose:'gaze',tool:null}
     }
     const u=(phase-walkT-pauseT)/walkT,x=goal.x+(spot.x-goal.x)*u,z=goal.z+(spot.z-goal.z)*u
     return {x,z,y:site._ground?.(x,z)??spot.y,a:atan2(spot.x-goal.x,spot.z-goal.z),indoors:false,hidden:false,moving:true,building:spot.building,act:'errand',pose:undefined,tool:night?'lantern':null}
    }
   }
  }
 }

 return {...spot,moving:false,act:baseAct,pose,tool}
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
 const shakenLine=SHAKEN_LINES[seedOf(place.id+'.'+person.id)%SHAKEN_LINES.length]
 addOpen('shaken',shakenLine,(_p,w)=>siteShaken(place.id,w))
 if(L.winter?.length)addOpen('winter',pick(L.winter),(p,w)=>seasonAt(w).snow>.35)
 if(L.rain?.length)addOpen('rain',pick(L.rain),(p,w)=>weatherAt(w.time,place.x,place.z).rain>.45)
 if(L.evening?.length)addOpen('evening',pick(L.evening),(p,w)=>isNight(w.time)||hourOf(w.time)>=18.5)
 if(L.known?.length)addOpen('known',pick(L.known),p=>p.tales?.includes(met)&&p.ways?.includes(place.id))
 if(L.again?.length)addOpen('again',pick(L.again),p=>p.tales?.includes(met))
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
export function settlePeople(site,ground,time=600,weather){
 const place=site.settle
 if(!place?.people?.length)return []
 const out=[]
 for(const p of place.people){
  const at=personAt(site,p,time,weather)
  if(at.hidden)continue
  const seed=seedOf(place.id+'.'+p.id)
  out.push({
   id:p.id,name:p.name,x:at.x,z:at.z,y:at.y??ground?.(at.x,at.z)??0,a:at.a||0,
   as:roleOf(p),dye:dyes[seed%dyes.length],pose:at.pose,tool:at.tool,turns:!at.moving,person:p,indoors:at.indoors,
   far:95,walk:true,saved:true
  })
 }
 return out
}

const seatedSites=[]

// Turn one settlement definition into a shared/sites.js site plan.
export function planPlace(place,{register=false}={}) {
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
 const view={village:660,cluster:520,camp:380,stop:340}[place.size]||480
 const site={
  id:place.id,settle:place,seed,build:'settle',way:true,small:true,
  name:place.name,kind:place.kind,far:place.kind,line:place.text,
  x:place.x,z:place.z,y:place.y??0,yaw:place.yaw||0,c:cos(place.yaw||0),n:sin(place.yaw||0),r:place.r||45,tall,view,
  shape,clear,dirt,floors,solids,rooms,marks,sounds,folk:[],beasts:settleBeasts,
  beacon:place.size==='village'||place.size==='cluster'?[{x:0,z:0,y:4.2,colour:0xffaa55,size:place.size==='village'?7:4.5,night:true}]:null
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
