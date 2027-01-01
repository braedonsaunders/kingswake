// Sit down at the inn, have supper, stand up again, and still see where one is going.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {townAt} from '../shared/lakeside.js'
process.env.VITE_DIAG='1'
let tables
const v=await voyage('supper',({world,p,w})=>{
 world.action(p,{type:'expedition',op:'land',port:'west'});p.shipless=false;w.time=1500;p.gold=60
 const t=townAt(world.atlas,p.travel.x,p.travel.z),l=t.lots.find(l=>l.room);tables=[]
 for(let x=-l.w/2+.6;x<l.w/2-.5;x+=.45)for(let z=-l.d/2+.6;z<l.d/2-.5;z+=.45){const q=t.world(l.x+x,l.z+z);if(!t.blocked(q.x,q.z))tables.push({x:q.x,z:q.z,y:l.y})}
 Object.assign(p.travel,tables[Math.floor(tables.length/2)],{y:t.level(l.x,l.z)+.1})
},{options:{god:true}})
const {page}=v,prompt=async()=>(await v.state()).prompt||'',go=s=>page.evaluate(s=>{window.kwSend('soar',{op:'up'});setTimeout(()=>window.kwSend('soar',{op:'land',...s}),200)},s)
const picture=async()=>(await page.screenshot({clip:{x:300,y:150,width:800,height:420}})).toString('base64')
try{
 await wait(2500);let ok=false
 // Whichever table is free just now.
 for(const s of tables){for(const yaw of [0,1.57,3.14,4.71]){if(!yaw){await go({...s,yaw});await wait(700)}await v.look(yaw,-.35);await wait(230);if(/at the table/.test(await prompt())){ok=true;break}}if(ok)break}
 assert(ok,'no free table');await v.key('KeyE');await wait(1800);assert.match(await prompt(),/Breakfast|Lunch|Supper/);await v.key('KeyQ');await wait(700);await v.snap('served');await wait(1300);await v.snap('taken');await wait(850);await v.snap('supper')
 // The way back up is there however long one sits, and what is left is the bowl.
 await wait(8200);await v.snap('eaten');assert.match(await prompt(),/Stand up/);assert.equal(await page.evaluate(()=>getComputedStyle(document.getElementById('prompt')).opacity),'1','the way up has faded')
 await v.key('KeyE');await wait(1800);const a=await picture();await v.snap('up')
 const q=(await v.state()).travel;await v.face(q.yaw+1.6,-.1);await wait(600);const b=await picture();await v.snap('turned')
 assert.deepEqual(v.errors,[]);assert.notEqual(a,b,'the picture has stopped');console.log('supper ok')
}finally{await v.close()}
