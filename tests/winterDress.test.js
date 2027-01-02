import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {makeThrong} from '../src/throng.js'
import {dressArmour} from '../src/armourFit.js'
import {seasonView} from '../src/seasonView.js'
import {yearStartFor} from '../shared/season.js'
import {outfit} from '../src/wardrobe.js'
import {measure} from '../src/kinds.js'

const season=month=>seasonView({time:550,yearStart:yearStartFor(550,month,9)})
test('a winter arrival and a change of season give the crowd and close figure the same clothes',t=>{
 const crowd=makeThrong(new Scene())
 t.after(()=>{season(7);crowd.dispose()})
 season(1)
 for(const as of ['deckhand','goodwife','lad','lass','docker']){
  const q=crowd.add({as,look:outfit(as,()=>.37)})
  const plain=q.plainLook,coat=q.look
  assert.ok(coat.glove)
  assert.ok(coat.wear.includes('furcoat')||coat.wear.includes('gambeson'))
  assert.ok(coat.wear.includes('hood')||coat.wear.includes('cloak'))
  assert.ok(coat.wear.includes('furboots'))
  assert.deepEqual(q.uniform.wear,measure(as,coat).wear)
  assert.equal(coat.face,plain.face)
  q.dress(0)
  assert.equal(q.look,plain)
  assert.equal(q.uniform,null)
  assert.equal(q.look.glove,undefined)
  q.dress(2)
  assert.deepEqual(q.look,coat)
 }
})
test('the cold leaves wings, local wraps and real equipment in place',t=>{
 const crowd=makeThrong(new Scene())
 t.after(()=>crowd.dispose())
 for(const people of ['dwarf','orc','gral','krell','vesk','elf']){
  const q=crowd.add({as:'docker',look:outfit('docker',()=>.1,people)})
  const plain=q.plainLook
  q.dress(2)
  for(const item of ['folded','girdle','reed','seine','pelt','leaves'])if(plain.wear.includes(item))assert.ok(q.uniform.wear.includes(item))
  assert.equal(q.uniform.wear.includes('furboots'),people!=='krell')
  const leather=q.look.glove
  dressArmour(q,{worn:{hands:'furMitts',head:'helm'}})
  assert.notEqual(q.look.glove,leather)
  const hat=q.hat,glove=q.look.glove
  q.dress(0);q.dress(2)
  assert.deepEqual(q.hat,hat)
  assert.equal(q.look.glove,glove)
  dressArmour(q,{})
  assert.equal(q.look.glove,leather)
  q.dress(0)
  assert.equal(q.look,plain)
 }
})
