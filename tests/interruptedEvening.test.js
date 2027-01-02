import test from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts} from '../server/starts.js'
import {World} from '../server/world.js'
import {holdLimit,shipLoad} from '../shared/goods.js'
import {helmsman} from '../server/mates.js'

const players=[{key:'a',name:'Rowan'},{key:'b',name:'Iris'}]
const start=(point,log=[])=>buildStart(starts.get(point),players,m=>{if(m.text)log.push(m)})
const ticks=(world,n)=>{for(let i=0;i<n;i++)world.tick()}
function restart(world){
 const next=new World(JSON.parse(JSON.stringify(world.save())))
 for(const p of players)next.add(p.key,p.name)
 return next
}

test('Narrow Port opens a full hold on time even if a mate takes over during inspection',()=>{
 const log=[],world=start('customs',log),{a,b}=world.people,s=a.ship
 s.goods.wood+=holdLimit(s)-shipLoad(s)
 const load=shipLoad(s),n=s.goods.redWax,gold=a.gold
 world.action(b,{type:'mate',op:'join',id:a.id})
 ticks(world,7)
 assert.ok(s.search.until>world.w.time&&n>0)
 world.remove(a,true)
 assert.equal(helmsman(world,s),b.id)
 ticks(world,230)
 assert.equal(s.goods.redWax,0)
 assert.equal(shipLoad(s),load-n)
 assert.equal(a.justice.charge,'smuggling')
 assert.notEqual(b.justice?.charge,'smuggling')
 assert.equal(log.filter(m=>m.only===b.id&&/seized/.test(m.text)).length,1)
 const fine=a.justice.fine
 const next=restart(world)
 ticks(next,10)
 const owner=next.people.a
 assert.equal(owner.gold,gold)
 assert.equal(owner.justice.fine,fine)
 assert.equal(shipLoad(owner.ship),load-n)
})
