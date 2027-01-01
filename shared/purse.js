// Prices and script amounts use the spoken crown. Settle in integer copper,
// including change, and project back to the same gold field for game rules.
const silverPerCrown=10
const perSilver=100,unit=perSilver*silverPerCrown
export const copper=n=>Math.round(n*unit)
export const silver=n=>copper(n)/perSilver
export const amountOf=n=>n/unit
export const exactCoin=n=>Number.isFinite(n)&&Number.isSafeInteger(copper(n))&&amountOf(copper(n))===n
export const plusCoin=(a,b)=>amountOf(copper(a)+copper(b))
export function crowns(n,short=false){
 const value=copper(n),abs=Math.abs(value),s=Math.floor(abs/perSilver),c=abs%perSilver
 return (value<0?'−':'')+(s||!c?s+(short?'s':' silver'):'')+(s&&c?' ':'')+(c?c+(short?'c':' copper'):'')
}
export const rations=n=>n+(n===1?' ration':' rations')
