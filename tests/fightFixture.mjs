// Preloaded into a test's own lake: the test hands it a function to run there.
import {World} from '../server/world.js'
import {neighbours,harm} from '../server/citizens.js'
import {shadow} from '../server/skyWatch.js'
import {quarry} from '../shared/hunt.js'
import {fighters} from '../shared/combat.js'

const tick=World.prototype.tick
let world
World.prototype.tick=function(...a){world=this;return tick.apply(this,a)}
process.on('message',m=>{
 if(!m?.run)return
 try{
  const value=(0,eval)(m.run)({world,w:world.w,p:[...world.active.values()][0],arg:m.arg,quarry,fighters,shadow,neighbours,harm})
  process.send({done:m.id,value:value??null})
 }catch(e){process.send({done:m.id,error:e.stack})}
})
