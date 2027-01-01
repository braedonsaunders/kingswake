process.env.VITE_DIAG='1'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {narrowFleet} from './narrowFleet.js'
import {officer} from '../shared/officers.js'
import {vessel} from '../shared/navy.js'
const v=await voyage('convoy',ctx=>{
 narrowFleet(ctx)
 const o=ctx.p.ship.officers
 o.gunner=officer('Bess Fry','human','Hired')
 o.mage=officer('Scree','krell','Freed');o.mage.from='Old Mercy'
 o.bosun=officer('Krag','orc','Prize');o.bosun.from='Salt'
 o.boarding=officer('Susk','vesk','Hired')
 o.quartermaster=officer('Mallow Ash','elf','Hired')
},{width:1440,height:810,quality:'low',init:fakePad})
try{
 await v.until(s=>s.mode==='nav'&&s.nav?.page==='helm')
 const {page}=v,pad=thumbs(page,v.snap)
 await page.evaluate(()=>{
  const send=WebSocket.prototype.send
  WebSocket.prototype.send=function(d){setTimeout(()=>{if(this.readyState===1)send.call(this,d)},90)}
  document.querySelector('#navy').dispatchEvent(new WheelEvent('wheel',{deltaY:880,bubbles:true,cancelable:true}))
  window.dispatchEvent(new MouseEvent('mousemove',{movementX:1080,movementY:125}))
  setInterval(()=>window.dispatchEvent(new MouseEvent('mousemove',{movementX:1,movementY:0})),1200)
 })
 const film=process.env.STRIP&&await page.context().newCDPSession(page),frames=[]
 if(film){
  mkdirSync(v.out+'/film',{recursive:true})
  film.on('Page.screencastFrame',({sessionId,data,metadata})=>{
   film.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
   const t=metadata.timestamp
   if(frames.length&&t-frames.at(-1)<.065)return
   writeFileSync(v.out+'/film/'+frames.length+'.jpg',Buffer.from(data,'base64'))
   frames.push(t)
  })
  await film.send('Page.startScreencast',{format:'jpeg',quality:84,everyNthFrame:3})
 }
 const t=Date.now(),tick=async s=>{await wait(Math.max(0,t+1000*s-Date.now()));await v.snap('narrows-'+s);console.log(s,await page.evaluate(()=>[kw.p.ship,...kw.w.province.berths].map(o=>[o.x|0,o.z|0,o.speed|0,o.tactic])))}
 await tick(2)
 await page.keyboard.down('Backslash');await v.key('Digit1');await wait(360);await v.snap('wheel')
 await page.keyboard.up('Backslash');await wait(1800);await v.snap('flags')
 const first=await page.evaluate(()=>kw.p.ship.flagAt)
 assert.ok(first>680)
 await pad.down('A',0);await wait(320);await pad.down('R3');await wait(560)
 await pad.stick('R',0,-1);await wait(430);await v.snap('pad')
 await pad.down('R3',0);await wait(200);await pad.stick('R',0,0)
 await wait(550);console.log('hoist',await page.evaluate(()=>[kw.p.ship.hoist,kw.p.ship.flagAt,kw.w.time]))
 assert.ok(await page.evaluate(()=>kw.p.ship.flagAt)>first)
 if(process.env.STRIP)for(let s=8;s<=62;s+=6)await tick(s)
 if(film){
  await film.send('Page.stopScreencast')
  writeFileSync(v.out+'/film/strip.txt',frames.map((t,i)=>"file '"+i+".jpg'\nduration "+((frames[i+1]||t+.1)-t)).join('\n'))
  console.log('film',frames.length,frames.at(-1)-frames[0])
 }
 await v.key('Escape');await wait(380)
 await page.locator('[data-do=fleet-open]').click({timeout:3200});await wait(650);await v.snap('book')
 for(const [i,role] of [[0,'captain'],[0,'gunner'],[0,'mage'],[0,'bosun'],[3,'captain']]){
  const uid=await page.evaluate(i=>[kw.p.ship,...kw.w.province.berths][i].uid,i)
  if(i)await page.locator('[data-do=fleet-log-'+uid+']').click()
  await page.locator('[data-do=fleet-post-'+uid+'-'+role+']').click()
  await wait(340)
  await page.locator('.fleet-card').screenshot({path:v.out+'/portrait-'+i+role+'.jpg'})
  if(i)await v.snap('bell')
 }
 await page.locator('#dialog [data-do=resume]').click()
 await wait(600)
 const cur=await page.evaluate(()=>kw.p.ship)
 for(let i=0;i<5;i++)v.enemy({...vessel(-515-i,{x:cur.x-40+i*40,z:cur.z-205,yaw:1.74},'brig'),name:['Grackle','Hook','Briar','Breach','Iron'][i],active:true,anchor:false,sail:2,speed:6,testing:true})
 await v.key('KeyY')
 await wait(300)
 await page.evaluate(()=>window.dispatchEvent(new MouseEvent('mousemove',{movementX:-590,movementY:-80})))
 await page.keyboard.down('Backslash');await v.key('Digit2');await wait(430);await v.snap('attack');await page.keyboard.up('Backslash')
 await wait(4100);await v.snap('fight')
 await wait(6500);await v.snap('fight2')
 console.log('foes',await page.evaluate(()=>kw.w.fleet.enemies.map(e=>[e.name,e.x,e.z,e.tactic,e.hp,e.aimAt])))
 console.log('orders',await page.evaluate(()=>[kw.p.ship.hoist,...kw.w.province.berths.map(o=>[o.signal,o.tactic,o.hp])]))
 assert.ok(await page.evaluate(()=>kw.w.province.berths.filter(o=>o.signal==='Attack').length===4))
 assert.deepEqual(v.errors,[])
}catch(e){await v.snap('error');throw e}finally{await v.close()}
