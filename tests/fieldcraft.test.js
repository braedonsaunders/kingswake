import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fieldcraft,notice} from '../shared/fieldcraft.js'
import {quarry} from '../shared/hunt.js'
import {bank} from '../src/soundbank.js'
import {fieldCalls} from '../src/fieldCalls.js'
import {listen,standStill} from '../server/animalSenses.js'

test('every wild animal has a tell, and a recorded response when struck',()=>{
 const fx=JSON.parse(readFileSync(new URL('../public/sound/fx/index.json',import.meta.url)))
 assert.deepEqual(Object.keys(fieldcraft).sort(),Object.keys(quarry).sort())
 for(const [kind,f] of Object.entries(fieldcraft)){
  for(const cue of [f.call,f.alarm])for(const id of bank[cue].of)assert.ok(fx[id].at.length,kind)
 }
})
test('sight requires an open view, footfalls and scent travel separately',()=>{
 const e={x:0,z:0,yaw:0},p={x:0,z:-10}
 function sense(kind,pace,yaw,clear=true,night=false,snow=0){
  return notice(kind,e,p,10,pace,1,{yaw,speed:10},night,snow,false,()=>clear)
 }
 assert.equal(sense('hare',0,0).sense,'seen')
 assert.equal(sense('bear',0,Math.PI,false).sense,'scent')
 assert.ok(sense('wolf',0,Math.PI,false).strength>5*sense('wolf',0,0,false).strength)
 assert.equal(sense('hare',4,0,false).sense,'heard')
 assert.ok(sense('lynx',0,0,true,true).strength>sense('lynx',0,0).strength)
 assert.ok(sense('hare',4,0,false,false,1).strength>sense('hare',4,0,false).strength)
})
test('a concealed watcher is less alarming than another hunter running further off',()=>{
 const hunt={wind:{yaw:0,speed:10},snow:0,feet:new Map([[2,{pace:6}]])}
 const e={kind:'deer',x:0,z:0,yaw:0}
 const f=listen({hunt,w:{time:10}},e,[{id:1,x:0,z:-12,posture:2},{id:2,x:0,z:-26}],{visible:()=>false})
 assert.equal(f.foe.id,2)
 assert.equal(f.sense,'heard')
 f.lamp=true;f.d=14
 assert.ok(standStill(e,f,10))
 assert.ok(!standStill(e,f,12))
})
test('a single flock leader calls from the sky, the alarm takes over from footfalls',()=>{
 const sounds=[],g={w:{time:620,yearStart:0},sound:{emit:(k,args)=>sounds.push({k,...args})}}
 const calls=fieldCalls(g),a={h:{kind:'canadaGoose',sky:true,seed:.43},k:0}
 for(const k of [0,1,2])calls({...a,k},{hp:1},620,{},25,24,1,26,0)
 assert.equal(sounds.length,1)
 assert.equal(sounds[0].k,'goose')
 assert.equal(sounds[0].at.y,24.17)
 const deer={h:{kind:'deer',seed:.7},k:0}
 for(const t of [621,621.1,621.2])calls(deer,{hp:1,flee:624,speed:7},t,{},6,1,0,6,1)
 assert.deepEqual(sounds.map(o=>o.k),['goose','blow','hoof-snow'])
})
