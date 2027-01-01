import {ends,wayDown} from '../shared/ferries.js'
import {smallTown} from '../shared/smallHours.js'
import test from 'node:test'
import {eveningTown} from '../shared/streetEvening.js'
import assert from 'node:assert/strict'
import {attend,prepareAttendance,stallsOpen} from '../shared/attend.js'

test('the stalls trade from six until half past nine, including across the lake day boundary',()=>{
 for(const day of [0,2400,240000]){
  for(const t of [0,1529,2380,2399])assert.ok(stallsOpen(day+t))
  for(const t of [1530,1680,2230,2379])assert.equal(stallsOpen(day+t),false)
 }
})
import {streetPlan,whereabouts} from '../shared/streetLife.js'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
const atlas=loadAtlas(),towns=atlas.ports.map(p=>district(atlas,p))
test('Planning from the lake leaves the quay untouched and gives the same journeys on arrival',()=>{
 const positions=d=>d.npc.map(({x,y,z,yaw,walk,act})=>[x,y,z,yaw,walk,act])
 for(const id of ['oak','white','crown']){
  const port=atlas.ports.find(p=>p.id===id)
  const ahead=district(atlas,{...port}),direct=district(atlas,{...port})
  const start=positions(ahead)
  let steps=0
  for(const _ of prepareAttendance(ahead,672)){
   steps++
   assert.deepEqual(positions(ahead),start)
  }
  assert.equal(steps,ahead.npc.length)
  for(const time of [679,1450,1720,2410])assert.deepEqual(positions(attend(ahead,time)),positions(attend(direct,time)))
 }
})
function plan(d){
 const job=streetPlan(d)
 let result
 do result=job.next();while(!result.done)
 return result.value
}
const crowd=d=>plan(d).list

test('two neighbouring seats hang over open water in fair daylight in every town',()=>{
 for(const d of towns){
  const pair=crowd(d).filter(q=>q.kind==='edge')
  assert.equal(pair.length,2,d.port.id)
  for(const q of pair){
   assert.ok(d.level(q.x,q.z)-d.level(q.x-Math.sin(q.a)*.7,q.z)>.4)
   assert.equal(whereabouts(q,1750),null)
   assert.ok([250,580,910,2830].some(t=>whereabouts(q,t)?.clip==='dangle'))
  }
 }
})

test('each town has an accessible well and a complete trip back with a filled pail',()=>{
 for(const d of towns){
  const q=crowd(d).find(q=>q.kind==='water'),t=120+q.route.length/1.15
  const at=d.world(q.x,q.z)
  assert.ok(!d.blocked(at.x,at.z),d.port.id)
  assert.equal(whereabouts(q,t-1).thing,null)
  assert.equal(whereabouts(q,t+7).clip,'draw')
  assert.equal(whereabouts(q,t+17).thing,'bucket')
  assert.equal(whereabouts(q,1740),null)
 }
})

import {inscriptions} from '../src/portsSquare.js'
import {squareOf} from '../shared/squares.js'
test('every engraved title has a full inscription to read up close',()=>{
 for(const {port:{id}} of towns){
  assert.match(inscriptions[id],/^[A-Z ’|]+$/)
  assert.ok(squareOf(id).lines[0].length)
 }
})

test('lookouts have a solid bench and a clear front in each town',()=>{
 for(const d of towns){
  assert.ok(d.watches.length,d.port.id)
  for(const {x,z,f} of d.watches){
   const p=d.world(x,z),q=d.world(x+f*.7,z)
   assert.ok(d.blocked(p.x,p.z))
   assert.ok(!d.blocked(q.x,q.z))
  }
 }
})

