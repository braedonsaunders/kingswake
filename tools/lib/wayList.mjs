import {landPlaces} from '../../shared/landPlaces.js'
// The surveyed stops already have coordinates in the catalogue.
export const landClaims=landPlaces.map(t=>({id:'land.'+t.id,x:t.x,z:t.z,r:t.big?15:6}))
// What is wanted along the roads, and roughly where. on: the road, at: metres
// along it (from the far end when back is set), w and d: the ground it needs.
const livery={w:22,d:27,r:19.5,own:true,near:260,pull:.006},motor={w:22,d:23,r:17.5,own:true,near:260,pull:.006}
export const plan=[
 {id:'livery.west',on:'west-veil',at:60,...livery},
 {id:'livery.elm',on:'elm-drift',at:380,...livery},
 {id:'livery.salt',on:'salt-rook',at:110,...livery},
 {id:'livery.crown',on:'rook-crown',at:40,back:true,...livery},
 {id:'livery.bell',on:'crown-bell',at:230,back:true,...livery},
 {id:'livery.pine',on:'pine-tarn',at:30,...livery},
 {id:'motor.kiln',on:'drift-kiln',at:70,back:true,...motor},
 {id:'motor.crown',on:'crown-bell',at:120,...motor},
 {id:'hangar.drift',on:'drift-kiln',at:1040,shore:true,w:18,d:26,r:21,near:900},
 {id:'hangar.west',on:'west-lamp',at:470,shore:true,w:18,d:26,r:21,near:200,reach:260},
 {id:'hangar.tarn',on:'pine-tarn',at:320,back:true,shore:true,w:18,d:26,r:21,near:500,reach:200},
 {id:'hangar.crown',on:'rook-crown',at:50,back:true,shore:true,w:18,d:26,r:21,near:400,reach:320},
 {id:'find.horse',on:'elm-drift',at:2100,w:28,d:22,r:18},
 {id:'find.buggy',on:'pine-tarn',at:2600,back:true,w:28,d:22,r:18},
 {id:'find.car',on:'drift-kiln',at:2300,back:true,w:26,d:22,r:17},
 {id:'find.carriage',on:'bell-pine',at:3100,back:true,w:26,d:22,r:17},
 {id:'find.plane',on:'bell-pine',at:1030,shore:true,w:16,d:24,r:20,near:500}
]
