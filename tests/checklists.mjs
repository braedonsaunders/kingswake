// Browser proof for checklists: First light, town's needs, building's materials,
// and one-press jumps to the map or the page where each step is done.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {voyage,wait} from './harness.mjs'
import {outpostError} from '../shared/lakeside.js'

const proofDir='/tmp/ex/crew/ease'
fs.mkdirSync(proofDir,{recursive:true})

const X=-18390,Z=2271
const v=await voyage('checklists',({world,p,w})=>{
 w.time=680
 p.shipless=false
 p.ship.active=false
 p.district=''
 p.tool='hands'
 p.goods={wood:20,stone:20,ore:4,food:5}
 p.travel={x:X+7,z:Z,y:world.atlas.height(X+7,Z),yaw:0,pitch:-.08,steps:0}
 world.action(p,{type:'expedition',op:'plan',kind:'camp',x:X,z:Z,r:0})
 const h=w.province.holds[0],d=w.province.hearths[h.id]
 Object.assign(d.stock,{wood:20,stone:20,ore:0,food:4,gold:0})
 // Place a real storeyard plan nearby, then set it partially built & short on timber.
 let site=null
 for(let r=6;r<40&&!site;r+=2)for(let i=0;i<24&&!site;i++)for(let k=0;k<4&&!site;k++){
  const sx=Math.round(X+r*Math.sin(i*Math.PI/12)),sz=Math.round(Z+r*Math.cos(i*Math.PI/12))
  if(!outpostError(w.province,world.atlas,{kind:'store',x:sx,z:sz,r:k})){
   p.travel={x:sx+7,z:sz,y:world.atlas.height(sx+7,sz),yaw:Math.PI/2,pitch:-.1,steps:0}
   const n=w.province.builds.length
   world.action(p,{type:'expedition',op:'plan',kind:'store',x:sx,z:sz,r:k})
   if(w.province.builds.length>n)site=w.province.builds.at(-1)
  }
 }
 assert.ok(site,'placed storeyard plan')
 p.travel={x:site.x+3.1,z:site.z+1.4,y:world.atlas.height(site.x+3.1,site.z+1.4),yaw:Math.atan2(3.1,1.4),pitch:-.1,steps:0}
 site.done=false
 site.paid={wood:1,stone:2}
 site.count=3
 site.short='wood'
 d.stock.wood=0
 p.goods.wood=1
})
const {page}=v
const until=async(f,t=9000)=>{const end=Date.now()+t;while(Date.now()<end){if(await f())return true;await wait(60)}return false}
const snap=async n=>{
 await page.screenshot({path:`${proofDir}/${n}.jpg`,type:'jpeg',quality:90})
 await page.screenshot({path:`${v.out}/${n}.jpg`,type:'jpeg',quality:90})
}
try{
 await wait(900)
 // 1. Standing beside the unfinished storeyard: HUD shows building materials checklist + one-press button.
 assert.ok(await until(()=>page.$eval('#quest',e=>e.textContent.includes('Timber')&&e.textContent.includes('Find timber'))),'HUD shows building materials checklist and Find timber action')
 await snap('checklists-1-hud')

 // 2. One press of P jumps directly to Map > Resources centered on the nearest timber stand.
 await page.keyboard.press('KeyP')
 assert.ok(await until(()=>page.$eval('#dialog',e=>!!e.querySelector('.lakebook')&&e.textContent.includes('Pine timber'))),'P opens Map > Resources on timber')
 await wait(500)
 await snap('checklists-2-map')

 // 3. Close map, open Town Book -> Town goals have one-press action buttons.
 await page.keyboard.press('KeyJ')
 assert.ok(await until(async()=>(await v.state()).mode==='play'))
 await page.keyboard.press('KeyG')
 assert.ok(await until(()=>page.$eval('#dialog',e=>!!e.querySelector('.hb')&&e.textContent.includes('Build settlers'))),'Town Book opens with one-press goal buttons')
 await wait(300)
 await snap('checklists-3-townbook')

 // 4. Work tab shows Being built materials breakdown + Find timber action.
 await page.click('[data-hb="tab/work"]')
 assert.ok(await until(()=>page.$eval('#dialog',e=>e.textContent.includes('Timber 1/')&&e.textContent.includes('Find timber'))),'Work tab shows exact building materials + Find timber')
 await wait(250)
 await snap('checklists-4-work')

 // 5. Go back to The town tab and click "Build settlers" -> opens builder directly to cabin!
 await page.click('[data-hb="tab/town"]')
 assert.ok(await until(()=>page.$('[data-hb^="go-goal/"]')))
 const cabinBtn=await page.locator('#dialog .hb-goal button',{hasText:'Build settlers'}).first()
 await cabinBtn.click()
 assert.ok(await until(async()=>(await v.state()).mode==='survey'),'One-press goal button opens builder')
 await wait(350)
 await snap('checklists-5-builder')

 assert.deepEqual(v.errors,[])
 console.log('ok checklists')
}catch(e){
 await snap('checklists-fail').catch(()=>{})
 throw e
}finally{
 await v.close()
}
