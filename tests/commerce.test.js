// Two settlements on real shorelines, three landing places apiece. For the
// accounting checks advance just the boats so that no other industry runs.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {paths} from '../server/prepare.js'
import {found,hearths,tickHolds} from '../server/holds.js'
import {keeping} from '../server/homecoming.js'
import {store,give} from '../server/goods.js'
import {landings,loadBarrow,castOff,tickLines,cargoFor} from '../server/routes.js'
import {runs,vesselOf,whereBarge} from '../shared/barges.js'
import {boatById} from '../shared/traffic.js'
import {townId,load,barrow,setPrice,spare,asksFor,givesFor,purseLeft} from '../shared/routes.js'
import {wareKeys,wares,push,costs,pays} from '../shared/market.js'
import {cargoKeys,burden} from '../shared/goods.js'
import {moorage,berthOf} from '../shared/works.js'
import {newcomer,DAY,buildsOf,holdError,soilAt} from '../shared/holds.js'

const locations=[
 [-19100,2354,[[-19040,2298,2],[-19144,2306,2],[-19110,2314,2]]],
 [-18321,2187,[[-18231,2121,2],[-18285,2087,2],[-18223,2165,1]]]
]
const keys=[...cargoKeys,'gold']
function lake(saved){
 const heard=[],world=new World(saved,m=>{if(m.type==='hold'&&m.op==='line'||m.type==='notice')heard.push(m)})
 const w=world.w,v=w.province
 const crew=['Ash','Elm'].map(name=>world.add(name.toLowerCase(),name))
 if(!saved)w.time=300
 const towns=crew.map((p,j)=>{
  const [x,z,docks]=locations[j]
  const build=(kind,x,z,r=0)=>{
   const b={x,z,y:world.atlas.height(x,z),r,kind,owner:p.id,id:++w.serial,done:true,paid:{},cost:{},count:1,total:1}
   v.builds.push(b);return b
  }
  const h=saved?v.holds[j]:found(world,p,build('camp',x,z)),d=v.hearths[h.id]
  const near=()=>buildsOf(v,h,world.atlas)
  if(!saved){
   h.grade=5;d.next=1e9;h.born=w.time
   build('store',x+12,z);build('market',x-8,z)
   for(const args of docks){
    const b=build('wharf',...args),site=moorage(b,world.atlas)
    assert.ok(!site.error);Object.assign(b,site)
   }
   for(const b of near())for(let n=b.kind==='wharf'?2:b.kind==='market'?1:0;n;n--){
    const q=newcomer(++w.serial,d.folk)
    d.folk.push({...q,x:h.x+2,z:h.z+1,a:'idle',at:w.time,j:b.id})
   }
   d.stock.gold=3000
   for(const k of wareKeys){
    d.stock[k]=320
    setPrice(d,k,{sell:wares[k].base,buy:wares[k].base*.7,to:500})
   }
   give(p,{wood:32,food:20,cloth:24,gold:800})
  }
  const wharves=near().filter(b=>b.kind==='wharf'),stall=near().find(b=>b.kind==='market')
  const c={h,d,near,p,wharves,stall}
  landings(world,c,true)
  return c
 })
 function visit(p,t){
  p.district=''
  p.travel={x:t.stall.x,z:t.stall.z+1,y:t.stall.y,steps:0,pitch:0,yaw:0}
 }
 const act=(c,op,data,p=c.p)=>world.action(p,{type:'hold',hold:c.h.id,op,...data})
 const trade=(p,t,op,k,n)=>world.action(p,{type:'market',hold:t.h.id,op,k,n})
 const route=(c,to,send='wood',bring='gold',b=c.wharves[0])=>{
  act(c,'route',{to:typeof to==='string'?to:townId(to.h),b:b.id,send,bring})
  return c.d.lines[b.id]
 }
 function sail(c,b=c.wharves[0],count=load){
  const l=c.d.lines[b.id],q=c.d.folk.find(o=>o.j===b.id)
  for(let i=0;i<count;i+=barrow)if(!loadBarrow(world,c,b,l,cargoFor(world,c,l)))break
  return castOff(world,c,b,l,q)
 }
 function advance(seconds){
  w.time+=seconds
  for(const c of towns)tickLines(world,c,w.time)
 }
 function totals(){
  const sum=Object.fromEntries(keys.map(k=>[k,0]))
  const add=o=>{for(const k of keys){assert.ok((o[k]||0)>=0);sum[k]+=o[k]||0}}
  for(const {p,d} of towns){
   add(p.goods);add(p.ship.goods);add(p.held);add({gold:p.gold});add(d.stock)
   for(const l of Object.values(d.lines)){
    sum.gold+=l.gold
    for(const s of [l.load,l.got])if(s)sum[s.k]+=s.n
    assert.ok((l.load?.n||0)+(l.got?.n||0)<=load)
   }
   assert.ok(burden(p).weight<=400)
  }
  return sum
 }
 return {world,w,v,towns,heard,act,trade,route,sail,visit,advance,totals}
}

