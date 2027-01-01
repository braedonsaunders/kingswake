import test from 'node:test'
import assert from 'node:assert/strict'
import {gazette,papers} from '../shared/gazette.js'
import {existsSync} from 'node:fs'

test('the three papers rotate the crew, beacon and town news',()=>{
 const p={name:'<Nell>',jobs:{done:{'town-beacon':{},crown:{}}}}
 for(const id of Object.keys(papers)){
  const news=new Set()
  for(let time=0;time<9600;time+=2400){
   const issue=gazette(id,p,{time},{friend:'<Kit>',tales:{crown:'A tale'}})
   for(const s of [issue.first,issue.second]){
    assert.ok(existsSync('public/art/cards/'+s.pic+'.webp'),s.pic)
    assert.doesNotMatch(s.body,/<Nell>|<Kit>/)
   }
   news.add(issue.first.key)
  }
  assert.deepEqual(news,new Set(['friend','tale','beacon']))
 }
})

test('all eight seasonal events announce, open and report results at their restored sites',async()=>{
 const {SEASONAL_BOOKS}=await import('../shared/wonders.js')
 const {places}=await import('../shared/settle/index.js')
 const issue=n=>gazette('rook',{}, {time:n*2400,yearStart:0})
 for(const {site,days:[a,b]} of Object.values(SEASONAL_BOOKS)){
  assert.ok(places.some(p=>p.id===site),site)
  const before=issue(a-2).adverts.join(' ')
  assert.match(before,/in two days/i,site)
  assert.match(issue(a).adverts.join(' '),/Notice/,site)
  assert.match(issue(b+1).adverts.join(' '),/Result/i,site)
 }
})
