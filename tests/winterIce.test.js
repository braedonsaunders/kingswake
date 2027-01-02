import {test} from 'node:test'
import assert from 'node:assert/strict'
import {vehicle} from '../shared/transport.js'
import {World} from './sailors.js'
import {yearStartFor,lakeDay,calendar,dayOfYear} from '../shared/season.js'
import {iceClock,iceMargin,bearingIce,iceHeight,iceState,plateAt,plate,plateSize,under} from '../shared/ice.js'
import {beset} from '../shared/iceHull.js'
import {viewOf} from '../server/season.js'
import {laneBoats,around,whereAt,craft,enlist} from '../shared/traffic.js'
import {closed,winterBerths} from '../shared/layUp.js'
import {vesselOf} from '../shared/barges.js'
import {nextIn} from '../shared/ferries.js'
import {ships,galleyAt} from '../shared/galleys.js'
import {pull,launch} from '../shared/skiffs.js'
import {flightAt} from '../shared/magpies.js'
import {bySleigh} from '../shared/layUp.js'
import {specs,plot,vessel,hulls} from '../shared/navy.js'

const floe={x:-21920,z:480,y:iceHeight,yaw:Math.PI,pitch:0,steps:0}
function lake(month=1,day=7){
 const world=new World(),w=world.w
 w.time=700;w.yearStart=yearStartFor(w.time,month,day)
 iceClock(world.atlas,w,plot)
 return {world,w,chart:world.atlas}
}
const corners=(q,L,B)=>[[0,.48],[0,-.48],[.45,.2],[-.45,.2],[.45,-.3],[-.45,-.3]].map(([a,b])=>({x:q.x+a*B*Math.cos(q.yaw)-b*L*Math.sin(q.yaw),z:q.z+a*B*Math.sin(q.yaw)+b*L*Math.cos(q.yaw)}))

