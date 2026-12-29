import {personAt,buildingSpec,routePoints,samplePolyline} from './settle/kit.js'
import {from} from './plan.js'
import {streetTime,stopped} from './rounds.js'
import {reactionAt} from './citizens.js'
const {hypot,min,max,PI}=Math

// Village coordinates. At the report of a gun even a late observer can
// reconstruct the person's starting point and their route to the door.
export function villager(s,p,w){
 const key=s.id+'.'+p.id,law=w.province?.justice,t=w.time
 const at=personAt(s,p,streetTime(law,key,t))
 const shot=w.province?.sites?.state?.[s.id+'.shot'],age=t-shot
 const run=reactionAt(w,key)
 if(run){
  const x=at.x+s.c*run.x-s.n*run.z,z=at.z+s.n*run.x+s.c*run.z
  return {...at,x,z,a:run.a-PI-(s.yaw||0),pose:run.clip,tool:null,panic:true,moving:['run','walk'].includes(run.clip)}
 }
 if(age>=0&&age<26){
  const start=personAt(s,p,streetTime(law,key,shot))
  if(start.hidden)return start
  const b=s.settle.buildings?.find(o=>o.id===p.home),spec=b&&buildingSpec(b)
  const out={...start,panic:true,tool:null,moving:false,pose:age<.85?'gaze':age<14?'surrender':'watch'}
  if(spec&&!spec.open&&!start.indoors){
   const door=from({x:b.x,z:b.z,a:b.a||0},0,spec.d/2+spec.porch+1.05)
   const way=routePoints(s,start,door);let length=.01;for(let i=1;i<way.length;i++)length+=hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1])
   const k=min(1,max(0,age-.85)*3.1/length,max(0,26-age)*1.6/length),step=samplePolyline(way,length*k)
   out.x=step.x;out.z=step.z
   out.moving=k>0&&k<1;out.a=(k>0?step.a:start.a)+(age>14?PI:0)
   if(k===1){out.hidden=true;out.building=b.id}
  }
  return out
 }
 const stop=stopped(law,key,t)
 return stop?{...at,moving:false,a:stop.a-PI-(s.yaw||0),pose:'chat',tool:null,held:true}:at
}

// Several families share a work station. Resolve coincident marks in roster
// order so different rays through the group can actually pick different people.
export function villagePoses(s,w){
 const occupied=[],all=new Map()
 for(const p of s.settle.people||[]){
  const at=villager(s,p,w)
  all.set(p.id,at)
  if(at.hidden)continue
  // Ease in the offset as the gap closes. A hard radius makes the
  // second person jump a full shoulder width on crossing the boundary.
  for(const o of occupied){
   const d=hypot(o.x-at.x,o.z-at.z)
   if(d<.82)at.x+=.82-d
  }
  occupied.push(at)
 }
 return all
}
