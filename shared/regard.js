import {hand} from './powderWork.js'
import {isPeople,peoples,founders} from './peoples.js'
import {shores} from './harbors.js'

export function band(n){
 return n< -60?'Hunted':n< -20?'Distrusted':n<20?'Unknown':n<60?'Welcome':'Kin'
}
const clamp=n=>Number.isFinite(n)?Math.max(-100,Math.min(100,Math.round(n))):0
export const standings=old=>Object.fromEntries(Object.keys(peoples).map(k=>[k,clamp(old?.[k])]))
export function earn(p,changes){
 p.standing??=standings()
 for(const [k,n] of Object.entries(changes||{}))if(isPeople(k)&&Number.isFinite(n))
  p.standing[k]=clamp((p.standing[k]||0)+n)
}
// Named residents keep their people when they walk to a different quarter.
// These are the residents already living outside their founders' quarters.
const residents={
 west:{local:'orc'},thorn:{market:'human'},elm:{market:'orc',court:'elf',local:'elf'},
 saint:{market:'orc',court:'dwarf'},white:{local:'dwarf'},
 crown:{market:'orc',court:'elf',local:'human'},drift:{market:'dwarf',court:'human'},ash:{market:'dwarf'},powder:{market:'orc',court:'dwarf',local:'krell'}
}
export const resident=(id,role)=>id==='powder'&&hand(role)?hand(role).people:residents[id]?.[role]||founders(shores[id])
export const tradeRate=(p,people)=>clamp(p?.standing?.[people])*.0015
export const marketRate=(p,id)=>p?.standing?tradeRate(p,resident(id,'market')):0
export function speaker(site,mark){
 if(site.town)return resident(site.id,mark.personId)
 const person=site.settle?.people?.find(o=>o.id===mark.personId)
 return person?.people||person?.race||site.settle?.race||'human'
}
