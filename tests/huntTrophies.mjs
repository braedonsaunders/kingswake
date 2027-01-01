// Every mount on real player walls, on the same shore as the mallet.
// The first is placed from the player's view, the rest through the same
// server action when the private save is assembled.
import {voyage,wait} from './harness.mjs'
import {keepsakes,trophyKey} from '../shared/huntTrophies.js'
import {giveTrophies} from '../server/workshop.js'
import {mill} from '../shared/millwright.js'
import {yearStartFor} from '../shared/season.js'
import assert from 'node:assert/strict'
const x=mill.x-5,y=.56,z=mill.z-7
const gifts=Object.keys(keepsakes)
const v=await voyage('hunt-trophies',({world,w,p,ashore})=>{
 w.time=723;w.yearStart=yearStartFor(w.time,7,3)
 p.god=true;p.awakened=true;p.shipless=false
 p.gifts=Object.fromEntries(gifts.map(k=>[k,{at:1}]))
 giveTrophies(p)
 for(let i=0;i<9;i++){
  const b={id:++w.serial,kind:'deck',x:x+3*i,y,z,r:0,owner:p.id,done:true,count:3,total:3,paid:{wood:3},trestle:true,posts:[.55,.55,.55,.55],joinRev:1,joinery:{floor:{kind:'pine'},e02:{kind:'wall',mat:'timber'}}}
  w.province.builds.push(b);ashore(b.x,z+.51,y)
  for(const dx of [-.56,.56]){
   const k=gifts[i*2+(dx>0?1:0)]
   if(!k||k===gifts[0])continue
   const kind=trophyKey(k)
   world.action(p,{type:'workshop',op:'place',kind,base:b.id,r:0,x:b.x+dx,z:z-(k===gifts.at(-1)?.47:.95),source:'stores'})
   assert.ok(b.furniture?.some(f=>f.kind===kind),k)
  }
 }
 ashore(x-.55,z+.46,y);p.district=''
},{width:1600,height:900,quality:'high',options:{god:true}})
try{
 const {page}=v
 page.on('console',m=>{if(m.text().startsWith('[hud]'))v.errors.push(m.text())})
 await page.evaluate(k=>{kw.walker.pitch=-.1;kw.furnish(k)},trophyKey(gifts[0]))
 await page.waitForFunction(()=>kw.survey.room?.base,null,{timeout:8000})
 await wait(410)
 console.log('Preview',await page.evaluate(()=>{const q=kw.survey.room;return [q.x,q.z,q.r,q.error]}))
 await page.mouse.click(800,450)
 await page.waitForFunction(k=>!kw.p.stores[k],trophyKey(gifts[0]),{timeout:4500})
 await wait(540)
 await page.keyboard.press('Escape');await wait(360)
 if(await page.evaluate(()=>kw.mode==='survey'))await page.keyboard.press('Escape')
 await page.waitForFunction(()=>kw.mode==='play',null,{timeout:6000})
 await v.key('F4');await wait(660);await v.key('F2')
 for(let i=0;i<9;i++){
  await page.evaluate(q=>Object.assign(kw.soar.body,q),{x:x+3*i+.11,y:y-.23,z:z+.57,yaw:-.06,pitch:-.014})
  await wait(460);await v.snap('mount'+i)
  console.log(i,gifts.slice(i*2,i*2+2))
 }
 assert.deepEqual(v.errors,[])
}catch(e){
 await v.snap('stopped')
 throw e
}finally{await v.close()}
