// The lengths wanted of an ordinary fight. The full table, with worst cases
// and wild swinging, is node tests/zoneBalance.mjs.
import test from 'node:test'
import assert from 'node:assert/strict'
import {trial,foeSets,firstFight} from './zoneBalance.mjs'
import {World} from './sailors.js'
import {byRoad} from '../shared/marches.js'
import {nearbyGrove} from '../shared/grove.js'
import {fighters} from '../shared/combat.js'
import {walkable} from '../shared/lakeside.js'
import {distance} from '../shared/rules.js'

// Reading fights are short and many are cheap. Wild ones and crowds run long.
const seeds=15,many=40
const run=(foes,stage,plan,options,n=seeds)=>trial(stage,foeSets[foes],plan,n,options)

// Median seconds to win alone by reading the blows: starter, middle, late.
const wanted={
 raider:[[8,12],[4.5,7],[3,4.5]],
 soldier:[[12,18],[8,11],[4.5,7]],
 dwarf:[[18,25],[11,16],[7,10]],
 'wolf pack':[[12,18],[8,11],[4.5,8]]
}
for(const [foes,bands] of Object.entries(wanted))
 test(`${foes}: reading the blows wins, in the wanted time`,()=>{
  for(const [i,stage] of ['starter','middle','late'].entries()){
   const r=run(foes,stage,'read',{},many),[low,high]=bands[i]
   assert.ok(r.wins>=many*.85,`${stage} won ${r.wins}/${many}`)
   assert.ok(r.time>=low&&r.time<=high,`${stage} took ${r.time} s, wanted ${low} to ${high}`)
  }
 })

test('swinging wildly does not carry a starter past anyone, nor a middling hand past a soldier or dwarf',()=>{
 for(const [foes,stage] of [['raider','starter'],['soldier','starter'],['soldier','middle'],['dwarf','starter'],['dwarf','middle'],['wolf pack','starter']]){
  const r=run(foes,stage,'wild',{},many)
  // Loses, or is left nearly dead.
  assert.ok(r.wins<=many/3&&!(r.hp>=40),`${stage} against ${foes} won ${r.wins}/${many} wildly, ${r.hp}% left`)
 }
})

test('a middling hand swinging wildly at one raider wins hurt, and slower than by reading',()=>{
 // Some wild fights break a guard early and many drag, so the mean is taken.
 const wild=run('raider','middle','wild',{},many),read=run('raider','middle','read',{},many)
 assert.ok(wild.hp<75,`${wild.hp}% health left`)
 assert.ok(wild.mean>read.mean*1.5,`${wild.mean} s wildly, ${read.mean} s by reading`)
})

test('one starter alone against three raiders is normally lost',()=>{
 const r=run('three raiders','starter','read')
 assert.ok(r.wins<=seeds/4,`won ${r.wins}/${seeds}`)
})

test('two starters against five raiders have a hard fight they can win',()=>{
 const r=run('two against five','starter','read',{players:2})
 assert.ok(r.wins>=3,`won ${r.wins}/${seeds}`)
 assert.ok(r.time>=30&&r.time<=65,`${r.time} s`)
 assert.ok(r.hp<75,`${r.hp}% health left`)
})

test('somebody new to fighting wins the first fight against its gentler foes',()=>{
 const r=trial('starter',firstFight,'new',seeds,{gentle:true})
 assert.equal(r.wins,seeds)
 assert.ok(r.time<20&&r.hp>50,`${r.time} s, ${r.hp}% health left`)
})

