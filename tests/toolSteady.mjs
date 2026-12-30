// Far from the middle of the map a tool in the hand must lie as still as near it.
// Steps of less than a millimetre: whatever moves on the screen is rounding.
import {voyage,wait} from './harness.mjs'
import assert from 'node:assert/strict'
const out={}
// One place a run: node tests/toolSteady.mjs far
for(const [name,x,z] of [['middle',null,null],['far',-40140,8339]].filter(o=>o[0]===(process.argv[2]||'far'))){
 const v=await voyage('tool-steady-'+name,({p,world,ashore})=>{
  p.first={s:5};world.w.time=900;p.god=true;p.gear.pistol=true;p.tool='pistol';p.loaded={pistol:true};p.belt=['axe','pick','shovel','sword','pistol','hammer',null,'lantern']
  if(x!=null)ashore(x,z,undefined,1.6)
 },{width:1280,height:720})
 const {page}=v
 try{
  await page.waitForFunction(()=>window.kw?.mode==='play'&&window.kw.walker,null,{timeout:60000})
  await wait(6000);await page.keyboard.press('Digit5');await wait(1500)
  for(const way of ['coarse','fine']){
  await page.evaluate(c=>{window.kwCoarse=c},way==='coarse');await wait(3500)
  const shots=[]
  for(let i=0;i<10;i++){
   await page.evaluate(i=>{const g=window.kw;g.clock0??=g.clock;const q=g.walker;q.x+=.0011;q.z+=.0007},i)
   await wait(120);shots.push(await page.screenshot({path:'output/tool-steady-'+name+'/'+way+i+'.png'}))
  }
  // Decode in the page: the same crop, in grey, compared one after the other.
  const {sum,worst}=await page.evaluate(async list=>{
   const grey=[];for(const b of list){const m=await createImageBitmap(await (await fetch('data:image/png;base64,'+b)).blob(),700,380,420,280),c=new OffscreenCanvas(420,280).getContext('2d',{willReadFrequently:true});c.drawImage(m,0,0);grey.push(c.getImageData(0,0,420,280).data)}
   let sum=0,worst=0;for(let i=1;i<grey.length;i++){let s=0;for(let k=1;k<grey[i].length;k+=4)s+=Math.abs(grey[i][k]-grey[i-1][k]);s/=grey[i].length/4;sum+=s;worst=Math.max(worst,s)}
   return {sum,worst}
  },shots.map(b=>b.toString('base64')))
  const px=shots
  out[name+' '+way]={mean:+(sum/(px.length-1)).toFixed(3),worst:+worst.toFixed(3),at:await page.evaluate(()=>[window.kw.walker.x,window.kw.p.tool])}
  }
 }finally{await v.close?.()}
}
console.log(JSON.stringify(out))
