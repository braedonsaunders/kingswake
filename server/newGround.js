import {oldGround,laserGround,retainedGround,widened} from '../shared/lakeside.js'
// Saves say which ground they were made on. Bumped when the land is surveyed
// afresh, so that each save is moved onto it once and never again.
export const groundVersion=2

// What was planted keeps its ground. What merely rests on the ground goes up
// or down with it. Both are settled when an older save is first opened.
export function keepGround(world,chart,saved){
 const {people,earth}=world,v=world.w.province
 if(saved?.ground>=groundVersion){
  world.retained=saved.oldGround||[]
  world.laser=saved.laserGround||[]
  return
 }
 world.retained=oldGround(chart,v,people,earth,saved?.oldGround)
 world.laser=[]
 if(!saved||!chart.heightBeforeLaser)return
 // The ground as it lay until now, and as it lies from today.
 const was=retainedGround({...chart,height:chart.heightBeforeLaser,fast:chart.heightBeforeLaser,heightBeforeLaser:undefined},world.retained).height
 world.retained=world.retained.map(b=>b[4]?b:widened(chart,chart.heightBeforeSurvey,b))
 world.laser=laserGround(chart,v,earth)
 const now=retainedGround(chart,world.retained,world.laser).height
 reseat(world,v,(x,z)=>Math.max(0,was(x,z)),(x,z)=>Math.max(0,now(x,z)))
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
