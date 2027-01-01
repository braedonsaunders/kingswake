// Nine post-visit letters from the people of the wild places:
// six written to the player (held at the nearest town noticeboard after a visit)
// and three carried hand-to-hand via existing settlement delivery jobs in wild-west.js.
// Every consequence is per lake (w.province.sites.state / w.province.jobs.changes),
// visible to everybody, and survives a server restart.
const {floor,max,min}=Math
const DAY=2400
const INLAND_BASE_DAYS=6940

export const inlandDays=w=>INLAND_BASE_DAYS+floor(max(0,w?.time||0)/DAY)
function bridgePlanks(state){
 const rec=state?.['half-bridge.planks']
 const givers=Array.isArray(rec?.by)?rec.by.length:typeof rec==='number'?rec:0
 return {givers,added:min(3,givers),missingOld:givers>=4}
}

const carriedLetterJobs={
 'after-you':'after-you.walter-letter',
 'miss-pells-school':'miss-pells-school.anselme-letter',
 'the-hermits':'the-hermits.owen-letter'
}

// Per-lake visible consequence state for all 9 letter sites.
export function letterConsequence(siteId,w){
 const sState=w?.province?.sites?.state||{}
 const jChanges=w?.province?.jobs?.changes||{}
 if(Object.hasOwn(carriedLetterJobs,siteId))return !!jChanges[carriedLetterJobs[siteId]]
 if(siteId==='half-bridge'){
  const p=bridgePlanks(sState)
  return {box:!!sState['letter.half-bridge'],...p}
 }
 return !!sState['letter.'+siteId]
}
