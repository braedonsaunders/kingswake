// Walks, turns and opens menus for a minute and looks at every single picture.
// Not one of them may be black, whatever the resolution and the quality do.
import assert from 'node:assert/strict'
const {voyage,wait}=await import('./harness.mjs')
const [x,z]=(process.env.AT||'-11750,310').split(',').map(Number),width=+(process.env.W||1728),height=+(process.env.H||1000)
const v=await voyage('black',({w,p,ashore})=>{w.time=+(process.env.TIME||600);p.shipless=false;ashore(x,z)},{width,height,dpr:2,quality:process.env.QUALITY||'',nativeFrames:true,init:()=>{const send=WebSocket.prototype.send;window.told=[];WebSocket.prototype.send=function(d){if(typeof d==='string'&&d.includes('"graphics"'))told.push(d);return send.call(this,d)}}})
try{
 const {page}=v
 await page.evaluate(()=>{
  const c=document.createElement('canvas');c.width=16;c.height=9;const x=c.getContext('2d',{willReadFrequently:true}),B=window.B={n:0,black:[],gaps:[],sizes:[],seen:[]}
  let last=performance.now(),size='',from=last
  const look=now=>{requestAnimationFrame(look)
   const g=document.querySelector('#game canvas');if(!g)return
   x.drawImage(g,0,0,16,9);const d=x.getImageData(0,0,16,9).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2]
   const light=s/(144*3),t=+((now-from)/1000).toFixed(2);B.n++
   if(light<3)B.black.push([t,+light.toFixed(1),kw.mode])
   if(now-last>250)B.gaps.push([t,Math.round(now-last),kw.mode])
   const k=g.width+'x'+g.height;if(k!==size){B.sizes.push([t,k]);size=k}
   if(B.n%60===0)B.seen.push(Math.round(light));last=now}
  requestAnimationFrame(look)
 })
 // A patch of broken numbers in the last picture has to be gone a moment later.
 if(process.env.QUALITY!=='low')console.log('poisoned',JSON.stringify(await page.evaluate(async()=>{
  const {gpu,backend}=kw.view.renderer,t=backend.get(gpu.picture()).texture,n=256,bad=new Uint16Array(n*n*4).fill(0x7e00),was=B.black.length
  gpu.device.queue.writeTexture({texture:t,origin:[600,400]},bad,{bytesPerRow:n*8},[n,n])
  await new Promise(done=>setTimeout(done,1500));return {black:B.black.length-was}
 })))
 const end=Date.now()+(+(process.env.SECS||50))*1000;let k=0
 while(Date.now()<end){
  await page.keyboard.down('KeyW');await page.evaluate(k=>{kw.walker.yaw+=.9+k%3*.5},k);await wait(1600);await page.keyboard.up('KeyW')
  const key=['KeyI','KeyM','KeyB','Escape'][k++%4];await page.keyboard.press(key);await wait(900);await page.keyboard.press('Escape');await wait(300)
  if(await page.evaluate(()=>kw.mode!=='play')){await page.keyboard.press('Escape');await wait(250)}
 }
 const o=await page.evaluate(()=>({...B,options:JSON.parse(localStorage.kwOptions),step:kw.renderer?.gpu?.detailStep}))
 console.log('frames',o.n,'black',o.black.length,JSON.stringify(o.black.slice(0,6)),JSON.stringify(o.black.slice(-2)));console.log('gaps',JSON.stringify(o.gaps.slice(0,20)));console.log('sizes',JSON.stringify(o.sizes),'light',o.seen.join(' ').slice(0,300));console.log(o.options.quality,o.options.autoQuality,o.step,'errors',v.errors.slice(0,4))
 for(const s of await page.evaluate(()=>told))console.log('told',s.slice(0,600))
 assert.equal(o.black.length,0)
}finally{await v.close().catch(e=>console.log(e.message.slice(0,1200)))}
