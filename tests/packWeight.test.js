import test from 'node:test'
import assert from 'node:assert/strict'
import {burden} from '../shared/goods.js'
import {contents} from '../shared/gear.js'
import {weightOf} from '../shared/slots.js'
import {World} from '../server/world.js'

test('the squares of a pack add up to the weight at the top, guns and worn armour included',()=>{
 const world=new World(),p=world.add('a','Elm')
 Object.assign(p.goods,{wood:31,stone:12,food:7,powder:13,shot:28,fish:3})
 Object.assign(p.gear,{musket:1,pistol:2,coat:1,helm:3,axe:1});p.worn={body:'coat',head:'helm'}
 const c=contents(p);let n=0
 for(const k in c)n+=c[k]*weightOf(k)
 assert.ok(Math.abs(n-burden(p).weight)<.01,n+' against '+burden(p).weight)
 for(const k in p.gear)if(p.gear[k])assert.ok(weightOf(k)>0||k==='sword',k+' weighs nothing')
})
