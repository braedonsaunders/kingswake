// Run before the footprints bake. A court is a cluster round a common
// doorstep, never a survey road. In local coordinates +z is towards the lake.
import {writeFileSync} from 'node:fs'
import {loadAtlas} from '../server/atlas.js'
import {district,streetRandom} from '../shared/streets.js'
import {siteAt} from '../shared/sites.js'
import {yardAt} from '../shared/farms.js'
import {reservedGround} from '../shared/grove.js'
import {otherOpen,otherWardAt} from '../shared/otherWards.js'
import {track} from '../shared/roads.js'
import {reserveAt} from '../shared/reserves.js'
const {abs,hypot,cos,sin,min,max,PI,round}=Math
const chart=loadAtlas(),lots=[],boxes=[],round2=x=>round(x*100)/100

// The trades that share a green. The first two houses opposite one another
// at the head of each court are the largest. Keep a way through at both ends.
const plans={
 // Pine-Reach: bowyers along the landing, fletchers up on the saddle.
 rook:[[-125,-45,.43,5,'workshop'],[117,-97,.46,6,'inn'],[-60,-155,.3,6,'market'],[30,-176,-.4,6,'shop'],[-151,-179,.54,6,'warehouse'],[120,-214,-.51,6,'stable'],[-53,-248,.49,7,'hall'],[-138,-285,1.1,6,'tower'],[34,-282,-.44,6,'workshop'],[71,-43,-.85,4,'shop']],
 // The Gral climb the shelving side of the headland to their cloister.
 white:[[-118,-60,-.43,6,'warehouse'],[-158,-123,-.4,6,'workshop'],[111,-53,.12,6,'market'],[186,-87,.25,7,'shop'],[85,-129,.18,6,'inn'],[-51,-141,-.3,6,'bath'],[-121,-184,-.4,6,'hall'],[-37,-216,-.44,5,'chapel'],[100,-191,.38,6,'school'],[184,-157,.31,6,'workshop']],
 // Silt-Fang keeps the ridge between the two reed beds clear for feet.
 tarn:[[-75,-54,.82,4,'market'],[42,-116,1.23,4,'shop'],[-39,-135,1.33,5,'inn'],[-60,-213,1.2,6,'warehouse'],[-3,-239,1.41,5,'workshop'],[-111,-266,.79,5,'hall'],[-170,-308,.24,6,'shop'],[-42,-312,.8,5,'bath'],[2,-373,.08,6,'warehouse']],
 // Coal comes ashore low down. The smiths keep their fires on the high bank.
 ash:[[117,-36,-.25,6,'warehouse'],[178,-70,-.23,6,'warehouse'],[100,-109,.12,6,'market'],[-76,-116,.5,5,'inn'],[-134,-156,.7,5,'shop'],[-55,-181,.4,7,'smithy'],[35,-177,.08,7,'workshop'],[145,-196,-.35,6,'shop'],[-99,-250,.23,6,'smithy'],[23,-260,-.19,7,'hall']],
 // No road joins these gates. Cluster inside the headland, not across
 // the water between the landing and the first cart track.
 saint:[[-63,-116,1.32,4,'inn'],[38,-128,1.1,5,'market'],[-22,-172,.1,5,'chapel'],[53,-190,1.1,4,'shop']],
 elm:[[-98,-88,.71,5,'warehouse'],[100,-54,-.6,6,'market'],[-37,-162,.37,7,'inn'],[66,-166,-.39,6,'workshop'],[142,-134,-.26,6,'stable'],[-123,-203,.6,6,'shop'],[2,-242,.22,6,'tower']],
 pine:[[-96,-64,.34,6,'market'],[-153,-86,.42,6,'workshop'],[-83,-139,.05,6,'inn'],[45,-131,-.57,6,'school'],[-170,-157,.14,5,'hall'],[-38,-207,.66,6,'shop'],[66,-215,.29,5,'bath']],
 oak:[[79,-53,-.22,6,'workshop'],[121,-99,.32,5,'shop'],[25,-127,.06,6,'market']],
 thorn:[[-120,-66,.22,5,'workshop'],[-183,-114,.33,7,'smithy'],[-108,-136,.1,6,'shop'],[-14,-134,.01,6,'inn']],
 cairn:[[-110,-48,-.07,5,'warehouse'],[98,-81,-.08,6,'workshop']],
 bell:[[83,-64,-.36,6,'shop'],[-82,-73,.75,5,'workshop']]
}
const free=(x,z)=>chart.height(x,z)>max(.38,(chart.still(x,z)??0)+.3)&&
 !reserveAt(x,z)&&!reservedGround(chart,x,z,.55)&&!yardAt(chart,x,z,1)&&!siteAt(x,z,2)&&!otherOpen(x,z,1)
