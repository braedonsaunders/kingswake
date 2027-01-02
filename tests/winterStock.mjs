// Two keepers, one summer cutting, one winter wall. Only the date is changed.
import {pair} from './pairSound.mjs'
import {found} from '../server/holds.js'
import {yearStartFor} from '../shared/season.js'
import {gate} from '../shared/pens.js'
import assert from 'node:assert/strict'

let id
await pair('winter-stock',({world,w,p})=>{
 w.time=620;w.yearStart=yearStartFor(w.time,7,6)
 const add=(kind,z)=>{
  const x=-20388,b={x,z,y:world.atlas.height(x,z),r:0,id:++w.serial,kind,done:true,paid:{},cost:{},count:1,total:1,owner:p.id}
  w.province.builds.push(b);return b
 }
 const h=found(world,p,add('camp',3575)),b=add('sheepfold',3607)
 w.province.hearths[h.id].next=1e8
 id=b.id;b.herd={n:6,at:w.time,birth:w.time+7200,fed:w.time}
 const r=world.add('iris','Iris')
 h.with.push(r.name)
 for(const [i,o] of [p,r].entries()){
  const q=gate(b,6.6),x=q.x+i*1.38
  o.travel={x,z:q.z,y:world.atlas.height(x,q.z),steps:0,yaw:-i*.48,pitch:-.17}
  o.tool='hands';o.goods.wood=5;o.goods.grain=3
 }
},async({v,a,b,both})=>{
 const open=async page=>{
  await page.bringToFront()
  if(!await page.evaluate(()=>document.pointerLockElement!=null))await page.mouse.click(575,360)
  await page.waitForFunction(()=>document.getElementById('prompt').textContent.includes('Sheepfold'),null,{timeout:10000})
  await page.keyboard.press('KeyE',{delay:90})
  await page.locator('[data-pen]').first().waitFor({timeout:6000})
  console.log(await page.locator('#dialog').innerText())
 }
 await open(a)
 await a.getByText('Cut and stack hay',{exact:false}).click()
 await both(page=>page.waitForFunction(id=>kw.w.province.builds.find(o=>o.id===id).rack===40,id))
 const winter=yearStartFor(620,1,8)
 await v.ask('({w,arg})=>{w.yearStart=arg}',winter)
 await both(page=>page.waitForFunction(y=>kw.w.yearStart===y,winter))
 await open(b)
 await b.getByText('Build lee wall',{exact:false}).click()
 await both(page=>page.waitForFunction(id=>!!kw.stockyards?.live.get(id)?.yard.root.getObjectByName('Lee wall'),id))
 await a.bringToFront()
 await v.wait(14000)
 for(const height of await both(page=>page.evaluate(id=>{
  const wall=kw.stockyards.live.get(id).yard.root.getObjectByName('Lee wall')
  return Math.min(...wall.children.map(o=>o.geometry.boundingBox.min.y))
 },id)))assert.ok(height<.35,'The boards must meet the ground')
 await v.snap('winter')
 await open(a)
 assert.match(await a.locator('#dialog').innerText(),/Content/)
 await v.snap('keeper')
 const [wood,other]=await both(page=>page.evaluate(()=>kw.p.goods.wood))
 assert.equal(wood,5);assert.equal(other,2)
})
