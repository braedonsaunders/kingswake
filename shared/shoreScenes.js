// The places where the human memories happened. Each stands on the ground as
// surveyed: it keeps the trees back, wears its own paths and stops whoever
// walks into its timbers. Coordinates are local metres. The work piece of the
// quest sits at the origin and whoever handles it stands at +z, so yaw is
// that step's heading turned round. The drawing is in src/shoreScenes.js.
const post=(x,z,r,top)=>({x,z,r,y:-3,top})
const box=(x,z,w,d,top,a=0)=>({x,z,w,d,a,y:-3,top})
const strip=(line,r)=>line.slice(1).map(([x1,z1],i)=>[line[i][0],line[i][1],x1,z1,r])
const open=(line,r)=>strip(line,r).map(([x0,z0,x1,z1])=>({x0,z0,x1,z1,r,lawn:true,path:true}))
const bare=(line,r)=>strip(line,r).map(([x0,z0,x1,z1])=>({x0,z0,x1,z1,r,path:true}))

// The long carry runs from the north water over the crest to the west water.
export const carry=[[5,-19],[3,-10],[0,-2.6],[-9,2.5],[-22,3],[-33,-4],[-40,-12],[-45,-19]]
export const carryRests=[[-22,3],[-38,-9.5]]

export const shoreScenes=[
 {
  // A household raft of whole pine, grounded by the stern, and the camp
  // they made the first night.
  id:'shore-scene.raft',scene:'raft',name:'The Crossing Raft',x:42132.2,z:2285.17,y:0,yaw:-4.32,r:20,
  floors:[{x:0,z:-6,w:5.6,d:15.2,y:.45}],
  solids:[post(-.1,-8.9,.16,6),box(0,-10.8,2.5,2.7,2.4),box(.75,-6.25,1.4,1.5,1.3),post(-3.6,5,.7,1.6),box(-6.6,6.4,2.6,2.2,2.6,.9)],
  clear:[{x:0,z:-6,w:8,d:19},{x:-2.5,z:5,r:6.5,lawn:true},{x:-3.4,z:5,r:3.6},{x:4.4,z:5.4,r:3},{x:1,z:3,r:5,lawn:true},{x:5,z:5,r:3.5,lawn:true},...open([[-2,6],[-3,43]],1.8),{x0:-2,z0:2,x1:-3,z1:30,r:4,sight:true},{x:0,z:-4,r:14,sight:true}],
  dirt:[[0,2.4,-2.6,5,1.1],...strip([[-2.6,5],[-4,14],[-3,28],[-3,44]],1)],
 },
 {
  // The burnt pier, and what is left of the boat that lay against it.
  id:'shore-scene.belle',scene:'belle',name:'The Burnt Mooring',x:33709.05,z:-7679.54,y:0,yaw:-2.749,r:26,
  floors:[{x:0,z:-2.9,w:2.9,d:11.8,y:.62},{x:0,z:3.6,w:2.2,d:1.4,y:.34,to:.62,a:Math.PI}],
  solids:[...[-1,1].flatMap(f=>[-8.6,-5.4,-2.2,1].map(z=>post(f*1.55,z,.2,1.4))),box(6.4,-11,3.6,14,2),post(-3.4,2.2,.6,1.3)],
  clear:[{x:1.5,z:-7,w:14,d:26},{x:0,z:4,r:6,lawn:true},{x:-3,z:1,r:4,lawn:true}],
  dirt:[[0,3.4,-1,9,1.1],[-1,9,-6,16,.9]],
 },
 {
  // A mile of carrying in seventy paces: skids, resting poles, the canoe
  // rack, and the white trees that came up where the paddlers sat.
  id:'shore-scene.thorn',scene:'thorn',name:'The Long Carry',x:38513.57,z:-1340.4,y:1.55,yaw:-5.498,r:52,
  floors:[],
  solids:[...[-2.55,2.55].flatMap(x=>[-.86,.86].map(z=>post(-7.2+x+.12*z,-5.4+z-.12*x,.17,3))),box(-7.2,-5.4,5.6,1.5,2.7,.12),
   ...[-1.9,1.9].map(k=>post(6.3+Math.sin(Math.PI/2+.42)*k,-4.6+Math.cos(Math.PI/2+.42)*k,.18,2.4)),
   box(3.4,-1.9,1.9,.9,1),box(-2.75,-2.75,1,1.2,1),post(1.2,-18.4,.2,6),post(-43,-18.6,.2,6),post(9.6,-15.2,.36,17),post(-46.5,-14.5,.36,17),
   ...[[-13.5,-8.5],[-9,-11.5],[-3.5,-10],[11.5,-6],[-19.5,10],[-27,-3],[-31,9]].map(([x,z])=>post(x,z,.4,3))],
  // The head of the carry is open ground: nothing stands between it and the water.
  clear:[{x:-1,z:-3,w:25,d:14},{x0:1,z0:-6,x1:6,z1:-21,r:6.5},...open(carry,3),...bare(carry,1.7),...carryRests.map(([x,z])=>({x,z,r:4.5,lawn:true})),
   {x:-19.6,z:7,r:2.6},
   // Both landings are open to the water, to be seen from it.
   {x:4,z:-17,r:8,lawn:true},{x:-44,z:-19,r:7,lawn:true},{x0:0,z0:-6,x1:12,z1:-56,r:10,sight:true},{x0:-44,z0:-19,x1:-68,z1:-30,r:7,sight:true},
   {x0:0,z0:0,x1:14,z1:32,r:6,sight:true}],
  dirt:[...strip(carry,1.15),[0,-2.6,0,1.6,.9],[-9,2.5,-14,5,.9]],
 },
].map((s,i)=>({...s,build:'shorescene',shore:true,view:900,index:900+i,c:Math.cos(s.yaw),n:Math.sin(s.yaw),
 marks:[],shape:[],clear:[...s.clear,...s.dirt.map(([x0,z0,x1,z1,r])=>({x0,z0,x1,z1,r,path:true}))]}))
