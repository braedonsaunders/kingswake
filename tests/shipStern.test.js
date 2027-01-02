import {watchColours} from '../src/shipCarving.js'
import {watchStores} from '../src/shipArms.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import {hulls,vessel} from '../shared/navy.js'
import {Mason} from '../src/portsMason.js'
import {lines} from '../src/shipLines.js'
import {quarters,sternRise} from '../src/shipStern.js'

test('Quarter galleries ride outside the walking deck and reuse the ship batches',()=>{
 for(const hull of [...Object.keys(hulls),'twodeck','dreadnought']){
  const s=vessel(-2,{id:'elm',x:0,z:0},hull),k=lines(s)
  if(k.oared)continue
  const b=new Mason(),prefix=quarters(b,k,s)
  assert.ok(prefix.every((n,i)=>n<=Object.values(b.batches)[i].used))
  assert.ok(prefix.reduce((a,v)=>a+v,0)<45000,hull)
  for(const [material,g] of Object.entries(b.batches)){
   assert.ok(['plain','brass','oak','hemp'].includes(material))
   assert.ok(g.vertices.subarray(0,g.count*11).every(Number.isFinite),hull)
   for(let j=0;j<g.count*11;j+=11){
    const [x,y,z]=g.vertices.subarray(j,j+3)
    if(z<k.half*.6||z>k.half-.18||y<k.floorY)continue
    assert.ok(Math.abs(x)>k.width(z/k.half)-.32,hull+' '+[x,y,z])
   }
  }
 }
})
test('Four different taffrail profiles, independent of the colour of the ship',()=>{
 const curves=['human','dwarf','elf','orc'].map(p=>[0,.5,1].map(t=>sternRise(p,t)).join())
 assert.equal(new Set(curves).size,4)
})


function checkWatch(ship){
 const k=lines(ship),b=new Mason()
 watchStores(b,k,ship)
 const groups=Object.values(b.batches)
 const legs=new Set()
 assert.ok(groups.length>0)
 for(const g of groups){
  assert.ok(g.vertices.subarray(0,11*g.count).every(Number.isFinite))
  for(let i=0;i<g.count*11;i+=11){
   const [x,y,z]=g.vertices.subarray(i,i+3)
   const t=z/k.half
   if(y<k.sheer(t)+k.wall(t)-.1&&Math.abs(Math.abs(x)-k.width(t)+k.inward(k.wall(t)))<.07)legs.add(Math.sign(x))
   assert.ok(Math.abs(x)>k.width(z/k.half)-.32,ship.hull+' '+[x,y,z])
  }
 }
 assert.equal(legs.size,2,ship.hull)
 return groups.reduce((n,g)=>n+g.used,0)
}

test('The pay boxes stay on the rail of Farthing and Florin',()=>{
 const load=['swift','gunscow'].map((hull,i)=>checkWatch({hull,hunt:'gold',post:i+1,fit:{}}))
 assert.ok(load[1]>load[0])
})

test('The Bailiff carries fairleads and the Turnkey carries the floats',()=>{
 const [a,b]=[1,2].map(post=>checkWatch({hull:'brig',hunt:'warden',post,fit:{}}))
 assert.ok(b>a)
})

test('Every raiding company carries its grapnels outside the walking deck',()=>{
 for(const hull of ['swift','mackinaw','heron','scow','trader','gunscow','brig','schooner']){
  for(let company=0;company<5;company++)checkWatch({hull,company,id:-7,fit:{}})
 }
})

test('The navy hoists its own colours, keeping player, trade, Magpie and prize sails separate',()=>{
 const rogue={id:-7,company:1,fit:{}},guard={...rogue,company:5}
 assert.ok(watchColours(guard)&&watchColours(guard)!==watchColours(rogue))
 assert.equal(watchColours(guard),watchColours({...rogue,warrant:44}))
 for(const flag of [{merchant:'cargo'},{escort:11},{pie:0},{id:12},{hunt:'night'},{pale:true},{fit:{paint:'pie'}}]){
  assert.equal(watchColours({...guard,...flag}),undefined)
 }
 for(const hull of ['swift','heron','trader','brig','frigate','crown'])checkWatch({...guard,hull})
})
