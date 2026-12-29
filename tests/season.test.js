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
 assert(seasonAt(date(10,5)).leaves>.95)
 assert.equal(seasonAt(date(11)).ice,0)
 assert(seasonAt(date(12,5)).ice>0)
 for(const k of ['bare','snow','ice'])assert.equal(seasonAt(date(2))[k],1)
 assert.equal(seasonAt(date(5)).ice,0)
 for(let i=1;i<=12;i++)for(const [k,v] of Object.entries(seasonAt(date(i))))assert(v>=0&&v<=1,k)
})
