// The page on a television: the same picture as on a laptop, only larger.
//   SIZE=3840x2160 DPR=1 node tests/bigscreen.mjs
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {wanted} from '../server/justice.js'
import {fakePad} from './gamepad.mjs'
const [W,H]=(process.env.SIZE||'3840x2160').split('x').map(Number),dpr=+(process.env.DPR||1),want=Math.max(1,Math.min(W/1440,H/810))
process.env.VITE_DIAG='1'
const v=await voyage('bigscreen',({w,p,world})=>{
 // Out in the woods behind Still Water, where no watchman comes to cut the notice short.
 const x=-22350,z=-900;w.time=700;p.travel={x,z,y:world.atlas.height(x,z),yaw:0,pitch:0,steps:0};delete p.district
 Object.assign(p.goods,{wood:120,stone:84,ore:31,food:46});p.gold=212;wanted(world,p,2,'assault')
},{width:W,height:H,dpr,options:{hudFull:true},init:fakePad}),{page,errors}=v
// Nothing on the play screen lies over anything else.
const clear=async(f,when)=>{
 const hit=await f.evaluate(()=>{
  const box=(name,q)=>{const e=document.querySelector(q);if(!e||!e.textContent.trim()||!e.checkVisibility({visibilityProperty:true,opacityProperty:true}))return null;const r=e.getBoundingClientRect();return r.width&&r.height?{name,l:r.left,t:r.top,r:r.right,b:r.bottom}:null}
  const all=[box('resources','#goods'),box('wanted','.watch-status'),box('compass','#heading'),box('checklist','#quest'),box('health','#vitals'),box('belt','#bar'),box('keys','#keys'),box('purse','#purse')].filter(Boolean),bad=[]
  all.forEach((a,i)=>all.slice(i+1).forEach(b=>{if(a.l<b.r-1&&b.l<a.r-1&&a.t<b.b-1&&b.t<a.b-1)bad.push(a.name+' over '+b.name)}))
  return {bad,seen:all.map(a=>a.name),small:!!document.querySelector('.watch-status.small')}
 })
 console.log(when,JSON.stringify(hit));assert.deepEqual(hit.bad,[],when);assert.ok(hit.seen.includes('wanted')&&hit.seen.includes('resources'),when);return hit
}
const snap=n=>page.screenshot({path:v.out+'/'+n+'.jpg',type:'jpeg',quality:88})
try{
 const plain=!!process.env.PLAIN
 await page.goto(new URL(plain?'/':'/?framed',v.page.url()).href)
 let f=plain?page.mainFrame():null;for(let i=0;!plain&&i<200&&!(f=page.frames().find(f=>f.name()==='kingswake-view'));i++)await wait(50)
 await f.waitForSelector('#menu button',{timeout:60000});await wait(1500);await snap('title')
 const seen=await f.evaluate(()=>({w:innerWidth,h:innerHeight,d:devicePixelRatio}))
 if(!plain)assert.ok(Math.abs(seen.w-W/want)<2&&Math.abs(seen.h-H/want)<2,JSON.stringify(seen));if(!plain)assert.ok(Math.abs(seen.d-want*dpr)<.01,'sharpness '+seen.d)
 await f.click('[data-do="continue"]');await f.waitForFunction(()=>{try{return document.getElementById('loading')?.hidden&&JSON.parse(window.render_game_to_text()).mode==='play'}catch{return false}},null,{timeout:90000});await wait(3000);await snap('play');await clear(f,'at first')
 await wait(8000);await snap('play-later');assert.ok((await clear(f,'later')).small,'the notice steps aside')
 const pace=await f.evaluate(()=>new Promise(done=>{const t=performance.now(),all=[];let last=t;const n=()=>{const q=performance.now();all.push(q-last);last=q;q-t<5000?requestAnimationFrame(n):done({frames:all.length,worst:Math.max(...all.slice(2)).toFixed(0)})};requestAnimationFrame(n)}))
 console.log(plain?'plain':'framed','five seconds',JSON.stringify(pace));if(plain)throw 'measured'
 // The mouse is held, and turns the head by as much as it is moved.
 const see=()=>f.evaluate(()=>JSON.parse(window.render_game_to_text()).player.yaw)
 await page.mouse.click(W/2,H*.55);await wait(500);assert.equal(await f.evaluate(()=>document.pointerLockElement?.tagName),'CANVAS','the mouse is held')
 // Fullscreen is asked for from in there, and it is the window that gets it.
 await page.keyboard.press('Alt+Enter');await wait(700);assert.ok(await page.evaluate(()=>document.fullscreenElement===document.documentElement),'fullscreen')
 await page.keyboard.press('Alt+Enter');await wait(700);assert.ok(!await page.evaluate(()=>document.fullscreenElement),'and back')
 // A controller works it too.
 const push=(i,on)=>f.evaluate(([i,on])=>{const p=window.__pad;p.connected=true;p.timestamp++;p.buttons[i]={pressed:on,touched:on,value:+on}},[i,on]),turn=await see()
 await push(12,true);await wait(90);await push(12,false);await f.evaluate(()=>{window.__pad.axes[2]=1;window.__pad.timestamp++});await wait(700);await f.evaluate(()=>{window.__pad.axes[2]=0});await snap('pad')
 console.log('yaw',turn,await see())
 // The keyboard and the mouse arrive, and what is clicked is what is under the mouse.
 await page.keyboard.press('Tab');await wait(1200);await snap('journal');assert.notEqual(await f.evaluate(()=>JSON.parse(window.render_game_to_text()).mode),'play');await page.keyboard.press('Escape');await wait(500)
 for(let i=0;i<3&&!await f.isVisible('#dialog [data-do="settings"]');i++){await page.keyboard.press('Escape');await wait(900)}
 await snap('pause')
 await f.click('#dialog [data-do="settings"]');await wait(500);await snap('settings')
 assert.deepEqual(await f.locator('#uiSize option').allTextContents(),['Small','Normal','Large','Extra large'])
 const lineSize=()=>f.evaluate(()=>{
  const line=document.createElement('div')
  line.className='pl-line';document.body.append(line)
  const size=parseFloat(getComputedStyle(line).fontSize)*parent.kwZoom
  line.remove()
  return size
 })
 const normal=await lineSize()
 await f.selectOption('#uiSize','125');await wait(600);const big=await f.evaluate(()=>innerWidth);assert.ok(Math.abs(big-W/want/1.25)<2,'larger: '+big);await snap('larger')
 assert.ok(Math.abs(await lineSize()/normal-1.25)<.015,'dialogue follows the setting even when its font uses viewport units')
 assert.equal(await f.evaluate(()=>localStorage.getItem('kwTextSize:rowan')),'125')
 // Mirrored from a laptop, and back again.
 await f.selectOption('#uiSize','100');await page.setViewportSize({width:1440,height:810});await wait(900);assert.equal(await f.evaluate(()=>innerWidth),1440);await snap('laptop')
 assert.deepEqual(errors.filter(e=>!/status of 403/.test(e)),[]);console.log('ok bigscreen',JSON.stringify(seen))
}catch(e){if(e==='measured')process.exitCode=0;else await snap('failed').catch(()=>{});if(e!=='measured')throw e}finally{await v.close()}
