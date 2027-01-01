// A ship is solid to somebody in the water, and theirs has a ladder.
// node tests/hull.mjs
process.env.VITE_DIAG='1'
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {specs} from '../shared/navy.js'
const X=-14000,Z=-2200
let h
const v=await voyage('hull',({p,w,world})=>{
 w.time=+(process.env.T||640);p.shipless=false;p.quests={rev:0,track:'',open:{},done:{},stays:[]}
 Object.assign(p.ship,{active:true,anchor:true,sail:0,canvas:0,x:X,z:Z,yaw:.4,speed:0,grace:1e9,ambush:1e9,total:0});h=specs(p.ship)
 const a=.4+Math.PI/2;p.travel={x:X+Math.sin(a)*14,z:Z-Math.cos(a)*14,y:-.9,yaw:a+Math.PI,pitch:0,steps:0,swim:true,depth:0};p.district=''
},{quality:process.env.Q||'balanced'})
const {page}=v;page.setDefaultTimeout(5000)
const where=()=>page.evaluate(()=>{const g=window.kw,q=g.walker,s=g.p.ship;return q?{x:q.x,z:q.z,swim:q.swim,s:{x:s.x,z:s.z,yaw:s.yaw},prompt:document.querySelector('#prompt').innerText}:{sea:!!g.helm||g.mode}})
try{
 await v.until(s=>s.mode==='play',60000);await wait(2500)
 let m=await where();console.log(JSON.stringify(m))
 await v.face(m.s.yaw-Math.PI/2,.02);await v.snap('1-from-the-water')
 await page.keyboard.down('KeyW');let least=1e9
 for(let i=0;i<30;i++){await wait(150);m=await where();const dx=m.x-m.s.x,dz=m.z-m.s.z,b=Math.abs(dz*Math.sin(m.s.yaw)+dx*Math.cos(m.s.yaw));least=Math.min(least,b)}
 await page.keyboard.up('KeyW');await wait(500);m=await where();console.log('nearest',least.toFixed(2),'half beam',(h.B/2).toFixed(2),m.prompt.replace(/\n/g,' '))
 await v.snap('2-against-the-planks');assert.ok(least>h.B/2-.2&&least<h.B/2+1.6);assert.match(m.prompt,/Climb aboard/)
 await v.key('KeyE',90);await v.until(s=>s.mode==='nav',20000);await wait(2500);await v.snap('3-aboard')
 console.log(JSON.stringify(await page.evaluate(()=>({travel:window.kw.p.travel,yard:window.kw.p.atYard,active:window.kw.p.ship.active}))))
 assert.deepEqual(v.errors,[]);console.log('ok hull')
}catch(e){console.log(e.stack.slice(0,600));process.exitCode=1}
await v.close()
