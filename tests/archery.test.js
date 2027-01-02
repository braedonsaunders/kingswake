import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {siteById,markAt} from '../shared/sites.js'
import {marks,butts,fly,lead,shown,clear,most,rivals,attempt,calls,limit,quick} from '../shared/archery.js'

const copy=v=>JSON.parse(JSON.stringify(v)),still=[0,0],from={x:0,y:2.97,z:-13}
function archer(){
 const events=[],w=new World(null,e=>events.push(copy(e))),p=w.add('one','Iris')
 w.action(p,{type:'expedition',op:'land'})
 const s=siteById.get('fleche'),m=s.marks.find(m=>m.id==='dibble'),at=markAt(s,m)
 p.travel={x:at.x+.4,y:at.y,z:at.z,yaw:0,pitch:0,steps:0}
 return {w,p,at,events,butts:op=>events.filter(e=>e.type==='butts'&&e.op===op)}
}
const pass=(w,n)=>{for(let i=0;i<n*10;i++)w.tick()}
// Until it is worth letting go.
const ready=(m,t)=>{while(m.many&&!shown(t)||m.id==='bell'&&!clear(t))t+=.05;return t}

test('every mark can be hit for full marks in still air and in a wind',()=>{
 for(const a of [still,[.9,.4],[-1.1,-.3]])for(const m of marks){
  const t=ready(m,500),land=lead(from,m,t,a).t,q=m.id==='pike'?m.at(t+land).roll:0
  // The eye goes round with the fish.
  const off=m.id==='pike'?[.62*Math.cos(q)-.07*Math.sin(q),.62*Math.sin(q)+.07*Math.cos(q)]:[0,0],{v}=lead(from,m,t,a,{off}),h=fly(from,v,t,a)
  assert.equal(h.mark,m.id,m.id);assert.equal(h.score,m.id==='wand'?20:10,m.id+' '+JSON.stringify(h))
 }
 assert.equal(most,120)
})
test('a miss goes in the lake, and the wind carries it',()=>{
 const h=fly(from,{x:0,y:3,z:-30},0,still),k=fly(from,{x:0,y:3,z:-30},0,[2,0])
 assert.equal(h.hit,'water');assert.ok(k.x>h.x+.5);assert.ok(quick>41)
})
test('the three who are always here are not equally good',()=>{
 let s=7;const rng=()=>(s=s*16807%2147483647)/2147483647
 const mean=r=>{let n=0;for(let k=0;k<160;k++)for(const m of marks){const h=attempt(r,m,ready(m,rng()*9000),rng);if(h.mark===m.id)n+=h.score*m.n}return n/160}
 const [o,p,v]=rivals.map(mean);assert.ok(o<p-8&&p<v-8,[o,p,v].join());assert.ok(v<most*.93)
})
test('Dibble has words for all of it',()=>{
 for(const k of ['gather',...marks.map(m=>m.id),'pull','ten','ring','split','wet','end','first'])assert.ok(calls.Dibble[k]?.length,k)
 for(const m of marks)assert.ok(limit(m)>15)
})
test('a whole shoot, from the slate to the gilt arrow',()=>{
 const {w,p,events,butts:say}=archer()
 w.action(p,{type:'site',site:'fleche',mark:'dibble'});pass(w,.5)
 w.action(p,{type:'site',site:'fleche',mark:'dibble',node:'first',choice:0});pass(w,.3)
 assert.equal(w.shoot?.phase,'gather',JSON.stringify(events.filter(e=>e.type==='site'||e.type==='msg').slice(-3)))
 assert.ok(p.gear.bow);assert.equal(w.shoot.list.length,4)
 p.travel.x=butts.x;p.travel.z=butts.z-13.2
 for(let i=0;i<4000&&w.shoot;i++){
  w.tick();const s=w.shoot,c=s?.list.find(c=>c.id===p.id)
  if(s?.phase==='mark'&&c.left&&w.w.time>s.from+.2&&!(i%12)){c.left--;s.air.push({c,mark:s.mark,score:s.mark===5?20:10,lands:w.w.time+1})}
 }
 assert.equal(w.shoot,null);const end=say('end').at(-1)
 assert.ok(p.growth.xp.marksman>0)
 assert.equal(end.prizes[0].total,120);assert.equal(end.prizes[0].place,1);assert.ok(p.keeps.includes('gilt'))
 assert.deepEqual(p.shoot,{best:120,won:1,shot:1});assert.equal(w.w.province.butts.best[0].n,120)
 assert.equal(w.snap().players[0].shoot.best,120,'the slate is for everybody')
})
test('walking off the stand takes you off the slate',()=>{
 const {w,p,butts:say}=archer()
 w.action(p,{type:'site',site:'fleche',mark:'dibble',node:'first',choice:0});pass(w,.3);if(!w.shoot)return assert.fail('no shoot')
 p.travel.x+=200;pass(w,.4);assert.equal(w.shoot,null);assert.ok(say('off').length)
})
