// Place the helm next to Martha's dismasted ship at the grapple. The
// captain still has to send the marines across and call the last order.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {encounter} from './prizeFixture.mjs'
import {inChest} from '../shared/prize.js'
import {huntById} from '../shared/patrols.js'
import {offset,specs,clashTime} from '../shared/navy.js'
import {copper} from '../shared/purse.js'

const {s,e,f}=encounter('toll',{time:680,hull:'brig'})
Object.assign(s,offset(e,-21,0),{active:true,speed:0,sail:0,canvas:0,anchor:true,crew:specs(s).hands,total:9000})
Object.assign(e,{rig:0,struck:true,crew:1,speed:0,turn:0})
const v=await voyage('hunt-money',({w,p})=>{
 w.time=680
 Object.assign(p,{travel:null,atYard:false,shipless:false,gold:.001})
 if(p.first)p.first.s=3
 Object.assign(p.ship,s,{id:p.id})
},{quality:'low',width:1366,height:768,preload:'./tests/fightFixture.mjs'})
const {page}=v
try{
 await v.until(o=>o.mode==='nav',65000)
 await v.ask(`({p,w,world,arg})=>{
  Object.assign(w.fleet,{enemies:[arg.e],hunts:arg.hunts,shots:[],events:[],seq:arg.seq})
  Object.assign(p.ship,arg.s,{id:p.id})
  world.action(p,{type:'navy',op:'board',id:arg.e.id,rev:p.ship.rev})
  if(!p.ship.board)throw Error('Grapple failed')
 }`,{e,s,hunts:f.hunts,seq:f.seq})
 await page.waitForSelector('[data-nav=marines]',{timeout:12000})
 await v.key('KeyQ')
 await page.waitForSelector('[data-nav^="fight/"]')
 for(let i=0;i<45;i++){
  const b=await page.evaluate(()=>{
   const b=kw.p.ship.board
   return b&&{left:b.until-kw.w.time,stance:b.stance}
  })
  if(!b)break
  if(b.left<clashTime-.65)await page.locator('[data-nav="fight/'+b.stance+'"]').click({timeout:1500}).catch(()=>{})
  await wait(320)
 }
 await page.waitForFunction(()=>kw.p.ship.prizes===1,null,{timeout:12000})
 await wait(350)
 await v.snap('paid')
 const total=inChest(e)+huntById.get(e.hunt).bounty+(7+specs(e).guns*3)*2+11
 const read=await v.ask('({world})=>new world.constructor(JSON.parse(JSON.stringify(world.save()))).people.rowan.gold')
 assert.equal(copper(read),1+copper(total))
 assert.equal(await page.evaluate(()=>kw.p.gold),read)
 assert.doesNotMatch(await page.locator('body').innerText(),/undefined|NaN|\d+\.\d{6}/)
 assert.deepEqual(v.errors,[])
 console.log('Hunt, chest, capture and reload in copper',copper(read))
}catch(error){
 console.error(error.message,await page.evaluate(()=>[kw.p.ship.board,kw.p.gold,kw.p.ship.prizes]))
 await v.snap('error')
 throw error
}finally{await v.close()}
