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

// The old outlet's bed, and the line of the lamps along the strand.
export const river=[[-40,2],[-28,-5],[-16,-9],[-3,-10.5],[10,-13],[22,-19],[36,-28]]
export const berth=[[9.6,-.9],[13.6,0],[17.6,.9],[21.6,1.9],[25.6,2.9],[29.6,4.1],[33.6,5.5]]

export const shoreScenes=[
 {
  // Where the upper lakes ran east until the land rose: a river of dry
  // stones, the worn lip they fell over and a cairn with a cup on it.
  id:'shore-scene.rise',scene:'rise',name:'The Dry Outlet',x:36494.13,z:-8234.51,y:0,yaw:0,r:42,
  floors:[],
  solids:[post(-9,1.5,.95,40),post(-18.6,-8.4,1.6,40),post(-19.4,-10.6,1.4,40),post(-17.8,-6.4,1.4,40),post(-20,-12.6,1.2,40)],
  clear:[...bare(river,5.6),{x:-9,z:1.5,r:4,lawn:true},{x:0,z:0,r:4,lawn:true},{x:-10,z:-4,r:12},{x0:-6,z0:-8,x1:38,z1:20,r:12,sight:true},{x0:-16,z0:-8,x1:38,z1:-28,r:12,sight:true}],
  // The old bed still shows bare and pale the whole way down.
  dirt:[[0,1.4,-7,2,.8],[-7,2,-14,8,.7],...strip(river,3.6)],
 },
 {
  // The carters' road and its stakes, walking down under the lake.
  id:'shore-scene.ford',scene:'ford',name:'The Drowned Road',x:37414.29,z:-977.57,y:0,yaw:-4.32,r:38,
  floors:[],
  solids:[...[7,4.4,1.8,-.8,-3.4].flatMap(z=>[post(-2.35,z,.2,6),post(2.35,z,.2,6)]),box(.6,-6.4,2.8,2.6,2,.42),post(3.4,4.6,.35,5),post(-3.5,3.2,.18,6)],
  clear:[{x:0,z:1,w:8,d:28,lawn:true},{x:0,z:-1.2,r:2.6},{x:-6,z:10,r:3,lawn:true},{x:6,z:12,r:3,lawn:true},{x:0,z:-6,r:14,sight:true},{x0:6,z0:2,x1:38,z1:4,r:7,sight:true},{x0:-6,z0:2,x1:-30,z1:4,r:6,sight:true}],
  dirt:[[0,1,.2,14,1.5],[.2,14,2,24,1.2]],
 },
 {
  // The fishing camp's long shed of catch boards, its nets and landing.
  id:'shore-scene.wall',scene:'wall',name:'The Catch Boards',x:-24496,z:3100,y:0,yaw:0,r:32,
  floors:[{x:3.2,z:-23.5,w:2,d:13,y:.55}],
  solids:[box(0,-1.8,14.4,.3,9),...[0,1,2,3,4,5].map(i=>post(-7+i*2.8,-.35,.16,7)),...[[-12.5,-2.5],[-9,-9],[9,-9],[12.5,-2.5],[-2,-10]].map(([x,z])=>post(x,z,.18,12)),box(9.8,1.4,2,3.6,6),box(-10.4,2.2,4.8,1.2,6)],
  clear:[{x:0,z:-2,w:18,d:9},{x:0,z:-4,w:28,d:14,lawn:true},{x:0,z:2,r:6,lawn:true},{x0:0,z0:-8,x1:3,z1:-44,r:13,sight:true}],
  dirt:[[-6,1.2,6,1.2,1.3],[3.2,0,3.2,-15,1],[0,1.5,-2,14,.9]],
 },
 {
  // A nurse's winter relay: the shelter, the kennels, the hut and the belled
  // poles going away over the hill.
  id:'shore-scene.dogs',scene:'dogs',name:'The Dog Relay',x:43365.26,z:1818.6,y:0,yaw:-1.178,r:44,
  floors:[],
  solids:[...[-3.7,3.7].flatMap(x=>[post(x,-2.8,.18,60),post(x,.35,.18,60)]),box(0,-2.82,7.5,.35,60),...[0,1,2,3,4,5].map(i=>box(6.2+i*1.95,-4.4-.35*i,1.25,1.45,60,-.16)),box(-11,-4.6,5.6,4.6,60,.5),post(5.4,2,.35,60)],
  clear:[{x:0,z:-1,r:6,lawn:true},{x:11,z:-4,w:15,d:8},{x:-11,z:-4.6,r:6},{x:0,z:3,r:9,lawn:true},...open([[4.8,3.5],[10,6],[17,8],[25,10.5],[33,12],[41,15]],2.5),{x0:0,z0:2,x1:-16,z1:32,r:11,sight:true}],
  dirt:[[0,1.4,5,3.6,1.1],...strip([[5,3.6],[10,6],[17,8],[25,10.5],[33,12],[41,15]],.9),[0,1.4,-9,-1,.9],[5,3,11,-2,.8]],
 },
 {
  // A boat's length of lamp posts on the strand.
  id:'shore-scene.hatch',scene:'hatch',name:'Her Length in Lamps',x:33856.44,z:-7552.54,y:0,yaw:-3.534,r:42,
  floors:[{x:17,z:-4.6,w:1.7,d:6.8,y:.5}],
  solids:[...berth.map(([x,z])=>post(x,z,.22,10)),box(6.8,2.4,1.9,.5,3,.18)],
  clear:[...open(berth,3),{x:4,z:1,r:5,lawn:true},{x:18,z:-6,r:12,sight:true},{x0:8,z0:2,x1:30,z1:24,r:7,sight:true},{x0:4,z0:0,x1:-22,z1:8,r:6,sight:true}],
  dirt:[[0,1.2,9,1,.9],...strip(berth.map(([x,z])=>[x,z+1.6]),.8)],
 },
 {
  // A flour loft built on the back of a shop, stocked for a burnt-out town.
  id:'shore-scene.cache',scene:'cache',name:'The Flour Loft',x:-6263.61,z:-14020.13,y:0,yaw:-.363,r:9,
  floors:[],
  solids:[...[-3.15,3.15].map(x=>post(x,.42,.16,14)),box(-2.4,-1.2,1.6,1.2,13),box(2.35,-1.2,1.3,1.2,13),box(4.55,1.3,1.3,2.4,11.5,-.5),post(-4.3,1.1,.14,12),box(0,-1.3,2.9,.6,12)],
  clear:[{x:0,z:0,r:7,lawn:true},{x:0,z:.6,w:10,d:5}],
  dirt:[[0,1.6,-1,6,1],[-2.5,.4,2.5,.4,.9]],
 },
 {
  // A house mending its side wall with the sill it saved from the fire.
  id:'shore-scene.sill',scene:'sill',name:'The Black Sill',x:-6323.6,z:-13689.05,y:0,yaw:-.99,r:10,
  floors:[],
  solids:[box(0,-1.45,7.8,.4,6),box(3.95,-1,2.2,.9,5.5),box(-5.4,-.8,2.4,.9,3.6),box(5.5,.75,2.4,.9,3.6),post(1.25,.05,.1,4.2)],
  clear:[{x:0,z:0,r:8,lawn:true},{x:0,z:1,w:13,d:5}],
  dirt:[[0,1.5,.5,7,1],[-3.5,.2,3.5,.2,.9]],
 },
 {
  // The first keg, hung over an inn door with its address to the street.
  id:'shore-scene.keg',scene:'keg',name:'The Keg over the Door',x:34291.67,z:-7817.71,y:0,yaw:-4.119,r:10,
  floors:[],
  solids:[box(-3.1,-.6,2.8,.8,14),box(4.7,-.5,1.5,.9,13),box(6.4,-.5,1.9,.5,12.5),box(-5.3,1.35,1.5,2.2,12.7,.35)],
  clear:[{x:0,z:0,r:9,lawn:true},{x:0,z:1,w:14,d:5}],
  dirt:[[1.5,.2,2.3,6,1.2]],
 },
 {
  // A gable chimney going up again out of its own fallen bricks.
  id:'shore-scene.plate',scene:'plate',name:'The Mended Chimney',x:34444.64,z:-7642.38,y:0,yaw:-4.159,r:9,
  floors:[],
  solids:[box(0,-.73,2.6,.76,22),box(-2.85,-.74,1.6,.5,9.6),...[1.6,2.7].map(x=>post(x,-.35,.1,12)),post(-4,-.65,.4,10)],
  clear:[{x:0,z:0,r:8,lawn:true},{x:0,z:.8,w:11,d:4.5}],
  dirt:[[0,1.4,-1,7,.9],[-3,.4,3,.4,.8]],
 },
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
 {
  // The ladder that dragged the logs up out of the gorge, and its wheel.
  id:'shore-scene.lift',scene:'lift',name:'The Log Ladder',x:41465.98,z:4540.51,y:0,yaw:-.393,r:30,
  floors:[],
  solids:[box(3.4,-5.4,6,2.8,12),box(8.6,-6.2,3.6,5,10),box(8.9,-.6,5,2.8,8),box(7.6,6.8,4,3.4,10,.5),post(4.4,5.6,.7,9),post(4.9,-3.7,.2,12),box(-3,-5.4,5,2.4,8)],
  clear:[{x:2,z:-3,r:10,lawn:true},{x:8,z:4,r:6,lawn:true},{x0:-16,z0:-5,x1:2,z1:-5,r:4},{x:9,z:-6,r:4},{x:-13,z:1,r:9},
   // Open across the gorge, to be seen from the other bank.
   {x0:-6,z0:-2,x1:-52,z1:4,r:11,sight:true},{x0:-8,z0:-8,x1:-36,z1:-52,r:12,sight:true},{x0:-14,z0:2,x1:-46,z1:42,r:11,sight:true}],
  dirt:[[0,1.4,3,-1.8,1],[3,-1.8,5,-3.6,1],[0,1.4,4,4.6,1],[4,4.6,7,5,1],[3,-1.8,8,-3,1.2]],
 },
 {
  // The great dam, grown over, with the cut a man once made to ride out.
  id:'shore-scene.sluice',scene:'sluice',name:'The Old Dam',x:40344,z:-7018,y:0,yaw:-5.105,r:40,
  floors:[],
  solids:[...[0,1,2,3,4,5,8,9,10,11,12,13].map(i=>{const t=(i+.5)/14,k=5.5*(1-4*(t-.5)**2);return post(11+27*t+.77*k,-26+33*t-.63*k,1.5,8)}),post(1.9,-1.2,.42,10),box(-2.2,-.8,.6,1.5,9,1.2)],
  clear:[{x:23,z:-11,r:15},{x:13,z:-22,r:9,lawn:true},{x:34,z:2,r:9,lawn:true},{x:9,z:-9,r:9,lawn:true},{x:0,z:0,r:4,lawn:true},
   // Nothing tall stands between the road and the dam, or out beyond it.
   {x0:2,z0:-2,x1:22,z1:-12,r:6},{x0:32,z0:-16,x1:58,z1:-40,r:16,sight:true}],
  dirt:[[0,1,7,-3,.8],[7,-3,11,-12,.7],[11,-12,11,-24,.7]],
 },
 {
  // A trading post on the river, burnt, with its press, pole and landing.
  id:'shore-scene.bale',scene:'bale',name:'The River Post',x:-1282.26,z:-10052.4,y:0,yaw:-3.142,r:34,
  floors:[{x:-4.2,z:-23,w:2.2,d:11.2,y:.62}],
  solids:[box(-9.7,-9.4,8.8,.5,4),box(-7.8,-3,4,.5,4),box(-14,-6.2,.5,6.4,4),box(-5.4,-6.2,.5,6.4,3),box(-14.5,-6.2,1.2,1.9,9),
   post(4.5,-5.35,.3,5),post(6.3,-5,.3,5),box(5.4,-5.2,1.3,1,3,-.18),post(1.6,-14.6,.24,13),box(6.8,-10.8,6,.5,4),box(3.5,-3.3,1.8,.9,2.6),box(-1,-12.2,2.2,1.6,2.8),
   box(-13.2,7.5,11.4,.5,4),box(-1.8,7.6,5,.5,4)],
  clear:[{x:-6,z:-7,r:13},{x:4,z:-8,r:9},{x:-6,z:4,r:8,lawn:true},{x:2,z:-17,r:7},{x0:-19,z0:7.5,x1:1,z1:7.5,r:2.4},
   {x0:-2,z0:-14,x1:2,z1:-64,r:16,sight:true},{x0:4,z0:-4,x1:17,z1:12,r:5,sight:true},{x0:-12,z0:-12,x1:-46,z1:-40,r:13,sight:true}],
  dirt:[[0,1.2,-1,-9,1.1],[-1,-9,-4.2,-17,1.1],[0,1.2,-6,7.4,1],[-6,7.4,-6,11,1],[0,1.2,8,6,1],[8,6,16,11,.9],[0,1.2,4,-3,.9]],
 },
].map((s,i)=>({...s,build:'shorescene',shore:true,view:900,index:900+i,c:Math.cos(s.yaw),n:Math.sin(s.yaw),
 marks:[],shape:[],clear:[...s.clear,...s.dirt.map(([x0,z0,x1,z1,r])=>({x0,z0,x1,z1,r,path:true}))]}))
