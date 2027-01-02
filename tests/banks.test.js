import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {district} from '../shared/streets.js'
import {shopPoint} from '../shared/shops.js'
import {copper} from '../shared/purse.js'
import {give,pay} from '../server/goods.js'
import {books} from '../server/shops.js'
import {banks} from '../shared/banking.js'

function fixture(){
 const sounds=[],world=new World(null,e=>{if(e.type==='pouch')sounds.push(e)})
 world.w.time=620
 const p=world.add('one','Rowan'),q=world.add('two','Iris')
 function visit(id,kind='bank'){
  const d=district(world.atlas,world.atlas.ports.find(o=>o.id===id))
  const l=d.shops.find(o=>o.shop.kind===kind),s=l.shop,c=s.counters[0]
  const at=shopPoint(l,c.x,c.z+1.48)
  for(const guest of [p,q]){
   guest.district=id
   guest.travel={...d.world(at.x,at.z),y:l.y,yaw:d.yaw-l.a,pitch:0,steps:0}
  }
  const send=(op,k,extra={},player=p)=>world.action(player,{type:'shop',op,id:s.id,role:c.role,k,...extra})
  return {send,book:books(world.w,s)}
 }
 return {p,q,world,sounds,visit}
}
for(const [k,value,trust] of [['coinPouch',5,1],['pursePouch',25,3],['captainPouch',120,7]])test(k+' · open that square once, or give the seal intact',()=>{
 const {p,world,sounds,visit}=fixture(),start=copper(p.gold)
 give(p,{[k]:1})
 world.snap()
 const cell=p.lay.findIndex(o=>o?.[0]===k)
 assert.ok(cell>=0)
 const open=cell=>world.action(p,{type:'goods',op:'unseal',key:k,cell})
 open(cell+1)
 assert.equal(p.goods[k],1)
 open(cell);open(cell)
 assert.equal(copper(p.gold),start+100*value)
 assert.equal(p.goods[k],0)
 const {send}=visit('crown','general')
 give(p,{[k]:2})
 const total=()=>Object.values(p.standing||{}).reduce((a,b)=>a+b,0),n=total()
 send('gift',k);send('gift',k)
 assert.equal(total(),n+trust)
 assert.equal(p.goods[k],1)
 assert.equal(copper(p.gold),start+value*100)
 assert.deepEqual(sounds.map(o=>[o.k,!!o.gift]),[[k,false],[k,true]])
 const after=new World(JSON.parse(JSON.stringify(world.save()))).people.one
 assert.deepEqual(after.pouchGifts,p.pouchGifts)
})
for(const id in banks)test(id+' · two players, one pan, no payment on a stale, distant or forged ticket',()=>{
 const {p,q,world,visit}=fixture(),{send,book}=visit(id)
 const start=copper(p.gold),other=copper(q.gold)
 give(p,{goldBar:2,silverBar:1});give(q,{goldBar:1})
 send('rob');send('sellBar','goldBar');send('redeem','goldBar',{quote:42})
 assert.ok(!book.alarm)
 assert.equal(copper(p.gold),start)
 send('weigh','goldBar')
 const {id:quote}=book.scale
 send('weigh','goldBar',{},q)
 send('redeem','goldBar',{quote},q)
 send('redeem','silverBar',{quote})
 assert.equal(copper(q.gold),other)
 assert.equal(q.goods.goldBar,1)
 const position=p.travel
 p.travel=null;send('redeem','goldBar',{quote});p.travel=position
 pay(p,{goldBar:2});send('redeem','goldBar',{quote})
 give(p,{goldBar:2})
 world.w.time+=41
 send('redeem','goldBar',{quote})
 send('weigh','goldBar')
 send('redeem','goldBar',{quote})
 assert.equal(p.goods.goldBar,2)
 assert.equal(copper(p.gold),start)
 const ticket={quote:book.scale.id}
 send('redeem','goldBar',ticket);send('redeem','goldBar',ticket)
 assert.equal(p.goods.goldBar,1)
 assert.equal(copper(p.gold),start+100000)
 send('weigh','silverBar')
 send('redeem','silverBar',{quote:book.scale.id})
 assert.equal(copper(p.gold),start+110000)
 assert.equal(p.goods.silverBar,0)
 world.w.time=1600
 send('weigh','goldBar')
 assert.ok(!book.scale)
})
test('the general store and the fence pay only what they have in the till',()=>{
 const {p,visit}=fixture()
 give(p,{goldBar:3})
 for(const [town,rate] of [['crown',750],['ash',500]]){
  const {send,book}=visit(town,'general')
  book.gold=rate/10
  const start=copper(p.gold)
  send('sellBar','goldBar');send('sellBar','goldBar')
  assert.equal(copper(p.gold),start+100*rate)
  assert.equal(book.gold,0)
 }
 assert.equal(p.goods.goldBar,1)
})

