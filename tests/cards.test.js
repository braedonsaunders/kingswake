import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {loadAtlas} from '../server/atlas.js'
import {cards,starter,legalDeck,newMatch,play,enough,moves,totals,standing,seen,think,count,strengths} from '../shared/cards.js'
import {rivals,seatOf} from '../shared/rivals.js'
import {townAt} from '../shared/lakeside.js'
import {lore,loreKeys} from '../shared/talk.js'

const atlas=loadAtlas(),copy=v=>JSON.parse(JSON.stringify(v))
let seed=1;const rng=()=>((seed=Math.imul(seed^seed>>>15,2246822507)+1831565813|0)>>>0)/4294967296
function party(){
 const events=[],w=new World(null,e=>events.push(copy(e))),p=w.add('one','Iris'),q=w.add('two','Gareth')
 w.action(p,{type:'expedition',op:'land'});w.action(q,{type:'expedition',op:'land'})
 p.gold=100
 return {w,p,q,events}
}
// Sat across from the person in the inn of one town.
function sitAt(w,p,id){
 const port=atlas.ports.find(a=>a.id===id),town=townAt(atlas,port.landX,port.landZ),s=seatOf(town),at=town.world(s.x+.3,s.z-1.2)
 p.travel={x:at.x,y:s.y,z:at.z,yaw:0,pitch:0,steps:0}
}
const wire=e=>JSON.stringify(e)

test('there is one player in every inn, and each has a deck that the rules allow',()=>{
 assert.equal(rivals.length,atlas.ports.length)
 for(const r of rivals){
  const port=atlas.ports.find(a=>a.id===r.id);assert.ok(port,r.id)
  assert.ok(seatOf(townAt(atlas,port.landX,port.landZ)),r.id+' has no chair')
  assert.ok(r.deck.length>=20&&r.deck.length<=26,r.name)
  for(const k of new Set(r.deck))assert.ok(count(r.deck,k)<=cards[k].copies,r.name+' has too many of '+k)
  for(const k of ['hello','again'])assert.ok(r[k],r.name)
  for(const k of ['start','win','lose','good','bad','spy'])assert.ok(r[k].length,r.name)
 }
 // Everything that is not gold can be won from somebody.
 const won=new Set([...starter,...rivals.flatMap(r=>[...r.wins,...r.also])])
 for(const [id,c] of Object.entries(cards))assert.equal(won.has(id),!c.gold,id)
})

test('no card is ever lost or copied, and every game ends',()=>{
 for(let g=0;g<250;g++){
  const [a,b]=[rivals[g%18],rivals[(g*7+3)%18]],m=newMatch([a,b],rng),all=[...m.seats.flatMap(s=>[...s.hand,...s.deck])].map(k=>k.u).sort((a,b)=>a-b)
  for(let i=0;!m.over&&i<200;i++){
   const s=m.turn,list=moves(m,s)
   if(!list.length||rng()<.12)assert.ok(enough(m,s));else{const k=list[Math.floor(rng()*list.length)];assert.ok(play(m,s,k.u,k.w),k.c)}
   const now=[...m.seats.flatMap(s=>[...s.hand,...s.deck,...s.pile]),...m.board.flat(2)].map(k=>k.u).sort((a,b)=>a-b)
   assert.deepEqual(now,all)
   for(const side of [0,1])for(const w of [0,1,2])assert.ok(strengths(m,side,w).every(v=>v>0))
  }
  assert.ok(m.over);assert.ok(m.days.length>=2&&m.days.length<=3)
 }
})

test('nobody can see the other hand',()=>{
 const m=newMatch([rivals[0],rivals[5]],rng)
 for(const side of [0,1]){
  const v=seen(m,side)
  assert.equal(v.seats[1-side].hand,undefined);assert.equal(v.seats[1-side].n,9)
  const text=wire(v);for(const k of m.seats[1-side].hand)assert.ok(!text.includes('"u":'+k.u+','),'a card shows')
 }
})

test('an evening in Still Water: cards to keep, a stake, a prize, and no way to cheat',()=>{
 const {w,p,events}=party()
 w.action(p,{type:'cards',op:'sit',rival:'west'})
 assert.equal(w.tables?.size||0,0,'from across the lake')
 sitAt(w,p,'west')
 for(const bad of [{op:'sit'},{op:'sit',rival:{}},{op:'sit',rival:'bell'},{op:'play',u:1,w:1},{op:'enough'},{op:'deck',deck:['lady']},{op:'deck',deck:Array(22).fill('steamer')},{op:'deck',deck:Array(5000).fill('pike')},{op:'zzz'},{}])w.action(p,{type:'cards',...bad})
 assert.equal(w.tables?.size||0,0);assert.ok(legalDeck(p.deck,p.cards))
 w.action(p,{type:'cards',op:'sit',rival:'west'})
 const t=w.tables.get(p.id);assert.ok(t);assert.equal(p.gold,98);assert.equal(p.cards.length,starter.length)
 w.action(p,{type:'cards',op:'sit',rival:'west'});assert.equal(p.gold,98,'one game at a time')
 // Out of turn, out of range and out of somebody else's hand.
 t.m.turn=0
 const foe=t.m.seats[1].hand[0].u;w.action(p,{type:'cards',op:'play',u:foe,w:0});w.action(p,{type:'cards',op:'play',u:1.5,w:0});w.action(p,{type:'cards',op:'play',u:t.m.seats[0].hand[0].u,w:9})
 assert.equal(t.m.serial,0)
 for(let i=0;i<9000&&!t.m.over;i++){
  if(t.m.turn===0){const a=think(t.m,0,.6,rng,12);w.action(p,{type:'cards',...(a?{op:'play',u:a.u,w:a.w}:{op:'enough'})})}
  w.tick()
 }
 assert.ok(t.m.over);assert.equal(w.tables.size,0)
 const last=events.filter(e=>e.type==='cards').at(-1).t
 assert.ok(last.end);assert.equal(last.end.won,t.m.over.who===0)
 assert.ok(!wire(w.snap()).includes('"beat"'),'nobody else is sent your cards')
})

