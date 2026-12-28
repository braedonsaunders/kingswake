// Run against a dev client. Route only this page's socket to the real World
// with a stocked inventory, so the test needs no save-file access or cheats.
import {chromium} from 'playwright'
import {World} from '../server/world.js'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const dir=process.env.OUT||process.env.HOME+'/.scratch/tmp/kw-joinery'
mkdirSync(dir,{recursive:true})
const world=new World(),p=world.add('fixture','Maren')
Object.assign(world.w.stock,{wood:130,stone:60,ore:20})
const province=process.env.PROVINCE==='1'
const builds=(province?world.w.province:world.w).builds
if(province){
 p.travel={x:-21000,z:383,y:world.atlas.height(-21000,383),yaw:0,pitch:0,steps:0}
 p.district='west'
}

for(const x of [0,-3,3]){
 const plan={kind:'deck',x,z:28,r:(x+3)/3}
 if(province)Object.assign(plan,{x:-21010+x,z:383,rise:x?0:5,trestle:true,tie:builds[0]?.id})
 world.action(p,province?{type:'expedition',op:'plan',...plan}:{type:'plan',...plan})
}
for(let i=0;i<230;i++)world.tick()
assert.equal(builds.length,3)
const [mid,left,right]=builds
if(province)Object.assign(p.travel,{x:mid.x+.4,y:mid.y,z:mid.z+.25})
function fit(b,slot,kind,mat='timber',r=0){
 const rev=b.joinRev||0
 if(slot.startsWith('e'))slot=slot.slice(0,2)+((+slot[2]+4-b.r)%4)
 world.action(p,{type:'joinery',id:b.id,rev,slot,kind,mat,r,paint:'ember'})
 assert.equal(b.joinRev,rev+1,slot+' '+kind)
}
for(const b of builds){
 fit(b,'e02','wall','lime')
 fit(b,'floor','parquet')
}
fit(left,'e00','window','stone')
fit(left,'e03','window','lime')
fit(left,'roof','hip','slate')
fit(right,'e00','window','lime')
fit(right,'e01','wall')
fit(right,'roof','shed','copper',1)
fit(right,'trim','paint')
const errors=[]
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 page.setDefaultTimeout(22000)
 page.on("response",r=>{if(r.status()>=400)console.log(r.status(),r.url())})
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack?.slice(0,500))})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,300))}})
 await page.routeWebSocket('**/lake',socket=>{
  const send=m=>socket.send(JSON.stringify(m))
  world.emit=m=>{
   if(m.type==='notice'&&!m.sound)console.log(m.text)
   send(m)
  }
  socket.onMessage(raw=>{
   const a=JSON.parse(raw)
   if(a.type==='join')send({type:'welcome',id:p.id,code:'012345678901234567890123',edits:[],earth:[],...world.snap()})
   else{world.action(p,a);if(a.type!=='pose')send({type:'state',...world.snap()})}
  })
 })
 const snap=async name=>{await page.waitForTimeout(300);await page.screenshot({path:dir+'/'+(province?'province-':'')+name+'.jpg',quality:90})}
 const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
 const choose=k=>page.click('[data-do="'+k+'"]')
 const key=k=>page.keyboard.press(k)
 await page.goto('http://127.0.0.1:4181/')
 await choose('new')
 await page.evaluate(()=>{sessionStorage.kwFrom='home'})
 await page.click('#start-btn')
 await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).mode==='play')
 await key('b');await choose('house')
 const place=async(tool,x,y,option)=>{
  await choose('join-tool-'+tool)
  if(option)await choose(option)
  await page.mouse.move(x,y)
  await page.waitForTimeout(370)
  const {survey:s}=await state()
  assert.ok(s.house.target,tool)
  assert.equal(s.house.target.action.id,mid.id)
  assert.ok(!s.error,s.error)
  await snap('preview-'+tool)
  await page.mouse.click(x,y)
  await page.waitForFunction(n=>{
   const data=JSON.parse(window.render_game_to_text())
   return (data.travel?data.outposts:data.plans)[0].joinRev>n
  },s.house.target.action.rev)
 }
 await place('door',792,465)
 await place('gable',792,400)
 await page.mouse.move(156,312)
 await snap('roof')
 if(!province){
  await key('b')
  await snap('house')
  await page.keyboard.down('w')
  await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).player.z<30.5)
  await page.keyboard.up('w')
  await snap('door')
  await key('e')
  await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).plans[0].joinery.e03.open)
  await page.keyboard.down('w')
  await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).player.z<28.6)
  await page.keyboard.up('w')
  await snap('inside')
  // Leave the centreline clear for the newel.
  await page.evaluate(()=>{
   document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyD',bubbles:true}))
   window.advanceTime(148)
   document.body.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyD',bubbles:true}))
   window.advanceTime(152)
  })
  assert.ok((await state()).player.x>.19)
  await key('b');await choose('house')
 }
 await place('stairs',792,410)
 await place('window',792,465,'join-level-1')
 await place('ladder',792,338)
 await choose('join-tool-hip')
 await page.mouse.move(180,310)
 await snap('loft')
 await choose('join-tool-piles')
 await key(']')
 await page.mouse.move(785,608)
 await snap('trestle')
 await choose('choose-deck')
 assert.equal((await state()).survey.house,undefined)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
