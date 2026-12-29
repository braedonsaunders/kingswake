// Stand in a street and watch what somebody is doing there.
//  OUT=/tmp/street WATCH="west:browse,3.2@day>6,8;veil:chat,3@night>5;oak:walk,4>0,.3,.6" node tests/street.mjs
// port:errand,metres away[,which][,hit with]@day|night>seconds after arriving
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import {World} from '../server/world.js'
import {district} from '../shared/streets.js'
import {rounds} from '../shared/rounds.js'
const url=process.env.URL||'http://127.0.0.1:4181/',out=process.env.OUT||'output/street',quality=process.env.QUALITY||'balanced';mkdirSync(out,{recursive:true})
const [,W,H,R]=(process.env.SIZE||'1200x750@1').match(/(\d+)x(\d+)@?([\d.]+)?/)
const world=new World(),{w}=world,p=world.add('wayfarer','Sable'),c=world.atlas
const seen=(process.env.WATCH||'west:browse,3.4@day>5').split(';').map(line=>{
 const [port,rest]=line.split(':'),[a,b]=rest.split('@'),[act,far=3.4,which=0,hit='']=a.split(','),[time,times]=b.split('>'),d=district(c,c.ports.find(q=>q.id===port)),r=rounds(d)
 const from=time==='night'?1560:+time||300;let n=+which,found
 if(act==='keeper'){
  const inn=d.lots.find(p=>p.room),{host}=inn.room,x=inn.x+host.x-.51*Math.sin(host.a),z=inn.z+host.z-.51*Math.cos(host.a)
  const index=d.npc.length+d.paths.length+Math.min(2,d.lots.filter(p=>p.type==='stall').length)+Number(d.piers.some(p=>p.x&&p.y===p.end))
  return {name:port+'_keeper',port,act,index,clock:from,eye:{...d.world(x+Number(which)*Math.cos(host.a)+Number(far)*Math.sin(host.a),z+Number(far)*Math.cos(host.a)-Number(which)*Math.sin(host.a)),y:inn.y},look:d.world(x,z),hit,times:times.split(',').map(Number)}
 }
 for(let t=from;t<from+1500&&!found;t+=1)for(const q of r.who){const s=r.at(q.k,t);if(s&&q.kind!=='guard'&&(act==='walk'?s.walk===1&&s.left>30&&s.left<34:s.act===act&&s.since<1&&s.left>12)&&!n--){found={k:q.k,t};break}}
 if(!found)return null
 const s=r.at(found.k,found.t+1),W=d.world(s.x,s.z)
 // Beside them, a little in front, wherever there is room to stand.
 const spots=[];for(let i=0;i<32;i++){const o=i*Math.PI/16,x=s.x-Math.sin(s.a+o)*far,z=s.z-Math.cos(s.a+o)*far,v=d.world(x,z);let clear=!d.blocked(v.x,v.z);for(let k=1;k<8;k++){const u=d.world(s.x+(x-s.x)*k/8,s.z+(z-s.z)*k/8);if(d.blocked(u.x,u.z))clear=false}
  const dy=Math.abs(d.level(x,z)-d.level(s.x,s.z));spots.push({...v,y:d.level(x,z),n:(clear?0:5)+dy+Math.abs(Math.abs(Math.atan2(Math.sin(o),Math.cos(o)))-(act==='walk'?1.2:1))})}
 const eye=spots.sort((a,b)=>a.n-b.n)[0]
 return {name:port+'_'+act,port,act,index:d.npc.length+found.k,clock:found.t,eye,look:{...W,y:d.level(s.x,s.z)},hit,times:times.split(',').map(Number)}
}).filter(Boolean)
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--ignore-gpu-blocklist','--disable-gpu-vsync','--disable-frame-rate-limit']})
try{
 const page=await browser.newPage({viewport:{width:+W,height:+H},deviceScaleFactor:+(R||1)})
 page.on('pageerror',e=>console.log('PAGE',e.message.slice(0,1200)))
 page.on('console',m=>['error','warning'].includes(m.type())&&!/WebSocket|useProgram|403/.test(m.text())&&console.log(m.text().slice(0,1400)))
 await page.route(/\/src\/main\.js/,r=>r.fulfill({contentType:'text/javascript',body:"import '/src/style.css'"}))
 await page.goto(url)
 await page.evaluate(async({w,p,quality})=>{
  document.querySelector('#front').hidden=true
  const at=x=>import(x),{viewport}=await at('/src/viewport.js'),{warmStone}=await at('/src/wildStone.js');await warmStone()
  const g=window.g={safe:(k,f)=>f(),quests:{current(){return null}},w,p,players:[p],options:{fov:72,quality},mode:'play',clock:0,pace:0,steps:0,swings:{},swing:0,earth:[],heard:[],sound:{play(){},near(n){g.heard.push(n)},say(){},bark(){}},scope:{k:0,lens:(dt,f)=>f,turn:()=>1,aloft(){},draw(){}},report(){},clean:true}
  const [{province},{loadAtlas},{realmLand},wild]=await Promise.all([at('/src/province.js'),at('/src/atlas.js'),at('/shared/lakeside.js'),at('/shared/wildlife.js')])
  const view=viewport(g),chart=realmLand(await loadAtlas(),[]),env=await province(view.renderer,chart,g,{send(){}});view.mount();g.hold=view.hold;p.tool='hands'
  let s
  window.place=q=>{s=q;w.time=q.clock;g.walker={x:q.eye.x,z:q.eye.z,y:q.eye.y,yaw:Math.atan2(q.look.x-q.eye.x,q.eye.z-q.look.z),pitch:q.act==='keeper'?-.23:-.12,steps:0,lift:0}}
  window.step=(dt,hit)=>{
   w.time+=dt;g.clock+=dt
   const who=g.towns?.person(s.port,s.index)
   if(hit)console.warn('hit',JSON.stringify(g.towns.struck({port:s.port,index:s.index,tool:hit,from:{x:g.walker.x,z:g.walker.z}})))
   if(who){const q=g.walker;q.yaw=Math.atan2(who.x-q.x,q.z-who.z)}
   env.onFoot(dt,g.walker);return who&&{x:+who.x.toFixed(1),y:+who.y.toFixed(2),z:+who.z.toFixed(1),visible:who.visible,as:who.actor.as,down:who.actor.down,d:+Math.hypot(who.x-g.walker.x,who.z-g.walker.z).toFixed(1)}
  }
 },{w:{...w,players:undefined,time:w.time,province:{...w.province}},p:JSON.parse(JSON.stringify(p)),quality})
 const files=[]
 for(const [n,q] of seen.entries()){
  await page.evaluate(q=>place(q),q)
  await page.evaluate(async()=>{const t=g.w.time;for(let i=0;i<260;i++){step(i<160?0:.02);if(i%5===0)await new Promise(r=>setTimeout(r,12))}g.w.time=t})
  let t=0
  for(const want of q.times){
   const r=await page.evaluate(async([n,hit])=>{let r;for(let i=0;i<n;i++){r=step(1/30,i===0&&hit);if(i%30===0)await new Promise(r=>setTimeout(r,4))}step(.0001);return step(0)},[Math.round((want-t)*30),q.hit&&t===0?q.hit:''])
   t=want;const f=out+'/'+q.name+'_'+n+'_'+String(want).replace('.','p')+'.jpg'
   await page.screenshot({path:f,type:'jpeg',quality:90});files.push(f);console.log(q.name,want,JSON.stringify(r))
  }
 }
 console.log(files.join(' '))
}finally{await browser.close()}
