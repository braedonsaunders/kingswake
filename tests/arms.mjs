import {setRank} from '../shared/growth.js'
// Equip through both wheels, shoot, set a trap, recover it and throw smoke.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {clearing} from './huntSites.mjs'
import {arms,expendables} from '../shared/weapons.js'
process.env.VITE_DIAG='1'
const v=await voyage('arms',({world,p})=>{
 clearing(world,p,'deer',19)
 setRank(p,'marksman',20);p.gear.bow=2
 p.worn={body:'coat',hands:'hideGloves',shield:'targe'}
 for(const k of Object.values(p.worn))p.gear[k]=1
 for(const k in arms)p.gear[k]=2
 for(const k in expendables)p.goods[k]=3
 p.belt=['boardingaxe','spear','knife','maul','bow','throwknife','tripbell','smokepot']
},{width:1280,height:720,init:fakePad})
const {page,key,snap}=v,pad=thumbs(page,snap)
const read=()=>page.evaluate(()=>{
 const {p,w}=window.kw
 return {tool:p.tool,arrow:p.arrowKind,broad:p.goods.broadhead,fields:w.province.fields?.map(o=>o.k)||[],bell:p.goods.tripbell,smoke:p.goods.smokepot}
})
const until=async check=>{
 for(let i=0;i<60;i++){const s=await read();if(check(s))return s;await wait(64)}
 throw Error('No '+check+' at '+JSON.stringify(await read()))
}
try{
 await pad.down('LT',0);await wait(720)
 await page.keyboard.down('KeyR')
 await page.waitForSelector('#quick-arms:not([hidden])',{timeout:3000})
 await page.mouse.move(640,360);await page.mouse.move(640,87,{steps:5});await wait(110)
 await snap('equipment')
 await page.keyboard.up('KeyR')
 await until(s=>s.tool==='boardingaxe')
 await wait(530);await snap('axe')
 for(const [i,k] of ['spear','knife','maul'].entries()){
  await key('Digit'+(i+2))
  await until(s=>s.tool===k);await wait(650);await snap(k)
 }
 await pad.down('LB');await wait(420)
 await pad.press('RB');await pad.press('RB');await pad.press('RB')
 await pad.stick('R',1,0);await wait(175);await snap('arrows')
 await pad.down('LB',0);await wait(120);await pad.stick('R',0,0)
 await until(s=>s.tool==='bow'&&s.arrow==='broadhead')
 await pad.press('R3');await until(s=>s.arrow==='bodkin')
 for(const k of ['hemlockarrow','firearrow','plain','broadhead']){await key('KeyX');await until(s=>s.arrow===k)}
 await pad.down('LT');await wait(910);await snap('bow')
 await pad.press('RT');await pad.down('LT',0);await until(s=>s.broad===2)
 await key('Digit7');await wait(950);await v.face(0,-.51);await wait(180)
 await pad.press('RT')
 await until(s=>s.fields.includes('tripbell')&&s.bell===2)
 await wait(550);await snap('bell')
 await pad.press('X')
 await until(s=>s.bell===3&&s.fields.length===0)
 await key('Digit8');await wait(960);await snap('arc')
 await page.mouse.down();await wait(90);await page.mouse.up()
 await until(s=>s.smoke===2&&s.fields.includes('smokepot'))
 await wait(1500);await snap('smoke')
 assert.deepEqual(v.errors,[])
 console.log(await read())
}catch(e){await snap('failed');throw e}finally{await v.close()}