function fits(p){
 const {x,z,yaw,w,d,set}=p,c=cos(yaw),s=sin(yaw)
 const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
 let low=Infinity,high=-Infinity
 for(const u of [0,-.5,.5])for(const v of [0,-.5,.5]){
  const [a,b]=point(u*w,v*d),h=chart.height(a,b)
  if(!free(a,b)||track(a,b,3))return false
  low=min(low,h);high=max(high,h)
 }
 if(high-low>1.82)return false
 let last=chart.height(...point(0,d/2))
 for(let i=1;i<=10;i++){
  const q=point(0,d/2+set*i/10),h=chart.height(...q)
  if(!free(...q)||abs(last-h)*10>set*.24)return false
  last=h
 }
 // Reserve the common approach with the two facing houses, so a second
 // court cannot cut across a door or grow through the back of its neighbour.
 const box={x:x+s*set*.5,z:z+c*set*.5,c,s,r:w/2+.65,h:(d+set)/2+.75}
 for(const b of boxes){
  const dx=box.x-b.x,dz=box.z-b.z
  if(abs(dx)>30||abs(dz)>30)continue
  const a=abs(c*b.c+s*b.s),t=abs(s*b.c-c*b.s)
  if(abs(dx*c-dz*s)<box.r+b.r*a+b.h*t&&abs(dx*s+dz*c)<box.h+b.h*a+b.r*t&&
   abs(dx*b.c-dz*b.s)<b.r+box.r*a+box.h*t&&abs(dx*b.s+dz*b.c)<b.h+box.h*a+box.r*t)return false
 }
 return box
}
for(const [id,courts] of Object.entries(plans)){
 const port=chart.ports.find(p=>p.id===id),town=district(chart,port),from=lots.length
 for(const [u,v,a,n,trade] of courts){
  const rng=streetRandom(71107+u*1301+v*7159)
  let best=[]
  // Turn the whole group a little to follow the contour before giving up
  // a doorstep. Never flatten or raise the ground to force a placement.
  for(let k=0;k<28;k++){
   const t=k*2.4,r=7*Math.sqrt(k),o=town.world(u+r*cos(t),v+r*sin(t))
   const along=a-town.yaw+(k%3-1)*.13,s=sin(along),c=cos(along)
   const list=[]
   let edge=-n*5.15
   for(let i=0;i<n;i++){
    const w=round2(6.7+rng()*2.4),gap=1.6+rng()*1.9,at=edge+w/2
    edge+=w+gap
    for(const f of [-1,1]){
     const d=round2(7.4+3*rng()),set=round2(3+rng()*1.6),dist=d/2+set
     const yaw=along+(f>0?PI:0)
     const x=round2(o.x+c*at+s*dist*f),z=round2(o.z-s*at+c*dist*f)
     const ward=otherWardAt(x,z)
     if(ward?.city!==id)continue
     const p={city:id,x,z,yaw,w,d,floors:1+(rng()<.72?1:0),kind:rng()<.47?'row':'house',people:ward.people,tier:ward.tier,road:{x:round2(o.x+c*at),z:round2(o.z-s*at)},set}
     const b=fits(p)
     if(b)list.push([p,b])
    }
   }
   if(list.length>best.length)best=list
   if(best.length===n*2)break
  }
  if(best.length<4)continue
  best.sort(([p],[q])=>q.w*q.d-p.w*p.d)
  best[0][0].kind=trade;best[0][0].floors=trade==='tower'?3:2
  best[1][0].kind=trade==='shop'?'workshop':'shop'
  for(const [p,b] of best){lots.push(p);boxes.push(b)}
 }
 console.log(id,lots.length-from)
}
const rows=lots.map(q=>[q.x,q.z,+q.yaw.toFixed(6),q.w,q.d,q.floors,q.kind,q.people,q.tier,q.road.x,q.road.z,q.set])
writeFileSync(new URL('../shared/harbourCourts.js',import.meta.url),`// Generated by tools/harbourCourts.mjs for the lot bake only.
export const harbourCourts=[
${rows.map(r=>' '+JSON.stringify(r)).join(',\n')}
].map(([x,z,yaw,w,d,floors,kind,people,tier,u,v,set])=>({x,z,yaw,w,d,floors,kind,people,tier,road:{x:u,z:v},set}))
`)
