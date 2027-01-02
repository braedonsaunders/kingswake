import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {tickManitou} from '../server/manitou.js'
import {copper} from '../shared/purse.js'
import {siteById,markAt} from '../shared/sites.js'
import {opening,choices,isNight} from '../shared/talk.js'
import {mishaps,most,isles,isleAt,hexes,hushed,silenced,spared,room12} from '../shared/manitou.js'

const copy=v=>JSON.parse(JSON.stringify(v)),pass=(w,n=.4)=>{for(let i=0;i<n*10+1;i++)w.tick()}
function party(){
 const events=[],w=new World(null,e=>events.push(copy(e))),p=w.add('one','Iris'),q=w.add('two','Gareth')
 w.action(p,{type:'expedition',op:'land'})
 const luck=()=>events.filter(e=>e.type==='isle')
 return {w,p,q,book:w.w.province.sites,events,luck}
}
function stand(p,id,mark){
 const s=siteById.get(id),m=s.marks.find(m=>m.id===mark),at=markAt(s,m)
 p.travel={x:at.x+.4,y:at.y,z:at.z,yaw:0,pitch:0,steps:0}
 return [s,m]
}
const use=(w,p,id,mark)=>{stand(p,id,mark);w.action(p,{type:'site',site:id,mark});pass(w)}
// Says something the way the page does: only if the page is really showing it.
function say(w,p,id,mark,words){
 const [s,m]=stand(p,id,mark),t=m.talk,night=isNight(w.w.time)
 let at=opening(t,p,w.w,s,night)
 for(const line of [words].flat()){
  const c=choices(s,m,at,p,w.w,night).find(c=>c.say.includes(line));assert.ok(c,id+'.'+at+': '+line)
  const i=t.nodes[at].choices.findIndex(q=>q.say===c.say)
  w.action(p,{type:'site',site:id,mark,node:at,choice:i});pass(w);at=c.to
 }
}
const page=(w,p,id,mark)=>{const [s,m]=stand(p,id,mark);return opening(m.talk,p,w.w,s,isNight(w.w.time))}
// Walks up and down a stretch of shore for so many seconds.
function pace(w,p,x,z,seconds,far=.9){
 const y=Math.max(.3,w.atlas.height(x,z))
 for(let i=0;i<seconds*10;i++){p.travel??={yaw:0,pitch:0,steps:0};Object.assign(p.travel,{x:x+(i/10%2<1?0:far),z:z+(i/10%2)*.4,y});w.tick()}
}

test('five islands, each with a board, and every line of bad luck can be said',()=>{
 assert.equal(isles.length,5)
 for(const i of isles){const [x,z]=i.board;assert.equal(isleAt(x,z)?.id,i.id);assert.ok(siteById.has('notice-'+i.id))}
 for(const [k,m] of Object.entries(mishaps))for(const l of m.lines)assert.ok(l.length>12&&!/undefined/.test(l),k)
 assert.equal(isleAt(0,0),undefined)
})
test('it starts with a root, takes little, and never more than it means to give back',()=>{
 const {w,p,luck}=party(),[x,z]=[25965,-3925];p.gold=50;p.goods.food=9;p.tool='hands'
 pace(w,p,x,z,20);assert.equal(luck().length,0,'not in the first minute')
 pace(w,p,x,z,1900)
 const all=luck().filter(e=>e.op==='mishap')
 assert.equal(all[0].kind,'trip');assert.ok(all.length>10&&all.length<40,String(all.length))
 for(const [i,e] of all.entries()){assert.equal(e.only,p.id);assert.ok(mishaps[e.kind].lines[e.line]);if(i)assert.notEqual(e.kind,all[i-1].kind)}
 assert.ok(new Set(all.map(e=>e.kind)).size>5)
 assert.ok(p.isle.gold<=most.gold&&p.isle.food<=most.food&&p.hp>0)
 const had=p.isle.gold,ate=p.isle.food,{gold,goods:{food}}=p
 use(w,p,'voices','lost')
 assert.equal(p.gold,gold+had);assert.equal(p.goods.food,food+ate);assert.equal(p.isle.gold+p.isle.food,0)
 assert.deepEqual(luck().at(-1),{...luck().at(-1),op:'lost',gold:had,food:ate})
})
test('the Speaking Holes cannot return change they never took',()=>{
 const {w,p,luck}=party()
 const [x,z]=[25965,-3925]
 p.travel={x,z,y:w.atlas.height(x,z)}
 const last=Object.keys(mishaps).filter(k=>k!=='pocket')
 for(let i=0;i<12;i++){
  p.gold=50.001
  Object.assign(p.isle,{gold:10.999,n:2,last,next:0})
  w.w.time=Math.floor(w.w.time)+1
  tickManitou(w)
  const e=luck().at(-1)
  assert.equal(e.kind,'pocket')
  assert.equal(copper(p.gold),50001-copper(e.n))
  assert.equal(copper(p.isle.gold)+copper(p.gold),61000)
 }
})

