// Run against a dev client. Route only this page's socket to the real World
// with a stocked inventory, so the test needs no save-file access or cheats.
import {chromium} from 'playwright'
import {World} from '../server/world.js'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const dir=process.env.OUT||process.env.HOME+'/.scratch/tmp/kw-joinery'
mkdirSync(dir,{recursive:true})
const world=new World(),p=world.add('fixture','Maren')
Object.assign(p.goods,{wood:100,stone:40,ore:20})
const {builds}=world.w.province
p.travel={x:-21000,z:383,y:world.atlas.height(-21000,383),yaw:0,pitch:0,steps:0}
for(const x of [0,-3,3]){
 world.action(p,{type:'expedition',op:'plan',kind:'deck',x:-21010+x,z:383,r:(x+3)/3,rise:x?0:5,trestle:true,tie:builds[0]?.id})
}
for(let i=0;i<230;i++)world.tick()
assert.equal(builds.length,3)
const [mid,left,right]=builds
Object.assign(p.travel,{x:mid.x+.4,y:mid.y,z:mid.z+.25})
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
 page.on('pageerror',e=>{if(/WebSocket/.test(e.message))return;errors.push(e.message);console.log(e.stack?.slice(0,500))})
 page.on('console',m=>{if(m.type()==='error'&&!/vite|24678/.test(m.text())){errors.push(m.text());console.log(m.text().slice(0,300))}})
 await page.routeWebSocket('**/lake',socket=>{
  const send=m=>socket.send(JSON.stringify(m))
  world.emit=m=>{
   if(m.type==='notice'&&!m.sound)console.log(m.text)
   send(m)
  }
  socket.onMessage(raw=>{
   const a=JSON.parse(raw)
   if(a.type==='join')send({type:'welcome',id:p.id,code:'012345678901234567890123',earth:[],...world.snap()})
   else{world.action(p,a);if(a.op!=='move')send({type:'state',...world.snap()})}
  })
 })
 const snap=async name=>{await page.waitForTimeout(300);await page.screenshot({path:dir+'/'+name+'.jpg',quality:90})}
 const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
 const choose=k=>page.click('[data-do="'+k+'"]')
 const key=k=>page.keyboard.press(k)
 // Nobody stands at the door of a lake like this one.
 await page.route('**/health',r=>r.fulfill({body:'Kingswake'}))
 await page.route('**/me/new',r=>r.fulfill({json:{name:'Birch'}}))
 await page.goto(process.env.URL||'http://127.0.0.1:4181/')
 await page.fill('#name','Birch');await page.fill('#pass','red canoe')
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
   return JSON.parse(window.render_game_to_text()).outposts[0].joinRev>n
  },s.house.target.action.rev)
 }
 await place('door',792,465)
 await place('gable',792,400)
 await page.mouse.move(156,312)
 await snap('roof')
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
}catch(e){await browser.contexts()[0]?.pages()[0]?.screenshot({path:(process.env.OUT||'/tmp')+'/failure.jpg'}).catch(()=>{});throw e}finally{await browser.close()}
