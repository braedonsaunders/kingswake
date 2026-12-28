import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {district} from '../shared/streets.js'
import {rounds} from '../shared/rounds.js'
import {halls} from '../shared/greatHalls.js'
import {company,touches,motions,motionOf,tune,ladder} from '../shared/greatFolk.js'
import {towns} from '../shared/realm.js'
import {DAY} from '../shared/quayRooms.js'

const make=(id='west',at=[0,3])=>{
 const world=new World(),p=world.add('a'.repeat(64),'Rowan'),events=[];world.emit=e=>events.push(e)
 const d=district(world.atlas,world.atlas.ports.find(k=>k.id===id)),l=d.lots.find(l=>l.great),stand=(p,x,z,y=l.y)=>{const q=d.world(l.x+x,l.z+z);p.travel={x:q.x,z:q.z,y,yaw:0,pitch:0,steps:0}};stand(p,...at)
 return {world,p,w:world.w,d,l,stand,act:(a,who=p)=>{events.length=0;world.action(who,{type:'great',...a});return events.find(e=>e.type==='great')}}
}
// Every place one can stand in a hall, coming in from the square.
function floor(d,l){
 const G=.25,g=l.great,seen=new Set(),todo=[[0,Math.round((l.d/2+1.4)/G)]],at=(x,z)=>{const q=d.world(l.x+x,l.z+z);return {shut:d.blocked(q.x,q.z),y:d.ground(q.x,q.z)}}
 const go=(i,j,y)=>{const k=i+','+j;if(seen.has(k)||Math.abs(i*G)>l.w/2||j*G>l.d/2+1.6||j*G<-l.d/2)return;const a=at(i*G,j*G);if(a.shut||y!==undefined&&Math.abs(a.y-y)>.55)return;seen.add(k);todo.push([i,j,a.y])}
 const first=todo.pop();go(...first);while(todo.length){const [i,j,y]=todo.pop();go(i+1,j,y);go(i-1,j,y);go(i,j+1,y);go(i,j-1,y)}
 return (x,z,r)=>[...seen].some(k=>{const [i,j]=k.split(',').map(Number);return Math.hypot(i*G-x,j*G-z)<r})
}
test('every great hall can be walked into, and everybody and everything in it reached',()=>{
 const world=new World()
 assert.equal(world.atlas.ports.length,Object.keys(halls).length)
 for(const port of world.atlas.ports){
  const id=port.id,d=district(world.atlas,port),l=d.lots.find(l=>l.great),q=l.great,near=floor(d,l)
  const plain=s=>s.toLowerCase().replace(/^the /,'');assert.equal(plain(halls[id].name),plain(towns[id].bench),id+' is called one thing')
  assert.ok(near(...q.post,.4),id+' ruler');assert.ok(near(...q.warm,.4),id+' night');assert.ok(near(q.seat[0],q.seat[2],1.95),id+' chair')
  assert.ok(company[id].length>=3&&touches[id].length,id)
  for(const [who,name,,,x,z,,,,lines] of company[id]){assert.ok(near(x,z,2.4),id+' '+who+' '+name);assert.ok(lines.length>1&&lines.every(s=>s.length<190),id+' '+who);assert.ok(Math.abs(x)<q.X&&Math.abs(z)<q.Z,id+' '+who+' indoors')}
  for(const t of touches[id]){assert.ok(near(t.at[0],t.at[2],2.2),id+' '+t.text);assert.ok(t.op||t.lines?.length>1,t.text)}
 }
})
test('the crowd in the square goes about its business round the hall, not through it',()=>{
 const world=new World()
 for(const id of ['west','thorn','cairn','lamp','kiln','crown']){
  const d=district(world.atlas,world.atlas.ports.find(p=>p.id===id)),l=d.lots.find(l=>l.great),day=rounds(d)
let n=0
  for(let t=0;t<2400;t+=60)for(const {k} of day.who){const p=day.at(k,t);if(!p)continue;n++;assert.ok(Math.abs(p.x-l.x)>l.great.X||Math.abs(p.z-l.z)>l.great.Z,id+' '+k+' at '+t)}
  assert.ok(n>100,id)
 }
})
test('a first visit is counted once, and the sixth is worth something',()=>{
 const {act,p,w}=make('oak',[0,4.6]);w.stock.gold=0;assert.equal(act({op:'mend'}),undefined)
 assert.equal(act({op:'enter'}).n,1);assert.equal(act({op:'enter'}),undefined);assert.equal(w.stock.gold,0)
 for(const k of ['a','b','c','d'])p.great[k]=1
 delete p.great.oak;p.great.e=1;p.great={...p.great};const m=act({op:'enter'});assert.equal(m.n,6);assert.equal(m.gold,ladder[6]);assert.equal(w.stock.gold,ladder[6])
 const out=make('oak',[0,30]);assert.equal(out.act({op:'enter'}),undefined)
})
test('the hospice mends, the pile grows, the House divides',()=>{
 const s=make('saint',[2,0]);s.act({op:'enter'});s.p.hp=20;assert.equal(s.act({op:'mend'}).hurt,true);assert.equal(s.p.hp,100);assert.equal(s.act({op:'mend'}).hurt,false)
 const k=make('kiln',[2.4,4]);k.act({op:'enter'});assert.equal(k.act({op:'brick'}).n,1);assert.equal(k.act({op:'brick'}).no,true);k.w.time+=DAY;assert.equal(k.act({op:'brick'}).n,2)
 const t=make('tarn',[2,2]),m=motionOf(0);t.w.time=10;t.act({op:'enter'});let v=t.act({op:'vote',v:'aye'});assert.equal(v.ayes,m.ayes+1);assert.equal(v.noes,m.noes);v=t.act({op:'vote',v:'no'});assert.equal(v.ayes,m.ayes);assert.equal(v.noes,m.noes+1);assert.equal(t.act({op:'vote',v:'no'}).again,true);assert.equal(t.act({op:'vote',v:'x'}),undefined)
 const b=make('bell',[0,0]);b.act({op:'enter'});b.w.stock.gold=0;assert.equal(b.act({op:'tune'}).gold,5);assert.equal(b.act({op:'tune'}).gold,0);assert.equal(b.w.stock.gold,5)
 const c=make('veil',[2.8,2]);c.act({op:'enter'});assert.equal(c.act({op:'candle'}).n,1);assert.equal(c.act({op:'candle'}),undefined);c.w.time+=3;assert.equal(c.act({op:'candle'}).n,2)
 assert.ok(tune.every(n=>n>=1&&n<=7));assert.equal(new Set(motions).size,motions.length)
})
