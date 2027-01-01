// Three Waters. Two people, one lake, and one hand of cards to last three
// days. Whoever holds more of the water at sundown takes the day. The rules
// live here, and nothing in this file knows about pictures or players.
export const waters=['The Shallows','The Narrows','The Deep']
const {max,min,floor,round}=Math,any=[0,1,2]
// w strength · at the waters it may go in · k boat, beast, folk or turn (played
// and gone) · does what it does · gold cannot be hurt, helped or moved.
export const cards={
 rowboat:{n:'Rowboat, Freshly Painted',w:4,at:[0],k:'boat',say:'Do not lean on it.'},
 plug:{n:'Launched Without the Plug',w:9,at:[0,1],k:'boat',does:'sink',rule:'Loses 2 each time you play another card.',say:'It was going so well.'},
 dock:{n:'The Dock That Walked',w:6,at:[0],k:'boat',say:'The ice came in, and the dock went out.'},
 pike:{n:'Pike, in the Weeds',w:5,at:[0],k:'beast',say:'That was not a stick.'},
 turtle:{n:'Snapping Turtle',w:4,at:[0],k:'beast',does:'firm',rule:'Cannot be eaten, blown or towed away.',say:'It will let go when it thunders.'},
 skunk:{n:'Three Skunks, Single File',w:3,at:[0],k:'beast',does:'file',copies:3,rule:'The other skunks come out of your hand and deck, and join it.',say:'Nobody has ever overtaken them.'},
 heron:{n:'Heron, Pretending to be a Post',w:5,at:[0],k:'beast',say:'It has been doing it since breakfast.'},
 canoe:{n:'Voyageur Canoe',w:3,at:[1],k:'boat',does:'flock',copies:3,rule:'+3 for each other canoe of yours in the same water.',say:'You can hear them before you can see them.'},
 ferry:{n:'Ferry, Rope and All',w:5,at:[1],k:'boat',say:'It has only ever been to the one place.'},
 cribs:{n:'Boathouse on its Boxes',w:6,at:[1],k:'boat',does:'firm',rule:'Cannot be eaten, blown or towed away.',say:'There are forty tons of stone under that, and one canoe in it.'},
 pilot:{n:'The Pilot',w:4,at:[1,2],k:'folk',does:'clear',rule:'Clears foul weather from this water.',say:'“Left,” she says. “No. The other left.”'},
 toll:{n:'The Toll Collector',w:4,at:[1],k:'folk',does:'spy',rule:'Goes to the other side of the table. You draw 2 cards.',say:'He is on everybody’s side for about a minute.'},
 goose:{n:'A Goose',w:6,at:[0],k:'beast',does:'spy',rule:'Goes to the other side of the table. You draw 2 cards.',say:'It goes where it likes. You are glad that it has gone.'},
 thief:{n:'Pickpocket',w:2,at:[0,1],k:'folk',does:'steal',rule:'Takes one card from the other hand. Nobody sees it again.',say:'He waved. Then you waved. Then you checked.'},
 sloop:{n:'Lake Sloop',w:6,at:[2],k:'boat',say:'She was built for the sea by somebody who had never seen it.'},
 steamer:{n:'The Night Galley',w:8,at:[2],k:'boat',copies:1,say:'All of her lamps are lit.'},
 barge:{n:'Barge of Timber',w:7,at:[2],k:'boat',copies:1,say:'It will stop. It has not said when.'},
 muskie:{n:'The Muskie Nobody Believes',w:1,at:[1,2],k:'beast',does:'tale',rule:'Grows by 1 each time you play another card.',say:'It was this long. It was <i>this</i> long.'},
 lost:{n:'Empty Boat, Going Round',w:6,at:any,k:'boat',does:'circle',copies:1,rule:'Moves on to the next water each time you play another card.',say:'It will stop when it runs out of whatever it is running on.'},
 moose:{n:'Moose, Swimming',w:5,at:any,k:'beast',say:'It is not lost. It is going over there.'},
 loon:{n:'Loon',w:3,at:any,k:'beast',does:'flock',copies:3,rule:'+3 for each other loon of yours in the same water.',say:'One of them says something. The others have to answer.'},
 bear:{n:'The Problem Bear',w:4,at:[0,1],k:'beast',does:'eat',copies:1,rule:'Eats the strongest card facing it.',say:'It ate the seat out of a wagon. Only the seat.'},
 fiddle:{n:'The Fiddler',w:1,at:any,k:'folk',does:'fiddle',copies:1,rule:'Doubles your other cards in this water.',say:'There are eleven boats anchored off the point, and nobody is fishing.'},
 cook:{n:'The Camp Cook',w:2,at:any,k:'folk',does:'cook',rule:'+2 to each of your other cards in this water.',say:'There is always enough. It is always the same.'},
 friend:{n:'A Friend with a Rope',w:2,at:any,k:'folk',does:'save',copies:1,rule:'Brings back the strongest boat or beast that you have lost.',say:'He did not ask what happened. He never does.'},
 balloon:{n:'A Balloon, for Some Reason',w:4,at:any,k:'boat',does:'stay',copies:1,rule:'Still there the next day.',say:'“It is perfectly safe,” says the man in it.'},
 scout:{n:'The Lookout',w:3,at:[1,2],k:'folk',does:'draw',rule:'You draw 1 card.',say:'“There is something out there,” she says, happily.'},
 // Gold.
 wilson:{n:'Wilson',w:3,at:any,k:'folk',gold:true,does:'anchor',rule:'Nothing of yours in this water can be eaten, blown or moved.',say:'He is a rock. He has been in the bow for years.'},
 ferryman:{n:'The Ferryman',w:10,at:[1],k:'folk',gold:true,say:'Both of him.'},
 sturgeon:{n:'The Oldest Sturgeon',w:9,at:[2],k:'beast',gold:true,say:'She remembers the ice.'},
 amery:{n:'Captain Amery, Still on Watch',w:7,at:[0,1],k:'folk',gold:true,say:'Nobody has told him.'},
 lady:{n:'The Lady of the Glass',w:8,at:any,k:'folk',gold:true,does:'draw',rule:'You draw 1 card.',say:'She has seen how this ends. She would like to watch it anyway.'},
 odile:{n:'Odile, with the Pan',w:6,at:[0,1],k:'folk',gold:true,does:'pan',rule:'Sends every bear in this water home.',say:'You hear the pan first.'},
 // Played, and gone.
 flies:{n:'Black Flies',at:[0],k:'turn',does:'foul',rule:'Every card in the Shallows counts as 1 today.',say:'Late May. You were warned.'},
 fog:{n:'White Fog',at:[1],k:'turn',does:'foul',rule:'Every card in the Narrows counts as 1 today.',say:'It came down the lake like a wall, and sat there for a week.'},
 swell:{n:'Six Foot Swells',at:[2],k:'turn',does:'foul',rule:'Every card in the Deep counts as 1 today.',say:'Fifteen minutes ago it was glass.'},
 calm:{n:'Calm as Glass',at:any,k:'turn',does:'calm',rule:'Clears all foul weather and all ice.',say:'You could hear somebody cough across Callander Bay.'},
 wind:{n:'North Wind',at:any,k:'turn',does:'blow',rule:'Blows the strongest card facing you on to the next water.',say:'Hold on to your hat. No. Too late.'},
 ice:{n:'Booming Ice',at:any,k:'turn',does:'ice',copies:1,rule:'Nobody can play in this water again today.',say:'It is only the lake, talking. Do not walk on it.'},
 rope:{n:'Tow Rope',at:any,k:'turn',does:'tow',rule:'Takes your strongest card in this water back into your hand.',say:'You owe him one. You owe him nine.'},
 lightning:{n:'Lightning on the Water',at:any,k:'turn',does:'burn',copies:1,rule:'Destroys the strongest cards in this water, on both sides.',say:'It does not much mind which boat.'}
}
for(const [id,c] of Object.entries(cards)){c.id=id;c.copies??=c.gold?1:2}
const handSize=9
export const deckMin=20,deckMax=26
export const starter=['rowboat','rowboat','dock','pike','pike','turtle','heron','canoe','canoe','canoe','ferry','ferry','pilot','scout','sloop','sloop','barge','moose','moose','cook','goose','fog','calm','wind']
export const count=(list,id)=>list.reduce((n,k)=>n+(k===id),0)
export const legalDeck=(deck,own)=>Array.isArray(deck)&&deck.length>=deckMin&&deck.length<=deckMax&&deck.every(id=>cards[id])&&[...new Set(deck)].every(id=>count(deck,id)<=min(cards[id].copies,count(own,id)))
const shuffle=(list,rng)=>{for(let i=list.length;i>1;){const j=floor(rng()*i--);[list[i],list[j]]=[list[j],list[i]]}return list}

