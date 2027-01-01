import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {tidyLook,hairStyles,beards,spectacles,canWearHat,hasHair} from '../shared/looks.js'
import {Tailor,unfold} from '../src/tailor.js'
import {World} from './sailors.js'

const loadBin=p=>unfold(new Response(readFileSync('public/folk/'+p)))

test('tidyLook validates hairstyles, male-only beards, glasses and hat compatibility',()=>{
 const m=tidyLook({sex:'m',face:'m01',hairStyle:'m11',beard:'full',glasses:'round',hat:{name:'tricorne'}})
 assert.equal(m.hairStyle,'m11')
 assert.equal(m.beard,'full')
 assert.equal(m.glasses,'round')
 assert.equal(m.hat.name,'felt')

 for(const [name,cut] of [['straw','straw'],['souwester','straw'],['topper','felt'],['bonnet','coif']]){
  const look=tidyLook({sex:'m',face:'m01',hairStyle:'m11',hat:{name,tint:0x856634}})
  assert.deepEqual(look.hat,{name:cut,tint:0x856634})
 }

 // Beard is stripped for women; male hairstyles rejected for women.
 const w=tidyLook({sex:'w',face:'w04',hairStyle:'m11',beard:'full',glasses:'oval'})
 assert.equal(w.hairStyle,undefined)
 assert.equal(w.beard,undefined)
 assert.equal(w.glasses,'oval')

 // Selecting the face's own head ID as hairStyle normalises to natural (omitted).
 const same=tidyLook({sex:'w',face:'w04',hairStyle:'w04'})
 assert.equal(same.hairStyle,undefined)

 // A big-hair face (w17) cannot wear a hat naturally, but can with a curated hairstyle.
 assert.equal(canWearHat('w17',null),false)
 assert.equal(canWearHat('w17','w13'),true)
 const w17Nat=tidyLook({sex:'w',face:'w17',hat:{name:'felt'}})
 assert.equal(w17Nat.hat,undefined)
 const w17Swap=tidyLook({sex:'w',face:'w17',hairStyle:'w13',hat:{name:'felt'}})
 assert.equal(w17Swap.hat.name,'felt')

 // Shaved head with a beard still allows hair colouring (for the beard).
 assert.equal(hasHair('m01','bald',null),false)
 assert.equal(hasHair('m01','bald','full'),true)
 assert.ok(hairStyles.m.length>=6&&hairStyles.w.length>=6)
 assert.ok(beards.length>=4&&spectacles.length>=3)
})

test('Tailor builds swapped hairstyles, retracts old sculpted hair, adds 3D beard shells and glass landmarks',async()=>{
 const [body,m01,m11,w04,w13]=await Promise.all([
  loadBin('body.bin'),loadBin('heads/m01.bin'),loadBin('heads/m11.bin'),
  loadBin('heads/w04.bin'),loadBin('heads/w13.bin')
 ])
 const tailor=new Tailor(body)

 // Male with donor hairstyle + full beard.
 const mr=tailor.make({sex:'m',shape:{},wear:[],head:m01,hairHead:m11,hairStyle:'m11',beard:'full'})
 let donorLocks=0,donorCap=0,beardVerts=0
 for(let i=0;i<mr.count;i++){
  if(mr.part[i*4]===255){
   const w=mr.part[i*4+3]
   if(w===4)donorLocks++
   else if(w===5)donorCap++
   else if(w===6)beardVerts++
  }
 }
 assert.ok(donorLocks>200,'donor hair locks included')
 assert.ok(donorCap>200,'donor scalp cap included')
 assert.ok(beardVerts>200,'3D beard shell vertices generated')
 assert.ok(mr.marks.glass&&mr.marks.glass.bridgeZ<0&&mr.marks.glass.templeX>.06,'glass landmarks measured')

 // Woman w04 (ponytail) switched to w13 (pixie): base ponytail retracted, eyelashes kept, donor hair added.
 const wr=tailor.make({sex:'w',shape:{},wear:[],head:w04,hairHead:w13,hairStyle:'w13'})
 let maxBaseZ=-9,keptLash=0
 for(let i=0;i<wr.count;i++){
  if(wr.part[i*4]!==255)continue
  const w=wr.part[i*4+3]
  if(w===3)maxBaseZ=Math.max(maxBaseZ,wr.position[i*3+2])
  if(w===2)keptLash++
 }
 assert.ok(maxBaseZ<0.075,`w04 sculpted ponytail retracted inside skull (maxBaseZ=${maxBaseZ.toFixed(3)})`)
 assert.ok(keptLash>40,'recipient eyelashes preserved')
})

test('server look action validates and stores hairstyle, beard and glasses for all players',()=>{
 const world=new World()
 const p=world.add('one','Alice'),other=world.add('two','Ben')
 world.act(p,{type:'look',sex:'m',face:'m01',hairStyle:'m08',beard:'short',glasses:'iron',hat:{name:'felt'}})
 assert.equal(p.look.hairStyle,'m08')
 assert.equal(p.look.beard,'short')
 assert.equal(p.look.glasses,'iron')
 assert.equal(p.look.hat.name,'felt')
 // Snapshot broadcast to other players carries the exact same look.
 const snap=world.snap()
 const seen=snap.players.find(q=>q.id===p.id)
 assert.deepEqual(seen.look,p.look)
 assert.ok(other.id!==p.id)
})

test('earlier clothes survive a save and a second fitting, and an elf always shaves',()=>{
 const fit=(wear,name)=>tidyLook({sex:'m',face:'m01',wear,hat:{name,tint:0x483021}})
 const old=fit(['stripes','jacket','workpants','shoes'],'peaked')
 assert.deepEqual(old.wear,['shirt','trousers','cloak','boots'])
 assert.deepEqual(old.hat,{name:'felt',tint:0x483021})
 assert.deepEqual(tidyLook(old),old)
 assert.deepEqual(fit(['overalls','boots'],'souwester').wear,['shirt','trousers','apron','boots'])
 assert.deepEqual(fit(['suit','shoes'],'topper').wear,['robe','boots'])
 assert.equal(tidyLook({people:'elf',face:'m08elf',sex:'m',beard:'stubble'}).beard,undefined)
})
