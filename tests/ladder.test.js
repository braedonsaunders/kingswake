import {byRoad} from '../shared/marches.js'
import {fighters} from '../shared/combat.js'
import {nearbyGrove} from '../shared/grove.js'
import {uniformOf} from '../shared/armourRack.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {tierOf,tiers,focusPower,cloakPower,markets,powerAt,regionTier} from '../shared/ladder.js'
import {edgeFactor} from '../shared/weapons.js'
import {costOf,useError} from '../shared/workshop.js'
import {wearing} from '../shared/armour.js'
import {rounds} from '../shared/arms.js'

for(const old of [2,3])test('old lake '+old+' keeps fitted and stored gear through 1200 ticks and a second load',()=>{
 const lake=new World(),p=lake.add('oak','Oak')
 p.gold=314;p.gear={pistol:old,rifle:true,scatter:true,steel:old,coat:old,helm:old}
 p.worn={body:'coat',head:'helm'};p.loaded={rifle:1,pistol:4};p.goods.ammo=26
 p.condition={steel:83,pistol:91};p.ship.rack={maul:[old,64],repeater:[old,88,false,7]}
 const save=JSON.parse(JSON.stringify(lake.save()))
 delete save.materialTiers
 save.w.province.outfits={test:{kit:{hand:{key:'spear',grade:old,condition:79}}}}
 const log=[],back=new World(save,m=>log.push(m)),a=back.add('oak','Oak')
 const expected=old===2?5:9
 for(let j=0;j<1200;j++)back.tick()
 assert.ok(edgeFactor(a,'sword')>=(.65+.0035*83)*(1+.16*(old-1)))
 assert.ok(wearing(a).guard>=Math.floor(62*.65*(1+.12*(old-1))))
 const reloaded=new World(JSON.parse(JSON.stringify(back.save())),m=>log.push(m)),b=reloaded.add('oak','Oak')
 reloaded.tick()
 assert.equal(log.filter(m=>m.text?.includes('gear now has tiers')).length,1)
 assert.equal(b.gold,314);assert.equal(b.ship.hull,p.ship.hull)
 assert.equal(tierOf(b,'sword'),expected);assert.equal(b.gear.scatter,1)
 assert.equal(rounds(b,'pistol'),4);assert.equal(rounds(b,'rifle'),1);assert.equal(b.goods.ammo,26)
 assert.deepEqual(b.ship.rack.repeater,[expected,88,false,7])
 assert.equal(reloaded.w.province.outfits.test.kit.hand.tier,expected)
})
test('every tier has a market and all three materials, and powers a focus',()=>{
 for(let t=1;t<=15;t++){
  assert.ok(Object.values(markets).flat().includes(t))
  for(const k of ['wood','metal','cloth'])assert.equal(tiers[t][k].key,k+t)
  const p={gear:{wand:t,staff:t,cloak:t},worn:{cloak:'cloak'},tool:'wand'}
  const wand=focusPower(p),staff=focusPower({...p,tool:'staff'})
  assert.ok(staff.power>wand.power&&wand.power>powerAt(t)&&staff.thrift<wand.thrift)
  assert.ok(cloakPower(p).will>0)
 }
})
test('roads follow the local material, including the marsh north of West Bay',()=>{
 for(const [id,tier] of Object.entries({west:3,drift:4,bell:5,veil:6,saint:7,rook:8,tarn:9,kiln:10,salt:11,pine:12,lamp:13,white:14})){
  const {x,z}=byRoad.get('road-'+id)
  assert.equal(regionTier(x,z),tier,id)
 }
})
test('a lower shaft is allowed but the edge sets the tier and cannot be downgraded',()=>{
 const w={workshop:{known:{arms:true}}},p={gear:{waraxe:3},goods:{wood7:1,metal8:1}}
 assert.deepEqual(costOf(p,'waraxe',8,7),p.goods)
 assert.equal(useError(w,p,{},'waraxe',8,7),'')
 for(const [a,b] of [[3,3],[8,6],[16,15],[1,0],[7.5,8],['8',7]])assert.ok(useError(w,p,{},'waraxe',a,b))
})

for(const [id,tier] of [['road-west',3],['road-rook',8]])test('two tier '+tier+' sailors at '+id+' can land a cut each after a tick of delay',()=>{
 const c=byRoad.get(id),lake=new World(),v=lake.w.province
 const crew=['Ash','Elm'].map((name,i)=>{
  const p=lake.add(name,name)
  Object.assign(p,uniformOf('hide',tier),{district:'',tool:'sword'})
  p.gear.steel=tier
  const x=c.x+9+i*.5,z=c.z+9
  p.travel={x,z,y:lake.atlas.height(x,z),yaw:0,pitch:0,steps:0}
  return p
 })
 for(const n of nearbyGrove(lake.atlas.source,c.x,c.z,40))v.felled[n.id]=-1
 lake.tick()
 const foes=v.enemies.filter(e=>e.group===id)
 assert.equal(foes.length,c.members.length)
 for(const e of foes){
  assert.equal(e.tier,tier)
  assert.equal(e.full,Math.round(fighters[e.kind].hp*powerAt(tier)))
 }
 const e=foes.find(e=>e.kind==='bandit'||e.kind==='duelist')
 const {x,y,z}=crew[0].travel
 Object.assign(e,{x:x+.25,y,z:z-1.5,angle:Math.PI,next:lake.w.time+3,guard:false})
 lake.tick()
 for(const p of crew)lake.action(p,{type:'expedition',op:'attack'})
 for(let i=0;i<4;i++)lake.tick()
 assert.ok(Math.round(46*powerAt(tier))<e.full)
 assert.equal(e.hp,e.full-2*Math.round(46*powerAt(tier)))
})