test('coin follows you, bars stay at the branch and the other player has neither',()=>{
 const {p,q,world,visit}=fixture()
 p.gold=10.001
 give(p,{goldBar:1,silverBar:1})
 const {send}=visit('crown')
 for(const lots of [Infinity,NaN,0,-1,5.5,10002,'500'])send('deposit','gold',{lots})
 assert.equal(p.gold,10.001)
 send('deposit','gold',{lots:1251})
 send('deposit','goldBar',{lots:1})
 send('deposit','silverBar',{lots:2})
 assert.equal(p.gold,8.75)
 assert.equal(p.goods.goldBar,0)
 assert.equal(p.goods.silverBar,1)
 send('withdraw','goldBar',{lots:1},q)
 assert.equal(q.goods.goldBar,0)
 const next=visit('elm').send
 next('withdraw','goldBar',{lots:1})
 next('withdraw','gold',{lots:1})
 assert.equal(p.goods.goldBar,0)
 assert.equal(p.gold,8.751)
 const copy=JSON.parse(JSON.stringify(world.save()))
 assert.equal(copy.people.one.bank.gold,1250)
 const reload=new World(copy),back=reload.add('one','Rowan')
 assert.equal(back.bank.gold,1.25)
 assert.equal(back.bank.boxes['crown.bank'].goldBar,1)
 visit('crown').send('withdraw','goldBar',{lots:1})
 assert.equal(p.goods.goldBar,1)
 assert.equal(p.bank.boxes['crown.bank'].goldBar,0)
})

test('pledges pay only fleet invoices, even with a full purse at an empty fund',()=>{
 const {p,world,visit}=fixture()
 const {send}=visit('crown')
 p.gold=100
 give(p,{goldBar:1,silverBar:1})
 send('donate','goldBar',{lots:1});send('donate','silverBar',{lots:1})
 send('donate','gold',{lots:1})
 assert.equal(p.fleetFund.gold,110.001)
 assert.equal(p.gold,99.999)
 send('withdraw','gold',{lots:100000})
 assert.equal(p.gold,99.999)
 assert.equal(p.goods.goldBar+p.goods.silverBar,0)
 const save=JSON.parse(JSON.stringify(world.save()))
 assert.equal(save.people.one.fleetFund.gold,110001)
 const back=new World(save),owner=back.people.one
 back.w.time+=240000
 back.add('one','Rowan')
 assert.equal(owner.fleetFund.gold,110.001)
 const s=p.ship
 const fleet=(op,role)=>world.action(p,{type:'fleet',op,role,i:0,uid:s.uid})
 fleet('hire','captain')
 assert.ok(s.officers.captain)
 assert.equal(p.fleetFund.gold,92.001)
 s.kits=0
 fleet('provision')
 assert.ok(s.kits)
 assert.equal(p.fleetFund.gold,87.001)
 fleet('provision')
 assert.equal(p.fleetFund.gold,87.001)
 p.fleetFund.gold=0
 s.kits=0
 fleet('provision');fleet('hire','bosun')
 assert.ok(!s.officers.bosun&&s.officers.captain)
 assert.equal(p.gold,99.999)
 assert.equal(s.kits,0)
 assert.equal(p.fleetFund.gold,0)
})

