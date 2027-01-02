import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {shores} from '../shared/harbors.js'
import {Director} from '../src/audioDirector.js'
import {slingSound,powderSquare} from '../src/quaySound.js'

test('one impact across a frame skip, none on a stopped or distant sling',()=>{
 const hits=[],at={x:12,y:1,z:20},play=slingSound(16,[[.3,'rope',.55],[8.5,'cargo',.56]])
 const s={ear:{x:0,z:0},emit:(k,o)=>hits.push([k,o])}
 for(const t of [8.2,8.5,8.5,8.6,16.2,16.6,24.4,null,24.6])play(s,t,()=>at)
 s.ear.x=120
 for(const t of [40.4,40.5])play(s,t,()=>at)
 assert.deepEqual(hits.map(([k])=>k),['cargo','rope'])
 assert.equal(hits[0][1].at,at)
})
test('the Powder Quay market is among the stalls and the axles are past the apron',()=>{
 const d=district(loadAtlas(),shores.powder),{market,wheels,bell}=powderSquare(d)
 const centre=d.local(market.x,market.z)
 assert.ok(centre.x>0&&centre.x<9&&centre.z<-32&&centre.z>-49)
 assert.deepEqual(wheels.map(p=>Math.round(d.local(p.x,p.z).z)),[73,73])
 assert.ok(bell.y>30)
})
test('the deck and shore share each report and its distant splash',()=>{
 for(const x of [20,140]){
  const cues=[],d=new Director({ear:{x,z:0},emit:(k,o)=>cues.push([k,o])})
  for(const [n,k,z] of [[10,'cannon',0],[11,'splash',76]])for(let i=0;i<2;i++)d.shot(k,{proof:true,n,x:0,z})
  assert.deepEqual(cues.map(([k])=>k),[x<135?'cannon-near':'cannon-far','ball-splash'])
  assert.equal(cues[1][1].at.z,76)
  assert.ok(cues[1][1].delay>cues[0][1].delay)
 }
})

import {loopEdges} from '../src/soundbank.js'
test('choose a quiet decoded seam without drifting or altering either channel',()=>{
 const data=[0,1].map(i=>Float32Array.from({length:1200},(_,j)=>Math.sin(.05*j+i)))
 for(const a of data)a[99]=a[100]=a[1099]=a[1100]=0
 const [x,y]=loopEdges({sampleRate:1000,numberOfChannels:2,length:data[0].length,getChannelData:i=>data[i]},[.101,1.101])
 assert.equal(y-x,1)
 assert.equal(x,.1)
})
