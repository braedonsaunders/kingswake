// Sounding runs, from Shanty Bay out towards the West Arm. The two
// straight leads through the rock leave room to line up before entering.
export const cuts=[
 [[-36376,6144],[-36587,5884]],
 [[-36675,5696],[-36675,5590],[-36700,5554],[-36755,5536],[-36770,5513],[-36767,5400]],
 [[-35648,4892],[-35600,4865],[-35552,4854.5],[-35434,4919.8],[-35366,4918],[-35332,4942],[-35246,4942]]
].map(run=>run.map(([x,z])=>({x,z})))

export function cutAt(x,z){
 if(x< -36790||x> -35226||z<4834||z>6164)return
 if(z<=4962&&x>=-35668)return cuts[2]
 if(z>=5380&&z<=5716&&x<=-36655)return cuts[1]
 if(z>=5864&&x>=-36607&&x<=-36356)return cuts[0]
}
const ease=t=>t*t*(3-2*t)
export function cutBed(run,x,z,h){
 if(h>=0||h<=-2.2)return h
 let d=20
 for(let i=1;i<run.length;i++){
  const a=run[i-1],b=run[i],u=b.x-a.x,v=b.z-a.z
  const t=Math.min(1,Math.max(0,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v)))
  d=Math.min(d,Math.hypot(x-a.x-u*t,z-a.z-v*t))
 }
 // Ease into the undisturbed bed across the shoulders. In the narrow
 // rock throats the last fraction of the old depth pins the waterline.
 const ramp=run===cuts[2]?.2:1
 return Math.min(h,-2.2*ease(Math.min(1,(20-d)/14))*ease(Math.min(1,-h/ramp)))
}

// A 30 m offshore search cannot resolve the two rock passages. Keep
// surveyed turning points between them and let the chart sound each leg.
const points=rows=>rows.map(([x,z])=>({x,z}))
const marks=[
 ...points([[-36402,7955],[-36336,7900],[-35568,7918],[-35500,7848],[-35516,7388],[-35591,7288],
  [-35607,7220],[-35651,7160],[-35666,7036],[-35875,6756],[-36080,6416],[-36288,6204]]),
 ...cuts[0],{x:-36613,z:5776},...cuts[1],
 ...points([[-36765,5308],[-36540,5082],[-36428,5080],[-36352,5067],[-36304,5036],
  [-36204,5031],[-36048,4975],[-35972,4916]]),
 ...cuts[2],...points([[-35124,4923],[-35028,4876],[-34800,4876]])
]
function join(q){
 let at,nearest=240
 for(let i=1;i<marks.length;i++){
  const a=marks[i-1],b=marks[i],u=b.x-a.x,v=b.z-a.z
  const t=Math.min(1,Math.max(0,((q.x-a.x)*u+(q.z-a.z)*v)/(u*u+v*v)))
  const x=a.x+t*u,z=a.z+t*v,d=Math.hypot(q.x-x,q.z-z)
  if(d<nearest){nearest=d;at={i:i-1+t,x,z,d}}
 }
 return at
}
const near=q=>q.x>=-37010&&q.x<=-34560&&q.z>=4614&&q.z<=8195
export function cutCourse(start,end,clear){
 if(!near(start)||!near(end))return
 const a=join(start),b=join(end)
 if(!a||!b||Math.abs(a.i-b.i)<1)return
 const path=marks.slice(Math.floor(Math.min(a.i,b.i))+1,Math.ceil(Math.max(a.i,b.i)))
 if(a.i>b.i)path.reverse()
 if(!path.some(q=>cutAt(q.x,q.z)))return
 if(a.d>8)path.unshift({x:a.x,z:a.z})
 if(b.d>8)path.push({x:b.x,z:b.z})
 path.push({x:end.x,z:end.z})
 if(path.every((q,i)=>clear(path[i-1]||start,q)))return path.map(({x,z})=>({x,z}))
}
