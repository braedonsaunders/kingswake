// A meeting travels in one row of the lake snapshot. The crews take
// their bearings from that row on both sides of the wire.
export const crossings={
 reeds:{ttl:90,reach:39,shipReach:53},
 diving:{ttl:124,reach:16,shipReach:30},
 fishing:{ttl:120,reach:16,shipReach:30},
 hulk:{ttl:210,reach:15,shipReach:38}
}
export const demands=[
 ['“Two fish. Leave the heads on.”','Lay down the oars'],
 ['“Whose water?”','Answer “Yours till the reeds flower.”'],
 ['“Eggs under you. Lift your blades.”','Lift both blades and bow']
]
export const wreckers=[
 ['gral','Take the line from the diver','“Good rope. It had a boat on it.”'],
 ['dwarf','Help raise the iron','“You keep the nails. I want the hinge.”'],
 ['orc','Offer a ration for a share','“Lunch first. Then piracy.”'],
 ['human','Pull the survivor aboard','“The bell rang from below. We all leaned over the same side.”']
]
export function hail(m,t,speed){
 if(m.state!=='idle')return ''
 if(m.kind==='reeds')return t<m.t0+6?'':Math.abs(speed)>.6?'Give two fish, or stop to answer':demands[m.seed%3][1]
 if(m.kind==='diving')return 'Hold the float for the diver'
 if(m.kind==='hulk')return wreckers[m.seed%4][1]
 return 'Ask about the fishing'
}
export function puntAt(m,t,i){
 if(m.kind!=='reeds')return {x:m.x0,z:m.z0,yaw:m.yaw+Math.PI/2}
 const side=i?-1:1,age=Math.max(0,t-m.t0-3)
 const f=Math.min(1,age/6),leave=m.state==='left'?Math.min(1,(t-m.actAt)/7):0
 const along=side*(m.span||9),across=side*(2.8+10*(1-f*f*(3-2*f)+leave))
 const c=Math.cos(m.yaw),s=Math.sin(m.yaw)
 return {x:m.x0+along*s+across*c,z:m.z0-along*c+across*s,yaw:m.yaw-side*1.87}
}
