import {crowns} from '../shared/purse.js'
import './cards.css'
import {cards,waters,strengths,totals,canPlay,count,legalDeck,deckMin,deckMax,starter} from '../shared/cards.js'
import {rivals,rivalAt,seatOf} from '../shared/rivals.js'

const {min,max,abs}=Math,wait=ms=>new Promise(r=>setTimeout(r,ms))
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const kinds={boat:'M3 15h18l-3 5H6zM12 3v10M12 4l6 8h-6zM11 6l-5 6h5z',beast:'M4 19c0-6 3-9 8-9s8 3 8 9M8 10 6 4l5 5M16 10l2-6-5 5',folk:'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM5 21c0-5 3-8 7-8s7 3 7 8',turn:'M13 2 5 14h6l-2 8 9-13h-6z'}
const names={boat:'Boat',beast:'Creature',folk:'Somebody',turn:'Played, and gone'}
const pips=c=>'<u>'+[0,1,2].map(w=>`<i class="w${w} ${c.at.includes(w)?'on':''}"></i>`).join('')+'</u>'
const face=(id,big)=>{const c=cards[id];return `<div class="face front ${c.gold?'gold':''} ${c.k==='turn'?'turn':''}"><img src="/art/cards/${id}.webp" alt="" draggable="false"><svg viewBox="0 0 24 24"><path d="${kinds[c.k]}"/></svg>${c.w?`<b>${c.w}</b>`:''}<span class="${c.n.length>24?'long':''}">${c.n}</span>${pips(c)}</div>`}
const cardHTML=(id,extra='')=>`<div class="tc still ${extra}" data-id="${id}"><div class="in">${face(id)}</div></div>`
const about=id=>{const c=cards[id];return `<em>${c.gold?'Gold · ':''}${names[c.k]} · ${c.at.length===3?'any water':c.at.map(w=>waters[w]).join(' or ')}</em><h3>${c.n}</h3>${c.rule?`<p class="rule">${c.rule}</p>`:''}${c.gold?'<p class="rule">Nothing can touch it, for good or ill.</p>':''}<p class="say">${c.say}</p>`}

