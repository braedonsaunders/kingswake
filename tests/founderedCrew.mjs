// Two people on one ship that goes down: both go through the same salvage and
// yard path, and both can step onto the pier and move at once.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {voyage,known,pulse,wait} from './harness.mjs'
import {vessel} from '../shared/navy.js'
import {district} from '../shared/streets.js'

const shotDir=process.env.SHOT_DIR||''
const v=await voyage('foundered-crew',({world,p,w})=>{
 const q=world.add('iris','Iris');w.time=700
 p.shipless=false;q.shipless=false;p.gold=60;q.gold=60
 const port=world.atlas.ports.find(o=>o.id==='west'),sp=district(world.atlas.source,port).spawn
 // Raiders spare a new crew, and a working battery drives them off at the pier.
 Object.assign(p.ship,{active:false,port:'west',victories:2})
 w.fleet.batteries={west:{until:w.time+300}}
 p.travel=null;p.atYard=true;p.district=''
 Object.assign(q.ship,{active:false,port:'west'})
 q.travel={...sp,pitch:0,steps:0};q.atYard=false;q.district='west'
},{width:960,height:600})
const {page:a}=v,ctx=await a.context().browser().newContext({viewport:{width:960,height:600}}),b=await ctx.newPage()
b.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push('B:'+e.stack))
await b.addInitScript(pulse);await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})

const st=p=>p.evaluate(()=>{
 const t=JSON.parse(window.render_game_to_text())
 return {
  mode:t.mode,page:t.page,navPage:t.nav?.page,travel:!!t.travel,atYard:t.player?.atYard,
  active:t.player?.ship?.active,pilotage:!!t.player?.ship?.pilotage,
  sunkHidden:document.getElementById('sunk')?.hidden,
  navyHidden:document.getElementById('navy')?.hidden,hudHidden:document.getElementById('hud')?.hidden,
  pos:t.travel&&[t.travel.x,t.travel.z],
  ship:t.player?.ship&&[Math.round(t.player.ship.x),Math.round(t.player.ship.z)]
 }
})

async function sideBySide(name){
 if(!shotDir)return
 fs.mkdirSync(shotDir,{recursive:true})
 const left=await a.screenshot(),right=await b.screenshot()
 const c=await ctx.newPage()
 await c.setViewportSize({width:1920,height:600})
 await c.setContent(`<style>body{margin:0;display:flex;background:#000}img{width:960px;height:600px;display:block}</style><img src="data:image/png;base64,${left.toString('base64')}"><img src="data:image/png;base64,${right.toString('base64')}">`)
 await c.screenshot({path:path.join(shotDir,name)})
 await c.close()
}

try{
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]')
 await b.waitForFunction(()=>window.render_game_to_text&&document.getElementById('loading')?.hidden&&JSON.parse(window.render_game_to_text()).mode==='play',null,{timeout:70000,polling:150})
 await b.keyboard.press('Escape');await wait(400)
 await b.locator('button',{hasText:'Sail with Rowan'}).click()
 for(let i=0;i<80;i++){if((await st(b)).mode==='nav')break;await wait(150)}
 await wait(500)
 // Passenger boards and casts off (atYard=false), captain is carried (atYard=true).
 await b.locator('[data-nav="depart"]').click()
 for(let i=0;i<60;i++){if((await st(b)).travel)break;await wait(150)}
 for(let i=0;i<80;i++){
  const pr=await b.evaluate(()=>document.getElementById('prompt')?.textContent||'')
  if(/Cast off/i.test(pr)){await b.keyboard.press('KeyE');break}
  await b.keyboard.down(i<25?'KeyS':'KeyW');await wait(160);await b.keyboard.up(i<25?'KeyS':'KeyW')
  if((await st(b)).active)break
 }
 for(let i=0;i<100;i++){const s=await st(a);if(s.active&&!s.pilotage)break;await wait(200)}
 await wait(1600)
 await b.keyboard.press('Space');await wait(400)
 // Passenger opens a menu at sea (g.navPaused=true) before the ship sinks.
 await b.keyboard.press('Escape');await wait(400)
 await a.keyboard.press('Space');await wait(400)
 const pos=(await st(a)).ship
 for(let k=0;k<2;k++)v.enemy(Object.assign(vessel(-900200-k,{x:pos[0]+(k?50:-50),z:pos[1],yaw:0},'twodeck'),{name:'Sinker '+k,company:1,target:1,anchor:true,active:true,sail:0,speed:0,ready:{left:0,right:0,deck:0,stern:0}}))
 for(let i=0;i<200;i++){if(!(await st(a)).active)break;await wait(250)}
 // Let ashore() tick several times on the server, and let the salvage card appear.
 await wait(2500)
 const sa=await st(a),sb=await st(b)
 assert.equal(sa.mode,'nav');assert.equal(sb.mode,'nav')
 assert.equal(sa.navPage,'yard');assert.equal(sb.navPage,'yard')
 assert.equal(sa.atYard,true);assert.equal(sb.atYard,true)
 assert.equal(sa.travel,false);assert.equal(sb.travel,false)
 assert.equal(sa.sunkHidden,false);assert.equal(sb.sunkHidden,false)
 assert.equal(sa.navyHidden,false);assert.equal(sb.navyHidden,false)
 await sideBySide('item1-salvage-both.png')

 // Dismiss the salvage card on both screens, then both go ashore and move immediately.
 await a.keyboard.press('Space');await b.keyboard.press('Space')
 for(let i=0;i<40;i++){if((await st(a)).sunkHidden&&(await st(b)).sunkHidden)break;await wait(150)}
 assert.equal((await st(a)).sunkHidden,true);assert.equal((await st(b)).sunkHidden,true)
 await sideBySide('item1-yard-both.png')

 await a.locator('[data-nav="ashore"]').click()
 await b.locator('[data-nav="ashore"]').click()
 for(let i=0;i<60;i++){if((await st(a)).mode==='play'&&(await st(b)).mode==='play')break;await wait(150)}
 const pa=await st(a),pb=await st(b)
 assert.equal(pa.mode,'play');assert.equal(pb.mode,'play')
 assert.equal(pa.hudHidden,false);assert.equal(pb.hudHidden,false)
 assert.equal(pa.navyHidden,true);assert.equal(pb.navyHidden,true)
 assert.equal(pa.travel,true);assert.equal(pb.travel,true)

 // Both can move immediately on the pier.
 await a.keyboard.down('KeyW');await b.keyboard.down('KeyW')
 await wait(700)
 await a.keyboard.up('KeyW');await b.keyboard.up('KeyW')
 const pa2=await st(a),pb2=await st(b)
 assert.ok(Math.hypot(pa2.pos[0]-pa.pos[0],pa2.pos[1]-pa.pos[1])>.5,'captain did not move on pier')
 assert.ok(Math.hypot(pb2.pos[0]-pb.pos[0],pb2.pos[1]-pb.pos[1])>.5,'passenger did not move on pier')
 await sideBySide('item1-pier-both.png')
 assert.deepEqual(v.errors,[])
 console.log('founderedCrew ok')
}finally{await v.close()}
