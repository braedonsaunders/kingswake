// Walks through a town and says good day to everybody there. Every one of them
// has to turn, to do something, and to say something out loud.
//  TOWN=west N=14 CLOCK=700 node tests/goodday.mjs
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs'),atlas=loadAtlas(),port=process.env.TOWN||'west',d=district(atlas,atlas.ports.find(p=>p.id===port)),q=d.world(0,d.street-5)
const v=await voyage('goodday-'+port,({p,w,ashore})=>{w.time=+process.env.CLOCK||700;ashore(q.x,q.z,d.ground(q.x,q.z),d.yaw);p.district=port;p.tool='hands'}),{page}=v
try{
 await wait(6000);await page.keyboard.press('KeyF').catch(()=>{});await page.mouse.click(700,430);await wait(300)
 const out=await page.evaluate(async n=>{
  const g=window.kw,say=g.sound.say.bind(g.sound),log=[],sleep=ms=>new Promise(f=>setTimeout(f,ms));let heard=null
  g.sound.say=async(t,o)=>{const ok=await say(t,o);if(o?.group==='hello')heard={t,ok,voice:o.voice};return ok}
  const seen=new Set(),started=performance.now()
  while(log.length<n&&performance.now()-started<70000){
   const all=g.towns.near(g.walker.x,g.walker.z,30).filter(b=>b.who&&!b.still&&!b.who.role&&!b.who.down&&!seen.has(b.who)&&b.who.q?.kind!=='champ').sort((a,b)=>Math.hypot(a.x-g.walker.x,a.z-g.walker.z)-Math.hypot(b.x-g.walker.x,b.z-g.walker.z)),b=all.find(b=>b.who.hail);if(!b){await sleep(200);continue}
   seen.add(b.who);heard=null;const who=b.who,h=who.q?who:null,at=()=>h?h.who:who.group
   const stand={x:b.x,y:b.y,z:b.z+1.2,yaw:0},greeting=g.people.offer(stand)
   if(greeting?.person.who!==who||greeting.open)continue
   greeting.go();await sleep(350)
   const mouth=[];for(let i=0;i<8;i++){mouth.push(+(g.mouths?.find(m=>m.at)?.v||0).toFixed(2));await sleep(60)}
   log.push({as:who.as||h?.q.as,job:h?.q.job||h?.q.kind,clip:h?.who.clip,did:h?h.who.waved:'(own)',line:heard?.t?.slice(0,60),voice:heard?.voice,loud:!!heard?.ok,mouth:Math.max(...mouth)});await sleep(700)
  }
  return log
 },+process.env.N||14)
 for(const o of out)console.log([o.as,o.job,o.clip,o.did,o.voice,o.loud?'spoken':'SILENT','mouth '+o.mouth,o.line].join(' · '))
 await v.snap('street');assert.ok(out.length>5,'nobody about');assert.ok(out.every(o=>o.line),'somebody said nothing')
}finally{await v.close()}
