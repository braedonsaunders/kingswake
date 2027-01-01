// Chalk Hive Fieldstone Lime-Works ("Four à Chaux de Chalk Hive")
// Highway 64 West at (-26133, -6485): 7.8 m domed Shield-granite beehive lime kiln,
// timber charging trestle & limestone tramway, steaming cedar whitewash slaking troughs,
// enterable stone burner's shed, whitewashed lime-barrel cooperage, and 3 voiced residents.

export const LIME_ID='lavigne-lime-works'

const {sin,max,min}=Math

// Deterministic kiln draft/ember pulse so firebox glow and smoke plume breathe
// smoothly across client and server, with optional interactive flare boost (0..1).
export function lavigneKilnState(time=0,flare=0){
 const t=Number.isFinite(time)?time:0
 const f=max(0,min(1,flare||0))
 const breath=.5+.5*sin(t*.85+sin(t*.31)*.7)
 const flicker=.5+.5*sin(t*4.7+sin(t*2.1)*1.4)
 const heat=min(1,.58+.22*breath+.10*flicker+.35*f)
 const smokeRate=.65+.25*breath+.55*f
 return {heat,smokeRate,flicker,flare:f}
}
