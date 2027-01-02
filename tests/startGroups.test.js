import assert from 'node:assert/strict'
import test from 'node:test'
import {starts} from '../server/starts.js'
import {startGroups} from '../src/startGroups.js'

test('the picker keeps each starting point once and the opening chapters first',()=>{
 const cards=[...starts.values()],groups=startGroups(cards)
 assert.deepEqual(groups.map(([name])=>name),['The beginning','Story','Orders','Spells','Beasts','Boss ships','Winter','Towns and trade','Animals','The watch'])
 assert.deepEqual(new Map(groups).get('Spells').map(c=>c.title),['Two spells further','Tier 15'])
 const all=groups.flatMap(([,list])=>list.map(c=>c.id))
 assert.deepEqual(all.slice(0,3),['july','january','bonfire'])
 assert.deepEqual(all.sort(),cards.map(c=>c.id).sort())
 assert.ok(startGroups([{group:'New harbour'}])[0][1].length===1)
})
