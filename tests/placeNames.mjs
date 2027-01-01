import {voyage,wait} from './harness.mjs'
import {townSpot} from './townSpot.mjs'
import assert from 'node:assert/strict'
const v=await voyage('placeNames',({ashore,p,w})=>{
 const {x,y,z}=townSpot('west',0,16)
 ashore(x,z,y);p.shipless=false;w.time=650
},{framed:true,width:1440,height:900})
try{
 await v.key('KeyM')
 await v.frame.click('[data-lb="tab/places"]',{timeout:6000})
 for(const id of ['sturgeonriver','gardenvillage','littlemanitouisland','gooseislands','lavaseriver','chaudiererapids']){
  await v.frame.click('[data-lb="see/p.'+id+'"]',{timeout:4000})
  await wait(1200);await v.snap(id)
 }
 await v.frame.click('[data-lb="tab/echoes"]')
 await v.frame.click('[data-lb="see/e.big-chaudiere"]')
 const note=v.frame.locator('#lb-note')
 assert.equal(await note.locator('svg').count(),2)
 await note.evaluate(n=>n.scrollIntoView({block:'end'}))
 await wait(500);await v.snap('gates')
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
