import {vec3} from 'three/tsl'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {yearStartFor,calendar,dateLine,seasonAt,lakeDay} from '../shared/season.js'
const date=(m,d=1,time=680)=>({time,yearStart:yearStartFor(time,m,d)})
test('the shared lake starts in July once, even for an existing save',()=>{
 const original=new World().save()
 delete original.w.yearStart
 original.w.time=928731.5
 const lake=new World(original)
 assert.equal(calendar(lake.w).month,7)
 lake.w.time+=lakeDay*72
 const after=new World(JSON.parse(JSON.stringify(lake.save())))
 assert.equal(calendar(after.w).name,'January')
 assert.equal(after.w.yearStart,lake.w.yearStart)
 assert.equal(after.snap().w.yearStart,lake.w.yearStart)
})
test('a year is exactly four days of continuous play with twelve midnights to a month',()=>{
 const w=date(12,12,1779.9)
 assert.equal(dateLine(w),'December · 11:55 pm')
 w.time+=.1
 assert.equal(dateLine(w),'January · 12:00 am')
 assert.equal(calendar(w).day,1)
 w.time+=12*lakeDay
 assert.equal(calendar(w).month,2)
 w.time+=4*86400
 assert.equal(calendar(w).month,2)
})
test('leaves turn before the first snow, and the thaw reaches open water by May',()=>{
 assert.equal(seasonAt(date(7)).cold,0)
 assert.equal(seasonAt(date(8,12)).leaves,0)
 assert(seasonAt(date(9,3)).leaves>0)
 assert(seasonAt(date(10,5)).leaves>.95)
 assert.equal(seasonAt(date(11)).ice,0)
 assert(seasonAt(date(12,5)).ice>0)
 for(const k of ['bare','snow','ice'])assert.equal(seasonAt(date(2))[k],1)
 assert.equal(seasonAt(date(5)).ice,0)
 for(let i=1;i<=12;i++)for(const [k,v] of Object.entries(seasonAt(date(i))))assert(v>=0&&v<=1,k)
})

// Check the actual binding reached by the material's colour expression.
// Summer and winter use the same program and the same four weather values.
function snowBinding(material,weather){
 const tint=material.kw.tint({colour:vec3(.2,.3,.1)})
 let frost
 tint.traverse(n=>{if(n.isUniformNode&&n.value===weather.value)frost=n})
 assert.ok(frost)
 return frost
}

test('winter keeps the evergreens and sheds the hardwood crowns, and July clears snow from the same roof',async()=>{
 const {seasonView,exposure,snowOn,naked,foliage,meadow}=await import('../src/seasonView.js')
 const {MeshStandardMaterial}=await import('three')
 const material=new MeshStandardMaterial(),colour=exposure()
 snowOn(material)
 seasonView(date(1,7))
 assert.equal(colour.value.z,1)
 const frost=snowBinding(material,colour)
 assert.equal(frost.value.z,1)
 assert(naked({form:6,angle:2}))
 assert(!naked({form:3,angle:2}))
 let red
 seasonView(date(10,4))
 foliage((_,r,g)=>red=r/g,{form:6,angle:5},1,0)
 assert(red>3)
 seasonView(date(6,10));assert.equal(meadow.value,.1)
 seasonView(date(8,12));assert(meadow.value>.1&&meadow.value<.22)
 seasonView(date(9,7));assert(meadow.value>.45&&meadow.value<.75)
 seasonView(date(10,1));assert.equal(meadow.value,1)
 seasonView(date(7,12));assert.equal(meadow.value,.1)
 assert.equal(colour.value.z,0)
 assert.equal(frost.value.z,0)
 material.dispose()
})

test('whoever previews a month has it everywhere, and the date of the lake is kept beside it',async()=>{
 const {seeMonth,dateOn}=await import('../src/seasonView.js')
 const lake={time:32345,yearStart:yearStartFor(32345,7),province:{builds:[]}},g={w:{...lake},p:{}}
 assert.equal(seeMonth(g).yearStart,lake.yearStart);assert.match(dateOn(g.w),/^July/)
 g.p.preview=1
 for(let i=0;i<2;i++){assert.equal(calendar(seeMonth(g)).month,1);assert.equal(g.w.lakeYear,lake.yearStart);assert.equal(g.w.time,lake.time)}
 assert.match(dateOn(g.w),/^Preview .*January/)
 g.p.preview=0
 assert.equal(calendar(seeMonth(g)).month,7);assert(!('lakeYear' in g.w))
})

test('summer maple litter has no red flush until fall',async()=>{
 const {mapleLitter}=await import('../src/woodlandLitter.js')
 for(const hue of [0,.4,1]){
  const [r,g]=mapleLitter(seasonAt(date(7,5)),hue)
  assert(g>r)
  const [red,green]=mapleLitter(seasonAt(date(10,5)),hue)
  assert(red>green)
 }
})

test('meadow materials can be drawn in summer before their first frost',async()=>{
 const {MeshLambertMaterial}=await import('three')
 const {seasonView,snowOn,exposure}=await import('../src/seasonView.js')
 seasonView(date(7,11))
 const m=new MeshLambertMaterial()
 snowOn(m,true,'herbs')
 const frost=snowBinding(m,exposure())
 assert.equal(frost.value.z,0)
 seasonView(date(1,7))
 assert.equal(frost.value.z,1)
 m.dispose()
})
