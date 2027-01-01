// What is wanted along the roads, and roughly where. on: the road, at: metres
// along it (from the far end when back is set), w and d: the ground it needs.
const livery={w:22,d:27,r:19.5,own:true,near:260,pull:.006}
export const plan=[
 {id:'livery.west',on:'west-veil',at:60,...livery},
 {id:'livery.elm',on:'elm-drift',at:380,...livery},
 {id:'livery.salt',on:'salt-rook',at:110,...livery},
 {id:'livery.crown',on:'rook-crown',at:40,back:true,...livery},
 {id:'livery.bell',on:'crown-bell',at:230,back:true,...livery},
 {id:'livery.pine',on:'pine-tarn',at:30,...livery}
]
