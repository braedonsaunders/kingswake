// Unified base for every place animal (settlements, stops, waysides and wonders).
// One set of defaults per kind, with per-animal overrides (coat, size, shy, routine,
// rosette). Both server (server/hunt.js) and client (src/placeAnimals.js) read this.
import {grazeAt} from './paddock.js'
const DAY=2400

const {sin}=Math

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
