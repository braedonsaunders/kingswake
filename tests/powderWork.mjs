// Two captains on the same step. The first proof must leave the other cord
// alone, and each launch must produce a separate ship with the chosen name.
import assert from 'node:assert/strict'
import {district} from '../shared/streets.js'
import {shores} from '../shared/harbors.js'
import {keelJob as id} from '../shared/powderWork.js'
import {yearStartFor} from '../shared/season.js'
process.env.VITE_DIAG='1'
const {voyage,known,pulse,wait}=await import('./harness.mjs')
let d
const v=await voyage('powder-work',({world,p,w})=>{
 d=district(world.atlas,shores.powder)
 const friend=world.add('iris','Iris')
 w.time=720;w.yearStart=yearStartFor(w.time,7,9)
 w.clans=[{id:++w.serial,name:'Two',lead:p.id,with:[p.id,friend.id],asked:[]}]
 for(const [who,x,z] of [[p,-86.7,12],[friend,-87.5,10.8]]){
  who.travel={...d.world(x,z),y:2.8,yaw:d.yaw+1.99,pitch:.06,steps:0}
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
 await Promise.all([at(a,8),at(b,8)])
 console.log('Both at the proving ground',await a.evaluate(()=>[kw.townAt()?.port.id,kw.jobs.offer()?.text,kw.walker.y]))
 await a.bringToFront()
 await a.evaluate(y=>{kw.walker.yaw=y+2.09;kw.walker.pitch=.11},d.yaw)
 await wait(1500)
 await snap('brig')
 await a.evaluate(y=>{kw.walker.yaw=y-2.23;kw.walker.pitch=-.18},d.yaw)
 await wait(680)
 await snap('gun')
 await step(a)
 await at(a,9);await at(b,8)
 await snap('proof')
 await step(b)
 await at(b,9)
 console.log('Two separate shots')
 await v.ask(`({world,arg})=>{
  for(const p of world.active.values()){
   p.travel={...arg[p.name],y:2.8,steps:0,yaw:arg.yaw,pitch:-.06}
   world.emit({type:'expedition',only:p.id,travel:p.travel,district:'powder',atYard:false})
  }
 }`,{Rowan:d.world(-49,8.7),Iris:d.world(-47,8.7),yaw:d.yaw})
 await Promise.all([a,b].map(p=>p.waitForFunction(q=>Math.hypot(kw.walker.x-q.x,kw.walker.z-q.z)<3,d.world(-48,7))))
 await wait(850)
 await v.snap('rusk')
 await step(a,0);await at(a,-1);await at(b,9)
 await step(b,1);await at(b,-1)
 const result=await v.ask("({world,w})=>[w.workshop.needsKeel||false,w.workshop.blackPowder,...[...world.active.values()].map(p=>p.ships.filter(s=>s.hull==='brig').map(s=>s.name))]")
 assert.deepEqual(result,[false,true,['First Shilling'],['Bubbles']])
 assert.deepEqual(v.errors,[])
 console.log('Both brigs afloat',result)
}catch(e){
 console.error(v.errors,await a.evaluate(()=>[kw.mode,kw.walker?.x,kw.walker?.z,kw.p.jobs.open,document.body.innerText.slice(-300)]).catch(()=>{}))
 await v.snap('failure').catch(()=>{})
 throw e
}finally{clearTimeout(timer);await ctx?.close().catch(()=>{});await v.close()}
