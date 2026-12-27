// Disposable QA server only. PLAYWRIGHT_SKIP_BROWSER_GC=1 node tests/workshop.live.js
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {once} from 'node:events'
import {setTimeout as sleep} from 'node:timers/promises'
import WebSocket from 'ws'
import {chromium} from 'playwright'
const out=process.env.HOME+'/.scratch/tmp/kw-workshop'
mkdirSync(out,{recursive:true})
const host='127.0.0.1:4181'
const token=randomUUID()
let code,socket,browser,state,member
async function until(fn){
 const end=Date.now()+18000
 while(!fn(state)){
  if(Date.now()>end)throw Error('Timed out '+fn+' '+JSON.stringify([state?.w.stock,state?.w.builds,state?.w.workshop]))
  await sleep(100)
 }
}
const send=a=>socket.send(JSON.stringify(a))
async function connect(){
 state=null
 socket=new WebSocket('ws://'+host+'/lake')
 socket.on('message',raw=>{
  const packet=JSON.parse(raw)
  if(packet.type==='welcome'){
   code=packet.code
   member=packet.players.find(p=>p.id===packet.id)
  }
  if(packet.w)state=packet
 })
 await once(socket,'open')
 send({type:'join',token,code,name:'Ash'})
 await until(s=>!!s)
}
try{
 await connect()
 const {x,y,z}=member
 for(const [tool,yaw,material] of [['axe',-Math.PI/4,'wood'],['pick',Math.PI/4,'stone']]){
  send({type:'pose',x,y,z,yaw,pitch:-.1,tool})
  for(let i=0;i<22&&!state.w.stock[material];i++){
   send({type:'attack'})
   await sleep(445)
  }
  assert.ok(state.w.stock[material])
 }
 send({type:'plan',kind:'deck',x:0,z:31.5,r:0})
 await until(s=>s.w.builds[0]?.done)
 browser=await chromium.launch({channel:'chrome',headless:true})
 const page=await browser.newPage({viewport:{width:1280,height:760}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto('http://'+host+'/#'+code)
 await page.click('[data-do=enter]');await page.fill('#name','Birch');await page.click('#start-btn')
 await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).mode==='play')
 const click=k=>page.click('[data-wk="'+k+'"]')
 await page.keyboard.press('o');await click('place:make')
 const plan=await page.locator('.wk-plan').boundingBox()
 await page.mouse.click(plan.x+plan.width*.5,plan.y+plan.height*.636)
 await page.screenshot({path:out+'/deck.jpg'})
 await click('confirm')
 await until(s=>s.w.builds[0].furniture?.length===1)
 const b=state.w.builds[0],item=b.furniture[0]
 const act=(op,kind)=>send({type:'workshop',op,base:b.id,id:item.id,kind})
 act('craft','pins')
 await until(s=>s.w.workshop.parts.peg===3)
 send({type:'pose',x:x+1.5,y,z,yaw:0,pitch:0,tool:'axe'})
 await click('tab:Research')
 await click('trade:join')
 await click('study')
 await until(s=>s.w.workshop.known.join)
 await page.keyboard.press('o')
 await page.waitForTimeout(400)
 await page.screenshot({path:out+'/deck-placed.jpg'})
 await page.keyboard.press('e')
 await page.waitForSelector('[data-wk="recipe:haft"]')
 assert.deepEqual(errors,[])
 await browser.close()
 browser=null
 socket.close();await once(socket,'close')
 await sleep(400)
 await connect()
 assert.equal(state.w.workshop.known.join,true)
 assert.equal(state.w.workshop.parts.peg,1)
 assert.equal(state.w.builds[0].furniture[0].id,item.id)
 console.log('Live harvest, co-op deck, placement, crafting, study, E and reload passed')
}finally{
 if(browser)await browser.close()
 socket?.close()
}