test('only managers set production, prices, routes and reserves. The stall checks its trader, range, purse and storage',()=>{
 const {towns:[a,b],v,world,act,visit,trade,totals}=lake(),p=b.p,d=a.d
 for(const k of wareKeys){
  act(a,'keep',{k,n:150},p);assert.equal(d.keep?.[k],undefined)
  act(a,'keep',{k,n:151});assert.equal(d.keep[k],151)
 }
 const before=totals()
 act(a,'price',{k:'wood',buy:7,sell:30,to:400},p)
 assert.notEqual(d.board.wood.sell,30)
 act(a,'price',{k:'wood',buy:7,sell:30,to:400})
 act(a,'route',{b:a.wharves[0].id,to:'west',send:'none',bring:'cloth'},p)
 assert.equal(d.lines[a.wharves[0].id].to,'')
 act(a,'price',{k:'wood',sell:5});assert.equal(d.board.wood.sell,30)
 visit(p,a);p.travel.y+=6
 const buy=()=>trade(p,a,'buy','wood',10)
 buy();assert.equal(p.goods.wood,32)
 visit(p,a)
 const trader=d.folk.find(o=>o.j===a.stall.id)
 trader.j=0;buy();assert.equal(p.goods.wood,32)
 trader.j=a.stall.id;buy();assert.equal(p.goods.wood,42);assert.equal(p.gold,797)
 trade(p,a,'sell','wood',20)
 assert.equal(p.goods.wood,22);assert.equal(p.gold,798)
 act(a,'keep',{k:'wood',n:d.stock.wood});buy();assert.equal(p.goods.wood,22)
 d.stock.gold=purseLeft;trade(p,a,'sell','wood',20)
 assert.equal(p.goods.wood,22);d.stock.gold=3002
 visit(a.p,a);trade(a.p,a,'buy','cloth',5)
 assert.equal(a.p.goods.cloth,29)
 const pier={...a.wharves[0],kind:'harbour',id:++world.w.serial}
 v.builds.push(pier);p.ship.port='own.'+pier.id
 trade(p,a,'buy','cloth',10)
 assert.equal(p.ship.goods.cloth,10)
 assert.deepEqual(totals(),before)
})

