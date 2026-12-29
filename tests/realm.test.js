import {newPockets} from '../server/goods.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {initRealm,tickRealm,realmAction} from '../server/realm.js'
import {ports} from '../shared/harbors.js'
import {
 towns,stories,witnesses,houses,realmNPC,ids,shores,rites,quote,petition,counter,realmObjective,realmTarget,
 deedBook,toll,influence,succession,regard,finished,sealCount,convoyStep,passage,flotilla,sale,mediation,resolution,tables,supper,welcome,audienceLine,directKm,distanceKm
} from '../shared/realm.js'

// Keep the simulation independent of map loading except for the integration
// test. A change of district stands for arrival by whatever route was sailed.
function start(){
 const p={...newPockets(),hp:100,name:'Dove',id:1,gear:{}},b={...newPockets(),hp:100,name:'Moth',id:2,gear:{}}
 const w={province:{builds:[],encounters:{}}},notices=[]
 const game={w,active:new Map([[1,p],[2,b]]),msg:(...args)=>notices.push(args)}
 const r=initRealm(game)
 tickRealm(game)
 function port(p,id){p.district=id;tickRealm(game)}
 function act(p,op,data={}){
  return realmAction(game,p,{type:'realm',at:p.district,rev:r.rev,op,...data})
 }
 function rejected(p,op,data={}){
  const old=structuredClone({w,p,b})
  act(p,op,data)
  assert.deepEqual({w,p,b},old,'Expected rejection of '+op)
 }
 const rich=()=>{for(const q of [p,b])Object.assign(q,{gold:200,goods:{...q.goods,wood:80,stone:30,ore:25,food:50}})}
 return {game,p,b,w,r,notices,port,act,rejected,rich}
}
test('The world starts a realm of its own, honors real landfall and restores a parcel and letter',()=>{
 const world=new World()
 const p=world.add('one','Dove')
 delete p.realm
 delete world.w.realm
 const g=new World(structuredClone(world.save())),player=g.add('one','Dove')
 player.first={s:3};g.action(player,{type:'expedition',op:'yard'})
 const act=(op,data={})=>g.action(player,{type:'realm',at:player.district,rev:g.w.realm.rev,op,...data})
 act('favor',{at:'west'})
 assert.equal(g.w.realm.rev,0)
 g.action(player,{type:'expedition',op:'land'})
 g.tick()
 assert.equal(player.district,'west')
 act('favor')
 act('pack',{key:'near',coin:false})
 assert.equal(player.goods.food,2)
 const restored=new World(JSON.parse(JSON.stringify(g.save())))
 const returner=restored.add('one','Dove')
 assert.equal(returner.realm.bale.to,'cairn')
 assert.equal(returner.realm.letters.west,1)
 assert.equal(realmTarget(restored.w,returner),'cairn')
 assert.deepEqual(restored.w.realm,g.w.realm)
})

test('Every harbor has unique speakers, an export, a local character arc and two distinct political outcomes',()=>{
 const names=new Set(),goods=new Set(),lines=new Set()
 assert.equal(ports.length,18)
 assert.equal(ports.length,ids.length)
 for(const id of ids){
  const t=towns[id],q=stories[id]
  for(const role of ['court','market','local']){
   const who=realmNPC(id,role)
   assert.ok(who.title&&who.look)
   names.add(who.name)
  }
  assert.ok(deedBook[t.deed]&&houses[t.house]&&t.done)
  assert.ok(realmNPC(q.to,q.role))
  assert.equal(q.options.length,2)
  assert.notEqual(q.options[0].side,q.options[1].side)
  assert.notEqual(q.to,id)
  for(const opt of q.options){
   assert.ok(houses[opt.side]&&opt.home&&opt.answer&&opt.label)
   lines.add(opt.home)
  }
  goods.add(t.ware)
  assert.notEqual(t.near,t.far)
  assert.ok(shores[t.near]&&shores[t.far]&&![t.near,t.far].includes(id))
 }
 assert.equal(names.size,54)
 assert.equal(lines.size,36)
 assert.equal(goods.size,18)
 assert.equal(realmNPC('__proto__','court'),null)
 assert.equal(realmNPC('west','toString'),null)
})

