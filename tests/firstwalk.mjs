import {sale,castOff} from './castOff.mjs'
// The first minutes with a new name: Osric, the boat, the first sail.
//  URL=http://… OUT=dir node tests/firstwalk.mjs     a throwaway server and a build with VITE_DIAG=1
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import {skipOpening} from './skipOpening.mjs'
const url=process.env.URL,out=process.env.OUT;mkdirSync(out,{recursive:true});const wait=ms=>new Promise(r=>setTimeout(r,ms))
const b=await chromium.launch({channel:'chrome',headless:true}),page=await b.newPage({viewport:{width:1280,height:720}});page.setDefaultTimeout(30000)
page.on('pageerror',e=>console.log('PAGE',e.message.slice(0,300)))
const st=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text())),snap=n=>page.screenshot({path:out+'/'+n+'.jpg',type:'jpeg',quality:88}),text=()=>page.evaluate(()=>[...document.querySelectorAll('#hud *,#notices *,#landfall *,#navy *,#dialog *')].filter(e=>!e.children.length&&e.textContent.trim()&&e.checkVisibility({opacityProperty:true,visibilityProperty:true})).map(e=>e.textContent.trim()).join(' | ').slice(0,900))
try{
 await page.goto(url);await page.fill('#pass','red canoe');await page.fill('#name','Newcomer');await page.click('#start-btn');await page.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).mode==='play');await skipOpening(page);await wait(1500);await snap('0-pier');console.log('pier:',await text())
 await sale(page)
 await wait(1200);await snap('1-after');console.log('first',(await st()).player.first);console.log('after:',await text());await wait(5000);await snap('2-later');console.log('6 s later:',await text())
 await page.keyboard.press('F4');await wait(700);console.log('F4:',(await st()).mode,await text().then(t=>/Flying is off/.test(t)))
 await page.keyboard.press('KeyN');await page.click('[data-nav="depart"]');await castOff(page)
 let s
 await wait(2500);await snap('3-aboard');s=await st();console.log('aboard:',s.player.ship.active,'sail',s.player.ship.sail,'speed',s.player.ship.speed,'|',await text())
}catch(e){await snap('failed');throw e}finally{await b.close()}
