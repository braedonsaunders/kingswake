// Use the existing bindery beside the entrance without displacing the hall trade.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {district} from '../shared/streets.js'
import {papers} from '../shared/gazette.js'
const rooms=[]
const v=await voyage('papers',({p,w,world,ashore})=>{
 w.time=630
 for(const id of Object.keys(papers)){
  const d=district(world.atlas,world.atlas.ports.find(k=>k.id===id))
  const l=d.lots.find(l=>l.hall),b=l.hall.bindery
  const q=d.world(l.x+b.x,l.z+b.z-2.14),to=d.world(l.x+b.x,l.z+b.z-.42)
  rooms.push({...q,port:id,y:l.y,yaw:Math.atan2(to.x-q.x,q.z-to.z),pitch:-.37})
 }
 const q=rooms[0]
 ashore(q.x,q.z,q.y,q.yaw)
 p.district=q.port
},{width:1440,height:900,quality:'high',preload:'./tests/fightFixture.mjs'})
try{
 await v.until(s=>s.mode==='play',45000)
 for(const q of rooms){
  await v.ask('({p,arg})=>{Object.assign(p.travel,arg);p.district=arg.port}',q)
  await v.page.evaluate(q=>Object.assign(kw.walker,q),q)
  await v.until(s=>s.travel&&Math.hypot(s.travel.x-q.x,s.travel.z-q.z)<.5,12000)
  await v.face(q.yaw,q.pitch)
  await wait(3600)
  for(const verb of ['Ink the type','Fold the paper','Pull the bar','Take the page']){
   const prompt=()=>v.page.locator('#prompt').innerText()
   console.log(q.port,verb,await prompt())
   await v.page.waitForFunction(verb=>document.getElementById('prompt').innerText.includes(verb),verb,{timeout:6500})
   if(verb==='Take the page')await v.snap(q.port+'-press')
   await v.key('KeyE',80)
   await wait(540)
  }
  const page=v.page.locator('article.gz h1')
  await page.waitFor({timeout:4500})
  assert.equal(await page.textContent(),papers[q.port].title)
  await wait(500)
  await v.snap(q.port)
  await v.page.keyboard.press('Escape')
  await wait(600)
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