test('District, seated player, stale quotes, action types and resource shortages are enforced',()=>{
 const {game,p,r,port,act,rejected,notices}=start()
 rejected(p,'favor',{at:'west'})
 port(p,'toString')
 rejected(p,'favor')
 port(p,'west')
 for(const op of ['buy','order','seal','sell','take','listen','return','relief','store','unknown'])rejected(p,op)
 for(const key of [null,0,{},'__proto__','toString','constructor',['far']]){
  rejected(p,'track',{key})
  rejected(p,'pack',{key,coin:false})
  rejected(p,'answer',{key,choice:1})
 }
 for(const fields of [{at:'elm'},{type:'guild'},{rev:'0'},{rev:-1}])rejected(p,'favor',fields)
 rejected(p,'pack',{key:'near',coin:true,pay:999,cost:{}})
 rejected(p,'pack',{key:'near',coin:0})
 assert.ok(notices.every(n=>n[2]===p.id))
 p.hp=0
 rejected(p,'favor')
 p.hp=50
 act(p,'favor')
 assert.equal(r.rev,1)
 rejected(p,'favor')
 game.active.delete(p.id)
 rejected(p,'pack',{key:'near',coin:false})
})

test('Both readings of all 18 stories work solo, cannot be farmed and leave per-player keepsakes',()=>{
 for(const k of ids)for(const choice of [0,1]){
  const {p,b,r,w,port,act,rejected}=start(),q=stories[k]
  port(p,k)
  act(p,'favor')
  assert.equal(realmTarget(w,p),q.to)
  rejected(p,'answer',{key:k,choice})
  port(p,q.to)
  const npc={role:q.role}
  assert.equal(realmObjective(w,p,{port:shores[q.to],npc:[npc]})[2],npc)
  for(const invalid of ['0',null,2,NaN,{},-1])rejected(p,'answer',{key:k,choice:invalid})
  act(p,'answer',{key:k,choice})
  rejected(p,'answer',{key:k,choice:1-choice})
  assert.equal(influence(r,q.options[choice].side),1)
  assert.equal(influence(r,q.options[1-choice].side),-1)
  assert.equal(realmTarget(w,p),k)
  port(p,k)
  act(p,'return')
  assert.equal(p.gold,4)
  assert.equal(finished(r),1)
  assert.deepEqual(p.realm.friends,[k])
  rejected(p,'return')
  rejected(p,'listen')
  port(b,k)
  act(b,'listen')
  rejected(b,'listen')
  assert.deepEqual(b.realm.friends,[k])
  assert.equal(p.gold,4)
  assert.equal(regard(r,k),2)
 }
})

test('A parked crew cannot answer. Both legs survive a change of courier, including after disconnect',()=>{
 const {p,b,w,r,game,port,act,rejected}=start()
 port(b,'cairn')
 port(p,'west')
 act(p,'favor')
 rejected(b,'answer',{key:'west',choice:0})
 act(b,'track',{key:'west'})
 assert.equal(realmTarget(w,b),'west')
 game.active.delete(p.id)
 port(b,'west')
 assert.equal(realmTarget(w,b),'cairn')
 port(b,'cairn')
 act(b,'answer',{key:'west',choice:0})
 game.active.set(p.id,p)
 rejected(p,'return')
 port(p,'cairn')
 assert.equal(p.realm.letters.west,2)
 port(p,'west')
 act(p,'return')
 assert.equal(r.tales.west.closed,true)
 assert.equal(b.realm.letters.west,undefined)
})

