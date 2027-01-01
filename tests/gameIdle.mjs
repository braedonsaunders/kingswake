// The actual two-minute grace period, outside the short suite.
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
import {lake} from './gamesServer.js'
import {readSave} from '../server/readSave.js'
let close
const {dir,enter,metrics}=await lake({after:f=>close=f})
try{
 const a=await enter({name:'Rowan'})
 const {id}=await a.games({op:'create',name:'Snow',point:'january'})
 const c=await a.back(id)
 await c.wait('state');await c.leave()
 await wait(2000)
 const file=dir+'/games/'+id+'/lake.json'
 const time=readSave(file).w.time
 assert.ok((await metrics())[id])
 await wait(120000)
 const games=await metrics()
 assert.ok(games.main&&!games[id])
 assert.equal(readSave(file).w.time,time)
 const again=await a.back(id)
 assert.equal(again.welcome.game.id,id)
 assert.equal(again.welcome.id,c.welcome.id)
 assert.ok(!again.welcome.fresh)
 console.log('Saved, stayed still, closed and reopened.')
}finally{await close()}
