// A drawing, a spade, a jar and a lute, with real keys. Then the things adrift.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {hoards} from '../shared/treasure.js'
const h=hoards.oak,only=process.argv.slice(2),runs={
 async dig(){
  const v=await voyage('treasure',({ashore,p,w,world})=>{
   ashore(h.x,h.z+9,undefined,0);w.time=900;p.maps=['oak','stormy','ferris'];p.keeps=['lute','wisp','lodestone','spade'];p.gear.shovel=true
  })
  const {page,snap,state,key,until}=v
  try{
   await wait(3500);await snap('1-spot')
   await key('KeyJ');await page.click('[data-lb="tab/maps"]');await wait(300)
   for(const id of ['oak','stormy','ferris']){await page.click('[data-lb="see/m.'+id+'"]');await wait(500);await snap('2-map-'+id)}
   await key('KeyJ');await wait(400)
   await v.walk(h.x,h.z+1.7,{near:.35});await key('Digit3');await until(s=>s.player.tool==='shovel');await v.face(0,-.75)
   await snap('3-mark')
   await page.mouse.down();await wait(1600);await page.mouse.up()
   await wait(500);await snap('4-dug')
   await key('Digit0');await until(s=>s.player.tool==='hands');await page.keyboard.down('KeyS');await wait(420);await page.keyboard.up('KeyS');await v.face(0,-.5);await wait(9000);await snap('5-chest')
   assert.equal((await state()).mode,'play')
   await key('KeyU');await wait(900);await snap('6-lute')
   assert.deepEqual(v.errors,[])
  }catch(e){await snap('failed');throw e}finally{await v.close()}
 },
 async jar(){
  const v=await voyage('jar',({ashore,p,w})=>{ashore(h.x,h.z+14,undefined,.6);w.time=1750;p.keeps=['wisp','lodestone']})
  try{await wait(5200);await v.snap('1-jar');await v.look(1.4,-.05);await wait(2500);await v.snap('2-jar');assert.deepEqual(v.errors,[])}finally{await v.close()}
 },
 async adrift(){
  for(const [k,time] of [['bottle',900],['crate',900],['stray',900],['lantern',1700]]){
   const v=await voyage('adrift',({p,w})=>{
    const s=p.ship;p.shipless=false;p.travel=null;p.atYard=false;Object.assign(s,{active:true,anchor:true,sail:0,x:-9000,z:-3000,yaw:1.57,speed:0,mascot:{bottle:'wilson',crate:'prudence',stray:'dominic'}[k],driftAt:1e9})
    w.time=time;w.province.drift=[{id:'1',k,x:-9000+27,z:-3000-5,a:.7,t:1e9}]
   })
   try{
    await v.until(s=>s.nav?.page==='helm'&&s.player.ship.active,6000)
    await wait(3500);await v.key('KeyV');await wait(900);await v.snap(k)
    assert.deepEqual(v.errors,[])
   }catch(e){await v.snap('failed-'+k);throw e}finally{await v.close()}
  }
 }
}
for(const [name,run] of Object.entries(runs))if(!only.length||only.includes(name)){await run();console.log('ok',name)}