test('Trade routes lock prices, refuse changed terms, allow full return and settle once across players',()=>{
 const {p,b,r,w,act,port,rejected,rich}=start()
 port(p,'west')
 const offer=quote(w,p,'west','far')
 act(p,'pack',{key:'far',coin:false,pay:999,cost:{}})
 assert.equal(p.goods.food,2)
 assert.equal(p.realm.bale.pay,offer.pay)
 rejected(p,'relief')
 rejected(p,'pack',{key:'near',coin:false})
 act(p,'sell')
 assert.equal(p.goods.food,4)
 assert.equal(r.sales,0)
 act(p,'pack',{key:'far',coin:false})
 act(p,'store')
 port(b,'west')
 rejected(b,'take',{rev:r.rev-1})
 act(b,'take')
 rejected(p,'take')
 assert.equal(b.realm.bale.pay,offer.pay)
 r.sales=3
 r.rule='keel'
 port(b,'lamp')
 act(b,'sell',{reward:{gold:999}})
 assert.equal(p.gold,0);assert.equal(b.gold,offer.pay)
 assert.equal(r.calls.lamp,1)
 assert.equal(b.realm.delivered,1)
 rejected(b,'sell')
 rich()
 for(const id of ids){
  for(const key of ['near','far']){
   port(p,id)
   const q=quote(w,p,id,key,true)
   const before=p.gold
   act(p,'pack',{key,coin:true})
   assert.equal(p.gold,before-q.cost.gold)
   port(p,q.to)
   act(p,'sell')
   assert.equal(p.gold,before+q.pay-q.cost.gold)
   assert.ok(q.pay>q.cost.gold)
  }
 }
 assert.ok(r.log.length<=6)
})

test('Houses levy duties, accept relief, honor settlement deeds and supply real personal gear',()=>{
 const {p,b,w,r,act,port,rejected,rich}=start()
 rich()
 port(p,'thorn')
 rejected(p,'seal')
 assert.equal(toll(w,'thorn'),1)
 r.voice.march=-2
 assert.equal(toll(w,'thorn'),2)
 port(p,'west')
 act(p,'pack',{key:'near',coin:true})
 port(p,'thorn')
 const before=p.gold
 act(p,'relief')
 assert.equal(p.gold,before)
 assert.equal(toll(w,'thorn'),1)
 act(p,'seal')
 assert.equal(toll(w,'thorn'),0)
 assert.equal(p.gold,before-6)
 rejected(p,'seal')
 act(p,'order')
 assert.equal(p.gear.coat,true)
 assert.equal(b.gear.coat,undefined)
 rejected(p,'order')
 port(p,'west')
 w.province.builds.push({kind:'cottage',done:true})
 assert.ok(petition(w,'west',p).credit)
 act(p,'seal')
 assert.equal(p.goods.wood,80)
 for(const id of ids){
  rich()
  port(b,id)
  if(!r.seals[id]){
   r.calls[id]=1
   act(b,'seal')
  }
  const q=counter(w,b,id)
  const balance=b.gold
  act(b,'order')
  assert.ok(q.order.batch?b.goods[q.order.key]>=q.order.batch:b.gear[q.order.key])
  assert.equal(b.gold,q.order.why?balance:balance-q.order.cost.gold)
 }
 assert.equal(sealCount(r),18)
 port(b,'west')
 b.goods.wood=0 // Leave room after collecting gear in every town.
 b.goods.dressing=23
 act(b,'order')
 assert.equal(b.goods.dressing,25)
})

