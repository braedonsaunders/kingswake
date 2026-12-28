// A key held down while the naming page opens is not part of the name, and a rock
// only talks about picks to somebody who has walked up to it.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {nearbyGrove,aimGrove} from '../shared/grove.js'
const X=-18390,Z=2271,{sin,cos,PI}=Math
process.env.VITE_DIAG='1'
let rock,spots
const v=await voyage('naming',({world,p,w})=>{
 p.travel={x:X,z:Z+7,y:world.atlas.height(X,Z+7),yaw:0,pitch:0,steps:0};p.ship.active=false;p.district='';p.tool='axe'
 Object.assign(p.goods,{wood:60,stone:40,ore:8,food:20});p.gold=40;w.time=600
 // A rock with nothing else in the way, from three metres off and from one.
 for(let r=20;r<400&&!rock;r+=20)for(let i=0;i<12&&!rock;i++)for(const n of nearbyGrove(world.atlas.source,X+r*sin(i),Z+r*cos(i),12)){
  if(n.type==='tree')continue
  for(let a=0;a<2*PI&&!rock;a+=.4){
   const at=d=>{const x=n.x-sin(a)*(d+n.radius),z=n.z+cos(a)*(d+n.radius);return {x,z,y:world.atlas.height(x,z),yaw:a}},far=at(2.7),near=at(.8)
   if([far,near].every(s=>s.y>.4&&Math.abs(s.y-n.y)<1&&aimGrove(world.atlas.source,s,{})?.id===n.id))rock=n,spots={far,near}
  }
 }
},{options:{god:true}})
const {page}=v,prompt=async()=>((await v.state()).prompt||'')
const land=async s=>{await page.evaluate(s=>{window.kwSend('soar',{op:'up'});setTimeout(()=>window.kwSend('soar',{op:'land',x:s.x,z:s.z,yaw:s.yaw}),250)},s);await wait(1100);await v.face(s.yaw,-.25);await wait(500)}
try{
 await wait(2500);assert(rock,'no rock to stand at')
 await land(spots.far);const far=await prompt();await v.snap('far')
 await land(spots.near);const near=await prompt();await v.snap('near')
 console.log({far,near});assert(!/pick/i.test(far),far);assert(/pick/i.test(near),near)
 await land({x:X,z:Z+7,yaw:0})
 await page.evaluate(([x,z])=>window.kwSend('expedition',{op:'plan',kind:'camp',x,z,r:0}),[X,Z])
 // Both keys go down before the page is there, and stay down for a while after.
 const end=Date.now()+9000;let open=0
 while(Date.now()<end&&(!open||Date.now()-open<1500)){await page.keyboard.down('w');await page.keyboard.down('d');if(!open&&await page.$('#hold-name'))open=Date.now();await wait(35)}
 assert(open,'the naming page never opened')
 const held=await page.$eval('#hold-name',e=>[e.value,e.defaultValue]);await page.keyboard.up('w');await page.keyboard.up('d')
 console.log({held});assert.equal(held[0],held[1])
 await page.keyboard.type('Wolfe Bay',{delay:40});const typed=await page.$eval('#hold-name',e=>e.value);await v.snap('name');console.log({typed});assert.equal(typed,'Wolfe Bay')
 await page.keyboard.press('Enter');await wait(1200);await v.snap('named')
 assert.deepEqual(v.errors,[]);console.log('naming ok')
}finally{await v.close()}
