// The page of who a person was: asked by Annis after her lesson, kept on
// Skills, opened once at the Cut, and worked through with pad and mouse.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {startSpot} from '../shared/start.js'

const part=process.argv[2]||'pad'
const morning=({p,w,world},q)=>{
 w.time=720;w.shanty={phase:'after',at:0}
 p.jobs.open={'shanty.cut':{s:0,h:[]}};p.jobs.done={'shanty.line':1,'shanty.canoe':1,'shanty.watch':1,'shanty.morning':1}
 p.jobs.track='shanty.cut';p.gear.sword=1;p.tool='sword'
 Object.assign(p,{travel:q,district:''})
}
const v=await voyage('before-'+part,c=>{
 if(part==='cut')morning(c,{x:-35720,z:5230,y:0,yaw:.9,pitch:0,steps:0,row:1})
 else morning(c,startSpot(c.world.atlas))
},{width:1920,height:1080,quality:'balanced',init:fakePad})
const f=v.page,{press,down}=thumbs(f,v.snap)
const page=s=>f.locator('#before '+s)
const me=()=>f.evaluate(()=>window.kw.p.growth)
const here=()=>f.evaluate(()=>{const e=document.activeElement;return e.dataset.tree||e.dataset.ready||e.dataset.more&&'+'+e.dataset.more||e.dataset.less&&'-'+e.dataset.less||Object.keys(e.dataset)[0]||e.textContent.slice(0,30)})
const until=async fn=>{for(let i=0;i<80;i++){if(await fn())return;await wait(150)}throw Error('Never happened: '+fn)}
const clipped=()=>f.evaluate(()=>{
 const out=[],frame=document.getElementById('before').getBoundingClientRect()
 for(const e of document.querySelectorAll('#before :is(button,small,strong,p,h3,h4,h5,li)')){
  const r=e.getBoundingClientRect();if(!r.width)continue
  if(r.bottom>frame.bottom+1||r.right>frame.right+1||e.scrollHeight>e.clientHeight+3&&getComputedStyle(e).overflow!=='visible')out.push((e.dataset.tree||e.textContent.slice(0,30))+' '+Math.round(r.bottom-frame.bottom))
 }
 return out
})
try{
 await wait(2500)
 if(part==='cut'){
  // Coming up on the Cut in a canoe, never having been asked.
  assert.equal((await me()).before?.cut,undefined,'not from far off')
  await f.evaluate(()=>Object.assign(window.kw.walker,{x:-35580,z:5090}))
  await page('[data-ready]').first().waitFor({timeout:30000})
  await until(async()=>(await me()).before?.cut)
  await v.snap('at-the-cut')
  await v.key('Escape');await wait(2500)
  assert.equal(await f.evaluate(()=>window.kw.mode),'play','shut, and it stays shut')
  assert.equal((await me()).majors,undefined)
  // The mark is gone once it has been seen; Skills still holds the way in.
  await v.key('KeyC');await v.key('KeyE')
  await f.locator('[data-before]').waitFor({timeout:8000})
  assert.equal(await f.locator('#ledger .due').count(),0)
  await wait(1200);await v.snap('skills')
 }else if(part==='annis'){
  // Her lesson, left early, and then her question.
  await f.evaluate(()=>window.kw.practice());await until(()=>f.evaluate(()=>!!window.kw.p.practice))
  await wait(900);await f.evaluate(()=>window.kw.practice())
  await f.getByText('Let me think.').waitFor({timeout:20000})
  await wait(1500);await v.snap('annis-asks')
  await f.getByText('Let me think.').click()
  await page('[data-ready]').first().waitFor({timeout:8000})
  await wait(600);await v.snap('empty')
  assert.deepEqual(await clipped(),[])
  // The mouse: a ready answer, a change, a look, and yes.
  await page('[data-ready="hunter"]').click()
  await page('[data-less="magicka"]').click();await page('[data-more="resolve"]').click()
  await page('[data-tree="fishing"]').click({force:true});await wait(200)
  assert.match(await page('footer>div').innerText(),/Ten are chosen|rank 10/)
  await page('[data-tree="spellcraft"]').hover();await wait(300);await v.snap('filled')
  await page('[data-check]').click();await wait(500);await v.snap('look')
  assert.deepEqual(await clipped(),[])
  await page('[data-done]').click()
  await until(async()=>(await me()).majors)
  const g=await me()
  assert.equal(g.spent.resolve,1);assert.equal(g.spent.magicka,6);assert.equal(g.majors.length,10)
  await v.key('KeyC');await v.key('KeyE')
  await f.locator('#skill-book').waitFor({timeout:8000})
  assert.equal(await f.locator('[data-before]').count(),0)
  await wait(2500);await v.snap('skills-after')
 }else{
  // A controller from end to end, from the mark on the Skills page.
  await down('A',0);await wait(500)
  await v.key('KeyC');await v.key('KeyE')
  await f.locator('[data-before]').waitFor({timeout:8000})
  assert.equal(await f.locator('#ledger .due').count(),1)
  await wait(1500);await v.snap('skills-marked')
  await f.locator('[data-stat="health"]').focus();await press('Up')
  assert.equal(await here(),'before')
  await press('A')
  await page('[data-ready]').first().waitFor({timeout:8000})
  await wait(600)
  const path=[await here()]
  const go=async k=>{await press(k);path.push(k+':'+await here())}
  await go('Down');await go('Down')
  await v.snap('pad-first')
  await go('Left');await go('Left');await go('Left');await go('Down')
  console.log(path.join('  '))
  // Every control can be reached by the directions alone.
  const reached=await f.evaluate(()=>{
   const all=[...document.querySelectorAll('#before button')],seen=new Set([all[0]]),todo=[all[0]]
   while(todo.length){const el=todo.pop();for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){el.focus();window.kw.before.move(x,y);const to=document.activeElement;if(!seen.has(to)){seen.add(to);todo.push(to)}}}
   return all.filter(e=>!seen.has(e)).map(e=>e.outerHTML.slice(0,80))
  })
  assert.deepEqual(reached,[])
  await page('[data-ready="fighter"]').focus();await press('A')
  await page('[data-tree="survival"]').focus();await press('A')
  await page('[data-tree="sailing"]').focus();await press('A');await wait(300)
  await v.snap('pad-filled')
  // The bumpers turn no pages here, so they cannot swap an answer for another.
  const chosen=()=>f.evaluate(()=>[...document.querySelectorAll('#before [aria-pressed=true]')].map(e=>e.dataset.tree).join())
  const kept=await chosen()
  await press('RB');await press('LB');await press('RB')
  assert.equal(await chosen(),kept)
  assert.doesNotMatch(await f.evaluate(()=>document.body.innerText),/Pages/)
  await page('[data-check]').focus();await press('A');await wait(400);await v.snap('pad-look')
  await press('B');await wait(300)
  assert.equal(await page('[data-check]').count(),1,'B goes back to the page')
  await f.setViewportSize({width:1366,height:768});await wait(800);await v.snap('laptop-1366')
  assert.deepEqual(await clipped(),[])
  await f.setViewportSize({width:3840,height:2160});await wait(900);await v.snap('screen-4k')
  assert.deepEqual(await clipped(),[])
  await f.setViewportSize({width:1920,height:1080});await wait(700)
  await press('B');await wait(800)
  assert.equal(await f.evaluate(()=>window.kw.mode),'play','B shuts the book')
  // And back in, to say yes with the pad alone.
  // The book may reopen on whichever page it was left on.
  await v.key('KeyC');await wait(600)
  for(let i=0;i<6&&!await f.locator('[data-before]').isVisible();i++){await v.key('KeyE');await wait(600)}
  await f.locator('[data-before]').waitFor({timeout:8000})
  await f.locator('[data-before]').focus();await press('A')
  await page('[data-ready]').first().waitFor({timeout:8000});await wait(600)
  await page('[data-ready="sailor"]').focus();await press('A')
  await page('[data-check]').focus();await press('A');await wait(500)
  const answers=[await here()]
  for(let i=0;i<2&&answers.at(-1)!=='done';i++){await press('Right');answers.push(await here())}
  console.log('last look  '+answers.join('  '))
  assert.equal(answers.at(-1),'done')
  await press('A')
  await until(async()=>(await me()).majors)
  assert.equal((await me()).majors.length,10)
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