test('All three endings require actual testimony, five seals, two completed favors and a final vote at the capital',()=>{
 for(const key of Object.keys(houses)){
  const {p,w,r,port,act,rejected,rich}=start()
  rich()
  port(p,'crown')
  rejected(p,'rule',{key,confirm:true})
  for(const k of [...rites].reverse()){
   port(p,k)
   const choice=rites.indexOf(k)%3
   assert.equal(witnesses[k].choices.length,3)
   act(p,'read',{choice})
   rejected(p,'read',{choice})
  }
  const supporters=ids.filter(k=>towns[k].house===key)
  for(const k of supporters.slice(0,2)){
   port(p,k)
   act(p,'favor')
   port(p,stories[k].to)
   act(p,'answer',{key:k,choice:0})
   port(p,k)
   act(p,'return')
   act(p,'seal')
  }
  assert.ok(succession(r,key).why)
  for(const k of ids.filter(id=>towns[id].house!==key).slice(0,3)){
   port(p,k)
   r.calls[k]=1
   act(p,'seal')
  }
  assert.equal(succession(r,key).why,'')
  port(p,'west')
  rejected(p,'rule',{key,confirm:true})
  port(p,'crown')
  rejected(p,'rule',{key})
  rejected(p,'rule',{key:'constructor',confirm:true})
  act(p,'rule',{key,confirm:true})
  assert.equal(r.rule,key)
  rejected(p,'rule',{key,confirm:true})
  const f=counter(w,p,'west')
  if(key==='light')assert.equal(f.staple,undefined)
  if(key==='march')assert.equal(f.order.cost.gold,2)
  if(key==='keel')assert.ok(quote(w,p,'west','near').pay>=8)
 }
})

test('All 32 itineraries settle. The convoy changes quays, supports a relay and cannot go back for a second law',()=>{
 const visited=new Set()
 for(let i=0;i<32;i++){
  const {p,b,w,game,r,port,act,rejected,rich}=start()
  rich()
  port(p,'crown')
  rejected(p,'escort',{choice:0,use:''})
  r.tales.west={closed:true,choice:1}
  for(let n=0;n<5;n++){
   const pilot=n%2?b:p,choice=i>>n&1
   const {at,from,leg}=convoyStep(r,pilot)
   visited.add(at)
   assert.equal(leg,n)
   if(n){
    port(pilot,at)
    rejected(pilot,'escort',{choice,use:''})
    port(pilot,from)
   }
   port(pilot,at)
   const offer=passage(w,pilot,choice)
   assert.equal(offer.why,'')
   rejected(pilot,'escort',{choice,use:'spoofed'})
   act(pilot,'escort',{choice,use:offer.met?offer.credit:''})
   assert.equal(r.moths.length,n+1)
   if(n<4)assert.equal(realmTarget(w,pilot),offer.to)
   game.active.delete(pilot.id)
   game.active.set(pilot.id,pilot)
  }
  const {end,at}=convoyStep(r,p)
  assert.ok(end)
  port(p,'west')
  rejected(p,'escort',{choice:0,use:''})
  if(at==='pilots')assert.equal(toll(w,'rook'),0)
  if(at==='commons')assert.equal(sale(w,{from:'elm',to:'west',pay:6},'west').reward.food,1)
 }
 assert.deepEqual(visited,new Set(Object.keys(flotilla)))
})
test('The escort consumes only an agreed supply, unbinds empty slots and accepts skills and saved deeds',()=>{
 const {w,p,r,act,port,rejected}=start()
 r.tales.oak={closed:true,choice:0}
 p.goods.dressing=1
 p.belt=['dressing']
 port(p,'crown')
 rejected(p,'escort',{choice:0,use:''})
 act(p,'escort',{choice:0,use:'dressing'})
 assert.equal(p.goods.dressing,0)
 assert.equal(p.belt[0],null)
 assert.equal(p.goods.food,4)
 port(p,'white')
 r.seals.white=true
 act(p,'escort',{choice:0,use:'seal'})
 port(p,'rook')
 p.gear.steel=true
 act(p,'escort',{choice:1,use:'steel'})
 port(p,'drift')
 p.skills={fighting:3}
 act(p,'escort',{choice:1,use:'fighting'})
 assert.equal(p.goods.food,4)
 assert.equal(realmTarget(w,p),'west')
})

