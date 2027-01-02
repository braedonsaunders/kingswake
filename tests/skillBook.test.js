import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {attributes,trees,choose,newGrowth,ranks,setRank,spendPoint,points,pace,base,changeCost} from '../shared/growth.js'
import {amountOf,fromSilver} from '../shared/purse.js'
import {riseNote,canopy,detail} from '../src/skillBook.js'
import {stations} from '../src/skillTree.js'

test('every name on the tree has a station, a picture for its skill and the right requirement',()=>{
 const p={growth:newGrowth()}
 assert.equal(trees.length,25)
 for(const t of trees){
  const rows=stations(t),page=canopy(p,t)
  assert.equal(rows.length,8)
  assert.ok(existsSync('public'+page.match(/src="([^"]+)"/)[1]))
  assert.ok(page.includes('Next at rank '+ranks[0]))
  for(const [i,row] of rows.entries()){
   assert.equal(row.length,[30,75].includes(ranks[i])?['combatMagic','athletics'].includes(t.id)?3:2:1)
   for(const o of row){
    assert.equal(o.rank,ranks[i])
    assert.ok(page.includes('data-perk="'+o.id+'"'))
    const d=detail(p,t,o.id)
    assert.equal(d.text,o.text)
    assert.ok(d.state.startsWith('Needs rank '+o.rank))
    assert.ok(!d.action)
   }
  }
 }
})
test('each fork has a free first choice and paid changes only within reach of a trainer',()=>{
 for(const t of trees){
  const p={growth:newGrowth()}
  setRank(p,t.id,100)
  assert.ok(!canopy(p,t).includes('Next at rank'))
  for(const {options} of t.perks){
   const [a,...rest]=options
   if(rest.length){
    assert.deepEqual(detail(p,t,a.id).action,{op:'choose',id:a.id})
    assert.ok(choose(p,a.id))
   }
   assert.ok(detail(p,t,a.id).state.startsWith('Learned'))
   assert.ok(!detail(p,t,a.id).action)
   for(const {id} of rest){
    p.gold=amountOf(fromSilver(changeCost))
    delete p.growth.trainer
    assert.match(detail(p,t,id).state,/innkeeper/)
    p.growth.trainer='Keeper'
    assert.deepEqual(detail(p,t,id).action,{op:'change',id})
    p.gold=0
    assert.ok(!detail(p,t,id).action)
   }
  }
 }
})
test('points in the book stop at the shared cap and at an empty balance',()=>{
 for(const a of attributes){
  const p={growth:newGrowth()}
  const read=()=>detail(p,trees[0],null,a.id)
  assert.equal(points(p),0)
  assert.ok(!read().action)
  setRank(p,trees[0].id,100)
  for(let n=base;n<pace.limit;n++){
   assert.deepEqual(read().action,{op:'attribute',key:a.id})
   assert.ok(spendPoint(p,a.id))
  }
  assert.ok(!read().action)
 }
})
test('a simultaneous rank and level rise shows as one quiet line',()=>{
 const t=trees[0]
 assert.equal(riseNote({tree:t.id,rank:30,level:3}),t.name+' 30  ·  Choose a perk  ·  Level 3 · '+pace.points+' points')
 assert.equal(riseNote({level:2}),'Level 2 · '+pace.points+' points')
 assert.ok(riseNote({tree:t.id,rank:10}).includes(t.perks[0].options[0].name))
})
