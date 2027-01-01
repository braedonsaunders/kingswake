// Off a ship at a pier: the jump is a jump, and the eyes stay where they look.
import {voyage,wait} from './harness.mjs'
import assert from 'node:assert/strict'
const v=await voyage('ship-jump',({p,world})=>{p.shipless=false;world.w.time=900},{width:1280,height:720})
const {page}=v
try{
 await page.waitForFunction(()=>['nav','play'].includes(window.kw?.mode)&&window.kw.walker,null,{timeout:60000})
 const out={}
 for(const hold of ['short','long']){
  // Stand on the deck side of the plank, face the pier, off to one side of the plank.
  const at=await page.evaluate(()=>{
   const g=window.kw,d=g.dock();if(!d)return null
   const s=d.ship,a=d.plan.spots.filter(o=>o.l===0&&Math.abs(o.z-d.along)>1.1&&Math.abs(o.z)<10&&o.x*d.side>0).sort((l,r)=>d.side*(r.x-l.x))[0]
   const c=Math.cos(s.yaw),n=Math.sin(s.yaw),x=s.x+a.x*c-a.z*n,z=s.z+a.x*n+a.z*c
   const u=d.side*c,w=d.side*n
   Object.assign(g.walker,{x,z,y:a.y,aboard:true,gang:false,swim:false,yaw:Math.atan2(u,-w),pitch:-.2});g.pose?.()
   return {x,z,y:a.y,yaw:g.walker.yaw}
  })
  console.log(hold,JSON.stringify(at));assert.ok(at)
  await wait(700)
  await page.evaluate(()=>{const g=window.kw,L=window.trace=[];let n=0;const c=g.camera||g.view?.camera;const f=()=>{const q=g.walker;if(q)L.push([+performance.now().toFixed(0),+q.x.toFixed(3),+(q.y+(q.lift||0)).toFixed(3),+q.z.toFixed(3),+q.yaw.toFixed(3),+(q.pitch||0).toFixed(3),q.fall?1:0,q.aboard?1:0,q.swim?1:0]);if(n++<400)requestAnimationFrame(f)};f()})
  await page.keyboard.down('KeyW');await wait(120);await page.keyboard.press('Space')
  if(hold==='short'){await page.waitForFunction(()=>window.kw.walker.fall,null,{timeout:2500}).catch(()=>{});await page.keyboard.up('KeyW')}
  // Look round while in the air.
  for(let i=0;i<8;i++){await page.evaluate(()=>{const q=window.kw.walker;q.yaw+=.05});await wait(60)}
  await wait(500);await page.keyboard.up('KeyW');await wait(1500)
  const t=await page.evaluate(()=>window.trace)
  let jump=0,turn=0,flew=0,from
  for(let i=1;i<t.length;i++){
   const a=t[i-1],b=t[i],s=Math.max(.016,(b[0]-a[0])/1000),d=Math.hypot(b[1]-a[1],b[3]-a[3])
   jump=Math.max(jump,d-s*9);turn=Math.min(turn,b[4]-a[4])
   if(b[6]&&!a[6])from=b;if(from&&a[6]&&!b[6])flew=Math.hypot(b[1]-from[1],b[3]-from[3])
  }
  out[hold]={jump:+jump.toFixed(2),back:+turn.toFixed(3),flew:+flew.toFixed(2),end:t.at(-1),fell:!!from,frames:t.length}
  console.log(hold,JSON.stringify(out[hold]))
  await page.screenshot({path:(v.out||'output/ship-jump')+'/'+hold+'.png'})
  await wait(600)
 }
 for(const o of Object.values(out)){assert.ok(o.fell);assert.ok(o.jump<.35);assert.ok(o.back>-.03)}
 assert.deepEqual(v.errors||[],[])
}finally{await v.close()}
