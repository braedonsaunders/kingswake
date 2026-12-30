// Every piece of furniture on one sheet. OUT=<png> [ONLY=a,b] node tests/furniture.mjs
import {chromium} from 'playwright'
const url=process.env.URL||'http://127.0.0.1:4181',only=process.env.ONLY?.split(',')
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']})
try{
 const page=await browser.newPage({viewport:{width:1890,height:+(process.env.H||1080)}})
 page.on('pageerror',e=>console.log('PAGE',e.message));page.on('console',m=>['error','warning'].includes(m.type())&&!/WebSocket|403/.test(m.text())&&console.log(m.text().slice(0,900)))
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#4a4239"></body>'}))
 await page.goto(url+'/blank')
 await page.evaluate(async only=>{
  const {viewport}=await import('/src/viewport.js')
  const {renderer}=await viewport({options:{quality:'balanced'},p:{},clean:true})
  const {loadProps}=await import('/src/props.js'),{loadSurfaces}=await import('/src/surfaces.js'),{loadPlants}=await import('/src/foliage.js')
  await Promise.all([loadProps(renderer),loadSurfaces(renderer),loadPlants(renderer)])
  const {studio}=await import('/src/workshopStudio.js'),{furniture}=await import('/shared/workshop.js')
  const s=studio();s.thumb('desk');await new Promise(r=>setTimeout(r,2500))
  document.body.style.cssText+=';display:grid;grid-template-columns:repeat('+(only?Math.min(4,only.length):7)+',1fr);color:#fff;font:12px sans-serif'
  // The easel fills the canvas asynchronously. Keep each picture in
  // place until its own readback lands before reusing the same canvas.
  const again=studio(),read=renderer.readRenderTargetPixelsAsync.bind(renderer)
  let pending
  renderer.readRenderTargetPixelsAsync=(...args)=>pending=read(...args)
  for(const k of only||Object.keys(furniture)){const d=document.createElement('div'),h=document.createElement('div');h.style.cssText='overflow:hidden;min-width:0;width:'+(only?460:264)+'px;height:'+(only?500:240)+'px';d.append(k,h);document.body.append(d);again.display(h,k);await pending;await new Promise(requestAnimationFrame);const i=new Image();i.src=h.firstChild.toDataURL();i.style.cssText='width:100%;height:100%;object-fit:contain';h.replaceChildren(i)}
 },only)
 await page.waitForTimeout(500)
 await page.screenshot({path:process.env.OUT||'furniture.png',fullPage:true})
}finally{await browser.close()}
