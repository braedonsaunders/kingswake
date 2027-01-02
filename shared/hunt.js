// Animals that can be hunted. Livestock belongs to the farms.
// Body dimensions in metres (half width, half length and back height).
// Antlers, tails and the gap under a belly don't take a shot.
import {watchBlows} from './warAnimals.js'
import {ANIMAL_KINDS} from './animals.js'
import {dens,greatBlows} from './greatBeasts.js'
const bird=(r,l,h,hp=9)=>({hp,body:[r,l,h],head:[l,h,.078],run:4,meat:1})
export const quarry={
 owl:bird(.13,.23,.13,14),peregrine:bird(.102,.194,.11,12),raven:bird(.121,.239,.125,11),canadaGoose:bird(.215,.39,.245,19),
 swan:bird(.29,.57,.36,22),
 rattlesnake:{hp:11,body:[.11,.35,.09],head:[.34,.11,.063],warn:4,stand:1.26,run:1.3,meat:1},
 marten:{hp:9,body:[.069,.18,.19],head:[.26,.22,.069],run:5.7,furs:2},
 fisher:{hp:21,body:[.103,.26,.27],head:[.33,.27,.096],run:6.4,furs:3},
 mink:{hp:10,body:[.057,.17,.151],head:[.24,.141,.056],run:4.8,furs:2},
 muskrat:{hp:13,body:[.105,.18,.16],head:[.16,.17,.065],run:2.5,meat:1,furs:1},
 elk:{hp:83,body:[.36,.84,1.48],head:[.84,1.78,.26],run:8.8,meat:11,hide:2},
 coyote:{hp:26,body:[.17,.39,.57],head:[.41,.58,.15],run:7.5,pelt:1},
 lynx:{hp:32,body:[.18,.32,.56],head:[.36,.6,.14],run:7.2,furs:3},
 wolverine:{hp:64,body:[.16,.39,.43],head:[.38,.36,.14],warn:9,stand:5,run:6.4,pelt:3},
 heron:bird(.13,.21,.83,14),eagle:bird(.19,.33,.48,20),osprey:bird(.15,.28,.28,13),cormorant:bird(.14,.28,.31,13),
 mallard:bird(.12,.24,.22),merganser:bird(.13,.31,.26),loon:bird(.16,.36,.33,14),
 grouse:bird(.14,.23,.31),chickadee:bird(.05,.073,.11,4),woodpecker:bird(.061,.091,.16,5),
 frog:bird(.049,.062,.061,3),turtle:{...bird(.135,.16,.135,15),run:.46},
 squirrel:{...bird(.082,.15,.16),furs:1},chipmunk:bird(.054,.10,.103,6),
 skunk:{...bird(.137,.26,.26,16),run:2.2,furs:1},porcupine:{...bird(.22,.35,.42,28),run:1.2,furs:1},
 otter:{...bird(.13,.39,.22,19),furs:2},beaver:{...bird(.21,.42,.28,26),furs:2},
 bear:   {hp:166,body:[.35,.66,1.04],head:[.61,.9,.23],warn:12,stand:6,run:6.7,meat:10,skin:['bearskin',2]},
 moose:  {hp:135,body:[.43,.98,1.88],head:[1.08,1.83,.32],warn:10,stand:5,run:7.3,meat:14,skin:['moosehide',2]},
 wolf:   {hp:52,body:[.23,.46,.78],head:[.45,.77,.19],warn:18,stand:15,run:7.6,meat:1,pelt:2},
 deer:   {hp:40,body:[.28,.59,1.14],head:[.53,1.32,.21],run:8.2,meat:7,hide:1},
 fox:    {hp:22,body:[.15,.3,.43],head:[.29,.42,.13],run:6.2,furs:2},
 hare:   {hp:13,body:[.15,.22,.3],head:[.14,.31,.11],run:5.6,meat:2,furs:1},
 raccoon:{hp:19,body:[.16,.3,.39],head:[.27,.38,.13],run:4.4,meat:1,furs:1}
}
export const animalSpec=kind=>quarry[kind]||dens[kind]?.quarry||ANIMAL_KINDS[kind]
export const beastScale=(h,k)=>(k===h.n&&h.brood?h.brood[2]:1)*(h.kind==='bear'?1.18:h.kind==='wolf'?1.1:h.kind==='skunk'?1.15:k&&h.kind==='moose'?.86:1)*(.94+.12*((h.seed*37+k*.31)%1))
// Leave 2.04 m between the rower and the jaws at full extension.
// At 3.86 m a snapper could bite forever just beyond the cutlass edge.
export const snapperReach=3.72
export const attacks={
 fang:{wind:.83,lock:.48,reach:1.46,damage:4,rest:2.7,label:'Fangs',sound:'hiss'},
 ...greatBlows,...watchBlows,
 swipe: {wind:.83,lock:.35,reach:2.45,damage:21,rest:1.1,label:'Swipe',sound:'huff'},
 maul:  {wind:1.36,lock:.53,reach:2.72,damage:39,rest:1.72,label:'Slam',sound:'bear',heavy:true},
 leap:  {wind:.88,lock:.41,reach:1.52,damage:15,rest:1.45,label:'Pounce',sound:'huff',speed:8},
 rush:  {wind:1.15,lock:.52,reach:1.92,damage:29,rest:1.5,label:'Rush',sound:'bear',speed:8.6,heavy:true},
 charge:{wind:1.32,lock:.58,reach:2.1,damage:34,rest:1.95,label:'Charge',sound:'moose',speed:10,heavy:true}
}
export const bodyHeight=e=>e.beast?(animalSpec(e.kind)?.body[2]??1)*(e.scale||1):1.9
export const threats=v=>Object.values(v?.tracks||{}).filter(e=>!e.submerged&&e.hp>0&&e.target)

export function butcher(kind,knife=false){
 const spec=animalSpec(kind)
 if(!spec)return {}
 if(spec.goods)return {...spec.goods}
 const {meat,hide,pelt,furs,skin:own}=spec,goods={}
 if(meat)goods.meat=meat
 const [skin,n]=own||(hide?['hide',hide]:pelt?['pelt',pelt]:['furs',furs])
 if(n)goods[skin]=n+(knife?1:0)
 return goods
}
