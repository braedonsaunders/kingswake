// Nine post-visit letters from the people of the wild places:
// six written to the player (held at the nearest town noticeboard after a visit)
// and three carried hand-to-hand via existing settlement delivery jobs in wild-west.js.
// Every consequence is per lake (w.province.sites.state / w.province.jobs.changes),
// visible to everybody, and survives a server restart.
const {floor,max,min}=Math
export const DAY=2400
export const INLAND_BASE_DAYS=6940

export const inlandDays=w=>INLAND_BASE_DAYS+floor(max(0,w?.time||0)/DAY)
export function bridgePlanks(state){
 const rec=state?.['half-bridge.planks']
 const givers=Array.isArray(rec?.by)?rec.by.length:typeof rec==='number'?rec:0
 return {givers,added:min(3,givers),missingOld:givers>=4}
}

const met=(p,id)=>!!(p?.oddDays?.some(([k])=>k===id)||p?.sights?.includes(id)||p?.odd?.includes(id))

export const wildLetters=[
 {
  id:'mr-amory',site:'mr-amory',towns:['salt','kiln'],
  from:'Mrs. Amory',place:'Off Iron Island',
  head:'Thank You For Not Waking Arthur',
  summary:'A neat folded note in lavender ink, left for the traveller who drifted past Iron Island.',
  unlocked:p=>met(p,'mr-amory')||!!p?.tales?.includes('amory-towed'),
  body:()=>[
   'My dear traveller,',
   'Word reached the landing that you found Arthur afloat off Iron Island and had the good sense not to wake him. He has been trying to finish that nap since the Dominion Day picnic of eighty-nine, and I should hate to see him start over.',
   'If you drift past his green skiff again, would you be so kind as to tuck my grocery list under the middle thwart? Two pounds of tea, salt pork, and twine. He always finds it eventually, and it saves me shouting across the bay.',
   'Yours gratefully, Mrs. Amory'
  ]
 },
 {
  id:'inland-light',site:'inland-light',towns:['kiln','tarn'],
  from:'Martin Oakes, Keeper',place:'The Inland Light',
  head:'Official Certificate, South Ridge Light',
  summary:'Stamped in red wax from the bush lighthouse south-east of Red Kilns.',
  unlocked:p=>met(p,'inland-light')||!!p?.tales?.includes('inland-watch'),
  body:(p,w)=>{
   const days=inlandDays(w).toLocaleString('en-US')
   return [
    'To the Competent Watchman,',
    `Following your inspection of the gallery and brass shutter, I have the honour to enclose a certified copy of our record: nineteen years in the pines, ${days} days running, and not a single steamer, schooner or skiff wrecked upon this ridge.`,
    'I have painted a proper chalk tally board for the porch and hung a second brass lantern beside the door so passing timber cruisers may verify the figure by night as well as by day.',
    'With steady wicks, Martin Oakes, Keeper'
   ]
  }
 },
 {
  id:'grand-nipissing',site:'grand-nipissing',towns:['crown','white'],
  from:'Edmund Bramble, Desk',place:'The Grand Nipissing',
  head:'Statement of Account, Fifth Landing',
  summary:'Printed on heavy cream hotel stationery with an engraved staircase at the top.',
  unlocked:p=>met(p,'grand-nipissing')||!!p?.tales?.includes('grand-guest'),
  body:()=>[
   'Dear Patron,',
   'Please find enclosed your statement for Suite Five (Open Air, Unobstructed Lake Exposure) at The Grand Nipissing: zero crowns, complimentary to early guests of the house. The Kingston directors assure me the walls are on the autumn barge.',
   'Until your return, I have bolted a brass Reserved plate to the fifth landing rail and placed a strapped valise beside the bench so nobody mistakes your suite for the veranda.',
   'At your service, Edmund Bramble, Desk Clerk'
  ]
 },
 {
  id:'hatch-and-dispatch',site:'hatch-and-dispatch',towns:['bell','pine'],
  from:'Agnes & Walter Trew',place:'Hatch and Dispatch',
  head:'Regarding Your Ring at the Door',
  summary:'Written from opposite ends of the same sheet in two very different hands.',
  unlocked:p=>met(p,'hatch-and-dispatch')||!!p?.tales?.includes('rang-hatch')||!!p?.tales?.includes('rang-dispatch'),
  body:()=>[
   'Dear Caller, You rang plainly for the midwife, and I will thank you not to listen to my brother, who thinks every brass note on Highway 11 is an order for cedar boards. Warm flannel is always ready on the blue side. Yours, Agnes Trew.',
   'P.S. (Turned upside down in black ink): The cadence of your pull was unmistakably solemn and measured, and therefore belonged to the east door. To end the dispute, we have hung a third painted bell-pull marked BOTH squarely between our doors. W. Trew.'
  ]
 },
 {
  id:'standing-argument',site:'standing-argument',towns:['bell'],
  from:'Phineas & Ambrose Pratt',place:'The Standing Argument',
  head:'Formal Demand For Recount',
  summary:'Sealed with pine pitch and accompanied by six inches of chalked string.',
  unlocked:p=>met(p,'standing-argument')||!!p?.tales?.includes('voted-line')||!!p?.tales?.includes('checked-stump'),
  body:(p,w)=>{
   const st=w?.province?.sites?.state||{}
   const west=st['standing-argument.do.vote-west']||0,east=st['standing-argument.do.vote-east']||0
   const who=east<west?'Ambrose':'Phineas',other=east<west?'Phineas':'Ambrose'
   return [
    'Dear Witness,',
    `Since your visit to our boundary stump, ${other} has been strutting on his porch as though a handful of gravel settled a question of surveyor’s truth. The cedar clearly leans my way when the dew dries.`,
    'I have stretched a second fresh chalk string across the heartwood and planted a tin Recount flag beside it. Kindly inspect both strings on your next trip down Highway 11 before my brother moves the first one again.',
    `Yours in strict equity, ${who} Pratt`
   ]
  }
 },
 {
  id:'half-bridge',site:'half-bridge',towns:['elm','west'],
  from:'Lottie Spicer, Bridge Clerk',place:'The Half-Bridge',
  head:'Official Receipt #412, Pier Three Fund',
  summary:'Stamped on carpenter’s brown paper with a smell of cedar sawdust.',
  unlocked:(p,w)=>!!(p?.wonders?.['half-bridge.do.fund-half']>0||w?.province?.sites?.state?.['half-bridge.planks']?.by?.includes(p?.id)),
  body:(p,w)=>{
   const {givers,added,missingOld}=bridgePlanks(w?.province?.sites?.state)
   const g=max(1,givers),a=max(1,added)
   const work=missingOld
    ?'Our crew laid all three fresh pine planks off pier two, though the spring current appears to have borrowed an older board further back while our backs were turned.'
    :`Your subscription brings us to ${g===1?'one subscriber':g+' subscribers'} and ${a} fresh pine ${a===1?'plank':'planks'} bolted cleanly onto the river end, with the brass receipt box set beside the lantern.`
   return [
    'Subscriber Receipt #412,',
    `Received with thanks: one crown toward the far half of Township Bridge No. 4. ${work}`,
    'Work resumes Thursday, provided the far township agrees to meet us in the middle. Keep your receipt dry.',
    'Lottie Spicer, Clerk of Works'
   ]
  }
 }
]

export const wildLetterById=new Map(wildLetters.map(l=>[l.id,l]))
export const carriedLetterJobs={
 'after-you':'after-you.walter-letter',
 'miss-pells-school':'miss-pells-school.anselme-letter',
 'the-hermits':'the-hermits.owen-letter'
}

export function mailFor(townId,p,w){
 if(!p)return []
 return wildLetters.filter(l=>l.towns.includes(townId)&&l.unlocked(p,w)).map(l=>({
  id:l.id,from:l.from,place:l.place,head:l.head,summary:l.summary,
  read:!!p.tales?.includes('letter.'+l.id)
 }))
}

export function renderLetter(l,p,w){
 const paras=l.body(p,w)
 return {
  title:l.head,
  over:`${l.from} · ${l.place}`,
  html:paras.map(t=>'<p>'+t+'</p>').join('')
 }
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
