import {tiers} from './ladder.js'
import {hulls} from './navy.js'
import {learned,tech} from './workshop.js'

export const powderLearned=ws=>!!(ws?.known?.locks&&ws.blackPowder)

export function buildLock(ws,s,d){
 const k=hulls[d.hull]?.need
 if(!k||d.hull===s.hull||s.owned.includes(d.hull)||learned(ws,k))return ''
 return 'Research '+tech[k].name+' in the workshop to commission this ship.'
}

export function timbers(h){
 const rows=[]
 for(const [kind,n] of [['wood',Math.ceil(h.L*h.B/6)],['metal',Math.ceil(h.mass/(h.steam?4:9))]]){
  const tier=h[kind]
  if(tier)rows.push({...tiers[tier][kind],tier,n})
 }
 return rows
}
// A new hull can be ordered with the yard's stock or built round the
// existing keel. Only a complete set from the pack earns the materials credit.
export function rebuild(s,d,stock){
 const h=hulls[d.hull]
 if(h.tier<=hulls[s.hull].tier||s.owned.includes(d.hull)||!h.cost)return null
 const rows=timbers(h),own=rows.every(o=>stock?.[o.key]>=o.n)
 const credit=Math.min(h.cost*.3,hulls[s.hull].cost*.5+5)
 return {gold:d.cost-Math.floor(credit+(own?h.cost*.5:0)),...own&&Object.fromEntries(rows.map(o=>[o.key,o.n]))}
}
