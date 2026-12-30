// Only loaded by the two-browser voyage. Let two days pass without waiting 80 minutes.
import {World} from '../server/world.js'
import {DAY} from '../shared/holds.js'
const add=World.prototype.add
let lake
World.prototype.add=function(...args){lake=this;return add.apply(this,args)}
process.on('message',m=>{if(m?.days&&lake)lake.w.time+=m.days*DAY})
