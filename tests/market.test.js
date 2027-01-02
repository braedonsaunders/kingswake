import test from 'node:test'
import assert from 'node:assert/strict'
import {wares,wareKeys,trades,role,costs,pays,afford,strike,push,board,news,word,tidy,remember,best,day,lot,sells} from '../shared/market.js'
import {shores,distanceKm} from '../shared/harbors.js'

const ids=Object.keys(trades),lake=(time=3000)=>({time,market:{}})
const dice=seed=>()=>{seed=Math.imul(seed^seed>>>15,seed|1);seed^=seed+Math.imul(seed^seed>>>7,seed|61);return ((seed^seed>>>14)>>>0)/2**32}

test('every harbour makes some things and wants others, and none has everything',()=>{
 assert.deepEqual(ids.sort(),Object.keys(shores).sort())
 for(const id of ids){
  const [m,n]=trades[id]
  assert.ok(m.length>=2&&m.length<=4&&n.length>=3&&n.length<=4,id)
  assert.equal(new Set([...m,...n]).size,m.length+n.length,id+' makes what it wants')
  for(const k of [...m,...n])assert.ok(wares[k],k)
 }
 for(const k of wareKeys){
  const suppliers=ids.filter(i=>role(i,k)==='makes')
  if(['mouldstone','wheelstone','concentrate','goldOre','silverOre'].includes(k))assert.deepEqual(suppliers,[],k)
  else assert.ok(suppliers.length>=2,k+' is made in too few places')
  assert.ok(ids.filter(i=>role(i,k)==='wants').length>=3,k+' is wanted in too few places')
 }
})
test('from every harbour a starting boat has a trip that pays, and not too far',()=>{
 const w=lake()
 for(const id of ids){
  const trips=trades[id][0].flatMap(k=>ids.filter(to=>to!==id).map(to=>({k,to,km:distanceKm(id,to),gain:pays(w,to,k,200)-costs(w,id,k,200)})))
  const near=trips.filter(t=>t.km<22).sort((a,b)=>b.gain-a.gain)[0]
  assert.ok(near?.gain>=25,id+' '+JSON.stringify(near))
 }
})
test('somebody who has just come ashore can sell the first two fish they catch',()=>{
 assert.ok(pays(lake(),'west','fish',2)>=1)
 assert.ok(pays(lake(),'west','stone',4)>=1)
})
test('nobody grows rich by trading in one place, whatever they do and however long they wait',()=>{
 for(let seed=1;seed<=60;seed++){
  const r=dice(seed*7919),w=lake(r()*90000),id=ids[Math.floor(r()*ids.length)]
  let gold=4000;const hold={},start=gold
  for(let i=0;i<120;i++){
   const k=wareKeys[Math.floor(r()*wareKeys.length)],n=1+Math.floor(r()*600)
   if(r()<.25)w.time+=r()*day*2
   if(r()<.5){const c=costs(w,id,k,n);if(c&&c<=gold){assert.equal(strike(w,id,k,n,1),c);gold-=c;hold[k]=(hold[k]||0)+n}}
   else if(hold[k]>=n){const c=pays(w,id,k,n);if(c){assert.equal(strike(w,id,k,n,-1),c);gold+=c;hold[k]-=n}}
  }
  for(const k in hold)while(hold[k]>0){const n=Math.min(hold[k],100);gold+=strike(w,id,k,n,-1)||0;hold[k]-=n}
  assert.ok(gold<=start,'seed '+seed+' made '+(gold-start)+' at '+id)
 }
})
test('splitting a sale into small pieces never pays better than one',()=>{
 for(const id of ids)for(const k of wareKeys){
  const a=lake(),b=lake();let parts=0
  for(let i=0;i<8;i++)parts+=strike(a,id,k,50,-1)||0
  assert.ok(parts<=pays(b,id,k,400),id+' '+k)
 }
})
test('a second load pays less, and a day later the price has settled',()=>{
 const w=lake(),a=strike(w,'cairn','furs',800,-1),b=pays(w,'cairn','furs',800)
 assert.ok(b<a*.93,a+' then '+b)
 w.time+=day*1.5
 assert.ok(Math.abs(push(w,'cairn','furs'))<.04)
 w.time+=day*3;tidy(w);assert.deepEqual(w.market,{})
})
test('a purse buys exactly as much as it can pay for',()=>{
 const w=lake()
 for(const id of ids)for(const k of wareKeys)for(const gold of [0,1,3,17,240]){
  const n=afford(w,id,k,gold)
  if(!sells(id,k)){assert.equal(n,0);continue}
  if(n)assert.ok(costs(w,id,k,n)<=gold)
  assert.ok(costs(w,id,k,n+1)>gold,id+' '+k+' '+gold)
 }
})
test('nonsense is refused and changes nothing',()=>{
 const w=lake()
 for(const [id,k,n] of [['west','gold',5],['nowhere','wood',5],['west','wood',-3],['west','wood',1.5],['west','wood',NaN],['west','wood',1e9],['west','__proto__',5]]){
  assert.ok(!strike(w,id,k,n,1));assert.ok(!strike(w,id,k,n,-1))
 }
 assert.ok(!strike(w,'west','furs',10,1),'Still Water has no furs to sell')
 assert.deepEqual(w.market,{})
})
test('the news is the same for everybody, lasts a day and is worth sailing for',()=>{
 const a=news(5000);assert.deepEqual(news(5000),a);assert.ok(a.ends>5000)
 const seen=new Set();for(let d=0;d<400;d++){const n=news(d*day);assert.notEqual(n.short.id,n.glut.id);assert.equal(role(n.short.id,n.short.k),'wants');assert.equal(role(n.glut.id,n.glut.k),'makes');seen.add(n.short.id)}
 assert.equal(seen.size,19)
 assert.ok(board(lake(5000),a.short.id).find(r=>r.k===a.short.k).news==='short')
 for(const s of word(5000))assert.match(s,/until morning\.$/)
})
test('a player remembers what was paid where they have been',()=>{
 const w=lake(),p={};assert.equal(best(p,'furs'),null)
 remember(p,w,'west');remember(p,w,'cairn')
 assert.equal(best(p,'furs').id,'cairn');assert.equal(best(p,'furs','cairn').id,'west')
 assert.equal(best(p,'furs').pays,pays(w,'cairn','furs',lot))
 assert.ok(JSON.stringify(p).length<260+6*45)
})
// ---- Over the counter -------------------------------------------------------
const counterOf=async()=>{
 const [{marketAction},{newPockets,emptyGoods},{loadOf,cargoKeys,holdLimit}]=await Promise.all([import('../server/market.js'),import('../server/goods.js'),import('../shared/goods.js')])
 const said=[],w={time:3000,province:{holds:[],builds:[],hearths:{}}},world={w,msg:(t,s,to)=>said.push([to,t]),people:{},active:new Map()}
 const make=(id,hull='swift')=>({id,name:id,hp:100,district:'west',travel:{x:-21132,z:380},...newPockets(),ship:{name:'Swift',hull,fit:{},port:'west',active:false,goods:emptyGoods()}})
 return {marketAction,world,w,said,make,loadOf,cargoKeys,holdLimit}
}
test('the pack holds all market wares, crafted supplies and untraded staves, pouches, old coins, bars and contraband',async()=>{
 const {supplies}=await import('../shared/kit.js')
 const {cargoKeys}=await counterOf()
 assert.deepEqual([...cargoKeys].sort(),[...wareKeys,...Object.keys(supplies),'stave','coinPouch','pursePouch','captainPouch','goldPiece','silverPiece','silverBar','goldBar','redWax','nightGlass'].sort())
})
test('a purchase goes into the ship at the pier first, and only what fits is sold',async()=>{
 const {marketAction,world,said,make,loadOf,holdLimit}=await counterOf(),p=make('ann'),n=holdLimit(p.ship)+10;p.gold=5000
 marketAction(world,p,{op:'buy',k:'cloth',n})
 const room=holdLimit(p.ship);assert.equal(p.ship.goods.cloth,room);assert.equal(p.goods.cloth,n-room);assert.equal(p.gold,5000-costs({time:3000},'west','cloth',n))
 const gold=p.gold;marketAction(world,p,{op:'buy',k:'cloth',n:900})
 assert.equal(p.gold,gold);assert.match(said.at(-1)[1],/^You have room for \d+ more\.$/)
 p.ship.port='oak';marketAction(world,p,{op:'sell',k:'cloth',n});assert.match(said.at(-1)[1],/^You do not have \d+ cloth\.$/)
 marketAction(world,p,{op:'sell',k:'cloth',n:n-room});assert.equal(p.goods.cloth,0);assert.ok(p.gold>gold);assert.equal(loadOf(p.ship.goods),room)
})
test('a thousand trades by two people make and lose nothing but what was agreed',async()=>{
 const {marketAction,world,w,said,make}=await counterOf(),r=dice(77)
 const people=[make('ann'),make('bob','trader')];for(const p of people)p.gold=900
 let deals=0
 for(let i=0;i<1000;i++){
  const p=people[i%2],all=k=>p.goods[k]+p.ship.goods[k],k=wareKeys[Math.floor(r()*10)],n=[1,10,1+Math.floor(r()*50)][Math.floor(r()*3)],op=r()<.55?'buy':'sell'
  if(r()<.1){p.district=ids[Math.floor(r()*ids.length)];if(r()<.8)p.ship.port=p.district}
  if(r()<.2)w.time+=r()*900
  const was={k:p.ship.port===p.district?all(k):p.goods[k],gold:p.gold,all:Object.fromEntries(wareKeys.map(x=>[x,all(x)]))},due=op==='buy'?costs(w,p.district,k,n,p):pays(w,p.district,k,n,p),lines=said.length
  marketAction(world,p,{op,k,n})
  const moved=all(k)-was.all[k]
  if(moved){deals++;assert.equal(moved,op==='buy'?n:-n);assert.equal(p.gold-was.gold,op==='buy'?-due:due)}
  else assert.equal(p.gold,was.gold)
  for(const x of wareKeys)if(x!==k)assert.equal(all(x),was.all[x])
  assert.ok(said.length>lines,'an answer every time');assert.ok(p.gold>=0&&wareKeys.every(x=>p.goods[x]>=0&&p.ship.goods[x]>=0))
 }
 assert.ok(deals>150,deals+' deals')
})
test('the counter refuses what no honest screen would send',async()=>{
 const {marketAction,world,w,make}=await counterOf(),p=make('eve');p.gold=100
 const was=JSON.stringify(p)
 for(const a of [{op:'buy',k:'oil',n:1},{op:'sell',k:'stew',n:1},{op:'buy',k:'__proto__',n:1},{op:'buy',k:'gold',n:1},{op:'sell',k:'food',n:-4},{op:'buy',k:'wood',n:'10'},{op:'buy',k:'wood',n:1e12},{op:'steal',k:'wood',n:1},{},{op:'sell',k:['food'],n:1}])marketAction(world,p,a)
 assert.equal(JSON.stringify(p),was)
 p.district=null;marketAction(world,p,{op:'sell',k:'food',n:4});p.district='west';p.hp=0;marketAction(world,p,{op:'sell',k:'food',n:4})
 assert.equal(JSON.stringify({...p,district:'west',hp:100}),was);assert.ok(!w.market)
})

