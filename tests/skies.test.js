import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {loadAtlas} from '../server/atlas.js'
import {bank,fogAt,fogPower,swayed} from '../shared/fog.js'
import {skies,skyIds,glassAt,auroraPower,meteorPower,forecast,weatherAt,bowPower} from '../shared/skies.js'
import {steamerAt,track,crossing,stop,pace} from '../shared/steamer.js'
import {siteById} from '../shared/sites.js'

const atlas=loadAtlas(),copy=v=>JSON.parse(JSON.stringify(v))
function out(x,z,time,saved){
 const events=[],w=new World(saved,e=>events.push(copy(e))),p=w.add('one','Iris'),s=p.ship
 p.travel=null;p.atYard=false;w.w.time=time
 Object.assign(s,{active:true,anchor:false,sail:2,canvas:.6,x,z,yaw:Math.PI/2,speed:5,grace:1e9,ambush:1e9,total:0})
 return {w,p,s,events}
}
const saw=(e,id)=>e.events.some(m=>m.type==='sky'&&m.id===id)

test('fog comes down the lake from the west, goes over you, and leaves',()=>{
 for(let t=0;t<2400*6;t+=7){
  const f=fogAt(t,5000);assert.ok(f.k>=0&&f.k<=1);assert.ok(Math.abs(f.front-f.back-bank.deep)<=2*swayed);assert.ok(f.inside<=f.k)
  const later=fogAt(t+1,5000);if(later.id===f.id)assert.ok(later.front>f.front)
  // Never in the afternoon, whatever the morning was like.
  if(t%2400>620&&t%2400<2040)assert.equal(fogPower(t),0)
 }
 // It is not foggy every morning, and most places see it on the ones when it is.
 const mornings=[0,1,2,3,4,5].map(n=>fogPower(n*2400+300)>.5);assert.deepEqual(mornings,[true,true,false,true,true,false])
 let found=0;for(let x=-38000;x<=40000;x+=1000){let hit=false;for(let t=2040;t<2400+620;t+=10)if(fogAt(t,x).inside>.8)hit=true;if(hit)found++}
 assert.ok(found>30,'only '+found+' of 79 places')
})

test('she keeps to deep water, burns while the lamp is dark, and goes by when it is lit',()=>{
 for(const [x,z] of track)assert.ok(atlas.height(x,z)<-3.4,`${x|0},${z|0} is only ${atlas.height(x,z).toFixed(1)}`)
 const lamp=siteById.get('fraser');let last=null,burnt=false
 for(let t=1200;t<2400;t+=1){
  const s=steamerAt(t,false);if(s){assert.ok(s.k>=0&&s.k<=1);if(last&&last.pass===s.pass)assert.ok(Math.hypot(s.x-last.x,s.z-last.z)<9);burnt||=s.fire>.9}
  last=s
  const lit=steamerAt(t,true);if(lit)assert.equal(lit.fire,0)
 }
 assert.ok(burnt)
 // She stops off the point where the lamp is, near enough to see it.
 const end=steamerAt(1440+stop/pace+5,false);assert.equal(end.speed,0);assert.ok(Math.hypot(end.x-lamp.x,end.z-lamp.z)<260)
 assert.equal(steamerAt(700,false),null);assert.equal(steamerAt(700,true),null)
})

