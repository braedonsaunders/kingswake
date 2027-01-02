import {lotBlocked,buildingsAlong} from './lotRules.js'
import {siteBlocked,sitesAlong} from './sites.js'
import {cut,wildGround,granite,timber} from './greatBeasts.js'
import {distance,structureCollision} from './rules.js'
import {campObstacle,campReach} from './combat.js'
import {caveRay} from './caves/ground.js'
const {abs,hypot}=Math
export function obstacle(game,a,b,nodesAt=game.nodes){
  const v={x:b.x-a.x,y:b.y-a.y,z:b.z-a.z}
  const len=hypot(v.x,v.y,v.z)
  if(len<.01)return null
  const tHit=game.t.ray(a,v,len)
  const cHit=caveRay(a,b,game.w)
  let ground=tHit
  if(cHit&&(!tHit||hypot(cHit.x-a.x,cHit.y-a.y,cHit.z-a.z)<hypot(tHit.x-a.x,tHit.y-a.y,tHit.z-a.z)))ground=cHit
  const limit=ground?hypot(ground.x-a.x,ground.y-a.y,ground.z-a.z)/len:1
  const across=(o,r)=>abs(o.x-a.x)<=abs(v.x)+r&&abs(o.z-a.z)<=abs(v.z)+r
  const nodes=nodesAt.filter(n=>across(n,1.2)&&!game.w.felled?.[n.id])
  const camps=game.t.camps.filter(c=>across(c,campReach(c)))
  // Test the whole segment against a generous box once. Long landings
  // and staging extend beyond the footprint, even over open water.
  const all=len<=16&&game.buildsAt?.(a.x,a.z)||game.w.builds
  const buildings=buildingsAlong(a,b,len),sites=sitesAlong(a,b)
  const quarry=across(cut,42)&&wildGround(game.w,cut)
  const builds=all?.filter(o=>o.done&&across(o,20+(o.jetty||(o.stage?30:0))))
  for(let i=1,n=Math.ceil(len/.18);i<=n&&i/n<=limit;i++){
    const q={x:a.x+v.x*i/n,y:a.y+v.y*i/n,z:a.z+v.z*i/n}
    // Test the shaft at its current height, not a walker's shoulders.
    // The same gate state applies to sight, arrows, shot and spells.
    if(buildings&&lotBlocked(game.t,q.x,q.y,q.z,0,0)||sites&&siteBlocked(q.x,q.y,q.z,game.w.sites,'shot'))return {...q,what:'w'}
    if(quarry&&granite(game.w,q.x,q.z,.05,q.y,true))return {...q,what:'s'}
    if(timber(game.w,q.x,q.z,.05)&&q.y<game.t.height(q.x,q.z)+1.77)return {...q,what:'t'}
    if(builds?.some(b=>structureCollision(b,q,.09))||campObstacle(game.w,q,game.t,true,camps)||nodes.some(o=>q.y>=o.y-.1&&q.y<=o.y+(o.type==='pine'?5*o.s:o.height??.92*o.s)&&
      distance(q,o)<(o.type==='pine'?.195:.69)*o.s)){
      // What it was, for the dust that flies.
      const node=nodes.find(o=>distance(q,o)<.72*o.s);q.what=node?.type==='rock'?'s':node?.type==='pine'?'t':'w'
      return q
    }
  }
  return ground
}

// The bore is below the eye, especially at the hip. Join the sight line
// beyond arm's reach so a long shot still strikes the point of aim.
const clearance=3.5
export function barrel(game,eye,d,steady,nodes,limit=clearance){
 const drop=steady?.065:.22,r=Math.min(limit,clearance)
 return obstacle(game,{...eye,y:eye.y-drop},{x:eye.x+d.x*r,y:eye.y+d.y*r-drop*(1-r/clearance),z:eye.z+d.z*r},nodes)
}
export function shotResult({what,far}){
 if(what.includes('b'))return 'hit'
 return far.some((r,j)=>r<=clearance&&what[j]!=='-')?'cover':'miss'
}
