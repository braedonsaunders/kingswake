import test from 'node:test'
import assert from 'node:assert/strict'
import {spellPages,purpose,spellBook,forms,spells,castBlock} from '../shared/spells.js'
import {buildStart,starts} from '../server/starts.js'
import {bank} from '../src/soundbank.js'
import {castingSounds} from '../src/magic.js'
import {spellLight} from '../src/spellLight.js'
import {magicAction,tickMagic} from '../server/magic.js'

test('one legible set of pages, with a purpose for each gesture and a place for every lesson',()=>{
 const p={gear:{staff:15,wand:15},jobs:{done:{}}}
 assert.deepEqual(spellPages(p),[['Spells I',Object.keys(spells)]])
 for(const a of Object.values(forms))p.jobs.done[a.job]=1
 const pages=spellPages(p)
 assert.equal(pages.length,5)
 for(const [,keys] of pages){
  assert.ok(keys.length<=7)
  for(const k of keys)assert.ok(purpose[k]?.length&&spellBook[k].sign,k)
 }
 assert.deepEqual(pages.flatMap(([,keys])=>keys).sort(),Object.keys(spellBook).sort())
 for(const [k,need] of [['run','Earth Pin'],['watch','Mend'],['shore','Borrowed Light'],['homeward','Banked Ember'],['relief','Offer hand']])assert.ok(purpose[k].includes(need))
})
test('the spectator hears each wind-up once from the hand, never from the far shore',()=>{
 const heard=[],sound=castingSounds({emit:(k,o)=>heard.push({k,...o})})
 const eye={x:1,y:2,z:0},at={x:4,y:2,z:0}
 let t=1
 for(const key of Object.keys(spellBook)){
  const p={id:1,cast:{key,start:t,release:t+.5}}
  sound(p,{x:160,y:2,z:3},eye,t)
  for(let i=0;i<6;i++)sound(p,at,eye,t+i/10)
  assert.equal(heard.length,t++)
  const note=heard.at(-1)
  assert.deepEqual(note.at,at)
  assert.ok(bank[note.k],key)
 }
})
test('a path of ice or a group heal gives one impact per caster',()=>{
 const heard=[],game={p:{id:1,ship:{x:1,z:1}},sound:{near:k=>heard.push(k)}}
 const effects=spellLight({add(){},line(){}},game)
 for(const spell of ['frost','mend'])for(const by of [1,2])for(let id=1;id<6;id++){
  effects.draw({x:1,y:.5,z:1,by,to:by,spell,start:1,land:1,id},1.1,new Map())
 }
 assert.deepEqual(heard,['iceboom','iceboom','lantern','lantern'])
})
test('both apprentices face each other with a guide, rejected and interrupted casts tell the caster why',()=>{
 for(const id of ['master','further']){
  const notes=[]
  const w=buildStart(starts.get(id),[{key:'a',name:'Anna'},{key:'b',name:'Bo'}],e=>{if(e.type==='notice')notes.push(e)})
  const crew=[...w.active.values()]
  for(const [i,p] of crew.entries()){
   const q=p.travel,b=crew[1-i].travel
   assert.equal(p.jobs.outing.title,starts.get(id).title)
   assert.ok(Math.cos(q.yaw-Math.atan2(b.x-q.x,q.z-b.z))>.98)
   assert.ok(['glint','trail','light'].includes(p.spell),'an unprompted first cast is safe around bystanders')
   p.spell='fire';p.focus='hand'
   const act=()=>magicAction(w,p,{})
   for(const [k,value] of [['reload',{}],['stagger',w.w.time+2],['nextCast',w.w.time+.3],['doing',{}]]){
    const before=p.will
    p[k]=value;act()
    assert.equal(notes.at(-1)?.only,p.id)
    assert.equal(notes.at(-1)?.text,castBlock(p,w.w.time))
    assert.equal(p.will,before);assert.ok(!p.cast)
    delete p[k]
   }
   act();assert.ok(p.cast)
   p.hp--;tickMagic(w)
   assert.match(notes.at(-1).text,/interrupted/)
   assert.ok(!p.cast)
  }
 }
})

test('a first press at the basin leaves guiding lights and nobody answers for a bystander',()=>{
 const lake=buildStart(starts.get('further'),[{key:'a',name:'Anna'},{key:'b',name:'Bo'}])
 const players=[...lake.active.values()]
 for(let i=0;i<3;i++)lake.tick()
 for(const p of players)lake.action(p,{type:'magic'})
 for(let i=0;i<38;i++)lake.tick()
 for(const p of players){
  assert.ok(lake.w.province.fields.some(f=>f.by===p.id&&f.lamp))
  assert.ok(!p.justice?.level&&!p.justice?.pursuit)
  assert.equal(p.hp,100)
 }
})

test('missing preparations are explained before Will is spent, even with a bad aim',()=>{
 const notes=[]
 const w=buildStart(starts.get('master'),[{key:'a',name:'Anna'}],e=>{if(e.type==='notice')notes.push(e.text)})
 const [p]=w.active.values(),before=p.will
 for(const [key,need] of [['watch','Weak Restoration'],['run','Earth Pin'],['shore','Borrowed Light'],['homeward','ember']]){
  p.spell=key;magicAction(w,p,{})
  assert.ok(notes.at(-1).includes(need))
  assert.ok(!p.cast)
  assert.equal(p.will,before)
 }
})
