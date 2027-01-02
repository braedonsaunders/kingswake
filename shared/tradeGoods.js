// The market keeps a positional price history. Append these after the
// mine samples. The two unlicensed trades never go on a public board.
export const specialities={
 lampwick:{name:'Braided lampwick',weight:.15,base:55,from:'Flax braiders at Still Water and Reed-Hold',ports:['west','veil','elm','lamp','ash']},
 blueSalt:{name:'Blue curing salt',weight:.85,base:85,from:'Salt pans at Hammer Point and Crown Shore',ports:['cairn','salt','oak','tarn','rook']},
 lookingGlass:{name:'Silvered mirrors',weight:1.5,base:145,from:'Glasshouses at Stone Keel and Lothalen',ports:['lamp','bell','crown','white','pine']},
 hornInk:{name:'Horn of gall ink',weight:.32,base:98,from:'Ink makers at Pine-Reach and Silt-Fang',ports:['rook','tarn','saint','elm','thorn']}
}
export const forbidden={
 redWax:{name:'Forged seal wax',weight:.4,reason:'The ferrymen found their mark on a writ that sold their own boats.'},
 nightGlass:{name:'Black signal glass',weight:.65,reason:'The last wreckers hung one over a reef and called it a harbour.'}
}
export const tradeGoods={...specialities,...forbidden}
export const banned=Object.keys(forbidden)
export const parcelSize=10
// Each gig shows a yellow purse. Prices per ten, in the same units
// as market deals. A buyer never sells that good at the same stop.
export const fences=[
 {port:'west',x:-34568,z:4303,name:'Still Water',buy:{redWax:6},sell:{nightGlass:44},line:'Soft wax. Warm it in your hand. Do try to get the king the right way up.'},
 {port:'oak',x:-27780,z:3080,name:'Sylhaven',buy:{nightGlass:9},sell:{redWax:16},line:'The lamp shows red from the back. From the front, a perfectly respectable white.'},
 {port:'elm',x:-13667,z:775,name:'Narrow Port',buy:{},sell:{redWax:29,nightGlass:33},line:'Here. Pass it under my oar. Look cross, as if I owe you money.'},
 {port:'rook',x:7167,z:4211,name:'Pine-Reach',buy:{nightGlass:7},sell:{redWax:37},line:'Knock twice on the gunwale if the patrol turns round.'},
 {port:'crown',x:32863,z:-8149,name:'High-Anchor',buy:{redWax:8},sell:{nightGlass:28},line:'Unmarked. Count the sticks. Count again if it makes you happy.'}
]
export const distanceTo=(s,o)=>Math.hypot(s.x-o.x,s.z-o.z)
export const gigNear=(s,d=74)=>fences.find(o=>distanceTo(s,o)<=d)
export const illicit=k=>typeof k==='string'&&Object.hasOwn(forbidden,k)

// Only the hold can supply a parcel. A second parcel (or a single item
// in the pack) is still exposed even with the board shut.
export function searchAdvice(s,p){
 // A relief helm can sail clear but only the captain can hide a parcel.
 if(p.mate)return 'Sail beyond 480 m from port'
 const loose=banned.reduce((n,k)=>n+(s.goods?.[k]||0)+(p.goods?.[k]||0),0)
 if(!loose)return 'Keep the board shut until they pass'
 if(!s.pocket&&loose===parcelSize&&banned.some(k=>s.goods?.[k]===parcelSize))
  return 'Below 5 mph, hide '+parcelSize+' in Orders or sail beyond 480 m'
 const why=banned.some(k=>p.goods?.[k])?'They search your pack':loose>parcelSize?'Only '+parcelSize+' fit under the board':'Goods in sight'
 return why+' · Sail beyond 480 m from port'
}
