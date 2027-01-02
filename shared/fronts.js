// The other end of the quay. Every harbour has something in the water beside it
// that no other harbour has, and this is the plan of each: where one may walk,
// what one walks into, and what there is to stand and do. Drawn by
// src/portsFronts.js from the same numbers. Metres along the quay are counted
// outward from its corner (u), whichever side it is; z is out over the lake.
import {streetRandom} from './streets.js'
const {PI,sin,cos,max,hypot,atan2}=Math
export const low=1.29
const slope=4.2

// Which side of the harbour, seen from the town looking out: 1 is to starboard.
const sides={powder:-1,west:1,oak:-1,veil:-1,thorn:-1,cairn:1,elm:1,lamp:-1,saint:-1,salt:-1,kiln:1,rook:-1,white:1,crown:0,bell:-1,pine:-1,tarn:-1,drift:-1,ash:1}

// Houses along a boardwalk, with room between them.
const row=(n,first,step)=>Array.from({length:n},(_,i)=>first+i*step)
// The lights in the shallows at Stone Keel, from the inside out.
export const lights=(()=>{
 const r=streetRandom(9013),list=[]
 for(const [n,R,o] of [[7,8.2,.2],[10,11.6,.5],[13,15.4,0]])for(let i=0;i<n;i++){
  const a=o+i/n*2*PI+(r()-.5)*.24,q=R+(r()-.5)*1.5,x=20+q*sin(a),z=12+q*cos(a)
  if(x<4||z<7.4&&x<23||hypot(x-20,z-23.5)<3.6||Math.abs(x-20)<2&&z>12)continue
  list.push({u:x,z,h:1.7+r()*1.9,lean:(r()-.5)*.16,a:r()*6.28})
 }
 return list
})()
// Where a mole goes: the middle of its walk, from the quay to the end.
export const mole=[[0,3.9],[7,4.3],[14,7],[20,12],[24.5,19]]

