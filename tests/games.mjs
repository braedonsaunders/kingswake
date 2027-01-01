// One person creates a private game, the other follows the link. Separate
// browser contexts, cookies, characters and reloads.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {testLake,pulse,steady} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {looked} from './skipOpening.mjs'
const browser=await chromium.launch({channel:'chrome',args:steady})
const {url,close}=await testLake(browser)
const errors=[],pages=[]
const snap=async(p,name)=>{await p.waitForTimeout(450);await p.screenshot({path:'output/games-'+name+'.jpg'})}
async function enter(){
 const p=await browser.newPage({viewport:{width:1280,height:800}})
 pages.push(p)
 p.setDefaultTimeout(40000)
 p.on('pageerror',e=>{if(e.message!=='WebSocket closed without opened.')errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'&&!/vite|24678/.test(m.text()))console.log(m.text().slice(0,180))})
 await p.addInitScript(pulse)
 await p.addInitScript(fakePad)
 await p.addInitScript(()=>localStorage.kwOptions=JSON.stringify({quality:'low',chosenFor:'benchmark',mute:true}))
 return p
}
const state=p=>p.evaluate(()=>JSON.parse(window.render_game_to_text()))
const click=(p,id)=>p.click('[data-do="'+id+'"]:visible')
async function ready(p,main=false){
 if(!main)await p.waitForSelector('#game-mark')
 await p.waitForSelector('#loading',{state:'hidden'})
 await p.waitForFunction(()=>document.querySelector('#opening,#dialog.mirror .mr')||JSON.parse(render_game_to_text()).mode==='play')
 if(await p.locator('#opening').count()){
  await p.keyboard.press('Space')
  await p.waitForSelector('#opening',{state:'detached'})
 }
 // Keeping a look skips the mirror.
 await p.waitForFunction(()=>document.querySelector('#dialog.mirror .mr')||JSON.parse(render_game_to_text()).mode==='play')
 if(await p.locator('#dialog.mirror .mr').count())await looked(p)
 await p.waitForFunction(()=>JSON.parse(render_game_to_text()).mode==='play')
}
async function walk(p){
 const before=await state(p)
 await p.keyboard.down('w');await p.waitForTimeout(700);await p.keyboard.up('w')
 const after=await state(p)
 assert.ok(Math.hypot(after.travel.x-before.travel.x,after.travel.z-before.travel.z)>.3)
 return after
}
try{
 const a=await enter()
 await a.request.post(url+'me/new',{data:{name:'Rowan',password:'red canoe'}})
 await a.goto(url)
 await click(a,'games')
 await a.waitForSelector('.game-entry')
 assert.equal(await a.locator('[data-do=game-copy-main]').count(),0)
 await click(a,'game-new')
 await a.waitForSelector('.game-grid')
 await snap(a,'picker')
 const count=await a.locator('.game-grid .game-card').count()
 await a.getByRole('button',{name:/^Beasts /}).click()
 assert.equal(await a.locator('.game-list h3').textContent(),'Beasts')
 assert.ok(await a.locator('.game-grid .game-card').count()<count)
 await a.getByRole('button',{name:/^Everything /}).click()
 assert.equal(await a.locator('.game-grid .game-card').count(),count)
 const pad=thumbs(a)
 await pad.press('Down',180);await pad.reach('game-pick-july');await pad.press('A',180)
 await a.fill('#game-name','Two oars')
 await a.check('#game-test')
 await snap(a,'create')
 const t=Date.now()
 await a.click('#new-game button')
 await ready(a)
 console.log('First ashore',(Date.now()-t)/1000)
 await a.keyboard.press('Escape')
 const field=a.getByLabel('Something wrong here?')
 await field.fill('The landing needs a light.')
 await field.press('Enter')
 await a.locator('#evening-note').getByText('Note saved.').waitFor()
 assert.equal(await field.inputValue(),'')
 await snap(a,'note')
 await click(a,'game-invite')
 const link=await a.inputValue('#game-link')
 await a.keyboard.press('Escape');await click(a,'resume')
 const b=await enter()
 await b.goto(link)
 await b.fill('#name','Iris');await b.fill('#pass','red canoe');await b.click('#start-btn')
 await ready(b)
 console.log('Both ashore',(Date.now()-t)/1000)
 const walks=[]
 for(const p of pages){
  const s=await walk(p)
  assert.deepEqual(s.players.sort(),['Iris','Rowan'])
  assert.ok(s.player.look)
  walks.push(s)
 }
 await snap(a,'together')
 for(const [i,p] of pages.entries()){
  await p.reload();await ready(p)
  const s=await state(p)
  assert.equal(await p.textContent('#game-mark'),'Two oars')
  assert.equal(s.player.id,walks[i].player.id)
  assert.deepEqual(s.player.look,walks[i].player.look)
  assert.deepEqual(s.players.sort(),['Iris','Rowan'])
 }
 await a.keyboard.press('Escape');await click(a,'game-copy')
 await a.fill('#game-name','A moment')
 const submit=()=>a.click('#edit-game .action')
 await submit()
 const moment=a.locator('.game-entry').filter({hasText:'A moment'})
 await moment.getByText('Rename').click()
 await a.fill('#game-name','Saved')
 await submit()
 await a.locator('.game-entry').filter({hasText:'Saved'}).getByText('Delete').click()
 await submit()
 await a.locator('[data-do^=game-restore]').click()
 await a.locator('.game-entry').filter({hasText:'Saved'}).waitFor()
 await snap(a,'list')
 await a.keyboard.press('Escape')
 await click(a,'game-restart')
 await Promise.all([a.waitForEvent('load'),b.waitForEvent('load'),submit()])
 await Promise.all(pages.map(p=>ready(p)))
 console.log('Copy, rename, delete, restore and two-player restart passed.')
 await a.keyboard.press('Escape');await click(a,'games')
 await click(a,'game-join-main')
 await a.waitForSelector('#opening,#dialog.mirror .mr')
 assert.equal(await a.locator('#game-mark').count(),0)
 await ready(a,true)
 const original=await state(a)
 await a.keyboard.press('Escape');await click(a,'games')
 await click(a,'game-copy-main')
 await a.locator('#edit-game [data-do=back]').click()
 await click(a,'game-copy-main')
 await a.fill('#game-name','Try it here')
 await submit()
 const trial=a.locator('.game-entry').filter({hasText:'Try it here'})
 await trial.getByText('Private').waitFor()
 assert.equal(await a.locator('#game-mark').count(),0)
 await snap(a,'main-copy')
 await trial.locator('.game-card').click()
 await ready(a)
 assert.equal(await a.textContent('#game-mark'),'Try it here')
 const copied=await state(a)
 assert.equal(copied.player.id,original.player.id)
 assert.deepEqual(copied.player.look,original.player.look)
 assert.deepEqual(errors,[])
 console.log('Both moved, reloaded, kept their looks and met again. One changed to main and tried a private copy.')
}catch(e){
 console.log(errors)
 for(const [i,p] of pages.entries())await snap(p,'failed'+i).catch(()=>{})
 throw e
}finally{await close()}
