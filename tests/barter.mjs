// Two real browsers trading on the Still Water quay: hand something over, ask
// for something, both see the same live state, agree, and verify mid-trade
// disconnect leaves zero loss and zero duplication. Modelled on tests/company.mjs.
import assert from 'node:assert/strict'
import {voyage,known,pulse,wait} from './harness.mjs'
import {townSpot} from './townSpot.mjs'
import {townAt} from '../shared/lakeside.js'
import {found} from '../server/holds.js'

const spot=townSpot('west',-2.3,-23.7)
const v=await voyage('barter',({world,p,w})=>{
 const q=world.add('iris','Iris')
 const town=townAt(world.atlas,spot.x,spot.z),y=(x,z)=>town?.ground(x,z)??world.atlas.height(x,z)
 w.time=700
 for(const [o,x,yaw] of [[p,0,Math.PI/2],[q,2.6,-Math.PI/2]]){
  o.shipless=false
  o.travel={x:spot.x+x,z:spot.z,y:y(spot.x+x,spot.z),yaw,pitch:-.04,steps:0}
  o.district='west';o.tool='hands'
 }
 p.goods.wood=10;p.goods.fish=0;p.gold=25.001
 q.goods.wood=0;q.goods.fish=6;q.gold=10
 w.clans=[{id:++w.serial,name:'Two',lead:p.id,with:[p.id,q.id],asked:[]}]
 const fire={kind:'camp',id:++w.serial,owner:p.id,done:true,paid:{wood:2},r:0,x:-21000,z:383,y:world.atlas.height(-21000,383)}
 w.province.builds.push(fire)
 const h=found(world,p,fire)
 w.province.hearths[h.id].stock.gold=0
},{quality:'low',preload:'./tests/fightFixture.mjs'})
const {page:a}=v
const st=p=>p.evaluate(()=>JSON.parse(window.render_game_to_text()))
const until=async(f,t=12000)=>{const end=Date.now()+t;while(Date.now()<end){if(await f())return true;await wait(60)}return false}
const snap=async(p,n)=>{
 await p.screenshot({path:`${v.out}/${n}.jpg`,type:'jpeg',quality:90})
}
async function openIris(){
 const c=await a.context().browser().newContext({viewport:{width:1280,height:760}})
 const p=await c.newPage()
 p.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push(e.stack))
 await p.addInitScript(pulse)
 await p.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'low',mute:true})})
 await known(p,a.url(),'Iris')
 await p.goto(a.url())
 await p.click('[data-do="continue"]')
 assert.ok(await until(async()=>(await st(p).catch(()=>({}))).mode==='play',60000),'Iris entered play')
 return {ctx:c,page:p}
}

