// Walk aboard a galley over her plank with nothing but the W key, and off again.
import assert from 'node:assert/strict'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
import {loadAtlas} from '../server/atlas.js'
import {shipOf,galleyAt} from '../shared/galleys.js'
import {toWorld,plank} from '../shared/galleyDeck.js'
import {headOf} from '../shared/ferries.js'
const A=loadAtlas(),T=16,s=galleyAt(A,shipOf.get('augusta'),T),h=headOf(A,s.port)
async function walk(name,gold,play){
 const v=await voyage('gangplank-'+name,({world,p,ashore,w})=>{w.time=T;p.shipless=false;p.gold=gold;p.tool='hands';const q=toWorld(s,13,plank.z);ashore(q.x,q.z,h.top,s.yaw-Math.PI/2);p.district=s.port},{width:1280,height:720})
 const read=()=>v.page.evaluate(()=>{const g=window.kw,q=g.walker;return {deck:q.deck&&{x:q.deck.x,z:q.deck.z},swim:!!q.swim,y:q.y,gold:g.p.gold,yaw:q.yaw}})
 try{await play({...v,read});assert.deepEqual(v.errors,[])}finally{await v.close()}
}
const go=async({page},key,ms)=>{await page.keyboard.down(key);await wait(ms);await page.keyboard.up(key)}
await Promise.all([
 walk('paid',40,async v=>{
  await v.page.keyboard.down('w');for(let i=0;i<90&&!(await v.read()).deck;i++)await wait(40);await v.page.keyboard.up('w');await wait(400);const on=await v.read();console.log(on);await v.snap('aboard')
  assert.ok(on.deck);assert.equal(on.gold,35)
  // Turn round and walk straight off again.
  const face=yaw=>v.page.evaluate(yaw=>{const q=window.kw.walker;q.yaw+=yaw-q.deck.yaw},yaw)
  await wait(3000);await face(Math.PI/2);await go(v,'w',2200);await wait(700)
  const off=await v.read();console.log(off);await v.snap('ashore');assert.ok(!off.deck&&!off.swim)
 }),
 walk('poor',2,async v=>{
  await go(v,'w',3200);await wait(400);const at=await v.read();console.log(at);await v.snap('refused')
  assert.ok(!at.deck&&!at.swim&&at.y>h.top-.5)
 })
])
