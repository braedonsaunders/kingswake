// Two already patrolling ships intercepted in their own waters.
// Set up the approach. Let the real helm prompt and server begin each pursuit.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {encounter} from './prizeFixture.mjs'
import {seaPrizes} from '../shared/seaPrizes.js'
import {vessel,bearing} from '../shared/navy.js'
import {fakePad,thumbs} from './gamepad.mjs'
process.env.VITE_DIAG='1'
function lake(id){
 const {w,p,e,s,f}=encounter(id,{distance:176})
 s.sail=s.canvas=0;s.anchor=true;s.total=9000;s.yaw=bearing(s,e)
 if(p.first)p.first.s=3
 return {time:w.w.time,ship:s,enemies:f.enemies.filter(a=>a.hunt===id),hunts:f.hunts,seq:f.seq}
}
const start=lake('night')
const v=await voyage('prizes',({w,p})=>{
 w.time=start.time;p.travel=null;p.shipless=false;p.atYard=false
 if(p.first)p.first.s=3
 Object.assign(p.ship,start.ship)
 Object.assign(w.fleet,{enemies:start.enemies,hunts:start.hunts,seq:start.seq})
},{width:1600,height:900,init:fakePad,quality:'high',options:{chosenFor:'benchmark'},network:{latency:90,downloadThroughput:-1,uploadThroughput:-1},preload:'./tests/fightFixture.mjs',before:async page=>{
 await page.route('**/src/navy.js*',async route=>{
  const reply=await route.fetch()
  await route.fulfill({response:reply,body:(await reply.text()).replace('if(active&&g.scope.aloft',`
   if(window.rigView){
    let [name,eye,target,angle]=window.rigView
    const m=Array.from(marks.values()).find(o=>o.q&&(name===o.q.hull||name===o.q.hunt&&!o.q.post))
    if(m){
     const root=m.model.root
     if(typeof target==='string'){
      const item=root.getObjectByName(target)
      if(!item)return
      const o=item.position
      target=[o.x,o.y+1,o.z]
      eye=[o.x+eye[0],o.y+eye[1],o.z+eye[2]]
     }
     camera.position.copy(root.localToWorld(new T.Vector3(...eye)))
     camera.lookAt(root.localToWorld(new T.Vector3(...target)))
     camera.fov=angle
     window.gotView=name
    }
   }
   if(active&&g.scope.aloft`)})
 })
}})
const {page}=v,pad=thumbs(page,v.snap)
async function picture(id,name,eye,target,angle=46){
 await page.evaluate(o=>{window.gotView=null;window.rigView=o},[id,eye,target,angle])
 await page.waitForFunction(id=>window.gotView===id,id,{timeout:12000})
 const hide=await page.addStyleTag({content:'body > *:not(#game){visibility:hidden!important}'})
 await wait(1400);await v.snap(name)
 await hide.evaluate(el=>el.remove())
 await page.evaluate(()=>window.rigView=null)
}
try{
 await v.until(o=>o.mode==='nav')
 if(!process.env.PARTS)for(const id of ['night','tongs']){
  if(id==='tongs')await v.ask('({w,p,arg})=>{w.time=arg.time;Object.assign(p.ship,arg.ship);Object.assign(w.fleet,{enemies:arg.enemies,hunts:arg.hunts,seq:w.fleet.seq+300})}',lake(id))
  await wait(2200)
  await v.until(o=>o.nav?.interaction==='pursue',9000)
  await v.snap(id+'-offer')
  if(id==='night')await page.keyboard.press('f')
  else{await pad.down('A',0);await wait(500);await pad.press('X',220)}
  await wait(550)
  assert.ok(await v.ask('({w,arg})=>w.fleet.enemies.some(q=>q.hunt===arg&&q.ruse)',id),id)
  await picture(id,id+'-bow',id==='night'?[19,8,33]:[21,7,-27],id==='night'?[0,8,4]:[0,6,-3])
  await picture(id,id+'-beam',[39,6,0],id==='night'?[0,9,3]:[0,6,-1])
  await picture(id,id+'-600',[600,3,0],[0,6,0],7)
  // The wheel views come from the live trial ticks in prizeHelm.
 }
 for(const hull of ['skiff','crown']){
  const s=vessel(1,{id:'west',x:-17000,z:1500,yaw:0},hull)
  Object.assign(s,{active:true,total:9000,grace:1e9,ambush:1e9,relics:{bow:'night',stern:'tongs'}})
  await v.ask("({w,p,arg})=>{w.time=780;w.fleet.enemies=[];p.seaPrizes={night:true,tongs:true};Object.assign(p.ship,arg)}",s)
  await wait(2400)
  if(hull==='skiff')await picture(hull,'skiff',[5,3.1,4.5],[0,.94,0],52)
  else{
   await picture(hull,'cage',[-4,1.7,.9],'Wick’s cage',49)
   await picture(hull,'shears',[4,1.7,.9],'Bell’s shears',49)
  }
 }
 if(process.env.PARTS){
  const parts=Object.keys(seaPrizes),bow=parts.filter(k=>seaPrizes[k].end==='bow'),stern=parts.filter(k=>seaPrizes[k].end==='stern')
  for(let i=0;i<bow.length;i++){
   const relics={bow:bow[i],stern:stern[i]}
   await v.ask('({p,arg})=>{p.ship.relics=arg.relics;p.seaPrizes=Object.fromEntries(arg.parts.map(k=>[k,true]))}',{relics,parts})
   await wait(1600)
   for(const [end,key] of Object.entries(relics)){
    if(['night','tongs'].includes(key))continue
    await picture('crown',key,[end==='bow'?-4:4,1.8,1.4],seaPrizes[key].name,47)
   }
  }
 }
 await page.keyboard.press('Tab');await wait(600)
 await v.snap('orders')
 if(process.env.PARTS){
  for(let i=0;i<35;i++){
   await page.keyboard.press('ArrowDown')
   if(await page.evaluate(()=>document.activeElement.dataset.nav==='fitting/needle'))break
  }
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.nav),'fitting/needle')
  await page.keyboard.press('Enter');await wait(550)
  assert.equal(await v.ask('({p})=>p.ship.relics.bow'),'needle')
  await pad.down('A',0);await wait(500)
  await pad.lean('Orders')
  await pad.reach('fitting/night')
  await pad.press('A',150);await wait(520)
  await page.keyboard.press('Tab');await wait(600)
 }
 await page.keyboard.press('5')
 await wait(640)
 assert.ok(await v.ask('({w,p})=>p.ship.wakesUntil>w.time'),'keyboard cage')
 await pad.lean('Orders')
 await pad.reach('fitting/tongs')
 await v.ask('({p})=>{p.ship.fouled=4}')
 await pad.press('A',150)
 await wait(450)
 assert.ok(await v.ask('({w,p})=>p.ship.fouled===0&&p.nextRelic?.tongs>w.time'),'controller shears')
 assert.deepEqual(await page.evaluate(()=>[...kw.safe.seen]),[])
 assert.deepEqual(v.errors,[])
}catch(e){await v.snap('failure');console.error(v.errors.slice(0,3));throw e}finally{await v.close()}
