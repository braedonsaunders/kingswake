// Casimir Saw-Camp & Misery-Whip Yard ("Camp de Scie Casimir")
// the king’s road North-Mid at (-40495, -5797) between St-Charles and West Arm:
// interactive 2-player misery-whip crosscut sawbuck (playable solo with Hector or paired),
// low moss-chinked log Cook-Shanty with side lean-to & hanging iron dinner-triangle,
// tall north-light Saw-Filer's Workshop with clamped crosscut vise, tiered 22-log white-pine
// skidway, ankle-deep bark/sawdust yard with standing felled stumps, stone-ringed outdoor
// cook-fire with hanging bean-kettle, and 3 voiced residents.

export const CASIMIR_ID='casimir-saw-camp'

const {sin,max,min}=Math

// Deterministic misery-whip crosscut saw stroke & sawdust shower state so the blade
// rocks smoothly across client and server, accelerating when players pull the handles.
export function casimirSawState(time=0,boost=0){
 const t=Number.isFinite(time)?time:0
 const b=max(0,min(1,boost||0))
 const rate=1.55+b*1.65
 const phase=t*rate
 const stroke=sin(phase)
 const speed=Math.abs(Math.cos(phase))
 const chips=min(1,.28+speed*.42+b*.45)
 return {stroke,speed,chips,boost:b}
}

// Two-player cooperative Misery-Whip Crosscut Saw session (works solo with shanty-partner
// Hector Belanger or paired with a second player pulling the opposite handle!).
export function createMiseryWhipSession(){
 let pulls=0,cuts=0,partner='hector',lastPuller=null
 return {
  status(){return {pulls,cuts,partner,lastPuller,remaining:3-(pulls%3)}},
  pull(who='player',secondPlayer=null){
   partner=secondPlayer||'hector'
   const alternating=lastPuller&&lastPuller!==who
   const step=secondPlayer&&alternating?1.5:1
   pulls+=step
   lastPuller=who
   let finishedCut=false
   if(pulls>=3){
    pulls-=3
    cuts+=1
    finishedCut=true
   }
   return {
    finishedCut,
    cuts,
    pulls,
    partner,
    paired:Boolean(secondPlayer),
    note:finishedCut
     ?(secondPlayer
      ?`You and ${secondPlayer} draw the six-foot misery-whip clean through the pine butt-log; a golden three-foot block drops into the shavings!`
      :'You and Hector Belanger pull the misery-whip in steady rhythm until the white-pine butt-log splits clean into the sawdust!')
     :'Twin rows of raker teeth bite deep into white pine, spraying pale yellow chips across your boots.'
   }
  }
 }
}

