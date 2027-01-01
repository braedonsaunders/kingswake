import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {coldSnap,frostLine} from '../shared/winter.js'
import {lakeDay,yearDays} from '../shared/season.js'
import {armour,armourKeys,winterProof} from '../shared/armour.js'
import {tickConditions,afflict} from '../server/conditions.js'

test('each hard cold front has an exact day of notice and a bounded duration',()=>{
 for(let year=0;year<12;year++){
  const seen=new Map(),w={yearStart:0}
  for(let time=0;time<28*lakeDay;time+=10){
   w.time=year*yearDays*lakeDay+time
   const f=coldSnap(w)
   if(!f)continue
   assert.ok(f.celsius>=-45&&f.celsius<=-30)
   if(!seen.has(f.id))seen.set(f.id,[0,0])
   seen.get(f.id)[+f.warning]+=10
  }
  assert.equal(seen.size,2+(year&1))
  for(const [duration,notice] of seen.values()){
   assert.equal(notice,lakeDay)
   assert.ok(duration>=480&&duration<=700)
  }
 }
})
test('top cloak or five pieces of tier 13 and up end wet and dry cold',()=>{
 const game=new World(),p=game.add('one','One')
 const w=game.w
 w.yearStart=0;w.time=4*lakeDay+10
 p.travel=null;p.atYard=false;p.ship.active=true
 p.worn={cloak:'cloak'};p.gear.cloak=15
 p.chill=82;p.wet=55
 tickConditions(game,p,.5,{})
 assert.equal(p.chill,0)
 assert.equal(afflict(game,p,'cold',80),false)
 p.gear.cloak=14
 assert.ok(!winterProof(p))
 for(const k of armourKeys)if(armour[k].make==='mail'){p.worn[armour[k].at]=k;p.gear[k]=13}
 assert.ok(winterProof(p))
 p.gear[p.worn.feet]=12
 assert.ok(!winterProof(p))
})
test('idle watches pause, a tent resets exposure, soaking takes two minutes',()=>{
 const game=new World(),p=game.add('one','One'),w=game.w,clock={}
 w.yearStart=0;w.time=4*lakeDay+10
 p.travel=null;p.atYard=false;p.ship.active=true;p.worn={}
 const tick=n=>{for(let i=0;i<n;i++){w.time++;tickConditions(game,p,1,clock)}}
 tick(90)
 const half=p.exposure
 assert.ok(half>0&&half<.51)
 game.still.add(p.id);tick(60)
 assert.equal(p.exposure,half)
 game.still.clear()
 p.ship.boundUntil=w.time+3;tick(1)
 assert.ok(!p.exposure&&!p.chill)
 delete p.ship.boundUntil
 p.wet=180;tick(119)
 assert.ok(p.exposure>.98&&!p.wrapped)
 tick(2)
 assert.equal(p.wrapped,coldSnap(w).id)
 assert.equal(p.chill,0)
})

test('a dry walker can seek shelter and is carried in without losing stores or health',()=>{
 const game=new World(),p=game.add('one','One'),w=game.w,clock={}
 w.yearStart=0;w.time=4*lakeDay+5
 p.district='';p.worn={};p.travel={x:8500,z:-80,y:.075,yaw:0}
 p.goods.fish=7;p.food=21;p.hp=78
 const tick=n=>{for(let i=0;i<n;i++){w.time++;tickConditions(game,p,1,clock)}}
 tick(179)
 assert.ok(p.exposure>0&&!p.wrapped)
 p.travel.room=1
 tick(1)
 assert.ok(!p.exposure&&!p.chill)
 delete p.travel.room
 tick(245)
 assert.equal(p.wrapped,coldSnap(w).id)
 assert.notEqual(p.travel?.x,8500)
 assert.deepEqual([p.goods.fish,p.food,p.hp],[7,21,78])
})

test('a day of frost notice counts down to the cold and clears at the end of the snap',()=>{
 const at=4*lakeDay,line=t=>frostLine({time:at+t,yearStart:0})
 assert.equal(line(-lakeDay-1),'')
 assert.equal(line(-lakeDay),'−30 °C in 40 min')
 assert.equal(line(-60),'−30 °C in 60 s')
 assert.equal(line(0),'−30 °C · 8 min left')
 assert.equal(line(479.8),'−30 °C · 1 s left')
 assert.equal(line(480),'')
 assert.equal(frostLine({time:at,yearStart:0,lakeYear:500}),'')
})
