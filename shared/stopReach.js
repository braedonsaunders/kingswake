// Reach from a prop or custom model's real horizontal size, and E-prompt selection
// between doors, people, doings and finds when more than one is in reach.
const {hypot,abs,min,max,sin,cos,atan2}=Math

// Measured horizontal half-extents (metres from origin to outer geometry) of
// the 39 standard settlement props in src/settle/props.js.
export const PROP_EXTENT={
 barrels:1.27,beehives:1.07,bench:.95,canoe:2.65,cart:2.63,crates:1.08,
 easel:.78,fence:1.2,fire:1.24,fishrack:1.61,flag:1.55,footbridge:1.8,
 garden:2.38,grindstone:.67,hides:1.14,hitch:1.5,jetty:2.2,kettle:.98,
 lantern:.67,nets:1.61,piano:.87,pump:.79,raft:2.19,rowboat:2.35,
 sawhorse:1.25,scarecrow:1.01,sign:1.68,sledge:1.78,still:.92,stones:1.59,
 stump:.7,swing:1.45,table:1.47,telescope:.8,trap:1.09,trough:1.12,
 washing:2.15,well:1.51,woodpile:1.39
}

// Measured horizontal half-extents of custom prop models across src/wonders/
// and src/settle/. Multi-feature spread sets (doors, tuned-hives, cord-map,
// echo-rock) use their local feature extent so neighbour marks stay distinct.
export const CUSTOM_EXTENT={
 'apple-tree':5,ballroom:6,'barber-stump':2.07,'boomhead-gantry':6,
 'butter-churn-stump':2.59,carousel:6,'cedar-pipe':.94,'cedar-slip-hull':6,
 'choir-shell':4.06,'cinder-boiler':2.79,'cinder-semaphore':2.04,'claybank-bell':5.62,
 'cord-map':2.5,'crawling-pike':6,'creamery-belfry':1.82,doors:.9,
 'drowned-roof':6,'echo-rock':2.5,goose:3.86,'grand-stair':5.88,
 handcar:2.09,'harrow-stump-bandstand':5.26,'ice-chute':6,'ice-hill':6,
 'inland-light':5.24,'keystone-bell':6,'lending-raft':4.08,'lifting-bar':4.19,
 'maple-evaporator':1.67,'marie-jeanne':6,'mary-bright':6,'milk-trough':2.8,
 'mudhen-bell':1.71,'mudhen-drydock':5.91,'net-drying-reels':3.88,'net-wheel':3.27,
 'ox-collar-post':2.11,'parasol-arch':1.95,'parasol-stand':2.84,pickerel:6,
 'pike-notch-post':2.13,'pike-vane':1.75,'pinebar-schooner-hull':6,
 'blueberry-barren-ledge':1.85,'bush-cider-press':1.45,'copper-wash-boiler':1.05,'eel-weir-creel':1.65,'goose-watch-glass':.95,'echo-megaphone-seat':1.45,'heron-shelf-bench':1.55,'maple-arch-kettle':1.15,'root-cellar':1.65,'tin-can-milepost':1.25,'tincan-point-bench':1.55,'wager-biscuit-tin':1.35,'scarecrow-ballot-tin':.95,'survey-chain-stakes':1.55,'pike-curio-table':1.45,'warm-granite-shelf':1.85,'cedar-point-bench':1.75,'ferry-fare-post':1.35,'after-you-post':1.35,'hermits-slate-well':1.55,'porch-tea-bench':1.45,'watchman-spyglass-tripod':1.15,'ox-cider-barrel':1.35,'iron-rung-outcrop':1.75,'leaning-table-rock':1.85,'portage-stilt-rack':1.65,'quitting-watch-rock':1.55,'rail-anvil-forge':2.72,'reef-bell':1.79,'sawdust-mountain':6,
 'shoal-beacon-lens':2.04,sleeper:4.12,'sleigh-runners':3.11,'snow-gauge-mast':1.3,
 'south-alder-piano':2.35,'south-apple-trees':4.93,'south-bake-oven':1.97,
 'south-beacon-spar':3.54,'south-beaver-work':3.58,'south-berry-dome':3.95,
 'south-birch-plough':3.09,'south-boathook':2.04,'south-boulder-jail':4.28,
 'south-buoy':4.54,'south-cairn':1.48,'south-canoe-crib':2.75,
 'south-cellar-mound':3.19,'south-collier-mound':3.46,'south-corduroy':3.46,
 'south-deadfalls':3.87,'south-decoy-board':2.65,'south-echo-bench':2.54,
 'south-echo-cliff':3.85,'south-float-chime':2.95,'south-fog-gong':2.55,
 'south-hay-rack':2.16,'south-heron-snag':2.56,'south-ice-saw':1.89,
 'south-ironstone':2.52,'south-milestone':.73,'south-potash-kettle':2.4,
 'south-quartz-cut':3.95,'south-root-arch':3.24,'south-salt-cask':2.46,
 'south-sandbell':2.23,'south-saw-pit':2.84,'south-shingle-horse':2.92,
 'south-skiff-ribs':3.1,'south-sugar-kettle':5.36,'south-survey-tripod':2.78,
 'south-tripod':3.41,'south-upright-skiff':2.75,'south-weather-stone':2.55,
 'south-yoke-gate':2.26,'sturgeon-gallows':1.88,
 'tallow-dipping-rack':2.05,'tug-boiler':2.38,'tuned-hives':.65,'whirlpool-keg':2.19
}

// Comfortable arm's length on foot, plus clearance from a horse's front/verge
// (horse front 1.0 m + verge 0.8 m) and from a skiff's oarsman seat behind the
// bow (bow-to-seat 2.8 m + shallow draft margin 1.7 m).
export const FOOT_ARM=2
export const SADDLE_REACH=1.8
export const SKIFF_REACH=4.5
export const TIE_ANGLE=.42

