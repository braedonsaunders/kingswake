// One player at the wheel, another looking across the water with a glass.
import assert from 'node:assert/strict'
import {voyage,known,pulse,wait} from './harness.mjs'
import {shipParts} from '../shared/seaPrizes.js'
import {vessel} from '../shared/navy.js'
process.env.VITE_DIAG='1'
const pairs=[['toll','gold'],['press','gate'],['snip']]
const ships=[0,-200].map((x,i)=>({...vessel(i+1,{id:'west',x:x-17000,z:1500,yaw:i?Math.PI/2:0},'brig'),active:true,kits:i?0:2,total:9000,grace:1e9,ambush:1e9}))
async function view(page){
 await page.route('**/src/navy.js*',async route=>{
  const reply=await route.fetch()
  const body=(await reply.text()).replace('const y=viewYaw=s.yaw+angle','travel=1;const y=viewYaw=s.yaw+angle')
  await route.fulfill({response:reply,body:body.replace('if(active&&g.scope.aloft',`
   if(window.part){
    const target=Array.from(marks.values()).find(o=>o.q?.id===window.part.id)
    const piece=target?.model.root.getObjectByName(window.part.name)
    if(piece&&piece.parent.visible){
     camera.lookAt(piece.localToWorld(new T.Vector3(0,1.1,0)))
     camera.fov=window.part.id===s.id?54:7
     window.readyPart=window.part.name
    }
   }
   if(active&&g.scope.aloft`)})
 })
}
const v=await voyage('prizeUpgrades',({w,p,world})=>{
 w.time=740
 for(const [i,o] of [p,world.add('iris','Iris')].entries()){
  o.shipless=false;o.atYard=false;o.travel=null
  if(o.first)o.first.s=3
  Object.assign(o.ship,ships[i],{id:o.id})
 }
 p.seaPrizes=Object.fromEntries(pairs.flat().map(k=>[k,true]))
},{width:1600,height:900,quality:'low',options:{chosenFor:'benchmark'},before:view,preload:'./tests/fightFixture.mjs'})
try{
 const a=v.page,ctx=await a.context().browser().newContext({viewport:{width:1600,height:900}}),b=await ctx.newPage()
 b.on('pageerror',err=>{if(err.message!=='WebSocket closed without opened.')v.errors.push(err.message)})
 await view(b)
 await b.addInitScript(pulse)
 await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'low',chosenFor:'benchmark',mute:true})})
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]')
 await b.waitForFunction(()=>window.kw?.mode==='nav'&&document.getElementById('loading').hidden,null,{timeout:90000})
 const id=await v.ask('({p})=>p.id')
 for(const page of [a,b])await page.addStyleTag({content:'body > *:not(#game){visibility:hidden!important}'})
 if(!process.env.TRANSFER_ONLY)for(const keys of pairs){
  await v.ask('({p,arg})=>{p.ship.relics=arg}',{bow:keys[0],stern:keys[1]})
  for(const page of [a,b]){
   await page.bringToFront()
   for(const key of keys){
    await page.evaluate(o=>{window.part=o}, {name:shipParts[key].name,id})
    await page.waitForFunction(()=>window.readyPart===window.part.name,null,{timeout:15000})
    await wait(650)
    await page.screenshot({path:v.out+'/'+key+(page===a?'-helm':'-200')+'.jpg',quality:94})
   }
   assert.deepEqual(await page.evaluate(()=>[...kw.safe.seen]),[])
  }
 }
 await a.bringToFront()
 await v.ask('({world,p})=>{for(const o of world.active.values())if(o!==p)o.ship.x=p.ship.x-60}')
 await a.keyboard.press('Tab');await wait(420);await a.keyboard.press('6')
 await a.waitForFunction(()=>kw.p.ship.relics?.stern==='gold',null,{timeout:8500})
 await a.keyboard.press('Tab');await wait(420);await a.keyboard.press('6')
 await a.waitForFunction(()=>kw.p.ship.kits===1,null,{timeout:8500})
 await b.bringToFront()
 await b.waitForFunction(()=>kw.p.ship.kits===1,null,{timeout:8500})
 assert.deepEqual(v.errors,[])
 console.log('Five fittings from the wheel and 200 m. One kit sent and received.')
}catch(err){await v.snap('failure');console.error(v.errors.slice(0,3));throw err}finally{await v.close()}
