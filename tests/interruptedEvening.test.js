import test from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts} from '../server/starts.js'
import {World} from '../server/world.js'
import {holdLimit,shipLoad} from '../shared/goods.js'
import {searchAdvice} from '../shared/tradeGoods.js'
import {helmsman} from '../server/mates.js'
import {vessel} from '../shared/navy.js'
import {alongside} from '../server/boarders.js'
import {cabinOf} from '../shared/cabins.js'
import {hullPlan} from '../shared/hullDeck.js'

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
 assert.equal(searchAdvice(s,b),'Sail beyond 480 m from port')
 ticks(world,230)
 assert.equal(s.goods.redWax,0)
 assert.equal(shipLoad(s),load-n)
 assert.equal(a.justice.charge,'smuggling')
 assert.notEqual(b.justice?.charge,'smuggling')
 const notices=log.filter(m=>m.only===b.id).map(m=>m.text)
 assert.equal(notices.filter(text=>/seized/.test(text)).length,1)
 const warning=notices.find(text=>/All lids off/.test(text))
 assert.match(warning,/captain’s pack/)
 assert.doesNotMatch(warning,/in Orders/)
 assert.ok(log.some(m=>m.only===a.id&&/hide 10 in Orders/.test(m.text)))
 assert.match(notices.find(text=>/seized/.test(text)),/captain’s description/)
 const fine=a.justice.fine
 const next=restart(world)
 ticks(next,10)
 const owner=next.people.a
 assert.equal(owner.gold,gold)
 assert.equal(owner.justice.fine,fine)
 assert.equal(shipLoad(owner.ship),load-n)
})


function onPrize(){
 const world=start('brig'),{a,b}=world.people,s=a.ship,f=world.w.fleet
 a.travel=null;a.atYard=false
 Object.assign(s,{active:true,anchor:true,x:-17000,z:1500,yaw:.7,speed:0,sail:0,grace:1e9,ambush:1e9})
 world.action(b,{type:'mate',op:'join',id:a.id})
 const e=vessel(-++f.seq,{x:s.x+40,z:s.z+8,yaw:2},'brig')
 Object.assign(e,{name:'Peregrine',rig:0,x:s.x+40,z:s.z+8,company:1})
 f.enemies.push(e)
 world.action(a,{type:'navy',op:'board'})
 for(let i=0;i<200&&!alongside(s,e);i++)world.tick()
 for(const p of [a,b]){
  world.action(p,{type:'boarders',op:'storm'})
  assert.ok(p.travel?.deck)
 }
 return {world,a,b,e}
}
const crew=(world,e)=>world.w.province.enemies.filter(o=>o.group==='ship:'+e.id&&o.hp>0)
for(const ashore of [true,false])test('Returning first '+(ashore?'on land':'on another ship')+' cannot erase a saved boarding or win it for free',()=>{
 const {world,a,b,e}=onPrize()
 const guards=crew(world,e).map(o=>o.id)
 assert.ok(guards.length)
 world.remove(b,true)
 const next=new World(JSON.parse(JSON.stringify(world.save())))
 const mate=next.add('b','Iris')
 if(!ashore)Object.assign(mate.ship,{active:true,anchor:true,x:-12000,z:1500,grace:1e9,ambush:1e9})
 ticks(next,15)
 const foe=next.w.fleet.enemies.find(o=>o.id===e.id)
 assert.equal(foe?.lock,a.id)
 assert.deepEqual(crew(next,foe).map(o=>o.id),guards)
 const back=next.add('a','Rowan')
 ticks(next,2)
 assert.equal(back.travel?.deck?.id,a.travel.deck.id)
 assert.ok(!back.ship.board.clear)
 // No second payout if both reach the same box and one repeats the order.
 next.action(mate,{type:'mate',op:'join',id:back.id})
 assert.equal(mate.mate,back.id)
 assert.equal(mate.travel,null,'a returning hand should come aboard instead of standing on open water')
 next.action(mate,{type:'boarders',op:'storm'})
 for(const o of crew(next,foe))o.hp=0
 ticks(next,2)
 const c=cabinOf(foe.hull)
 const act=(p,op)=>next.action(p,{type:'boarders',op})
 for(const p of [back,mate])Object.assign(p.travel.deck,{x:c.box.x-.34,y:c.floor,z:c.box.z-.77})
 const before=back.gold+mate.gold
 act(mate,'chest')
 const after=back.gold+mate.gold
 assert.ok(after>before)
 act(back,'chest');act(mate,'chest')
 assert.equal(back.gold+mate.gold,after)
 Object.assign(back.travel.deck,hullPlan(foe.hull).colours)
 act(back,'colours')
 assert.equal(back.ship.prizes,1)
 assert.ok(!back.travel&&!mate.travel)
})

test('a captain who drops first can resume the saved fight after the mate has rejoined',()=>{
 const {world,a,b,e}=onPrize()
 world.remove(a,true)
 const saved=new World(JSON.parse(JSON.stringify(world.save())))
 const mate=saved.add('b','Iris')
 ticks(saved,12)
 assert.equal(mate.ship.id,b.id)
 const back=saved.add('a','Rowan')
 ticks(saved,2)
 assert.equal(back.ship.board?.enemy,e.id)
 saved.action(back,{type:'boarders',op:'storm'})
 assert.ok(back.travel?.deck)
 assert.ok(crew(saved,e).length)
})
