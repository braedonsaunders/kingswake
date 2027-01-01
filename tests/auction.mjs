// The server can finish a job even if the dialogue never displays the bids.
// Start at the end of Nell’s errand and buy the first boat through the page.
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
 p.jobs.done={'shanty.morning':1,'shanty.cut':1,'still.witness':1}
},{width:1600,height:900,quality:'high',headed:true,nativeFrames:true})
try{
 const {page}=v
 await v.until(s=>s.prompt?.includes('Osric'))
 await v.key('e')
 await page.getByRole('button',{name:/A Boat for a Button/i}).click()
 await page.getByRole('button',{name:/What is wrong with the boat/}).click({timeout:5000})
 await page.getByRole('button',{name:/Go on/}).click({timeout:5000})
 await page.getByRole('button',{name:/Continue/}).click({timeout:5000})
 await v.until(s=>s.mode==='play')
 await page.getByText(/Talk to Moss Pellar/).first().waitFor({timeout:5000})
 assert.equal(await page.evaluate(()=>!!window.kw.p.shipless),false,"the gangplank still thinks the boat is for sale")
 assert.deepEqual(v.errors,[])
 console.log('Osric sold Daybreak and the story continued to Sylhaven.')
}finally{await v.close()}
