// Unified base for every place animal (settlements, stops, waysides and wonders).
// One set of defaults per kind, with per-animal overrides (coat, size, shy, routine,
// rosette). Both server (server/hunt.js) and client (src/placeAnimals.js) read this.
import {grazeAt} from './paddock.js'
const DAY=2400
import {veuveGanderGagState,VEUVE_CREAMERY_ID} from './settle/veuveGanderCreamery.js'

const {sin,abs,min,max,hypot,PI}=Math
const ease=t=>{const u=min(1,max(0,t));return u*u*(3-2*u)}

export const ANIMAL_KINDS={
 gander:{name:'Gander',hp:16,body:[.20,.30,.68],head:[.22,.62,.09],walk:.92,run:4.4,shy:0,r:4.5,size:1.12,sound:'goose',bird:true,meat:1,returnAfter:DAY},
 goose: {name:'Goose', hp:14,body:[.19,.28,.64],head:[.21,.60,.085],walk:.85,run:4.2,shy:0,r:4.5,size:1.0,sound:'goose',bird:true,meat:1,returnAfter:DAY},
 duck:  {name:'Duck',  hp:9, body:[.13,.22,.32],head:[.17,.30,.075],walk:.68,run:3.6,shy:0,r:4.5,size:.72,sound:'duck',bird:true,meat:1,returnAfter:DAY},
 hen:   {name:'Hen',   hp:8, body:[.12,.18,.38],head:[.14,.36,.07],walk:.65,run:3.4,shy:0,r:4.5,size:.92,sound:'cluck',bird:true,meat:1,returnAfter:DAY},
 pig:   {name:'Pig',   hp:44,body:[.28,.56,.78],head:[.52,.64,.19],walk:.68,run:3.6,shy:0,r:3.5,size:1,sound:'pig',meat:5,returnAfter:DAY},
 sheep: {name:'Sheep', hp:28,body:[.25,.52,.84],head:[.48,.82,.16],walk:.80,run:4.0,shy:0,r:3.5,size:1,sound:'baa',meat:3,returnAfter:DAY},
 goat:  {name:'Goat',  hp:28,body:[.22,.48,.82],head:[.46,.82,.15],walk:.94,run:5.0,shy:0,r:3.5,size:1,sound:'goat',meat:3,returnAfter:DAY},
 cow:   {name:'Cow',   hp:85,body:[.38,.94,1.42],head:[.96,1.34,.26],walk:.92,run:4.0,shy:0,r:4.0,size:1,sound:'moo',meat:8,returnAfter:DAY},
 ox:    {name:'Ox',    hp:110,body:[.42,1.02,1.54],head:[1.02,1.46,.28],walk:.84,run:4.0,shy:0,r:4.0,size:1,sound:'moo',meat:10,returnAfter:DAY},
 horse: {name:'Horse', hp:95,body:[.36,.98,1.58],head:[.98,1.76,.24],walk:1.4,run:7.5,shy:0,r:4.5,size:1,sound:'horse',meat:0,returnAfter:DAY},
 dog:   {name:'Dog',   hp:24,body:[.18,.38,.62],head:[.38,.62,.14],walk:1.2,run:6.2,shy:0,r:6.5,size:.88,sound:'dog-bark',meat:0,returnAfter:DAY},
 cat:   {name:'Cat',   hp:10,body:[.11,.22,.36],head:[.20,.34,.09],walk:.75,run:4.6,shy:0,r:2.8,size:1,sound:null,meat:0,returnAfter:DAY}
}

export const PLACE_BEAST_KINDS=new Set(Object.keys(ANIMAL_KINDS))

export function placeAnimalId(siteId,b,index=0){
 return siteId+'.beast.'+(b?.id||(b?.kind||'beast')+'.'+index)
}

export function placeAnimalTraits(b){
 const base=ANIMAL_KINDS[b?.kind]||ANIMAL_KINDS.hen
 return {
  ...base,
  kind:b?.kind||'hen',
  id:b?.id,
  name:b?.name||base.name,
  coat:b?.coat,
  size:b?.size??base.size,
  r:b?.r??base.r,
  shy:b?.shy??base.shy,
  walk:b?.walk??base.walk,
  run:b?.run??base.run,
  routine:b?.routine||'graze',
  rosette:!!b?.rosette,
  graze:b?.graze!==false,
  returnAfter:b?.returnAfter??base.returnAfter
 }
}

