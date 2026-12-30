import test from 'node:test'
import assert from 'node:assert/strict'
import {makePeople} from '../src/peopleRegistry.js'
import {gestures} from '../src/greetings.js'
// People in a street, and somebody with a lute.
const street=(n,at=i=>({x:2+i,z:0}))=>{
 const said=[],people=Array.from({length:n},(_,i)=>({as:'docker',fear:0,hail:(secs,t,o)=>said.push({i,secs,t,...o})})),sounds=[]
 const g={clock:0,w:{time:0},p:{id:1,tune:null,tuneEnd:0},walker:{x:0,y:0,z:0},towns:{near:(x,z,r)=>people.map((who,i)=>({...at(i),y:0,who})).filter(b=>Math.hypot(b.x-x,b.z-z)<r)},sound:{emit:(k,o)=>sounds.push(k)}}
 const a=makePeople(g).audience,run=s=>{for(let i=0;i<s*10;i++){g.clock+=.1;g.w.time+=.1;a.update()}}
 return {g,a,run,said,people,sounds}
}
test('people stop for a tune and clap when it is over',()=>{
 const {g,run,said,sounds}=street(5);run(3);assert.equal(said.length,0)
 g.p.tune='tune-road';g.p.tuneEnd=g.w.time+30;run(29.6)
 const heard=new Set(said.map(s=>s.i));assert.ok(heard.size>=3,'only '+heard.size+' stopped')
 assert.ok(said.every(s=>gestures[s.gesture]&&s.gesture!=='clap'&&s.hears));said.length=0
 g.p.tune=null;run(4);assert.equal(said.filter(s=>s.gesture==='clap').length,5);assert.deepEqual(sounds,['applause'])
})
test('nobody claps for half a tune, and nobody hears one from far away',()=>{
 const {g,run,said,sounds}=street(3);g.p.tune='tune-reel';g.p.tuneEnd=44;run(12);g.p.tuneEnd=0;said.length=0;run(3);assert.equal(said.length,0);assert.equal(sounds.length,0)
 const far=street(3,i=>({x:30+i,z:0}));far.g.p.tune='tune-reel';far.g.p.tuneEnd=20;far.run(25);assert.equal(far.said.length,0);assert.equal(far.sounds.length,0)
})
test('the watch and whoever is frightened have other things to do',()=>{
 const {g,run,said,people}=street(2);people[0].kind='guard';people[1].fear=1;g.p.tune='tune-lake';g.p.tuneEnd=20;run(24);assert.equal(said.length,0)
})
