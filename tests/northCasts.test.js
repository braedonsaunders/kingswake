import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {peopleNear,harm,noticeWeapon} from '../server/citizens.js'
import {clear} from '../server/justice.js'
import {casts,castsNear,worldPose} from '../shared/population.js'
import {reactionAt} from '../shared/citizens.js'
import {roadLines} from '../shared/roads.js'
import {sites} from '../shared/sites.js'

const FIVE_NORTHERN=[
 ['escarpment-signal-tower','evariste','Évariste Lépine'],
 ['snow-plough-depot','wilbrod','Wilbrod Lajoie'],
 ['mile-zero-quarry','gedeon','Gédéon Brassard'],
 ['veuve-flagmans-trestle','zotique','Zotique Plouffe'],
 ['highway-69-toll-arch','ovide','Ovide Lajeunesse']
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

  // Verify daytime presence, server/client worldPose match, weapon notice, and harm!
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
