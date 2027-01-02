import test from 'node:test'
import assert from 'node:assert/strict'
import {wares,wareKeys,trades,pays,sells} from '../shared/market.js'
import {load,barrow,berths,spare,bestLoad,reckon,routeError,townId,fetchable,priceOf,setPrice,bounds,asksFor,givesFor,forSale,wantedNow,passing,makes,makeError,madeAt,purseLeft} from '../shared/routes.js'
import {grades} from '../shared/holds.js'
const store=o=>({stock:{gold:0,...Object.fromEntries(wareKeys.map(k=>[k,0])),...o}}),lake=(time=3000)=>({time,market:{}})

test('a barge carries whole barrows, and a bigger town has more of them',()=>{
 assert.equal(load%barrow,0);for(let i=1;i<grades.length;i++)assert.ok(berths(i)>=berths(i-1)&&berths(i)>0);assert.equal(berths(0),0)
})
test('what a town keeps is never sent away, and people eat first',()=>{
 const d=store({wood:55,food:60});assert.equal(spare(d,'wood'),15);d.keep={wood:0};assert.equal(spare(d,'wood'),55);assert.equal(spare(d,'food',10),0);assert.equal(spare(d,'food',2),24);assert.equal(spare(d,'tools'),0)
})
test('left to themselves they take what pays best, and it always earns something',()=>{
 for(const id of Object.keys(trades)){
  const w=lake(),d=store(Object.fromEntries(wareKeys.map(k=>[k,300]))),k=bestLoad(w,d,id);assert.ok(k)
  for(const o of wareKeys)assert.ok(pays(w,id,k,load)>=pays(w,id,o,load),id+' '+k+' '+o)
  const r=reckon(w,d,{to:id,send:'best',bring:'gold'});assert.equal(r.k,k);assert.equal(r.n,load);assert.ok(r.gold>0)
  for(const b of fetchable(id)){assert.ok(sells(id,b));const q=reckon(w,d,{to:id,send:'best',bring:b});assert.ok(q.back>0&&q.back<=load);assert.ok(q.cost<=q.got+d.stock.gold);assert.equal(q.gold,q.got-q.cost)}
 }
 assert.equal(bestLoad(lake(),store({wood:59}),'oak'),null)
})
test('the town spends its own crowns on goods only down to what it keeps back',()=>{
 const d=store({gold:purseLeft+30});const r=reckon(lake(),d,{to:'west',send:'none',bring:'cloth'});assert.equal(r.k,null);assert.ok(r.back>0&&r.cost<=30)
 assert.equal(reckon(lake(),store({gold:purseLeft}),{to:'west',send:'none',bring:'cloth'}).back,0)
})
test('a route has two ends, a landing at both, and goods that are sold there',()=>{
 const a={id:1,name:'A',x:0,z:0},b={id:2,name:'B',x:900,z:0},v={holds:[a,b],builds:[]},r=(o,m)=>routeError(v,a,{to:'west',send:'best',bring:'gold',...o},m)
 assert.equal(r({}),'');assert.equal(r({bring:'cloth'}),'');assert.match(r({bring:'furs'}),/do not sell/);assert.match(r({to:'nowhere'}),/harbour/);assert.match(r({send:'gold'}),/carries/);assert.match(r({to:townId(a)}),/another/)
 assert.match(r({to:townId(b)}),/no landing/);v.builds.push({kind:'wharf',done:true,x:910,z:0});assert.equal(r({to:townId(b),bring:'ore'}),'');assert.match(r({to:townId(b),bring:'folk'}),/harbours/)
 assert.match(r({to:townId(b)},()=>false),/no market/);v.builds.push({kind:'market',done:true,x:905,z:3});assert.equal(r({to:townId(b)},()=>false),'')
})
test('nobody can empty a market by buying and selling back',()=>{
 const d=store({gold:5000,...Object.fromEntries(wareKeys.map(k=>[k,900]))})
 for(const k of wareKeys){
  if(['mouldstone','wheelstone','concentrate','goldOre','silverOre','krakenink'].includes(k)){
   assert.ok(!setPrice(d,k,{sell:wares[k].base}))
   assert.ok(setPrice(d,k,{buy:wares[k].base,to:2000}))
   assert.equal(forSale(d,k),0)
   assert.equal(asksFor(d,k,10),null)
   continue
  }
  assert.ok(!setPrice(d,k,{sell:wares[k].base,buy:wares[k].base}));assert.ok(setPrice(d,k,{sell:wares[k].base,buy:wares[k].base-1,to:2000}))
  for(const n of [1,3,7,50,99,100,640])assert.ok(givesFor(d,k,n)<=asksFor(d,k,n),k+n)
  const [low,high]=bounds(k);setPrice(d,k,{sell:1e9,buy:.001});assert.deepEqual([priceOf(d,k).sell,priceOf(d,k).buy],[high,low])
  setPrice(d,k,{sell:0});assert.equal(forSale(d,k),0);assert.equal(asksFor(d,k,10),null)
 }
 assert.equal(setPrice(d,'gold',{sell:3}),false);const was=priceOf(d,'wood');setPrice(d,'wood',{buy:NaN,to:Infinity});assert.deepEqual(priceOf(d,'wood'),was)
})
test('a town buys only what it wants, has room for and can pay',()=>{
 const d=store({gold:purseLeft+10,ore:20});assert.equal(wantedNow(d,'ore'),0);setPrice(d,'ore',{sell:80,buy:50,to:100});assert.equal(wantedNow(d,'ore'),20);assert.ok(givesFor(d,'ore',20)<=10)
 d.stock.gold=5000;assert.equal(wantedNow(d,'ore'),80);assert.equal(wantedNow(d,'ore',15),15)
})
test('passing boats buy at a fair price and leave the dear things',()=>{
 const d=store({wood:200});assert.equal(passing(d,'wood'),40);setPrice(d,'wood',{sell:wares.wood.base+1});assert.equal(passing(d,'wood'),0);assert.equal(forSale(d,'wood'),160)
})
test('no place can make everything',()=>{
 const rich={maples:20,deep:9,soil:{yield:1.3}},poor={maples:0,deep:1,soil:{yield:.4}}
 for(const [kind,list] of Object.entries(makes)){assert.equal(madeAt({kind}),list[0]);for(const k of list)assert.equal(makeError(kind,k,rich),'')}
 assert.match(makeError('woodyard','sugar',poor),/maples/);assert.match(makeError('fishery','fish',poor),/shallow/);assert.match(makeError('garden','grain',poor),/soil/);assert.match(makeError('garden','cloth',rich),/Nobody/)
 const all=new Set(['stone','ore',...Object.values(makes).flat()]);assert.ok(!all.has('cloth')&&!all.has('furs'))
})

test('no harbour or town can send a barge to fetch a deep find',()=>{
 const a={id:1},b={id:2,x:0,z:0},v={holds:[a,b],builds:[{kind:'wharf',done:true,x:0,z:0}]}
 for(const bring of ['mouldstone','wheelstone','concentrate','goldOre','silverOre','krakenink'])for(const to of [townId(b),...Object.keys(trades)]){
  assert.ok(!fetchable(to).includes(bring))
  assert.ok(routeError(v,a,{to,send:'best',bring}))
 }
})