test('a sky goes in the book once, and only when it was there to be seen',()=>{
 const f=fogAt(400,-8000,-4000),a=out(f.front+500,-4000,400)
 a.w.action(a.p,{type:'sky',id:'wall'});assert.ok(saw(a,'wall'));assert.deepEqual(a.p.skies,['wall'])
 const n=a.events.length;a.w.action(a.p,{type:'sky',id:'wall'});assert.equal(a.events.length,n)
 for(const id of ['inside','aurora','burning','november','lantern','meteors','toString','__proto__',null,7])a.w.action(a.p,{type:'sky',id})
 assert.deepEqual(a.p.skies,['wall'],'nothing else was going on')
 // The aurora, at night, with the lamp dark and the old boat burning.
 const s=steamerAt(1700,false),b=out(s.x+600,s.z,1700)
 b.w.action(b.p,{type:'sky',id:'november'});b.w.action(b.p,{type:'sky',id:'burning'});b.w.action(b.p,{type:'sky',id:'aurora'})
 assert.deepEqual(b.p.skies,['burning','aurora']);assert.ok(b.p.heard.includes('fraser'),'and word of the lamp')
 b.w.w.province.sites.open['fraser.lit']='Iris'
 const g=steamerAt(1700,true);Object.assign(b.s,{x:g.x+200,z:g.z});b.w.action(b.p,{type:'sky',id:'november'});assert.ok(b.p.skies.includes('november'))
 // Five of them, and somebody leaves you a weather glass.
 for(const id of ['moon','sundown','first'])b.w.action(b.p,{type:'sky',id})
 assert.ok(b.p.skies.length>=glassAt&&b.p.keeps.includes('weatherglass'))
 // Private, and kept.
 assert.ok(!('skies' in b.w.snap().players[0]));const again=new World(copy(b.w.save()),()=>{}),q=again.add('one','Iris');assert.deepEqual(q.skies,b.p.skies)
})

test('in every bank of fog somebody else has the right of way, once',()=>{
 const f=fogAt(420,-8000,-4000),a=out(f.front-420,-4000,420)
 for(let i=0;i<700;i++){Object.assign(a.s,{hp:155,x:Math.max(a.s.x,fogAt(a.w.w.time,a.s.x,a.s.z).back+300)});a.w.tick()}
 const list=a.events.filter(e=>e.type==='phantom');assert.equal(list.length,1)
 const m=list[0],mid=crossing(m,m.at+46);assert.ok(Math.hypot(mid.x-m.x,mid.z-m.z)<1);assert.equal(crossing(m,m.at+200),null)
 for(let u=0;u<92;u+=4){const q=crossing(m,m.at+u);assert.ok(atlas.height(q.x,q.z)<-3,'in deep water all the way')}
 a.w.action(a.p,{type:'sky',id:'lantern'});assert.ok(saw(a,'lantern'))
})

test('a rainbow needs low sun and a local shower or the edge of a fog bank',()=>{
 let showers=0
 for(let t=630;t<1800;t++){
  const {rain}=weatherAt(t,0,0),bow=bowPower(t,0,0,.25)
  if(!rain)assert.equal(bow,0)
  if(rain>.2&&rain<.5){assert.ok(bow>.35);showers++}
  assert.equal(bowPower(t,0,0,-.1),0)
  assert.equal(bowPower(t,0,0,.9),0)
 }
 assert.ok(showers)
 const edge=fogAt(320,0).front
 assert.ok(bowPower(320,edge-40,0,.2,0)>0)
 assert.equal(bowPower(320,edge+20,0,.2,0),0)
 assert.equal(bowPower(320,edge-400,0,.2,0),0)
})

test('the weather glass is right',()=>{
 for(let t=0;t<9000;t+=433){
  const f=forecast(t,-21000,400);assert.ok(f.next.length<=3)
  for(const o of f.next){
   if(o.what==='storm')assert.ok(weatherAt(t+o.in,-21000,400).storm>.5)
   if(o.what==='clear')assert.ok(weatherAt(t+o.in,-21000,400).storm<=.5)
   if(o.what==='fog')assert.ok(fogAt(t+o.in,-21000).k>.25)
   if(o.what==='lights')assert.ok(auroraPower(t+o.in)>.2)
  }
 }
 // Something to look up for on every night of the week.
 for(let n=0;n<7;n++)assert.ok(auroraPower(n*2400+1900)+meteorPower(n*2400+1900)>.5)
 for(const k of skyIds)assert.ok(skies[k].name&&skies[k].note&&skies[k].hint)
})
