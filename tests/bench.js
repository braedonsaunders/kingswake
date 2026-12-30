// Open /?bench on tests/benchServer.mjs. A fresh page for each location
// keeps map and forest caches from one leg out of the next.
import {graphics} from '../src/gpu.js'
const route=location.href
let id
const legs=['West market','Water at the helm','Forest walk','Chart drag']
const seconds=Math.max(1,Math.min(40,Number(new URLSearchParams(location.search).get('seconds'))||40))
const report=document.createElement('pre')
report.id='bench-report'
report.style.cssText='position:fixed;top:0;left:0;max-width:100%;margin:0;padding:10px;color:white;background:#071927eb;white-space:pre-wrap;font:16px/1.5 monospace;z-index:2147483647;pointer-events:none'
document.body.append(report)
const delay=ms=>new Promise(done=>setTimeout(done,ms))
const frame=()=>new Promise(done=>requestAnimationFrame(done))
async function until(check,label){
 const end=performance.now()+120000
 while(performance.now()<end){
  const result=check()
  if(result)return result
  await delay(100)
 }
 throw Error('Timed out waiting for '+label)
}
function key(code,down){
 document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,key:code.slice(-1).toLowerCase(),bubbles:true,cancelable:true}))
}
function drag(canvas,type,t){
 const b=canvas.getBoundingClientRect()
 canvas.dispatchEvent(new MouseEvent('mouse'+type,{clientX:b.left+b.width*(.5+.24*Math.sin(t*1.2)),clientY:b.top+b.height*(.5+.21*Math.sin(t*1.8)),buttons:type==='up'?0:1,bubbles:true,cancelable:true}))
}
let rows=[],scene
function show(status){
 const lines=rows.map(r=>[r.scene,r.adapter,r.quality+' → '+r.final,r.canvas+' canvas',r.world+(r.chart?' chart':' world'),r.frames+' frames',r.median+' median',r.p95+' p95',r.worst+' worst',r.over50+'% over 50 ms'].join(' | '))
 report.textContent=['Kingswake   '+seconds+' s per scene   Frame times in ms',...lines,status].join('\n')
}
async function join(){
 const name=legs[rows.length].split(' ')[0]+id
 const response=await fetch('/me/new',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,password:crypto.randomUUID()})})
 if(!response.ok)throw Error(await response.text())
 localStorage.kwName=name
 sessionStorage.kwBenchRows=JSON.stringify(rows)
 sessionStorage.kwBenchName=name
 location.replace(route)
}
async function run(){
 const health=await fetch('/health',{cache:'no-store'})
 id=health.headers.get('X-Kingswake')?.match(/^bench-([a-f0-9]{8})$/)?.[1]
 if(!id)throw Error('Start tests/benchServer.mjs first')
 if(!sessionStorage.kwBenchName?.endsWith(id)){
  localStorage.kwOptions=JSON.stringify({mute:true})
  return join()
 }
 rows=JSON.parse(sessionStorage.kwBenchRows)
 const i=rows.length
 scene=legs[i]
 show('Loading '+scene)
 const button=await until(()=>document.querySelector('[data-do="continue"]'),'Continue')
 button.click()
 await until(()=>window.kw?.view&&document.getElementById('loading')?.hidden&&kw.mode!=='loading','the game')
 const water=i===1||i===3
 if(kw.mode!==(water?'nav':'play'))throw Error('Unexpected mode '+kw.mode)
 const {canvas,renderer}=kw.view,adapter=graphics().name||renderer.gpu?.chip||'unknown'
 const quality=kw.options.quality
 await delay(2500)
 let chart
 if(i===3){
  key('KeyM',true);key('KeyM',false)
  chart=await until(()=>document.getElementById('nv-map'),'the chart')
  await until(()=>chart.viewKey,'the first map draw')
 }
 const pos=water?kw.p.ship:kw.walker,{x,z}=pos
 const initial=chart?.viewKey
 const times=[],yaw=kw.walker?.yaw
 let hidden=document.hidden
 document.addEventListener('visibilitychange',()=>{hidden||=document.hidden})
 if(chart)drag(chart,'down',0)
 else key('KeyW',true)
 let walking=!chart,shown=-1
 window.kwBenchRunning=scene
 let last=await frame(),start=last
 while(last-start<seconds*1000){
  const t=(last-start)/1000
  if(Math.floor(t)!==shown){
   shown=Math.floor(t)
   show(scene+'   '+shown+' / '+seconds+' s')
  }
  if(walking&&t>=(water?.9:i===0?6.5:seconds)){key('KeyW',false);walking=false}
  if(chart)drag(chart,'move',t)
  else if(i===0&&t>=6.5)kw.walker.yaw=yaw+.29*(t-6.5)
  else if(i===2)kw.walker.yaw=yaw+.45*Math.sin(t*.5)
  const now=await frame()
  times.push(now-last)
  last=now
 }
 window.kwBenchRunning=''
 if(chart)drag(chart,'up',seconds)
 if(walking)key('KeyW',false)
 if(hidden||chart&&!chart.isConnected||!chart&&kw.mode!==(water?'nav':'play'))throw Error('Left '+scene+' during measurement')
 const end=water?kw.p.ship:kw.walker
 if(chart?chart.viewKey===initial:Math.hypot(end.x-x,end.z-z)<.1)throw Error('No movement in '+scene)
 times.sort((a,b)=>a-b)
 const frames=times.length,ms=q=>+times[Math.ceil(frames*q)-1].toFixed(2)
 const size=k=>Math.round(canvas.width*k)+'×'+Math.round(canvas.height*k)
 const result={scene,adapter,quality,final:kw.options.quality,canvas:size(1),chart:!!chart,world:chart?chart.width+'×'+chart.height:size(kw.renderScale||1),frames,median:ms(.5),p95:ms(.95),worst:ms(1),over50:+(100*times.filter(n=>n>50).length/frames).toFixed(2)}
 rows.push(result)
 console.log('BENCH',JSON.stringify(result))
 if(rows.length<legs.length)return join()
 delete sessionStorage.kwBenchName
 delete sessionStorage.kwBenchRows
 show('Complete')
 window.top.kwBench=rows
}
run().catch(error=>{
 show('Stopped at '+scene+' — '+error.message)
 window.top.kwBenchError=error.message
 console.error(error)
})
