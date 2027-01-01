// The server can finish a job even if the dialogue never displays the bids.
// Start at the end of Tam’s rescue and buy the first boat through the page.
process.env.VITE_DIAG='1'
import assert from 'node:assert/strict'
import {voyage} from './harness.mjs'
import {district} from '../shared/streets.js'

const v=await voyage('auction',({world,p,w,ashore})=>{
 w.time=990
 const d=district(world.atlas,world.atlas.ports.find(o=>o.id==='west'))
 const n=d.npc.find(o=>o.role==='market'),pt=d.world(1.4,45.6)
 ashore(pt.x,pt.z,d.ground(pt.x,pt.z),Math.atan2(n.x-pt.x,pt.z-n.z))
 p.shipless=true;p.ship.total=0
 p.jobs.open={};p.jobs.track=''
 p.jobs.done={'shanty.morning':1,'shanty.cut':1,'corkwater.line':1,'haddo.light':1,'still.witness':1,'drift.things':1}
},{width:1600,height:900,quality:'high',headed:true,nativeFrames:true})
try{
 const {page}=v
 await v.until(s=>s.prompt?.includes('Osric'))
 await v.key('e')
 await v.until(s=>s.mode==='dialog')
 assert.equal((await v.state()).jobs.track,"still.boat")
 await page.getByRole('button',{name:/What is wrong with the boat/}).click({timeout:5000})
 await page.getByRole('button',{name:/Go on/}).click({timeout:5000})
 await page.getByRole('button',{name:/Continue/}).click({timeout:5000})
 await v.until(s=>s.mode==='play')
 await page.waitForFunction(()=>document.querySelector('#quest').textContent.includes('Nell'),null,{timeout:5000})
 assert.equal((await v.state()).jobs.track,'still.colours')
 await page.keyboard.down('ArrowLeft')
 try{await v.until(s=>s.prompt?.includes('Go aboard Daybreak'),4500)}finally{await page.keyboard.up('ArrowLeft')}
 await v.key('e')
 await v.until(s=>s.travel?.aboard,5000)
 await page.waitForFunction(()=>document.querySelector('#quest').textContent.includes('Nell'),null,{timeout:5000})
 await page.keyboard.down('w')
 try{await v.until(s=>s.prompt?.includes('Cast off'),5000)}finally{await page.keyboard.up('w')}
 assert.equal(await page.evaluate(()=>!!window.kw.p.shipless),false,"the gangplank still thinks the boat is for sale")
 assert.deepEqual(v.errors,[])
 console.log('Osric sold Daybreak and Nell knows the way through Warren Bay.')
}finally{await v.close()}
