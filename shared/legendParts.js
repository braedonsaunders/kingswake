// The ten working parts travel with the flagship. They share its fittings
// book with the two trophies the captain can use by hand.
export const legendSlots=Object.freeze({
 swivel:'queen',hull:'tongs',ram:'match',sails:'needle',weapons:'raid',
 siege:'ox',wheel:'warden',armour:'bellows',cannons:'assize',lantern:'night'
})
export const legendary=(s,slot)=>Object.hasOwn(legendSlots,slot)&&s?.relics?.[slot]===legendSlots[slot]

// Only a won fitting counts. An escort flag, tracing or copied plan cannot
// grant a part. A hand on a friend's deck outfits their own ship.
export function fitLegends(p,stored){
 const s=p.own||p.ship
 if(!s||!p.seaPrizes)return
 for(const [slot,id] of Object.entries(legendSlots)){
  if(p.seaPrizes[id]!==true)continue
  if(stored?.relics)delete stored.relics[slot]
  ;(s.relics??={})[slot]=id
 }
}

export const lanternLit=p=>p?.ship?.active&&(!p.travel||p.travel.aboard)&&legendary(p.ship,'lantern')
export const legendUse={
 raid:'Pike’s blades · Crew strike harder when boarding.',
 ox:'Pitch thrower · Longer burning shots from the foredeck.',
 bellows:'Wing mail · Saves one hand in five when boarding.',
 match:'Tusk ram · Breaks ice. Strike bow first to ram.',
 needle:'Squall’s silk · More speed under sail.',
 tongs:'Marsh armour · Resin and timber take a fifth of a hull blow.',
 assize:'Grubb’s guns · Longer broadsides. Round shot bites through armour.',
 queen:'Crow’s swivels · Load grape and fire the foredeck gun to sweep a deck.',
 warden:'Salvage wheel · Turns tighter and holds a course in heavy weather.',
 night:'Pale lantern · Thins fog, steadies hands and restores Will at sea.'
}
