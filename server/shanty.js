import {atShanty,mornings,raidSeconds,fishingMark} from '../shared/shanty.js'
import {ownId} from '../shared/skiffs.js'
import {canoeSpot} from '../shared/start.js'
import {leaveAngling} from './angling.js'

export function giveCanoe(world,p){
 const land=world.w.province,all=land.skiffs??={},id=ownId(p)
 p.gear.skiff=true
 if(all[id])return
 const b=canoeSpot(world.atlas,land,Object.values(all))
 if(b)all[id]={...b,v:0,l:0,r:0,at:world.w.time,of:p.id}
 else world.msg('The landing is full. Launch your canoe from the water’s edge.','',p.id)
}

// A lake begun before the village could be seen whole: its raid is long
// over, and whoever sailed from it had a rod and a cutlass on the belt.
export function raidedBefore(w,people){
 if(w.shanty)return
 w.shanty={phase:'after',at:w.time}
 for(const p of Object.values(people)){
  if(p.angling)p.angling.rod=true
  if(!p.issued||p.issued.sword)p.gear.sword||=1
  if(p.issued)delete p.issued.sword
 }
}

// Only a new arrival or someone whose teachers were taken needs to
// catch up. Never move a returning boat, or touch a later chapter.
export function morning(world,p,begin){
 const b=p.jobs,tracked=!b.track||mornings.includes(b.track)
 for(const id of mornings){
  delete b.open[id]
  b.done[id]=1
 }
 p.angling.rod=true
 giveCanoe(world,p)
 begin(world,p,'shanty.morning',!tracked)
}

export function tickShanty(world,begin){
 const {w}=world,s=w.shanty
 if(s.phase==='after')return
 if(s.phase==='raid'){
  if(w.time-s.at<raidSeconds)return
  w.shanty={phase:'after',at:w.time}
  for(const p of world.active.values())if(atShanty(p))morning(world,p,begin)
  return
 }
 let ashore=false,afloat=false
 for(const p of world.active.values()){
  if(!atShanty(p))continue
  const q=p.travel
  if(!q?.row){ashore=true;continue}
  afloat=true
  // A cast has to reach the water. Opening the fishing view, winding
  // up or sending a journal action cannot start a raid.
  if(s.wait==null&&p.jobs.open['shanty.watch']&&p.fishing?.phase==='wait'&&
    Math.hypot(q.x-fishingMark.x,q.z-fishingMark.z)<=45)s.wait=w.time
 }
 if(s.wait==null||!afloat||ashore&&w.time-s.wait<60)return
 w.shanty={phase:'raid',at:w.time}
 for(const p of world.active.values())if(atShanty(p))leaveAngling(world,p)
}