test('two thousand orders across two boards, six barges and two purses balance through a restart at sea',()=>{
 let game=lake(),seed=72457,trips=0,trades=0
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/2**32*n)}
 const before=game.totals()
 for(let i=0;i<2000;i++){
  const {towns,act,trade,route,visit,sail,advance}=game,j=rand(2),c=towns[j],t=towns[1-j],b=c.wharves[rand(3)]
  const k=wareKeys[rand(wareKeys.length)],n=1+rand(12),base=wares[k].base,p=t.p,old=p.gold
  visit(p,c)
  switch(rand(8)){
   case 0:act(c,'price',{k,buy:base*.65,sell:base*(1+rand(4)),to:280+rand(310)});break
   case 1:act(c,'keep',{k,n:rand(140)});break
   case 2:case 3:trade(p,c,rand(2)?'buy':'sell',k,n);if(old!==p.gold)trades++;break
   case 4:route(c,t,k,rand(3)?wareKeys[rand(wareKeys.length)]:'gold',b);break
   case 5:route(c,t,rand(2)?'best':'none',k,b);break
   case 6:if(sail(c,b,(1+rand(5))*barrow))trips++;break
   case 7:advance(80+rand(240));break
  }
  if(i===999){
   advance(500)
   const home=towns.find(o=>o.wharves.some(z=>!o.d.lines[z.id].at)),dock=home.wharves.find(z=>!home.d.lines[z.id].at)
   const live=route(home,towns.find(o=>o!==home),'none','wood',dock)
   assert.ok(sail(home,dock));advance(5)
   assert.ok(live.at)
   game=lake(JSON.parse(JSON.stringify(game.world.save())))
   assert.equal(game.v.hearths[home.h.id].lines[dock.id].at,live.at)
  }
  assert.deepEqual(game.totals(),before,'after action '+i)
 }
 assert.ok(trades>50&&trips>25,[trades,trips].join(', '))
})

test('a queued route waits for a full store. Refused cargo and a revoked shared route both come home',()=>{
 const g=lake(),{towns:[a,b],route,sail,advance,world,totals}=g
 const id=a.wharves[0].id
 b.d.board.wood.to=b.d.stock.wood+35
 const l=route(a,b,'wood','cloth'),before=totals()
 assert.ok(sail(a));route(a,b,'stone','gold')
 assert.equal(hearths(world)[a.h.id].lines[id].next.send,'stone')
 const origin=a.d.stock.gold
 advance(runs(l).out+1)
 assert.equal(l.load.n,65);assert.equal(l.got.n,35)
 assert.equal(a.d.stock.gold,origin+givesFor(b.d,'wood',35)-asksFor(b.d,'cloth',35))
 assert.deepEqual(totals(),before)
 const old=a.d.stock.cloth;a.d.stock.cloth=592
 advance(runs(l).home+60)
 assert.equal(l.got.n,27);assert.equal(l.load,null);assert.equal(a.d.stock.cloth,600)
 a.d.stock.cloth=old+8;advance(2)
 assert.equal(a.d.lines[id].send,'stone');assert.deepEqual(totals(),before)
 b.h.with=[a.p.name]
 const r=route(a,b,'wood','cloth')
 assert.ok(r.free&&sail(a));b.h.with=[]
 advance(2);advance(runs(r).all);advance(2)
 assert.equal(a.d.lines[id].to,'')
 assert.equal(a.d.log.filter(o=>o[1].includes('stopped trading')).length,1)
 assert.deepEqual(totals(),before)
 b.h.with=[a.p.name]
 const next=route(a,b,'wood','cloth'),gold=a.d.stock.gold,stock=b.d.stock.wood
 assert.ok(sail(a));advance(runs(next).all+1)
 assert.equal(a.d.stock.gold,gold);assert.equal(b.d.stock.wood,stock+100)
 assert.deepEqual(totals(),before)
})

test('a harbour sale and purchase move the same prices as a player at its counter',()=>{
 const {w,towns:[a],route,sail,advance}=lake()
 const l=route(a,'elm','tools','cloth'),was=a.d.stock.gold
 assert.ok(sail(a))
 const price=pays(w,'elm','tools',100),cost=costs(w,'elm','cloth',100)
 advance(runs(l).out+.1)
 assert.ok(push(w,'elm','tools')<0);assert.ok(push(w,'elm','cloth')>0)
 assert.equal(l.got.n,100)
 advance(runs(l).all)
 assert.equal(a.d.stock.gold,was+price-cost)
})

