import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {waySites} from '../shared/waySites.js'
import {choices,followUp} from '../shared/talk.js'

const yards=waySites.filter(s=>s.trade)

test('every livery, motor works and flying-boat dealer returns to stock after advice',()=>{
 assert(yards.length>=9,'expected all yards')
 const p={id:'p1',tales:[],keeps:[]},w={province:{vehicles:{}}}
 for(const site of yards){
  const mark=site.marks[0],first=choices(site,mark,'first',p,w,false)
  const asks=first.filter(c=>c.to&&!c.leave)
  assert(asks.length>=2,site.id+' has advice choices')
  const gone=new Set()
  for(const ask of asks){
   gone.add(ask.i)
   const more=followUp(site,mark,'first',ask.to,gone,p,w,false)
   assert(more.some(c=>c.act==='stock'),site.id+' keeps stock open after '+ask.to)
  }
 }
})

test('dealer dialogue uses direct speech without unseen stage-direction prose',()=>{
 for(const site of yards){
  const nodes=site.marks[0].talk.nodes
  for(const [id,node] of Object.entries(nodes)){
   assert(node.text.startsWith('“')&&node.text.endsWith('”'),site.id+'.'+id+' has outer narration: '+node.text)
   // No stage directions inserted between closing and opening quotes.
   assert(!/”[^“]+“/.test(node.text),site.id+'.'+id+' has stage direction: '+node.text)
  }
 }
 const src=fs.readFileSync(new URL('../src/dealers.js',import.meta.url),'utf8')
 for(const bad of ['walk down the row','walked round, twice','rope is put into your hand','shake hands on it','money goes into the tool box','you are told, kindly']){
  assert(!src.includes(bad),'stage direction still in src/dealers.js: '+bad)
 }
})
