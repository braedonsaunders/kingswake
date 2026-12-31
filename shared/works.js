// What a town of one's own is made of. Metres, in the building's own frame,
// with its front at +z. Nothing here is a mere menu entry: every place of work
// has a spot where somebody stands and does it.
//
// floor: a boarded floor on footings. Otherwise it stands on the bare ground.
// solids: x, z, width, depth, height. spots: x, z, yaw, what is done there.
import {pens} from './pens.js'
const {abs,min,max,sin,cos}=Math
export const works={
 ...pens,
 slipway:{name:'Slipway',group:'work',w:5,d:7,cost:{wood:14,stone:4,ore:3},needs:'shore',grade:1,
  desc:'Anchor within 45 m and order a repair. Uses two spare timber from your town instead of a kit.',
  solids:[[0,-2.3,3.8,1.15,1.35],[-1.85,0,.27,5.8,.52],[1.85,0,.27,5.8,.52]]},
 airSlip:{name:'Plane boathouse',group:'work',w:7,d:9,cost:{wood:22,stone:8,ore:6,gold:25},needs:'shore',grade:1,
  desc:'A lakeside boathouse and slipway. After studying Aviation, assemble an airframe, floats, wings and steam engine stage by stage and launch your own floatplane.',
  solids:[[-3.2,-.4,.46,6.8,3.6],[3.2,-.4,.46,6.8,3.6],[0,-3.8,6.8,.46,3.6]]},
 dockCrane:{name:'Dock crane',group:'work',w:4,d:4,cost:{wood:10,stone:3,ore:5},needs:'shore',grade:1,
  desc:'Bargemen load twice as much each trip to a landing within 24 m.',solids:[[0,0,2.6,2.6,2.1]]},
 coveredBridge:{name:'Covered bridge',group:'work',w:4,d:12,cost:{wood:22,stone:4,ore:2},span:true,grade:1,
  desc:'A sheltered 12 m crossing. Join the open ends to the bank, another span or a deck.',
  solids:[[-1.87,0,.22,12,2.8],[1.87,0,.22,12,2.8]]},
 balcony:{name:'Balcony',group:'comfort',w:4,d:3,cost:{wood:6,ore:1},span:true,comfort:3,
  desc:'A lookout and fishing platform. The open side goes against the bank or a deck.',
  solids:[[-1.9,0,.16,3,1],[1.9,0,.16,3,1],[0,1.4,4,.16,1]]},
 sawpit:{name:'Sawpit',group:'work',w:5,d:5,cost:{wood:7,ore:2},jobs:1,job:'sawyer',
  desc:'A sawyer cuts timber into wooden pins, or uses maple for a larger batch.',
  solids:[[0,0,1.68,4,1.35],[1.78,0,.92,3,.7]],spots:[[-1.32,-1,1.57,'chop'],[-1.32,1,1.57,'saw']]},
 smokeShed:{name:'Smoke shed',group:'work',w:5,d:4,cost:{wood:10,stone:5},jobs:1,job:'smoker',grade:1,
  desc:'After Preserving, a worker smokes two fish over one timber to make smoked whitefish.',
  solids:[[-.6,-.45,3,2.6,3.4],[1.61,-.6,1,1.6,1.2]],spots:[[1.6,.95,3.14,'tend'],[-.6,1.38,3.14,'tend']]},
 rootCellar:{name:'Root cellar',group:'work',w:5,d:5,cost:{wood:6,stone:10},grade:1,
  desc:'Move provisions below ground to make room for 250 more of each good in the town store.',
  solids:[[0,-.35,4.4,3.8,2.3],[0,1.8,2,1,1.65]]},
 shoreGun:{name:'Shore gun',group:'guard',w:5,d:5,cost:{wood:12,stone:8,ore:8},jobs:2,job:'militia',needs:'shore',grade:1,
  desc:'Hire militia in the Town Book for 6 crowns each. Fires on raiders and hostile ships within 330 m. A second gunner reloads faster.',
  solids:[[0,0,1.7,2.6,1.65],[-1.9,-1.65,.8,.8,.95],[1.9,-1.65,.8,.8,.95]],
  spots:[[-1.29,-.25,1.57,'gaze'],[1.29,-.25,-1.57,'gaze']]},
 smallChest:{name:'Small chest',group:'work',w:1.2,d:.76,cost:{wood:8},capacity:400,
  desc:'A plank chest. Holds 400 weight. Lock it to keep the contents private.',
  solids:[[0,0,1.18,.74,.84]]},
 largeChest:{name:'Large chest',group:'work',w:1.8,d:.94,cost:{wood:20,ore:2},capacity:1200,
  desc:'An iron-bound chest. Holds 1,200 weight. Lock it to keep the contents private.',
  solids:[[0,0,1.78,.92,1.02]]},
 camp:{name:'Founding fire',group:'found',w:6,d:6,cost:{wood:2},beds:0,
  desc:'Light a fire and give the place a name. A boat with two settlers will see the smoke.',
  solids:[[0,0,1.2,1.2,.6],[-2.45,-2.3,.4,.4,4],[1.9,-2.05,2.05,1.8,1.5]],
  spots:[[0,1.75,0,'warm'],[1.75,0,1.571,'warm'],[-1.75,0,-1.571,'warm'],[1.3,1.3,.785,'warm'],[-1.3,1.3,-.785,'warm'],[0,-1.9,3.142,'warm'],[-1.35,-1.3,-2.356,'warm']]},
 cabin:{name:'Settlers’ cabin',group:'home',w:5,d:4,floor:true,cost:{wood:8,stone:2},beds:2,
  desc:'A dry log cabin for two. Settlers sail in when a bed is waiting and there is food in store.'},
 store:{name:'Storeyard',group:'work',w:7,d:5,cost:{wood:6},
  desc:'A roofed log rack, a stone bin and a cellar for the food. What is in store can be seen lying here.',
  // Park the barrow along the left edge. Leave room for a carrier at
  // each bin and put food down in front of the cellar doors.
  solids:[[-2.88,.73,.76,1.78,.88],[-1.7,-1.3,3.2,1.9,2.6],[1.9,-1.3,2.6,1.9,1.1],[-3.2,1.9,.24,.24,2.6],[-.2,1.9,.24,.24,2.6],[2.5,1.35,1.5,1.3,1.2]],
  spots:[[-1.6,.6,3.142,'lift'],[.95,.52,3.142,'lift'],[2.5,2.9,3.142,'tally']]},
 woodyard:{name:'Woodcutters’ yard',group:'work',w:5,d:4,cost:{wood:5},jobs:2,job:'woodcutter',needs:'trees',
  desc:'Two woodcutters fell the nearest trees and carry the timber home. Point one at a tree to send them there.',
  solids:[[-1.4,-1.1,2,1.4,2.3],[1.35,-.75,.62,.62,.6],[.6,1.05,1.5,.8,.9]],
  spots:[[1.35,.05,3.142,'chop'],[.6,.35,0,'saw']]},
 mine:{name:'Mine',group:'work',w:6,d:5,cost:{wood:12,stone:5,ore:2},jobs:2,job:'miner',grade:1,needs:'rocks',
  desc:'Two miners work real outcrops up to 72 m away inside town. Choose a mineral in the Town Book or let them follow the richest seam.',
  solids:[[-1.25,-.65,2.35,2.65,4.8],[1.56,-1,1.8,1.6,1.4],[1.5,1.1,1.7,.86,.88]],
  spots:[[-1.3,1.45,3.142,'lift'],[1.5,.18,0,'hammer']]},
 smelter:{name:'Foundry',group:'work',w:6,d:5,cost:{stone:12,wood:7,ore:4},jobs:1,job:'smith',grade:1,
  desc:'A smith turns spare stock into steel, nickel steel, shot or gun parts. Choose a recipe in the Town Book. Research applies here too.',
  solids:[[-1.4,-.68,2.1,2.25,4.3],[1.37,-1,2.45,1.45,1.3],[1.45,1.25,1.68,.88,1.05]],
  spots:[[-1.4,1.05,3.142,'tend'],[1.45,.32,0,'hammer']]},
 masonry:{name:'Masons’ yard',group:'work',w:5,d:4,cost:{wood:4,stone:3},jobs:2,job:'mason',needs:'rocks',grade:1,
  desc:'Two masons break the outcrops round about for stone and iron, and dress it in the yard.',
  solids:[[-1.5,-1,1.8,1.6,1],[1.2,-1.1,1.5,1.2,2.6],[.9,.85,.9,.6,.8]],
  spots:[[.9,.1,0,'hammer'],[-1.5,.3,3.142,'lift']]},
 fishery:{name:'Fishing stage',group:'work',w:5,d:4,cost:{wood:6},jobs:2,job:'fisher',needs:'shore',
  desc:'Drying racks, a net loft and somewhere to split the catch. Two fishers feed ten people.',
  solids:[[-1.35,-1,2.1,1.6,2.4],[1.55,-.9,1.7,.5,1.9],[1.55,.6,1.7,.5,1.9],[-1.3,1.05,1.3,.6,.85]],
  spots:[[-1.3,.35,0,'mend'],[1.55,1.38,3.142,'tend']]},
 garden:{name:'Kitchen garden',group:'work',w:8,d:6,cost:{wood:3},jobs:1,job:'grower',needs:'soil',grade:1,
  desc:'Hoed, sown and cut by hand. Slow to start and then hard to stop. Good soil gives more.',
  solids:[],spots:[]},
 wharf:{name:'Barge landing',group:'work',w:6,d:5,cost:{wood:10,stone:3},jobs:2,job:'bargeman',grade:1,
  desc:'A jetty out to where a barge can float, and a barge. Say which harbour she sails to and what she is to bring back. Two bargemen load her by hand. Rings on the bank show where one could go.',
  solids:[],spots:[[-1.6,-.6,3.142,'mend'],[1.7,.6,0,'tally']]},
 harbour:{name:'Ship pier',group:'work',w:8,d:6,cost:{wood:26,stone:12,ore:4,gold:15},jobs:1,job:'harbourmaster',grade:2,comfort:4,
  desc:'One berth per pier. Build more for your other ships. Larger hulls need deeper water. Refit here and walk aboard. Passing traders pay to tie up.',
  solids:[],spots:[[-2.6,.4,0,'tally'],[2.4,.5,3.142,'gaze']]},
 kitchen:{name:'Cookhouse',group:'work',w:5,d:4,cost:{wood:6,stone:8},jobs:1,job:'cook',grade:2,
  desc:'A bread oven and a long table under a roof. Half the food goes twice as far, and the evenings get longer.',
  solids:[[-1.55,-1.05,1.7,1.6,2.4],[1.05,-.2,2.2,.85,.85],[1.05,-1.55,2.2,.4,1.6]],
  spots:[[-1.55,.35,3.142,'stir'],[1.05,.65,3.142,'tend']]},
 well:{name:'Well',group:'comfort',w:3,d:3,cost:{stone:8,wood:2},grade:2,comfort:7,
  desc:'Clean water, and the one place where everybody meets by accident.',
  solids:[[0,0,1.5,1.5,2.3]],spots:[[0,1.15,3.142,'draw'],[1.15,0,1.571,'chat'],[-1.15,.1,-1.571,'chat']]},
 gardenBench:{clear:.24,name:'Garden bench',group:'comfort',w:2.2,d:1,cost:{wood:2},desc:'A cedar seat for two, facing the front of the plan.',solids:[[0,0,1.95,.55,.95]]},
 cordwood:{clear:.24,name:'Woodpile',group:'comfort',w:2.3,d:1.1,cost:{wood:3},desc:'A stack of firewood held between four posts.',solids:[[0,0,2.1,.92,1.15]]},
 flowerbed:{clear:.24,name:'Flower bed',group:'comfort',w:3,d:1.1,cost:{wood:1,food:1},desc:'A raised bed of wildflowers in a cedar frame.',solids:[[0,0,2.92,1,.35]]},
 footpath:{clear:.24,name:'Worn path',group:'comfort',w:1.8,d:3,cost:{stone:1},desc:'A three metre stretch of bare earth edged with fieldstone.',solids:[]},
 torch:{clear:.2,name:'Wall torch',group:'comfort',w:.4,d:.4,cost:{wood:1},comfort:1,most:4,
  desc:'Aim at a wall, in a cave or at home, and it hangs there. On open ground it stands on a stake. It burns day and night.',solids:[],spots:[]},
 lamp:{name:'Lamp post',group:'comfort',w:1,d:1,cost:{wood:1,ore:1},comfort:2,most:3,
  desc:'Lit at dusk by whoever passes. People sleep better with one outside the door.',
  solids:[[0,0,.26,.26,3]],spots:[]},
 table:{name:'Long table',group:'comfort',w:4,d:3,cost:{wood:3},comfort:4,most:2,
  desc:'Two benches and room for ten elbows. Somebody will have carved a name in it by tomorrow.',
  solids:[[0,0,2.6,.8,.78],[0,.85,2.4,.34,.46],[0,-.85,2.4,.34,.46]],
  spots:[[-.7,.86,3.142,'sit'],[.1,.86,3.142,'sit'],[.8,.86,3.142,'sit'],[-.5,-.86,0,'sit'],[.5,-.86,0,'sit']]},
 market:{name:'Market stall',group:'work',w:4,d:3,cost:{wood:6,gold:4},jobs:1,job:'trader',grade:2,comfort:3,
  desc:'What the town can spare is sold to passing boats. Crowns come in while you are out.',
  solids:[[0,.35,3.2,.9,1],[-1.6,-1,.2,.2,2.6],[1.6,-1,.2,.2,2.6]],
  spots:[[0,-.55,0,'tally'],[-.8,1.25,3.142,'browse'],[.7,1.3,3.142,'browse']]},
 tavern:{name:'Tavern',group:'comfort',w:8,d:6,floor:true,cost:{wood:18,stone:10,gold:8},beds:0,jobs:1,job:'keeper',grade:3,comfort:12,
  desc:'Beer, a fire and a fiddle. The evenings move indoors when it rains, and news comes in with every boat.'}
}
// The logs round a founding fire, by the angle they lie at.
export const logs=[.52,1.6,3.4,4.25,5.1],logRing=2.55
// Which way the logs lie from the fire: they turn with the camp they were laid for.
export const logsOf=b=>logs.map(a=>a+((b?.r||0)&3)*Math.PI/2)
// The tent of a founding camp, out in the world.
export function tentOf(b){const c=[1,0,-1,0][b.r&3],s=[0,1,0,-1][b.r&3];return {x:b.x+c*1.9-s*2.1,z:b.z-s*1.9-c*2.1}}
export const berths=grade=>[0,1,2,3,4,6][grade]||0
export const groups={found:'Found',home:'Homes',work:'Work',comfort:'Comfort',guard:'Safety'}
// The older buildings take their place among these.
export const roles={cottage:{group:'home',beds:4},smithy:{group:'work',jobs:1,job:'smith',grade:2},watchtower:{group:'guard',jobs:2,job:'guard',grade:1},
 wall:{group:'guard'},beacon:{group:'guard',grade:3,comfort:6},keep:{group:'guard',grade:4,comfort:15}}
