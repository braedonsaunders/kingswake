// Who draws what in a town. Each people brings a set of the same few drawings, and
// what it has none of is built the way humans build. Footprints, floors, doorways
// and the rooms behind them belong to the survey of the town (shared/streets.js):
// a people decides what stands on them and how it looks from the water.
//   house(b,p,l,stage)     a dwelling, shop, inn or store of p.w by p.d
//   gate(b,p,l,stage)      wall(b,p,l,stage)      monument(b,p,l,stage)
//   tower(b,r,h,style,l,stage,foot)
//   livery(d)              the colours and stones of a whole town: see portsStreet.js
// stage 0 is what is seen from far off, 1 is added at the quay, 2 within reach.
import {fittings} from './fittings.js'
import * as dwarf from './dwarf.js'
import * as human from './human.js'
import {quarter,founders} from '../../shared/peoples.js'
import * as orc from './orc.js'
import * as elf from './elf.js'
import * as gral from './gral.js'
import * as vesk from './vesk.js'
import * as krell from './krell.js'
const sets={human,elf,dwarf,orc,gral,vesk,krell}
const whole=Object.fromEntries(Object.entries(sets).map(([k,set])=>[k,{...human,...set}]))
export const builders=id=>whole[id]||whole.human
// VITE_PEOPLES=west:elf,oak:orc dresses a town as somebody else's while drawing.
const asked=new Map((import.meta.env?.VITE_PEOPLES||'').split(',').filter(Boolean).map(s=>s.split(':')))
// One set for the walls and the hall of a town, and one for every plot in it.
export function crew(d){
 const as=asked.get(d.port.id),by=new Map()
 return p=>{
  const id=as||(p.type==='house'?quarter(d.port,p.x,p.z):founders(d.port))
  if(!by.has(id)){
   const set=builders(id),style=fittings(id)
   by.set(id,[set,{...set.livery(d),style,candle:style.candle}])
  }
  return by.get(id)
 }
}
