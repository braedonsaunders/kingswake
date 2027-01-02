// Preloaded into a test's own lake: the test hands it a function to run there.
import {World} from '../server/world.js'
import {neighbours,harm,peopleNear} from '../server/citizens.js'
import {leaveLoot} from '../server/loot.js'
import {goDown} from '../server/fallen.js'
import {walkable} from '../shared/lakeside.js'
import {shadow} from '../server/skyWatch.js'
import {quarry} from '../shared/hunt.js'
import {fighters} from '../shared/combat.js'

const tick=World.prototype.tick
let world
World.prototype.tick=function(...a){world=this;return tick.apply(this,a)}
process.on('message',m=>{
 if(!m?.run)return
 try{
  const value=(0,eval)(m.run)({world,w:world.w,p:[...world.active.values()][0],arg:m.arg,quarry,fighters,shadow,neighbours,harm,peopleNear,leaveLoot,goDown,walkable})
  process.send({done:m.id,value:value??null})
 }catch(e){process.send({done:m.id,error:e.stack})}
})
