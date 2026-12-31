import {oldGround,laserGround,cragGround,retainedGround,widened} from '../shared/lakeside.js'
import {nearbyGrove,spacing} from '../shared/grove.js'
import {inside} from '../shared/rules.js'
import {swath} from '../shared/works.js'
// Saves say which ground they were made on. Bumped when the land is surveyed
// afresh, so that each save is moved onto it once and never again.
export const groundVersion=3

// What was planted keeps its ground. What merely rests on the ground goes up
// or down with it. Both are settled when an older save is first opened.
export function keepGround(world,chart,saved){
 const {people,earth}=world,v=world.w.province
 const then=saved?.ground===2?chart.heightBeforeCrags:chart.heightBeforeLaser
 world.crags=saved?.cragGround||[]
 if(saved?.ground>=2){
  world.retained=saved.oldGround||[]
  world.laser=saved.laserGround||[]
  if(saved.ground>=groundVersion||!then)return
 }else{
  world.retained=oldGround(chart,v,people,earth,saved?.oldGround)
  world.laser=[]
  if(!saved||!then)return
 }
 // The ground as it lay until now, and as it lies from today.
 const past={...chart,height:then,fast:then,heightBeforeCrags:undefined}
 if(saved.ground!==2)past.heightBeforeLaser=undefined
 const was=retainedGround(past,world.retained,world.laser).height
 if(saved.ground===2)world.crags=cragGround(chart,v,earth)
 else{
  world.retained=world.retained.map(b=>b[4]?b:widened(chart,chart.heightBeforeSurvey,b))
  world.laser=laserGround(chart,v,earth)
 }
 const now=retainedGround(chart,world.retained,world.laser,world.crags).height
 reseat(world,v,(x,z)=>Math.max(0,was(x,z)),(x,z)=>Math.max(0,now(x,z)))
 keepClear(v,chart)
}

// Every tree stands where the real one does from today, so the old numbers
// mean nothing. None may come up through a floor, and where somebody felled
// the wood it stays felled.
function keepClear(v,chart){
 const felled=v.felled||={}
 for(const [id,until] of Object.entries(felled)){
  const n=parseInt(id,36)
  if(!Number.isSafeInteger(n)||n.toString(36)!==id)continue
  const x=(n%32768-16384+.5)*spacing,z=(Math.floor(n/32768)-16384+.5)*spacing
  if(!chart.country?.woodsAt?.(x,z))continue
  for(const t of nearbyGrove(chart,x,z,spacing*.75))if(t.type==='tree'&&!(felled[t.id]<0))felled[t.id]=until
 }
 for(const b of v.builds){
  if(Number.isFinite(b.mine)||!chart.country?.woodsAt?.(b.x,b.z))continue
  for(const t of nearbyGrove(chart,b.x,b.z,13))if(inside(b,t,swath(b,t)))felled[t.id]=-1
 }
}

function reseat(world,v,was,now){
 // Only what stood on the ground. Whatever was on a bridge, a floor, a deck,
 // the water or down a shaft was not resting on it and stays where it is.
 function move(o){
  if(!o||!Number.isFinite(o.x)||!Number.isFinite(o.y)||!Number.isFinite(o.z)||o.wet||o.boat||o.deck||o.aboard||o.gang||o.swim||o.row||o.air||o.cave||o.floatPost||o.rideSite)return 0
  const a=was(o.x,o.z)
  if(Math.abs(o.y-a)>1.2)return 0
  const rise=now(o.x,o.z)-a
  if(Math.abs(rise)<.02)return 0
  o.y+=rise
  return rise
 }
 const rides=new Map()
 for(const c of Object.values(v.vehicles||{}))rides.set(c.id,move(c))
 for(const list of [v.piles,v.loot,v.bodies,v.logs,v.fields,v.skiffs])for(const o of Object.values(list||{}))move(o)
 for(const e of v.enemies||[])if(move(e))for(const q of e.path||[])move(q)
 for(const p of Object.values(world.people)){
  const q=p.travel
  // A rider or a passenger goes with the cart.
  if(q?.ride){const rise=rides.get(q.ride);if(rise&&Number.isFinite(q.y))q.y+=rise}
  else if(!p.flight)move(q)
  move(p.yardFrom);move(p.planeLesson?.back)
 }
}
