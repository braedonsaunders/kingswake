// Whoever opens a page stops the clock, ashore and at the helm. A real browser.
import {townSpot} from './townSpot.mjs'
import assert from 'node:assert/strict'
import {voyage} from './harness.mjs'
const v=await voyage('pause',({ashore,w})=>{const q=townSpot('west',-2.3,-23.7,.08);ashore(q.x,q.z,q.y,q.yaw);w.time=700},{width:960,height:540,quality:'low'})
const t=async()=>(await v.state()).time,runs=async ms=>{const a=await t();await v.wait(ms);return (await t())-a}
await v.until(s=>s.mode==='play'&&s.travel);await v.wait(2500)
assert.ok(await runs(900)>.5,'the lake runs')
await v.key('Escape');await v.wait(700);assert.ok(await runs(1500)<.21,'a page stops it')
await v.key('Escape');await v.wait(600);assert.ok(await runs(900)>.5,'and closing it lets it go on')
await v.key('KeyM');await v.wait(900);assert.ok(await runs(1200)<.21,'the chart too')
await v.key('KeyM');await v.wait(700)
const hide=on=>v.page.evaluate(on=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>on});document.dispatchEvent(new Event('visibilitychange'))},on)
assert.ok(await runs(900)>.5);await hide(true);await v.wait(500);assert.ok(await runs(1500)<.21,'another tab in front stops it')
await hide(false);await v.wait(500);assert.ok(await runs(900)>.5,'and coming back lets it go on')
assert.deepEqual(v.errors,[]);await v.close();console.log('ok pause')
