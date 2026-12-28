// The first minutes with a new name: Osric, the boat, the first sail.
//  URL=http://… OUT=dir node tests/firstwalk.mjs     a throwaway server and a build with VITE_DIAG=1
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import {skipOpening} from './skipOpening.mjs'
const url=process.env.URL,out=process.env.OUT;mkdirSync(out,{recursive:true});const wait=ms=>new Promise(r=>setTimeout(r,ms))
const b=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist']}),page=await b.newPage({viewport:{width:1280,height:720}});page.setDefaultTimeout(30000)
page.on('pageerror',e=>console.log('PAGE',e.message.slice(0,300)))
const st=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text())),snap=n=>page.screenshot({path:out+'/'+n+'.jpg',type:'jpeg',quality:88}),text=()=>page.evaluate(()=>[...document.querySelectorAll('#hud *,#notices *,#landfall *,#navy *,#dialog *')].filter(e=>!e.children.length&&e.textContent.trim()&&e.checkVisibility({opacityProperty:true,visibilityProperty:true})).map(e=>e.textContent.trim()).join(' | ').slice(0,900))
try{
 await page.goto(url);await page.fill('#pass','red canoe');await page.fill('#name','Newcomer');await page.click('#start-btn');await skipOpening(page);await wait(1500);await snap('0-pier');console.log('pier:',await text())
 const end=Date.now()+20000;while(Date.now()<end&&(await st()).player.first?.s===0){const n=await page.evaluate(()=>[...document.querySelectorAll('.pl-answers button')].map(b=>b.innerText).findIndex(t=>/button for it|do with a boat|light it/.test(t)));if(n>=0)await page.keyboard.press('Digit'+(n+1));else if((await st()).mode==='play')await page.keyboard.press('KeyE');await wait(700)}
 for(let i=0;i<6&&(await st()).mode!=='play';i++){await page.keyboard.press('Escape');await wait(600)}
 await wait(1200);await snap('1-after');console.log('first',(await st()).player.first);console.log('after:',await text());await wait(5000);await snap('2-later');console.log('6 s later:',await text())
 await page.keyboard.press('F4');await wait(700);console.log('F4:',(await st()).mode,await text().then(t=>/Flying is off/.test(t)))
 await page.evaluate(()=>window.kwSend('noop',{}));await page.keyboard.press('KeyN');await wait(5500);let s=await st();if(s.mode==='dialog'){await snap('3-dialog');console.log(await text())}
 for(let i=0;i<20&&!(await st()).player?.ship?.active;i++){await wait(400);if(i===6)await page.keyboard.press('Enter')}
 await wait(2500);await snap('3-aboard');s=await st();console.log('aboard:',s.player.ship.active,'sail',s.player.ship.sail,'speed',s.player.ship.speed,'|',await text())
}catch(e){await snap('failed');console.log(e.message)}finally{await b.close()}