const SHORE_ONLY=new Set(['sit','ride','slide','dance','climb'])
const SADDLE_BLOCKED=new Set(['sit','ride','slide','dance','climb','board'])

export function propExtent(pr){
 if(!pr)return 1
 if(pr.custom&&CUSTOM_EXTENT[pr.custom]!=null)return CUSTOM_EXTENT[pr.custom]
 if((pr.type==='jetty'||pr.type==='footbridge')&&Array.isArray(pr.to)){
  return min(5.5,hypot(pr.to[0]-pr.x,pr.to[1]-pr.z)/2+(pr.w||2)/2)
 }
 return (PROP_EXTENT[pr.type]||1)*(pr.scale||1)
}

export function siteBodies(site,buildingSpec){
 const out=[],p=site?.settle
 if(!p)return out
 for(const pr of p.props||[]){
  if(pr.type==='fence'&&!pr.custom)continue
  if((pr.type==='jetty'||pr.type==='footbridge')&&Array.isArray(pr.to)&&!pr.custom){
   out.push({x:(pr.x+pr.to[0])/2,z:(pr.z+pr.to[1])/2,r:propExtent(pr)})
  }else{
   out.push({x:pr.x,z:pr.z,r:propExtent(pr)})
  }
 }
 if(buildingSpec){
  for(const b of p.buildings||[]){
   const sp=buildingSpec(b)
   if(sp)out.push({x:b.x,z:b.z,r:min(6,hypot(sp.w,sp.d)/2)})
  }
 }
 if(p.wildlife)out.push({x:p.wildlife.x||0,z:p.wildlife.z||0,r:min(5.5,(p.wildlife.reach||8)*.5)})
 return out
}

// Compute foot reach for a mark from the real physical size of the model(s) it
// sits on or beside. Never shrinks an explicit larger reach, and keeps door and
// person marks at their own authored reach.
export function computeMarkReach(site,mark,bodies){
 const base=mark.reach||2.4
 if(mark.talk||mark.force)return base
 const isStop=site?.settle?.size==='stop'
 const maxAssoc=isStop?2.8:1.6,cap=isStop?7:5
 let reach=base
 for(const o of bodies){
  const d=hypot(mark.x-o.x,mark.z-o.z)
  if(d<=o.r+maxAssoc)reach=max(reach,min(cap,FOOT_ARM+o.r+d))
 }
 return Math.round(reach*100)/100
}

export function applySiteReach(site,buildingSpec){
 if(!site?.settle||!site.marks?.length)return
 const bodies=siteBodies(site,buildingSpec)
 if(!bodies.length)return
 for(const m of site.marks){
  if(m.talk||m.force)continue
  m.reach=computeMarkReach(site,m,bodies)
 }
}

// Runtime reach (horizontal radius and vertical allowance) for foot, saddle or skiff.
export function markReach(q,site,mark,radius){
 let r=radius??mark.reach??2.4
 if(q?.row)return {r:r+SKIFF_REACH,dy:4.2}
 if(q?.ride)return {r:r+SADDLE_REACH,dy:3.6}
 return {r,dy:2.6}
}

// Filter out body-moving doings, doors and ladders that cannot be used from horseback or a skiff.
export function canOfferInMode(q,mark){
 if((q?.ride||q?.row)&&(mark?.force||mark?.go))return false
 const d=mark?.doing
 if(!d)return true
 const course=d.to&&['tow','row','race'].includes(d.do)
 if(q?.ride)return !SADDLE_BLOCKED.has(d.do)&&!d.to
 if(q?.row)return !SHORE_ONLY.has(d.do)&&(!d.to||course)
 return true
}

const wrapAngle=a=>atan2(sin(a),cos(a))
export const lookTurn=(from,to,yaw)=>abs(wrapAngle(atan2(to.x-from.x,from.z-to.z)-yaw))

// Pick which in-reach site mark gets E:
// - Doors and people at hand keep priority.
// - Between a find and a doing, the one you look at wins; on a tie, the undone
//   doing wins; once done, the unfound find wins.
export function pickSiteMark(q,candidates){
 if(!candidates?.length)return null
 const maxTurn=q?.ride?1.55:q?.row?1.35:.8
 const closeR=q?.ride||q?.row?1.2:1
 const visible=candidates.filter(c=>c.d<=closeR||c.turn<=maxTurn)
 if(!visible.length)return null
 const pickBest=(list,preferUnfound=false)=>{
  let best=null,bestScore=Infinity
  for(const c of list){
   const score=c.turn+c.d*.08+(preferUnfound&&c.found?.5:0)
   if(score<bestScore){bestScore=score;best=c}
  }
  return best
 }
 const bestDoor=pickBest(visible.filter(c=>c.mark.force))
 const bestPerson=pickBest(visible.filter(c=>c.mark.talk))
 const bestDoing=pickBest(visible.filter(c=>c.mark.doing))
 const bestFind=pickBest(visible.filter(c=>!c.mark.force&&!c.mark.talk&&!c.mark.doing),true)
 let bestThing=null
 if(bestDoing&&bestFind){
  const diff=bestDoing.turn-bestFind.turn
  if(!bestDoing.done)bestThing=diff>TIE_ANGLE?bestFind:bestDoing
  else if(!bestFind.found)bestThing=bestFind
  else bestThing=diff>TIE_ANGLE?bestFind:bestDoing
 }else{
  bestThing=bestDoing||bestFind
 }
 let win=bestThing
 if(bestPerson&&(!win||bestPerson.turn-win.turn<=.3))win=bestPerson
 if(bestDoor&&(!win||bestDoor.turn-win.turn<=.45))win=bestDoor
 return win
}
