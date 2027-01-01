// What you can only see by being out there: the boat off the Goose Islands, dark
// lamp and lit, and the one that has the right of way in the fog.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {novemberAt} from '../shared/november.js'
import {fogAt} from '../shared/fog.js'
const which=(process.argv[2]||'burning,november,fog').split(',')
const at=(x,z,yaw,clock,more={})=>({p,w})=>{p.shipless=false;p.travel=null;p.atYard=false;w.time=clock;Object.assign(p.ship,{active:true,anchor:false,sail:2,canvas:.5,x,z,yaw,speed:4,grace:1e9,ambush:1e9,total:0});p.keeps=['lute'];more.set?.(w,p)}
async function play(name,setup,run){
 const v=await voyage('sky-'+name,setup)
 try{await v.page.waitForFunction(()=>JSON.parse(render_game_to_text()).nav,null,{timeout:60000});await wait(1500);await run(v);assert.deepEqual(v.errors,[]);console.log('ok',name)}
 catch(e){await v.snap('failed');console.log(JSON.stringify(await v.state().then(s=>({skies:s.skies,november:s.november,nav:s.nav?.ship}))));throw e}
 finally{await v.close()}
}
const seen=(v,id,t=60000)=>v.until(s=>s.skies?.seen.includes(id),t)
if(which.includes('burning')){
 // On a course to meet her, from half a mile off.
 const t=1640,s=novemberAt(t,false),x=s.x-Math.cos(s.yaw)*330+Math.sin(s.yaw)*620,z=s.z-Math.sin(s.yaw)*330-Math.cos(s.yaw)*620
 await play('burning',at(x,z,Math.atan2(s.x+Math.sin(s.yaw)*240-x,z-(s.z-Math.cos(s.yaw)*240)),t),async v=>{
  await v.snap('far');await seen(v,'burning',40000);await wait(900);await v.snap('book')
  await v.until(s=>s.november.k<.5,120000);await v.snap('going');await wait(3500);await v.snap('gone')
 })
}
if(which.includes('november')){
 const t=1700,s=novemberAt(t,true),x=s.x-Math.cos(s.yaw)*70+Math.sin(s.yaw)*260,z=s.z-Math.sin(s.yaw)*70-Math.cos(s.yaw)*260
 await play('november',at(x,z,s.yaw+Math.PI,t,{set:(w)=>{w.province.sites.open['fraser.lit']='Jory'}}),async v=>{
  await v.snap('near');await seen(v,'november',40000);await v.snap('past')
 })
}
if(which.includes('fog')){
 // Stay inside the dense bank for the full 34 s before it thins at dawn.
 const t=365,z=-2000,x=fogAt(t,-8000,z).front-650
 await play('fog',at(x,z,Math.PI/2+.4,t,{set:(w,p)=>Object.assign(p.ship,{sail:1,canvas:1/3})}),async v=>{
  await v.snap('in');await v.until(s=>s.november.fog,80000);for(let i=0;i<9;i++){await wait(5000);await v.snap('cross'+i)}
  // The entry is made when she vanishes, up to 92 s after the hail.
  await seen(v,'lantern',55000);await v.snap('book')
 })
}