// A whole evening's cards: sitting down, the game itself, and what is in the deck.
export function makeCards(g,{send,resume,enter,note}){
 const root=document.createElement('div');root.id='cards';root.hidden=true;document.body.append(root)
 let page='',id=null,cur=null,queue=[],busy=false,picked=null,cursor=-1,els=new Map(),backs=[],stage,over=null,ask=null,hints=0,said=0,drag=null,pending=false,from='play'
 const q=k=>root.querySelector(k),sound=(k,v=.7)=>g.sound?.play(k,v)
 const voice=(text,who)=>g.sound?.say(text,{voice:who,rank:4,subtitle:false})
 const fit=()=>{if(stage){const s=min(innerWidth/1600,innerHeight/900);stage.style.transform=`translate(-50%,-50%) scale(${s})`}}
 addEventListener('resize',fit)
 function show(name,html){page=name;root.hidden=false;root.className=name;root.innerHTML=html;stage=q('.stage');els=new Map();backs=[];fit()}
 function close(){if(root.hidden)return;root.hidden=true;root.innerHTML='';stage=null;page='';cur=null;over=null;queue=[]
  if(from==='book')g.openBook('cards');else resume()}
 // --- sitting down
 function lobby(){
  const r=rivalAt(id),beaten=g.p.beat?.includes(id),new1=!g.p.cards?.length&&id==='west'
  const gold=g.p.gold,stake=r.stake
  show('lobby',`<div class="stage"><div class="sit"><div class="who"><img src="/art/cards/who-${id}.webp" alt=""></div><div class="words"><small>Three Waters · ${beaten?'You have beaten '+r.name:g.p.beat?.length?g.p.beat.length+' of '+rivals.length+' beaten':'A game of cards'}</small><h2>${r.name}</h2>
   <p>${beaten?r.again:r.hello}</p>
   <div class="ways"><button class="action" data-c="deal">${gold>=stake?(beaten?'Play for up to ':'Play for ')+crowns(stake):'Play for nothing'}</button><button class="secondary" data-c="deck">Look through your cards</button><button class="secondary" data-c="rules">How it is played</button><button class="secondary" data-c="close">Not now</button></div></div></div></div>`)
  voice(beaten?r.again:r.hello,r.name)
 }
 const rules=[['Three waters, three days.','Whoever holds more of the three waters at sundown takes the day. Take two days and it is over.'],
  ['One card, then theirs.','A card goes into the Shallows, the Narrows or the Deep. The marks along its foot say where it will go. Its number is how hard it holds.'],
  ['Enough is enough.','Your hand has to last. Say <b>enough</b> when you are far enough ahead, or too far behind to care, and keep the rest for tomorrow.'],
  ['Weather is nobody’s friend.','Flies, fog and swells make every card in one water worth 1. Both sides. It clears by morning.'],
  ['Gold cards are not won.','You will have to go out and meet them.']]
 function teach(back){show('rules',`<div class="stage"><div class="book"><small>Three Waters</small><h2>How it is played</h2>${rules.map(([a,b],i)=>`<div class="law"><i>${i+1}</i><p><b>${a}</b> ${b}</p></div>`).join('')}<button class="action" data-c="${back}">All right</button></div></div>`)}
 // --- the deck
 let deck=[]
 const owned=()=>g.p.cards?.length?g.p.cards:starter,order=(a,b)=>(cards[b].gold?1:0)-(cards[a].gold?1:0)||(cards[a].k==='turn')-(cards[b].k==='turn')||cards[a].at[0]-cards[b].at[0]||cards[b].w-cards[a].w
 function build(){
  if(page!=='deck'){deck=[...(g.p.deck?.length?g.p.deck:starter)];show('deck',`<div class="stage"><header><div><small>Three Waters</small><h2>Your cards</h2></div><p id="dk-count"></p><button class="action" data-c="${id?'lobby':'close'}">Done</button></header><div id="dk-all"></div><aside id="dk-info"></aside></div>`)}
  const own=owned(),ids=[...new Set(own)].sort(order),missing=Object.keys(cards).length-ids.length
  q('#dk-all').innerHTML=ids.map(k=>{const n=count(deck,k),m=count(own,k);return `<button class="slot ${n?'':'out'}" data-card="${k}">${cardHTML(k)}<span>${Array.from({length:m},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span></button>`}).join('')+Array.from({length:missing},()=>'<div class="slot none"><div class="tc still"><div class="in"><div class="face back"></div></div></div></div>').join('')
  const ok=legalDeck(deck,own),sum=deck.reduce((a,k)=>a+(cards[k].w||0),0)
  q('#dk-count').innerHTML=`<b class="${ok?'':'bad'}">${deck.length}</b> in the deck · ${deckMin} to ${deckMax} · strength ${sum}<br><span>${ok?'A smaller deck finds its best cards sooner.':deck.length<deckMin?'You need '+(deckMin-deck.length)+' more.':'Take out '+(deck.length-deckMax)+'.'}</span>`
 }
 function toggle(k){const n=count(deck,k),m=count(owned(),k);if(n<m)deck.push(k);else deck=deck.filter(x=>x!==k);sound('card',.5);if(legalDeck(deck,owned())){g.p.deck=[...deck];send('cards',{op:'deck',deck})}build()}
 // --- the table
 const W={x:[262,618,974],w:340},rows=[128,455]
 const mine=()=>cur.me
 function table(){
  const r=cur.rival&&rivalAt(cur.rival),foe=cur.seats[1-cur.me]
  show('table',`<div class="stage"><div class="lamp"></div>
   ${[0,1,2].map(w=>`<div class="water w${w}" data-w="${w}" style="left:${W.x[w]}px"><div class="tint"></div><div class="mood"></div><h4>${waters[w]}</h4><div class="score"><b class="them">0</b><i></i><b class="us">0</b></div></div>`).join('')}
   <section class="seat foe"><div class="who">${r?`<img src="/art/cards/who-${r.id}.webp" alt="">`:'<svg viewBox="0 0 24 24"><path d="'+kinds.folk+'"/></svg>'}</div><h3>${esc(foe.name)}</h3><div class="days"><i></i><i></i></div><p class="n"></p><div class="speech"></div></section>
   <section class="seat you"><div class="days"><i></i><i></i></div><h3>${esc(cur.seats[cur.me].name)}</h3><p class="n"></p><button class="action" data-c="enough">Enough</button><button class="secondary" data-c="leave">Leave the table</button></section>
   <aside id="ct-info"></aside><div id="ct-turn"></div><div id="ct-hint"></div><div id="ct-banner"></div></div>`)
  stage.addEventListener('pointerdown',down);stage.addEventListener('pointermove',hoverOver)
 }
 function spawn(u,c,x,y,downward){
  const e=document.createElement('div');e.className='tc'+(downward?' down':'');e.dataset.u=u;if(c)e.dataset.id=c
  e.innerHTML=`<div class="in">${c?face(c):''}<div class="face back"></div></div>`
  put(e,x,y,.8,0,1);e.style.transition='none';stage.append(e);e.offsetWidth;e.style.transition='';return e
 }
 function put(e,x,y,s=1,r=0,z=1){e.style.transform=`translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;e.style.zIndex=z}
 const deckAt=side=>side===cur.me?[80,650]:[80,-190]
 function layout(view){
  const me=cur.me,used=new Set()
  // Mine, fanned along the edge of the table.
  const hand=view.seats[me].hand,n=hand.length,step=min(108,960/max(1,n)),x0=800-18-(n-1)*step/2-64
  hand.forEach((k,i)=>{
   let e=els.get(k.u);const t=i-(n-1)/2,up=picked===k.u?-46:cursor===i?-30:0
   if(!e){e=spawn(k.u,k.c,...deckAt(me),true);els.set(k.u,e)}
   used.add(k.u);e.classList.remove('down');e.classList.add('hand');e.classList.toggle('picked',picked===k.u)
   e.dataset.i=i;put(e,x0+i*step,702+abs(t)*abs(t)*.9+up,picked===k.u?1.2:cursor===i?1.12:1,picked===k.u||cursor===i?0:t*1.5,20+i+(picked===k.u||cursor===i?40:0))
   e.classList.toggle('dead',cur.turn===me&&!cur.over&&!cards[k.c].at.some(w=>canPlay({...cur},me,k,w)))
  })
  // Theirs, from behind.
  const m=view.seats[1-me].n;while(backs.length<m)backs.push(spawn('b'+backs.length+Math.random(),null,...deckAt(1-me),true))
  while(backs.length>m)backs.pop().remove()
  backs.forEach((e,i)=>{const t=i-(m-1)/2;put(e,736+t*min(56,560/max(1,m)),-112-abs(t)*1.4,.86,-t*1.6,5+i)})
  for(const side of [0,1])for(const w of [0,1,2]){
   const row=view.board[side][w],s=strengths(view,side,w),near=side===me,y=near?rows[1]:rows[0],gap=min(84,(W.w-112)/max(1,row.length-1)),left=W.x[w]+(W.w-104-(row.length-1)*gap)/2-12
   row.forEach((k,i)=>{
    let e=els.get(k.u);if(!e){e=spawn(k.u,k.c,...deckAt(k.from??side),true);els.set(k.u,e)}
    used.add(k.u);e.classList.remove('down','hand','picked','dead');put(e,left+i*gap,y,.82,((k.u*37)%7-3)*.7,10+i)
    const b=e.querySelector('b');if(b&&+b.textContent!==s[i]){b.textContent=s[i];b.classList.remove('bump');b.offsetWidth;b.classList.add('bump')}
    b?.classList.toggle('more',s[i]>cards[k.c].w);b?.classList.toggle('less',s[i]<cards[k.c].w)
   })
  }
  const t=totals(view)
  for(const w of [0,1,2]){
   const el=q('.water.w'+w),a=t[1-me][w],b=t[me][w]
   for(const [k,v] of [['.them',a],['.us',b]]){const s=el.querySelector(k);if(+s.textContent!==v){s.textContent=v;s.classList.remove('bump');s.offsetWidth;s.classList.add('bump')}}
   el.classList.toggle('ours',b>a);el.classList.toggle('theirs',a>b);el.classList.toggle('foul',!!view.foul[w]);el.classList.toggle('ice',!!view.ice[w])
  }
  return used
 }
 const bye=e=>{e.style.opacity=0;setTimeout(()=>e.remove(),400)}
 function clear(used){for(const [u,e] of els)if(!used.has(u)){els.delete(u);bye(e)}}
 function status(){
  const me=cur.me,foe=1-me,S=cur.seats,turn=q('#ct-turn')
  for(const [k,s] of [['.foe',S[foe]],['.you',S[me]]]){
   const el=q('.seat'+k);el.classList.toggle('out',s.out);[...el.querySelectorAll('.days i')].forEach((d,i)=>d.classList.toggle('on',i<s.won))
   el.querySelector('.n').textContent=s.out&&!cur.over?'Has had enough today':`${s.n} in hand · ${s.deck} in the deck`
   el.classList.toggle('turn',cur.turn===(k==='.foe'?foe:me)&&!cur.over)
  }
  const my=cur.turn===me&&!cur.over&&!S[me].out
  q('[data-c=enough]').disabled=!my;stage.classList.toggle('my',my)
  turn.textContent=cur.over?'':my?'Day '+cur.day+' · Your turn':'Day '+cur.day+' · '+S[foe].name+' is thinking'
  const h=q('#ct-hint'),novice=!(g.p.beat?.length)&&cur.rival
  h.textContent=!my?'':!novice?'':hints===0?'Choose a card, then the water you want it in.':hints<3?'Lead in two of the three waters when the sun goes down.':cur.day===1&&S[me].n<6?'That hand has to last three days. You can say enough.':S[foe].out?'They have stopped. Take the lead, and then stop too.':''
 }
 function light(){
  const k=picked!==null&&cur.seats[cur.me].hand.find(k=>k.u===picked)
  for(const w of [0,1,2])q('.water.w'+w)?.classList.toggle('open',!!k&&canPlay(cur,cur.me,k,w))
 }
 function info(c){const el=q('#ct-info')||q('#dk-info');if(!el||el.dataset.c===(c||''))return;el.dataset.c=c||'';el.innerHTML=c?cardHTML(c,'huge')+about(c):'';el.classList.toggle('on',!!c)}
 async function banner(big,small,cls='',time=2300){const b=q('#ct-banner');if(!b)return;b.className='on '+cls;b.innerHTML=`<h2>${big}</h2><p>${small}</p>`;await wait(time);b.className=cls;await wait(320)}
 function speak(t){
  if(!t.say||t.say.n===said)return
  said=t.say.n;const s=q('.speech');if(!s)return
  s.innerHTML=t.say.text;if(t.rival)voice(t.say.text,rivalAt(t.rival).name);s.classList.remove('on');s.offsetWidth;s.classList.add('on');clearTimeout(speak.t);speak.t=setTimeout(()=>s.classList.remove('on'),7000)
 }
 async function step(t){
  const first=!cur||!page||page!=='table'||t.serial===0||!cur.seats[0]
  const was=cur;cur=t
  if(first){picked=null;cursor=-1;hints=0;said=0;over=null;table();sound('shuffle',.8);speak(t);status();await wait(120);layout({...t,seats:t.seats.map((s,i)=>i===t.me?{...s,hand:[]}:{...s,n:0})});
   for(let i=1;i<=9;i++){layout({...t,seats:t.seats.map((s,k)=>k===t.me?{...s,hand:s.hand.slice(0,i)}:{...s,n:min(s.n,i)})});if(i%2)sound('card',.35);await wait(70)}
   layout(t);await wait(300);await banner('Day one',t.turn===t.me?'You go first':esc(t.seats[1-t.me].name)+' goes first','',1300);status();return}
  const acts=t.acts||[],day=acts.find(a=>a.k==='day'),me=t.me,mid=day?{...t,board:day.board,foul:day.foul,ice:day.ice,day:day.day}:t
  if(picked!==null&&!t.seats[me].hand.some(k=>k.u===picked))picked=null
  const played=acts.find(a=>a.k==='play'||a.k==='turn')
  if(played){
   const by=played.k==='play'?played.by:played.side
   if(by!==me&&!els.has(played.u)){const b=backs.pop();if(b){const e=spawn(played.u,played.c,736,-90,true);b.remove();els.set(played.u,e)}}
   if(played.k==='turn'){
    // Weather, ropes and lightning are shown to the whole table, then spent.
    const e=els.get(played.u);els.delete(played.u)
    if(e){e.classList.remove('down','hand','picked');put(e,W.x[played.w]+110,300,1.5,0,90);sound('card',.8);await wait(620);e.classList.add('spent');setTimeout(()=>e.remove(),600)}
   }else sound('cardslap',.8)
  }
  // Everything that is about to leave stays where it is until it has.
  const used=layout(mid),dying=acts.filter(a=>['eat','burn','pan'].includes(a.k))
  light();if(played?.k==='play')await wait(430)
  for(const a of acts){
   const el=a.w!==undefined&&q('.water.w'+a.w)
   if(a.k==='foul'){sound(['flies','foghorn','gust'][a.w],.8);el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),900);await wait(350)}
   if(a.k==='ice'){sound('iceboom',.9);el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),900);await wait(350)}
   if(a.k==='calm'){sound('note1',.5);await wait(200)}
   if(a.k==='eat')sound('munch',.8)
   if(a.k==='pan')sound('pan',.7)
   if(a.k==='burn')sound('thunder-near',.5)
   if(a.k==='move')sound('sail',.4)
   if(a.k==='join'||a.k==='back')sound('card',.5)
   if(a.k==='steal'){sound('cloth',.7);if(a.side!==me)note(`${t.seats[1-me].name} took your ${cards[a.c].n}`)}
   if(a.k==='out'&&!day)await banner(a.side===me?'Enough':esc(t.seats[a.side].name)+' has had enough',a.side===me?'You keep the rest for tomorrow':'You can go on, or stop here','small',1200)
  }
  if(dying.length){stage.classList.add('shake');for(const a of dying){const e=els.get(a.u);if(e){els.delete(a.u);e.classList.add(a.k);setTimeout(()=>e.remove(),800)}}await wait(650);stage?.classList.remove('shake')}
  clear(used);speak(t)
  if(day&&!t.over?.left){
   status();await wait(500)
   const a=[0,1,2].filter(w=>day.t[me][w]>day.t[1-me][w]).length,b=[0,1,2].filter(w=>day.t[1-me][w]>day.t[me][w]).length,list=[0,1,2].filter(w=>day.t[me][w]>day.t[1-me][w]).map(w=>waters[w])
   sound(day.who===me?'success':day.who===2?'bell-ship':'groan',.6)
   await banner(day.who===2?'Nobody’s day':day.who===me?'The day is yours':'The day is theirs',day.who===2?'All square at sundown. It counts for both of you.':a===b?'Even on the water. It went on strength.':a>b?list.join(' and '):b+(b===1?' water to ':' waters to ')+(a||'none'),day.who===me?'won':'lost')
   if(!page)return
   if(!t.over){clear(layout(t));sound('card',.5);await wait(420);await banner('Day '+['','one','two','three'][t.day],t.turn===me?'You go first':esc(t.seats[1-me].name)+' goes first','',1200)}
  }
  if(!page)return
  status();light()
  if(t.over)finish(t)
 }
 function finish(t){
  const e=t.end||{},won=t.over.who===t.me;over=t
  sound(won?'victory':t.over.who===2?'bell-ship':'groan',.7)
  const d=document.createElement('div');d.id='ct-end';const r=t.rival&&rivalAt(t.rival)
  d.innerHTML=`<div><small>Three Waters</small><h2>${t.over.who===2?'Nobody’s lake':won?(t.over.left?'They have left the table':'The lake is yours'):t.over.left?'You leave the table':'Not tonight'}</h2>${r&&t.say?`<p>${t.say.text}</p>`:''}
   ${e.prize?.length?`<div class="prize">${[...new Set(e.prize)].map(k=>cardHTML(k,'prize'))+''}</div><p class="rule">${e.prize.map(k=>cards[k].n).filter((n,i,l)=>l.indexOf(n)===i).join(', ')}${e.prize.length>1&&new Set(e.prize).size===1?' × '+e.prize.length:''} — yours to keep</p>`:''}
   ${e.gold?`<p class="gold">+${crowns(e.gold)}</p>`:t.stake?`<p class="gold">${e.draw?'Stake returned · '+crowns(t.stake):crowns(-t.stake)}</p>`:''}${e.rank?`<p class="gold">${e.rank}</p>`:''}
   <div class="ways">${t.mess?'':r?'<button class="action" data-c="again">Another</button>':'<button class="action" data-c="rematch" data-to="'+t.seats[1-t.me].id+'">Ask for another</button>'}${r?'<button class="secondary" data-c="deck">Look through your cards</button>':''}<button class="secondary" data-c="close">Get up from the table</button></div></div>`
  stage.append(d);if(r)id=r.id
 }
 async function run(){if(busy)return;busy=true;try{while(queue.length&&(page==='table'||!cur||queue[0].serial===0))await step(queue.shift())}finally{busy=false}pending=false}
 function event(m){
  if(m.type==='card'){const c=cards[m.id];g.places?.say(c.n,'“'+c.say+'”',{kind:c.gold?'A gold card for Three Waters':'A card for Three Waters',note:'J · Cards',time:7});sound('cardslap');return}
  if(m.type==='cardsAsk'){ask={...m,at:performance.now()};note(esc(m.name)+' wants a game of Three Waters  ·  Y to sit down');sound('shuffle',.6);return}
  if(page!=='table'&&m.t.serial>0&&!m.t.over)return
  if(!page){if(m.t.over)return;from='play';enter()}
  if(m.t.serial===0){queue=[];cur=null;picked=null}
  queue.push(m.t);run()
 }
 // --- hands
 const free=()=>page==='table'&&cur&&!over&&!busy&&!pending&&cur.turn===cur.me&&!cur.over&&!cur.seats[cur.me].out
 function choose(u){if(!free())return;picked=picked===u?null:u;sound('card',.35);layout(cur);light();const k=cur.seats[cur.me].hand.find(k=>k.u===picked);if(k)info(k.c)}
 function commit(w){
  const k=picked!==null&&cur.seats[cur.me].hand.find(k=>k.u===picked)
  if(!free()||!k)return false
  if(!canPlay(cur,cur.me,k,w)){sound('wood',.4);note(cards[k.c].at.includes(w)?cur.ice[w]?'The ice is in. Nothing goes in there today':'There is nothing there for it to do':'It will not go in '+waters[w].replace('The','the'));return false}
  hints++;pending=true;setTimeout(()=>pending=false,1500);send('cards',{op:'play',u:k.u,w});return true
 }
 function enoughNow(){if(free()){picked=null;pending=true;setTimeout(()=>pending=false,1500);send('cards',{op:'enough'})}}
 const at=e=>{const r=stage.getBoundingClientRect(),s=r.width/1600;return {x:(e.clientX-r.left)/s,y:(e.clientY-r.top)/s}}
 const over1=p=>p.y>60&&p.y<690?[0,1,2].find(w=>p.x>W.x[w]&&p.x<W.x[w]+W.w):undefined
 function down(e){
  if(e.button||over)return
  const c=e.target.closest('.tc.hand')
  if(c){const u=+c.dataset.u;if(!free())return;const was=picked===u;if(!was)choose(u);drag={u,x:e.clientX,y:e.clientY,was,moved:false};stage.setPointerCapture(e.pointerId);stage.onpointerup=up;return}
  const w=e.target.closest('.water,.tc')?over1(at(e)):undefined
  if(w!==undefined&&picked!==null)commit(w)
 }
 function up(e){
  stage.onpointerup=null;const d=drag;drag=null;if(!d)return
  if(d.moved){const w=over1(at(e));if(w===undefined||!commit(w)){layout(cur)}return}
  // A second press on a card with only one place to go sends it there.
  if(d.was){const k=cur.seats[cur.me].hand.find(k=>k.u===d.u),to=k?[0,1,2].filter(w=>canPlay(cur,cur.me,k,w)):[];if(to.length===1)commit(to[0]);else choose(d.u)}
 }
 function hoverOver(e){
  if(drag){if(drag.moved||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8){drag.moved=true;const p=at(e),el=els.get(drag.u);if(el){el.style.transition='none';put(el,p.x-64,p.y-90,1.1,0,99);requestAnimationFrame(()=>el.style.transition='')}const w=over1(p);for(const i of [0,1,2])q('.water.w'+i).classList.toggle('aim',w===i)}return}
  const c=e.target.closest('.tc');if(c?.dataset.id&&!c.classList.contains('down'))info(c.dataset.id)
  const i=c?.classList.contains('hand')?+c.dataset.i:-1
  if(i!==cursor&&!busy){cursor=i;if(cur&&!over)layout(cur)}
 }
 root.addEventListener('click',e=>{
  const s=e.target.closest('[data-card]');if(s){toggle(s.dataset.card);info(s.dataset.card);return}
  const c=e.target.closest('[data-c]')?.dataset.c;if(!c)return
  if(c==='close')close();if(c==='lobby')lobby();if(c==='deck')build();if(c==='rules')teach(id?'lobby':'close')
  if(c==='deal'||c==='again'){if(c==='again'){page='';cur=null;over=null}send('cards',{op:'sit',rival:id});sound('coin',.6)}
  if(c==='enough')enoughNow()
  if(c==='rematch'){const to=+e.target.closest('button').dataset.to;close();if(ask&&performance.now()-ask.at<88000){send('cards',{op:'accept'});ask=null}else send('cards',{op:'ask',to})}
  if(c==='leave'){const b=e.target.closest('button');if(b.dataset.sure){send('cards',{op:'leave'})}else{b.dataset.sure=1;b.textContent='And lose? Yes';setTimeout(()=>{delete b.dataset.sure;b.textContent='Leave the table'},2600)}}
 })
 root.addEventListener('pointermove',e=>{if(page==='deck'){const c=e.target.closest('[data-card]');if(c)info(c.dataset.card)}})
 function key(k){
  if(root.hidden)return false
  if(page==='table'){
   if(over){if(k==='Escape'||k==='Enter')close();return true}
   const hand=cur?.seats[cur.me].hand||[],n=hand.length,i=hand.findIndex(k=>k.u===picked)
   if(k==='Escape'){if(picked!==null)choose(picked);return true}
   if((k==='ArrowLeft'||k==='KeyA')&&n)choose(hand[(i<0?0:i-1+n)%n].u)
   if((k==='ArrowRight'||k==='KeyD')&&n)choose(hand[(i+1)%n].u)
   if(/^Digit[1-3]$/.test(k))commit(+k.at(-1)-1)
   if((k==='Enter'||k==='Space'||k==='KeyE')&&i>=0){const to=[0,1,2].filter(w=>canPlay(cur,cur.me,hand[i],w));if(to.length===1)commit(to[0])}
   if(k==='KeyX')enoughNow()
   return true
  }
  if(k==='Escape'||k==='KeyJ'&&from==='book'){if(id&&page!=='lobby')lobby();else close()}
  return true
 }
 // Whose chair you are standing next to.
 function near(town){
  const w=g.walker;if(!w||!town)return null
  const s=town.cardSeat??=seatOf(town)||{x:1e9,z:1e9,y:0},p=town.local(w.x,w.z),inn=town.lots.find(l=>l.room)
  // Not through the wall.
  if(inn&&(abs(p.x-inn.x)>inn.w/2||abs(p.z-inn.z)>inn.d/2+.3))return null
  return Math.hypot(p.x-s.x,p.z-s.z)<3.1&&abs(w.y-s.y)<1.6?rivalAt(town.port.id):null
 }
 return {root,key,event,near,close,
  open(r){id=r;from='play';enter();lobby()},
  decks(){id=null;from='book';enter();build()},
  yes(){if(ask&&performance.now()-ask.at<88000){send('cards',{op:'accept'});ask=null;return true}return false},
  get table(){return page==='table'&&!over},get shown(){return !root.hidden},
  state:()=>root.hidden?undefined:{page,id,busy,turn:cur&&cur.turn===cur.me,day:cur?.day,hand:cur?.seats[cur.me].hand,n:cur?.seats[1-(cur?.me??0)]?.n,over:over&&{who:over.over.who,me:over.me,end:over.end},moves:cur&&!cur.over&&cur.turn===cur.me?cur.seats[cur.me].hand.flatMap(k=>[0,1,2].filter(w=>canPlay(cur,cur.me,k,w)).map(w=>[k.u,w,k.c])):[],totals:cur&&totals(cur)}}
}
