// Two people three metres apart, for ten minutes of a town, a camp and a storm.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Director} from '../src/audioDirector.js'
import {makeCrowd} from '../src/crowd.js'
import {lot,turnOf,whose,lineOf} from '../src/sameEar.js'
const real=performance.now
function listener(x,late){
 const log=[],said=(kind,o={})=>{log.push([g.w.time.toFixed(0),kind,o.id??'',o.turn??''].join(' '));return true}
 const sound={ear:{x,y:1.6,z:0,yaw:0},master:{},emit:(k,o)=>/thunder/.test(k)?said(k+' '+o.delay.toFixed(2)+' '+o.pan.toFixed(2)):true,bark:(w,e,o)=>said(w+' '+e,o),say(){},warm(){},score:{sting(){}}}
 const g={mode:'play',day:1,pace:0,clock:late,p:{id:x?2:1,hp:100,ship:{id:1,ready:{},fit:{},known:[]}},players:[],walker:{x,y:3,z:0,yaw:0},weather:{rain:1,storm:.9,flash:0},
  w:{time:900,realm:{seals:{}},fleet:{enemies:[],events:[]},province:{enemies:[],builds:[]}}}
 sound.game=g;return {log,g,d:new Director(sound)}
}
test('shouts, thunder and the talk of a camp are the same for two people side by side',()=>{
 let clock=real.call(performance);performance.now=()=>clock
 try{
  const a=listener(0,0),b=listener(3,41),camp=[1,2,3].map(n=>({id:'raft-'+n,kind:'bandit',group:'raft',hp:60,x:6+n,y:3,z:2*n,target:0,wind:0}))
  for(let i=0;i<6000;i++){
   clock+=100
   for(const [k,e] of [a,b].entries()){
    const time=900+i*.1,at=time%29-13-8*Math.sin(Math.floor(time/29)*51.3)
    e.g.w.time=time;e.g.weather.flash=Math.abs(at-.3)<.15?.4:0
    e.g.w.province.enemies=camp.map((q,n)=>({...q,target:i>5000&&n===Math.floor(i%900/300)?1:0,wind:i>5000&&i%50<9&&n===Math.floor(i%900/300)?+(900+(i-i%50)*.1+.9).toFixed(1):0}))
    // One of them looks a little later than the other.
    if((i+k)%2===0)e.d.look(e.g)
   }
  }
  const words=l=>l.map(s=>s.replace(/^\S+ /,'')),heard=words(a.log)
  assert.ok(heard.filter(s=>/thunder/.test(s)).length>8,'thunder');assert.ok(heard.filter(s=>/idle/.test(s)).length>10,'camp talk')
  assert.ok(heard.some(s=>/spot/.test(s))&&heard.some(s=>/attack/.test(s)),'shouts at somebody else')
  assert.deepEqual(words(b.log),heard)
 }finally{performance.now=real}
})
test('a conversation has the same words for whoever walks past it',()=>{
 const say=late=>{
  const out=[],at={x:-15244,z:1456},who=[0,1].map(n=>({women:n,chat:null})),g={clock:late,p:{id:1},w:{province:{}},players:[],walker:{...at,y:0},sound:{bark:(p,k)=>out.push(p+k)},towns:{near:()=>who.map((w,n)=>({x:at.x+n,y:0,z:at.z,who:w}))}}
  const crowd=makeCrowd(g)
  for(let n=0;n<34;n++){g.clock+=3.4;for(const [i,w] of who.entries())w.chat={turn:7,n,mine:n%2===i};if(n*3.4>=late)crowd.listen()}
  return out
 }
 const all=say(0),late=say(20);assert.ok(all.length>8);assert.ok(late.length>5);assert.deepEqual(late,all.slice(-late.length))
})
test('the lot is even, and everybody gets a turn',()=>{
 let n=0;for(let i=0;i<4000;i++)n+=lot('x',i);assert.ok(Math.abs(n/4000-.5)<.02)
 const seen=new Set();for(let i=0;i<60;i++)seen.add(whose(['a','b','c','d'],q=>q,i));assert.equal(seen.size,4)
 assert.equal(new Set(Array.from({length:7},(_,i)=>lineOf('folk-1','talk',i+40,7))).size,7,'no line comes round before the rest')
 assert.equal(turnOf('k',100,10),turnOf('k',100,10));assert.ok(lineOf('a','b','c',5)<5)
})
