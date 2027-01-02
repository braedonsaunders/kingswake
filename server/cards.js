import {give as credit,pay as debit} from './goods.js'
import {cardWon} from './holds.js'
import {cards,starter,legalDeck,newMatch,play,enough,concede,seen,think,count,deckMin,deckMax} from '../shared/cards.js'
import {rivalAt,seatOf,standings} from '../shared/rivals.js'
import {townAt} from '../shared/lakeside.js'
import {tell} from './places.js'
const {random,floor,hypot}=Math
const pick=l=>l[floor(random()*l.length)]
const tables=world=>world.tables??=new Map()

function ownCards(p){
 if(!p.cards.length){p.cards=[...starter];p.deck=[...starter]}
 if(!legalDeck(p.deck,p.cards)){
  // A deck from somewhere that no longer exists. Deal the first cards that make one.
  const deck=[];for(const id of p.cards)if(cards[id]&&deck.length<deckMin+4&&count(deck,id)<cards[id].copies)deck.push(id)
  p.deck=deck
 }
}
// What the people of the lake would have given you, had there been cards then.
const due=[['wilson',p=>p.tales.includes('bowstone')],['amery',p=>p.tales.includes('relieved')],['sturgeon',p=>p.keeps.includes('scute')],['ferryman',(p,b)=>b.open['ferrymen.called']||p.keeps.includes('fare')],['lady',(p,b)=>b.open['nightglass.light']]]
const settle=(world,p)=>{for(const [id,test] of due)if(test(p,world.w.province.sites))giveCard(world,p,id)}
// Hand somebody a card. It goes in the deck as well, if there is room for it.
export function giveCard(world,p,id,quiet=false){
 if(!cards[id])return false
 ownCards(p)
 if(count(p.cards,id)>=cards[id].copies)return false
 p.cards.push(id);if(p.deck.length<deckMax)p.deck.push(id)
 if(!quiet)world.emit({type:'card',only:p.id,id})
 return true
}
const player=(world,id)=>world.active.get(id)
const name=(world,t,side)=>t.ids[side]===null?t.mess?'Deckhand':rivalAt(t.rival).name:player(world,t.ids[side])?.name||'Somebody'
function show(world,t,extra){
 for(const side of [0,1]){
  const id=t.ids[side];if(id===null)continue
  world.emit({type:'cards',only:id,t:{...seen(t.m,side),rival:t.rival,mess:t.mess,stake:t.stake,say:t.say,...(extra?.[side]&&{end:extra[side]})}})
 }
}
function speak(t,kind,chance=1){
 const lines=t.rival&&rivalAt(t.rival)[kind]
 if(lines&&random()<chance)t.say={n:(t.say?.n||0)+1,text:pick(lines),kind}
}
function finish(world,t){
 const {w}=world,{over}=t.m,ends=[null,null]
 for(const id of t.ids)if(id!==null)tables(world).delete(id)
 for(const side of [0,1]){
  const id=t.ids[side],p=id!==null&&player(world,id)
  if(!p)continue
  if(t.mess){
   const q=world.helms.get(id)?.deck
   if(q?.place===t.mess)delete q.place
  }
  const won=over.who===side,end=ends[side]={won,draw:over.who===2,left:!!over.left,prize:[],gold:0}
  if(!t.rival)continue
  const wedge=p.jobs?.open?.['red.widow']
  if(t.rival==='elm'&&wedge?.s===0&&!over.left){wedge.played=true;p.jobs.rev++}
  const r=rivalAt(t.rival)
  if(end.draw){credit(p,{gold:t.stake});continue}
  if(!won)continue
  end.gold=t.stake;credit(p,{gold:t.stake*2});cardWon(world,p)
  world.cool.set('bet'+p.id+r.id,w.time+600)
  if(!p.beat.includes(r.id)){
   p.beat.push(r.id)
   for(const k of r.wins)if(giveCard(world,p,k,true))end.prize.push(k)
   const rank=standings.find(s=>s.n===p.beat.length)
   if(rank){
    end.rank=rank.title
    if(rank.n>1)p.honor=rank.title
    const gold=(rank.gold||0)+(p.ship?rank.marks||0:0)
    if(gold&&credit(p,{gold}))end.gold+=gold
   }
   world.msg(p.name+' beat '+r.name+' at Three Waters','success')
  }else if(t.stake){
   const k=[...r.wins,...r.also].find(k=>count(p.cards,k)<cards[k].copies)
   if(k&&giveCard(world,p,k,true))end.prize.push(k)
  }
  tell(world,p)
 }
 if(t.rival)speak(t,over.left?'win':over.who===1?'win':over.who===0?'lose':'good')
 show(world,t,ends)
}
// Somebody has moved. Tell both sides of the table, and see what the other one thinks.
function moved(world,t,side){
 const {m}=t
 if(t.rival&&!m.over){
  const a=m.acts
  if(side===0){
   if(a.some(x=>x.k==='play'&&x.by===0&&x.side===1))speak(t,'spy',.8)
   else if(a.some(x=>x.side===1&&['eat','burn','pan','move'].includes(x.k)||x.k==='steal')||a.some(x=>x.k==='foul'&&m.board[1][x.w].length>1))speak(t,'bad',.7)
  }else if(a.some(x=>x.k==='turn'||x.k==='eat'||x.k==='play'&&(cards[x.c].w>6||cards[x.c].does)))speak(t,'good',.3)
 }
 // Long enough to see what was played before the answer to it.
 t.next=world.w.time+1.5+random()*.9+m.acts.filter(x=>!['draw','play'].includes(x.k)).length*.45+(m.acts.some(x=>x.k==='day')?3.4:0)
 if(m.over)finish(world,t);else show(world,t)
}
export const atTable=(world,p)=>tables(world).get(p.id)
function seatNear(world,p,id){
 const q=p.travel;if(!q||p.flight)return null
 const town=townAt(world.atlas,q.x,q.z);if(!town||town.port.id!==id)return null
 const s=seatOf(town),at=town.local(q.x,q.z),l=town.lots.find(l=>l.room)
 if(!l||Math.abs(at.x-l.x)>l.w/2||Math.abs(at.z-l.z)>l.d/2+.3)return null
 return s&&hypot(at.x-s.x,at.z-s.z)<3.4&&Math.abs(q.y-s.y)<2?s:null
}
function begin(world,t,decks){
 const names=[0,1].map(i=>name(world,t,i))
 t.m=newMatch(decks.map((deck,i)=>({id:t.ids[i]??t.rival,name:names[i],deck})));t.next=world.w.time+4.2
 for(const id of t.ids)if(id!==null)tables(world).set(id,t)
 speak(t,'start');show(world,t)
}
// Shipboard play has no stakes, town rivals, new cards or standings.
export function dealBelow(world,p,q){
 ownCards(p)
 begin(world,{ids:[p.id,null],mess:q.place,stake:0},[p.deck,starter])
}
export function cardAction(world,p,a){
 const {w}=world,t=atTable(world,p),fail=text=>world.msg(text,'',p.id)
 ownCards(p);settle(world,p)
 if(a.op==='deck'){
  if(t||!Array.isArray(a.deck)||a.deck.length>deckMax||!legalDeck(a.deck,p.cards))return
  p.deck=[...a.deck];return tell(world,p)
 }
 if(a.op==='sit'){
  const r=typeof a.rival==='string'&&rivalAt(a.rival)
  if(t||!r||p.hp<=0||!seatNear(world,p,r.id))return
  const paid=world.cool.get('bet'+p.id+r.id)>w.time||p.gold<r.stake?0:r.stake
  debit(p,{gold:paid});tell(world,p)
  return begin(world,{ids:[p.id,null],rival:r.id,stake:paid},[p.deck,r.deck])
 }
 if(a.op==='ask'){
  const q=Number.isInteger(a.to)&&player(world,a.to)
  if(t||!q||q===p||world.cool.get('ask'+p.id)>w.time)return
  if(atTable(world,q))return fail(q.name+' is already at a table')
  world.cool.set('ask'+p.id,w.time+4)
  ;(world.asks??=new Map()).set(q.id,{from:p.id,at:w.time})
  world.emit({type:'cardsAsk',only:q.id,from:p.id,name:p.name})
  return fail('You ask '+q.name+' for a game')
 }
 if(a.op==='accept'||a.op==='decline'){
  const ask=world.asks?.get(p.id),q=ask&&player(world,ask.from)
  world.asks?.delete(p.id)
  if(!q||w.time-ask.at>90)return
  if(a.op==='decline')return world.msg(p.name+' would rather not','',q.id)
  if(t||atTable(world,q))return
  ownCards(q)
  return begin(world,{ids:[q.id,p.id],rival:null,stake:0},[q.deck,p.deck])
 }
 if(!t)return
 const side=t.ids.indexOf(p.id)
 if(a.op==='leave'){concede(t.m,side);return finish(world,t)}
 if(a.op==='enough'?enough(t.m,side):a.op==='play'&&Number.isInteger(a.u)&&Number.isInteger(a.w)&&play(t.m,side,a.u,a.w))moved(world,t,side)
}
export function tickCards(world){
 if(!world.tables?.size)return
 for(const t of new Set(world.tables.values())){
  // Nobody is held to a game that they have had to run away from.
  const gone=t.ids.findIndex(id=>id!==null&&(!player(world,id)||player(world,id).hp<=0||t.mess&&world.helms.get(id)?.deck?.place!==t.mess||t.rival&&!seatNear(world,player(world,id),t.rival)))
  if(gone>=0){concede(t.m,gone);finish(world,t);continue}
  if(!t.rival&&!t.mess||t.m.turn!==1||world.w.time<t.next)continue
  const a=think(t.m,1,t.mess?.41:rivalAt(t.rival).nerve)
  if(a?play(t.m,1,a.u,a.w):enough(t.m,1))moved(world,t,1)
  else{enough(t.m,1);moved(world,t,1)}
 }
}
