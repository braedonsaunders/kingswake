import test from 'node:test'
import assert from 'node:assert/strict'
import {hatOf,hatFor,capNo,rack,block,usualMarks} from '../src/hats.js'
import {kinds,heads,facesFor} from '../src/kinds.js'
import {outfit} from '../src/wardrobe.js'
let s=7;const rnd=()=>{s=s*48271%2147483647;return s/2147483647}
const people=Object.fromEntries(Object.keys(kinds).map(k=>[k,Array.from({length:200},()=>outfit(k,rnd))])),big=new Set(heads.filter(h=>!h.hat).map(h=>h.id))
test('nobody has a hat pressed down over more hair than would go into it',()=>{
 assert.ok(big.size>0)
 for(const [kind,list] of Object.entries(people))for(const l of list)if(big.has(l.face))assert.equal(hatFor(kind,l),null,kind+' '+l.face)
 for(const face of big){const kind=Object.keys(kinds).find(k=>facesFor(k).includes(face));if(kind)assert.equal(hatOf('Lord Alder',kind,{face}),null,face)}
})
test('most people outdoors wear a hat, soldiers always, and nobody a hat there is not',()=>{
 for(const kind of ['docker','lord','clerk','captain','rover','smith','goodwife','maid']){
  const n=people[kind].filter(l=>hatFor(kind,l)).length
  const can=people[kind].filter(l=>!big.has(l.face)).length
  assert.ok(n>can*.85&&n<can,`${kind}: ${n} of ${can} fitting heads`)
 }
 for(const kind of ['guard','raider','archer'])assert.ok(people[kind].every(l=>big.has(l.face)||hatFor(kind,l).name===kinds[kind].hat),kind)
 for(const [kind,list] of Object.entries(people))for(const l of list){const h=hatFor(kind,l);if(h)assert.ok(rack.includes(h.name)&&capNo(kinds[kind].sex,h.name)>0,kind+' '+h.name)}
 assert.equal(hatOf('Lord Alder','lord').name,'felt')
})
test('a hat is as wide as the head it is on',()=>{
 for(const h of heads)if(h.hat)for(const name of rack){const q=block(h.marks,name);assert.ok(q.rx*2>h.marks.wide*.9&&q.rx*2<h.marks.wide*1.5,`${name} on ${h.id}: ${q.rx*2} for ${h.marks.wide}`)}
 for(const sex of ['m','w','c'])assert.ok(usualMarks(sex).wide>.1)
})

test('neighbours in the same trade have different faces, ages, builds and hats',async()=>{
 const {streetDress}=await import('../src/wardrobe.js')
 const group=people=>Array.from({length:48},()=>({as:'clerk',size:1,look:outfit('clerk',rnd,people)}))
 for(const kind of ['dwarf','elf','orc','human','gral','vesk','krell']){
  const list=group(kind)
  streetDress(list)
  const faces=list.map(q=>q.look.face),hats=list.map(q=>hatFor(q.as,q.look))
  assert.ok(faces.every((f,i)=>!i||f!==faces[i-1]),kind)
  assert.ok(new Set(faces.map(f=>heads.find(h=>h.id===f).age)).size>=2,kind)
  assert.ok(Math.max(...list.map(q=>q.size))-Math.min(...list.map(q=>q.size))>.08)
  assert.ok(Math.max(...list.map(q=>q.look.girth))-Math.min(...list.map(q=>q.look.girth))>.4)
  if(['gral','vesk','krell'].includes(kind)){
   assert.ok(hats.every(h=>!h))
   const dyes=list.map(q=>q.look.top)
   assert.ok(dyes.every((v,i)=>!dyes.slice(Math.max(0,i-3),i).includes(v)))
  }
  else assert.ok(new Set(hats.filter(Boolean).map(h=>h.name)).size>=2)
 }
})
