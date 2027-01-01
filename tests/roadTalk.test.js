import test from 'node:test'
import assert from 'node:assert/strict'
import {siteById} from '../shared/sites.js'
import {buildTalk} from '../shared/settle/kit.js'
import {choices} from '../shared/talk.js'
import {yearStartFor} from '../shared/season.js'
import {weatherAt} from '../shared/skies.js'
import {Sound} from '../src/audio.js'
import {script,unspoken} from '../tools/audio/script.mjs'

const meet=(id,who)=>{
 const site=siteById.get(id),place=site.settle,person=place.people.find(o=>o.id===who)
 const talk=buildTalk(place,person),mark={id:who,personId:who,talk}
 const ask=(p,time=300,month=7)=>choices(site,mark,'first',p,{time,yearStart:yearStartFor(time,month,7),province:{}},false).map(c=>c.to)
 return {talk,mark,place,ask}
}

test('the traveller, the hour, the season and actual deliveries change what Aino can tell you',()=>{
 const {ask,place,talk}=meet('boomhead','aino'),p={look:{people:'orc'}}
 assert.deepEqual(ask(p).filter(k=>k?.startsWith('guest')),['guestorc'])
 assert.deepEqual(ask({look:{people:'elf'}}).filter(k=>k?.startsWith('guest')),['guestelf'])
 assert.notEqual(talk.nodes.guestorc.line,talk.nodes.guestelf.line)
 assert.ok(!ask(p).includes('since0'))
 p.jobs={done:{'boomhead.cook-supplies':true}}
 assert.ok(ask(p).includes('since0'))
 assert.match(talk.nodes.since0.line,/stew/i)
 function find(hour,wet){
  for(let i=0;i<100;i++){
   const t=hour+2400*i
   if((weatherAt(t,place.x,place.z).rain>.45)===wet)return t
  }
  throw Error('No matching weather')
 }
 const day=find(400,false)
 for(const [time,month,answer] of [[day,1,'roadwinter'],[day,5,'spring'],[day,7,'summer'],[day,10,'autumn'],[find(400,true),7,'roadrain'],[find(1320,false),7,'roadevening']]){
  assert.deepEqual(ask(p,time,month).filter(k=>k?.startsWith('road')||['spring','summer','autumn'].includes(k)),[answer])
 }
})

test('each walking companion remembers their own journey, including Callum across two sites',()=>{
 const written=new Set(script().filter(l=>unspoken.test(l.id)).map(l=>l.id))
 for(const [site,who,job] of [
  ['boomhead','aino',null],
  ['granite-bench','aristide','granite-bench.winter-freight'],
  ['harrow-cove','mrs-macrae','harrow-cove.grandmother-to-chapel'],
  ['beaudoin-homestead','zephirin','beaudoin-homestead.grandpere-walk'],
  ['drovers-rest-camp','callum','mcivor-homestead.runaway-boy']
 ]){
  const {ask}=meet(site,who)
  if(!job){assert.ok(!ask({}).includes('walk'));continue}
  for(const [state,key] of [['new','walk'],['open','along'],['done','back']]){
   const list=ask({jobs:{[state]:{[job]:true}}})
   assert.deepEqual(list.filter(k=>['walk','along','back'].includes(k)),[key])
   assert.ok(written.has('near.settle.'+site+'.'+who+'.'+key))
  }
 }
})

test('a pending answer cannot play a different recording behind its words',async()=>{
 const s=new Sound({})
 s.master={}
 s.ensureVoiceLines=async()=>({lines:{}})
 s.spareClip=()=>assert.fail('wrong line')
 const line='A local answer with no take yet.',voice='Aino Salonen'
 assert.equal(await s.say(line,{voice,exact:true}),false)
 await s.read({isConnected:true,querySelectorAll:()=>[{dataset:{line}}]},'.talk',null,null,voice,{exact:true})
 assert.ok(!s.page?.item)
})

test('neighbours remember shared road lore but keep their personal answers',()=>{
 const first=meet('granite-bench','aristide'),second=meet('granite-bench','delphine')
 const question='guestelf',p={look:{people:'elf'}}
 const heard=first.talk.nodes.first.choices.find(c=>c.to===question).flag
 assert.ok(heard.includes('met.granite-bench.aristide'))
 assert.ok(first.ask(p).includes(question))
 assert.ok(!second.ask({...p,tales:heard}).includes(question))
 const smith=meet('scollard-toll-smithy','gaston')
 assert.ok(smith.ask({...p,tales:heard}).includes(question))
 assert.notEqual(smith.talk.nodes[question].line,first.talk.nodes[question].line)
})

test('roadside recording pages use the present roads and trades',()=>{
 const old=/\b(?:highway|hwy)\s*\d+|mile[ -]z(?:er|re)o|\b(?:newspaper|flatcar|locomotive|telegraph|railway|railroad|roundhouse|telephone)s?\b|a town notices|my the capital/i
 for(const l of script())if(l.id.startsWith('near.settle.')){
  for(const c of l.clips)assert.doesNotMatch(c.text,old,l.id)
 }
})

test('Simeon keeps the same words and voice on his seasonal visit',()=>{
 const home=meet('harrow-cove','simeon'),away=meet('ice-out-post','simeon')
 const spoken=script().filter(l=>/^near\.settle\.(harrow-cove|ice-out-post)\.simeon\./.test(l.id))
 for(const slot of ['guesthuman','guestelf','guestdwarf','guestorc','spring','summer','autumn']){
  assert.equal(home.talk.nodes[slot].line,away.talk.nodes[slot].line)
  assert.equal(spoken.filter(l=>l.id.endsWith('.'+slot)).length,1,slot)
 }
})
