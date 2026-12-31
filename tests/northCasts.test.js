import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World} from '../server/world.js'
import {peopleNear,harm,noticeWeapon} from '../server/citizens.js'
import {clear} from '../server/justice.js'
import {casts,castsNear,worldPose} from '../shared/population.js'
import {reactionAt} from '../shared/citizens.js'
import {roadLines} from '../shared/roads.js'
import {sites,siteById} from '../shared/sites.js'
import {oddThings} from '../shared/wonders.js'

const FIVE_NORTHERN=[
 ['escarpment-signal-tower','evariste','Évariste Lépine'],
 ['snow-plough-depot','wilbrod','Wilbrod Lajoie'],
 ['mile-zero-quarry','gedeon','Gédéon Brassard'],
 ['veuve-flagmans-trestle','zotique','Zotique Plouffe'],
 ['highway-69-toll-arch','ovide','Ovide Lajeunesse']
]

const ALL_NORTHERN_PLACES=[
 ...FIVE_NORTHERN.map(([id])=>id),
 'hwy17-moose-mirror','hwy17-pothole-monument','hwy17-honesty-pie-box',
 'hwy17-wrong-way-signpost','hwy17-tin-telephone-booth','hwy17-tall-mailbox','hwy534-shortcut-gate',
 'hwy654-upside-down-canoe','hwy654-boot-tree','hwy654-beaver-toll-pile','hwy654-giant-fishing-chair',
 'hwy654-granite-anvil-stump','hwy654-upside-down-stovepipe','hwy654-sawhorse-horse',
 'hwy654-bottle-organ','hwy654-wheelbarrow-planter','hwy654-copper-horn-post'
]

const NORTHERN_ART_FILES=[
 'src/wonders/escarpmentTower.js',
 'src/wonders/snowPloughDepot.js',
 'src/wonders/mileZeroQuarry.js',
 'src/wonders/veuveTrestle.js',
 'src/wonders/tollArch.js',
 'src/wonders/northFinds.js',
 'src/wonders/hwy654Finds.js'
]

test('all five northern casts live in shared/population.js with reactions, harm, and smooth lake-clock poses',()=>{
 const game=new World(),p=game.add('north-test','Marin'),{w}=game
 for(const [siteId,personId,fullName] of FIVE_NORTHERN){
  const c=casts.find(x=>x.id===siteId)
  assert.ok(c,`Missing cast for ${siteId} in shared/population.js`)
  assert.ok(castsNear(game.atlas,c,1,w).includes(c),`castsNear missed ${siteId}`)
  const person=c.people.find(x=>x.id===personId)
  assert.ok(person,`Missing ${personId} in ${siteId} cast`)
  assert.equal(person.key,`${siteId}.${personId}`)
  assert.equal(person.name,fullName)
  assert.equal(person.saved,true)

  w.time=600
  w.province.casualties={}
  const plan=c.prepare?.(w,game.atlas,[])
  const o=worldPose(c,person,w,game.atlas,{},[],plan)
  assert.ok(o&&Number.isFinite(o.x+o.y+o.z+o.a),`${person.key} must be active at midday`)
  const list=peopleNear(game,c,c.r+10)
  const t=list.find(x=>x.key===person.key)
  assert.ok(t,`peopleNear missed ${person.key}`)
  assert.deepEqual([o.x,o.y,o.z,o.a],[t.x,t.y,t.z,t.angle],person.key)

  p.travel={x:t.x,y:t.y,z:t.z+3,yaw:0};p.tool='musket'
  noticeWeapon(game,p,[t],null,()=>true)
  assert.ok(reactionAt(w,person.key),`${person.key} must react to drawn weapon`)
  const hit=harm(game,p,t,1,null,[],clear)
  assert.ok(hit,`${person.key} must be harmable via shared/population.js`)
  delete w.province.casualties[person.key]
  p.travel=null
 }
})

test('census across all 22 northern places and 7 wonder files ends at zero category faults',()=>{
 const faults=[]
 const privateRe=/^function (hash2|addBatch|chainTurn|sharpSignTex|rockGeo|makeTex|makeBox|makeCyl|attachPlane|flushPine|shared.*Stone|sharedWildRock|get.*Brass|get.*Roof|get.*Tin)\b/m
 for(const file of NORTHERN_ART_FILES){
  const src=readFileSync(file,'utf8')
  if(!src.includes("from './northKit.js'"))faults.push(`${file}: does not import shared northKit.js base`)
  const m=src.match(privateRe)
  if(m)faults.push(`${file}: private copy ${m[0]}`)
  if(src.includes('_yard=null')||src.includes('_yard = null'))faults.push(`${file}: private _yard=null hack`)
  if(/\b(throng\.add|makePerson|avoidPlayer)\b/.test(src))faults.push(`${file}: private person code`)
  if(src.includes('\u2014'))faults.push(`${file}: contains em-dash`)
 }
 for(const id of ALL_NORTHERN_PLACES){
  const s=siteById.get(id)
  if(!s){faults.push(`${id}: missing site`);continue}
  for(const b of s.settle?.buildings||[]){
   if(b.custom&&b._yard)faults.push(`${id}.${b.id}: custom building leaked auto _yard (${b._yard.style})`)
  }
  for(const pe of s.settle?.people||[]){
   for(const [hr,target] of pe.day||[]){
    if(!Array.isArray(target))continue
    const [px,pz]=target
    for(const b of s.settle?.buildings||[]){
     if(Math.abs(px-b.x)<(b.w||4)/2+.2&&Math.abs(pz-b.z)<(b.d||4)/2+.2){
      faults.push(`${id}.${pe.id}@${hr}h clips building ${b.id}`)
     }
    }
   }
  }
  if(id.startsWith('hwy17-')||id.startsWith('hwy534-')||id.startsWith('hwy654-')||id==='highway-69-toll-arch'){
   if(!oddThings.has(id))faults.push(`${id}: missing oddThings entry`)
  }
 }
 assert.deepEqual(faults,[])
})

test('Highway 654 (#68) has no bare road stretch over 1.5 km after adding all 10 stops',()=>{
 const rl=roadLines[68],line=rl[3],S=rl.S,N=line.length/2
 const stops=sites.filter(s=>s.x>29500&&s.x<35000&&s.z>8500&&s.z<17500)
 const hits=[]
 for(let i=0;i<N-1;i++){
  const x0=line[2*i],z0=line[2*i+1],x1=line[2*i+2],z1=line[2*i+3],seg=S[i+1]-S[i]
  const steps=Math.max(1,Math.ceil(seg/50))
  for(let k=0;k<=steps;k++){
   const u=k/steps,x=x0+(x1-x0)*u,z=z0+(z1-z0)*u,s=S[i]+seg*u
   for(const pl of stops){
    const d=Math.hypot(pl.x-x,pl.z-z)
    if(d<=350)hits.push({s,id:pl.id,d})
   }
  }
 }
 const byId=new Map()
 for(const h of hits){const cur=byId.get(h.id);if(!cur||h.d<cur.d)byId.set(h.id,h)}
 const anchors=[...byId.values()].sort((a,b)=>a.s-b.s)
 assert.ok(anchors.length>=10,`Expected >=10 roadside stops on Hwy 654, got ${anchors.length}`)
 const pts=[0,...anchors.map(a=>a.s),rl.length_]
 let maxGap=0
 for(let i=0;i<pts.length-1;i++)maxGap=Math.max(maxGap,pts[i+1]-pts[i])
 assert.ok(maxGap<1500,`Max bare gap on Hwy 654 (#68) is ${Math.round(maxGap)} m, expected < 1500 m`)
})
