import test from 'node:test'
import assert from 'node:assert/strict'
import {crowns,copper,amountOf,readAmount,pileOf} from '../shared/purse.js'
import {coinSave,readCoins} from '../server/coinSave.js'
import {give,pay,have,barter,pack,move,newPockets} from '../server/goods.js'
import {World} from '../server/world.js'
import {bundleText,missingText} from '../shared/jobs.js'
import {pocketLine} from '../src/pocket.js'
import {leaveLoot} from '../server/loot.js'

const disk=o=>JSON.parse(JSON.stringify(o))

test('one rate for the counter, change, pocket and journal',()=>{
 assert.equal(copper(1),1000)
 assert.equal(crowns(0),'0 silver')
 for(const n of [undefined,null,NaN,Infinity,Number.MAX_VALUE])assert.equal(crowns(n),'—')
 assert.equal(crowns(.005),'5 copper')
 assert.equal(crowns(-1.015),'−10 silver 15 copper')
 assert.equal(crowns(1450),'14500 silver')
 assert.equal(crowns(.101,true),'1s 1c')
 assert.equal(bundleText({marks:2,gold:.1}),'21 silver')
 const p=newPockets()
 assert.match(pocketLine({},p),/0 silver/)
 assert.match(pocketLine({},p),/1 silver = 100 copper/)
 p.gold=.004
 assert.match(pocketLine({},p),/4 copper/)
 p.gold=1.999
 assert.equal(missingText(p,{gold:2}),'Need 1 copper')
 assert.match(pocketLine({},p),/19s 99c/)
})

test('settle once in copper, even with change on both sides and reserved town money',()=>{
 const a=newPockets(),b=newPockets()
 give(a,{gold:1})
 for(let i=0;i<999;i++)assert.ok(move(a,b,{gold:amountOf(1)}))
 assert.equal(a.gold,.001)
 assert.equal(b.gold,.999)
 for(const n of [-1,.0001,1/3,NaN,Infinity,Number.MAX_SAFE_INTEGER]){
  assert.equal(give(a,{gold:n}),false)
  assert.equal(pay(a,{gold:n}),false)
 }
 assert.equal(give(a,{wood:.001}),false)
 assert.equal(pay(a,{gold:.002}),false)
 const both=[pack(a),{...pack(b),kept:{gold:.001}}]
 assert.equal(have(both,{gold:1}),false)
 assert.equal(pay(both,{gold:1}),false)
 assert.equal(barter([pack(a)],{gold:.001},{wood:1},pack(b)),false)
 assert.equal(a.gold,.001)
 assert.equal(b.gold,.999)
 assert.ok(pay(both,{gold:.999}))
 assert.equal(a.gold,0)
 assert.equal(b.gold,.001)
})

test('the disk ledger includes a shared store, active orders, loot, receipts and warrants, without converting cargo or progress',()=>{
 const ship={bill:{pay:42,cargo:8}}
 const people={one:{gold:120,ship,bale:{cost:{gold:3},pay:14},justice:{fine:8,towns:{elm:{fine:8}}}},
  two:{gold:0,ship,jobs:{open:{test:{price:8,cost:3,step:1,reward:{gold:13,food:2}}}}}}
 const town={stock:{gold:75},kept:{gold:3},board:{wood:{buy:4,sell:9,to:150}},lines:{a:{gold:5,spent:3,receipt:{gross:4,net:-2}}}}
 const w={shops:{fish:{gold:41,neighbours:{gold:23},sold:{fish:2}}},province:{hearths:{1:town},builds:[{paid:{gold:2,stone:4}}],loot:[{goods:{gold:7},lay:[['gold',7]]}]}}
 const raw={people,w,deliveries:{}},initial=disk(raw)
 const saved=coinSave(raw)
 assert.deepEqual(disk(raw),initial)
 assert.equal(saved.currency,'copper')
 assert.equal(coinSave(saved),saved)
 assert.equal(saved.people.one.gold,120000)
 assert.equal(saved.people.two.ship.bill.pay,42000)
 assert.equal(saved.people.one.ship.bill.cargo,8)
 assert.equal(saved.people.one.bale.pay,14000)
 assert.equal(saved.people.one.justice.towns.elm.fine,8000)
 assert.deepEqual(saved.people.two.jobs.open.test,{price:8000,cost:3000,step:1,reward:{gold:13000,food:2}})
 const d=saved.w.province.hearths[1]
 assert.equal(d.stock.gold,75000)
 assert.deepEqual(d.board.wood,{buy:4000,sell:9000,to:150})
 assert.equal(d.lines.a.receipt.net,-2000)
 assert.equal(saved.w.shops.fish.neighbours.gold,23000)
 assert.equal(saved.w.shops.fish.sold.fish,2)
 assert.deepEqual(saved.w.province.loot[0].lay,[['gold',7000]])
 assert.deepEqual(readCoins(disk(saved)),initial)
 assert.throws(()=>readCoins({...saved,currency:'unknown'}))
 assert.throws(()=>readCoins({...saved,people:{bad:{gold:1.5}}}))
})

