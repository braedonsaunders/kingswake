import test from 'node:test'
import assert from 'node:assert/strict'
import {newGrowth,setRank,trees,perk,choose,spendPoint} from '../shared/growth.js'
import {finishers} from '../shared/fighting.js'
import {zones,duelRules,canGuard,offhand,masterWindow,perfectWindow,strikeZone,zoneOf} from '../shared/duel.js'

test('each finisher in the book unlocks a readable sequence for the correct hand and effect',()=>{
 assert.equal(finishers.length,15)
 for(const {tree,id,zones:pattern,effect} of finishers){
  const p={growth:newGrowth()}
  const row=trees.find(t=>t.id===tree).perks.find(r=>r.options.some(o=>o.id===id))
  assert.ok(pattern.length===2||pattern.length===3)
  assert.ok(pattern.every(k=>zones.includes(k)))
  assert.ok(['knockback','disarm','down','gap'].includes(effect))
  setRank(p,tree,row.rank-1)
  const available=()=>finishers.filter(o=>o.tree===tree&&perk(p,o.id)).map(o=>o.zones.join(' '))
  assert.ok(!available().includes(pattern.join(' ')))
  setRank(p,tree,row.rank)
  if(row.options.length>1)assert.ok(choose(p,id))
  assert.ok(available().includes(pattern.join(' ')))
 }
})

test('blade, block and dexterity widen the master strike inside the perfect guard window',()=>{
 const p={growth:newGrowth(),tool:'sword',belt:['sword','knife'],gear:{sword:1,knife:1}}
 assert.equal(offhand(p),'knife')
 delete p.gear.knife
 assert.equal(offhand(p),null)
 assert.ok(canGuard(p.tool)&&!canGuard('bow'))
 assert.equal(zoneOf({move:'thrust'}),'low')
 assert.equal(strikeZone('crush'),'top')
 assert.equal(zoneOf({move:'crush',zone:'left'}),'left')
 const start=masterWindow(p)
 setRank(p,'blade',10)
 const edge=masterWindow(p)
 setRank(p,'block',10)
 const block=masterWindow(p)
 spendPoint(p,'dexterity')
 assert.ok(start<edge&&edge<block&&block<masterWindow(p))
 setRank(p,'blade',100);setRank(p,'block',100)
 assert.equal(masterWindow(p),duelRules.masterCap)
 assert.ok(masterWindow(p)<perfectWindow(p))
})