export function newMatch(seats,rng=Math.random){
 let u=0
 const m={seats:seats.map(s=>{const deck=shuffle(s.deck.map(c=>({u:++u,c})),rng);return {id:s.id,name:s.name,hand:deck.splice(0,handSize),deck,pile:[],out:false,won:0}}),board:[[[],[],[]],[[],[],[]]],foul:[0,0,0],ice:[0,0,0],turn:rng()<.5?0:1,day:1,over:null,serial:0,acts:[],days:[]}
 return m
}
// What every card on one side of one water is worth, as it lies.
export function strengths(m,side,w){
 const row=m.board[side][w],fiddle=row.some(q=>cards[q.c].does==='fiddle'),cooks=count(row.map(q=>cards[q.c].does),'cook')
 return row.map(q=>{
  const c=cards[q.c]
  if(c.gold)return c.w
  let v=c.does==='sink'?max(1,c.w-2*q.age):c.does==='tale'?c.w+q.age:c.w
  if(c.does==='flock')v+=3*(count(row.map(k=>k.c),q.c)-1)
  if(m.foul[w])v=1
  v+=2*(cooks-(c.does==='cook'))
  return fiddle&&c.does!=='fiddle'?v*2:v
 })
}
const power=(m,side,w)=>strengths(m,side,w).reduce((a,b)=>a+b,0)
export const totals=m=>[0,1].map(s=>any.map(w=>power(m,s,w)))
// Who has the day, if the sun went down now: 0, 1, or 2 for nobody.
export function standing(m){
 const t=totals(m);let a=0,b=0
 for(const w of any){if(t[0][w]>t[1][w])a++;if(t[1][w]>t[0][w])b++}
 if(a!==b)return a>b?0:1
 const sum=t.map(r=>r[0]+r[1]+r[2]);return sum[0]===sum[1]?2:sum[0]>sum[1]?0:1
}
const held=(m,side,w)=>m.board[side][w].some(q=>cards[q.c].does==='anchor')
const loose=(m,side,w,q)=>{const c=cards[q.c];return !c.gold&&c.does!=='firm'&&!held(m,side,w)}
function strongest(m,side,w,ok=()=>true){
 const s=strengths(m,side,w);let best=null,v=-1
 m.board[side][w].forEach((q,i)=>{if(loose(m,side,w,q)&&ok(q)&&s[i]>v){v=s[i];best=q}})
 return best&&{q:best,v}
}
const take=(row,q)=>row.splice(row.indexOf(q),1)[0]
export const canPlay=(m,side,q,w)=>!!q&&!m.over&&m.turn===side&&!m.seats[side].out&&cards[q.c].at.includes(w)&&!(m.ice[w]&&cards[q.c].does!=='calm')&&
 !(cards[q.c].does==='tow'&&!strongest(m,side,w))&&!(cards[q.c].does==='blow'&&!strongest(m,1-side,w))
