// As in prizeHelm, stop the fight for the camera, here as the last
// hand falls and the captain comes into sword reach.
import {voyage,wait} from './harness.mjs'
import {boardTrial} from './prizeBoard.mjs'
import {bearing} from '../shared/navy.js'
import assert from 'node:assert/strict'
process.env.VITE_DIAG='1'
for(const id of process.argv.length>2?process.argv.slice(2):['night','tongs']){
 let key
 const stats=await boardTrial(id,undefined,({w,p,s,e,foes,gap})=>{
  if(key||foes.length!==1||foes[0].kind!=='captain'||gap>3.7)return
  const {time}=w,{travel,tool,gear,worn}=p
  key=structuredClone({time,travel,tool,gear,worn,ship:s,foes,enemies:w.fleet.enemies.filter(o=>o.hunt===id),yaw:bearing(travel,foes[0])})
 })
 assert.equal(stats.result,'won')
 assert.ok(key)
 const v=await voyage('prizeDeck',({p,w})=>{
  p.travel=null;p.shipless=false;p.atYard=false
  p.gear=key.gear;p.worn=key.worn;p.tool=key.tool
  if(p.first)p.first.s=3
  w.time=key.time
  Object.assign(p.ship,key.ship,{board:null})
 },{width:1600,height:900,quality:'high',options:{chosenFor:'benchmark'},preload:'./tests/fightFixture.mjs'})
 try{
  await v.ask(`({world,w,p,arg})=>{
   world.tick=()=>{}
   w.time=arg.time;w.fleet.enemies=arg.enemies
   w.province.enemies=arg.foes
   Object.assign(p.ship,arg.ship)
   Object.assign(p,{gear:arg.gear,worn:arg.worn,tool:arg.tool,travel:arg.travel,district:''})
   world.emit({type:'expedition',only:p.id,travel:p.travel,district:'',atYard:false,tool:p.tool})
  }`,key)
  await v.until(o=>o.boarding?.men.length===1,8000)
  await wait(1250);await v.face(key.yaw,id==='night'?.34:-.13);await wait(1000)
  await v.snap(id+'-captain')
  assert.deepEqual(await v.page.evaluate(()=>[...kw.safe.seen]),[])
  assert.deepEqual(v.errors,[])
 }catch(e){await v.snap('failure');throw e}finally{await v.close()}
}