// By kind, or by the building itself: a house somebody drew brings its own.
const better=new Map()
export const roleOf=b=>typeof b==='object'?b?.role||(b?.level?dressed(b):roleOf(b?.kind)):works[b]||roles[b]||null
// A building that has been done up sleeps one more, and people like to look at it.
function dressed(b){const k=b.kind+b.level;let o=better.get(k);if(!o){const r=roleOf(b.kind);if(!r)return null;better.set(k,o={...r,beds:r.beds?r.beds+b.level:r.beds,comfort:(r.comfort||0)+b.level*1.5})}return o}
// What it costs to do one up, and how grand the place has to be first.
export const finer=['','Done up','Fine']
export const canImprove=k=>['cabin','cottage','store','woodyard','masonry','mine','smelter','fishery','garden','kitchen','market','tavern','smithy','well'].includes(k)
export function betterment(b){
 const n=(b.level||0)+1;if(n>2||!canImprove(b.kind)||!b.done)return null
 const big=(works[b.kind]?.w||8)>6?1.5:1
 return {level:n,grade:n+1,cost:n===1?{wood:Math.round(8*big),stone:Math.round(6*big)}:{wood:Math.round(14*big),stone:Math.round(16*big),ore:4,gold:Math.round(5*big)},strokes:Math.round((n===1?14:26)*big)}
}
export const gains=b=>{const r=roleOf(b.kind);return r?.beds?'one more bed':b.kind==='store'?'room for half as much again':r?.jobs?'work goes a quarter faster':'people like it better'}
// Trees this close to a wall are taken down before anybody builds.
export const clearing=b=>works[b.kind]?.clear??(roleOf(b)?(b.kind==='lamp'?.5:1.5):.38)
// An outcrop goes by where its edge is, not its middle.
export const swath=(b,n)=>clearing(b)+(n.type==='rock'?n.s+.12:0)
// The air a building wants round it: eaves, log ends, and room for somebody to
// walk past with a plank. What has none may stand against anything.
const air={sawpit:.35,smokeShed:.5,rootCellar:.35,dockCrane:.25,slipway:.25,airSlip:.5,henHouse:.5,pigsty:.5,sheepfold:.5,byre:.5,camp:.5,cabin:.5,cottage:.5,store:.5,woodyard:.25,mine:.25,smelter:.25,masonry:.25,fishery:.5,garden:.25,kitchen:.5,well:.5,table:.25,market:.5,tavern:.75,smithy:.5,watchtower:.5,beacon:.5,keep:1}
export const airOf=k=>air[k]||0
export const gapOf=(a,b)=>air[a.kind]&&air[b.kind]?airOf(a.kind)+airOf(b.kind):0
export const hasDoor=k=>['cabin','cottage','tavern','smithy','keep'].includes(k)
export const malletReach=4.6
export const isWork=kind=>Object.hasOwn(works,kind)