import {atPost} from '../shared/attend.js'
import {vendorsOf} from '../shared/citizens.js'
import {rounds} from '../shared/rounds.js'
test('after curfew the shops shut, the cities keep a late shift and villages go quiet',()=>{
 for(const d of towns){
  const c=crowd(d),r=rounds(d),v=vendorsOf(d)
  for(const t of [1580,1810,2100,3980]){
   const out=c.filter(q=>whereabouts(q,t)).length
   if(eveningTown(d)){
    const supper=t%2400===1580
    assert.ok(out>=(supper?24:6)&&out<=(supper?90:26),d.port.id+' at '+t+' has '+out)
   }else if(smallTown(d)){
    assert.ok(out>=2&&out<=(t%2400===1580?10:6),d.port.id+' has '+out+' at '+t)
   }else assert.ok(out<=3,d.port.id)
   assert.ok(!c.some(q=>q.kind==='angler'&&whereabouts(q,t)))
   assert.ok(r.who.some(q=>q.kind==='guard'&&r.at(q.k,t)))
   assert.ok(v.filter(q=>atPost(q,t)).every(q=>q.guest||q.host))
   assert.ok(v.some(q=>q.host&&atPost(q,t)))
  }
  assert.ok(v.filter(q=>q.angler).every(q=>atPost(q,720)))
 }
})

import {wallSections} from '../src/portsInnLooks.js'
test('inn glazing passes all the way through the masonry, leaving the sill, centre and lintel solid',()=>{
 for(const d of towns){
  const l=d.lots.find(p=>p.room)
  const body=[]
  wallSections(l.d-.66,-.12,l.room.ceiling,true,(x,y,w,h)=>body.push({x,y,w,h}))
  const blocked=(u,v)=>body.some(({x,y,w,h})=>Math.abs(x-u)<w/2&&v>y&&v<y+h)
  for(const x of [-1.33,1.33]){
   assert.ok(!blocked(x,1.7)&&blocked(x,.9)&&blocked(x,2.6))
  }
  assert.ok(blocked(0,1.7))
 }
})

test('High-Anchor has a guard on the gate, both quays, the market and the climb all night',()=>{
 const d=towns.find(d=>d.port.id==='crown'),day=rounds(d)
 const guards=day.who.filter(w=>w.kind==='guard'),{bodies}=plan(d)
 const roads=[p=>Math.abs(p.x)<5&&p.z>=-22,p=>p.x<-10&&p.z>0,p=>p.x>10&&p.z>0,p=>p.z<-24&&p.z>-66,p=>p.z<-66]
 for(let t=1500;t<2240;t+=1){
  const watch=guards.map(w=>day.at(w.k,t))
  assert.ok(roads.every(road=>watch.some(road)),t+' missing a post')
  for(const p of watch){
   const a=d.world(p.x,p.z)
   assert.ok(!d.blocked(a.x,a.z)&&d.level(p.x,p.z)>.6,t+' guard off the road')
   assert.ok(!bodies.some(b=>Math.hypot(p.x-b.x,p.z-b.z)<b.r+.3),t+' guard in a stall')
  }
 }
})

test('porters carry goods up the gate steps, keep wheels on the quay and go home',()=>{
 const d=towns.find(d=>d.port.id==='crown'),list=crowd(d)
 const porters=list.filter(q=>q.job==='porter'&&!q.lane)
 let uphill=0,wheels=0
 for(const q of porters){
  const start=q.legs[0].at,end=q.legs[1].at
  if(q.delivery&&q.home.length>1){
   const approach=whereabouts(q,q.on-.5)
   assert.ok(approach.walking&&Math.hypot(approach.x-start.x,approach.z-start.z)<.6)
  }
  if(q.load==='barrow')wheels++
  if(start.z>0&&end.z<-24)uphill++
  for(let t=q.on;t<q.on+q.span;t+=.3){
   const p=whereabouts(q,t),a=d.world(p.x,p.z)
   assert.ok(!d.blocked(a.x,a.z)&&d.level(p.x,p.z)>.6,q.load+' at '+p.x+','+p.z)
   if(q.load==='barrow')assert.ok(p.z>0)
  }
  assert.equal(whereabouts(q,1450),null)
 }
 assert.ok(uphill>=5&&wheels>=2)
 assert.ok(list.some(q=>q.scene==='stew'&&whereabouts(q,1458)?.clip==='stir'))
 assert.ok(list.some(q=>q.scene==='lute'&&whereabouts(q,1580)?.clip==='lute'))
})

