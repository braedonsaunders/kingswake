import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {gameScope} from '../server/gameScope.js'
import {sheetKey,sheetSide} from '../shared/lidar.js'
import {lotSheetSteps,lotSheets,loadedLots,addLotSheet,dropLotSheet,lotAt,lotById,lotsNear,lotCleared,lotIntersects,lotExcluded,setLotExclusions,wardAt,lotRevision} from '../shared/lots.js'
import {wheelSite} from '../shared/countryPlaces.js'
import {millBank} from '../shared/countryFields.js'
import {marketRows} from '../tools/marketRows.js'
import {harbourJoins} from '../tools/harbourJoins.js'
import {harbourCourts} from '../tools/harbourCourtList.js'
import {surveySill,lotWorld} from '../shared/lotPlan.js'
import {isPeople} from '../shared/peoples.js'
import {reserveAt} from '../shared/reserves.js'
import {track,spans} from '../shared/roads.js'
import {siteAt} from '../shared/sites.js'
import {dens} from '../shared/greatBeasts.js'
import {gate} from '../shared/pens.js'
import {district} from '../shared/streets.js'
import {groveCell,nearbyGrove} from '../shared/grove.js'
import {loadAtlas} from '../server/atlas.js'

const key=sheetKey(-10,7),x=-10*sheetSide+.2,z=7*sheetSide+10
function put(t){
 const data=new TextEncoder().encode(JSON.stringify([[2,x,z,Math.PI/2,6,12,2,'house','human',231,1,x+94,z,86]]))
 const before=lotRevision
 addLotSheet(key,data)
 assert.ok(lotRevision>before)
 t.after(()=>dropLotSheet(key))
 return lotAt(x,z)
}
test('a rotated lot and a long path cross the sheet edge without repeating a result',t=>{
 const q=put(t)
 assert.equal(lotById(q.id),q)
 assert.equal(lotAt(x-6,z+2.9),q)
 assert.equal(lotAt(x-6.1,z),null)
 assert.equal(lotAt(x-6.1,z,.11),q)
 assert.equal(lotAt(x-7,z+4,1.4),null)
 assert.deepEqual(lotsNear(x-7,z+4,1.42),[q])
 assert.ok(lotCleared(x-9,z))
 assert.ok(lotCleared(x+82,z))
 assert.ok(!lotCleared(x+82,z+3))
 assert.ok(lotIntersects(x+82,z+61,60))
 assert.ok(!lotIntersects(x+82,z+62,60))
 assert.ok(lotIntersects(x+97,z+5,5))
 assert.ok(!lotIntersects(x+98,z+5,5))
 assert.ok([...loadedLots()].includes(q))
 const rev=lotRevision
 dropLotSheet(key)
 assert.ok(lotRevision>rev)
 assert.ok(![...loadedLots()].includes(q))
})
test('a padded yard can reach diagonally across a bucket edge while a circular claim misses',t=>{
 // Put the outer corner just short of a 32 m bucket boundary.
 const x=-10*sheetSide+128-12.7*Math.SQRT1_2-.02,z=7*sheetSide+100
 const q={x,z,yaw:Math.PI/4},road=lotWorld(q,0,9)
 const bytes=new TextEncoder().encode(JSON.stringify([[3,x,z,q.yaw,6,12,2,'house','human',1,1,road.x,road.z,3]]))
 addLotSheet(key,bytes)
 t.after(()=>dropLotSheet(key))
 const corner=lotWorld(q,3.7+.95,9+.95)
 assert.ok(lotCleared(corner.x,corner.z,1))
 assert.ok(!lotCleared(corner.x,corner.z,.9))
 assert.ok(!lotIntersects(corner.x,corner.z,1))
 assert.ok(lotIntersects(corner.x,corner.z,1.35))
})
test('a claim takes the entire plan out of one game, including its path, without touching the other',t=>{
 const q=put(t),a=gameScope(),b=gameScope()
 a(()=>{
  setLotExclusions([{x:x-65,z,r:60}])
  assert.ok(lotExcluded(x-5,z))
  assert.equal(lotAt(x,z),null)
  assert.equal(lotById(q.id),null)
  assert.deepEqual(lotsNear(x,z,2),[])
  assert.ok(![...loadedLots()].includes(q))
  assert.ok(!lotCleared(x+40,z))
 })
 b(()=>assert.equal(lotAt(x,z),q))
 a(()=>{
  assert.equal(lotAt(x,z),null)
  setLotExclusions([])
  assert.equal(lotAt(x,z),q)
 })
})
test('all packed lots have stable addresses, a real street or harbour court and open doorways',()=>{
 const byFootway=harbourJoins.filter(p=>Math.abs(Math.hypot(p.x-p.road.x,p.z-p.road.z)-p.d/2-p.set)<.02)
 const addresses=new Set(),courts=new Set([...marketRows,...harbourCourts,...byFootway].map(l=>l.x+' '+l.z))
 const kinds=new Set('house row shop inn hall smithy workshop warehouse barn farm mill stable chapel school bath market tower gate boathouse shed'.split(' '))
 const courtsAllowed=new Set([null,'green','orchard','yard','vegetables'])
 const directory=JSON.parse(readFileSync('public/lake/lots/sheets.json'))
 assert.deepEqual(directory.files,lotSheets.map(([i,j])=>i+'_'+j+'.bin'))
 for(const [i,j] of lotSheets){
  const rows=JSON.parse(gunzipSync(readFileSync('public/lake/lots/'+i+'_'+j+'.bin')))
  const key=sheetKey(i,j)
  for(const row of rows){
   // No free text in a public sheet. Validate the bytes before any ward
   // assignment can replace a label from the original survey.
   assert.equal(row.length,16)
   assert.ok(row.every((v,i)=>i===7?kinds.has(v):i===8?isPeople(v):i===14?courtsAllowed.has(v):Number.isFinite(v)))
   const [n,x,z]=row
   const id='L'+key+'.'+n,q=lotById(id)
   assert.equal(Math.floor(x/sheetSide),i)
   assert.equal(Math.floor(z/sheetSide),j)
   assert.ok(!addresses.has(id)&&q&&q===lotAt(x,z),id)
   addresses.add(id)
   assert.ok(Number.isFinite(q.sill),id)
   assert.ok(isPeople(q.people),id)
   assert.ok(q.w>=5&&q.w<=11&&q.d>=7&&q.d<=16&&q.set>=2.5,id)
   assert.ok(q.floors>=1&&q.floors<=(q.tier===3?4:3),id)
   assert.ok(!reserveAt(x,z)&&!siteAt(x,z)&&!track(x,z),id)
   const s=Math.sin(q.yaw),c=Math.cos(q.yaw),d=Math.hypot(q.road.x-x,q.road.z-z)
   assert.ok(Math.hypot(x+d*s-q.road.x,z+d*c-q.road.z)<.025,id)
   if(!courts.has(x+' '+z)){
    // At a junction several streets share a centre point but differ in width.
    assert.ok(spans(q.road.x,q.road.z,.03).some(({u,v,dx,dz,rr,r})=>{
     const a=q.road.x-u,b=q.road.z-v,t=Math.min(1,Math.max(0,(dx*a+dz*b)/rr))
     return Math.hypot(a-t*dx,b-t*dz)<.01&&Math.abs(d-q.d/2-q.set-r)<.02
    }),id)
   }
   for(let v=q.d/2+.5;v<=d;v+=.8){
    const a=x+s*v,b=z+c*v
    assert.ok(!lotAt(a,b,.42),id+' door path')
    assert.ok(lotCleared(a,b),id+' trees')
   }
   for(const u of [-q.w/2,q.w/2])for(const v of [-q.d/2,q.d/2]){
    const a=x+c*u+s*v,b=z-s*u+c*v
    assert.ok(!track(a,b,.45)&&!reserveAt(a,b),id+' corner')
   }
  }
 }
 assert.ok(addresses.size>40000)
 assert.equal(lotsNear(0,0,60000).length,addresses.size)
})
test('great hunts and stockyard gates stay clear of new houses, gardens and paths',()=>{
 const a=loadAtlas()
 for(const h of Object.values(dens))if(h.gift&&Number.isFinite(h.x+h.z))
  assert.ok(!lotIntersects(h.x,h.z,h.r),h.name)
 for(const p of a.ports){
  const d=district(a,p)
  for(const b of d.pens)for(let j=5.5;j<=8;j+=.5){
   const q=gate(b,j)
   for(let i=-2;i<=2;i+=.5){
    const x=q.x+Math.cos(b.a)*i,z=q.z-Math.sin(b.a)*i
    assert.ok(!lotCleared(x,z,.25)&&!d.blocked(x,z),b.id)
   }
  }
 }
})
test('the original cottage gardens stay open and the two boulders beside doors leave room for a walker',()=>{
 const a=loadAtlas()
 for(const p of a.ports){
  const town=district(a,p)
  for(const h of town.lots)if(h.use==='outskirts'){
   const {x,z}=town.world(h.x,h.z)
   assert.equal(lotAt(x,z,7),null,p.id+' '+h.seed)
  }
 }
 for(const id of ['7gfwsa','7nu396']){
  const k=parseInt(id,36)
  assert.equal(groveCell(a,k%32768-16384,Math.floor(k/32768)-16384),null)
 }
 assert.equal(wardAt(33167,-8730).city,'crown')
})