test('A proven craft or discovery unlocks each town’s third answer without a political swing',()=>{
 for(const k of ids){
  const {p,w,r,port,act,rejected}=start(),to=stories[k].to
  port(p,k)
  act(p,'favor')
  port(p,to)
  rejected(p,'answer',{key:k,choice:2})
  Object.assign(w.province,{builds:['cottage','deck','beacon','smithy','keep','garden'].map(kind=>({kind,done:true})),
   encounters:Object.fromEntries(ids.map(id=>['road-'+id,{cleared:true}]))})
  p.skills={building:3,mining:3,sailing:3,logging:3}
  p.gear={bow:true,drill:true,glass:true}
  assert.equal(mediation(w,p,k).why,'',k)
  act(p,'answer',{key:k,choice:2})
  assert.equal(r.tales[k].choice,2)
  assert.ok(resolution(k,2).home.length>20)
  assert.equal(regard(r,to),1)
  assert.equal(petition(w,to,p).why.startsWith('Deliver'),false)
  assert.deepEqual(r.voice,{keel:0,march:0,light:0})
  port(p,k)
  act(p,'return')
  assert.equal(r.tales[k].closed,true)
 }
})

test('Each regional table needs three personal endings and a real visit. A different courier can raise a different toast',()=>{
 const regions=new Set()
 for(const [k,t] of Object.entries(tables)){
  const {w,p,b,r,act,port,rejected}=start()
  for(const id of t.guests){
   regions.add(id)
   r.tales[id]={choice:0,closed:true}
   port(p,id)
   port(b,id)
   act(b,'listen')
  }
  port(p,k)
  rejected(p,'toast',{choice:1})
  for(const id of t.guests){
   port(p,id)
   act(p,'listen')
  }
  assert.deepEqual(supper(p,k).absent,[])
  const away=ids.find(id=>!t.guests.includes(id))
  port(p,away)
  act(p,'track',{key:'table-'+k})
  assert.equal(realmTarget(w,p),k)
  rejected(p,'toast',{choice:1})
  port(p,k)
  port(b,k)
  rejected(p,'toast',{choice:2})
  act(p,'toast',{choice:0})
  act(b,'toast',{choice:1})
  rejected(p,'toast',{choice:1})
  const f={from:away,to:k,pay:6,cost:{wood:4}}
  assert.deepEqual(sale(w,f,k,false,p).reward,{gold:6,...t.toasts[0].gift})
  assert.deepEqual(sale(w,f,k,false,b).reward,{gold:6,...t.toasts[1].gift})
  assert.deepEqual(sale(w,f,k,true,b).reward,{})
  assert.deepEqual(sale(w,f,away,false,b).reward,{wood:4})
  assert.deepEqual(sale(w,f,t.guests[1],false,p).reward,{gold:2})
  for(const id of t.guests)assert.deepEqual(welcome(p,id),t.toasts[0].gift)
 }
 assert.deepEqual(regions,new Set(ids))
})

test('The survey accounts for western headlands. All 153 passages are symmetric and no shorter than open water',()=>{
 for(const a of ids)for(const b of ids){
  assert.equal(distanceKm(a,b),distanceKm(b,a))
  assert.ok(distanceKm(a,b)+.051>=directKm(a,b))
 }
 assert.equal(distanceKm('west','cairn'),18.9)
 const {w,p}=start()
 assert.equal(quote(w,p,'west','near').pay,9)
})

test('Every court has a different epilogue under each compact, and the forts remember patrol victories',()=>{
 const {w}=start(),lines=new Set()
 for(const k of ids){
  for(const rule of [...Object.keys(houses),'']){
   w.realm.rule=rule
   const line=audienceLine(w,k)
   assert.ok(line.length>30)
   lines.add(line)
  }
 }
 assert.equal(lines.size,72)
 for(const k of ['elm','thorn','rook']){
  w.province.encounters={['road-'+k]:{cleared:true}}
  assert.notEqual(audienceLine(w,k),towns[k].petition)
  assert.equal(toll(w,k),0)
 }
})
