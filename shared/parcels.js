import {distanceKm} from './harbors.js'
import {marketRate} from './regard.js'

// A fixed offer travels with the goods, even when somebody else takes them on.
export const parcels={
 west:['Cedar bailers',{food:2},'cairn','lamp'],
 oak:['Bentwood bows',{wood:4},'thorn','drift'],
 veil:['Wound moss',{food:2},'oak','elm'],
 thorn:['Pike heads',{ore:2},'veil','cairn'],
 cairn:['Stamped weights',{stone:4},'west','salt'],
 elm:['Waxed capes',{food:2},'west','ash'],
 lamp:['Green glass lamps',{stone:4},'saint','rook'],
 saint:['Winter tonics',{food:2},'salt','white'],
 salt:['Pickled eggs',{food:2},'lamp','kiln'],
 kiln:['Firebrick',{stone:5},'ash','pine'],
 rook:['Raven fletching',{wood:4},'ash','crown'],
 white:['Shell knives',{stone:4},'crown','tarn'],
 crown:['Cutlery rolls',{ore:2},'white','saint'],
 bell:['Singing bowls',{stone:4},'pine','rook'],
 pine:['Spar blanks',{wood:5},'tarn','bell'],
 tarn:['Rush mattresses',{wood:4},'kiln','bell'],
 drift:['Salvaged blocks',{wood:4},'elm','kiln'],
 powder:['Felt soles',{wood:4},'lamp','elm'],
 ash:['Clench nails',{ore:2},'rook','drift']
}
export function quote(p,from,to,coin){
 const goods=parcels[from]
 if(!goods||![goods[2],goods[3]].includes(to))return null
 const cost=coin?{gold:Math.round(4*(1-marketRate(p,from)))}:goods[1]
 return {from,to,cost,pay:6+Math.min(7,Math.floor(distanceKm(from,to)/5))}
}
export function sale(bale,id){
 const back=id===bale.from,match=id===bale.to
 return {back,match,reward:back?bale.cost:{gold:match?bale.pay:2}}
}
