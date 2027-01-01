import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {laneBoats,whereAt} from '../shared/traffic.js'
import {offset} from '../shared/navy.js'
let id
const v=await voyage('merchant',({world,p,w})=>{
 w.time=640;p.shipless=false;p.travel=null;p.atYard=false
 const o=laneBoats(world.atlas).find(o=>o.k==='trader'&&!whereAt(o,640).pier&&((q)=>world.atlas.height(q.x,q.z)<-6)(whereAt(o,640)))
 id=o.id
 const q=whereAt(o,647)
 Object.assign(p.ship,offset(q,18,0),{yaw:q.yaw-Math.PI/2,active:true,anchor:true,ambush:1e7,grace:1e7})
},{width:1280,height:720})
const {page,snap}=v
try{
 page.setDefaultTimeout(12000)
 await wait(1500);await snap('approach')
 await page.evaluate(id=>kwSend('hail',{id}),id)
 await page.waitForSelector('#take-freighter');await wait(450);await snap('hail')
 await page.click('#take-freighter');await page.waitForSelector('.nv-storm')
 await wait(4200);await snap('lines')
 await v.key('KeyE');await page.waitForFunction(()=>kw.p.travel?.deck)
 await wait(1200);await snap('over')
 assert.equal(await page.evaluate(()=>kw.p.travel.deck.hull),'trader')
 assert.deepEqual(v.errors,[])
}catch(e){await snap('failure');throw e}finally{await v.close()}
