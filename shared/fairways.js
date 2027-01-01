// Where the lake is too shallow for a keel and somebody has dug it out: a lane
// of even depth under the water, legs of a straight line from buoy to buoy.
const lanes=[
 // Between the orc island and the south shore, and on under Lothalen.
 {id:'strait',w:36,deep:2.9,at:[[-28990,3415],[-29150,3384],[-29750,3350],[-29960,3170],[-30190,3050]]},
 // The only way through to the far end of the West Arm.
 {id:'lothalen',w:52,deep:2.9,at:[[-30700,2650],[-30835,2594],[-30915,2597],[-30990,2594],[-31150,2594],[-31230,2580],[-31950,2570],[-32290,2560],[-32440,2660]]},
 // Two bars between there and the far towns.
 {id:'reef',w:40,deep:2.9,at:[[-33250,2640],[-33390,2670]]},
 {id:'ledge',w:40,deep:2.9,at:[[-32310,2330],[-32420,2400]]},
 // The Big Cut. A wall of rock closed Shanty Bay until somebody broke it open.
 {id:'bigcut',w:15,deep:2.7,fall:6.5,ledge:true,at:[[-35535,4856],[-35400,4858],[-35215,4834]]}
]
const {hypot,atan2,sin,cos,ceil}=Math
// As pieces of shaped ground, short enough that each belongs to few squares.
export const dug=lanes.flatMap(({id,w,deep,at,fall=8,ledge})=>at.slice(1).flatMap(([X,Z],i)=>{
 const [x,z]=at[i],L=hypot(X-x,Z-z),n=ceil(L/180),yaw=atan2(X-x,Z-z)
 return Array.from({length:n},(_,k)=>{
  const t=(k+.5)/n
  return {id:`fairway.${id}.${i}.${k}`,dug:true,pinOnly:true,x:x+(X-x)*t,z:z+(Z-z)*t,y:0,yaw,c:cos(yaw),n:sin(yaw),r:L/n/2+w/2,floors:[],solids:[],marks:[],clear:[],
   shape:[{x:0,z:0,w,d:L/n+w*.6,y:-deep,fall,ledge,run:L*t,mode:'cut'}]}
 })
}))
