import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {buildStart,starts} from '../server/starts.js'
import {customs} from '../server/customs.js'
import {fences,gigNear,specialities,banned} from '../shared/tradeGoods.js'
import {copper,plusCoin} from '../shared/purse.js'
import {shipLoad} from '../shared/goods.js'
import {costs,pays,role} from '../shared/market.js'
import {existsSync} from 'node:fs'

const start=()=>buildStart(starts.get('customs'),[{key:'a',name:'Ada'},{key:'b',name:'Bea'}])
const act=(w,p,action)=>w.action(p,{type:'navy',op:'runCargo',action})

test('all four public trades turn a profit and the other two never reach a market board',()=>{
 const {w,atlas}=start()
 for(const [k,{ports}] of Object.entries(specialities)){
  const ask=Math.max(...ports.slice(0,2).map(id=>costs(w,id,k,100)))
  const bid=Math.min(...ports.slice(2).map(id=>pays(w,id,k,100)))
  assert.ok(ask>0&&bid>ask*1.45,k)
 }
 for(const k of banned)for(const p of atlas.ports)assert.equal(role(p.id,k),null)
 for(const k of [...banned,...Object.keys(specialities)])assert.ok(existsSync('public/art/gear/'+k+'.webp'))
 for(const f of fences)assert.ok(atlas.height(f.x,f.z)<-3,f.name)
})
test('two captains at Narrow Port, a clean search and one seizure, then a sale once',()=>{
 const game=start(),[a,b]=Object.values(game.people)
 a.gold=plusCoin(a.gold,.001)
 const before=a.gold,n=shipLoad(a.ship)
 for(let i=0;i<10;i++)game.tick()
 assert.ok(a.ship.search?.until&&b.ship.search?.until)
 act(game,a,'hide:redWax');act(game,a,'hide:redWax')
 assert.equal(a.ship.goods.redWax,0)
 assert.equal(a.ship.pocket.n,10)
 assert.equal(shipLoad(a.ship),n)
 b.goods.redWax=2
 const w=new World(JSON.parse(JSON.stringify(game.save()))),p=w.add('a','Ada'),q=w.add('b','Bea')
 assert.ok(p.ship.pocket&&p.ship.search.until)
 for(let i=0;i<230;i++)w.tick()
 assert.ok(p.ship.search?.passed)
 assert.equal(q.ship.goods.nightGlass,0)
 assert.equal(q.goods.redWax,0)
 assert.equal(q.ship.goods.blueSalt,25)
 assert.equal(q.justice.charge,'smuggling')
 act(w,p,'sell:redWax')
 assert.equal(p.gold,before)
 const f=fences.find(v=>v.port==='elm')
 Object.assign(p.ship,{x:f.x,z:f.z,speed:0})
 act(w,p,'sell:redWax');act(w,p,'sell:redWax')
 assert.equal(p.gold,plusCoin(before,f.sell.redWax))
 assert.ok(!p.ship.pocket)
 const saved=JSON.parse(JSON.stringify(w.save())),again=new World(saved)
 assert.equal(saved.people.a.gold,copper(p.gold))
 assert.equal(saved.people.b.justice.fine,copper(q.justice.fine))
 assert.equal(again.people.a.gold,p.gold)
 assert.equal(again.people.b.justice.fine,q.justice.fine)
 assert.ok(!again.people.a.ship.pocket)
})
test('buy, stow, lift, outrun the inspection, then meet customs at the berth',()=>{
 const game=start(),p=game.people.a,s=p.ship,f=fences[0]
 s.goods.redWax=0
 const gold=p.gold
 act(game,p,'buy:redWax');assert.equal(p.gold,gold)
 Object.assign(s,{x:f.x,z:f.z})
 assert.equal(gigNear(s),f)
 for(const request of ['buy:__proto__','buy:nightGlass','buy:constructor','sell:redWax','hide:fish'])act(game,p,request)
 assert.equal(p.gold,gold)
 act(game,p,'buy:redWax');act(game,p,'hide:redWax')
 assert.equal(p.gold,gold-f.buy.redWax)
 assert.equal(s.pocket.n,10)
 act(game,p,'dark');assert.ok(s.unlit)
 act(game,p,'lift');act(game,p,'lift');assert.ok(!s.unlit)
 assert.equal(s.goods.redWax,10)
 s.x=-13822;s.z=775
 customs(game,p,s);assert.ok(s.search.until)
 s.x-=220;customs(game,p,s);assert.ok(!s.search)
 s.x+=220;customs(game,p,s,true)
 assert.equal(s.goods.redWax,0)
})