for(const start of [0,8516])test('a legacy lake keeps an absent player, open journal and the last copper through 1200 ticks, starting at '+start,()=>{
 const game=new World(),a=game.add('one','Finch'),b=game.add('two','Lark')
 a.gold=start;b.gold=43
 b.justice={port:'elm',level:1,fine:17,towns:{elm:{level:1,fine:17}}}
 const raw=disk(readCoins(game.save())),events=[]
 const first=new World(raw,o=>events.push(o))
 const p=first.add('one','Finch')
 assert.equal(p.gold,start)
 assert.ok(give(p,{gold:.007}))
 const save=disk(first.save())
 assert.equal(save.people.one.gold,copper(start)+7)
 assert.equal(save.people.two.gold,43000)
 assert.equal(save.people.two.justice.fine,17000)
 assert.deepEqual(save.people.two.jobs.open,raw.people.two.jobs.open)
 assert.ok(save.people.two.newCoin)
 const next=new World(save,o=>events.push(o))
 const returned=next.add('one','Finch')
 assert.equal(returned.gold,start+.007)
 const now=next.w.time
 for(let i=0;i<1200;i++)next.tick()
 assert.ok(next.w.time>now)
 const second=disk(next.save())
 assert.equal(second.people.two.gold,43000)
 assert.equal(second.people.two.justice.towns.elm.fine,17000)
 const again=new World(second,o=>events.push(o))
 again.add('two','Lark');again.tick();again.tick()
 assert.deepEqual(events.filter(e=>e.text?.includes('now counted')).map(e=>e.only),[a.id,b.id])
})

test('loose copper on a defeated hand is counted once and cannot be claimed twice',()=>{
 const world=new World(),p=world.add('a','Finch')
 const q={x:-21000,z:383,y:world.atlas.height(-21000,383)}
 Object.assign(p.travel,q);p.district=''
 const b=leaveLoot(world,{...q,kind:'archer'}),n=b.goods.gold
 assert.ok(copper(n)%100>0)
 const take=n=>world.action(p,{type:'goods',op:'move',from:'loot',to:'pack',id:b.id,key:'gold',n})
 const before=copper(p.gold)
 take(.00001);assert.equal(b.goods.gold,n)
 take(n);take(n)
 assert.equal(copper(p.gold),before+copper(n))
})

test('an offer accepts whole silver, mixed amounts and the last copper',()=>{
 for(const [s,n] of [['12s 50c',1250],['12S50C',1250],[' 4 ',400],['1c',1],['105c',105],['1s',100]]){
  assert.equal(readAmount(s),n)
  assert.equal(readAmount(crowns(amountOf(n),true)),n)
 }
 for(const s of ['-1','12.5','1x','12s 3s','3c 1s','0','','9007199254740992c'])assert.equal(readAmount(s),0)
 assert.deepEqual([1,99,100,101,-150].map(pileOf),['copperPenny','copperPenny','gold','mixedCoin','mixedCoin'])
})

test('one invalid calculation never stops the lake saving or changes a neighbour’s purse',t=>{
 const warning=t.mock.method(console,'warn',()=>{})
 const raw={w:{shops:{one:{gold:.1+.2},two:{gold:NaN},three:{gold:Infinity}}},
  people:{a:{gold:12.345},b:{gold:Number.MAX_VALUE},c:{gold:-Number.MAX_VALUE}}}
 const saved=disk(coinSave(raw)),live=readCoins(saved)
 assert.equal(warning.mock.callCount(),4)
 assert.equal(saved.people.a.gold,12345)
 assert.equal(saved.w.shops.one.gold,300)
 for(const k of ['two','three'])assert.equal(saved.w.shops[k].gold,0)
 assert.ok(Number.isSafeInteger(saved.people.b.gold)&&saved.people.b.gold>0)
 assert.equal(saved.people.c.gold,-saved.people.b.gold)
 assert.deepEqual(disk(coinSave(live)),saved)
 assert.ok(Number.isNaN(raw.w.shops.two.gold))
 assert.equal(readCoins({w:{},people:{a:{gold:1.23456}}}).people.a.gold,1.235)
})

test('large finite balances never round twice into an unreadable save',()=>{
 for(const whole of [2**41,2**42,4452949572935,2**43]){
  for(const sign of [1,-1]){
   const w={gold:sign*(whole+.484375)}
   const saved=coinSave({w})
   assert.equal(saved.w.gold,sign*(whole*1000+484))
   assert.deepEqual(coinSave(readCoins(disk(saved))),saved)
  }
 }
})

test('coin projection leaves full holds and resource timers intact, but still converts mixed bags and stores',()=>{
 const {goods,held}=newPockets()
 const felled=Object.fromEntries(Array.from({length:5000},(_,i)=>[i,2192.1+i]))
 const mixed={...goods,gold:.001}
 const raw={deliveries:{},w:{province:{felled,picked:{r2:50},damage:{3:12},taken:{4:94},loot:[{goods:mixed}],hearths:{1:{stock:mixed}}}},
  people:{a:{goods,held,ship:{goods},gold:12.001},province:{damage:{gold:.044}}}}
 const saved=coinSave(raw)
 assert.equal(saved.people.a.ship.goods,goods)
 assert.equal(saved.people.a.held,held)
 assert.equal(saved.w.province.felled,felled)
 assert.equal(saved.people.province.damage.gold,44)
 assert.equal(saved.people.a.gold,12001)
 assert.equal(saved.w.province.loot[0].goods.gold,1)
 assert.equal(saved.w.province.hearths[1].stock.gold,1)
 assert.deepEqual(readCoins(disk(saved)),raw)
})
