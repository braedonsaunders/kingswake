import {sale,castOff} from './castOff.mjs'
// Measure actual completed WebGL work separately from the browser's
// presentation rate. Compare the same page before and after joining.
import {skipOpening} from './skipOpening.mjs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const errors=[]
const browser=await chromium.launch({headless:true,channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:+process.env.WIDTH||1440,height:+process.env.HEIGHT||860}})
 page.on('pageerror',e=>{if(/WebSocket closed/.test(e.message))return;errors.push(e.message);console.log(e.stack.slice(0,350))})
 const baseline=await page.evaluate(async()=>{
  const t=performance.now()
  for(let i=0;i<25;i++)await new Promise(requestAnimationFrame)
  return (performance.now()-t)/25
 })
 console.log('blank mean ms',baseline)
 await page.route('**/src/main.js*',async r=>{
  const res=await r.fetch()
  const body=(await res.text()).replace('function paintWorld(dt){','function paintWorld(dt){ if(window.measurement)return;')
    .replace('function frame(ms){',`
      window.benchmark=()=>{
       const scene=ocean?.env?.scene
       const render=dt=>ocean.render(dt)
       return {view,g,scene,render}
      }
      function frame(ms){if(window.measurement){requestAnimationFrame(frame);last=ms;return}`)
  await r.fulfill({response:res,body})
 })
 await page.route('**/src/crossing.js*',async r=>{
  const res=await r.fetch()
  await r.fulfill({response:res,body:(await res.text()).replace('return {chart,render,open','return {env,chart,render,open')})
 })
 await page.goto(process.env.URL||'http://127.0.0.1:4181/')
 for(const where of (process.env.AREA||'land,yard').split(',')){
  await page.evaluate(quality=>{localStorage.kwOptions=JSON.stringify({quality,mute:true})},process.env.QUALITY||'balanced')
  await page.context().clearCookies();await page.evaluate(()=>delete localStorage.kwName);await page.reload();await page.waitForSelector('#who')
  await page.fill('#name','Pace'+Date.now()%1e6);await page.fill('#pass','red canoe')
  const loading=Date.now()
  await page.click('#start-btn')
  await page.waitForFunction(()=>window.render_game_to_text&&['nav','play'].includes(JSON.parse(window.render_game_to_text()).mode),null,{timeout:40000})
  if(where==='land')await skipOpening(page);else await sale(page,true)
  if(where==='sail'){
   await page.click('[data-nav="depart"]');await castOff(page)
   await page.keyboard.press('w')
   await page.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).player.ship.speed>2)
  }
  console.log(where,'ready',Date.now()-loading,'ms')
  const result=await page.evaluate(async modes=>{
   window.measurement=true
   const {g,view,render,scene}=window.benchmark()
   const {renderer}=view,gl=renderer.getContext()
   const channel=new MessageChannel()
   const wait=()=>new Promise(resolve=>{
    channel.port1.onmessage=resolve
    channel.port2.postMessage(null)
   })
   async function drain(){
    const s=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
    gl.flush()
    let status,start=performance.now()
    do{
     await wait()
     status=gl.clientWaitSync(s,0,0)
     if(status===gl.WAIT_FAILED||performance.now()-start>3500)throw Error('GPU fence failed to retire')
    }while(status===gl.TIMEOUT_EXPIRED)
    gl.deleteSync(s)
   }
   const target=performance.now()
   for(let i=0;i<21;i++){g.clock+=.016;render(.016);if(i%5===4)await drain()}
   const results={warm:Math.round(performance.now()-target)}
   const trees=scene?.getObjectByName('Nipissing • mixed forest')
   const water=scene?.getObjectByName('Lake Nipissing')
   const quant=(seq,f)=>Math.round(100*[...seq].sort((a,b)=>a-b)[Math.floor(seq.length*f)])/100
   for(const phase of modes){
    if(phase==='no shadows')renderer.shadowMap.enabled=false
    if(phase==='no trees'&&trees)trees.visible=false
    if(phase==='no water'&&water)water.visible=false
    const draws=[],cpu=[],done=[]
    await drain()
    const start=performance.now()
    for(let i=0;i<14;i++){
     const t=performance.now()
     for(let j=0;j<4;j++){
      const t0=performance.now()
      if(phase==='empty')gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      else{g.clock+=.016;render(.016)}
      cpu.push(performance.now()-t0)
      draws.push(renderer.info.render.calls)
     }
     await drain()
     done.push((performance.now()-t)/4)
    }
    results[phase]={mean:+((performance.now()-start)/56).toFixed(2),cpuP95:quant(cpu,.95),gpuAndCpu:quant(done,.5),p90:quant(done,.9),draws:quant(draws,.5)}
   }
   channel.port1.close();channel.port2.close()
   return results
  },(process.env.PHASES||'empty,full').split(','))
  console.log(result)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