test('High-Anchor workers keep to the two back streets and the work surfaces that exist',()=>{
 const d=towns.find(d=>d.port.id==='crown'),list=crowd(d)
 for(const x of [-30.3,37])assert.ok(list.some(q=>q.scene==='yard'&&Math.abs(q.x-x)<1&&whereabouts(q,720)))
 for(const p of d.lots.filter(l=>l.type==='workyard')){
  const hands=list.filter(q=>q.work===p.work)
  assert.ok(hands.some(q=>whereabouts(q,720)),p.work)
  for(const q of hands){
   const a=d.world(q.x,q.z)
   assert.ok(!d.blocked(a.x,a.z)&&d.level(q.x,q.z)>.6,p.work)
   assert.ok((p.x-q.x)*Math.sin(q.a)+(p.z-q.z)*Math.cos(q.a)<0,p.work)
   assert.equal(whereabouts(q,1580),null)
  }
 }
 const speakers=list.filter(q=>q.exchange!==undefined)
 assert.ok(speakers.length>1)
 for(const q of speakers){
  const turns=new Set(Array.from({length:28},(_,n)=>whereabouts(q,q.on+n)?.clip))
  assert.ok(turns.has('chat')&&turns.has('hear'))
 }
})

test('High-Anchor empties gradually, with late suppers, changing watch and a morning tide',()=>{
 const d=towns.find(d=>d.port.id==='crown'),{list,bodies}=plan(d)
 const outside=t=>list.filter(q=>whereabouts(q,t))
 assert.ok(!bodies.some(b=>Math.abs(b.x)<4+b.r&&b.z>=-63-b.r&&b.z<=-24+b.r))
 for(const [time,min,max] of [[1458,150,200],[1580,60,90],[1790,15,25],[2050,15,25],[2220,15,25]]){
  const count=outside(time).length
  assert.ok(count>=min&&count<=max,time+' has '+count)
 }
 for(let t=1380;t<=1750;t+=5)assert.ok(Math.abs(outside(t).length-outside(t+5).length)<22,'abrupt change at '+t)
 for(const [t,scene] of [[580,'petition'],[580,'lesson'],[580,'landing'],[1458,'relief'],[1580,'last orders'],[1790,'tide'],[2180,'bread']]){
  assert.ok(outside(t).some(q=>q.scene===scene),scene)
 }
 for(const t of [580,1458,1790]){
  const people=outside(t).map(q=>whereabouts(q,t))
  assert.ok(people.filter(p=>p.z< -86&&p.z> -96).length>=5,'apron '+t)
  assert.ok(people.filter(p=>p.z>2&&p.z<8).length>=4,'quay '+t)
 }
 for(const q of list.filter(q=>q.job==='round'||q.scene==='relief'||q.scene==='tide'||q.scene==='bread')){
  for(const t of [q.on,q.off,2245,2400]){
   const a=whereabouts(q,t-.1),b=whereabouts(q,t+.1)
   if(!a&&!b)continue
   assert.ok(a&&b&&Math.hypot(a.x-b.x,a.z-b.z)<.4,q.as+' jump at '+t)
  }
  for(let t=q.on-q.home.length/1.15;t<q.off+q.home.length/1.15;t+=.5){
   const p=whereabouts(q,t)
   if(!p)continue
   const w=d.world(p.x,p.z)
   assert.ok(!d.blocked(w.x,w.z)&&d.level(p.x,p.z)>.6,q.as+' off the road at '+t)
  }
 }
})