test('ice at a place is the same whoever asks, from wherever, in whatever order, and moves only with the date',()=>{
 const a=lake(),b=lake(),spots=[]
 for(let i=0;i<4000;i++)spots.push([-23500+(i*733)%4200,-900+(i*389)%3100])
 const one=spots.map(p=>iceMargin(a.chart,...p))
 // Somebody else comes from the far side of the lake first.
 for(let x=20000;x<24000;x+=900)iceMargin(b.chart,x,4000)
 const two=spots.slice().reverse().map(p=>iceMargin(b.chart,...p)).reverse()
 assert.deepEqual(one,two)
 assert(one.some(m=>m>=0)&&one.some(m=>m<0&&m>-2))
 // The whole of a plate holds, or none of it.
 for(const [x,z] of spots.slice(0,900)){
  const q=plateAt(x,z),mid=iceMargin(a.chart,q.x,q.z),here=iceMargin(a.chart,x,z)
  if(mid>-2&&here>-2)assert.equal(mid,here)
 }
 const later=iceState(a.chart).level
 a.w.time+=400;iceClock(a.chart,a.w,plot)
 assert(Math.abs(iceState(a.chart).level-later)<.01)
})
test('plates are laid the same by whole-number sums on a graphics card',()=>{
 // GLSL has 32-bit whole numbers and no others. Do them the long way round.
 const mul=(a,b)=>Number(BigInt.asUintN(32,BigInt(a>>>0)*BigInt(b>>>0)))
 for(let i=-7000;i<7000;i+=997)for(let j=-2600;j<2600;j+=433){
  let h=(mul(i,0x27d4eb2d)^mul(j,0x165667b1))>>>0
  h=mul((h^(h>>>15))>>>0,0x85ebca6b);h=mul((h^(h>>>13))>>>0,0xc2b2ae35);h=(h^(h>>>16))>>>0
  const q=plate(i,j)
  assert.equal(q.u,.1+.8*(h&2047)/2047);assert.equal(q.v,.1+.8*(h>>>11&2047)/2047)
  assert(q.x>i*plateSize&&q.x<(i+1)*plateSize)
 }
})
test('no boat of the lake goes through solid ice on any day of the winter',()=>{
 const {chart,w}=lake(),out={}
 const barge=vesselOf(7,{at:0,yaw:0,go:[-21760,700,-21760,300,-21600,-200],back:[-21600,-200,-21760,300,-21760,700]})
 enlist(chart,[barge])
 let hidden=0,lying=0
 for(const [month,day] of [[11,11],[11,12],[12,2],[12,6],[12,11],[1,7],[2,3],[2,12],[3,4],[3,10],[4,1]]){
  w.yearStart=yearStartFor(w.time,month,day)
  for(let t=0;t<lakeDay;t+=month===1?25:90){
   const now=w.time+t,ice=iceClock(chart,{...w,time:now},plot)
   barge.line.at=now-200
   for(const o of [...laneBoats(chart),barge]){
    const q=whereAt(o,now,out),c=craft[o.k];if(q.gone){hidden++;continue}
    if(q.laid&&!q.speed||q.leg==='home'){lying++;continue}
    if(ice)for(const p of corners(q,c.L,c.B))assert(!bearingIce(chart,p.x,p.z),[o.id,o.k,month,day,t,ice.level.toFixed(2),q.x|0,q.z|0].join())
   }
   if(ice?.level>.15)assert(!around(chart,now,-21760,400,1700).some(o=>!o.lane&&!o.line&&!o.quay))
  }
 }
 assert(lying>2000&&hidden<lying*.05,[hidden,lying].join())
})
test('the galleys keep to their open track all through the darkest day',()=>{
 const {chart,w}=lake(),out={}
 for(const s of ships)for(let t=0;t<lakeDay;t+=3){
  const q=galleyAt(chart,s,w.time+t,null,out)
  for(const p of corners(q,46,15))assert(!bearingIce(chart,p.x,p.z),[s.id,t,q.x|0,q.z|0].join())
 }
})
test('sailing craft lie apart from one another in winter, leave without a jump and take up their timetable again',()=>{
 const {chart,w}=lake(),boats=laneBoats(chart),there=boats.map(o=>whereAt(o,w.time,{})).filter(q=>!q.gone)
 for(let i=0;i<there.length;i++)for(let j=0;j<i;j++)assert(Math.hypot(there[i].x-there[j].x,there[i].z-there[j].z)>7.5)
 const season=closed(chart,w.time);let last
 for(const o of boats.filter((_,i)=>i%9===0)){
  last=null
  for(let t=season.from-300;t<season.until+o.P+o.stay+200;t+=2){
   if(t>season.from+o.P+900&&t<season.until-900)continue
   const q=whereAt(o,t,{});if(q.gone){last=null;continue}
   if(last&&t-last.t<3&&(q.laid||last.laid))assert(Math.hypot(q.x-last.x,q.z-last.z)<16,[o.id,o.k,t-season.from,t-season.until,q.x-last.x,q.z-last.z].join())
   last={x:q.x,z:q.z,t,laid:q.laid}
  }
  const t=season.until+o.P*2+500,q=whereAt(o,t,{});assert(!q.laid)
 }
 // Nobody is told of a packet that will not come.
 for(const p of chart.ports)assert.equal(nextIn(chart,boats,p.id,w.time),null)
 for(const p of chart.ports)assert(winterBerths(chart,p).length>=6,p.id+' '+winterBerths(chart,p).length)
})
test('Only the ice-breaker keeps going through the pack. Other hulls can back away or be cut free',()=>{
 for(const hull of Object.keys(hulls)){
  const {world,w,chart}=lake(),p=world.add('pilot','Pilot');p.shipless=false;p.travel=null;p.atYard=false;w.fleet.enemies=[]
  const s=p.ship,h=(Object.assign(s,vessel(p.id,s,hull),{uid:s.uid}),specs(s))
  // From the middle of the track at the ice beside it.
  let north=2730;while(!bearingIce(chart,-32814,north))north--
  Object.assign(s,{active:true,x:-32814,z:north+h.L/2+12,yaw:0,anchor:false,sail:3,canvas:1,speed:8,hp:h.hp})
  if(chart.height(s.x,s.z)>-h.draft-2)continue
  const helm={helm:0,until:1e9};world.helms.set(p.id,helm)
  let most=0
  for(let i=0;i<260;i++){s.oars=0;world.tick();most=Math.max(most,beset(chart,h,s).fast)}
  if(h.breaker){
   assert(s.z<north-20&&s.speed>1,hull+' failed to break a channel')
   assert.equal(most,0);assert.equal(s.hp,h.hp)
   continue
  }
  assert(Math.abs(s.speed)<.6,hull+' still moves '+s.speed)
  assert.equal(most,0,hull+' is inside the ice');assert.equal(s.hp,h.hp)
  const at={x:s.x,z:s.z}
  for(let i=0;i<200;i++){s.sail=0;s.oars=-1;helm.helm=0;helm.until=1e9;world.tick()}
  assert(Math.hypot(s.x-at.x,s.z-at.z)>6,hull+' cannot back away')
  // Caught: the lake has closed over her where she lay.
  Object.assign(s,{x:at.x,z:at.z-16,yaw:0,speed:0,sway:0,turn:0,aground:false})
  assert(beset(chart,h,s).fast>0)
  for(let i=0;i<900&&beset(chart,h,s).fast;i++){s.sail=0;s.oars=-1;helm.until=1e9;world.tick()}
  assert.equal(beset(chart,h,s).fast,0,hull+' is trapped')
 }
})
test('a preview is seen and stood upon by one person, stays through a restart, and changes nothing for anybody else',()=>{
 const {world,w,chart}=lake(7,7),said=[];world.emit=m=>{if(m.text)said.push([m.only,m.text])}
 const a=world.add('a','A'),b=world.add('b','B'),year=w.yearStart
 for(const p of [a,b]){p.shipless=false;p.travel={...floe,y:.3,x:floe.x};p.district=''}
 assert(!bearingIce(chart,floe.x,floe.z))
 world.action(a,{type:'season',op:'preview',month:1})
 assert.equal(a.preview,1);assert(!said.some(m=>m[0]!==a.id))
 const seen=viewOf(world,a)
 assert(under(seen,()=>bearingIce(chart,floe.x,floe.z)))
 // The same January on the server as in the picture (src/seasonView.js).
 assert.equal(seen.year,yearStartFor(w.time,1,7))
 // Set down out on the lake: one of them on the ice, the other in July water.
 for(const p of [a,b]){world.action(p,{type:'soar',op:'up'});world.action(p,{type:'soar',op:'land',x:floe.x,z:floe.z,yaw:0})}
 assert.equal(a.travel.y,iceHeight);assert(Math.hypot(a.travel.x-floe.x,a.travel.z-floe.z)<12)
 assert(b.travel.swim&&Math.hypot(b.travel.x-floe.x,b.travel.z-floe.z)<12)
 for(let i=0;i<80;i++)world.tick()
 assert(a.onIce&&!a.travel.swim&&a.travel.y===iceHeight)
 // Nobody's date has moved.
 assert.equal(w.yearStart,year);assert.equal(calendar(w).name,'July');assert.equal(iceState(chart),undefined)
 assert(!b.preview&&!viewOf(world,b))
 world.remove(a);assert.equal(a.travel.y,iceHeight);world.active.set(a.id,a)
 const saved=JSON.parse(JSON.stringify(world.save())),next=new World(saved),back=next.add('a','A')
 assert.equal(back.preview,1);next.tick();assert(!back.travel.swim&&back.travel.y===iceHeight)
 // Choosing the lake's own date again puts them ashore, dry.
 next.action(back,{type:'season',op:'preview',month:0})
 assert.equal(back.preview,0);assert(!next.atlas.water(back.travel.x,back.travel.z)&&!back.travel.swim)
 // Off the ice into the air, home to July up there, and back down to where the body was.
 next.action(back,{type:'season',op:'preview',month:1});back.travel={...floe};for(let i=0;i<12;i++)next.tick();assert(back.onIce)
 next.action(back,{type:'soar',op:'up'});for(let i=0;i<12;i++)next.tick()
 next.action(back,{type:'season',op:'preview',month:0});next.action(back,{type:'soar',op:'down'})
 assert(!next.atlas.water(back.travel.x,back.travel.z)&&!back.travel.swim)
 for(const month of [13,-1,1.5,'1',null]){next.action(back,{type:'season',op:'preview',month});assert.equal(back.preview,0)}
})
test('an old save without any of this loads, and a winter lake can be previewed as summer',()=>{
 const {world,w,chart}=lake(1,7),p=world.add('a','A');p.shipless=false;delete p.preview
 p.travel={...floe};world.tick();assert(p.onIce)
 world.action(p,{type:'season',op:'preview',month:7})
 assert(!p.onIce&&!chart.water(p.travel.x,p.travel.z));assert(bearingIce(chart,floe.x,floe.z))
 assert(dayOfYear(w)<12)
})
test('a rowing skiff stops at the edge, and one that the ice has caught is shoved out by hand',()=>{
 const {w,chart}=lake(),land=w.province;let z=2730;while(!bearingIce(chart,-32814,z))z--
 const b=launch(-32814,z+14,0)
 for(let i=0;i<500;i++){pull(b,{fwd:1,turn:0},.05,{chart,land});assert(!bearingIce(chart,b.x,b.z))}
 assert(b.z<z+4&&Math.hypot(b.vx,b.vz)<.5)
 for(let i=0;i<200;i++)pull(b,{fwd:-1,turn:0},.05,{chart,land})
 assert(b.z>z+5)
 const c=launch(-32814,z-9,Math.PI);assert(bearingIce(chart,c.x,c.z));let steps=0
 for(;steps<900&&bearingIce(chart,c.x,c.z);steps++){const at={x:c.x,z:c.z};pull(c,{fwd:1,turn:0},.05,{chart,land});assert(Math.hypot(c.x-at.x,c.z-at.z)<=2*.05||!bearingIce(chart,c.x,c.z))}
 assert(steps<900)
})
test('thieves stay in port and barge goods go by sleigh until the lake is open',()=>{
 const {w,chart}=lake(),l={at:w.time-50}
 for(let t=0;t<6000;t+=100){const q=flightAt(chart,w.time+t);assert(!q.on&&q.laid)}
 assert(bySleigh(chart,l,w.time))
 w.yearStart=yearStartFor(w.time,7,1);iceClock(chart,w,plot)
 assert(!bySleigh(chart,l,w.time));assert([...Array(60).keys()].some(i=>flightAt(chart,w.time+i*100).on))
})

test('two preview months leave a parked wagon in one place and only settle it for its owner',()=>{
 const {world,w}=lake(7),a=world.add('a','A'),b=world.add('b','B')
 a.preview=1;b.preview=8
 const v=w.province.vehicles[41]=vehicle(41,'wagon',a.id,floe)
 v.onIce=true
 for(let i=0;i<40;i++)world.tick()
 assert(v.onIce&&v.x===floe.x&&v.z===floe.z&&v.y===iceHeight)
 a.preview=0
 for(let i=0;i<40;i++)world.tick()
 assert(!v.onIce&&!world.atlas.water(v.x,v.z))
})

test('boats keep their berths across midnight in a January preview',()=>{
 const {world,w,chart}=lake(7),p={preview:1}
 const berths=()=>under(viewOf(world,p),()=>laneBoats(chart).map(o=>{
  const q=whereAt(o,w.time)
  assert(q.laid)
  return [q.x,q.z,q.yaw]
 }))
 const first=berths()
 w.time+=lakeDay
 assert.deepEqual(berths(),first)
})
