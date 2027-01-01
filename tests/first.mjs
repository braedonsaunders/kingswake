import {testLake} from './harness.mjs'
// The first few minutes, the way somebody who has never seen it gets them.
//  URL=… OUT=dir node tests/first.mjs
import {looked} from './skipOpening.mjs'
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
const out=process.env.OUT||'output/first';mkdirSync(out,{recursive:true})
const wait=ms=>new Promise(r=>setTimeout(r,ms)),browser=await chromium.launch({channel:'chrome',headless:true})
const {url,close}=await testLake(browser)
const page=await browser.newPage({viewport:{width:1512,height:860},deviceScaleFactor:2});page.setDefaultTimeout(60000)
page.on('pageerror',e=>console.log('PAGE',e.message.slice(0,300)));page.on('console',m=>m.type()==='error'&&console.log('LOG',m.text().slice(0,300)))
let n=0;const t0=Date.now(),snap=async k=>{await page.screenshot({path:`${out}/${String(n++).padStart(2,'0')}-${k}.jpg`,type:'jpeg',quality:88});console.log(((Date.now()-t0)/1000).toFixed(1)+'s',k)}
const st=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
const text=()=>page.evaluate(()=>[...document.querySelectorAll('#hud *,#notes *,.toast,.landfall,#dialog *')].filter(e=>e.children.length===0&&e.textContent.trim()&&e.checkVisibility({opacityProperty:true,visibilityProperty:true})).map(e=>e.textContent.trim()).join(' | ').slice(0,700))
try{
 await page.goto(url);await wait(1500);await snap('title')
 await page.fill('#pass','red canoe');await wait(500);await snap('landfall')
 await page.fill('#name','Newcomer');await page.click('#start-btn');await wait(500);await snap('loading')
 const end=Date.now()+60000;while((await st().catch(()=>({}))).mode!=='play'&&Date.now()<end)await wait(100)
 await page.waitForFunction(()=>document.getElementById('loading').hidden&&!document.getElementById('opening'),null,{timeout:60000})
 await page.waitForFunction(()=>{const v=document.querySelector('.mr-veil.off');return v&&getComputedStyle(v).opacity==='0'})
 await snap('mirror');await looked(page)
 console.log('play after',((Date.now()-t0)/1000).toFixed(1));await wait(300);await snap('p0');console.log(await text())
 for(const s of [2,4,8]){await wait(s*1000-300);await snap('p'+s);console.log(await text())}
 await page.keyboard.down('KeyW');await wait(2600);await snap('walk');await page.keyboard.up('KeyW');console.log(await text(),JSON.stringify((await st()).travel).slice(0,160))
 for(const k of ['Digit1','Digit2','Digit3','Digit5','Digit4']){await page.keyboard.press(k);await wait(900);await snap(k)}await page.keyboard.press('KeyR');await wait(7000);await snap('quiet')
 await page.keyboard.press('KeyE');await wait(900);await snap('use');console.log(await text());await page.keyboard.press('Escape');await wait(400)
 if(!process.env.SHORT)for(const k of ['Tab','KeyM','KeyJ','KeyI','KeyC','KeyH']){await page.keyboard.press(k);await wait(800);await snap(k);console.log(k,(await st()).mode);await page.keyboard.press('Escape');await wait(400);if((await st()).mode==='dialog')await page.keyboard.press('Escape');await wait(200)}
}finally{await close()}
