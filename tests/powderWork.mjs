// Two captains on the same step. The first proof must leave the other cord
// alone, and each launch must produce a separate ship with the chosen name.
import assert from 'node:assert/strict'
import {district} from '../shared/streets.js'
import {shores} from '../shared/harbors.js'
import {keelJob,proofJob} from '../shared/powderWork.js'
import {yearStartFor} from '../shared/season.js'
process.env.VITE_DIAG='1'
const {voyage,known,pulse,wait}=await import('./harness.mjs')
let d,elm,id=keelJob
const v=await voyage('powder-work',({world,p,w})=>{
 d=district(world.atlas,shores.powder)
 elm=district(world.atlas,shores.elm)
 const friend=world.add('iris','Iris')
 w.time=720;w.yearStart=yearStartFor(w.time,7,9)
 w.clans=[{id:++w.serial,name:'Two',lead:p.id,with:[p.id,friend.id],asked:[]}]
 for(const [who,x,z] of [[p,-81.9,11],[friend,-83,9.7]]){
  who.travel={...d.world(x,z),y:2.8,yaw:d.yaw-1.48,pitch:.06,steps:0}
  who.atYard=false;who.district='powder';who.tool='hands'
  who.jobs.open={[id]:{s:8,b:[0],n:0}}
  who.jobs.track=id;who.jobs.rev++
 }
},{quality:'high',width:1600,height:900,options:{chosenFor:'benchmark'},preload:new URL('./fightFixture.mjs',import.meta.url).href})
const {page:a}=v
let ctx
const timer=setTimeout(()=>a.context().browser()?.close(),205000)
const at=(page,s)=>page.waitForFunction(([id,s])=>s<0?kw.p.jobs.done[id]:kw.p.jobs.open[id]?.s===s,[id,s],{timeout:14000})
const step=(page,choice)=>page.evaluate(([id,choice])=>kwSend('job',{op:'step',id,choice,rev:kw.p.jobs.rev}),[id,choice])
async function snap(n){
 const style=await a.addStyleTag({content:'body > *:not(#game){visibility:hidden!important}'})
 try{await wait(120);await v.snap(n)}finally{await style.evaluate(o=>o.remove())}
}
try{
 ctx=await a.context().browser().newContext({viewport:{width:1024,height:640}})
 const b=await ctx.newPage()
 b.on('pageerror',e=>{if(e.message!=='WebSocket closed without opened.')v.errors.push(e.message)})
 await b.addInitScript(pulse)
 await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'low',chosenFor:'benchmark',mute:true})})
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]')
 await b.waitForFunction(()=>window.kw&&document.getElementById('loading').hidden&&kw.mode==='play',null,{timeout:80000})
 async function face(x,z,pitch=0){
  await a.evaluate(([t,pitch])=>{
   const q=kw.walker
   q.yaw=Math.atan2(t.x-q.x,q.z-t.z);q.pitch=pitch
  },[d.world(x,z),pitch])
  await wait(580)
 }
 async function move(x,z,u,w,stage){
  const place=(x,z)=>({...d.world(x,z),y:d.level(x,z),yaw:d.yaw,pitch:0,steps:0})
  await v.ask(`({world,arg})=>{
   for(const p of world.active.values()){
    p.travel=arg[p.name];p.district=arg.town
    if(arg.stage!=null){
     p.jobs.open[arg.id]={s:arg.stage,b:[0],n:0}
     p.jobs.track=arg.id;p.jobs.rev++
    }
    world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false})
   }
  }`,{Rowan:place(x,z),Iris:place(u,w),town:d.port.id,id,stage})
  await Promise.all([[a,x,z],[b,u,w]].map(([p,x,z])=>p.waitForFunction(q=>Math.hypot(kw.walker.x-q.x,kw.walker.z-q.z)<1.5,d.world(x,z))))
  await wait(780)
 }
 async function pair(s){
  await Promise.all([at(a,s),at(b,s)])
  await step(a);await at(a,s+1);await at(b,s)
  await step(b);await at(b,s+1)
 }
 async function end(s){
  await step(a,0);await at(a,-1);await at(b,s)
  await step(b,1);await at(b,-1)
 }
 await a.bringToFront()
 await face(-87.5,10.6,.14)
 await snap('outrigger')
 await pair(8)
 await move(-73,11,-49,8.7)
 await face(-62,20,.16);await snap('stocks')
 await move(-49,8.7,-47,8.7)
 await face(-48,7);await snap('rusk')
 await end(9)
 const fleet=()=>v.ask("({world,w})=>[!!w.workshop.needsKeel,!!w.workshop.blackPowder,...[...world.active.values()].map(p=>p.ships.filter(s=>['trader','mackinaw','brig'].includes(s.hull)).map(s=>s.name))]")
 assert.deepEqual(await fleet(),[false,false,['First Shilling'],['Bubbles']])
 console.log('Both pupils launched without powder')
 d=elm;id=proofJob
 await move(-42,4,-71,11,6)
 await wait(2200)
 await face(-64,12,.08);await snap('quay')
 await move(-58,14,-71,11)
 await face(-58,23,.11);await snap('mill')
 await move(-59,20,-71,11)
 await face(-56.5,23,.02);await snap('press')
 await move(-70,6,-74,11)
 await face(-76,11,-.08);await snap('gun')
 await move(-74.4,9.2,-74,10.7)
 await face(-76,11,-.04)
 await step(a);await at(a,7);await at(b,6)
 await snap('proof')
 await step(b);await at(b,7)
 await move(-73.5,10,-71.3,11.4)
 await face(-72,10,-.12);await snap('tern')
 await end(7)
 const result=await fleet()
 assert.deepEqual(result,[false,true,['First Shilling','Little Boots'],['Bubbles','Good Ear']])
 assert.deepEqual(v.errors,[])
 console.log('Two independent proofs and armed brigs',result)
}catch(e){
 console.error(v.errors,await a.evaluate(()=>[kw.mode,kw.walker?.x,kw.walker?.z,kw.p.jobs.open,document.body.innerText.slice(-300)]).catch(()=>{}))
 await v.snap('failure').catch(()=>{})
 throw e
}finally{clearTimeout(timer);await ctx?.close().catch(()=>{});await v.close()}
