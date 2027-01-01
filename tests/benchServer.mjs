// Run from a VITE_DIAG build with node tests/benchServer.mjs. Only this
// disposable server accepts the benchmark route. Never use a player's save.
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {district} from '../shared/streets.js'
import {World} from '../server/world.js'

const port=Number(process.env.PORT||0)
if(port===4179)throw Error('Choose a free benchmark port')
mkdirSync('output',{recursive:true})
const dir=mkdtempSync(resolve('output','bench-'))
const id=crypto.randomUUID().slice(0,8)
Object.assign(process.env,{HOST:'127.0.0.1',PORT:String(port),KINGSWAKE_RELEASE:'bench-'+id,KINGSWAKE_DATA:dir,KINGSWAKE_PUBLIC:'0',KINGSWAKE_PASSWORD:''})

// Each leg signs in separately. Use the normal join path so the server
// sends the right district, ship and nearby traffic from its first snapshot.
const world=new World()
world.w.time=660
for(const leg of ['West','Water','Forest','Chart']){
 const name=leg+id,p=world.add(name.toLowerCase(),name)
 p.shipless=false;p.ship.active=false;p.district=''
 if(name.startsWith('West')){
  const d=district(world.atlas.source,world.atlas.ports.find(o=>o.id==='west')),s=d.world(0,-12)
  p.travel={x:s.x,z:s.z,y:d.ground(s.x,s.z),yaw:d.yaw,pitch:-.05,steps:0}
  p.district='west'
 }else if(name.startsWith('Forest')){
  const x=-25000,z=-2500
  p.travel={x,z,y:world.atlas.height(x,z),yaw:0,pitch:-.05,steps:0}
 }else{
  p.travel=null;p.atYard=false
  Object.assign(p.ship,{active:true,anchor:false,x:-5000,z:-5000,yaw:0,sail:3,speed:4.5,canvas:.7,port:'west',grace:1e8,ambush:1e8})
 }
}
writeFileSync(resolve(dir,'lake.json'),JSON.stringify(world.save()))
process.once('exit',()=>rmSync(dir,{recursive:true,force:true}))
const limit=setTimeout(()=>process.emit('SIGTERM'),15*60*1000)
try{
 await import('../server/index.js')
 await new Promise(done=>process.once('beforeExit',done))
}finally{
 clearTimeout(limit)
}
