// Start with a pack of samples at the fence. Move between premises in
// the fixture, then use the same keys and trade screens as a player.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {starts,placePlayer} from '../server/starts.js'
import {district} from '../shared/streets.js'
import {shopPoint} from '../shared/shops.js'
import {copper} from '../shared/purse.js'

const places=[]
const v=await voyage('metals',({world,p,w})=>{
 const point=starts.get('metals')
 w.time=point.time
 placePlayer(world,p,0,point)
 const d=district(world.atlas,world.atlas.ports.find(o=>o.id==='crown'))
 for(const kind of ['general','bank']){
  const l=d.shops.find(l=>l.shop.kind===kind),c=l.shop.counters[0]
  const q=shopPoint(l,c.x,c.z+2.3)
  places.push({...d.world(q.x,q.z),y:l.y,yaw:d.yaw-l.a,pitch:-.1,port:'crown'})
 }
},{width:1600,height:900,quality:'balanced',preload:'./tests/fightFixture.mjs'})
const {page}=v
const clean=on=>page.evaluate(on=>{kw.clean=on;document.body.classList.toggle('clean-view',on)},on)
const open=async bank=>{
 await page.waitForFunction(word=>document.querySelector('#prompt')?.textContent.includes(word),bank?'Weigh':'Trade with',{timeout:10000})
 await v.key('KeyE')
 await page.waitForSelector('.ct-tabs')
}
const jump=async q=>{
 await v.key('Escape')
 await v.ask('({p,w,arg})=>{w.time=620;Object.assign(p.travel,arg);p.district=arg.port}',q)
 await page.evaluate(q=>Object.assign(kw.walker,q),q)
 await v.face(q.yaw,q.pitch)
 await wait(1800)
}
let wallet=copper(starts.get('metals').gold)
const sale=async(k,price,op='buy',n=1,picture='')=>{
 await page.click('[data-item="'+k+'"]')
 for(let i=1;i<n;i++)await page.click('[data-ct=more]')
 const rows=await page.innerText('.ct-stats')
 for(const label of ['Bank','Merchant','Ashen Spit fence'])assert.ok(rows.includes(label),rows)
 if(n>1)assert.match(await page.innerText('.ct-actions'),/× 2 · /)
 if(picture){
  await wait(500)
  await v.snap(picture)
 }
 const before=await page.evaluate(k=>kw.p.goods[k],k)
 await page.click('[data-ct='+(op==='weigh'?'buy':op)+']')
 if(op==='weigh'){
  await page.waitForFunction(()=>document.querySelector('[data-ct=buy]')?.textContent.includes('Redeem'))
  await page.click('[data-ct=buy]')
 }
 await page.waitForFunction(([k,value])=>kw.p.goods[k]===value,[k,before-n],{timeout:7500})
 wallet+=price*n
 assert.equal(copper(await page.evaluate(()=>kw.p.gold)),wallet,k)
}
try{
 await v.until(s=>s.mode==='play',50000)
 await clean(true)
 await wait(3800)
 await v.snap('fence')
 await clean(false)
 await open(false)
 await page.locator('.ct-tabs button').filter({hasText:'Fence'}).click()
 await sale('goldPiece',500,'buy',1,'old-gold')
 await sale('silverBar',5000)
 await sale('goldOre',7500)
 await jump(places[0])
 await open(false)
 await page.click('.ct-modes button:not(:disabled)')
 await page.locator('.ct-tabs button').filter({hasText:'Precious metals'}).click()
 await sale('silverPiece',75,'sell',1,'old-silver')
 await sale('silverOre',1875,'sell',2,'ore')
 await jump(places[1])
 await open(true)
 await sale('goldOre',15000,'buy',2)
 await sale('goldBar',100000,'weigh',1,'bar')
 assert.deepEqual(v.errors,[])
 console.log('Sold at three counters. Closing purse in copper',wallet)
}catch(e){
 console.log(await page.locator('#prompt').textContent(),await page.locator('.ct-actions').allTextContents())
 await v.snap('error')
 throw e
}finally{await v.close()}
