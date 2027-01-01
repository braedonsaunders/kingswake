// Packed intermediates go on the same shelves, ships and market boards as
// their ingredients. Append to this list: old port quotes are positional.
export const refined={
 peg:{name:'Wooden pin',weight:.15,base:14,from:'Crafting table'},
 bar:{name:'Steel billet',weight:1.5,base:76,from:'Bellows furnace'},
 nsteel:{name:'Nickel steel',weight:1.5,base:488,from:'Bellows furnace'},
 leather:{name:'Leather',weight:.6,base:175,from:'Tanner’s frame'},
 spirit:{name:'Extract',weight:.25,base:69,from:'Apothecary still'},
 ink:{name:'Ink',weight:.2,base:84,from:'Writing desk'},
 ribs:{name:'Living-timber ship ribs',weight:4,base:1780,from:'Crafting table or Pine-Hollow Weaver'}
}
export const refinedNames=Object.fromEntries(Object.entries(refined).map(([k,o])=>[k,o.name.toLowerCase()]))
export const refinedWeights=Object.fromEntries(Object.entries(refined).map(([k,o])=>[k,o.weight]))

// Supply ports first, then the workshops that pay a premium. Nickel travels
// east from the West Arm, garnet from the north shore and Callander, soft
// stone from the French River and Meadow Bay. Do not reorder other trades.
export const localTrade={
 nickel:[['veil','thorn','west'],['kiln','ash','crown']],
 garnet:[['lamp','bell','crown'],['west','thorn','kiln']],
 soapstone:[['elm','drift','tarn'],['thorn','rook','ash']],
 maple:[['oak','pine','drift'],['cairn','salt','white']],
 gum:[['bell','tarn'],['west','lamp','oak']],
 peg:[['oak','drift'],['kiln','crown','ash']],
 bar:[['thorn','kiln','ash'],['elm','salt','pine']],
 nsteel:[['kiln','crown'],['oak','saint','white']],
 leather:[['veil','oak'],['cairn','white','bell']],
 spirit:[['tarn','saint'],['west','bell','thorn']],
 ink:[['drift','elm'],['lamp','salt','rook']],
 heartwood:[['pine','bell'],['cairn','lamp','thorn']],
 bark:[['oak','bell'],['ash','tarn','kiln']],
 resin:[['oak','pine'],['saint','white','west']],
 ribs:[['oak','bell'],['lamp','salt','rook']]
}
