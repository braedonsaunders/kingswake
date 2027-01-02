import {heading,brushAt} from '../shared/rules.js'

// The two tools share a licence and the old stroke numbers on the wire.
// Even a full eight-slot belt keeps all its assignments.
export const shapes=[
 ['dig','Dig',2],['fill','Fill',1],['level','Level',3],['smooth','Smooth',3],
 ['ramp','Ramp',6],['steps','Steps',5],['tunnel','Tunnel',15],['shaft','Shaft',4],['detail','Detail',0]
]
export const kit=[
 ['ladder','Ladder',11,{wood:1}],['prop','Prop',12,{wood:2}],['lift','Lift',13,{wood:5,ore:3,tools:1}],
 ['cart','Cart rail',14,{wood:3,ore:2}],['dam','Dam',8,{wood:3}],['pump','Pump',9,{wood:2,ore:1}],
 ['steam','Bucket chain',10,{ore:4,tools:1}],['lamp','Candle post',null,{wood:1,ore:1}],['blast','Blast',7,{ammo:1}]
]

// Round off a bump without taking the floor of a neighbouring shaft
// or the top of a cliff as the height of the path.
export function smoothHeight(g){
 const q=g.walker,b=brushAt(g.stroke,g.width),t=g.shore
 const hit=t.ray({x:q.x,y:q.y+1.4,z:q.z},heading(q.yaw,q.pitch),12)
 if(!hit)return q.y
 let y=0
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,h=t.floor(hit.x+Math.sin(a)*b.r,hit.y+.6,hit.z+Math.cos(a)*b.r)
  y+=Math.max(hit.y-.55,Math.min(hit.y+.55,h))
 }
 return Math.round(y*12.5)/100
}

// Use the same column as the server. The bottom can be hundreds of
// metres below the surface, long past the end of a sight ray.
export function levelWork(d){
 if(!d.ok)return ''
 const h=d.hits?.find(e=>e.fill)??d.hit
 if(!h||h.hi==null)return ''
 const depth=Math.abs(h.y-h.level)
 return (h.fill?'Fills ':'Cuts ')+depth.toFixed(depth<.1?2:1)+' m in one stroke'
}
