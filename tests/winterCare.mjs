// Feed a saddle horse and a watchdog at a cookhouse on the same winter morning.
import assert from 'node:assert/strict'
import {pair} from './pairSound.mjs'
import {yearStartFor} from '../shared/season.js'
import {vehicle} from '../shared/transport.js'
import {keptAnimal} from '../shared/keptAnimals.js'
import {found} from '../server/holds.js'
import {checkIce} from '../server/ice.js'

let id
await pair('winter-care',({world,w,p})=>{
 w.time=485;w.yearStart=yearStartFor(w.time,1,8);checkIce(world)
 const r=world.add('iris','Iris'),v=w.province
 function spot(x,z,yaw=0,pitch=-.16){
  x-=20388;z+=3607
  return {x,z,y:world.atlas.height(x,z),yaw,pitch,steps:0}
 }
 function add(kind,z){
  const b={...spot(0,z),r:0,id:++w.serial,kind,done:true,paid:{},cost:{},count:1,total:1,owner:p.id}
  v.builds.push(b);return b
 }
 const h=found(world,p,add('camp',-32))
 h.with.push(r.name);v.hearths[h.id].next=1e8
 add('kitchen',0)
 p.travel=spot(-.83,3.2,0,-.51);p.goods.food=4
 p.companion={...keptAnimal(++w.serial,p,'dog',0,spot(-.83,1.15,2.16)),wait:true}
 r.travel=spot(4.32,4.88);r.goods.grain=3
 const horse=vehicle(++w.serial,'horse',r.id,spot(3.85,2.28,Math.PI))
 horse.look={coat:'chestnut'}
 id=horse.id;v.vehicles[id]=horse
 world.action(r,{type:'transport',op:'nameHorse',name:'Sorrel',id})
},async({v,a,b,both})=>{
 const open=async(page,who)=>{
  await page.bringToFront()
  if(!await page.evaluate(()=>!!document.pointerLockElement))await page.mouse.click(575,360)
  const ready=await page.waitForFunction(who=>document.getElementById('prompt').textContent.includes(who),who,{timeout:12000}).catch(()=>null)
  console.log('Prompt',await page.locator('#prompt').innerText())
  assert.ok(ready)
  await page.keyboard.press('KeyE',{delay:85})
 }
 await open(a,'Bracken')
 await a.locator('[data-dog=supper]').click({timeout:8000})
 await both(page=>page.waitForFunction(()=>kw.players.some(p=>p.companion?.byFire&&p.companion.supper>kw.w.time)))
 await open(b,'Sorrel')
 await b.locator('#horse-feed').click({timeout:8000})
 await both(page=>page.waitForFunction(id=>kw.w.province.vehicles[id].warm>kw.w.time&&kw.w.province.vehicles[id].meal>kw.w.time,id))
 await v.wait(3900)
 await open(b,'Sorrel')
 console.log(await b.locator('#dialog').innerText())
 assert.match(await b.locator('#dialog').innerText(),/Content · 100% pace/)
 await b.screenshot({path:v.out+'/sorrel.jpg',quality:92})
 await a.bringToFront()
 // Inspect the sleeping pose from ground level and measure the skinned
 // vertices against the same surface that supports the dog's paws.
 const contact=await a.evaluate(()=>{
  const group=kw.scenery.getObjectByName('Dog · Bracken'),d=kw.p.companion
  let mesh
  group.traverse(o=>{if(o.isSkinnedMesh)mesh=o})
  group.updateWorldMatrix(true,true)
  const point=group.position.clone(),heights=[]
  for(let i=0;i<mesh.geometry.attributes.position.count;i+=3){
   mesh.getVertexPosition(i,point);point.applyMatrix4(mesh.matrixWorld)
   heights.push(point.y-kw.shore.height(point.x,point.z))
  }
  heights.sort((a,b)=>a-b)
  window.savedPose=kw.night.pose
  kw.night.pose=cam=>{
   cam.position.set(d.x+1.26,d.y+.43,d.z+1.06)
   cam.lookAt(d.x,d.y+.32,d.z);return false
  }
  return {min:heights[0],ten:heights[Math.round(heights.length*.1)],max:heights.at(-1),
   below:heights.filter(y=>y<-.025).length/heights.length}
 })
 console.log('Contact',contact)
 await a.keyboard.press('F2')
 await v.wait(900)
 await v.snap('stove')
 await a.evaluate(()=>{kw.night.pose=window.savedPose})
 await a.keyboard.press('F2')
 await v.wait(350)
 assert.ok(contact.below<.015&&contact.min>-.045,'Sleeping dog below ground')
 await open(a,'Bracken')
 console.log(await a.locator('#dialog').innerText())
 assert.match(await a.locator('#dialog').innerText(),/Content/)
 assert.equal(await a.evaluate(()=>kw.p.goods.food),3)
 assert.equal(await b.evaluate(()=>kw.p.goods.grain),2)
})