test('six independent barges sail at once and each uses her own berth and crew',async t=>{
 // Another lake first, so the ticks below are the work and not node compiling it.
 const early=lake();for(const c of early.towns)for(const b of c.wharves)early.route(c,early.towns.find(t=>t!==c),'ore','grain',b)
 for(let i=0;i<1500;i++){early.w.time=Math.round((early.w.time+.1)*10)/10;tickHolds(early.world)}
 const {world,w,v,towns,route,sail}=lake()
 // As on the server: ways are looked for between the ticks, a millisecond at a time.
 world.paths=paths(world)
 const ids=new Set(),lines=[]
 for(const c of towns){
  const other=towns.find(t=>t!==c)
  assert.equal(holdError(v,world.atlas,{kind:'wharf',x:c.h.x,z:c.h.z}), '')
  c.h.grade=3;assert.match(holdError(v,world.atlas,{kind:'wharf',x:c.h.x,z:c.h.z}), /3 barge/)
  for(const b of c.wharves){
   const l=route(c,other,'ore','grain',b)
   assert.ok(sail(c,b,40));lines.push(l)
   assert.equal(c.d.folk.find(q=>q.id===l.who).j,b.id)
   const vessel=vesselOf(b.id,l)
   ids.add(vessel.id);assert.ok(boatById(world.atlas,vessel.id))
   const pos=whereBarge(l,w.time+runs(l).out)
   assert.ok(other.wharves.some(j=>Math.hypot(berthOf(j).x-pos.x,berthOf(j).z-pos.z)<.2))
  }
  assert.equal(new Set(Object.values(c.d.lines).map(l=>l.name)).size,3)
 }
 assert.equal(ids.size,6)
 let worst=0,when=0
 for(let i=0;i<4000;i++){
  w.time=Math.round((w.time+.1)*10)/10
  // The work itself, whatever else this machine is doing at the time.
  const start=process.cpuUsage()
  tickHolds(world)
  const own=process.cpuUsage(start),took=(own.user+own.system)/1000;if(took>worst){worst=took;when=i}
  for(let k=0;k<60;k++)await new Promise(setImmediate)
 }
 assert.ok(lines.every(l=>l.n>=1))
 t.diagnostic('Six barges, 4,000 settlement ticks, worst '+worst.toFixed(2)+' ms at '+when)
 assert.ok(worst<100,'exceeded the 100 ms simulation tick')
})

test('ten unattended days preserve all goods and crowns that belonged to each town when players left',()=>{
 const {world,w,towns,route}=lake()
 for(const c of towns){
  for(const b of c.wharves)route(c,'elm','wood','cloth',b)
  world.remove(c.p)
 }
 world.alone=true;keeping(world)
 const baseline=towns.map(c=>({...c.d.stock}))
 for(const c of towns){
  give(store(w,c.h),{wood:130})
  assert.equal(spare(c.d,'wood'),130)
 }
 for(let i=0;i<10*DAY*10;i++){
  w.time=Math.round((w.time+.1)*10)/10;tickHolds(world)
  if(i%10===0)for(const [j,c] of towns.entries())for(const k of keys)assert.ok(c.d.stock[k]>=baseline[j][k],k+' at '+i)
 }
 assert.ok(towns.some(c=>Object.values(c.d.lines).some(l=>l.n>0)))
})