let iris=null,iris2=null
try{
 iris=await openIris()
 const b=iris.page
 await wait(800)

 // 1. Rowan faces Iris on the quay and presses E to start trading.
 assert.ok(await until(()=>a.$eval('#prompt',e=>e.textContent.includes('Trade with Iris'))),'Rowan sees Trade with Iris prompt')
 await a.keyboard.press('KeyE')
 assert.ok(await until(()=>a.$eval('#dialog',e=>!!e.querySelector('.ct-grid')&&e.textContent.includes('Iris'))),'Rowan opens trade modal')

 // 2. Iris sees Accept trade prompt and presses E to join.
 assert.ok(await until(()=>b.$eval('#prompt',e=>e.textContent.includes('Accept trade with Rowan'))),'Iris sees Accept trade prompt')
 await b.keyboard.press('KeyE')
 assert.ok(await until(()=>b.$eval('#dialog',e=>!!e.querySelector('.ct-grid')&&e.textContent.includes('Rowan'))),'Iris joins trade modal')

 // 3. Rowan hands over 3 timber + 50 silver 1 copper and asks for 2 fish.
 const set=async(page,key,n)=>{
  await page.click('[data-item="'+key+'"]')
  for(let j=1;j<n;j++)await page.click('[data-ct=more]')
  await page.click('[data-ct=buy]')
 }
 const terms=(page,pattern)=>until(async()=>pattern.test(await page.locator('.ct-note').innerText()))
 await set(a,'give/wood',3)
 assert.ok(await terms(a,/3 timber/i))
 await a.click('[data-item="give/gold"]')
 const coins=a.locator('.ct-amount')
 assert.equal(await coins.inputValue(),'1s')
 await a.click('[data-ct=more]')
 assert.equal(await coins.inputValue(),'2s')
 await a.click('[data-ct=more]',{delay:800})
 assert.equal(await coins.inputValue(),'12s')
 await coins.fill('12s 50c')
 await snap(a,'typed')
 await coins.fill('12x')
 assert.ok(await a.locator('[data-ct=buy]').isDisabled())
 // Offer every copper, then remove part without changing tabs.
 await coins.fill('250s 1c')
 await a.click('[data-ct=buy]')
 assert.ok(await terms(b,/250 silver 1 copper/i))
 await coins.fill('200s')
 assert.ok(await a.locator('[data-ct=buy]').isDisabled())
 await a.click('[data-ct=sell]')
 assert.ok(await terms(a,/50 silver 1 copper/i))
 await a.click('[data-ct=tab2]')
 await set(a,'ask/fish',2)
 for(const page of [a,b])assert.ok(await terms(page,/(?=.*3 timber)(?=.*50 silver 1 copper)(?=.*2 fish)/is))
 await wait(200)
 assert.doesNotMatch(await a.locator('#dialog').innerText(),/You have 2\s+Fish/i)
 await snap(a,'barter-1-rowan')
 await snap(b,'barter-2-iris')

 // 4. Iris clicks "Match request" -> both see Iris offering 2 fish!
 await b.click('[data-ct=control0]')
 assert.ok(await terms(a,/Iris offers\s+2 fish/i))
 assert.ok(await terms(b,/You offer\s+2 fish/i))

 // 5. Both click Agree -> atomic swap completes, dialogs close, inventories match!
 await a.click('[data-ct=control1]')
 assert.ok(await until(()=>b.$eval('#dialog',e=>e.textContent.includes('Rowan agreed'))),'Iris sees Rowan agreed')
 await snap(b,'barter-3-agreed')
 await b.click('[data-ct=control1]')

 assert.ok(await until(async()=>(await st(a)).mode==='play'),'Rowan returned to play')
 assert.ok(await until(async()=>(await st(b)).mode==='play'),'Iris returned to play')
 assert.ok(await until(async()=>(await st(a)).player.goods.wood===7&&(await st(b)).player.goods.wood===3),'Live balances synced')
 const pa=(await st(a)).player,pb=(await st(b)).player
 assert.equal(pa.goods.wood,7,'Rowan timber after trade')
 assert.equal(pa.goods.fish,2,'Rowan fish after trade')
 assert.equal(pa.gold,20,'Rowan balance after trade')
 assert.equal(pb.goods.wood,3,'Iris timber after trade')
 assert.equal(pb.goods.fish,4,'Iris fish after trade')
 assert.equal(pb.gold,15.001,'Iris balance after trade')
 await snap(a,'barter-4-done')

 // 6. Drop-safe test: open a second trade, both put items on table, Rowan agreed, then Iris drops connection!
 await wait(400)
 await a.keyboard.press('KeyE')
 assert.ok(await until(()=>a.$eval('#dialog',e=>!!e.querySelector('.ct-grid'))),'Rowan opens second trade')
 await b.keyboard.press('KeyE')
 assert.ok(await until(()=>b.$eval('#dialog',e=>!!e.querySelector('.ct-grid'))),'Iris joins second trade')
 await set(a,'give/wood',4)
 await set(b,'give/fish',2)
 assert.ok(await terms(a,/Iris offers\s+2 fish/i))
 await a.click('[data-ct=control1]')
 assert.ok(await until(()=>b.$eval('#dialog',e=>e.textContent.includes('Rowan agreed'))),'Iris sees Rowan agreed before drop')

 // Abruptly close Iris's browser mid-trade!
 await iris.ctx.close()
 iris=null

 assert.ok(await until(async()=>(await st(a)).mode==='play',8000),'Rowan trade closes cleanly after partner disconnects')
 const paAfter=(await st(a)).player
 assert.equal(paAfter.goods.wood,7,'Rowan timber unchanged after mid-trade drop')
 assert.equal(paAfter.goods.fish,2,'Rowan fish unchanged after mid-trade drop')
 assert.equal(paAfter.gold,20,'Rowan balance unchanged after mid-trade drop')

 // Reconnect Iris in a fresh browser context and prove zero loss & zero duplication!
 iris2=await openIris()
 const pbAfter=(await st(iris2.page)).player
 assert.equal(pbAfter.goods.wood,3,'Iris timber unchanged after mid-trade drop')
 assert.equal(pbAfter.goods.fish,4,'Iris fish unchanged after mid-trade drop')
 assert.equal(pbAfter.gold,15.001,'Iris balance unchanged after mid-trade drop')

 // After reconnecting, Iris puts the entire purse (including the last
 // copper) into the clan store. Rowan takes the same sum out.
 const crew=[a,iris2.page]
 const points=await v.ask(`({world,w})=>{
  const fire=w.province.builds.find(b=>b.kind==='camp')
  return [...world.active.values()].map((p,i)=>{
   const x=fire.x+i*2,z=fire.z+3
   p.district=''
   return Object.assign(p.travel,{x,z,y:world.atlas.height(x,z),yaw:0,pitch:0})
  })
 }`)
 const store=async(page,point)=>{
  await page.evaluate(q=>Object.assign(kw.walker,q),point)
  await wait(1300)
  await page.keyboard.press('KeyI')
  await page.locator('[data-iv^="open/"]').filter({hasText:'Store'}).first().click({timeout:10000})
  await page.waitForSelector('.iv-till')
 }
 await store(crew[1],points[1])
 await crew[1].getByText('Put in all',{exact:true}).click()
 await crew[1].waitForFunction(()=>kw.p.gold===0)
 await store(a,points[0])
 await a.waitForFunction(()=>document.querySelector('.iv-till .iv-gold')?.textContent.includes('150s 1c'))
 assert.match(await a.locator('.iv-till .iv-gold img').getAttribute('src'),/mixedCoin/)
 await snap(a,'clan-store')
 const reload=()=>v.ask(`({world})=>{
  const copy=new world.constructor(JSON.parse(JSON.stringify(world.save())))
  const v=copy.w.province
  return [copy.people.rowan.gold,copy.people.iris.gold,v.hearths[v.holds[0].id].stock.gold]
 }`)
 assert.deepEqual(await reload(),[20,0,15.001])
 await a.locator('.iv-till').getByText('Take all',{exact:true}).click()
 await a.waitForFunction(()=>kw.p.gold===35.001)
 assert.deepEqual(await reload(),[35.001,0,0])
 assert.deepEqual(v.errors,[])
 console.log('ok barter, clan store and reload')
}catch(e){
 await snap(a,'barter-fail-a').catch(()=>{})
 if(iris)await snap(iris.page,'barter-fail-b').catch(()=>{})
 throw e
}finally{
 if(iris)await iris.ctx.close().catch(()=>{})
 if(iris2)await iris2.ctx.close().catch(()=>{})
 await v.close()
}