test('late plans remove cached trunks atomically, and a cut restores them only in that lake',t=>{
 const chart=loadAtlas()
 const tree=nearbyGrove(chart,33500,-10000,120).find(o=>o.type==='tree')
 const {x,z}=tree,id=sheetKey(Math.floor(x/sheetSide),Math.floor(z/sheetSide))
 const trunk=()=>nearbyGrove(chart,x,z,1).some(o=>o.id===tree.id)
 const row=n=>JSON.stringify([n,x+n*120,z,0,8,9,2,'house','human',1,2,x+n*120,z+10,3])
 const steps=lotSheetSteps(id,new TextEncoder().encode('['+row(0)+',\n'+row(1)+']'))
 t.after(()=>dropLotSheet(id))
 assert.ok(trunk())
 assert.equal(steps.next().done,false)
 assert.ok(trunk())
 assert.equal(steps.next().done,true)
 assert.ok(lotAt(x,z))
 assert.ok(!trunk())
 const a=gameScope(),b=gameScope()
 a(()=>{
  setLotExclusions([{x,z:z+9,r:.2}])
  assert.ok(!lotAt(x,z))
  assert.ok(trunk())
 })
 b(()=>assert.ok(!trunk()))
 a(()=>{
  assert.ok(trunk())
  setLotExclusions([])
  assert.ok(!trunk())
 })
 dropLotSheet(id)
 assert.ok(trunk())
})