export const turn=(b,p)=>{const x=p.x-b.x,z=p.z-b.z;return [[x,z],[-z,x],[-x,-z],[z,-x]][b.r&3]}
export function workCollision(b,x,y,z,pad=0){
 if(isPier(b.kind))return wharfCollision(b,x,y,z,pad)
 const {solids,w,d}=works[b.kind],foot=y-b.y
 if(foot<-2.5||!solids)return false
 const [u,v]=turn(b,{x,z})
 if(abs(u)>w/2+1||abs(v)>d/2+1)return false
 return solids.some(([cx,cz,sw,sd,h])=>foot<h&&abs(u-cx)<sw/2+pad&&abs(v-cz)<sd/2+pad)
}
// The spots of a building out in the world: where to stand, and facing where.
export function spotsOf(b){
 const c=[1,0,-1,0][b.r&3],s=[0,1,0,-1][b.r&3]
 return (works[b.kind]?.spots||[]).map(([x,z,a,act],i)=>({i,x:b.x+c*x+s*z,z:b.z-s*x+c*z,a:a+(b.r&3)*Math.PI/2,act}))
}
// The spread of the ground under something that stands on it as it is.
export function lie(b,t){
 const {w,d}=works[b.kind],[sx,sz]=b.r%2?[d,w]:[w,d]
 let low=Infinity,high=-Infinity
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const h=t.height(b.x+i*sx/2,b.z+j*sz/2);low=min(low,h);high=max(high,h)}
 return {low,high,y:t.height(b.x,b.z)}
}

