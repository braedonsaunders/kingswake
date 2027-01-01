// Fetch the dedicated model only when approaching the place it depicts.
// Importing a drawing registers its detailed buildings and yard props.
const views=new Map()
const drawings={
 'mist-hook':()=>import('./mistHookArt.js').then(m=>m.distantMistHook),
 'chain-strider':()=>import('./chainStriderArt.js').then(m=>m.distantChainStrider),
 'ice-hut-hamlet':()=>import('./iceHutHamletArt.js').then(m=>m.distantIceHutHamlet),
 'glass-well-scow':()=>import('./glassWellScowArt.js').then(m=>m.distantGlassWellScow),
 'monarch-drydock':()=>import('./monarchDrydockArt.js').then(m=>m.distantMonarchDrydock),
 'listing-range-light':()=>import('./listingRangeLightArt.js').then(m=>m.distantListingRangeLight),
 'house-barge':()=>import('./houseBargeArt.js').then(m=>m.distantHouseBarge),
 'noelville-fairground':()=>import('./noelvilleFair.js').then(m=>m.distantNoelvilleFair),
 'st-charles-creamery':()=>import('./stCharlesCreamery.js').then(m=>m.distantStCharlesCreamery),
 'lavigne-lime-works':()=>import('./lavigneLimeWorksArt.js').then(m=>m.distantLavigneLimeWorks),
 'wolseley-timber-slide':()=>import('./wolseleyTimberSlideArt.js').then(m=>m.distantWolseleyTimberSlide),
 'casimir-saw-camp':()=>import('./casimirSawCampArt.js').then(m=>m.distantCasimirSawCamp),
 'scollard-toll-smithy':()=>import('./scollardTollSmithyArt.js').then(m=>m.distantScollardTollSmithy),
 'veuve-gander-creamery':()=>import('./veuveGanderCreameryArt.js').then(m=>m.distantVeuveGanderCreamery),
 'wolseley-bush-lookout':()=>import('./wolseleyBushLookoutArt.js').then(m=>m.distantWolseleyBushLookout),
}
export const landmarkIds=Object.keys(drawings)
export async function prepareLandmark(id){
 if(!views.has(id))views.set(id,await drawings[id]())
}
export function distantLandmark(b,s){
 views.get(s.id)?.(b,s)
}
