// Prices and script amounts use the spoken crown. Settle in integer copper,
// including change, and project back to the same gold field for game rules.
const silverPerCrown=10
const perSilver=100,unit=perSilver*silverPerCrown
export const coinRate='1 silver = '+perSilver+' copper'
export function copper(n){
 const scaled=n*unit
 // Once the product has only quarter-copper precision or less, multiplying first
 // can turn .484375 into 484.5 copper and round it up a second time.
 if(Math.abs(scaled)<2**50||!Number.isFinite(scaled))return Math.round(scaled)
 const whole=Math.trunc(n)
 return whole*unit+Math.round((n-whole)*unit)
}
export const silver=n=>copper(n)/perSilver
export const amountOf=n=>n/unit
export const exactCoin=n=>Number.isFinite(n)&&Number.isSafeInteger(copper(n))&&amountOf(copper(n))===n
export const plusCoin=(a,b)=>amountOf(copper(a)+copper(b))
export function crowns(n,short=false){
 if(!Number.isFinite(n))return '—'
 const value=copper(n)
 if(!Number.isSafeInteger(value))return '—'
 const abs=Math.abs(value),s=Math.floor(abs/perSilver),c=abs%perSilver
 return (value<0?'−':'')+(s||!c?s+(short?'s':' silver'):'')+(s&&c?' ':'')+(c?c+(short?'c':' copper'):'')
}
export const rations=n=>n+(n===1?' ration':' rations')

// Trading quantities are copper throughout. Bare numbers mean silver.
export const fromSilver=n=>n*perSilver
export function readAmount(input){
 const match=/^(?:(\d+)\s*s(?:\s*(\d+)\s*c)?|(\d+)\s*c|(\d+))$/i.exec(input.trim())
 if(!match)return 0
 const n=fromSilver(Number(match[1]||match[4]||0))+Number(match[2]||match[3]||0)
 return Number.isSafeInteger(n)?n:0
}
export const pileOf=n=>Math.abs(n)<perSilver&&n?'copperPenny':n%perSilver?'mixedCoin':'gold'
