import assert from 'node:assert/strict'
import test from 'node:test'
import {starts} from '../server/starts.js'
import {startGroups,padStart,frontPage} from '../src/startGroups.js'

test('the picker keeps each starting point once and the opening chapters first',()=>{
 const cards=[...starts.values()],groups=startGroups(cards)
 assert.deepEqual(groups.map(([name])=>name),['The beginning','Story','Orders','Spells','Beasts','Boss ships','Winter','Towns and trade','Animals','The watch'])
 assert.deepEqual(new Map(groups).get('Spells').map(c=>c.title),['Two spells further','Tier 15'])
 const all=groups.flatMap(([,list])=>list.map(c=>c.id))
 assert.deepEqual(all.slice(0,4),['spring','july','january','bonfire'])
 assert.deepEqual(all.sort(),cards.map(c=>c.id).sort())
 assert.ok(startGroups([{group:'New harbour'}])[0][1].length===1)
})

test('card and outing directions use the controls at the destination',()=>{
 const line=id=>padStart(starts.get(id).line)
 for(const [id,expected] of Object.entries({
  ice:/Hold Y.*Fish/,flock:/Call dog/,bridle:/Call horse/,stalls:/X at the plank/,
  jolly:/tap X/,customs:/Hold Y.*Orders/,'six-stars':/LS forward.*Stern/,
  together:/LS forward/,apart:/LS forward/,fleet:/right stick/,airship:/Hold Y.*Lift.*Leave helm/,
  crown:/Orders.*LS forward/,raid:/Hold Y.*Town book/,builder:/Tap X.*D-pad down/,
  master:/Hold LB.*tap RB.*X.*release LB.*holding RB/i,shore:/D-pad left/,bonfire:/D-pad down/
 }))assert.match(line(id),expected)
 for(const {id} of starts.values())assert.doesNotMatch(line(id),/\b(?:Minus|Backslash|Tab|Esc)\b|(?:[Pp]ress|with) (?:[WJKF]|\/)(?: |\.)/,id)
 assert.equal(line('chapter6'),starts.get('chapter6').line)
 assert.equal(padStart('Sail alongside your wanted friend.'),'Sail alongside your wanted friend.')
})

test('the first page shows the three beginnings and ten tastes, and counts the rest',()=>{
 const cards=[...starts.values()],{first,picks,rest}=frontPage(cards)
 assert.deepEqual(first.map(c=>c.id),['spring','july','january'])
 assert.equal(picks.length,10)
 assert.equal(rest,cards.length-13)
})
