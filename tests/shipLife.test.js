import test from 'node:test'
import assert from 'node:assert/strict'
import {vessel,hulls,loadTime} from '../shared/navy.js'
import {hullPlan,lowerDeck} from '../shared/hullDeck.js'
import {shipLife,watches,orders,makeRoom,companyLife,cabinWatch,changeWatch,gunDivisions,gunDetail} from '../shared/shipLife.js'

const ship=(hull,id=7)=>vessel(id,{x:-17000,z:1500},hull)
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
test('Each hand walks a clear path and changes stations on every hull',()=>{
 for(const hull in hulls){
  const s=ship(hull),plan=hullPlan(hull),tracks=watches(hull)
  assert.ok(tracks.length>=Math.min(9,Math.floor(hulls[hull].hands/2)),hull)
  for(const [i,route] of tracks.entries()){
   const start=shipLife(s,610,i)
   let far=0
   for(let t=610;t<730;t+=.25){
    const p=shipLife(s,t,i)
    far=Math.max(far,distance(p,start))
    if(p.lower){
     const d=lowerDeck(hull)
     assert.ok(d&&Math.abs(p.x)<d.w&&p.z>=d.start&&p.z<=d.end)
     continue
    }
    const floor=plan.free(p.x,p.z,p.y)
    assert.ok(floor&&Math.abs(p.y-floor[0])<.17,hull+' '+i+' '+JSON.stringify(p))
   }
   assert.ok(far>.4,hull+' '+i)
   for(const prev of tracks.slice(0,i))for(const a of prev.path)for(const b of route.path)
    assert.ok(distance(a,b)>.88,hull+' '+i)
  }
 }
})
test('A late arrival sees the same watch on the same stair',()=>{
 const s=ship('swift'),copy=structuredClone(s),plan=hullPlan(s.hull)
 let stair=false
 for(let t=640;t<700;t+=.125){
  const p=shipLife(s,t,2)
  assert.deepEqual(p,shipLife(copy,t,2))
  if(plan.free(p.x,p.z,p.y)?.[1]===.5)stair=true
 }
 assert.ok(stair)
})

test('The gun crew serves the fired bank in the ship clock, then repairs damage',()=>{
 for(const id of [3,-34]){
  const s=ship('swift',id)
  s.ready.right=704
  for(const [progress,job] of [[.2,'sponge'],[.48,'load'],[.82,'run'],[1,'aim']]){
   const t=704-(1-progress)*loadTime(s,'right')*(id<0?1.5:1)
   const q=shipLife(s,t,0)
   assert.equal(q.job,job)
   assert.equal(q.track.bank,'right')
   assert.ok(Math.abs(q.progress-progress)<.001)
  }
  s.hitAt=705
  assert.equal(shipLife(s,705.2,1).job,'duck')
  s.repair=10
  assert.equal(orders(s,716).repair,true)
 }
})
test('The captain has room to pass the hands without pushing one through the other',()=>{
 const s=ship('swift')
 for(let t=620;t<680;t+=.25){
  const watch=[0,1,2,3].map(i=>shipLife(s,t,i))
  const p={...watch[0]}
  makeRoom(s.hull,watch,[p])
  for(const [i,q] of watch.entries())if(!q.hidden){
   assert.ok(distance(p,q)>.57)
   assert.ok(watch.slice(i+1).every(a=>a.hidden||distance(a,q)>.56))
  }
 }
})

