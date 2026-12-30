// Metres in lake coordinates. A joint crosses the rock wherever
// dot(normal, position) + offset is a multiple of spacing.
const planes=[
 {x:-.15,y:1,z:-.12,spacing:3.9,offset:0},
 {x:1,y:.13,z:.37,spacing:9,offset:2},
 {x:-.34,y:.23,z:1,spacing:13,offset:5}
]
export const rockPlanes=()=>planes
