import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {siteById,markAt,toWorld} from '../shared/sites.js'
import {curios,curioRanks,lureTree,chessGame,chessBoard} from '../shared/curios.js'
import {keeps} from '../shared/keeps.js'

const copy=v=>JSON.parse(JSON.stringify(v))
function party(){
 const events=[],w=new World(null,e=>events.push(copy(e))),p=w.add('one','Iris'),q=w.add('two','Gareth')
 for(const a of [p,q])w.action(a,{type:'expedition',op:'land'})
 return {w,p,q,events,book:w.w.province.sites,last:t=>events.filter(e=>e.type===t).at(-1)}
}
const pass=(w,n=.4)=>{for(let i=0;i<n*10+1;i++)w.tick()}
function use(w,p,id,mark){
 const s=siteById.get(id),m=s.marks.find(m=>m.id===mark),at=markAt(s,m)
 p.travel={x:at.x+.3,y:at.y,z:at.z,yaw:0,pitch:0,steps:0};w.action(p,{type:'site',site:id,mark});pass(w)
}

test('there are forty-two odd things, all over the lake, and finding them is counted',()=>{
 const {w,p,events}=party()
 assert.equal(curios.length,42);assert.equal(curioRanks.at(-1).n,42)
 const xs=curios.map(s=>s.x);assert.ok(Math.max(...xs)-Math.min(...xs)>60000)
 for(const s of curios){assert.ok(s.small);p.travel={x:s.x,y:s.y,z:s.z,yaw:0,pitch:0,steps:0};pass(w,1.2)}
 assert.equal(p.odd.length,42)
 assert.deepEqual(events.filter(e=>e.type==='odd'&&e.rank).map(e=>e.n),curioRanks.map(r=>r.n))
 const again=events.length;p.travel={x:curios[0].x,y:curios[0].y,z:curios[0].z,yaw:0,pitch:0,steps:0};pass(w,1.2)
 assert.ok(!events.slice(again).some(e=>e.type==='odd'))
 assert.ok(!w.snap().players.some(o=>o.odd),'the list is personal')
})

test('a rope swing ends in the lake',()=>{
 for(const id of ['swing1','swing2','swing3','swing4']){
  const {w,p}=party();use(w,p,id,'rope')
  assert.ok(p.travel.swim,id);assert.ok(w.atlas.height(p.travel.x,p.travel.z)<-.6,id+' lands in deep enough water')
 }
})

test('the lure tree gives so many, and then waits for more to be lost',()=>{
 const {w,p}=party(),gold=w.w.stock.gold
 for(let i=0;i<lureTree.max+4;i++)use(w,p,'lures1','lure')
 const after=w.w.stock.gold;assert.ok(after>gold)
 use(w,p,'lures1','lure');assert.equal(w.w.stock.gold,after)
 w.w.time+=lureTree.every+1;use(w,p,'lures1','lure');assert.ok(w.w.stock.gold>after)
})

test('hot and then cold makes a person well, and only once makes a sailor of them',()=>{
 const {w,p,last}=party();p.hp=30
 use(w,p,'sauna1','stones');assert.ok(p.hot>w.w.time);assert.equal(p.hp<60,true)
 p.travel.swim=true;pass(w,1.2);assert.equal(p.hp,100);assert.equal(last('cooled').first,true)
 use(w,p,'sauna1','stones');w.w.time+=4;use(w,p,'sauna1','stones');p.travel.swim=true;pass(w,1.2);assert.equal(last('cooled').first,false)
})

test('the chess game is legal, waits for its other player, and is won once',()=>{
 const {w,p,book}=party();let board=chessBoard(0)
 for(let n=1;n<=chessGame.length*2-1;n++){const next=chessBoard(n);assert.notEqual(next,board);board=next}
 use(w,p,'chess1','board');use(w,p,'chess1','board')
 assert.equal(book.state['chess1.board'],1,'nobody has answered yet')
 for(let i=0;i<chessGame.length+2;i++){w.w.time+=260;use(w,p,'chess1','board')}
 assert.ok(p.keeps.includes('king')&&keeps.king);assert.equal(p.keeps.filter(k=>k==='king').length,1)
})

test('one at a time on the log, and the slate remembers who stood longest',()=>{
 const {w,p,q,last}=party(),s=siteById.get('birl1')
 use(w,p,'birl1','log');assert.ok(p.birl)
 use(w,q,'birl1','log');assert.ok(!q.birl)
 pass(w,12);w.action(p,{type:'off'});assert.ok(p.travel.swim);assert.ok(last('fell').t>11&&last('fell').first)
 use(w,q,'birl1','log');pass(w,4);w.action(q,{type:'off'})
 assert.deepEqual(w.w.province.slate.birl1.map(r=>r.name),['Iris','Gareth'])
 // Leaving, or falling over dead, is also falling off.
 use(w,p,'birl1','log');const far=toWorld(s,0,300);p.travel={x:far.x,y:0,z:far.z,yaw:0,pitch:0,steps:0};pass(w,1.2);assert.ok(!p.birl)
 w.action(q,{type:'off'})
})