test('A hand climbs the rig and comes down even when called to the guns',()=>{
 const s=ship('frigate',1)
 Object.assign(s,{sail:2,canvas:2/3,anchor:false})
 let last,highest=0
 for(let t=640;t<780;t+=.05){
  const q=shipLife(s,t,1,orders(s,t),last)
  if(q.height){
   assert.equal(q.job,'climb')
   highest=Math.max(highest,q.y)
   if(q.y>12)s.order='gun'
  }
  if(last)assert.ok(distance(last,q)<.22)
  last=q
 }
 assert.ok(highest>12)
 assert.equal(last.job,'aim')
})
test('Cards require a partner and a clear space between the players',()=>{
 const s=ship('frigate',1),t=686,o=orders(s,t)
 const watch=watches(s.hull).map((_,i)=>shipLife(s,t,i,o))
 companyLife(s,t,watch,o)
 const a=watch.find(p=>p.job==='cards'),b=watch.find(p=>p.job==='deal')
 assert.ok(a&&b)
 assert.equal(a.cask,distance(a,b)/2)
 const plan=hullPlan(s.hull)
 assert.ok(plan.free((a.x+b.x)/2,(a.z+b.z)/2,a.y))
 assert.equal(new Set(watch.filter(p=>!p.walk).map(p=>p.job)).size,watch.filter(p=>!p.walk).length)
})
test('The night watch uses only real hammocks and the cook carries supper up the stair',()=>{
 for(const hull in hulls){
  const s=ship(hull,1),d=lowerDeck(hull),n=Math.min(9,Math.floor(hulls[hull].hands/2))
  if(!d)continue
  const watch=Array.from({length:n},(_,i)=>shipLife(s,1900,i))
  assert.equal(watch.filter(q=>q.below).length,Math.floor(n/2))
  assert.equal(watch[0].job,'lamp')
  for(const p of watch.filter(q=>q.below&&!q.hidden)){
   assert.equal(p.job,'nap')
   assert.ok(d.places.some(a=>a.kind==='sleep'&&distance(a,p)<.01))
  }
  const station=d.places.find(p=>p.kind==='cook'||p.kind==='stoke')
  if(!station)continue
  let last,cook=false,serve=false
  for(let t=1221;t<1360;t+=.125){
   const p=shipLife(s,t,n-1)
   assert.ok(d.clear(p.x,p.z),hull)
   if(p.job===station.kind&&p.below)cook=true
   if(!p.below&&p.lower)serve=true
   if(last)assert.ok(distance(last,p)<.2)
   last=p
  }
  assert.ok(cook&&serve,hull)
 }
})
test('Swimmers, fire and a leak interrupt the ordinary watch',()=>{
 const s=ship('swift',1),t=650
 const o=orders(s,t,{all:[{travel:{swim:true,x:s.x+3,z:s.z}}]})
 assert.equal(shipLife(s,t,0,o).job,'rescue')
 s.flood=1
 assert.equal(shipLife(s,t,2).job,'pump')
 s.fire=1
 assert.equal(shipLife(s,t,0).job,'douse')
 assert.equal(shipLife(s,t,1).job,'pump')
})
test('The last handhold on every sailing hull is within reach before the watch changes',()=>{
 for(const hull in hulls){
  if(hulls[hull].steam)continue
  const s=ship(hull,1),track=watches(hull)[1]
  Object.assign(s,{sail:2,canvas:2/3,anchor:false})
  let peak=0
  for(let t=512;t<750;t+=.125){
   const q=shipLife(s,t,1)
   if(q.height)peak=Math.max(peak,q.y)
  }
  assert.ok(Math.abs(track.stay[1][1]-peak-1.61)<.06,hull)
 }
})
test('Goshawk crews face the slung tables and Northern Star uses her passenger berths',()=>{
 for(const hull of ['frigate','liner']){
  const s=ship(hull,1),d=lowerDeck(hull),seats=d.places.filter(a=>a.kind==='sit')
  const supper=Array.from({length:9},(_,i)=>shipLife(s,1270,i))
  const night=Array.from({length:9},(_,i)=>shipLife(s,1900,i))
  for(const a of seats){
   const q=supper.find(p=>p.job==='eat'&&p.x===a.x&&p.z===a.z)
   assert.ok(q,a.place)
   assert.equal(q.yaw,-a.yaw)
  }
  for(const a of d.places.filter(p=>p.kind==='sleep')){
   const q=night.find(p=>p.job==='nap'&&distance(a,p)<.01)
   assert.ok(q,a.place)
   assert.equal(q.hammock,a.place.startsWith('hammock'))
  }
 }
})

test('The six cabin watches follow the ship clock and make room for a refit',()=>{
 const expected={frigate:['reckon','apple','log'],crown:['feed','petition','tally'],liner:['flowers','greet','tally'],schooner:['wind','pennants','nap'],brig:['muster','prize','study'],packet:['letters','doze','tally']}
 for(const [hull,duties] of Object.entries(expected)){
  const s=ship(hull,1)
  for(const [i,t] of [90,hull==='packet'?864:hull==='crown'?745:1220,1750].entries()){
   const o=orders(s,t),at=()=>{
    const watch=Array.from({length:5},(_,j)=>shipLife(s,t,j,o))
    const piano=cabinWatch(s,t,watch,o,[])
    return {watch,piano}
   }
   s.cabinOpen=false
   assert.equal(at().watch[4].hidden,true,hull)
   s.cabinOpen=true
   const {watch,piano}=at()
   assert.equal(watch[4].job,duties[i],hull)
   assert.equal(watch[4].hidden,false)
   assert.equal(!!piano,hull==='liner'&&i===1)
   assert.equal(!!watch[4].goose,hull==='crown')
   assert.deepEqual(at().watch[4],watch[4])
   s.furniture=[{id:5,kind:'bench',x:0,z:watch[4].z}]
   assert.ok(!at().watch[4].cabin)
   delete s.furniture
  }
 }
})

