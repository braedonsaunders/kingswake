import test from 'node:test'
import assert from 'node:assert/strict'
import {hulls} from '../shared/navy.js'
import {form} from '../shared/hullDeck.js'
import {crewDeck,gunEye,blocksSight} from '../shared/crewDeck.js'

test('bow gun eye clears stem, bow rail, bow gun and bowsprit on every hull',()=>{
 for(const [key,h] of Object.entries(hulls)){
  if(h.oared){assert.ok(!crewDeck(key).posts.some(p=>['deck','left','right'].includes(p.job)));continue}
  const f=form(key),d=crewDeck(key)
  const bow=d.posts.find(p=>p.job==='deck')
  assert.ok(bow,`missing deck post on ${key}`)
  const [x,y,z]=gunEye(key,'deck',bow.at,bow)
  const bowRail=f.sheer(-1)+f.wall(-1),stemTop=bowRail+.16
  assert.ok(y>=stemTop+.5,`${key}: bow eye ${y.toFixed(2)} must clear stem ${stemTop.toFixed(2)}`)
  if(!h.plant){
   const spritTip=h.H+2.72
   assert.ok(y>=spritTip+.3,`${key}: bow eye ${y.toFixed(2)} must clear bowsprit tip ${spritTip.toFixed(2)}`)
   assert.ok(x>0,`${key}: bow eye offset keeps bowsprit out of centreline`)
  }
  assert.ok(z<-h.L*.45,`${key}: bow eye z=${z.toFixed(2)} sits ahead of bow gun pedestal`)
 }
})

test('broadside gun eye sits above the gunwale on every hull',()=>{
 for(const [key,h] of Object.entries(hulls)){
  if(h.oared){assert.ok(!crewDeck(key).posts.some(p=>['deck','left','right'].includes(p.job)));continue}
  const f=form(key),d=crewDeck(key)
  for(const side of ['left','right']){
   const posts=d.posts.filter(p=>p.job===side)
   assert.ok(posts.length,`missing ${side} post on ${key}`)
   for(const post of posts){
    const [,y,z]=gunEye(key,side,post.at,post)
    const rail=f.sheer(z/(h.L/2))+f.wall(z/(h.L/2))
    assert.ok(y>=rail+.25,`${key} ${side}: eye ${y.toFixed(2)} must clear rail ${rail.toFixed(2)}`)
   }
  }
 }
})

test('blocksSight hides deckhands in front of or crowded against a gunner',()=>{
 const bow={x:.45,z:-6.72,dx:0,dz:-1,bank:'deck'}
 assert.equal(blocksSight(bow,.2,-8.5),true)
 assert.equal(blocksSight(bow,-.42,-5.5),true)
 assert.equal(blocksSight(bow,0,3.5),false)
 const stbd={x:1.0,z:-1.0,dx:1,dz:0,bank:'right'}
 assert.equal(blocksSight(stbd,2.2,-1.1),true)
 assert.equal(blocksSight(stbd,2.4,-0.2),true)
 assert.equal(blocksSight(stbd,-1.8,-1.0),false)
 assert.equal(blocksSight(null,1.0,-1.0),false)
})