import {harbourNotes,manifest,marketBoard} from '../shared/market.js'
test('Ports quotes come from the last visit, with both outbound and returning cargo in the chart label',()=>{
 const p={},w=lake(5100)
 assert.equal(harbourNotes(p,'west'),null)
 remember(p,w,'west')
 const seen=harbourNotes(p,'west')
 assert.equal(seen.offers.find(o=>o.k==='wood').n,costs(w,'west','wood',100))
 assert.equal(seen.buys.find(o=>o.k==='fish').n,pays(w,'west','fish',100))
 strike(w,'west','wood',400,1)
 assert.deepEqual(harbourNotes(p,'west'),seen)
 assert.equal(manifest({load:{k:'wood',n:17},got:{k:'fish',n:4}}),'17 timber · 4 fish')
 assert.equal(manifest({got:{k:'folk',n:1}}),'1 passenger')
 assert.equal(manifest({}),'Empty')
})

test('marketBoard lists owned saleable stacks first with actual crown payouts before the regional list',()=>{
 const w=lake(3000),p={goods:{wood:15,furs:25,fish:6}},ship={goods:{fish:14}}
 const b=marketBoard(w,p,'west',ship)
 assert.deepEqual(b.owned.map(r=>r.k),['furs','fish','wood'])
 assert.equal(b.owned[0].have,25)
 assert.equal(b.owned[0].payout,pays(w,'west','furs',25))
 assert.equal(b.owned[1].have,20)
 assert.equal(b.owned[1].payout,pays(w,'west','fish',20))
 assert.equal(b.owned[2].have,15)
 assert.equal(b.owned[2].payout,pays(w,'west','wood',15))
 assert(b.makes.some(r=>r.k==='wood')&&b.wants.some(r=>r.k==='fish'))
 assert.equal(marketBoard(w,{goods:{}},'west',null).owned.length,0)
})

test('older price books still line up and new finds keep their own quotes',()=>{
 const p={},w=lake(),id='bell',old=wareKeys.slice(0,wareKeys.indexOf('heartwood'))
 const quote=n=>n<1296?n.toString(36).padStart(2,'0'):'!'+n.toString(36)+'.'
 const columns=old.slice()
 columns.splice(columns.indexOf('ammo')+1,0,null)
 p.prices={[id]:'~1.'+columns.map(k=>k?quote(pays(w,id,k,lot,p)):'00').join('')}
 for(const k of old)assert.equal(best(p,k).pays,pays(w,id,k,lot,p),k)
 assert.equal(best(p,'heartwood'),null)
 remember(p,w,id)
 for(const k of wareKeys)assert.equal(best(p,k).pays,pays(w,id,k,lot,p),k)
})