test('The watch goes below by the companion and comes back by the same flight',()=>{
 for(const hull of ['swift','brig','frigate','packet','liner']){
  const s=ship(hull,3),d=lowerDeck(hull),n=Math.min(9,Math.floor(hulls[hull].hands/2))
  for(const bell of [240,1510]){
   let last,steps=0
   for(let t=bell-36;t<=bell+36;t+=.125){
    const o=orders(s,t),watch=Array.from({length:n},(_,i)=>shipLife(s,t,i,o))
    changeWatch(s,t,watch,o)
    const q=watch[n-(o.steam?2:1)]
    if(o.steam)assert.ok(watch[n-1].below||Math.abs(t-bell)>18)
    if(last)assert.ok(distance(last,q)<.29,hull+' '+t+' '+distance(last,q))
    if(q.job==='walk'&&q.lower&&q.y>d.y+.01&&q.y<d.lip-.01&&Math.abs(q.x-d.x)<.01){
     assert.ok(Math.abs(d.height(q.z)-q.y)<.01)
     assert.ok(watch.every(r=>q===r||r.hidden||distance(r,q)>.6),hull+' '+t)
     steps++
    }
    last=q
   }
   assert.ok(steps>6,hull)
  }
 }
})

test('A mate standing on the landing keeps the cask runner at the foot of the stair',()=>{
 const s=ship('swift',1),path=watches('swift')[2].path,landing=path.find(p=>p.l===1)
 let last
 for(let t=640;t<673;t+=.04){
  const watch=[0,1,2,3].map(i=>shipLife(s,t,i))
  makeRoom(s.hull,watch,[landing])
  const q=watch[2]
  assert.ok(distance(q,landing)>1)
  if(last)assert.ok(distance(last,q)<.12)
  last=q
 }
})

test('A hand waiting for the bell leaves a lane for the earlier watch',()=>{
 for(const [hull,at,i,j] of [['frigate',1229.8,5,7],['scow',1518.5,2,3]]){
  const s=ship(hull,1)
  for(let t=at-.5;t<at+.5;t+=.04){
   const o=orders(s,t),watch=Array.from({length:Math.min(9,hulls[hull].hands>>1)},(_,k)=>shipLife(s,t,k,o))
   cabinWatch(s,t,watch,o,[])
   changeWatch(s,t,watch,o)
   makeRoom(hull,watch,[])
   assert.equal(watch[j].job,'wait')
   assert.ok(distance(watch[i],watch[j])>.7,hull+' '+t)
  }
 }
})

test('The three-decker has room for every gun party, including the six roving hands',()=>{
 const s=ship('dreadnought',-5004),d=hullPlan(s.hull),posts=gunDivisions()
 assert.equal(posts.filter(p=>!p.row).length,48)
 assert.ok(posts.length+6<=s.crew)
 assert.equal(new Set(posts.map(p=>p.number)).size,posts.length)
 for(const side of [-1,1])for(const row of [0,1,2]){
  assert.ok(posts.some(p=>p.side===side&&(p.row||0)===row&&p.number<=s.crew/2))
 }
 for(const bank of ['left','right']){
  for(const row of [1,2])assert.equal(posts.filter(p=>p.row===row&&p.bank===bank).length,6)
  const guns=posts.filter(p=>p.role==='gun'&&p.bank===bank).map(p=>p.i)
  for(const track of watches(s.hull).slice(0,6))if(track.bank===bank)guns.push(track.gun)
  assert.equal(new Set(guns).size,12)
 }
 for(const order of ['sheet','gun']){
  s.order=order
  for(let t=600;t<662;t+=.35){
   s.ready=order==='gun'?{left:t+t%5,right:t+t%4}:{}
   const o=orders(s,t),hands=Array.from({length:6},(_,i)=>shipLife(s,t,i,o))
   for(const p of posts){
    const q=gunDetail(p,t,s,o)
    if(p.row)continue
    assert.ok(d.free(q.x,q.z,q.y))
    assert.ok(hands.every(a=>distance(q,a)>.87))
    hands.push(q)
   }
  }
 }
})