test('shipyard draws from the fund only after opening, with no purse fallback',async()=>{
 const {design,estimate,special}=await import('../shared/navy.js')
 const {navyAction}=await import('../server/navy.js')
 const {world,p}=fixture()
 p.gold=1000
 world.action(p,{type:'expedition',op:'yard'})
 const s=p.ship,d=design(s)
 d.fit.deck='pot'
 const cost=estimate(s,d).cost
 assert.ok(cost>0)
 const refit=()=>navyAction(world,p,{type:'navy',op:'refit',rev:p.ship.rev,design:d})
 p.fleetFund={gold:0}
 refit()
 assert.notEqual(s.fit.deck,'pot')
 p.fleetFund.gold=cost
 refit()
 assert.equal(s.fit.deck,'pot')
 assert.equal(p.fleetFund.gold,0)
 for(const k of special)s.mag[k]=0
 const load=()=>navyAction(world,p,{type:'navy',op:'shot',rev:s.rev,kind:'all'})
 load()
 assert.ok(special.every(k=>!s.mag[k]))
 p.fleetFund.gold=100
 load()
 assert.ok(p.fleetFund.gold<100&&special.some(k=>s.mag[k]))
 assert.equal(p.gold,1000)
})

test('a second storey takes the timber from the town and only the agreed fee from the fleet',async()=>{
 const {starts,buildStart}=await import('../server/starts.js')
 const {betterment}=await import('../shared/works.js')
 const game=buildStart(starts.get('raid'),[{key:'one',name:'Rowan'}])
 const p=game.people.one,v=game.w.province,h=v.holds[0],{stock}=v.hearths[h.id]
 const b=v.builds.find(o=>o.kind==='cabin')
 b.level=1;h.grade=3
 const {cost}=betterment(b),wood=stock.wood,gold=stock.gold
 const improve=()=>game.action(p,{type:'hold',hold:h.id,op:'improve',b:b.id,fund:true})
 p.fleetFund={gold:0}
 improve()
 assert.ok(!b.up)
 assert.equal(stock.wood,wood)
 p.fleetFund.gold=cost.gold
 improve();improve()
 assert.ok(b.up)
 assert.equal(stock.wood,wood-cost.wood)
 assert.equal(stock.gold,gold)
 assert.equal(p.fleetFund.gold,0)
})

test('review binds one bar, one branch, one player and one live offer',()=>{
 const {p,q,visit,world}=fixture()
 give(p,{goldBar:2,silverBar:1})
 give(q,{goldBar:1})
 const {send}=visit('crown'),venture='yard'
 send('consider','goldBar',{venture})
 const order={venture,quote:p.bank.offer.ticket}
 send('invest','goldBar',order,q)
 send('invest','silverBar',order)
 send('invest','goldBar',{...order,venture:'mill'})
 visit('elm').send('invest','goldBar',order)
 visit('crown')
 world.w.time+=61
 send('invest','goldBar',order)
 assert.equal(p.goods.goldBar,2)
 assert.equal(p.goods.silverBar,1)
 assert.equal(q.goods.goldBar,1)
 send('consider','goldBar',{venture})
 order.quote=p.bank.offer.ticket
 send('invest','goldBar',order)
 send('invest','goldBar',order)
 assert.equal(p.goods.goldBar,1)
 assert.equal(p.bank.positions.yard.age,0)
 assert.equal(p.bank.gold,0)
 assert.ok(!world.snap().players.find(o=>o.id===p.id).ventureDraws)
})
test('a standing lake, another player and a reload all wait for the investor',async()=>{
 const {tickVentures}=await import('../server/ventures.js')
 const {p,world,visit}=fixture()
 give(p,{silverBar:1})
 const {send}=visit('elm')
 send('consider','silverBar',{venture:'mill'})
 send('invest','silverBar',{venture:'mill',quote:p.bank.offer.ticket})
 tickVentures(world)
 world.still.add(p.id)
 tickVentures(world)
 world.remove(p)
 world.w.time+=240000
 for(let i=0;i<100;i++)tickVentures(world)
 assert.equal(p.bank.positions.mill.age,1)
 const copy=new World(JSON.parse(JSON.stringify(world.save())))
 copy.standing=true
 copy.tick()
 assert.equal(copy.people.one.bank.positions.mill.age,1)
 const back=copy.add('one','Rowan')
 assert.deepEqual(back.ventureDraws,p.ventureDraws)
 tickVentures(copy)
 assert.equal(back.bank.positions.mill.age,2)
})
test('both returns on every bar match the signed terms, including early mill coupons and a wet flour boat',async()=>{
 const {subscribe,tickVentures}=await import('../server/ventures.js')
 const {terms,ventures}=await import('../shared/ventures.js')
 const {lakeDay}=await import('../shared/season.js')
 for(const [id,v] of Object.entries(ventures))for(const k of ['silverBar','goldBar'])for(const win of [false,true]){
  const {world,p,visit}=fixture(),{send}=visit('saint')
  const t=terms(v,k),quote=++world.w.serial
  give(p,{[k]:1})
  assert.ok(subscribe(p,id,k,quote,win?(v.chance-1)/100:v.chance/100))
  const r=p.bank.positions[id],collect=()=>send('collect',k,{venture:id,quote})
  collect()
  assert.equal(p.bank.gold,0)
  if(id==='mill'){
   r.age=7*lakeDay-1
   tickVentures(world)
   collect();collect()
   assert.equal(copper(p.bank.gold),t.weekly*100)
  }
  r.age=v.days*lakeDay-1
  tickVentures(world)
  assert.equal(r.success,win)
  collect();collect()
  assert.equal(copper(p.bank.gold),100*(win?t.rich:t.wet))
  assert.equal(p.goods[k],0)
  assert.equal(p.bank.positions[id],undefined)
  assert.equal(p.bank.receipt.success,win)
 }
})