const plans={
 // Twin sheers over the oak landing, beside the shipwrights.
 powder(k){
  k.solid(28,1,1.1,1.1)
  k.solid(35,1,1.1,1.1)
  k.spot('tally',28,3,28,1,{work:1})
  k.spot('lift',34,4,35,1,{work:1})
  k.spot('gaze',29,12,29,28)
  k.put('oakHoist',{x:-67.5,z:1,y:k.quay+.374,w:12,d:13})
 },
 // A row of painted boathouses on their cribs, one to a family.
 west(k){
  const L=k.ramp(),at=row(5,L+3.4,6)
  k.flat(L,L+30.6,3.2,6.6);k.disc(L+33.6,4.9,3.9)
  for(const [i,u] of at.entries())k.solid(u,-.75,5,7.4),k.spot('lift',u+(i%2?1:-1),4,u,0,{work:1,weight:i%2?.8:1.3})
  for(const u of [at[1]+3,at[3]+3]){k.flat(u-1.05,u+1.05,6.6,17.4);k.boat(u-2.3,13.6,-1);k.boat(u+2.3,12.8,1);k.spot('gaze',u,16,u,30)}
  k.solid(L+33.6,7.9,1.8,.6);k.solid(L+36.2,4.9,.5,.5,0,true);k.spot('gaze',L+35.2,3.4,L+44,3);k.spot('mend',at[2],5.4,at[2],20,{work:1})
  k.put('boathouses',{at,L,end:L+33.6})
 },
 // Where the winter's timber comes down the lake: a pond of logs, and a mill deck.
 oak(k){
  const L=k.ramp()
  k.flat(L,L+12.4,-3,8.2);k.solid(L+3,-1,4.4,2.6);k.solid(L+8.6,-1,4.4,2.6);k.solid(L+3.6,6.4,2,2.4)
  k.stairs(L+9.9,L+12.3,8.2,11.6,.17,low)
  const a=L+10.6,b=L+34,c=26.6
  k.flat(a,a+1.1,11.6,c,.17,'boom');k.flat(a,b,c,c+1.1,.17,'boom');k.flat(b-1.1,b,9.4,c,.17,'boom');k.flat(b-3.6,b+1.4,3.6,9.4,.34,'raft');k.solid(b-1.1,5.9,2.9,2.7)
  k.spot('tally',L+3,1.6,L+3,-1,{work:1});k.spot('lift',L+8.6,1.6,L+8.6,-1,{work:1});k.spot('gaze',L+11.2,5.6,L+20,20);k.spot('chat',L+6.6,4.6,L+3,6)
  k.put('boom',{L,from:a,to:b,c})
 },
 // Four houses on legs, a board's width above the reeds.
 veil(k){
  const L=k.ramp(),huts=[[L+13.9,7.8,1],[L+14,18,0],[L+25.9,7.8,1],[L+25.8,18,0]]
  k.flat(L,L+9,2.6,4.8);k.flat(L+7,L+9,4.8,14.6);k.flat(L+9,L+28.8,12.6,14.6)
  k.flat(L+9,L+10.5,7,9);k.flat(L+18.6,L+20.6,6.8,12.6);k.flat(L+20.6,L+22.5,7,9)
  for(const [u,z,b] of huts){k.flat(u-3.4,u+3.4,b?z-3.4:14.6,z+3.4);k.solid(u+.5,z-.7,3.8,3.8,0,true);k.spot(b?'mend':'gaze',u-2,z+2.3,b?u:u-2,b?z:z+20,{work:b})}
  k.boat(L+5.7,9.6,-1);k.boat(L+17,14.4+3.9,-1);k.spot('gaze',L+8,13.4,L-6,13)
  k.put('stilts',{L,huts})
  for(const u of [-3.5,-10.5]){
   k.disc(u,11.29,3.15,.27,'none')
   k.solid(u,11.29,6.3,6.3,0,true)
   k.put('pen',{x:k.f*(k.q+u),z:11.29,w:6.3,d:6.3})
  }
  // On the shoal inland of the packet track. A pair of white teeth
  // marks each safe gap. Leave a turning pool above the sunken shrine.
  for(const x of [109,137])k.barrier('teeth',x,87,81,1.5,PI/2)
  for(const [z,gap] of [[122,118],[99,128],[76,118]]){
   for(const f of [-1,1]){
    const end=123+f*14,tip=gap+f*5
    k.barrier('teeth',(end+tip)/2,z,Math.abs(end-tip),1.5,0,{mark:-f})
   }
  }
  k.barrier('teeth',123,47,28,1.5,0)
  k.barrier('shrine',122,51,10,6,0)
 },
 // Guns on a round platform, where they can see both ways along the shore.
 thorn(k){
  const Y=k.quay+1.55,L=5.4,R=7.6,u=20.4,z=6.2
  k.ramp(Y,3.9,3.2,L,'wall');k.flat(L,u-R+.9,2.3,5.5,Y,'wall');k.disc(u,z,R,Y,'wall')
  // The parapet. The gap is where the wall comes in.
  const n=20;for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI;if(sin(a)<-.72&&cos(a)<.3&&cos(a)>-.75)continue;k.solid(u+(R-.45)*sin(a),z+(R-.45)*cos(a),2.2,.8,a)}
  for(const s of [2.05,5.75])k.solid((u-R+.6)/2,s,u-R+.6,.5)
  const guns=[-1.35,-.65,.05,.75,1.45].map(a=>[u+(R-2.1)*sin(a),z+(R-2.1)*cos(a),a]);for(const [x,y,a] of guns)k.solid(x,y,1.1,2.2,a)
  k.solid(u-.4,z-1.6,.9,.9,0,true);k.solid(u+3.6,z-4.3,1.5,1.5)
  k.spot('gaze',u-1.6,z+3.4,u-1.6,z+20,{weight:2.4});k.spot('gaze',u+3,z+.6,u+30,z);k.spot('tally',u+2,z-3.2,u+3.6,z-4.3,{work:1})
  k.put('bastion',{L,Y,u,uz:z,R,guns,n})
 },
 // Half the market does not come ashore.
 cairn(k){
  const y=.72,L=k.ramp(y);k.flat(L,L+27.6,2.6,5.8,y,'raft')
  const arms=[L+7.2,L+18.6],stalls=[]
  for(const u of arms){k.flat(u-1.3,u+1.3,5.8,21.4,y,'raft');for(const [z,s] of [[9.4,-1],[9.9,1],[16.6,-1],[17.1,1]]){stalls.push([u+s*2.95,z,s]);k.spot('browse',u+s*.62,z,u+s*3,z,{trade:1,weight:3})}k.spot('gaze',u,20.4,u,40)}
  k.spot('chat',L+12.6,4.2,L+13.6,4.2,{weight:2});k.spot('lift',L+25.6,4.2,L+30,4.2,{work:1})
  k.solid(L+26.6,3.2,1.2,1)
  k.put('floating',{L,y,arms,stalls})
 },
 // Whatever comes into the North Shore towns is weighed here first.
 elm(k){
  const L=k.ramp();k.flat(L,L+9,2.6,6);k.flat(L+9,L+25,2.6,21.4)
  k.solid(L+18.4,11.4,10,8.2);k.solid(L+12.2,18.6,1.1,1.1,0,true);k.solid(L+22.4,18.4,2.8,1.7);k.solid(L+11.2,8.6,1.7,1.9)
  k.spot('tally',L+11.4,10.6,L+11.2,8.6,{work:1,weight:2});k.spot('knock',L+18.4,16.5,L+18.4,12);k.spot('gaze',L+17,20.2,L+17,40);k.spot('lift',L+22.4,16.6,L+22.4,18.4,{work:1});k.spot('chat',L+14.6,4.2,L+15.6,4.2)
  k.boat(L+26.4,15.4,1)
  k.put('customs',{L})
  k.canal(-10,-18)
 },
 // Nobody has ever been lost within sight of it.
 lamp(k){
  const L=k.ramp();k.flat(L,21.2,2.8,5);k.flat(18.8,21.2,5,7.1);k.disc(20,12,5);k.flat(19,21,16.86,21.2);k.disc(20,23.5,2.6)
  k.solid(20,12,1.5,1.5,0,true);for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;k.solid(20+4.5*sin(a),12+4.5*cos(a),.36,.36,0,true)}
  k.solid(20,24.4,.9,.9,0,true)
  for(const l of lights)k.solid(l.u,l.z,.3,.3,0,true)
  k.spot('gaze',17.6,14,8,19,{weight:2.4});k.spot('gaze',22.4,10.4,30,8,{weight:2});k.spot('chat',22,14.2,20,12,{weight:2});k.spot('warm',18.2,22.9,20,24.4,{weight:2})
  k.put('lanterns',{L})
 },
 // One bell, one door and a candle for whoever is still out there.
 saint(k){
  const Y=k.quay,u=25;k.flat(0,u-7.2,2.5,5.3,Y,'causeway');k.disc(u,5,8,Y,'isle')
  k.solid(u+.8,3,7.2,7.2,0,true);k.solid(u+3.6,9.4,2.4,.7,.5);k.solid(u-4.8,9.2,1.4,1.4,0,true)
  k.spot('gaze',u-.4,11.4,u-.4,30,{weight:2});k.spot('warm',u-2.6,8,u-.2,5.6,{weight:1.6});k.spot('chat',u-5.6,5.4,u-3,7)
  k.put('chapel',{u,Y})
  // Two piers either side of the old cut. The lower one disappears into
  // the water. Access from the outer end survives a rise in the lake.
  k.canal(-9,-15)
 },
 // The healing waters. They heal nothing, but they are very wide.
 salt(k){
  const Y=k.quay;k.flat(0,24,-3.4,7.4,Y,'marble');k.stairs(2.4,21.6,7.4,16.4,-1.5,Y,'marble')
  k.solid(12,-2.6,23,1.4);for(const u of [4.2,9.4,14.6,19.8])k.solid(u,.3,2.5,2.5)
  for(const u of [1.2,22.8])k.solid(u,6.2,1.9,2.2)
  for(const u of [2.1,21.9])k.solid(u,12,.8,9)
  for(const u of [4.2,14.6])k.spot('chat',u+2.6,2.4,u+1,.4);k.spot('gaze',8,6,8,30,{weight:2});k.spot('gaze',17,6,17,30,{weight:1.6});k.spot('gaze',12,3.6,12,30)
  k.put('baths',{Y})
 },
 // Two bottle kilns, going day and night, and the barge that takes it all away.
 kiln(k){
  const Y=k.quay;k.flat(0,24,-6.4,7.4,Y,'brick')
  k.solid(7,-1.6,6.4,6.4,0,true);k.solid(16.8,-1.4,7,7,0,true)
  for(const [u,z,w,d] of [[3,5.6,2.6,1.3],[21.8,5.4,2.4,1.4],[22,-4.6,2.6,1.8],[12,-5,2.4,1.5]])k.solid(u,z,w,d)
  k.spot('warm',7.6,3,7,1.4,{weight:1.6});k.spot('tend',16,3.4,16.8,2,{work:1,weight:2});k.spot('lift',3.4,4.1,3,5.6,{work:1});k.spot('tally',20,4,21.8,5.4,{work:1});k.spot('gaze',11.8,6.2,11.8,30)
  k.put('kilns',{Y})
 },
 // The river door of the citadel. It has not been shut since they lost the key.
 rook(k){
  const Y=k.quay+2.3,L=7.2,u=27;k.ramp(Y,3.9,3.4,L,'none');k.flat(L,u-6.4,2.2,5.6,Y,'none');k.disc(u,3.9,7.4,Y,'wall')
  k.solid(u,3.9,10.4,10.4,0,true);for(const z of [1.95,5.85])k.solid((u-6.2)/2,z,u-6.2,.5)
  const n=20;for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI;if(sin(a)<-.8)continue;k.solid(u+7.05*sin(a),3.9+7.05*cos(a),2.24,.6,a)}
  k.spot('gaze',u-9,4.6,u-9,30,{weight:2.2});k.spot('gaze',u-15,4.4,u-15,30)
  k.put('watergate',{Y,L,u,n})
 },
 // The sisters walk here in silence, except on washing days.
 white(k){
  const Y=k.quay,R=6,u=33.4;k.flat(0,u-R+.8,1.6,6.2,Y,'marble');k.disc(u,3.9,R,Y,'marble')
  const at=row(7,2.2,4.1);for(const x of at)for(const z of [2.1,5.7])k.solid(x,z,.62,.62,0,true)
  for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;k.solid(u+4.1*sin(a),3.9+4.1*cos(a),.7,.7,0,true)}
  k.solid(u,3.9,1.7,1.7,0,true);k.solid(12.4,2,2.2,.6);k.solid(20.6,2,2.2,.6)
  k.spot('gaze',10.5,4.6,10.5,30,{weight:1.6});k.spot('gaze',u,8.4,u,30,{weight:2.4});k.spot('read',18.7,3.7,20.6,2.1);k.spot('chat',26,3.9,27,3.9)
  k.put('colonnade',{Y,u,R,at})
  // Two rings of bows beyond the colonnade, well outside the
  // turning water of the liner. The slips run between the columns.
  for(const x of [8.35,35]){
   const foot=x<10?6.2:9.13
   k.stairs(x-1.28,x+1.28,foot,foot+9.7,-1.38,Y,'slip')
   for(const a of [-1.72,-.54,.54,1.72]){
    const u=x+5.52*sin(a),z=foot+7.26+5.52*cos(a)
    k.disc(u,z,2.38,2.17,'none')
    k.solid(u,z,4.76,4.76,0,true)
    k.put('prow',{x:u+k.q,z,w:6,d:6,a,facing:x<10?-1:1})
   }
  }
  // Outside the second slip the bell ships lie keel up. Their sterns
  // stop short of one another so a pulling boat can come in over the bell.
  for(const f of [-1,1]){
   k.barrier('bellShip',70+f*10.6,29.6,4.6,10.4,-f*.23,{f,hazard:'raft'})
   k.barrier('bellShip',70+f*7.92,38.46,4.2,9.8,-f*1.19,{f,broken:true,hazard:'raft'})
  }
 },
 // High-Anchor can close its harbour in an hour, and has, over a dinner invitation.
 crown(k){
  const Y=k.quay,u=16,z=40;k.flat(0,u+2.6,2.2,6.8,Y,'mole');k.flat(u-2.6,u+2.6,6.8,z-5,Y,'mole');k.disc(u,z,6.6,Y,'mole')
  k.solid(u,z,8.4,8.4,0,true);for(const y of [9,18,27])k.solid(u+2.1,y,.7,.7)
  k.solid(u-1.6,2.8,.7,.7)
  k.spot('gaze',u-1,z-6.6,u-30,z-6,{weight:2.6});k.spot('gaze',u-1,14,u-30,14,{weight:1.4});k.spot('gaze',u+.6,22.4,u+30,22);k.spot('chat',u-.5,11,u,12)
  k.put('towers',{Y,u,uz:z})
  if(k.f<0)k.canal(-11,-19)
 },
 // Seven bells, and a rope to each. In fog they ring them for the boats.
 bell(k){
  const L=k.ramp()
  for(let i=1;i<mole.length;i++){const [a,b]=mole[i-1],[c,d]=mole[i],l=hypot(c-a,d-b),t=-atan2(d-b,c-a);if(i===1)k.flat(L,c,2.4,5.6,low,'none');else k.flat((a+c-l)/2,(a+c+l)/2,(b+d)/2-1.6,(b+d)/2+1.6,low,'none',{a:t});if(i<mole.length-1)k.disc(c,d,1.62,low,'none')}
  const u=26.2,z=24;k.disc(u,z,5.6,low,'none');for(const e of [-3.7,3.7])for(const s of [-1.25,1.25])k.solid(u+e,z+s,.55,.55)
  k.spot('gaze',u,z+4,u,z+30,{weight:2});k.spot('tend',u-1,z-1.7,u-1,z,{weight:1.4});k.spot('gaze',14,7,14,30);k.solid(u+3.6,z-3,.9,.9,0,true)
  k.put('carillon',{L,u,uz:z})
 },
 // Three cabins let by the week to people who say they have come to fish.
 pine(k){
  const L=k.ramp(),at=[L+4.4,L+14.6,L+24.8];k.flat(L,L+29.6,3,6.6)
  for(const [i,u] of at.entries()){k.solid(u,-1,6.6,6);k.spot(i===1?'chat':'gaze',u+2,3.8,u+2,30)}
  for(const u of [at[0]+5.1,at[1]+5.1]){k.flat(u-1,u+1,6.6,16.4);k.spot('gaze',u,15,u,30,{weight:2})}
  k.boat(at[0]+7.4,12.8,1);k.boat(at[1]+2.8,12.4,-1)
  k.solid(L+28.4,3.6,1.7,.8);k.spot('mend',L+27.2,5,L+28.4,3.6,{work:1})
  k.put('cabins',{L,at})
 },
 // The oldest thing in Silt-Fang is a hole in a fence.
 tarn(k){
  const L=k.ramp();k.flat(L,L+8,2.6,5);k.flat(L+6,L+8,5,20.4);k.flat(L+8,L+20,6.4,12.6);k.flat(L+8,L+20,15,20.4)
  for(const u of [L+11.4,L+16.8])k.solid(u,8.4,3.4,3.4)
  for(const z of [15.4,20])k.solid(L+14.4,z,8.8,.5)
  k.spot('tend',L+11.4,11.2,L+11.4,8.4,{work:1,weight:2});k.spot('tend',L+16.8,11.2,L+16.8,8.4,{work:1});k.spot('mend',L+12,16.8,L+12,15.4,{work:1,weight:2});k.spot('gaze',L+19.2,17.6,L+34,17,{weight:1.6});k.spot('chat',L+7,13.4,L+7,14.4)
  k.boat(L+4.7,13.4,-1)
  k.put('weir',{L})
 },
 // She has been nearly ready for eleven years.
 drift(k){
  const Y=k.quay,u=13;k.flat(0,26,-6,1.8,Y);k.flat(0,u-7.4,1.8,5.2,Y)
  // Level planks laid across the sloping ways.
  const foot=Y-(Y+2.2)/23.2*5.2+.56
  k.flat(u-3.005,u-1.735,6.375,7.625,foot,'none')
  k.stairs(u-4.5,u+4.5,1.8,25,-2.2,Y,'slip')
  k.flat(u-7.4,u-4.5,1.8,17.6,Y);k.flat(u+4.5,u+7.4,1.8,17.6,Y)
  k.solid(u,11,3,17.6);for(const [x,z,w,d] of [[3,-3.6,3.6,2.2],[22.6,-3.8,4,2],[u-3.4,-3.4,.6,.6],[u+3.4,-3.4,.6,.6],[u+6.9,9,.7,2.6]])k.solid(x,z,w,d)
  k.spot('mend',u-5.4,6,u,6,{work:1,weight:2.2});k.spot('mend',u+5.4,13,u,13,{work:1,weight:2.2});k.spot('tally',3,-1.6,3,-3.6,{work:1});k.spot('gaze',u,0,u,12,{weight:2.4});k.spot('lift',21,-1.8,22.6,-3.8,{work:1})
  k.put('slipway',{Y,u,foot})
 },
 // Coal out of the hill and into a barge, without anybody lifting it twice.
 ash(k){
  const Y=k.quay+3.5,L=9.6;k.ramp(Y,3.9,2.8,L,'steps');k.flat(L,34,2.1,6.7,Y,'trestle')
  k.solid(17,1.95,34,.3);k.solid(L/2,5.7,L,.3);k.solid((L+34)/2,6.85,34-L,.3);k.solid(34.1,4.4,.3,5)
  k.solid(6,-2.6,5.4,4.6);for(const u of [17,20.4])k.solid(u,3.2,2.2,1.5)
  k.spot('gaze',32.4,4.6,50,5,{weight:2.6});k.spot('tally',22.6,5,20.4,3.1,{work:1});k.spot('lift',18.7,5.2,18.7,3,{work:1});k.spot('gaze',27,5.6,27,30)
  k.put('staithe',{Y,L})
 }
}