test('beating somebody gives their card once, and money only now and then',()=>{
 const {w,p,events}=party();sitAt(w,p,'bell')
 const win=()=>{w.action(p,{type:'cards',op:'sit',rival:'bell'});const t=w.tables.get(p.id);t.m.over={who:0};t.m.turn=0;t.m.seats[1].out=true;const s=t.m.seats[0];t.m.over=null;s.won=1;t.m.board[0]=[[{u:900,c:'pike',age:0,from:0}],[{u:901,c:'ferry',age:0,from:0}],[]];w.action(p,{type:'cards',op:'enough'})}
 win();assert.deepEqual(p.beat,['bell']);assert.equal(count(p.cards,'muskie'),2);assert.equal(p.gold,125)
 const n=p.cards.length
 win();assert.equal(p.gold,125);assert.equal(p.cards.length,n);assert.equal(p.beat.length,1)
 w.w.time+=700;sitAt(w,p,'bell');win();assert.equal(p.gold,150);assert.equal(p.cards.length,n+1)
 // The last title pays both parts of the old prize into the same purse.
 p.beat=rivals.filter(r=>r.id!=='bell').slice(0,17).map(r=>r.id)
 w.w.time+=700;sitAt(w,p,'bell')
 const before=p.gold
 win()
 const {end}=events.filter(e=>e.type==='cards').at(-1).t
 assert.equal(end.rank,'Master of Three Waters')
 assert.equal(end.gold,25+200+60)
 assert.equal(p.gold-before,end.gold)
})

test('walking off, dying and going home all end the game',()=>{
 const {w,p}=party()
 for(const go of [()=>{p.travel.x+=30},()=>{p.hp=0}]){
  p.hp=100;sitAt(w,p,'oak');w.action(p,{type:'cards',op:'sit',rival:'oak'});assert.equal(w.tables.size,1)
  go();w.tick();assert.equal(w.tables.size,0)
 }
 p.hp=100;sitAt(w,p,'oak');w.action(p,{type:'cards',op:'sit',rival:'oak'});w.remove(p);w.tick();assert.equal(w.tables.size,0)
})

test('two friends can play each other wherever they are',()=>{
 const {w,p,q,events}=party()
 w.action(q,{type:'cards',op:'accept'});assert.equal(w.tables?.size||0,0)
 w.action(p,{type:'cards',op:'ask',to:p.id});w.action(p,{type:'cards',op:'ask',to:'nobody'});w.action(p,{type:'cards',op:'ask',to:q.id})
 assert.ok(events.some(e=>e.type==='cardsAsk'&&e.only===q.id&&e.name==='Iris'))
 w.action(q,{type:'cards',op:'accept'});assert.equal(w.tables.size,2);assert.equal(w.tables.get(p.id),w.tables.get(q.id))
 const t=w.tables.get(p.id)
 for(let i=0;i<200&&!t.m.over;i++){const side=t.m.turn,who=side?q:p,a=think(t.m,side,1,rng,6);w.action(who,{type:'cards',...(a?{op:'play',u:a.u,w:a.w}:{op:'enough'})})}
 assert.ok(t.m.over);assert.equal(w.tables.size,0)
 const ends=[p.id,q.id].map(id=>events.filter(e=>e.type==='cards'&&e.only===id).at(-1).t)
 assert.ok(ends.every(e=>e.over));assert.notEqual(ends[0].me,ends[1].me)
})

test('old saves have no cards, and that is fine',()=>{
 const {w}=party(),save=copy(w.save())
 assert.ok(['cards','deck','beat'].every(k=>loreKeys.includes(k)))
 const again=new World(save),p=again.add('one','Iris');delete p.cards
 const back=new World(copy(again.save())).add('one','Iris')
 assert.deepEqual(back.cards||[],[]);assert.ok(lore(back))
})

test('a good player beats a poor one more often than not',()=>{
 let n=0;const games=24
 for(let g=0;g<games;g++){
  const m=newMatch([{id:'a',name:'a',deck:rivals[8].deck},{id:'b',name:'b',deck:rivals[8].deck}],rng),good=g%2
  while(!m.over){const s=m.turn,a=think(m,s,s===good?1:0,rng,24);a?play(m,s,a.u,a.w):enough(m,s)}
  n+=m.over.who===good?1:m.over.who===2?.5:0
 }
 assert.ok(n>games*.5,n+' of '+games)
 assert.ok(totals&&standing)
})
