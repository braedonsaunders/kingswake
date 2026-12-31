import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {sites,siteById,toWorld,markAt,reachMark} from '../shared/sites.js'
import {sitePeople} from '../shared/sitePeople.js'
import {castPeople} from '../shared/population.js'
import {DAY,hasRound,siteRound,siteFolkAt,headroomAt} from '../shared/siteRounds.js'

const {hypot,abs,PI}=Math
const atlas=loadAtlas()
const groundOf=site=>(x,z)=>{const w=toWorld(site,x,z);return atlas.height(w.x,w.z)-site.y}

test('the population and client siteFolkAt agree across roadside and landmark sites',()=>{
 const landWithAwning=sites.find(s=>s.land?.big&&s.awning)
 const sample=[landWithAwning.id,'livery.west','motor.kiln','hangar.drift','find.buggy','find.car','find.carriage',
  'camp','haven','fleche','music','wasi','brigade','mine','gullrock','duchesnay','sturgeon','westair']
 const times=[0,320,860,1435,1850,2320]
 for(const id of sample){
  const site=siteById.get(id)
  assert.ok(site,'missing site '+id)
  const G=groundOf(site)
  for(const time of times){
   const world={atlas,w:{time,province:{justice:{},casualties:{}}}}
   const list=castPeople(world,site)
   for(const p of sitePeople(id,G,{time})){
    if(p.fixed||p.ghost||p.boat!==undefined||!hasRound(site,p.id))continue
    if(p.when&&!p.when(null,+(time>=1440&&time<2280)))continue
    const at=siteFolkAt(site,p,world.w,G)
    const exp=toWorld(site,at.x,at.z)
    const hit=list.find(t=>t.key===id+'.'+p.id)
    assert.ok(hit,`population missing ${id}.${p.id} at t=${time}`)
    assert.ok(hit.walk,`${id}.${p.id} should be marked walk:true for greet`)
    assert.ok(hypot(hit.x-exp.x,hit.z-exp.z)<1e-6,`xz mismatch for ${id}.${p.id} at t=${time}`)
    assert.ok(abs(hit.y-(site.y+at.y))<1e-6,`y mismatch for ${id}.${p.id} at t=${time}`)
    const da=Math.atan2(Math.sin(hit.angle-(at.a+PI+(site.yaw||0))),Math.cos(hit.angle-(at.a+PI+(site.yaw||0))))
    assert.ok(abs(da)<1e-6,`angle mismatch for ${id}.${p.id} at t=${time}`)
   }
  }
 }
})

test('stopped person freezes in schedule time, faces speaker, and resumes via streetTime',()=>{
 const site=siteById.get('livery.west'),G=groundOf(site)
 const p=sitePeople('livery.west',G).find(o=>o.id==='keeper')
 const plan=siteRound(site,'keeper')
 const walkSeg=plan.segs.find(s=>s.kind==='walk')
 const tMid=(walkSeg.t0+walkSeg.t1)/2
 const key='livery.west.keeper'
 const base=siteFolkAt(site,p,{time:tMid},G)
 assert.ok(base.moving&&base.speed>.1,'keeper should be walking mid-segment')
 const stopA=1.2
 const law={stops:{[key]:{at:tMid,until:tMid+12,resume:tMid,by:'p1',a:stopA}}}
 const held=siteFolkAt(site,p,{time:tMid+4,province:{justice:law}},G)
 assert.equal(held.speed,0)
 assert.equal(held.moving,false)
 assert.equal(held.held,true)
 assert.ok(hypot(held.x-base.x,held.z-base.z)<1e-6,'position freezes while spoken to')
 const wantA=stopA-PI-(site.yaw||0)
 assert.ok(abs(Math.atan2(Math.sin(held.a-wantA),Math.cos(held.a-wantA)))<1e-6,'faces speaker')
 // After stop ends, schedule resumes smoothly from where they paused (not jumping ahead 12 s).
 const resumed=siteFolkAt(site,p,{time:tMid+12.01,province:{justice:law}},G)
 assert.ok(hypot(resumed.x-base.x,resumed.z-base.z)<.15,'resumes without teleporting')
})

test('reactionAt displaces a moving keeper and sets panic clip',()=>{
 const site=siteById.get('camp'),G=groundOf(site)
 const p=sitePeople('camp',G).find(o=>o.id==='cook')
 const key='camp.cook',t=420
 const calm=siteFolkAt(site,p,{time:t},G)
 const casualties={[key]:{hit:t-1.2,alarm:t+8,dx:3.5,dz:-1.5}}
 const spooked=siteFolkAt(site,p,{time:t,province:{casualties}},G)
 assert.equal(spooked.panic,true)
 assert.ok(spooked.speed>2,'runs during reaction')
 assert.ok(hypot(spooked.x-calm.x,spooked.z-calm.z)>.5,'displaced from routine spot')
})