// c is what the town's own survey has to offer: its measures and its pencils.
export function waterfront(c){
 const {id,q,quay,seed}=c,plan=plans[id],list=[],spots=[];if(!plan)return null
 for(const f of sides[id]?[sides[id]]:[-1,1]){
  const X=u=>f*(q+u)
  const k={f,q,quay,
   canal(x,u){
    // The ducks at both the narrows and the winter moles feed in a
    // 3.6 m circle at z=22. Leave the full margin round that water.
    const tip=id==='saint'?25:14.9
    c.walk(u,10,2.35,4,low,{end:quay,kind:'ramp'})
    c.walk(u,(tip+12)/2,2.35,tip-12,low,{kind:'plank'})
    if(id==='saint'){
     c.walk(x,10,2.35,4,low,{end:quay,kind:'ramp'})
     c.walk(x,16,2.35,8,low,{kind:'plank'})
     c.walk(x,23,2.35,6,-1.25,{end:low,kind:'slip'})
    }else{
     const head=tip-6
     c.walk(x,(head+8)/2,2.35,head-8,quay,{kind:'plank'})
     c.walk(x,head+3,2.35,6,-1.25,{end:quay,kind:'slip'})
    }
    list.push({type:'front',kind:'canal',x:(x+u)/2,z:(8+tip)/2,w:12,d:tip-8,y:0,a:0,seed,u,near:x,tip})
   },
   flat:(u0,u1,z0,z1,y=low,kind='plank',o={})=>c.walk(X((u0+u1)/2),(z0+z1)/2,u1-u0,z1-z0,y,{kind,...o,a:(o.a||0)*f}),
   disc:(u,z,r,y=low,kind='plank')=>c.walk(X(u),z,r*2,r*2,y,{kind,round:true}),
   // Off the quay and down to the boards, or up.
   ramp(y=low,z=3.9,w=3,l=0,kind='ramp'){const L=l||max(2.6,(quay-y)*slope);c.walk(X(L/2),z,L,w,quay,{end:y,cross:f,kind});return L},
   // Down towards the water: lo at the front, hi behind.
   stairs:(u0,u1,z0,z1,lo,hi,kind='steps')=>c.walk(X((u0+u1)/2),(z0+z1)/2,u1-u0,z1-z0,lo,{end:hi,kind}),
   solid:(u,z,w,d,a=0,round=false)=>c.plot(X(u),z,w,d,true,null,a*f,round),
   spot:(act,u,z,lu,lz,o={})=>spots.push({act,x:X(u),z,lx:X(lu),lz,weight:1.2,...o}),
   boat:(u,z,s)=>c.boat(X(u),z,s*f),
   // The same solid is read by people, rowing boats and deep keels.
   barrier(kind,x,z,w,d,a,o={}){
    c.plot(x,z,w,d,true,null,a)
    this.put(kind,{x,z,w,d,a,hazard:kind==='teeth'?'spikes':'rock',...o})
   },
   put:(kind,o)=>list.push({type:'front',kind,f,x:X(18),z:8,y:0,w:42,d:44,a:0,q,seed:seed+f,...o})}
  plan(k)
 }
 return {list,spots}
}
// Where a boat lying at it can make fast: the edges of anything that stays put.
export function rings(walks=[]){
 const out=[]
 for(const w of walks){
  if(w.round||w.end!==w.y||/boom|raft|none/.test(w.kind))continue
  const c=Math.cos(w.a||0),s=Math.sin(w.a||0),put=(u,v)=>out.push({x:w.x+c*u+s*v,y:w.y-.12,z:w.z-s*u+c*v})
  for(let t=.4;t<w.d;t+=3)for(const f of [-1,1])put(f*(w.w/2-.1),w.d/2-t)
  for(let t=.4;t<w.w;t+=3)put(w.w/2-t,w.d/2-.1)
 }
 return out
}
