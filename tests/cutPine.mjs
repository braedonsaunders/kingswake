import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {nearbyGrove} from '../shared/grove.js'
import {treeStrikes} from '../shared/woods.js'
let n
const v=await voyage('cutPine',({ashore,w,p,world})=>{
 n=nearbyGrove(world.atlas.source,-21000,383,65).find(n=>n.type==='tree'&&n.form%4===0&&n.s>.8&&n.y>1)
 ashore(n.x,n.z+1.93);p.travel.pitch=-.34
 w.time=675;p.shipless=false;p.district='';p.tool='axe'
},{width:1280,height:720,quality:'high'})
try{
 const chop=async()=>{await v.page.evaluate(()=>kwSend('expedition',{op:'attack'}));await wait(480)}
 await chop();await v.snap('notch')
 for(let i=1;i<treeStrikes(n);i++)await chop()
 await wait(2400);await v.snap('fallen')
 await chop();await v.snap('limbed')
 await chop();await v.snap('split')
 await v.key('KeyE');await wait(700)
 console.log(await v.page.evaluate(()=>[kw.p.goods.wood,kw.w.province.piles.length]))
 assert.equal(await v.page.evaluate(()=>kw.p.goods.wood),6)
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