test('workers tap living maples, salt fish, reap grain and make tools from spare iron and wood',()=>{
 const world=new World(),{w}=world,v=w.province,p=world.add('ash','Ash'),other=world.add('elm','Elm')
 const build=(kind,i,j)=>{
  // A dry bench with a walk to the sugar bush and room for the fishery.
  const x=-21166+i,z=-330+j,b={kind,x,z,r:0,y:world.atlas.height(x,z),id:++w.serial,owner:p.id,done:true,paid:{},cost:{},count:1,total:1}
  v.builds.push(b);return b
 }
 w.time=2340
 const h=found(world,p,build('camp',0,0)),d=v.hearths[h.id]
 h.grade=5;d.next=1e9;d.raidAt=1e9 // Nobody comes to steal the iron today.
 Object.assign(d.stock,{wood:100,ore:90,food:75})
 const make=(u,b,k)=>world.action(u,{type:'hold',op:'makes',hold:h.id,b:b.id,k})
 const shops=[['woodyard','sugar',-12,0],['fishery','fish',0,-24],['garden','grain',12,0],['smithy','tools',0,12]]
 for(const [kind,k,i,j] of shops){
  const b=build(kind,i,j)
  const q=newcomer(++w.serial,d.folk);d.folk.push({...q,j:b.id,x:h.x+2,z:h.z+2,a:'idle',at:w.time})
  make(other,b,k);assert.equal(b.makes,undefined)
  make(p,b,k);assert.equal(b.makes,k)
  make(p,b,'cloth');assert.equal(b.makes,k)
 }
 let i=60,j=0;for(let k=0;k<4000&&soilAt(world.atlas,-21166+i,-330+j).yield>=.9;k++){i=(40+k*.1)*Math.cos(k*2.4);j=(40+k*.1)*Math.sin(k*2.4)}
 const poor=build('garden',i,j)
 make(p,poor,'grain');assert.equal(poor.makes,undefined)
 for(let i=0;i<13800;i++){w.time=Math.round((w.time+.1)*10)/10;tickHolds(world)}
 for(const [,k] of shops)assert.ok(d.stock[k]>0,k+' was never made')
 assert.equal(d.stock.sugar%2,0);assert.equal(d.stock.fish%2,0)
 assert.ok(Object.keys(d.tapped).every(k=>!v.felled[k]))
 assert.ok(d.stock.tools>=27&&d.stock.tools<=48,'tools '+d.stock.tools)
 assert.equal(d.stock.ore+d.stock.tools,90)
})

test('an empty boat waits for both a seller and enough money, or a shared surplus',()=>{
 const {towns:[a,b],route,sail,advance,totals}=lake()
 const l=route(a,b,'none','tools')
 b.d.stock.tools=0;assert.equal(sail(a),false)
 b.d.stock.tools=80;a.d.stock.gold=purseLeft;assert.equal(sail(a),false)
 a.d.stock.gold+=100
 const before=totals()
 assert.ok(sail(a));advance(runs(l).all+1)
 assert.ok(a.d.stock.tools>320)
 assert.deepEqual(totals(),before)
 b.h.with=[a.p.name];route(a,b,'none','tools')
 b.d.stock.tools=0;assert.equal(sail(a),false)
 b.d.stock.tools=100;a.d.stock.gold=0;assert.ok(sail(a))
})

test('a second player buys highborne steel by barge and makes a tier eleven blade from the delivery',()=>{
 const {world,w,v,towns:[a,b],act,route,sail,advance,totals}=lake()
 const {p,h,d}=b,send=a.d.stock
 Object.assign(send,{metal11:8});d.stock.metal11=0;d.stock.wood11=1;p.goods.wood11=0
 act(a,'keep',{k:'metal11',n:3})
 act(b,'price',{k:'metal11',buy:1200,sell:1400,to:5})
 const line=route(a,b,'metal11'),before=totals(),gold=d.stock.gold
 assert.ok(sail(a));assert.equal(send.metal11,3)
 advance(runs(line).all+1)
 assert.equal(line.receipt?.n,5);assert.equal(line.receipt.gross,60)
 assert.equal(d.stock.gold,gold-60);assert.equal(d.stock.metal11,5)
 assert.deepEqual(totals(),before)
 const x=h.x+15,z=h.z+12,y=world.atlas.height(x,z)
 const bench={id:++w.serial,kind:'bench',x,z:z+1,r:0}
 const base={id:++w.serial,owner:p.id,kind:'deck',done:true,x,y,z,r:0,furniture:[bench]}
 v.builds.push(base);w.workshop.known.master=true
 const improve=q=>{
  q.gear.steel=10;q.travel={x,y,z,yaw:0,pitch:0,steps:0}
  world.action(q,{type:'workshop',op:'craft',kind:'sword',base:base.id,id:bench.id})
 }
 improve(a.p)
 assert.equal(a.p.gear.steel,10,'the shipper cannot spend another town’s order')
 improve(p)
 assert.equal(p.gear.steel,11)
 assert.equal(d.stock.metal11,4);assert.equal(p.goods.metal11,0)
 assert.equal(totals().wood11,before.wood11-1)
})
