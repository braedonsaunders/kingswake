// A player partway through all three kinds of fork, beside the bar at Still Water.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {barOf,trainerAt} from '../server/keepers.js'
import {district} from '../shared/streets.js'
import {shores} from '../shared/harbors.js'
import {trees,setRank,choose,spendPoint,changeCost} from '../shared/growth.js'
import {silver} from '../shared/purse.js'

const v=await voyage('skill-book',({p,world,w,ashore})=>{
 const b=barOf(district(world.atlas,shores.west))
 ashore(b.x,b.z+1,b.y);w.time=720;p.gold=10
 assert.ok(trainerAt(world,p))
 for(const [k,n] of Object.entries({oneHanded:76,combatMagic:54,sneaking:45,blade:43,block:27,sailing:38,athletics:23,marksman:14,restoration:17,heavyArmor:7}))setRank(p,k,n)
 p.growth.xp.oneHanded+=1940;p.growth.total+=1940
 for(const [k,n] of Object.entries({health:8,stamina:7,speed:5,strength:10,magicka:9,dexterity:7,perception:4,intelligence:5,charisma:6,luck:5}))for(let i=0;i<n;i++)assert(spendPoint(p,k))
 assert(choose(p,trees[0].perks[2].options[0].id))
},{width:1366,height:768,quality:'high',framed:true,init:fakePad})
const f=v.frame,{press,down}=thumbs(f,v.snap)
const button=s=>f.locator('#skill-book '+s)
const text=()=>button('footer').innerText()
const selected=()=>f.evaluate(()=>({...document.activeElement.dataset}))
const until=async fn=>{
 for(let i=0;i<60;i++){if(await fn())return;await wait(100)}
 throw Error('No reply. '+await text())
}
try{
 await down('A',0);await wait(450)
 await v.key('KeyC');await v.key('KeyE')
 await button('[data-skill]').first().waitFor({timeout:5000})
 await wait(3400)
 assert.equal(await button('[data-skill]').count(),25)
 assert.equal(await button('[data-stat]').count(),10)
 await v.snap('one-handed')
 await v.key('ArrowRight');await v.key('ArrowRight')
 assert.equal((await selected()).perk,trees[0].perks[5].options[1].id)
 await v.key('Enter')
 assert('spend' in await selected())
 assert((await text()).includes(trees[0].perks[5].options[1].name))
 await v.key('Enter')
 await until(async()=>/Learned/.test(await text()))
 await button('[data-perk="'+trees[0].perks[2].options[1].id+'"]').click()
 assert((await text()).includes('Pay '+changeCost+' silver'))
 const money=()=>f.evaluate(()=>window.kw.p.gold)
 const was=silver(await money())
 await button('[data-spend]').click()
 await until(async()=>/Learned/.test(await text()))
 assert.equal(was-silver(await money()),changeCost)
 await button('[data-skill="combatMagic"]').click()
 assert.equal(await button('[data-perk]').count(),12)
 assert.equal((await selected()).perk,trees.find(o=>o.id==='combatMagic').perks[2].options[0].id)
 await press('Right');await press('Right');await wait(3300)
 assert.equal((await selected()).perk,trees.find(o=>o.id==='combatMagic').perks[2].options[2].id)
 await v.snap('elements')
 await press('A');await press('B')
 assert(!('spend' in await selected()))
 await press('A');await press('A')
 await until(async()=>/Learned/.test(await text()))
 await press('Right');await press('Down')
 assert.equal((await selected()).stat,'stamina')
 await press('A');await press('A')
 await until(async()=>await button('[data-stat="stamina"] b').textContent()==='9')
 await press('LB');await press('RB')
 // Every branch label has its own hit area, even with room reserved for pad hints.
 assert.deepEqual(await f.evaluate(()=>{
  const errors=[]
  for(const skill of document.querySelectorAll('[data-skill]')){
   skill.focus()
   const area=document.querySelector('.sk-canopy').getBoundingClientRect()
   for(const node of document.querySelectorAll('[data-perk]')){
    const r=node.querySelector('span').getBoundingClientRect()
    if(r.left<area.left||r.right>area.right||r.top<area.top||r.bottom>area.bottom||
      !node.contains(document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2)))errors.push(node.dataset.perk)
   }
  }
  return errors
 }),[])
 await v.page.setViewportSize({width:3840,height:2160})
 await wait(600)
 await button('[data-skill="sneaking"]').click();await wait(300)
 await v.snap('sneaking-4k')
 await v.page.setViewportSize({width:1366,height:768})
 await v.key('KeyI')
 await f.locator('.iv-stats').waitFor({timeout:5000})
 assert.match(await f.locator('.iv-meter.stamina').innerText(),/132/)
 await wait(450);await v.snap('pack')
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