export function moves(m,side){
 const out=[];for(const q of m.seats[side].hand){let all=false;for(const w of cards[q.c].at)if(canPlay(m,side,q,w)){if(cards[q.c].does==='calm'){if(all)continue;all=true}out.push({u:q.u,c:q.c,w})}}
 return out
}
const draw=(m,side,n)=>{const s=m.seats[side],got=s.deck.splice(0,n);s.hand.push(...got);if(got.length)m.acts.push({k:'draw',side,n:got.length,u:got.map(q=>q.u)})}
function lose(m,side,w,q,k){take(m.board[side][w],q);m.seats[q.from??side].pile.push({u:q.u,c:q.c});m.acts.push({k,side,w,u:q.u,c:q.c})}
function land(m,side,w,q){m.board[side][w].push(q)}
// Play a card into a water. Returns false when the rules forbid it.
export function play(m,side,u,w){
 const s=m.seats[side],q=s.hand.find(q=>q.u===u)
 if(!canPlay(m,side,q,w))return false
 m.acts=[];m.serial++
 const c=cards[q.c],foe=1-side
 take(s.hand,q)
 // Everything already on the water gets on with what it was doing.
 for(const x of any)for(const k of m.board[side][x])k.age++
 const going=[];for(const x of any)for(const k of m.board[side][x])if(cards[k.c].does==='circle'&&!held(m,side,x))going.push([x,k])
 for(const [x,k] of going){take(m.board[side][x],k);land(m,side,(x+1)%3,k);m.acts.push({k:'move',side,w:(x+1)%3,u:k.u,c:k.c})}
 if(c.k==='turn'){
  m.acts.unshift({k:'turn',side,w,u:q.u,c:q.c});s.pile.push(q)
  if(c.does==='foul'){m.foul[w]=1;m.acts.push({k:'foul',w})}
  if(c.does==='calm'){m.foul=[0,0,0];m.ice=[0,0,0];m.acts.push({k:'calm'})}
  if(c.does==='ice'){m.ice[w]=1;m.acts.push({k:'ice',w})}
  if(c.does==='blow'){const b=strongest(m,foe,w);if(b){take(m.board[foe][w],b.q);land(m,foe,(w+1)%3,b.q);m.acts.push({k:'move',side:foe,w:(w+1)%3,u:b.q.u,c:b.q.c})}}
  if(c.does==='tow'){const b=strongest(m,side,w);if(b){take(m.board[side][w],b.q);s.hand.push({u:b.q.u,c:b.q.c});m.acts.push({k:'back',side,u:b.q.u,c:b.q.c})}}
  if(c.does==='burn'){
   const all=[0,1].map(f=>[f,strongest(m,f,w)]).filter(a=>a[1]),v=max(-1,...all.map(a=>a[1].v))
   for(const f of [0,1]){const st=strengths(m,f,w),hit=m.board[f][w].filter((k,i)=>st[i]===v&&loose(m,f,w,k));for(const k of hit)lose(m,f,w,k,'burn')}
  }
 }else{
  const at=c.does==='spy'?foe:side
  land(m,at,w,{u:q.u,c:q.c,age:0,from:side});m.acts.unshift({k:'play',side:at,by:side,w,u:q.u,c:q.c})
  if(c.does==='spy')draw(m,side,2)
  if(c.does==='draw')draw(m,side,1)
  if(c.does==='clear'&&m.foul[w]){m.foul[w]=0;m.acts.push({k:'calm',w})}
  if(c.does==='eat'){const b=strongest(m,foe,w);if(b)lose(m,foe,w,b.q,'eat')}
  if(c.does==='pan')for(const f of [0,1])for(const k of m.board[f][w].filter(k=>k.c==='bear'))lose(m,f,w,k,'pan')
  if(c.does==='file')for(const from of [s.hand,s.deck])for(const k of from.filter(k=>k.c===q.c)){take(from,k);land(m,side,w,{u:k.u,c:k.c,age:0,from:side});m.acts.push({k:'join',side,w,u:k.u,c:k.c})}
  if(c.does==='steal'){const h=m.seats[foe].hand;if(h.length){const k=h.splice((m.serial*7+u*13)%h.length,1)[0];m.seats[foe].pile.push(k);m.acts.push({k:'steal',side,u:k.u,c:k.c})}}
  if(c.does==='save'){const best=s.pile.filter(k=>cards[k.c].k!=='turn'&&cards[k.c].k!=='folk'&&!cards[k.c].gold).sort((a,b)=>cards[b.c].w-cards[a.c].w)[0]
   if(best){const x=cards[best.c].at.includes(w)?w:cards[best.c].at.find(x=>!m.ice[x]);if(x!==undefined&&!(m.ice[x]&&x!==w)){take(s.pile,best);land(m,side,x,{u:best.u,c:best.c,age:0,from:side});m.acts.push({k:'join',side,w:x,u:best.u,c:best.c})}}}
 }
 if(!s.hand.length)s.out=true
 pass(m,side)
 return true
}
export function enough(m,side){
 if(m.over||m.turn!==side||m.seats[side].out)return false
 m.acts=[{k:'out',side}];m.serial++;m.seats[side].out=true;pass(m,side)
 return true
}
function pass(m,side){
 if(!m.seats[1-side].out)m.turn=1-side
 else if(m.seats[side].out)sundown(m)
}
function sundown(m){
 const who=standing(m),t=totals(m)
 m.days.push({who,t})
 // The table as it lay when the light went, for anybody who is still looking at it.
 m.acts.push({k:'day',who,t,day:m.day,foul:[...m.foul],ice:[...m.ice],board:m.board.map(r=>r.map(l=>l.map(q=>({...q}))))})
 for(const s of [0,1])if(who===s||who===2)m.seats[s].won++
 for(const side of [0,1])for(const w of any){
  const stay=[];for(const q of m.board[side][w])if(cards[q.c].does==='stay'&&!q.stayed)stay.push({...q,stayed:true});else m.seats[q.from??side].pile.push({u:q.u,c:q.c})
  m.board[side][w]=stay
 }
 m.foul=[0,0,0];m.ice=[0,0,0]
 const [a,b]=m.seats
 if(a.won>=2||b.won>=2||m.day===3){m.over={who:a.won===b.won?2:a.won>b.won?0:1};return}
 m.day++
 for(const s of [0,1]){draw(m,s,m.day===2?2:1);m.seats[s].out=!m.seats[s].hand.length}
 // Whoever took the day has to go first the next morning.
 m.turn=who===2?1-m.turn:who
 if(m.seats[m.turn].out)m.turn=1-m.turn
 if(m.seats[0].out&&m.seats[1].out)sundown(m)
}
export function concede(m,side){if(!m.over){m.serial++;m.acts=[{k:'left',side}];m.over={who:1-side,left:true}}}
// What one of the two is allowed to see.
export const seen=(m,side)=>({
 me:side,serial:m.serial,turn:m.turn,day:m.day,over:m.over,foul:m.foul,ice:m.ice,days:m.days,board:m.board.map(r=>r.map(l=>l.map(({u,c,age,from})=>({u,c,age,from})))),
 seats:m.seats.map((s,i)=>({id:s.id,name:s.name,won:s.won,out:s.out,n:s.hand.length,deck:s.deck.length,pile:s.pile.map(q=>q.c),hand:i===side?s.hand:undefined})),
 acts:m.acts.map(a=>a.k==='draw'&&a.side!==side||a.k==='steal'&&a.side!==side?{...a,u:undefined,c:a.k==='steal'?a.c:undefined}:a)
})