// Three raiders are too many for one starter, so there has to be a way out:
// hurt one, turn, and leave by whatever way is open.
test('one starter can run from three raiders and lose them',()=>{
 const camp=byRoad.get('road-ash')
 for(const pace of [8.1,4.2])for(const side of [0,1,2,3]){
  const world=new World(),{w}=world,v=w.province,p=world.add('p','P'),x=camp.x+9,z=camp.z+9
  p.tool='sword';p.district=''
  for(const n of nearbyGrove(world.atlas.source,x,z,200))v.felled[n.id]=-1
  p.travel={x,z,y:world.atlas.height(x,z),yaw:0,pitch:0,steps:0}
  const q=p.travel
  Object.assign(v.encounters[camp.id],{spawned:true,looted:false,cleared:false})
  const foes=[0,1,2].map(i=>{
   const at={x:x+(i%2?-1:1)*Math.ceil(i/2)*1.5,z:z-3}
   const e={id:++w.serial,kind:'bandit',wild:true,index:i,group:camp.id,...at,y:world.atlas.height(at.x,at.z),angle:Math.PI,walk:0,
    next:w.time+i*.3,wind:0,beat:i,target:p.id,alert:w.time+5,tier:1,hp:fighters.bandit.hp,full:fighters.bandit.hp}
   v.enemies.push(e);return e
  })
  for(let i=0;i<100&&!foes.some(e=>e.hp<e.full);i++){
   const e=[...foes].sort((a,b)=>distance(a,q)-distance(b,q))[0]
   q.yaw=Math.atan2(e.x-q.x,q.z-e.z)
   if(i%9===0)world.action(p,{type:'combat',move:'attack',zone:['top','left','right','low'][i/9%4]})
   world.tick()
  }
  const step=(o,h,far)=>{
   const nx=o.x+Math.sin(h)*far,nz=o.z+Math.cos(h)*far
   if(!walkable(world.atlas,o,nx,nz,v))return false
   Object.assign(o,{x:nx,z:nz,y:world.atlas.height(nx,nz)});return true
  }
  const away=Math.atan2(q.x-foes[0].x,q.z-foes[0].z)+side*Math.PI/2
  const clear=h=>{const o={...q};let far=0;while(far<40&&step(o,h,.8))far+=.8;return far}
  const score=h=>clear(h)-6*Math.abs(Math.atan2(Math.sin(h-away),Math.cos(h-away)))
  const ways=()=>Array.from({length:24},(_,k)=>away+k*Math.PI/12).sort((a,b)=>score(b)-score(a))[0]
  let head=ways(),was={...q},lost=null
  for(let i=1;i<=200&&lost===null;i++){
   for(const turn of [0,.5,-.5,1,-1,1.6,-1.6])if(step(q,head+turn,pace/10))break
   if(i%10===0){if(distance(q,was)<pace*.5)head=ways();was={...q}}
   world.tick()
   assert.ok(p.hp>0&&p.travel===q,'cut down while running')
   // A camp left far behind is no longer stepped, so its men may still remember a name.
   if(!foes.some(e=>e.hp>0&&e.target===p.id&&distance(e,q)<60))lost=i/10
  }
  assert.ok(lost!==null&&lost<=15,`${pace} m/s, way ${side}: still hunted`)
  assert.ok(distance(q,camp)<120,`${Math.round(distance(q,camp))} m before they gave up`)
 }
})

// A hammer, an axe, a spear, two blades and bare fists answer to the same
// table as the sword, with more room either way.
const classes=['maul','waraxe','boardingaxe','spear','pair','hands']
test('every class of weapon reads a fight at about the pace of the sword',()=>{
 for(const weapon of classes)for(const [stage,raider,soldier] of [['starter',[6,13],[11,23]],['middle',[3,8],[6,15]]])
  for(const [set,[low,high]] of [['raider',raider],['soldier',soldier]]){
   const r=trial(stage,foeSets[set],'read',seeds,{weapon})
   assert.ok(r.wins>=seeds*.6&&r.time>=low&&r.time<=high,`${weapon} ${stage} ${set}: ${r.wins}/${r.seeds} in ${r.time} s`)
  }
})
test('wild swinging with any of them does not beat soldiers, light strokes or heavy',()=>{
 for(const weapon of classes)for(const plan of ['wild','flail']){
  const starter=trial('starter',foeSets.soldier,plan,seeds,{weapon}),middle=trial('middle',foeSets.soldier,plan,seeds,{weapon})
  assert.ok(starter.wins<=seeds/5,`${weapon} starter ${plan}: ${starter.wins}/${seeds}`)
  assert.ok(middle.wins<=seeds*.5,`${weapon} middle ${plan}: ${middle.wins}/${seeds}`)
 }
})

test('a maul swung again and again is read: a raider gets out from under it or in beneath it',()=>{
 const spam=trial('middle',foeSets.raider,'flail',40,{weapon:'maul'}),read=trial('middle',foeSets.raider,'read',40,{weapon:'maul'})
 assert.ok(spam.wins>=12&&spam.wins<=28,`${spam.wins}/40 won by spamming`)
 assert.ok(spam.hp<=70&&spam.time>=read.time*2,`${spam.hp}% left after ${spam.time} s, against ${read.time} s read`)
})
