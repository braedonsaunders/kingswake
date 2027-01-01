// Under way on a bad line: news held back and handed over in lumps. The hull must keep her way.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
const bad=process.env.LINE!=='good'
const v=await voyage('drift',({p,w})=>{
 const s=p.ship;p.shipless=false;p.travel=null;p.atYard=false;w.time=700
 Object.assign(s,{active:true,anchor:false,sail:3,canvas:1,x:-14000,z:-2200,yaw:1.6,speed:9,grace:1e9,ambush:1e9,total:0})
},{init:bad?()=>{
 let free=0
 // Late, but never out of turn: that does not happen on a line.
 const queue=[]
 Object.defineProperty(WebSocket.prototype,'onmessage',{set(f){this.addEventListener('message',e=>{
  const now=performance.now(),hold=Math.random()<.12?250+Math.random()*650:20+Math.random()*60
  free=Math.max(free,now+hold);queue.push(()=>f.call(this,e));setTimeout(()=>queue.shift()(),free-now)})}})
}:undefined})
try{
 await wait(5000)
 const run=await v.page.evaluate(async helm=>{
  const list=[];let last=0
  for(let i=0;i<700;i++){
   await new Promise(r=>requestAnimationFrame(r))
   const n=JSON.parse(render_game_to_text()).nav,t=performance.now();list.push([t,n.drawn.x,n.drawn.z,n.drawn.yaw,n.ship.speed*n.ship.warp])
  }
  return list
 })
 // Speed over the ground in steps of about a tenth of a second.
 const v0=[];for(let i=6;i<run.length;i+=6){const a=run[i-6],b=run[i];v0.push(Math.hypot(b[1]-a[1],b[2]-a[2])/((b[0]-a[0])/1000)/b[4])}
 v0.sort((a,b)=>a-b);const q=k=>v0[Math.floor(k*(v0.length-1))].toFixed(2)
 console.log(bad?'bad line':'good line','frames',run.length,'speed drawn / true: least',q(0),'5%',q(.05),'half',q(.5),'95%',q(.95),'most',q(1))
 assert.ok(q(0)>.4&&q(1)<1.8);assert.deepEqual(v.errors,[]);console.log('ok drift')
}finally{await v.close()}
