import test from 'node:test'
import assert from 'node:assert/strict'
import {gameScope} from '../server/gameScope.js'
import {buildStart,starts} from '../server/starts.js'
import {siteById,retire,sitesNear} from '../shared/sites.js'
import {district} from '../shared/streets.js'
import {attend} from '../shared/attend.js'
import {calendar} from '../shared/season.js'

test('a closed yard and the night watch belong only to their lake',()=>{
 const a=gameScope(),b=gameScope(),site=siteById.get('long-slip')
 const survey=()=>{const t=buildStart(starts.get('july'),[]).atlas;return district(t,t.ports[0])}
 const d=a(survey),e=b(survey)
 assert.notEqual(d.npc,e.npc)
 assert.equal(d.lots,e.lots)
 a(()=>{retire([site.id]);attend(d,640)})
 const positions=JSON.stringify(d.npc)
 b(()=>{attend(e,1910);assert.ok(sitesNear(site.x,site.z).includes(site));assert.ok(!site.gone)})
 a(()=>{assert.ok(site.gone);assert.ok(!sitesNear(site.x,site.z).includes(site));assert.equal(JSON.stringify(d.npc),positions)})
})

test('July and January end byte for byte the same alone and interleaved for 2000 ticks',t=>{
 // Give each game the same rolls and wall clock in its two runs.
 let seed
 t.mock.method(Math,'random',()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
 t.mock.method(Date,'now',()=>1700000000000)
 function start(id){
  const run=gameScope()
  let state=id==='july'?17:51
  seed=state
  const world=run(()=>buildStart(starts.get(id),[{key:'row',name:'Row'},{key:'ash',name:'Ash'}]))
  state=seed
  return {
   tick:i=>run(()=>{
    seed=state
    for(const p of world.active.values())if(i%5===0){
     const {x,z}=p.travel
     world.action(p,{type:'expedition',op:'move',x:x+(i%10?.08:-.08),z,yaw:i/20,pitch:0,tool:i%10?'axe':'hands'})
    }
    if(i===50)world.action(world.people.row,{type:'say',text:calendar(world.w).name})
    world.tick()
    if(i%10===0)world.snap()
    state=seed
   }),
   save:()=>run(()=>{
    assert.deepEqual(world.said.map(m=>m.text.toLowerCase()),[id])
    return JSON.stringify(world.save())
   })
  }
 }
 const play=(...games)=>{for(let i=0;i<2000;i++)for(const g of games)g.tick(i);return games.map(g=>g.save())}
 const alone=[...play(start('july')),...play(start('january'))]
 const together=play(start('july'),start('january'))
 for(const [i,a] of alone.entries()){
  const b=together[i]
  if(a!==b){
   let j=0;while(a[j]===b[j])j++
   assert.fail('Game '+i+' differed at '+j+' '+a.slice(j-40,j+100)+' / '+b.slice(j-40,j+100))
  }
 }
})
