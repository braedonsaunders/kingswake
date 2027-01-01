// The crown lies bow out, with a second clear fairway to the east. The
// sill is inside the stone, so no sliver of open lake shows at the join.
export const slip={x:2369,z:3579,axis:-10,mid:62,half:10,length:34,sole:-1.2,keel:1.46,quay:1.1}
export const coffer={x:slip.x+slip.axis,z:slip.z+slip.mid,w:slip.half+.15,d:slip.length+.15}
export const drained=(x,z)=>Math.abs(x-coffer.x)<coffer.w&&Math.abs(z-coffer.z)<coffer.d

// Level planks and flights are used for the walk, the drawing and the bake.
// A flight falls from its north end (y) to its south end (to).
export const walks=[
 {x:0,z:-34.5,w:53,d:14,y:7.65},
 {x:0,z:-26,w:53,d:3,y:7.65},
 {x:0,z:-21,w:3.2,d:7,stair:true,y:7.65,to:4.7},
 {x:-.85,z:-16,w:4.9,d:3,y:4.7},
 {x:-1.85,z:-10.5,w:2.8,d:8,stair:true,y:4.7,to:3.1},
 {x:-.42,z:-5.25,w:5.67,d:2.5,y:3.1},
 {x:1.05,z:0,w:2.7,d:8,stair:true,y:3.1,to:1.1},
 {x:3.72,z:6,w:8.56,d:4,y:1.1},
 {x:5.5,z:12,w:5,d:8,y:1.1},
 {x:1.79,z:11.9,w:2.42,d:1.68,y:2.13},
 {x:2.68,z:9.53,w:1.2,stair:true,d:3.06,y:1.1,to:2.13},
 {x:7,z:-5.64,w:4.52,d:2.52,y:2.56},
 {x:1,z:21,w:50,d:10,y:1.1},
 {x:-10,z:27,w:28,d:2,y:1.1},
 {x:-10,z:32,w:4,d:8,y:1.1,to:-1.2},
 {x:-10,z:62,w:20,d:68,y:-1.2},
 {x:-14.5,z:70.25,w:1.35,d:3.5,y:-1.2,to:.32,stair:true},
 {x:-14.5,z:74.5,w:1.35,d:5,y:.32},
 {x:-22,z:62,w:4,d:68,y:1.1},
 {x:2,z:62,w:4,d:68,y:1.1},
 {x:24,z:61,w:4,d:70,y:1.1},
 {x:-10,z:97.2,w:28,d:2.4,y:1.1},
 {x:-3,z:92,w:2.6,d:8,y:-1.2,to:1.1},
 {x:5,z:65,w:2,d:58,y:.52},
 {x:5,z:31,w:2,d:10,y:1.1,to:.52},
 {x:-6,z:99.4,w:6,d:2,y:.53},
 {x:-19,z:99.4,w:6,d:2,y:.53},
 // Pipet's gallery. Climb the outside of the west wall, or the stair
 // opposite it from the line of the member berth.
 ...[-22,2].map(x=>({x,z:43,w:1.85,d:17,stair:true,y:7.4,to:1.1})),
 {x:-10,z:33,w:27,d:3,y:7.4}
]
// Pier half-extents for the same hull contacts used by the town pilots.
export const yardPiers=[[-9,62,15,36.2],[24,61,2,35],[1,21,25,5],[3,10,5,6]]
 .map(([x,z,w,d])=>({x:slip.x+x,z:slip.z+z,w,d,a:0,material:'pier'}))
export const blocks=[40,46,52,58,66,72,78,84]
export const cranes=[[-22,58,23,1],[2,76,19,-1]]
export const slipWalls=[
 ...[-1,1].map(e=>({x:e*26.4,z:-34.5,w:.2,d:14,y:7.65,top:13})),
 {x:0,z:-41.4,w:53,d:.2,y:7.65,top:13},
 ...[-1,1].map(e=>({x:e*14.5,z:-27.6,w:24,d:.2,y:7.65,top:13})),
 ...[-22,2].map(x=>({x,z:62,w:4,d:68,y:-6,top:1.1})),
 {x:-10,z:27,w:20,d:2,y:-5,top:1.1},
 {x:-10,z:97.2,w:20,d:2.4,y:-6.5,top:1.1},
 ...blocks.map(z=>({x:-10,z,w:1.4,d:1.36,y:-1.2,top:1.46})),
 ...cranes.map(([x,z])=>({x,z,w:1.7,d:1.6,y:1.1,top:16}))
]

export const pine={id:'914q98',x:3367.5,z:1266.5}
export const redBoat='slip:kee',punt='slip:nora'
export const loanBoats=[redBoat,punt]
export const berth=id=>id===redBoat?['long-slip',7.55,33,Math.PI]:['strait-ferry',-2.55,102,Math.PI]
export const slipJobs=['penny','saw','sash','nose','pine','door','line'].map(k=>'sunday.'+k)
export const hullStage=w=>{
 const work=w?.province?.jobs?.changes
 if(work)for(let i=sundayJobs.length-1;i>=0;i--)if(work[sundayJobs[i]]?.sunday)return i+1
 return 0
}
export const sling={x:slip.x-7.8,z:slip.z+62,r:2.5}
export const winch={x:slip.x-17,z:slip.z+62,r:2.6}

export const spareNote='Sunday already carries the first piece. Check it in place and make the matching spare for the next lift.'

// The first seven jobs are already in sailors’ journals. Append to the
// register so that even an old service receipt keeps its station number.
export const proofJobs=['pads','cage','horse','scoop','knocks','drum','proof'].map(k=>'sunday.'+k)
export const sundayJobs=[...slipJobs,...proofJobs]
export const ironFace={id:'8mfv9j',x:2338.57,z:-2121.49}
export const testBoat={x:-14.5,z:74.5,y:.32}
export const haulPost={x:slip.x+24,z:slip.z+62,y:1.1}
export const stocks={x:slip.x+14,z:slip.z+63,yaw:Math.PI}
export const onStocks=s=>s?.waiting&&s.x===stocks.x&&s.z===stocks.z
export const patterns={night:['sunday.cage','Wick’s shutter cage'],match:['sunday.scoop','Kiln’s red scoop'],queen:['sunday.drum','Crow’s two-speed drum']}
// A drawing records a measurement, never a prize or an occupied mount.
export const measured=(book,id)=>{
 const job=patterns[id]?.[0]
 return !!(book?.done?.[job]||book?.open?.[job]?.drawing)
}
export const atPost=q=>!!q&&!q.ride&&!q.row&&!q.deck&&!q.swim&&!q.aboard&&!q.gang&&Math.hypot(q.x-haulPost.x,q.z-haulPost.z,q.y-haulPost.y)<2.45