// Pure site-local pose for a calm place animal at lake clock `time`.
// Heading `a` follows the shared beast convention: local -Z faces forward.
export function placeAnimalPose(site,b,index,time=0,siteState,players){
 const traits=placeAnimalTraits(b)
 const seed=b.seed??(((index*17+(site?.seed||site?.index||1)*13)%97)/97)

 if(traits.routine==='veuve-gander'){
  const chaosAt=siteState?.[VEUVE_CREAMERY_ID+'.gagChaosAt']??-999
  const chaos=chaosAt+30>time?(siteState?.[VEUVE_CREAMERY_ID+'.gagLevel']||1):0
  const g0=veuveGanderGagState(time,chaos),g1=veuveGanderGagState(time+.08,chaos)
  const v=hypot(g1.gx-g0.gx,g1.gz-g0.gz)/.08
  return {
   x:g0.gx,y:g0.gy,z:g0.gz,a:g0.gyaw+PI,v,
   graze:0,sit:0,sleep:0,look:0,
   flap:g0.wingFlap,lunge:g0.neckStretch,bill:g0.billOpen,waddle:g0.waddle,featherBurst:g0.featherBurst
  }
 }

 if(traits.routine==='magistrate-goose'){
  const paid=time-(siteState?.[site.id+'.bar']??-100)
  const u=ease((paid-.6)/2),v2=ease((paid-13)/2)
  const u1=ease((paid-.52)/2),v1=ease((paid-12.92)/2)
  const waiting=(players||[]).some(pl=>pl?.pair?.s===site.id&&pl.pair.u>time)
  const clock=((time%21)+21)%21
  const sit=waiting?0:ease(clock-7)*ease(15-clock)*ease(paid-15)
  const hiss=!waiting&&clock>2&&clock<3&&paid>=15
  const x=(b.x??0)-2*(u-v2),z=b.z??1
  const vel=abs((u1-v1)-(u-v2))*2/.08
  const scan=waiting?.52*sin(time*2.2):0
  const turn=PI/2*(ease(paid-12)*ease(16-paid)-ease(paid*2)*ease(3.4-paid))
  const nod=paid>=0&&paid<2.2?.5*sin(PI*min(1,paid/.8)):0
  const lunge=hiss?.9:max(nod,paid>=15?.65*ease((clock-1.6)*2)*ease((3.6-clock)*2):0)
  return {
   x,y:0,z,a:(b.a||0)+PI+turn+scan,v:vel,
   graze:0,sit,sleep:0,look:waiting?.45*sin(time*3):0,
   flap:hiss?.45:0,lunge,bill:hiss?.9:0,waddle:0,featherBurst:0
  }
 }

 if(traits.routine==='recline-prize'){
  return {
   x:b.x,y:b.y??0,z:b.z,a:b.a??1.33,v:0,
   graze:0,sit:1,sleep:.72,look:.16*sin(time*.35+seed*7),
   flap:0,lunge:0,bill:0,waddle:0,featherBurst:0
  }
 }

 if(traits.routine==='coop'){
  return {
   x:b.x,y:b.y??0,z:b.z,a:b.a??0,v:0,
   graze:0,sit:1,sleep:0,look:.28*sin(time*.7+index*2),
   flap:0,lunge:0,bill:0,waddle:0,featherBurst:0
  }
 }

 const speed=traits.walk*(traits.bird||traits.kind==='dog'?1:.7)
 const rest=traits.bird?5:traits.kind==='dog'?6:9
 const g=grazeAt(b,seed,time,speed,traits.r,rest)
 const graze=!g.v&&traits.graze&&sin(time*(traits.bird?2.4:.13)+index*2.1+seed*9)>(traits.bird?.35:-.2)?1:0
 return {
  x:g.x,y:b.y??0,z:g.z,a:g.a,v:g.v,
  graze,sit:0,sleep:0,look:.45*sin(time*.45+index*3+seed*7),
  flap:0,lunge:0,bill:0,waddle:0,featherBurst:0
 }
}
