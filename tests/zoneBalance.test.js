// The lengths wanted of an ordinary fight. The full table, with worst cases
// and wild swinging, is node tests/zoneBalance.mjs.
import test from 'node:test'
import assert from 'node:assert/strict'
import {trial,foeSets,firstFight} from './zoneBalance.mjs'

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
