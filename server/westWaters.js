import {warren} from '../shared/sluice.js'
import {hulls} from '../shared/navy.js'
import {jobById} from '../shared/jobs.js'
import {siteById} from '../shared/sites.js'

// Only the first load of an existing sailor can confer an old right of way.
// A new captain buying a large ship cannot buy their way through the watch.
export function westBook(world,p,fresh){
 const b=p.jobs
 if(b.westWaters)return
 b.westWaters=1
 if(fresh)return
 const known=new Set([p.district,...p.places||[],...p.sights||[]])
 for(const ship of [p.own||p.ship,...p.ships||[]]){
  if(!ship)continue
  for(const id of [ship.port,...ship.known||[]])known.add(id)
  if([ship.hull,...ship.owned||[]].some(id=>hulls[id]?.tier>=4))b.warren=true
 }
 for(const port of world.atlas.ports){
  if(port.x>warren.x&&(known.has(port.id)||p.tales?.some(t=>t.startsWith('met.'+port.id+'.'))))b.warren=true
 }
 for(const id of Object.keys(b.done)){
  const j=jobById(id),giver=j?._giver.place
  if(['oak','bell','pine'].includes(giver)||siteById.get(giver)?.settle?.race==='elf'||siteById.get(j?._place)?.settle?.race==='elf')b.warren=true
 }
 const line=b.open['corkwater.line']
 if(line?.s===3){line.s=5;line.supper=3}
 b.rev++
}

export function openWarren(world,p){
 const helm=p.mate||p.id
 for(const sailor of world.active.values()){
  if(sailor.id!==helm&&sailor.mate!==helm)continue
  if(!sailor.jobs.warren){sailor.jobs.warren=true;sailor.jobs.rev++}
 }
}

// Called only after a successful server catch or pick. Changes to inventory,
// gifts from another boat and shared story steps cannot stand in for either.
export function worked(world,p,kind){
 const rec=p.jobs?.open?.['corkwater.line'],q=p.travel
 if(!rec||rec.s<3||!q)return
 const bit=kind==='fish'?1:2
 if(rec.supper&bit||Math.hypot(q.x+35144,q.z-5006)>(bit===1?145:540))return
 rec.supper=(rec.supper||0)|bit
 p.jobs.rev++
 world.msg(bit===1?'Fish for Ida':'Willow for Jory','page',p.id)
}
