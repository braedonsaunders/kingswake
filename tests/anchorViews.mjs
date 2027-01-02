// Repeat the eastward survey's camera at the same lake hour as the street
// review. Ground views put the walker on the road to load the near survey.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {roadAt} from '../shared/roads.js'
import {yearStartFor} from '../shared/season.js'

const hour=Number(process.env.HOUR||550)
let atlas
const start=roadAt(33210,-8660)
const game=await voyage('anchor',({p,w,world,ashore})=>{
 atlas=world.atlas
 w.time=hour;w.yearStart=yearStartFor(hour,Number(process.env.MONTH||7),9)
 p.ship.active=false;p.atYard=false;p.safe=hour+90
 ashore(start.x,start.z);p.district='crown'
},{width:1600,height:940,quality:'high'})
const {page}=game
try{
 await page.addStyleTag({content:'body > *:not(#game){visibility:hidden!important}'})
 async function picture(name,x,z,yaw,pitch,height,delay){
  const y=height??atlas.height(x,z)+1.66
  await page.evaluate(p=>{
   kw.night.pose=c=>{
    c.position.set(p.x,p.y,p.z)
    c.rotation.set(p.pitch,-p.yaw,0,'YXZ')
    return false
   }
   Object.assign(kw.walker,p)
  },{x,y,z,pitch,yaw})
  await wait(delay)
  console.log(name,await page.evaluate(()=>kw.lots.stats()))
  await game.snap(name)
 }
 if(hour===550)await picture('east',33900,-8800,0,-.54,165,15500)
 await picture('ridge',33880.5,-9467,-.03,.16,null,5900)
 await picture('mill',33857,-9449,-1.01,.39,null,2400)
 await picture('stair',start.x,start.z,.586,.02,null,6100)
 await picture('market',33167,-8714,Math.PI,.04,null,3300)
 assert.deepEqual(game.errors,[])
}finally{await game.close()}
