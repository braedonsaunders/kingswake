import test from 'node:test'
import assert from 'node:assert/strict'
import {sites} from '../shared/sites.js'
import {iconOf,placeKinds,tints} from '../src/placeIcons.js'

test('Every place on land has a symbol of its own on the chart',()=>{
 const small=sites.filter(s=>s.small),used=new Set()
 for(const s of small){const k=iconOf(s);assert.ok(placeKinds[k]&&tints[k],s.id+' '+k);used.add(k)}
 assert.ok(used.size>=9,[...used].join())
 // Nothing on the road falls through to the last resort without being meant to.
 const plain=small.filter(s=>s.land&&iconOf(s)==='sight').length/small.length
 assert.ok(plain<.35,String(plain))
 assert.equal(iconOf({settle:{size:'village'},kind:'Fishing village'}),'village')
 assert.equal(iconOf({settle:{size:'cluster'},kind:'Ferry landing'}),'boat')
 assert.equal(iconOf({settle:{size:'camp'},kind:'Trapper’s camp'}),'camp')
})
