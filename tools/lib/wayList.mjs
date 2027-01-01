// What is wanted along the roads, and roughly where. on: the road, at: metres
// along it (from the far end when back is set), w and d: the ground it needs.
const livery={w:22,d:27,r:19.5,own:true,near:460,set:7,pull:.006}
export const plan=[
 {id:'livery.west',on:'west-elm',at:150,...livery},
 {id:'livery.elm',on:'west-elm',at:300,back:true,...livery},
 {id:'livery.salt',on:'saint-salt',at:160,back:true,...livery},
 {id:'livery.saint',on:'saint-salt',at:420,...livery},
 {id:'livery.bell',on:'bell-cairn',at:60,...livery},
 {id:'livery.pine',on:'pine-tarn',at:30,...livery}
]