// Somebody across the table. nerve 0 to 1: how often they see the best of it.
const copy=m=>({...m,seats:m.seats.map(s=>({...s,hand:[...s.hand],deck:[...s.deck],pile:[...s.pile]})),board:m.board.map(r=>r.map(l=>l.map(q=>({...q})))),foul:[...m.foul],ice:[...m.ice],days:[...m.days],acts:[]})
const worth=c=>c.k==='turn'?4.2:(c.gold?1.5:0)+c.w*.62+({spy:9,fiddle:4,file:3,flock:2.4,cook:2,eat:4,save:3,draw:3,steal:3.5,anchor:2,stay:1.5,tale:2.5,circle:-.5,sink:-1.6}[c.does]||0)
const lead=(m,side)=>{const t=totals(m);let s=0;for(const w of any){const d=t[side][w]-t[1-side][w];s+=5*Math.tanh(d/4)+.12*d}return s+(standing(m)===side?4:standing(m)===2?0:-4)}
// A quick, careless game from here to the end, to see how it tends to go.
function careless(m,rng){
 let g=0
 while(!m.over&&g++<70){
  const s=m.turn,me=m.seats[s],foe=m.seats[1-s],now=standing(m),wins=now===s
  if(foe.out&&wins){enough(m,s);continue}
  const last=foe.won===1&&me.won===1||m.day===3
  if(!last&&!foe.out&&rng()<(wins?.2:.05)+(me.hand.length<5?.12:0)){enough(m,s);continue}
  if(foe.out&&!last&&foe.won===0&&rng()<.25){enough(m,s);continue}
  const list=moves(m,s);if(!list.length){enough(m,s);continue}
  // The better of two cards picked blind.
  const a=list[floor(rng()*list.length)],b=list[floor(rng()*list.length)],v=k=>{const c=cards[k.c];return c.does==='spy'?9:c.k==='turn'?(m.board[1-s][k.w].length*2+1):(c.w*(m.foul[k.w]&&!c.gold?.2:1))+(rng()*2)}
  const k=v(a)>v(b)?a:b
  play(m,s,k.u,k.w)
 }
 return m.over
}
// They do not get to look at the other hand. They guess at it.
function guess(m,side,rng){
 const n=copy(m),foe=n.seats[1-side],mine=n.seats[side],all=shuffle([...foe.hand,...foe.deck],rng)
 foe.hand=all.splice(0,foe.hand.length);foe.deck=all;shuffle(mine.deck,rng)
 return n
}
export function think(m,side,nerve=1,rng=Math.random,games=60){
 const list=moves(m,side)
 if(!list.length)return null
 const foe=m.seats[1-side],now=standing(m)
 if(foe.out&&now===side)return null
 const tried=list.map(a=>{const n=copy(m),before=lead(n,side);play(n,side,a.u,a.w);const c=cards[a.c],end=n.day!==m.day||n.over
  return {...a,v:(end?(n.days.at(-1).who===side?14:-10):lead(n,side))-before-worth(c)*.4+(c.does==='spy'?6:0)}}).sort((a,b)=>b.v-a.v)
 // Every way of playing the first few cards that look any good, and stopping.
 const picks=[...tried.slice(0,3+round(3*nerve)),null].map(a=>({a,s:0,n:0})),rounds=max(3,round(games*(.12+.88*nerve*nerve)))
 for(let i=0;i<rounds;i++)for(const p of picks){
  const n=guess(m,side,rng);if(p.a)play(n,side,p.a.u,p.a.w);else enough(n,side)
  const o=careless(n,rng);p.s+=!o||o.who===2?.5:o.who===side?1:0;p.n++
 }
 for(const p of picks)p.v=p.s/p.n-(p.a?worth(cards[p.a.c])*.002:0)
 picks.sort((a,b)=>b.v-a.v)
 return picks[0].a
}