test('capital trades have their own work, reachable on foot with the load they carry',()=>{
 const trades={elm:'customs',saint:'fish row',salt:'colours',lamp:'sheers',pine:'song',kiln:'muster',drift:'bounty'}
 for(const d of towns){
  const id=d.port.id,scene=trades[id]
  if(!scene)continue
  const list=crowd(d),staff=list.filter(q=>q.scene===scene),hands=list.filter(q=>q.delivery)
  assert.ok(staff.filter(q=>whereabouts(q,720)).length>=2,id+' '+scene)
  assert.ok(hands.length>=1,id+' deliveries')
  for(const q of [...staff,...hands]){
   const end=q.delivery?q.on+q.span:q.on+1
   for(let t=q.on-q.home.length/1.15;t<end;t+=.4){
    const p=whereabouts(q,t)
    if(!p)continue
    const at=d.world(p.x,p.z)
    assert.ok(!d.blocked(at.x,at.z)&&d.level(p.x,p.z)>.6,id+' '+q.as+' at '+p.x+','+p.z)
   }
  }
 }
})

test('small harbours keep local hours and walk their trades home',()=>{
 const trades={veil:'rush market',white:'choir',cairn:'pay book'}
 for(const d of towns.filter(smallTown)){
  const id=d.port.id,list=crowd(d),r=rounds(d)
  const outside=t=>list.filter(q=>whereabouts(q,t)).length+r.who.filter(q=>r.at(q.k,t)).length
  for(let t=60;t<=1220;t+=10){
   const n=outside(t)
   assert.ok(n>=40&&n<=120,id+' at '+t+' with '+n)
  }
  assert.ok(Math.abs(outside(1458)-outside(580)/3)<9,id)
  for(const t of [1790,1900,2100])assert.ok(outside(t)>=3&&outside(t)<=9,id)
  const hands=list.filter(q=>q.scene===trades[id])
  assert.ok(hands.filter(q=>whereabouts(q,1458)).length>=4,id)
  if(id==='white'){
   assert.deepEqual(new Set(hands.map(q=>q.verse)),new Set([0,1]))
   assert.ok(hands.every(q=>q.people==='gral'&&q.z>3))
   for(const t of [1458,1464])assert.ok(hands.some(q=>whereabouts(q,t).clip==='sing'))
  }
  if(id==='cairn')assert.ok(list.filter(q=>q.job==='round'&&whereabouts(q,1458)?.walking).length>=3)
  for(const q of list.filter(q=>hands.includes(q)||q.job==='round'||q.scene==='shore light')){
   let last
   for(let t=q.on-q.home.length/1.15;t<q.off+q.home.length/1.15;t+=.25){
    const a=whereabouts(q,t)
    if(!a)continue
    const w=d.world(a.x,a.z)
    assert.ok(!d.blocked(w.x,w.z)&&d.level(a.x,a.z)>.6,id+' '+q.scene+' at '+t)
    if(last)assert.ok(Math.hypot(last.x-a.x,last.z-a.z)<.6,id+' '+q.scene+' jumps at '+t)
    last=a
   }
  }
 }
})

test('every gate and packet walk stays clear of goods and stationary people',()=>{
 for(const d of towns){
  const {list,bodies}=plan(d),posts=list.filter(q=>q.kind==='scene')
  const inspect=(x,z)=>{
   const w=d.world(x,z),where=d.port.id+' at '+x+', '+z
   assert.ok(d.level(x,z)>.5&&!d.blocked(w.x,w.z),where)
   for(const q of posts)if(Math.hypot(q.x-x,q.z-z)<.45)assert.fail(q.scene+' on '+where)
   for(const q of bodies)if(Math.hypot(q.x-x,q.z-z)<q.r+.15)assert.fail('Goods on '+where)
  }
  const h=ends(d),way=wayDown(h)
  for(let i=h.inn?2:0;i<way.length-1;i++){
   const a=way[i],b=way[i+1],n=Math.ceil(Math.hypot(b.lx-a.lx,b.lz-a.lz)/.2)
   for(let k=0;k<=n;k++)inspect(a.lx+(b.lx-a.lx)*k/n,a.lz+(b.lz-a.lz)*k/n)
  }
  const gates=d.lots.filter(p=>p.opening)
  assert.ok(gates.length,d.port.id)
  for(const p of gates){
   const reach=p.d/2+.75,n=Math.ceil(reach/.2)
   for(let k=-n;k<=n;k++)inspect(p.x,p.z+reach*k/n)
  }
 }
})