test('the bank, merchant and fence settle six forms of metal to the last copper',()=>{
 const {world,p,visit}=fixture()
 p.gold=.001
 for(const [id,kind,prices] of [
  ['crown','bank',[15000,2500,1000,100,100000,10000]],
  ['elm','general',[11250,1875,750,75,75000,7500]],
  ['ash','general',[7500,1250,500,50,50000,5000]]
 ]){
  const {send,book}=visit(id,kind)
  book.gold=240
  for(const [i,k] of ['goldOre','silverOre','goldPiece','silverPiece','goldBar','silverBar'].entries()){
   const bar=k.endsWith('Bar'),lots=bar?1:2
   assert.ok(give(p,{[k]:lots}))
   const before=copper(p.gold),till=copper(book.gold),net=prices[i]*lots
   if(!bar)send('sellMetal',k,{lots,price:999999})
   else if(kind==='bank'){
    send('weigh',k)
    send('redeem',k,{quote:book.scale.id})
   }else send('sellBar',k)
   assert.equal(copper(p.gold)-before,net,id+' '+k)
   assert.equal(till-copper(book.gold),kind==='bank'?0:net)
   assert.equal(p.goods[k],0)
  }
  const saved=JSON.parse(JSON.stringify(world.save())),restored=new World(saved)
  const key=id+'.'+kind
  assert.equal(saved.people.one.gold,copper(p.gold))
  assert.equal(saved.w.shops[key].gold,copper(book.gold))
  assert.equal(restored.people.one.gold,p.gold)
  assert.equal(restored.w.shops[key].gold,book.gold)
 }
})
test('a copper short, a forged price, a loose bar or a distant customer cannot cost either side',()=>{
 const {p,q,visit}=fixture()
 assert.ok(give(p,{silverPiece:2,goldOre:1,goldBar:1,coinPouch:1}))
 const start=copper(p.gold)
 const {send,book}=visit('crown','general')
 book.gold=.149
 for(const lots of [0,-1,1.1,'1',[],null,3,2,Number.MAX_SAFE_INTEGER])send('sellMetal','silverPiece',{lots})
 for(const k of ['gold','goldBar','coinPouch','__proto__',['silverPiece']])send('sellMetal',k,{lots:1})
 send('sellBar','silverPiece')
 send('sellMetal','silverPiece',{lots:1},q)
 assert.equal(copper(p.gold),start)
 assert.equal(copper(book.gold),149)
 assert.equal(p.goods.silverPiece,2)
 send('sellMetal','silverPiece',{lots:1,price:1})
 assert.equal(copper(book.gold),74)
 assert.equal(copper(p.gold),start+75)
 visit('crown','gun').send('sellMetal','goldOre',{lots:1})
 send('sellMetal','silverPiece',{lots:1})
 const b=visit('saint')
 for(const op of ['donate','deposit','sellBar','weigh'])b.send(op,'goldOre',{lots:1})
 b.send('sellMetal','goldBar',{lots:1})
 b.send('sellMetal','gold',{lots:1})
 assert.equal(p.goods.silverPiece,1)
 assert.equal(p.goods.goldOre,1)
 assert.equal(p.goods.goldBar,1)
 assert.equal(copper(p.gold),start+75)
 assert.ok(!b.book.scale)
})
