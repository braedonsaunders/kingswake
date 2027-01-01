import {havenById} from './anchorages.js'
import {offset} from './navy.js'
import {isNight} from './talk.js'
import {pays} from './market.js'

// The skiffs wait on the surveyed approach to an existing berth.
// Each buys at the going rate in a different town, plus the duty saved.
export const runs=[
 ['fish','penny','elm','Unstamped salmon'],
 ['ore','thimble','west','Crown iron'],
 ['cloth','gallows','tarn','Contraband silk'],
 ['furs','hook','kiln','Untallied hides']
].map(([key,cove,port,name])=>{
 const h=havenById.get('haven-'+cove)
 return {key,port,name,buyer:h.name,...offset(h.berths[0],0,-112)}
})
export const runFor=key=>runs.find(o=>o.key===key)
export const premium=(n,w,p)=>Math.ceil(n*(isNight(w.time)&&p?.keeps?.includes('shoal-silk')?1.85:1.65))
export const offerFor=(w,p,o,n)=>premium(pays(w,o.port,o.key,n,p),w,p)
