// Player-to-player trading rules shared by server and client.
import {cargoKeys,cargoNames} from './goods.js'
import {crowns,rations} from './purse.js'

// A flyer still has a safe place on the ground. Nobody is there to trade.
export const canTrade=p=>!!p&&p.hp>0&&!p.down&&!p.flight&&!p.soar&&!(p.justice?.until>0&&p.justice.boards)
export const barterRange=12
export const barterBreakRange=15
export const tradableKeys=['gold',...cargoKeys]

export const itemName=k=>k==='gold'?'crowns':cargoNames[k]||k
export const validKey=k=>k==='gold'||Object.hasOwn(cargoNames,k)

export function cleanBundle(o){
 const out={}
 if(!o||typeof o!=='object')return out
 for(const [k,v] of Object.entries(o)){
  const n=Math.floor(Number(v))
  if(validKey(k)&&Number.isSafeInteger(n)&&n>0)out[k]=n
 }
 return out
}

export const bundleEmpty=o=>!o||Object.keys(cleanBundle(o)).length===0

export function bundleSummary(o){
 const clean=cleanBundle(o)
 const parts=Object.entries(clean).map(([k,n])=>k==='gold'?crowns(n):k==='food'?rations(n):`${n} ${itemName(k)}`)
 return parts.length?parts.join(', '):'Nothing'
}

export function sameBundle(a,b){
 const ca=cleanBundle(a),cb=cleanBundle(b)
 const ka=Object.keys(ca),kb=Object.keys(cb)
 return ka.length===kb.length&&ka.every(k=>ca[k]===cb[k])
}
