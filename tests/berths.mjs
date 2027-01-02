import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {harbours} from '../shared/harbours.js'
import {jettyEnd} from '../shared/works.js'
import {pullUp} from '../server/navy.js'
import {bearing} from '../shared/navy.js'
import {fakePad,thumbs} from './gamepad.mjs'

const v=await voyage('berths',({world,p,w})=>{
 p.shipless=false;p.gold=1600;w.time=570;p.goods.wood=2
 const land=w.province
 function build(kind,x,z,r=0){
  p.travel={x:x+4,z:z+5,y:world.atlas.height(x+4,z+5),yaw:0,pitch:0,steps:0}
  const n=land.builds.length
  world.action(p,{type:'expedition',op:'plan',kind,x,z,r})
  const b=land.builds[n];assert.ok(b,kind);Object.assign(b,{done:true,count:b.total,paid:{...b.cost}})
 }
 build('camp',-16217,-2207)
 const h=land.holds[0];h.grade=2
 Object.assign(land.hearths[h.id].stock,{wood:300,stone:200,ore:60,food:80,gold:200})
 build('harbour',-16208,-2240,2);build('harbour',-16175,-2240,2)
 const [a,b]=harbours(land)
 p.travel=null;p.atYard=true;pullUp(world,p.ship,a)
 p.ship.plans={heron:{hull:'heron',fit:p.ship.fit}}
 world.action(p,{type:'navy',op:'refit',design:{name:'Seabird',fit:p.ship.fit,hull:'heron'},rev:p.ship.rev})
 assert.equal(p.ships[0].port,b.id)
 const end=jettyEnd(b.own,0,2)
 p.travel={x:end.x,z:end.z,y:b.own.y,steps:0,yaw:bearing(end,p.ships[0]),pitch:-.07};p.atYard=false;p.district=''
},{width:1440,height:810,init:fakePad})
try{
 const {page,snap}=v,pad=thumbs(page,snap)
 await pad.down('A',0);await wait(1200)
 await snap('pier')
 console.log((await page.locator('body').innerText()).slice(-400))
 if(process.env.WALK)await pad.push('L',0,-1,1900)
 else await pad.press('X')
 await wait(1400)
 await snap('deck')
 assert.ok(await page.evaluate(()=>window.kw.walker.aboard&&window.kw.p.ship.name==='Daybreak'))
 await pad.push('R',process.env.WALK?-.8:.34,.12,process.env.WALK?840:1100)
 await snap('alongside');assert.deepEqual(v.errors,[])
}finally{await v.close()}
