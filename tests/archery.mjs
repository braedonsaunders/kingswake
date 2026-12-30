// The Long Shoot, from Dibble to the prize, with a mouse. SKILL=0 never misses
// on purpose; anything higher shakes the hand, in thousandths of a radian.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {marks,butts,file,lead,push,shown,clear} from '../shared/archery.js'
const skill=+(process.env.SKILL||0)/1000,first=process.env.WON!=='1'
const v=await voyage(process.env.NAME||'archery',({p,w,beside})=>{
 w.time=+process.env.CLOCK||700;beside('fleche','dibble',2,.5);p.keeps=['lute',...first?[]:['gilt']];p.name='Rowan'
})
const {page}=v,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
async function aim(yaw,pitch){
 for(let i=0;i<7;i++){
  const q=(await v.state()).travel,k=.0021*.42,dx=wrap(yaw-q.yaw),dy=pitch-q.pitch
  if(Math.abs(dx)<k*.6&&Math.abs(dy)<k*.6)break
  await page.evaluate(([a,b])=>document.dispatchEvent(new PointerEvent('pointermove',{movementX:a,movementY:b})),[Math.max(-110,Math.min(110,Math.round(dx/k))),Math.max(-90,Math.min(90,Math.round(-dy/k)))])
  await wait(24)
 }
}
try{
 await wait(2500);await v.snap('0');await v.use('fleche','dibble');await v.until(s=>s.page==='talk');await v.snap('talk')
 await page.click('[data-say="0"]');await v.until(s=>s.butts?.phase==='gather');await wait(700);await v.snap('gather')
 await v.walk(butts.x-1.2,butts.z-13.2);await v.face(0,.03)
 assert.equal((await v.state()).tool||'bow','bow')
 await page.mouse.move(700,420)
 for(const [i,m] of marks.entries()){
  await v.until(s=>s.butts?.mark===i&&s.butts.phase==='mark',60000);await wait(900);await v.snap(m.id+'-call')
  for(let n=0;n<m.n;n++){
   await page.mouse.down({button:'right'})
   let s=await v.until(s=>s.butts.now>s.butts.from+.2+n*.2,20000)
   const shake=()=>(Math.random()-.5)*2*skill,e=[shake(),shake()]
   for(let tries=0;tries<70;tries++){
    s=await v.state();const t=s.butts.now+.09,q=s.travel,pos={x:q.x-butts.x,y:q.y+1.67,z:q.z-butts.z}
    if(m.many&&!shown(t)||m.id==='bell'&&!clear(t)){await wait(60);continue}
    const off=m.id==='pike'?[.62,.07]:[0,0],{v:g}=lead(pos,m,t,push(t),{off}),yaw=Math.atan2(g.x,-g.z),el=Math.atan2(g.y,Math.hypot(g.x,g.z)),pitch=el-.041*Math.cos(el-.04)
    await aim(yaw+e[0],pitch+e[1]);const o=(await v.state()).travel
    if(tries>1&&Math.hypot(wrap(o.yaw-yaw-e[0]),o.pitch-pitch-e[1])<.0024)break
   }
   if(!n)await v.snap(m.id+'-aim')
   await page.mouse.down();await wait(60);await page.mouse.up()
   await wait(420);if(!n)await v.snap(m.id+'-fly')
   await wait(1500);await v.snap(m.id+'-hit'+n);await page.mouse.up({button:'right'})
   const o=(await v.state()).butts;console.log(m.id,n,JSON.stringify(o.list?.find(c=>c[0]==='Rowan')))
  }
 }
 const end=await v.until(s=>!s.butts||s.butts.phase==='over',60000);await wait(1300);await v.snap('end');console.log(JSON.stringify(end.butts?.list))
 await v.face(-1.9,.02);await wait(900);await v.snap('slate')
 assert.deepEqual(v.errors,[]);console.log('ok archery')
}catch(e){await v.snap('failed');throw e}finally{await v.close()}
