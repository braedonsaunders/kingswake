import test from 'node:test'
import assert from 'node:assert/strict'
import {boats,trial} from './prizeTrials.mjs'
import {encounter} from './prizeFixture.mjs'
import {boardTrial} from './prizeBoard.mjs'
import {rigged,seaPrizes,shipParts} from '../shared/seaPrizes.js'
for(const [id,[hull,time]] of Object.entries(boats)){
 const part=seaPrizes[id]
 test(part.ship+' · standing still and holding a straight course both lose',async()=>{
  for(const mode of ['idle','straight']){
   const {stats,p}=await trial(id,mode,0)
   assert.equal(stats.result,'lost',JSON.stringify(stats))
   assert.ok(!p.seaPrizes?.[id])
  }
 })
 test(part.ship+' · three passes alone or together, every helm shares the prize',async()=>{
  let alone
  for(const mode of ['solo','pair']){
   const stages=new Set()
   const {p,s,stats}=await trial(id,mode,0,{observe:({e})=>stages.add(e.ruse.stage)})
   assert.equal(stats.result,'won',JSON.stringify(stats))
   assert.deepEqual([...stages],[0,1,2])
   assert.ok(stats.loss.every(n=>n>0))
   if(mode==='solo'){
    alone=stats.seconds
    assert.ok(alone>=120&&alone<=240,JSON.stringify(stats))
    // A good helm pays with about a third to half of the hull, wherever the ship is met.
    assert.ok(stats.loss[0]>=29&&stats.loss[0]<=50,JSON.stringify(stats))
   }else assert.ok(stats.seconds<alone)
   if(id==='ox')assert.ok(s.cutUntil>0)
   assert.ok(p.seaPrizes[id]&&rigged(s,id))
   for(const [seen,missed] of stats.warnings)assert.equal(missed,Math.floor((seen+1)/3))
  }
 })
 test(part.ship+' · ordinary sword and guard to the colours',async()=>{
  const stats=await boardTrial(id)
  assert.equal(stats.captain,part.captain)
  assert.equal(stats.result,'won',JSON.stringify(stats))
 })
 test(part.ship+' · turning down a hunt leaves it on passage',()=>{
  const {e,offer,act,p}=encounter(id,{time,hull})
  assert.equal(offer().op,'pursue')
  act('snatch')
  assert.ok(!e.ruse&&!p.seaPrizes?.[id])
 })
}
test('The pennant draws a pursuer off and the scales spend a broadside directing a captain',()=>{
 const {w,p,e,s,act}=encounter('raid',{time:122,hull:'swift'})
 p.seaPrizes={raid:true,assize:true}
 e.quiet=false
 const use=key=>{act('fitting',{key});act('fitting',{key})}
 use('raid');assert.equal(e.decoy.until,w.w.time+16)
 const escort={...s,escort:p.id}
 p.ships=[escort]
 use('assize')
 assert.equal(escort.signal,'Attack');assert.equal(escort.quarry,e.id)
 assert.equal(Math.max(s.ready.left,s.ready.right),w.w.time+11)
})
test('The spindle needs firm ground and the drum only hauls a ship ready to board',()=>{
 const {s,w,e,act,p,run}=encounter('queen',{time:1140,hull:'brig',distance:100})
 p.seaPrizes={queen:true,needle:true}
 const use=key=>act('fitting',{key})
 use('queen');use('queen');assert.ok(!s.winch)
 e.hp=1;use('queen');assert.equal(s.winch.id,e.id)
 run(1)
 assert.ok(Math.hypot(s.x-e.x,s.z-e.z)<100)
 use('needle');use('needle')
 assert.ok(!s.spindle)
 const old=w.atlas.height
 try{
  s.yaw=0
  w.atlas.height=(x,z)=>x>s.x+15?1:-30
  use('needle')
  assert.equal(s.spindle.side,1)
 }finally{w.atlas.height=old}
})
test('Old Kiln saves another burning ship. Reed puts a lookout up for both crews.',()=>{
 const {w,s,p,act}=encounter('match',{time:900,hull:'scow'})
 const other=w.add('friend','Tess')
 Object.assign(other,{travel:null,shipless:false})
 Object.assign(other.ship,{x:s.x+52,z:s.z,fire:7,active:true})
 p.seaPrizes={match:true,bellows:true}
 for(const key of ['match','bellows'])for(let i=0;i<2;i++)act('fitting',{key})
 assert.equal(other.ship.fire,0)
 assert.equal(other.ship.birdUntil,w.w.time+28)
 assert.equal(s.birdUntil,other.ship.birdUntil)
})
test('The Ox sails the January shelf. The horns find surveyed water, without changing the ice.',async()=>{
 const {iceState,bearingIce,channelGap}=await import('../shared/ice.js')
 const {channel,draught,specs}=await import('../shared/navy.js')
 const {soundTrack}=await import('../server/seaPrizes.js')
 const {w,e,p,s,act}=encounter('ox',{winter:true,hull:'liner',time:1080})
 const ice=iceState(w.atlas)
 assert.ok(ice&&specs(e).breaker)
 const g=ice.lines.find(a=>a.x>0&&a.z>0&&w.atlas.height(a.x,a.z)<-5)
 const start={...s,x:g.x,z:g.z}
 const at=soundTrack(w.atlas,start)
 assert.ok(at&&channelGap(ice,at.x,at.z)<=0&&!bearingIce(w.atlas,at.x,at.z))
 assert.ok(channel(w.atlas,start,at,draught(specs(s))))
 p.seaPrizes={ox:true}
 act('fitting',{key:'ox'});act('fitting',{key:'ox'})
 assert.ok(s.sounding.until>w.w.time)
 assert.ok(!s.cutUntil)
 assert.equal(iceState(w.atlas),ice)
})
test('The yoke takes a waiting fleet hull, never an occupied winter camp',()=>{
 const {p,s,w,act}=encounter('warden',{hull:'frigate',time:720})
 const boat={...s,id:-19,uid:19,x:s.x+70,waiting:true,active:false,winterCamp:{}}
 p.ships=[boat]
 p.seaPrizes={warden:true}
 const use=()=>act('fitting',{key:'warden'})
 use();use();assert.ok(!s.hawser)
 delete boat.winterCamp;use()
 assert.equal(s.hawser,boat.uid)
 assert.equal(p.nextRelic.warden,w.w.time+40)
})
test('Every prize makes a real mesh on every hull. All fifteen reuse the ship palette.',async()=>{
 const {Group,MeshStandardMaterial}=await import('three')
 const {Mason}=await import('../src/portsMason.js')
 const {prizeRig}=await import('../src/prizeRig.js')
 const {form}=await import('../shared/hullDeck.js')
 const {huntById}=await import('../shared/patrols.js')
 const {hulls,vessel}=await import('../shared/navy.js')
 const {lines}=await import('../src/shipLines.js')
 const palette=Object.fromEntries(['brass','plain','oak','glass','canvas','hemp','fire'].map(k=>[k,new MeshStandardMaterial()]))
 for(const [key,part] of Object.entries(shipParts)){
  for(const [hull,h] of Object.entries(hulls)){
   if(h.enemy)continue
   const k={...h,...form(hull)},root=new Group()
   prizeRig(new Mason(),k,{hull,relics:{[part.end]:key}},[],root,palette)
   const piece=root.getObjectByName(part.name)
   assert.ok(piece?.children.length,key+' on '+hull)
   for(const mesh of piece.children){
    const g=mesh.geometry
    g.computeBoundingSphere()
    assert.ok(g.boundingSphere.radius>0&&Number.isFinite(g.boundingSphere.radius))
    g.dispose()
   }
  }
  if(!part.ship)continue
  const hull=huntById.get(key).hull,b=new Mason()
  const ship=vessel(-1,{id:'elm',x:0,z:0},hull),fine=new Mason(),own=[]
  ship.hunt=key
  prizeRig(b,lines(ship),ship,[],new Group(),palette,fine,own)
  const root=new Mason(b.batches).finish(palette)
  assert.ok(root.children.length>=2)
  const detail=new Mason(fine.batches).finish(palette)
  for(const item of own)item.dispose()
  for(const m of [...root.children,...detail.children]){
   m.geometry.computeBoundingSphere()
   assert.ok(Number.isFinite(m.geometry.boundingSphere.radius))
   m.geometry.dispose()
  }
 }
})
