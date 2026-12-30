// Metres in lake coordinates. A joint crosses the rock wherever
// dot(normal, position) + offset is a multiple of spacing.
const planes=[
 {x:-.15,y:1,z:-.12,spacing:3.9,offset:0},
 {x:1,y:.13,z:.37,spacing:9,offset:2},
 {x:-.34,y:.23,z:1,spacing:13,offset:5}
]
export const rockPlanes=()=>planes
export function toJoint(p,x,y,z){
 const d=p.x*x+p.y*y+p.z*z+p.offset
 return Math.round(d/p.spacing)*p.spacing-d
}

// Full metre returns cover both faces of the Highway 64 narrows.
// Keep the bridge embankments and the head of the bay out of the blend.
export function narrows(x,z,margin=0){
 const edge=Math.max(Math.abs(x+30800),Math.abs(z-2640))-margin
 return edge>=180?0:Math.min(1,(180-edge)/34)
}
