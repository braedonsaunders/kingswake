// Stand near an animal and watch it. One picture per moment, on one sheet.
//  OUT=/tmp/wild WATCH="heron:0,22@400>0,3,6,9;eagle:1,40@478>0,4,8" node tests/wild.mjs
// kind:which,metres away[,eye height][,walk at it m/s]@clock>seconds,seconds
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import {World} from '../server/world.js'
import {herds} from '../shared/wildlife.js'
const sheet=process.env.SHEET,budget=process.env.BUDGET,farm=process.env.FARM
const url=process.env.URL||'http://127.0.0.1:4181/',out=process.env.OUT||'output/wild',quality=process.env.QUALITY||'balanced';mkdirSync(out,{recursive:true})
const [,W,H,R]=(process.env.SIZE||'1200x750@1').match(/(\d+)x(\d+)@?([\d.]+)?/)
const world=new World(),{w}=world,p=world.add('wayfarer','Sable'),c=world.atlas,all=[],ids=new Set()
// The usual watch needs only the first few herds in lake order.
const wanted=new Map()
for(const item of (process.env.WATCH||'heron:0,20@400>0').split(';')){
 const [kind,rest]=item.split(':'),n=1+(parseInt(rest)||0)
 wanted.set(kind,Math.max(wanted.get(kind)||0,n))
}
if(!budget&&!farm)search:for(let x=-42000;x<44000;x+=1500)for(let z=-16000;z<14000;z+=1500)for(const h of herds(c,x,z,1100))if(!ids.has(h.id)){
 ids.add(h.id);all.push(h)
 if(!sheet&&!process.env.LIST&&wanted.has(h.kind)){
  const n=wanted.get(h.kind)-1
  if(n)wanted.set(h.kind,n);else wanted.delete(h.kind)
  if(!wanted.size)break search
 }
}
const book=sheet&&await import('./wildBook.mjs'),shots=sheet&&book.frames(c,all)
const seen=(process.env.WATCH||'heron:0,20@400>0').split(';').map(line=>{const [kind,rest]=line.split(':'),[a,b]=rest.split('@'),[which,far=20,eye=1.67,walk=0]=a.split(',').map(Number),[clock,times]=b.split('>');return {kind,h:all.filter(h=>h.kind===kind)[which||0],far,eye,walk,clock:+clock,times:times.split(',').map(Number),name:kind+(which||0)}})
if(process.env.LIST){for(const h of all.filter(h=>h.kind===process.env.LIST).slice(0,12))console.log(h.kind,h.id,Math.round(h.x),Math.round(h.z),'n',h.n,'seed',h.seed.toFixed(3));process.exit()}
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--ignore-gpu-blocklist','--disable-gpu-vsync','--disable-frame-rate-limit']})
try{
 const page=await browser.newPage({viewport:{width:+W,height:+H},deviceScaleFactor:+(R||1)})
 page.on('pageerror',e=>console.log('PAGE',e.message.slice(0,1200)))
 page.on('console',m=>['error','warning'].includes(m.type())&&!/WebSocket|useProgram|403/.test(m.text())&&console.log(m.text().slice(0,1400)))
 await page.route(/\/src\/main\.js/,r=>r.fulfill({contentType:'text/javascript',body:"import '/src/style.css'"}))
 await page.routeWebSocket('**/*',()=>{})
 await page.goto(url)
 await page.evaluate(async({w,p,quality})=>{
  document.querySelector('#front').hidden=true
  const at=x=>import(x),{viewport}=await at('/src/viewport.js'),{warmStone}=await at('/src/wildStone.js');await warmStone()
  const {stageWorld}=await import('/tests/studio.mjs')
  const g=window.g=stageWorld({w,p,players:[p],options:{fov:72,quality},mode:'play',clock:0,clean:true,sound:{near(n){g.heard.push(n)}}})
  const [{province},{loadAtlas},{realmLand},wild]=await Promise.all([at('/src/province.js'),at('/src/atlas.js'),at('/shared/lakeside.js'),at('/shared/wildlife.js')])
  const view=g.view=await viewport(g),chart=realmLand(await loadAtlas(),[]),env=await province(view.renderer,chart,g,{send(){}});Object.assign(window,{w,chart,env,view});view.mount();g.hold=view.hold;p.tool='hands'
  let s,at_
  window.place=q=>{
   s=q;window.going=0;w.time=q.clock;const h=q.h
   // The side that gives a clear view: dry ground if there is any.
   let best=null
   for(let i=0;i<24;i++){const a=i*Math.PI/12,x=h.x+q.far*Math.sin(a),z=h.z-q.far*Math.cos(a),y=chart.height(x,z),mid=chart.height((x+h.x)/2,(z+h.z)/2);const v=(y>.2&&y<5?2:0)-Math.abs(y-1)*.2-Math.max(0,mid-1)*.5;if(!best||v>best.v)best={v,x,z,y}}
   g.walker={x:best.x,z:best.z,y:Math.max(best.y,0)+q.eye-1.67,yaw:Math.atan2(h.x-best.x,best.z-h.z),pitch:0,steps:0,lift:0}
  }
  window.step=dt=>{
   w.time+=dt;g.clock+=dt
   const a=[...g.wild.live.values()].find(a=>a.h.id===s.h.id&&a.k===0),t=a?.at,q=g.walker
   if(t){q.yaw=Math.atan2(t.x-q.x,q.z-t.z);q.pitch=Math.atan2(t.y+.35-(q.y+1.67),Math.hypot(t.x-q.x,t.z-q.z))
    if(s.walk&&window.going){q.x+=Math.sin(q.yaw)*s.walk*dt;q.z-=Math.cos(q.yaw)*s.walk*dt;q.y=Math.max(0,chart.height(q.x,q.z))+s.eye-1.67;g.pace=.6}}
   env.onFoot(dt,q)
   return t&&{x:+(t.x-q.x).toFixed(1),y:+t.y.toFixed(2),z:+(t.z-q.z).toFixed(1),d:+t.d.toFixed(1),time:+w.time.toFixed(1),n:g.wild.live.size}
  }
 },{w:{...w,players:undefined,time:w.time,province:{...w.province}},p:JSON.parse(JSON.stringify(p)),quality})
 if(farm)await (await import('./farmBook.mjs')).shoot(page,out,c)
 if(budget)await (await import("./wildPerf.mjs")).measure(page,out)
 if(sheet){await book.shoot(page,shots,out);if(!process.env.ONLY||process.env.STITCH)await book.sheet(page,out)}
 const files=[]
 for(const [n,q] of (sheet||budget||farm?[]:seen).entries()){
  if(!q.h){console.log('no',q.kind);continue}
  await page.evaluate(q=>place(q),q)
  await page.evaluate(async()=>{for(let i=0;i<150;i++){step(i<100?.001:.016);if(i%5===0)await new Promise(r=>setTimeout(r,12))}g.heard.length=0})
  let t=0
  for(const want of q.times){
   const r=await page.evaluate(async([q,n])=>{let r;await new Promise(f=>setTimeout(f,0));for(let i=0;i<n;i++){window.going=1;r=step(1/30);if(i%30===0)await new Promise(r=>setTimeout(r,4))}r=step(.0001);return {r,heard:g.heard.splice(0)}},[q,Math.round((want-t)*30)]).catch(e=>({r:e.message.slice(0,200)}))
   t=want;const f=out+'/'+q.name+'_'+n+'_'+String(want).replace('.','p')+'.jpg'
   await page.screenshot({path:f,type:'jpeg',quality:90});files.push(f);console.log(q.name,want,JSON.stringify(r))
  }
 }
 console.log(files.join(' '))
}finally{await browser.close()}
