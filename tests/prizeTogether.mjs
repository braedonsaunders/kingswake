// Two browsers on the same lake. Bring two helms to the intercept,
// hail from the wheel and watch the same captain answer both crews.
import assert from 'node:assert/strict'
import {voyage,known,pulse,wait} from './harness.mjs'
import {encounter} from './prizeFixture.mjs'
import {bearing,offset,specs} from '../shared/navy.js'
process.env.VITE_DIAG='1'
const {s,e,f}=encounter('raid',{hull:'swift',time:122,distance:176})
const ships=[-34,34].map(x=>{
 const q={...s,...offset(s,x,0),anchor:true,sail:0,canvas:0,crew:specs(s).hands,total:9000}
 q.yaw=bearing(q,e)
 return q
})
const v=await voyage('prizeTogether',({w,p,world})=>{
 w.time=122
 for(const [i,o] of [p,world.add('iris','Iris')].entries()){
  o.shipless=false;o.atYard=false;o.travel=null
  if(o.first)o.first.s=3
  Object.assign(o.ship,ships[i],{id:o.id})
 }
},{width:1440,height:810,quality:'low',options:{chosenFor:'benchmark'},preload:'./tests/fightFixture.mjs'})
try{
 const a=v.page,ctx=await a.context().browser().newContext({viewport:{width:1440,height:810}}),b=await ctx.newPage()
 // As in voyage(), the menu socket closes when Continue opens the lake.
 b.on('pageerror',err=>{if(err.message!=='WebSocket closed without opened.')v.errors.push(err.message)})
 await b.addInitScript(pulse)
 await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'low',chosenFor:'benchmark',mute:true})})
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]')
 await b.waitForFunction(()=>window.kw?.mode==='nav'&&document.getElementById('loading').hidden,null,{timeout:90000})
 await v.ask(`({world,w,arg})=>{
  w.time=122
  Object.assign(w.fleet,{enemies:[arg.e],hunts:arg.hunts,shots:[],events:[],seq:arg.seq})
  for(const [i,p] of [...world.active.values()].entries())Object.assign(p.ship,arg.ships[i],{id:p.id})
 }`,{e,ships,hunts:f.hunts,seq:f.seq})
 for(const page of [a,b]){
  await page.bringToFront()
  await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).nav?.interaction==='pursue',null,{timeout:14000})
  await page.keyboard.press('f')
  await page.waitForFunction(()=>kw.w.fleet.enemies.some(o=>o.hunt==='raid'&&o.ruse?.hands.includes(kw.p.ship.id)),null,{timeout:7000})
 }
 const hands=await v.ask("({w})=>w.fleet.enemies.find(o=>o.hunt==='raid').ruse.hands")
 assert.equal(new Set(hands).size,2)
 for(const [i,page] of [a,b].entries()){
  await page.bringToFront()
  await page.waitForFunction(()=>kw.w.fleet.enemies.some(o=>o.hunt==='raid'&&o.ruse?.hands.length===2&&o.ruse.pass>0),null,{timeout:18000})
  await wait(800)
  await page.screenshot({path:v.out+'/pike-'+i+'.jpg',quality:92})
  assert.deepEqual(await page.evaluate(()=>[...kw.safe.seen]),[])
 }
 assert.deepEqual(v.errors,[])
 console.log('Two sloops joined Pike and saw the volley',hands)
}catch(err){await v.snap('failure');throw err}finally{await v.close()}
