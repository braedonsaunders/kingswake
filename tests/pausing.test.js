import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {district} from '../shared/streets.js'
import {rounds} from '../shared/rounds.js'
import {weatherAt} from '../shared/skies.js'
import {downpour} from '../shared/attend.js'
import {makeShelter} from '../shared/shelter.js'

const world=new World(),town=district(world.atlas,world.atlas.ports.find(p=>p.id==='west'))
test('whoever is stopped on the way out of the rain is still there afterwards, and goes on from that spot',()=>{
 const {landX:X,landZ:Z}=town.port,wet=t=>weatherAt(t,X,Z).rain>downpour,day=rounds(town)
 let start=300;while(!(wet(start)&&!wet(start-1)&&wet(start+40)&&start%2400>200&&start%2400<1000))start++
 const run=(k,pause)=>{
  const shelter=makeShelter(town),h={},at=[];let lag=0
  for(let t=start-3;t<start+34;t+=.1){
   shelter.look(t);const held=pause&&h.cover?.mode==='go'&&(h.waited=(h.waited||0)+.1)<9;if(held)lag+=.1
   at.push([shelter.seek(h,day.at(k,t-lag),t,T=>day.at(k,T-lag),{key:k*5.3+2,seen:true,held:held?.1:0}),!!held])
  }
  return at
 }
 let tried=0
 for(let k=0;k<day.who.length;k++){
  const at=run(k,true),first=at.findIndex(a=>a[1]);if(first<0)continue
  const still=at.slice(first,first+85);if(!still.every(a=>a[1]))continue
  tried++
  for(const [p] of still){assert.ok(p,'nobody vanishes while spoken to');assert.ok(Math.hypot(p.x-still[0][0].x,p.z-still[0][0].z)<.5)}
  for(let i=first+85;i<at.length&&at[i][0];i++)assert.ok(Math.hypot(at[i][0].x-(at[i-1][0]||at[i][0]).x,at[i][0].z-(at[i-1][0]||at[i][0]).z)<.6,'no jump afterwards')
 }
 assert.ok(tried>1,tried+' were on their way')
})
test('in the evening everybody walks to a door or stays in sight, nobody goes out like a lamp in the street',()=>{
 for(const port of world.atlas.ports.slice(0,12)){
  const d=district(world.atlas,port),day=rounds(d);if(!day.who.length)continue
  for(let k=0;k<day.who.length;k++){
   let was=null
   for(let hour=1200;hour<1549;hour+=.5){
    const p=day.at(k,2400+hour)
    if(was&&!p)assert.ok(day.ok.some(q=>q.act==='knock'&&Math.hypot(q.x-was.x,q.z-was.z)<2),port.id+' '+k+' vanished away from a door at '+hour)
    if(was&&p)assert.ok(Math.hypot(p.x-was.x,p.z-was.z)<3,port.id+' '+k+' jumped')
    was=p
   }
  }
 }
})