test('the stored sill includes whole and half metre peaks, with a walkable rise at the steps',()=>{
 const t=loadAtlas()
 for(const id of ['L-385.244068434219186','L-451.255516345948392','L-451.104111671804183']){
  const q=lotById(id)
  assert.equal(q.sill,surveySill(t,q))
 }
 for(const q of lotsNear(0,0,60000)){
  const a=lotWorld(q,0,q.d/2+1.4)
  assert.ok(q.sill-t.height(a.x,a.z)<=3,q.id)
 }
})

test('all ten market fronts open onto the edges of the paved square',()=>{
 const keys=new Set()
 for(const planned of marketRows){
  const q=lotAt(planned.x,planned.z)
  assert.ok(q)
  assert.deepEqual(q.road,planned.road)
  assert.ok(q.set>=2.5)
  keys.add(q.id)
 }
 assert.equal(keys.size,10)
})

test('all surveyed harbour joins survive the fit around existing buildings',()=>{
 const ids=new Set()
 for(const p of harbourJoins){
  const q=lotAt(p.x,p.z)
  assert.ok(q)
  assert.deepEqual([q.x,q.z,q.road],[p.x,p.z,p.road])
  ids.add(q.id)
 }
 assert.equal(ids.size,harbourJoins.length)
})

test('even narrow brooks stay clear of the whole building and its inner court',()=>{
 const chart=loadAtlas()
 for(const q of lotsNear(0,0,60000)){
  const length=q.d+(q.court?7.1:0)
  if(chart.country.nearWater(q.x,q.z)>Math.hypot(q.w/2,length-q.d/2)+2)continue
  const nx=Math.ceil(3*q.w),nz=Math.ceil(3*length)
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
   const {x,z}=lotWorld(q,q.w*(i/nx-.5),length*j/nz-q.d/2)
   assert.equal(chart.still(x,z),null,q.id)
  }
 }
})

test('the two relocated brook mills still drive their wheels in open water',()=>{
 const chart=loadAtlas()
 for(const id of ['L-386.125740427930602','L-383.13858156426717']){
  const q=lotById(id)
  assert.equal(q.kind,'mill')
  const bank=millBank(chart,q,wheelSite(chart,q))
  assert.ok(bank,id)
  const water=chart.still(bank.x,bank.z)
  assert.ok(water!=null&&chart.height(bank.x,bank.z)<water,id)
 }
})
