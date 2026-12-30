// Only the server started by voyage imports this file. The real dev server
// already accepts these messages. Keep them out of the public server.
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const {World}=await import(pathToFileURL(resolve(process.env.BUILT,'server/world.js')))
const add=World.prototype.add
let world
World.prototype.add=function(...args){world=this;return add.apply(this,args)}
process.on('message',m=>{
 if(m?.enemy&&world)world.w.fleet.enemies.push(m.enemy)
})
