import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {band,earn,resident,standings} from '../shared/regard.js'
import {peoples} from '../shared/peoples.js'
import {district} from '../shared/streets.js'
import {shores} from '../shared/harbors.js'
import {costs,pays,strike,trades} from '../shared/market.js'
import {parcels,quote} from '../shared/parcels.js'
import {reportCrime} from '../server/reputation.js'
import {addPlaces,stepTarget,readJob} from '../shared/jobs.js'

test('all seven peoples have their own limits and bands',()=>{
 const p=new World().add('a','Rowan')
 assert.deepEqual(Object.keys(p.standing),Object.keys(peoples))
 earn(p,{elf:130,gral:-110})
 assert.equal(p.standing.elf,100);assert.equal(p.standing.gral,-100)
 assert.deepEqual([-61,-60,0,20,60].map(band),['Hunted','Distrusted','Unknown','Welcome','Kin'])
})
test('a paid fine clears the warrant and leaves the victim’s people angry',()=>{
 const w=new World(),p=w.add('a','Rowan')
 p.gold=55
 reportCrime(w,p,{...shores.west,people:'elf'},'assault',8)
 const before=p.standing.elf
 assert.ok(before<0);assert.equal(p.standing.human,0)
 w.action(p,{type:'justice',op:'pay'})
 assert.equal(p.gold,47);assert.equal(p.justice.level,0);assert.equal(p.standing.elf,before)
 reportCrime(w,p,{...shores.west,home:'bell'},'piracy',9)
 assert.ok(p.standing.elf<before)
})
test('the pier watch follows distrust and attacks below minus sixty without a warrant',()=>{
 const w=new World(),p=w.add('a','Rowan'),d=district(w.atlas,shores.west)
 p.tool='hands'
 Object.assign(p.travel,d.world(d.side*.93,d.tip-9),{y:d.level(d.side*.93,d.tip-9)})
 p.standing.human=-60
 const tick=n=>{for(let i=0;i<n;i++)w.tick()}
 tick(12)
 assert.ok(w.w.province.justice.guards.some(g=>g.target===p.id))
 assert.equal(p.hp,100)
 p.standing.human=-61
 tick(32)
 assert.ok(p.hp>0&&p.hp<100);assert.ok(!p.justice?.level)
 p.standing.human=0;tick(3)
 assert.ok(!w.w.province.justice.guards.some(g=>g.target===p.id))
})
test('a mixed market quotes its trader’s price without a profitable buyback',()=>{
 const w={time:600},p={standing:standings({orc:100,human:-100})},k=trades.elm[0][0]
 assert.equal(resident('elm','market'),'orc')
 assert.ok(costs(w,'elm',k,200,p)<costs(w,'elm',k,200))
 const paid=strike(w,'elm',k,200,1,p)
 assert.ok(pays(w,'elm',k,200,p)<paid)
})
test('one parcel can be put by, collected and sold for the agreed sum',()=>{
 const game=new World(),p=game.add('a','Rowan'),order=extra=>game.action(p,{type:'market',op:'parcel',from:p.district,...extra})
 p.tool='hands';p.gold=20
 for(const [id,[,,a,b]] of Object.entries(parcels))for(const to of [a,b]){
  assert.ok(shores[to]&&to!==id);assert.ok(quote(p,id,to,true).pay>4)
 }
 order({buy:'ash',coin:true});assert.equal(p.gold,20)
 order({buy:'cairn',coin:true});assert.equal(p.gold,16)
 const price=p.bale.pay
 order({buy:'cairn',coin:true});assert.equal(p.gold,16)
 order({store:true});assert.ok(!p.bale)
 order({collect:true});assert.equal(p.bale.pay,price)
 p.district='cairn';order({sell:true});order({sell:true})
 assert.equal(p.gold,16+price);assert.equal(p.standing.dwarf,1)
})
test('a job can award standing alone and cannot pay twice',()=>{
 const game=new World(),p=game.add('a','Rowan'),id='test-gift'
 addPlaces([{id:'grove',name:'Grove',x:100,z:100,people:[{id:'ash',name:'Ash'}],jobs:[
  {id,giver:'ash',title:'A gift',reward:{standing:{elf:10}},steps:[{do:'ask',who:'ash'}]}
 ]}])
 const act=op=>game.action(p,{type:'job',op,id,rev:p.jobs.rev})
 Object.assign(p.travel,stepTarget(readJob(id,p.jobs),game.w.time,game.w,p.id))
 act('accept');act('step');act('step')
 assert.equal(p.standing.elf,10);assert.equal(p.goods.standing,undefined)
})
