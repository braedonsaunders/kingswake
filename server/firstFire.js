import {fireDusk} from './duskWatch.js'
import {manages} from '../shared/stores.js'
import {fireVisit,firstFire,firstTitle,grove,inWestBay,tillDark} from '../shared/firstFire.js'

const nearby=(p,h,r)=>p.travel&&!p.travel.swim&&!p.travel.row&&!p.travel.deck&&!p.travel.aboard&&!p.travel.cave&&
 Math.hypot(p.travel.x-h.x,p.travel.z-h.z)<r&&Math.abs(p.travel.y-h.y)<3

function record(p){
 const rec=p.jobs?.open?.[grove]
 if(rec&&!rec.s&&!p.jobs.firstNight)return rec
}
function finish(world,p,rec,id){
 delete rec.fire
 p.jobs.firstNight=id
 p.jobs.rev++
 world.msg('A Light of Our Own · Meet Moss Pellar in Sylhaven.','page',p.id)
}

// Give the two people at the fire the same invitation. A quest is never
// permission to open a neighbour’s chest or take over their town.
export function litTogether(world,b){
 if(!inWestBay(b))return
 for(const p of world.active.values()){
  const rec=record(p)
  if(!rec||rec.fire?.id||p.id!==b.owner&&!nearby(p,b,14))continue
  rec.fire={id:b.id,x:b.x,y:b.y,z:b.z,r:b.r}
  p.jobs.rev++
 }
}

export function watchFire(world,p){
 const rec=record(p)
 if(!rec)return
 const {w}=world,v=w.province
 let f=firstFire(p)
 if(!f){
  const existing=v.holds?.find(h=>inWestBay(h)&&manages(h,p))
  if(existing)return finish(world,p,rec,existing.id)
  if(p.preview||p.soar||p.flight||!inWestBay(p.travel||p.ship))return
  rec.fire={}
  if(!p.jobs.track||p.jobs.track==='still.colours'&&p.jobs.done['still.colours'])p.jobs.track=grove
  p.jobs.rev++
  world.msg(firstTitle+' · Build a bonfire in West Bay. Two timber, any free ground.','page',p.id)
  return
 }
 if(!f.id){
  const existing=v.holds?.find(h=>inWestBay(h)&&manages(h,p))
  if(existing)finish(world,p,rec,existing.id)
  return
 }
 const camp=v.builds.find(b=>b.id===f.id&&b.kind==='camp'&&b.done)
 if(!camp){
  rec.fire={}
  p.jobs.rev++
  return
 }
 if(f.guest&&p.rook?.includes(fireVisit.place))return finish(world,p,rec,f.id)
 if(f.guest||tillDark(w)&&!fireDusk(world,p,f.id)||camp.doused>w.time||p.preview||p.resting||p.down||p.soar||world.still.has(p.id)||!nearby(p,camp,7))return
 f.guest=true
 p.jobs.rev++
 world.msg('A traveller holds his hands out to your fire. Talk to Eben Rook.','page',p.id)
}
