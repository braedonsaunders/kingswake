import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'

const src=new URL('../src/',import.meta.url)
const read=f=>readFileSync(new URL(f,src),'utf8')

test('Town shops feed the common counter and do not draw shelves of their own',()=>{
 const shops=read('shopBook.js')
 assert.match(shops,/g\.counter\.open\(/)
 assert.doesNotMatch(shops,/innerHTML|<button|\.shop-row/)
 for(const f of ['padMenu.js','padPlay.js'])assert.doesNotMatch(read(f),/\.shop-(?:row|list|step)/)
})

function privateList(js){
 for(const [loop] of js.matchAll(/(?:\.map\(|for\s*\(const \w+ of )[^\n]{0,650}(?:\n[^\n]{0,200}){0,4}/g)){
  if(!/<button|\bbutton\(|\bbtn\(/.test(loop))continue
  if(/\.(?:price|worth)\b/.test(loop)||/\b(?:price|cost|worth)\b/.test(loop)&&/crowns|coin\(|icon\(['"]gold/.test(loop))return true
 }
 return false
}

test('A new price list belongs in the counter',()=>{
 const own=[]
 for(const file of readdirSync(src,{recursive:true})){
  if(!file.endsWith('.js')||file==='counter.js')continue
  const js=read(file)
  // Ordinary dialogue can offer a single purchase. A loop printing a
  // price and a button for each item is a second shop.
  if(privateList(js))own.push(file)
 }
 assert.equal(privateList('items.map(i=>{\n return button(i.name,i.price)\n})'),true)
 assert.equal(privateList('g.counter.open({sections:[{items:list.map(i=>({id:i.id,price:i.cost}))}]})'),false)
 assert.deepEqual(own,[])
})

test('A market quotes the actual cargo, including what the ship holds, at every port',async()=>{
 const {marketPage}=await import('../src/marketBook.js')
 const {trades,costs,pays,strike}=await import('../shared/market.js')
 const {newPockets,emptyGoods}=await import('../server/goods.js')
 for(const id of Object.keys(trades)){
  const p={id:1,district:id,travel:{x:0,z:0},...newPockets(),ship:{port:id,hull:'swift',fit:{},goods:emptyGoods()}}
  const w={time:3100,province:{holds:[],builds:[],hearths:{}}},sent=[]
  let stock
  marketPage({p,w,counter:{open:f=>stock=f}},id,(type,a)=>sent.push([type,a]))
  const first=stock().sections[0].items[0],k=first.id
  p.goods[k]=4;p.ship.goods[k]=17
  const s=stock(),item=s.sections[0].items.find(i=>i.id===k)
  assert.equal(item.have,21)
  assert.equal(item.quote('buy',10),costs(w,id,k,10))
  assert.equal(item.quote('sell',21),pays(w,id,k,21))
  s.on.buy(item,10);s.on.sell(item,21)
  assert.deepEqual(sent,[['market',{op:'look'}],['market',{op:'buy',k,n:10}],['market',{op:'sell',k,n:21}]])
  strike(w,id,k,100,1)
  assert.equal(stock().sections[0].items.find(i=>i.id===k).quote('buy',20),costs(w,id,k,20))
 }
})

test('The offer shown on the counter is the one the player signs',async()=>{
 const {makeBarter}=await import('../src/barter.js')
 let stock
 const sent=[],g={mode:'dialog',p:{gold:30,goods:{fish:4}},counter:{active:true,open:f=>stock=f,update(){}}}
 const barter=makeBarter(g,{send:(type,a)=>sent.push([type,a]),resume(){}})
 const trade={id:13,termsRev:1,joined:true,otherJoined:true,otherName:'Guest',give:{fish:2},ask:{},theirGive:{gold:2},theirAsk:{}}
 barter.event({op:'state',trade})
 const seen=stock(),fish=seen.sections[0].items.find(i=>i.key==='fish')
 assert.equal(fish.limit,2)
 seen.on.sell(fish,1)
 assert.deepEqual(sent.pop(),['barter',{op:'give',id:13,key:'fish',n:1}])
 barter.event({op:'state',trade:{...trade,termsRev:2,theirGive:{}}})
 seen.controls.find(c=>c.label==='Agree').run()
 assert.deepEqual(sent.pop(),['barter',{op:'agree',id:13,termsRev:1,value:true}])
 stock().controls.find(c=>c.label==='Agree').run()
 assert.equal(sent.pop()[1].termsRev,2)
})