test('it leaves people alone in the town, in the water, and with a stone in their pocket',()=>{
 const {w,p,luck}=party()
 p.keeps.push('holed');pace(w,p,25965,-3925,260);assert.equal(luck().length,0)
 p.keeps=[];pace(w,p,25005,-3242,200);assert.equal(luck().length,0,'White Stair is on the same island, and pays a guard')
 pace(w,p,-18390,2271,200);assert.equal(luck().length,0,'nor anywhere else on the lake')
})
test('what was taken comes along with you until it is put back',()=>{
 const {w,p,book,luck}=party();p.gold=10
 use(w,p,'grand','cashbox');assert.deepEqual(hexes(p),['cashbox']);assert.equal(p.gold,70);assert.ok(book.found['grand.cashbox'])
 pace(w,p,-18390,2271,420);assert.ok(luck().some(e=>e.op==='mishap'),'even on the west shore')
 p.gold=20;use(w,p,'grand','returns');assert.deepEqual(hexes(p),['cashbox'],'and not short')
 p.gold=61;use(w,p,'grand','returns')
 assert.equal(p.gold,1);assert.deepEqual(hexes(p),[]);assert.ok(!book.found['grand.cashbox']);assert.equal(luck().at(-1).op,'sorry')
})
test('Room 12 answers, and gets tired of it',()=>{
 const {w,p,luck}=party();for(let i=0;i<9;i++)use(w,p,'grand','room12')
 const said=luck().filter(e=>e.op==='room').map(e=>e.text);assert.equal(said.length,9);assert.equal(new Set(said).size,9);assert.equal(said[0],room12[0])
})
// The whole of it, from the first hello.
function silence(w,p,book){
 const gate=(id,mark,open)=>{use(w,p,id,mark);assert.equal(!!book.open[open],true,open)}
 // Nothing can be stopped before it has been heard.
 use(w,p,'grand','organ');use(w,p,'crater','pump');use(w,p,'lots','hinge');assert.ok(!book.open['grand.organ']&&!book.open['crater.pump']&&!book.open['lots.hinge'])
 for(const h of ['miner','oldman','kettle','fiddler','caller']){use(w,p,'voices',h);assert.ok(p.tales.includes('isle-'+h))}
 gate('grand','organ','grand.organ');assert.ok(silenced(book,'grand.organ')&&!hushed(book))
 gate('crater','pump','crater.pump')
 use(w,p,'lots','hinge');assert.ok(!book.open['lots.hinge'],'not without grease')
 use(w,p,'voices','throat');assert.ok(!p.tales.includes('isle-down'),'not while it is breathing')
 use(w,p,'crater','grease');gate('lots','hinge','lots.hinge')
 assert.ok(book.open['voices.quiet']&&hushed(book))
 assert.equal(page(w,p,'grand','doctor'),'quiet')
 use(w,p,'voices','throat');assert.ok(p.travel.y<4,'down it')
 use(w,p,'voices','crack');assert.equal(page(w,p,'grand','doctor'),'choose')
}
test('put the voices back, and the islands are left alone',()=>{
 const {w,p,q,book,luck}=party();silence(w,p,book)
 assert.ok(luck().some(e=>e.op==='hush'))
 say(w,p,'grand','doctor',['No.','So now you write it up','Put the voices back'])
 assert.ok(book.open['grand.kept']&&!book.open['grand.told']&&p.keeps.includes('holed')&&!hushed(book)&&!silenced(book,'grand.organ'))
 assert.ok(spared(p,book)&&!spared(q,book));assert.equal(page(w,p,'grand','doctor'),'kept');assert.equal(page(w,p,'grand','boatman'),'kept')
 assert.equal(page(w,q,'grand','doctor'),'kept');say(w,q,'grand','doctor','I could do with a stone');assert.ok(q.keeps.includes('holed'))
})
test('or have it printed, and they are only islands',()=>{
 const {w,p,q,book,luck}=party();silence(w,p,book);const gold=p.gold
 say(w,p,'grand','doctor',['No.','So now you write it up','Send it in'])
 assert.ok(book.open['grand.told']&&!book.open['grand.kept']);assert.equal(p.gold,gold+130,"the fee, and what it does for a name");assert.ok(spared(q,book))
 const n=luck().length;pace(w,p,25965,-3925,300);assert.equal(luck().length,n);assert.equal(page(w,p,'grand','boatman'),'told')
})
test('an old save has had no bad luck yet, and what was lost is kept',()=>{
 const {w,p}=party();p.isle.gold=5;const s=copy(w.save());for(const q of Object.values(s.players||{}))if(q.name==='Gareth')delete q.isle
 const again=new World(s,()=>{}),a=again.add('one','Iris'),b=again.add('two','Gareth')
 assert.equal(a.isle.gold,5);assert.deepEqual([b.isle.gold,b.isle.food,b.isle.n],[0,0,0])
})