test('talk marks track moving residents and leave static marks fixed',()=>{
 const site=siteById.get('livery.west'),G=groundOf(site)
 const mark=site.marks.find(m=>m.id==='keeper')
 const p=sitePeople('livery.west',G).find(o=>o.id==='keeper')
 // Find a time when the keeper is far from their t=0 spot.
 let awayT=0,bestD=0
 const at0=siteFolkAt(site,p,{time:0},G)
 for(let t=0;t<DAY;t+=10){
  const at=siteFolkAt(site,p,{time:t},G)
  const d=hypot(at.x-at0.x,at.z-at0.z)
  if(d>bestD){bestD=d;awayT=t}
 }
 assert.ok(bestD>5,'keeper walks well away from starting spot')
 const cur=siteFolkAt(site,p,{time:awayT},G)
 const w={time:awayT,province:{justice:{}}}
 const mw=markAt(site,mark,awayT,w),exp=toWorld(site,cur.x,cur.z)
 assert.ok(hypot(mw.x-exp.x,mw.z-exp.z)<1e-6,'markAt matches current position')
 assert.ok(reachMark({x:exp.x+.6,z:exp.z,y:site.y+cur.y},site,mark,mark.reach,awayT,w),'reachable at live position')
 const stale=toWorld(site,at0.x,at0.z)
 assert.equal(reachMark({x:stale.x,z:stale.z,y:site.y+at0.y},site,mark,mark.reach,awayT,w),false,'not reachable at stale t=0 position')
 // Haven warden mark is the voice behind the closed cliff crack and must stay static.
 const haven=siteById.get('haven'),wallMark=haven.marks.find(m=>m.id==='warden')
 const m0=markAt(haven,wallMark,0),m1=markAt(haven,wallMark,700)
 assert.ok(hypot(m0.x-m1.x,m0.z-m1.z)<1e-9,'haven.warden mark stays at the cliff crack')
 // Music leader plays fixed on stage at night, walks in daytime.
 const music=siteById.get('music'),leadMark=music.marks.find(m=>m.id==='leader')
 const mn1=markAt(music,leadMark,1600),mn2=markAt(music,leadMark,2000)
 assert.ok(hypot(mn1.x-mn2.x,mn1.z-mn2.z)<1e-9,'music.leader mark stays fixed at night')
})

test('all eligible roadside and landmark residents have rounds with zero rollover jump and clear headroom',()=>{
 let count=0
 for(const site of sites){
  if(site.settle||site.echo)continue
  const G=groundOf(site),seen=new Set()
  for(const p of sitePeople(site.id,G)){
   if(p.fixed||p.ghost||p.boat!==undefined||!hasRound(site,p.id)||seen.has(p.id))continue
   seen.add(p.id);count++
   const plan=siteRound(site,p.id)
   assert.ok(plan.spots.length>=3&&plan.spots.length<=6,`${site.id}.${p.id} spot count`)
   const a=siteFolkAt(site,p,{time:DAY-.01},G),b=siteFolkAt(site,p,{time:0},G)
   assert.ok(hypot(a.x-b.x,a.z-b.z)+abs(a.y-b.y)<.05,`${site.id}.${p.id} rollover jump`)
   for(const sp of plan.spots){
    assert.ok(headroomAt(site,sp.x,sp.z,sp.y??0)>=1.8,`${site.id}.${p.id} headroom at ${sp.id}`)
   }
  }
 }
 assert.ok(count>=95,`expected >=95 round-enabled folk, got ${count}`)
 // Fixed-pose actors stay excluded.
 assert.equal(hasRound(siteById.get('music'),'fid'),false)
 assert.equal(hasRound(siteById.get('music'),'sing'),false)
 assert.equal(hasRound(siteById.get('fleche'),'osgood'),false)
 assert.equal(hasRound(siteById.get('wasi'),'soak0'),false)
 assert.equal(hasRound(siteById.get('camp'),'fiddler'),false)
 assert.equal(hasRound(siteById.get('brigade'),'f1'),false)
 // Indoor night behavior for cabin keepers, fire/porch for outdoor residents.
 const land=sites.find(s=>s.land?.big)
 const landAtNight=siteFolkAt(land,{id:'keeper'},{time:1850})
 assert.equal(siteRound(land,'keeper').spots[landAtNight.spot]?.in,1,'land keeper stays indoors at night')
 const bug=siteById.get('find.buggy'),bugNight=siteFolkAt(bug,{id:'arless'},{time:1850})
 assert.equal(siteRound(bug,'arless').spots[bugNight.spot]?.id,'porch','arless sits on lit porch at night')
})
