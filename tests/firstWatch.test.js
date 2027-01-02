import test from 'node:test'
import assert from 'node:assert/strict'
import {searchAdvice,parcelSize} from '../shared/tradeGoods.js'
import {wantedTitle,shortOfFine} from '../src/watchBook.js'

test('the first warrant explains the stars without hiding the arrest or repeating on an old fine',()=>{
 const j={offenseAt:22,level:1},label='Seen'
 assert.match(wantedTitle(j,label,23),/stars.*guards/)
 assert.equal(wantedTitle(j,label,32),label)
 assert.equal(wantedTitle({...j,grab:{}},label,23),label)
 assert.match(wantedTitle({...j,level:6},label,23),/Every watch/)
 assert.equal(shortOfFine({gold:1.999},3),'You need 10 silver 1 copper more to pay')
})
test('customs gives an escape when hiding a parcel is impossible',()=>{
 const ship={goods:{redWax:parcelSize}},p={goods:{}}
 assert.match(searchAdvice(ship,p),/hide 10 in Orders/)
 ship.pocket={key:'redWax',n:parcelSize}
 assert.match(searchAdvice(ship,p),/Sail beyond/)
 ship.goods.redWax=0
 assert.match(searchAdvice(ship,p),/shut/)
 p.goods.nightGlass=1
 assert.match(searchAdvice(ship,p),/Sail beyond/)
 delete ship.pocket
 assert.match(searchAdvice(ship,p),/Sail beyond/)
})

test('the loose board is only a way out if it hides everything the watch would seize',()=>{
 const s={goods:{redWax:parcelSize}},p={goods:{nightGlass:1}}
 const exposed=()=>{
  const words=searchAdvice(s,p)
  assert.match(words,/Sail beyond 480 m from port/)
  assert.doesNotMatch(words,/in Orders/)
 }
 exposed()
 p.goods={}
 s.goods.redWax=parcelSize*2
 exposed()
 s.goods={redWax:parcelSize/2,nightGlass:parcelSize/2}
 exposed()
 s.goods={nightGlass:parcelSize}
 assert.match(searchAdvice(s,p),/hide 10 in Orders/)
})
