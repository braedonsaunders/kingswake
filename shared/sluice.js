import {hasFlag,flying} from './colours.js'
import {byRoad} from './marches.js'
import {campPoint} from './combat.js'

const camp=byRoad.get('den-mouth'),c=Math.cos(camp.facing),s=Math.sin(camp.facing)
export const chain=campPoint(camp,30,9)
export function chainUp(land){
 const m=land?.encounters?.[camp.id]
 return !(m?.cut||m?.cleared||m?.retired||m?.blown)
}
// Sweep the hull across the gate in jetty coordinates. The catches swing
// outwards, so a boat already at the jetty can always come away.
export function stoppedByChain(land,from,to,h){
 const x=from.x-chain.x,z=from.z-chain.z,dx=to.x-from.x,dz=to.z-from.z
 if(Math.abs(x)>50+Math.abs(dx)||Math.abs(z)>50+Math.abs(dz)||!chainUp(land))return false
 const v=x*s+z*c,dv=dx*s+dz*c
 if(v<0||dv>=0)return false
 const yaw=from.yaw+camp.facing,half=(h.L-h.B)*.5
 const reach=h.B*.5+half*Math.abs(Math.cos(yaw))
 if(v+dv>reach)return false
 const u=x*c-z*s,du=dx*c-dz*s,edge=11+h.B*.5+half*Math.abs(Math.sin(yaw))
 const a=u+du*Math.max(0,(reach-v)/dv),b=u+du*Math.min(1,(-reach-v)/dv)
 return Math.min(a,b)<edge&&Math.max(a,b)>-edge
}

// Warren Bay. The shoals split the narrows into four wet cuts. Keep the
// whole sounding line under watch, even where a dugout can barely float.
export const warren={
 x:-32420,north:1500,south:3400,
 cuts:[[2087,2217],[2310,2429],[2558,2594],[2598,2742],[3276,3322]],
 stations:[[-32530,2167],[-32456,2337],[-32466,2681],[-32372,2375]],
 voice:{
  west:'Six trips with the casks. A little voice through the boards asked me for a drink. Six chances I had.',
  reason:'We watered the iron ship at Sylhaven. My people will hear it from me. No strangers through the lamps.',
  small:'Turn west. Come back under sail. A sloop with the fir aloft will do.',
  bare:'West with you. Only the fir goes through. Ask Nell Hake at Still Water.',
  hoist:'You have the fir. Run it up. I can keep them looking at the flag.',
  pass:'The fir. Let her through. Mind your head under the lifting spars.'
 }
}
export function cleared(p,s,tier){
 return p?.jobs?.warren||tier>=3&&hasFlag(p,'elf')&&flying(s)==='elf'
}
export function checkedAtWarren(p,from,to,h){
 if(to.x<=from.x||from.x>warren.x||to.x<warren.x-h.L*.5-1)return false
 const edge=warren.x-1-h.B*.5-(h.L-h.B)*.5*Math.abs(Math.sin(from.yaw))
 if(to.x<edge)return false
 const k=Math.max(0,(edge-from.x)/(to.x-from.x)),z=from.z+(to.z-from.z)*k
 return z>=warren.north&&z<=warren.south&&!cleared(p,from,h.tier)
}

// The two sides of a reach share a capstan. Use the same posts for the
// harbour reflection, the beacon lenses and the feet of the lifting spars.
export const spans=warren.cuts.flatMap(([a,b])=>{
 const n=Math.round((b-a)/42)
 return Array.from({length:n},(_,i)=>({z:a+(i+.5)*(b-a)/n,r:(b-a)/(2*n)}))
})
export const posts=Array.from(new Set(spans.flatMap(({z,r})=>[z-r,z+r]).map(v=>Math.round(v*100)/100)))
