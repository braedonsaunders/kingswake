// A real pair from the starting card. Use the other two branches to
// check that coin travels, while the contents of a box stay put.
import assert from 'node:assert/strict'
import {voyage,wait,known,pulse} from './harness.mjs'
import {starts,placePlayer} from '../server/starts.js'
import {district} from '../shared/streets.js'
import {shopPoint} from '../shared/shops.js'

const sites=[]
const v=await voyage('banks',({world,w,p})=>{
 const point=starts.get('bank')
 w.time=point.time
 placePlayer(world,p,0,point)
 placePlayer(world,world.add('iris','Iris'),1,point)
 for(const id of ['crown','elm','saint']){
  const d=district(world.atlas,world.atlas.ports.find(o=>o.id===id))
  const l=d.shops.find(o=>o.shop.bank),c=l.shop.counters[0]
  const a=shopPoint(l,c.x-.36,Math.min(l.d/2-.62,c.z+2.74)),q=d.world(a.x,a.z),t=d.world(c.at.x,c.at.z)
  sites.push({...q,y:l.y,yaw:Math.atan2(t.x-q.x,q.z-t.z),pitch:-.113,port:id})
 }
},{width:1600,height:900,quality:'high',preload:'./tests/fightFixture.mjs'})
const {page:a}=v
const clean=on=>a.evaluate(on=>{kw.clean=on;document.body.classList.toggle('clean-view',on)},on)
const operate=async(id,qty)=>{
 await a.click('[data-item="'+id+'"]')
 if(qty)await a.fill('.ct-amount',qty)
 await a.click('[data-ct=buy]')
 await wait(450)
}
const enter=async page=>{
 await page.waitForFunction(()=>document.querySelector('#prompt')?.textContent.includes('Weigh'),null,{timeout:12000})
 await page.keyboard.press('KeyE')
 await page.waitForSelector('[data-item="goldBar"]',{timeout:9000})
}
let ctx
try{
 await v.until(s=>s.mode==='play',50000)
 for(const q of sites){
  await v.ask('({p,w,arg})=>{w.time=620;Object.assign(p.travel,arg);p.district=arg.port}',q)
  await a.evaluate(q=>Object.assign(kw.walker,q),q)
  await v.face(q.yaw,q.pitch)
  await clean(true)
  await wait(3900)
  await v.snap(q.port)
  await clean(false)
  if(q.port!=='crown'){
   await enter(a)
   if(q.port==='elm'){
    assert.match(await a.innerText('.ct-note'),/12 silver 50 copper/)
    assert.match(await a.innerText('.ct-note'),/0 silver bars/)
    await operate('withdraw-gold','12s 50c')
    await a.waitForFunction(()=>kw.p.bank?.gold===0)
   }
   await v.key('Escape')
   continue
  }
  ctx=await a.context().browser().newContext({viewport:{width:1280,height:760}})
  const b=await ctx.newPage()
  b.on('pageerror',e=>{
   // The development server has a separate hot-reload socket.
   if(e.message.includes('WebSocket closed')&&e.stack?.includes('/@vite/client'))return
   v.errors.push(e.stack)
  })
  await b.addInitScript(pulse)
  await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'low',mute:true})})
  await known(b,a.url(),'Iris')
  await b.goto(a.url())
  await b.click('[data-do="continue"]')
  await b.waitForFunction(()=>window.kw?.mode==='play',null,{timeout:60000})
  await enter(a);await enter(b)
  await operate('goldBar')
  await a.waitForFunction(()=>document.querySelector('[data-ct=buy]')?.textContent.includes('Redeem'))
  await b.waitForFunction(()=>document.querySelector('[data-item="goldBar"]')?.textContent.includes('Scale in use'))
  await v.snap('scale')
  await v.key('Escape');await clean(true);await wait(600);await v.snap('pan');await clean(false)
  await enter(a);await operate('goldBar')
  await a.waitForFunction(()=>kw.p.goods.goldBar===1)
  assert.equal(await b.evaluate(()=>kw.p.goods.goldBar),2)
  await operate('deposit-gold','12s 50c')
  await operate('deposit-silverBar')
  await a.waitForFunction(()=>kw.p.bank?.boxes['crown.bank'].silverBar===1)
  await operate('donate-goldBar')
  assert.equal(await a.evaluate(()=>kw.p.fleetFund?.gold||0),0)
  await a.click('[data-ct=buy]')
  await a.waitForFunction(()=>kw.p.fleetFund?.gold===100)
  await a.waitForFunction(()=>document.querySelector('.ct-note')?.textContent.includes('1000 silver'))
  await v.snap('fund')
  await v.key('Escape')
  await ctx.close();ctx=null
  await v.key('KeyI')
  await a.click('[data-key="coinPouch"]')
  await v.key('KeyF')
  await a.waitForFunction(()=>kw.p.goods.coinPouch===0,null,{timeout:6000})
  await v.key('Escape')
 }
 assert.equal(await a.evaluate(()=>kw.p.gold),112.55)
 assert.deepEqual(v.errors,[])
 console.log('Three branches and two browsers, no double payment')
} catch(e){
 await v.snap('error')
 console.error((await v.state()).prompt,v.errors.slice(0,2))
 throw e
}finally{
 await ctx?.close()
 await v.close()
}
