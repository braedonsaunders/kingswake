import test from 'node:test'
import assert from 'node:assert/strict'
import {sites} from '../shared/sites.js'
import {iconOf,placeKinds,tints} from '../src/placeIcons.js'

test('Every place on land has a symbol of its own on the chart',()=>{
 for(const s of sites.filter(s=>s.way||s.settle)){const k=iconOf(s);assert.ok(placeKinds[k]&&tints[k],s.id+' '+k)}
 assert.equal(iconOf({settle:{size:'village'},kind:'Fishing village'}),'village')
 assert.equal(iconOf({settle:{size:'cluster'},kind:'Ferry landing'}),'boat')
 assert.equal(iconOf({settle:{size:'camp'},kind:'Trapper’s camp'}),'camp')
})
