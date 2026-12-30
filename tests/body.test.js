import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
const ashore=()=>{const world=new World(),p=world.add('k','P');if(!p.travel)world.action(p,{type:'expedition',op:'land'});return {world,p,run:s=>{for(let i=0;i<s*10;i++)world.tick()}}}
test('wounds close by themselves once the fighting is over, faster after a meal',()=>{
 const {p,run}=ashore();run(1);p.hp=40;run(5);assert.equal(p.hp,40);run(23);const plain=p.hp-40;assert.ok(plain>7&&plain<16,'healed '+plain)
 p.hp=40;p.fed=1e9;run(28);assert.ok(p.hp-40>plain*2);run(80);assert.equal(p.hp,100)
})
test('hunger is slow, never kills, and keeps a wound from closing all the way',()=>{
 const {p,run}=ashore();run(60);assert.ok(p.food<99&&p.food>96,'after a minute '+p.food)
 p.food=.2;p.hp=30;run(400);assert.equal(p.food,0);assert.ok(p.hp>50&&p.hp<=60)
})
test('a hungry traveller hears about the nearest ration they may take',async()=>{
 const {tickBody}=await import('../server/body.js')
 for(const [owner,goods,word] of [[true,{},/town fire/],[false,{},/inn/],[true,{food:1},/pack/],[true,{spitfish:1},/roast fish/i]]){
  const {world,p}=ashore(),said=[]
  world.msg=text=>said.push(text)
  const {x,z}=p.travel
  world.w.province.holds=[{id:77,owner:owner?p.id:-1,x,z,stock:{food:2}}]
  p.goods=goods;p.food=25;world.w.time=100
  tickBody(world);tickBody(world)
  const warnings=said.filter(t=>t.includes('You are hungry'))
  assert.equal(warnings.length,1);assert.match(warnings[0],word)
 }
})
