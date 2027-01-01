import {siteById} from '../shared/sites.js'
import {shipArrival} from '../shared/navy.js'
import {huntById,courseOf} from '../shared/patrols.js'
import {easternLimit} from '../shared/mattawa.js'
import {shipOf,galleyAt} from '../shared/galleys.js'
import {whereabouts} from '../shared/crewmates.js'
import {whereBarge} from '../shared/barges.js'
import {bySleigh} from '../shared/layUp.js'

// Only ships and crew already shown on the chart can be followed.
// If one leaves the lake, keep its last known position.
function tracked(world,mark){
 const {w}=world,id=mark.id
 switch(mark.track){
  case 'site':{
   const s=siteById.get(id)
   return s?.settle?.stations&&!s.gone&&!s.uncharted&&s.crawler(w.time,w)
  }
  case 'galley':return w.province.damageAtSea?.['s'+id]?.sunk==null&&shipOf.has(id)&&galleyAt(world.atlas,shipOf.get(id),w.time,w.province.galley?.[id])
  case 'hunt':return huntById.has(id)&&!w.fleet.hunts?.[id]?.lost[0]&&courseOf(w.fleet,huntById.get(id),w.time)
  case 'enemy':return w.fleet.enemies.find(e=>e.id===id)
  case 'mate':{const o=world.active.get(id);return o&&(o.soar?.air||whereabouts(o))}
  case 'barge':{
   const l=w.province.hearths?.[mark.town]?.lines?.[id]
   return l?.go&&whereBarge(l,l.at&&bySleigh(world.atlas,l,w.time)?l.at-1:w.time,{})
  }
 }
}

export function waypointAction(world,p,a){
 if(a.op==='clear'){p.waypoint=null;return}
 const {minX,maxX,minZ,maxZ}=world.atlas.bounds
 const {x,z}=a
 if(a.op!=='set'||!Number.isFinite(x)||!Number.isFinite(z)||x<minX||x>easternLimit(z,maxX)||z<minZ||z>maxZ)return
 const name=typeof a.name==='string'&&a.name.slice(0,56).replace(/[<>\x00-\x1f]/g,'').trim()
 const mark={x,z,name:name||'Waypoint'}
 if(a.track&&(Number.isSafeInteger(a.id)||typeof a.id==='string'&&a.id.length<=48)){
  const ref={track:a.track,id:a.id}
  if(a.track==='barge'&&Number.isSafeInteger(a.town))ref.town=a.town
  const q=tracked(world,ref)
  if(q&&Math.hypot(q.x-x,q.z-z)<120)Object.assign(mark,ref)
 }
 p.waypoint=mark
}
export function tickWaypoints(world){
 for(const p of world.active.values()){
  const m=p.waypoint
  if(!m)continue
  if(m.track){
   const q=tracked(world,m)
   if(q){m.x=q.x;m.z=q.z}
   else{delete m.track;delete m.id;delete m.town}
  }
  // During free flight only its owner can clear the mark there.
  const at=!p.soar&&whereabouts(p)
  if(at&&Math.hypot(at.x-m.x,at.z-m.z)<(at.ship?shipArrival:14))p.waypoint=null
 }
}
