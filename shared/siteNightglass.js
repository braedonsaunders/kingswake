// An observatory on the rim of a dead volcano. Great Manitou is the largest
// piece left of it. The dials want bearings a person can only have from the
// lake itself, or from a good chart.
const tau=2*Math.PI
export const stair={x:0,z:0,r:6.9,hole:5.3,turns:3,rise:8,y:.9,from:.6}
export const treadAngle=y=>(stair.from+(y-stair.y)/stair.rise*tau)%tau
export const galleries=[6.5,10.5,14.5,18.5].map(y=>({y,a:treadAngle(y)}))
export const lens={y:24.9,open:1.75}
const slices=[{y:.9,top:3,gaps:[[.42,.5]]}]
let at=3
for(const g of galleries){
 if(g.y-.3>at)slices.push({y:at,top:g.y-.3})
 slices.push({y:g.y-.3,top:g.y+2.4,gaps:[[g.a,.24]]});at=g.y+2.4
}
slices.push({y:at,top:lens.y-.4})
const dials=[
 {id:'bear',name:'the Bear',start:3,right:1},
 {id:'fish',name:'the Sturgeon',start:6,right:4},
 {id:'heron',name:'the Heron',start:2,right:7}
]
const winds=['north','north-east','east','south-east','south','south-west','west','north-west']
const onRing=(a,r,y)=>({x:r*Math.sin(a),z:r*Math.cos(a),y})
export const nightglass={
 id:'nightglass',name:'The Nightglass',kind:'Observatory',big:true,view:2600,
 line:'The oldest light on the lake. The keepers swore it would never go dark, and then one winter it did.',
 talk:'A tower with no light in it',far:'A dark tower',tall:40,
 rumour:'There is a tower on the big Manitou. When I was small it swept the whole lake at night. Nobody remembers it going out. Everybody remembers the next morning.',
 x:25505,z:-4275,y:104,yaw:Math.PI/2,r:58,
 shape:[{x:0,z:0,r:26,fall:205,y:104,mode:'raise'},{x:0,z:0,r:23,fall:9,y:104}],
 clear:[{x:0,z:0,r:30},{x:0,z:70,w:4,d:120,path:true}],
 beacon:{y:46.9,colour:0x9ffbe9,sweep:.21,gate:'light',size:17},
 floors:[
  {x:0,z:0,r:10.6,y:.9},{x:0,z:11.9,w:5,d:3,y:.9,to:0},
  stair,...galleries.map(g=>({x:0,z:0,r:5.34,hole:2.5,y:g.y,arc:[g.a-1.15,2.3]})),
  {x:0,z:0,r:5.34,y:lens.y},{x:0,z:0,r:6.95,hole:5.2,y:lens.y,arc:[stair.from-.05,tau-lens.open]},
  {x:0,z:0,r:8.6,y:33.3}
 ],
 solids:[
  {ring:7.35,t:.9,y:0,top:4.2,gaps:[[0,.215]]},{ring:7.35,t:.9,y:4.2,top:24.9},{ring:7.5,t:.6,y:24.9,top:33},{ring:8.45,t:.3,y:33.3,top:34.6},
  ...slices.map(s=>({ring:5.24,t:.06,...s})),
  ...galleries.flatMap(g=>[{ring:2.62,t:.06,y:g.y,top:g.y+1.2},...[-1.13,1.13].map(o=>{const a=g.a+o;return {x:3.9*Math.sin(a),z:3.9*Math.cos(a),w:.08,d:2.6,a,y:g.y,top:g.y+1.2}})]),
  // The lens-room side of the stairwell, open at its head.
  {ring:5.24,t:.06,y:lens.y,top:lens.y+1.2,gaps:[[stair.from+Math.PI-lens.open/2,Math.PI-lens.open/2-.12]]},
  {x:0,z:0,r:1.5,y:0,top:24},{x:0,z:0,r:1.55,y:lens.y,top:30},{x:0,z:0,r:1.2,y:33.3,top:40},
  ...[-1,1].map(f=>({x:f*2.9,z:10.9,w:.7,d:3.4,y:0,top:2.4}))
 ],
 marks:[
  {id:'mural',...onRing(galleries[0].a,3.4,galleries[0].y),label:'Study the painted ceiling',read:['The turning sky','Three beasts are painted among the stars, each looking down at the water it came from.<br><br><b>The Bear</b> watches the place where a creek comes down the hill in three white steps.<br><b>The Sturgeon</b> watches a bay with a hundred islands in it.<br><b>The Heron</b> watches the Great North Bay, and does not trust it.<br><br>Someone has scratched below: <i>Turn each beast to face its water. Bearings from HERE, you fool, not from the harbour.</i>']},
  {id:'log',...onRing(galleries[1].a,3.4,galleries[1].y),label:'Read the keeper’s log',read:['The keeper’s log','<i>Ninth week of ice.</i> The lake is talking again. It booms like a drum the size of a county, and then it goes quiet, which is worse.<br><br><i>Tenth week.</i> I looked through the Glass tonight and saw the lake. Our lake. Every island where it should be, white from shore to shore, under a green sky, and a single lamp moving on the ice.<br><br>There is nobody out there. I checked with the other telescope.<br><br><i>Eleventh week.</i> The lamp is closer. I am going to turn the beasts away and let it go dark.']},
  {id:'tools',...onRing(galleries[2].a,3.4,galleries[2].y),label:'Search the instrument maker’s bench',once:true,empty:'Brass filings and an empty case',prize:'a pilot’s glass',keep:'glass',give:{gold:6}},
  {id:'bed',...onRing(galleries[3].a,3.4,galleries[3].y),label:'Search under the keeper’s cot',once:true,empty:'A very old sock',prize:'the keeper’s savings',give:{gold:22},marks:12},
  ...dials.map((d,i)=>({id:d.id,...onRing(2.2+i*tau/3,2.5,lens.y),reach:2,label:'Turn '+d.name,steps:8,start:d.start,sound:'stone'})),
  {id:'up',...onRing(2.75,6.2,lens.y),label:'Climb to the roof',go:{...onRing(2.75,6.6,33.3)},sound:'wood'},
  {id:'down',...onRing(2.75,7.1,33.3),label:'Climb down',go:{...onRing(2.75,5.6,lens.y)},sound:'wood'}
 ],
 dials,winds,
 solved:{gate:'light',card:'lady',test:read=>dials.every(d=>read(d.id)===d.right),text:'The Nightglass is burning · You can see it from every shore'}
}
