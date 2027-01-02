import {untilEvening,waitLength} from './season.js'
// One boat and one Nev, even when two companies are at different steps.
// He has already left when the crew comes to ask his mother. Only bring
// him back to his usual rounds once the boat is safe and they row in.
export const firstWitness=id=>id==='shanty.line'||id==='shanty.canoe'||id==='shanty.morning'||id==='shanty.cut'||id==='corkwater.line'||id==='haddo.light'||id==='still.witness'
export const markedLink='Kit turns the link over. “I know that stamp. The hook on the water boat had it.” '
export const float={x:-10,z:79},snag={x:-23,z:117}
export function hauling(site,players){
 return players?.some(p=>{
  const i=p.jobs?.open?.['corkwater.line']?.s
  if(i!==0&&i!==1&&i!==2&&i!==3)return false
  const q=p.travel||p.ship
  if(!q)return false
  const u=q.x-site.x,v=q.z-site.z
  return Math.hypot(u,v)<210&&(i!==3||site.n*u+site.c*v>49)
 })
}
export const sawRaid=p=>p?.jobs?.open?.['corkwater.line']?.s>0||!!p?.jobs?.done?.['corkwater.line']?.b
export const ridgeLamp={x:-33530,z:2686},mooring={x:-34592,z:4478},relief={x:-34447,z:4300}

export const lampJob='haddo.light'
export const lampSeat={x:ridgeLamp.x+1.9,z:ridgeLamp.z+.72}
export function lampHint(w){
 const left=untilEvening(w,40)
 return left?'Haddo · Lit from dusk in '+waitLength(left)+' · Fish off the west bank or sit by the lamp':'Light the ridge lamp now'
}