// ---- A jetty ---------------------------------------------------------------
// A platform on the bank, a walk out over the shallows and a head for a barge to
// lie against. How long the walk is depends on the lake, not on the builder.
export const jetty={w:2.2,head:12,deep:3,beam:4.9,draught:1.05,longest:40,half:3,back:2.5,swing:20,bank:1.75,low:.78}
// The same thing for a ship: broader, further out, and into water that is really deep.
export const pier={w:3.2,head:26,deep:4.4,beam:9.6,draught:2.1,least:7,longest:72,half:4,back:3,swing:20,bank:2.3,low:1.05}
export const isPier=kind=>kind==='wharf'||kind==='harbour'
// A finger pier is the head alone, reached from a transverse boardwalk.
const finger={...pier,half:0,back:0,w:26,deep:1.5}
export const sizeOf=b=>b.kind==='harbour'?(b.finger?finger:pier):jetty
const world=(b,u,v)=>{const c=[1,0,-1,0][b.r&3],s=[0,1,0,-1][b.r&3];return [b.x+c*u+s*v,b.z-s*u+c*v]}
const parts=b=>{const J=sizeOf(b),e=J.back+(b.jetty||0);return [[-J.half,J.half,-J.back,J.back],[-J.w/2,J.w/2,J.back,e],[-J.head/2,J.head/2,e,e+J.deep]]}
export function onWharf(b,x,z,pad=0){
 const [u,v]=turn(b,{x,z}),J=sizeOf(b),end=J.back+(b.jetty||0),a=abs(u)-pad
 return a<=J.half&&v>=-J.back-pad&&v<=J.back+pad||
  a<=J.w/2&&v>=J.back-pad&&v<=end+pad||a<=J.head/2&&v>=end-pad&&v<=end+J.deep+pad
}
// Down to the ground behind, for as far as the steps go.
const slope=(b,u,v)=>{const J=sizeOf(b),k=-J.back-v;return b.fall>.4&&k>=0&&k<b.fall*1.4&&abs(u)<1.15?b.y-k/1.4:-Infinity}
export const wharfFloor=(b,x,z)=>onWharf(b,x,z)?b.y:slope(b,...turn(b,{x,z}))
// Where a barge or a ship lies, and which way she is pointing.
export function berthOf(b,beam){
 const J=sizeOf(b),v=J.back+(b.jetty||0)+J.deep+(beam||J.beam)/2+.42,[x,z]=world(b,0,v),[sx,sz]=world({x:0,z:0,r:b.r},0,1)
 return {x,z,yaw:Math.PI/2-(b.r&3)*Math.PI/2+(b.way<0?Math.PI:0),sx,sz}
}
export const jettyEnd=(b,u=0,back=1.3)=>{const J=sizeOf(b),[x,z]=world(b,u,J.back+(b.jetty||0)+J.deep-back);return {x,z,a:Math.PI+(b.r&3)*Math.PI/2}}
// ---- A place to fish from ---------------------------------------------------
// Two boards on poles from dry ground out over the shallows, wherever the lake
// is nearest to a fishing stage. [x, z, angle, length, height of the boards]
export const staging={w:1.24}
export function stageFor(b,t,open=()=>true){
 let best=null,least=1e9
 for(let r=3.5;r<30;r+=1.5)for(let i=0;i<24;i++){
  if(r>least)break
  const q=i*Math.PI/12,x=b.x+r*sin(q),z=b.z+r*cos(q),h=t.height(x,z);if(h<.12||h>.95||!open(x,z))continue
  for(let j=0;j<16;j++){
   const a=j*Math.PI/8,u=sin(a),v=cos(a);let L=0,was=h
   for(let l=1;l<=13;l+=.5){const k=t.height(x+u*l,z+v*l);if(k>was+.16||k>h+.12)break;was=k;if(l>2&&k<-.85&&(t.water?.(x+u*l,z+v*l)??true)){L=l;break}}
   if(!L||t.height(x+u*(L+3),z+v*(L+3))>-.7)continue
   // The short way out, and not one that begins by walking back through the house.
   const cost=L*1.6+r+(sin(q)*u+cos(q)*v<-.2?8:0)
   if(cost<least&&open(x+u*L/2,z+v*L/2)){least=cost;best=[x,z,a,L+.4,min(.62,max(.4,h+.1))].map(n=>Math.round(n*100)/100)}
  }
 }
 return best
}
const along=(s,x,z)=>{const u=sin(s[2]),v=cos(s[2]),p=x-s[0],q=z-s[1];return [p*u+q*v,p*v-q*u]}
export const onStaging=(s,x,z,pad=0)=>{const [l,w]=along(s,x,z);return l>=-.35-pad&&l<=s[3]+pad&&abs(w)<=staging.w/2+pad}
// Two can stand at the end without getting their lines crossed.
export const stagingSpot=(s,k)=>{const f=k%2?1:-1,u=sin(s[2]),v=cos(s[2]),l=s[3]-.42,a=s[2]+f*.42;return {x:s[0]+l*u+f*.36*v,z:s[1]+l*v-f*.36*u,a:Math.atan2(-sin(a),-cos(a))}}
// The end belongs to the two lines. Visitors watch from further up
// the boards. A walker already on the way has claimed the destination.
export function watchFishing(s,folk){
 const u=sin(s[2]),v=cos(s[2])
 for(let l=s[3]-1.85;l>.65;l-=1.25){
  const x=s[0]+l*u,z=s[1]+l*v
  if(!folk.some(q=>Math.hypot(q.x-x,q.z-z)<1))return {x,z,a:Math.atan2(-u,-v)}
 }
}
// What grows where boards lie, or where a line is to go.
export const overBoards=(b,x,z)=>b.stage?onStaging(b.stage,x,z,.4)||Math.hypot(x-b.stage[0]-sin(b.stage[2])*(b.stage[3]+1),z-b.stage[1]-cos(b.stage[2])*(b.stage[3]+1))<2.6:isPier(b.kind)&&b.done&&onWharf(b,x,z,.35)
// The posts, the crane and what is always standing about on the head.
export function wharfSolids(b){
 if(b.finger)return []
 const J=sizeOf(b),e=J.back+(b.jetty||0)
 return J===jetty?[[-4.6,e+.75,1.1,1.1,3.4],[4.7,e+.55,1.6,.8,1],[-2.5,-1.7,.9,1.2,1.2],[-J.w/2-.02,e-.3,.24,.24,2.4]]:
  [[-7.4,e+1.15,1.5,1.5,5],[8.6,e+1.15,3,1.9,1.3],[-11.6,e+1.05,1.3,1.6,1],[1.95,2.75,.2,.2,3],[-1.95,2.75,.2,.2,3],[2.4,1.75,1.3,.4,.5],[-J.w/2-.02,e-.3,.26,.26,2.6],[-2.6,-1.35,2.2,1.9,2.7],[3.1,-2.1,1.4,1,1.1]]
}
function wharfCollision(b,x,y,z,pad){
 const foot=y-b.y;if(foot<-.5)return false
 const J=sizeOf(b),[u,v]=turn(b,{x,z});if(v>J.back+J.deep+2.5+(b.jetty||0)||abs(u)>J.head/2+2||v<-J.back-1.5)return false
 return wharfSolids(b).some(([a,c,w,d,h])=>foot<h&&abs(u-a)<w/2+pad&&abs(v-c)<d/2+pad)
}
// Whether a barge could get from here to the rest of the lake, or only round and
// round in a hole somebody has mistaken for a harbour.
function seaward(t,x,z,deep=1.15){
 const step=16,seen=new Set([0]),queue=[[0,0]],wet=(i,j)=>{const X=x+i*step,Z=z+j*step;return (t.water?.(X,Z)??true)&&t.height(X,Z)<-deep}
 for(let n=0;n<queue.length&&n<1500;n++){
  const [i,j]=queue[n];if(i*i+j*j>22*22)return true
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(i+u)*1000+j+v;if(!seen.has(k)){seen.add(k);if(wet(i+u,j+v))queue.push([i+u,j+v])}}
 }
 return false
}
// How high it has to stand and how far it has to go, or why it cannot.
export function moorage(b,t){
 const J=sizeOf(b),ship=J===pier,who=ship?'ship':'barge',what=ship?'pier':'jetty'
 const h=(u,v)=>t.height(...world(b,u,v)),wet=(u,v,deep=J.draught)=>{const [x,z]=world(b,u,v);return (t.water?.(x,z)??true)&&t.height(x,z)<-deep}
 let high=-Infinity;for(const u of [-J.half+.2,0,J.half-.2])for(const v of [-J.back,-J.back/2,0,J.back/2,J.back])high=max(high,h(u,v))
 const y=max(J.low,Math.ceil((high+.1)*20)/20),back=h(0,-J.back)
 if(back<.05)return {y,error:'Begin on dry land and point the '+what+' at the lake  ·  R turns it'}
 if(high>J.bank)return {y,error:'The bank is too high here for a '+(ship?'ship pier':'barge landing')}
 for(let L=J.least||1;L<=J.longest;L++){
  const v=J.back+L+J.deep+J.beam/2+.42;let ok=wet(0,v)
  for(let u=-J.swing;u<=J.swing&&ok;u+=4)ok=wet(u,v)&&wet(u,v+J.beam/2)&&(abs(u)>10||wet(u,v-J.beam/2+.3,ship?1.3:J.draught))
  if(!ok||!seaward(t,...world(b,0,v),ship?1.9:1.15))continue
  // Nothing dry may stick up through the planks.
  for(let q=J.back;q<v;q+=1)if(h(0,q)>y-.12)return {y,error:'There is a rock in the way of the '+what}
  if(!ship)return {y,jetty:L}
  // She lies with her head towards the longer reach of open water.
  const clear=f=>{let n=0;while(n<360&&wet(f*(n+16),v+n*.12,1.6))n+=12;return n}
  return {y,jetty:L,span:wet(0,v,2.7)?40:wet(0,v,2.14)?26:16,fall:Math.round((y-back)*100)/100,way:clear(-1)>clear(1)?-1:1}
 }
 return {y,error:'A '+who+' cannot get in here. She wants '+(ship?'two metres':'a metre')+' of water within '+J.longest+' m, and a way out'}
}
export const jettyCost=(b,L)=>{const {cost}=works[b.kind]||works.wharf;return {...cost,wood:cost.wood+Math.ceil(L/(b.kind==='harbour'?2.5:3))}}
// The ground it takes up, as a box.
export function jettyBox(b){const J=sizeOf(b),e=J.back+(b.jetty||0)+J.deep,H=J.head/2,p=[[-H,-J.back],[H,-J.back],[-H,e],[H,e]].map(([u,v])=>world(b,u,v));return {x0:min(...p.map(q=>q[0])),x1:max(...p.map(q=>q[0])),z0:min(...p.map(q=>q[1])),z1:max(...p.map(q=>q[1]))}}
// Whoever is swimming beside the planks can pull themselves up, if they are looking that way.
export function climb(b,q){
 if(!isPier(b.kind)||!b.done||b.y>2.1)return null
 // The join between the jetty and its head is not an open edge.
 if(q.swim&&onWharf(b,q.x,q.z))return null
 const [u,v]=turn(b,q);let best=null
 for(const [a,c,d,e] of parts(b)){
  const x=min(max(u,a),c),y=min(max(v,d),e),gap=Math.hypot(u-x,v-y);if(gap<.002||gap>1.25||best&&gap>=best.gap)continue
  const [tx,tz]=world(b,min(max(x,a+.7),c-.7),min(max(y,d+.7),e-.7)),dx=tx-q.x,dz=tz-q.z
  if(dx*sin(q.yaw)-dz*cos(q.yaw)<.42*Math.hypot(dx,dz)||wharfCollision(b,tx,b.y+.2,tz,.34))continue
  best={gap,x:tx,z:tz,y:b.y}
 }
 return best&&{x:best.x,z:best.z,y:best.y}
}
