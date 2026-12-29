import {guided,materialGuide} from './materialGuide.js'
import './inventory.css'
import {pad} from './pad.js'
import {icon} from './icons.js'
import {turntable,kitIcon,beltSlots} from './pack.js'
import {eldest} from './dress.js'
import {nearby,burden,cargoKeys,fits as fitInPack,suppliesAt} from '../shared/goods.js'
import {wares} from '../shared/market.js'
import {supplies,toolUse,title,owns,needs} from '../shared/kit.js'
import {tools,names} from '../shared/rules.js'
import {settle,arrange,place,lift,sorted,weightOf,across,rowsFor,half} from '../shared/slots.js'
import {armour,isArmour,places as bodyParts,makes,wornOf,hasArmour,gradeOf,titleOf,piecePower,wearing,armourKeys} from '../shared/armour.js'
import {gearOf,racked,gearName,stowable} from '../shared/gear.js'
import {materials} from '../shared/workshop.js'
// What you carry, square by square, and beside it whatever stands open in front
// of you. Drag with the left button for a whole stack and the right for half.
// The lake decides what really happens; this shows it a moment early.
const {round,max,min}=Math
export const nameOf=k=>k==='gold'?'Crowns':k==='steel'?'Steel blade':wares[k]?.name||supplies[k]?.name||(isArmour(k)?armour[k].name:names[k])||materials[k]||k
const about=k=>supplies[k]?.desc||({wood:'For building, and for the fire.',stone:'For walls, footings and forts.',ore:'For tools, nails and guns.',food:'What people live on. Eat it when you are hungry.',grain:'Feeds a town, or fetches a price where the soil is thin.',fish:'Caught in the lake. Every harbour away from good water wants it.',sugar:'Maple sugar, moulded in cakes. Dear in the forts and the capital.',cloth:'By the bolt. Everybody wears out their elbows.',furs:'From the back country. The capital pays best.',shot:'Carry shot and powder in your pack to load a firearm.',powder:'For firearms. Trade it at a market or make it at a gunsmith’s bench.',gunparts:'Trade or use at a gunsmith’s bench to make a firearm.',tools:'Saws, hammers and hatchets from a forge.'})[k]||''
const line={sort:'M5 8H27M5 16H20M5 24H13',drop:'M16 4V20M9 14L16 21 23 14M5 27H27',give:'M5 11H25M19 5L25 11 19 17M27 23H7',take:'M27 11H7M13 5L7 11 13 17M5 23H25',find:'M20 13A7 7 0 1 1 6 13 7 7 0 0 1 20 13M18 18L27 27',lock:'M8 14H24V27H8ZM11 14V9A5 5 0 0 1 21 9V14',open:'M8 14H24V27H8ZM11 14V9A5 5 0 0 1 20 7'}
const sign=k=>`<svg class="icon" viewBox="0 0 32 32" aria-hidden="true"><path d="${line[k]}"/></svg>`
const num=n=>n>=100?round(n):round(n*10)/10
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])

export function makeInventory(g,{modal,send,select,resume,note,began}){
 const guide=[]
 let origin=null
 let root=null,want=null,sel=null,amount=0,find='',ghost=null,held=null,early=null,drawn='',dial=null,over=null
 // ---- What there is ----------------------------------------------------------
 const places=()=>nearby(g.w,g.p)
 const same=(a,b)=>!!a&&!!b&&a.at===b.at&&(a.id??a.hold??'')===(b.id??b.hold??'')
 const other=()=>want&&(places().find(c=>same(c,want))||null)
 const side=at=>{
  if(early&&performance.now()<early.until&&early[at])return early[at]
  const c=at==='pack'?{goods:g.p.goods,lay:g.p.lay}:other()
  return c&&{goods:c.goods,lay:settle(c.lay,c.goods)}
 }
 const open=()=>g.mode==='dialog'&&!!root?.isConnected
 const address=at=>{const c=other();return at==='pack'?'pack':c.at}
 const extra=()=>{const c=other();return c?{...(c.id!=null?{id:c.id}:{}),...(c.hold?{hold:c.hold}:{})}:{}}
 const act=(op,o)=>send('goods',{op,...extra(),...o})
 // How many of these would still go in there.
 const room=(at,k)=>{if(at==='pack')return fitInPack(g.p,k);const c=other();return c?.room?max(0,c.room(k)):Infinity}
 function show(next){early={...next,until:performance.now()+650,was:stamp()};paint()}
 // Everybody nearby sees the lid of a chest go up, and down again.
 let lid=null,search=null
 function loot(c){
  search={id:c.id,at:performance.now()}
 }
 function tend(){
  if(search){
   const elapsed=performance.now()-search.at,holding=g.holding()
   if(g.mode!=='play'||document.hidden||!document.hasFocus())search=null
   else if(!holding||elapsed>=340){
    const id=search.id;search=null
    const bag=places().find(c=>c.at==='loot'&&c.id===id)
    if(!bag)note('The body is empty or out of reach.')
    else if(holding)show_(bag)
    else{
     send('goods',{op:'all',id,from:'loot',to:'pack'})
     g.sound?.play('lift',.8)
    }
   }
  }
  if(held&&!open())finish({type:'pointercancel'})
  const c=open()?other():null,id=c?.at==='chest'?c.id:null
  if(id===lid)return
  if(lid!=null){send('goods',{op:'close'});g.sound?.play('set',.7)}if(id!=null){send('goods',{op:'open',id});g.sound?.play('lock',.7)}
  lid=id
 }
 // ---- Doing things -----------------------------------------------------------
 function shift(from,i,to,j,n){
  const a=side(from),s=a?.lay[i];if(!s)return
  const k=s[0];n=min(n??s[1],s[1])
  if(from===to){
   if(from!=='pack'&&other()?.mayTake===false)return note('Only the people who run this place can arrange the store.')
   const lay=structuredClone(a.lay),t=lay[j]
   if(t&&t[0]!==k)n=s[1]
   if(!arrange(lay,i,j,n))return
   act('arrange',{at:address(from),from:i,to:j,n,key:k});sel={at:from,i:j};amount=0
   g.sound?.play('set',.5);return show({[from]:{goods:a.goods,lay}})
  }
  const c=other(),b=side(to);if(!c||!b)return
  if(c.at==='loot'){
   if(to!=='pack')return note('You can only take things from a loot bag.')
   act('move',{from:'loot',to:'pack',key:k,n,cell:i})
   sel=null;amount=0;g.sound?.play('lift',.65);return
  }
  if(to!=='pack'&&c.at==='held')return note('Only rewards go here.')
  if(from!=='pack'&&c.mayTake===false)return note('Only the people who run this place can take from it.')
  const fits=min(n,room(to,k))
  if(fits<1)return note(to==='pack'?'You cannot carry any more.':'There is no room for more '+nameOf(k).toLowerCase()+' in there.')
  const A={goods:{...a.goods},lay:structuredClone(a.lay)},B={goods:{...b.goods},lay:structuredClone(b.lay)}
  A.goods[k]-=fits;B.goods[k]=(B.goods[k]||0)+fits
  lift(A.lay,i,k,fits);if(j!=null&&(!B.lay[j]||B.lay[j][0]===k))place(B.lay,k,fits,j)
  A.lay=settle(A.lay,A.goods);B.lay=settle(B.lay,B.goods)
  act('move',{from:address(from),to:address(to),key:k,n:fits,cell:i,...(j!=null?{slot:j}:{})})
  if(fits<n)note('Only '+fits+' would fit.')
  if(!A.lay[i])sel=null;amount=0
  g.sound?.play(to==='pack'?'lift':'set',.65);show({[from]:A,[to]:B})
 }
 const across_=(at,i,n)=>{const to=at==='pack'?'side':'pack';if(to==='side'&&!other())return use(at,i);shift(at,i,to,null,n)}
 function use(at,i){
  const s=side(at)?.lay[i];if(!s||at!=='pack')return
  if(supplies[s[0]]){select(s[0]);resume()}
 }
 function drop(at,i,n){
  const a=side(at),s=a?.lay[i];if(!s)return
  if(at!=='pack')return note('Take it first, then drop it.')
  const k=s[0];n=min(n??s[1],s[1])
  const A={goods:{...a.goods,[k]:a.goods[k]-n},lay:structuredClone(a.lay)};lift(A.lay,i,k,n);A.lay=settle(A.lay,A.goods)
  act('drop',{key:k,n,cell:i});if(!A.lay[i])sel=null;amount=0;g.sound?.play('thud',.4);show({pack:A})
 }
 function split(at,i,n){
  const a=side(at),s=a?.lay[i];if(!s||s[1]<2)return
  let j=a.lay.indexOf(null);if(j<0)j=a.lay.length
  shift(at,i,at,j,min(n||half(s[1]),s[1]-1))
 }
 const tidy=at=>{const a=side(at);if(!a)return;act('sort',{at:address(at)});sel=null;show({[at]:{goods:a.goods,lay:sorted(a.goods)}})}
 const matching=at=>{const a=side(at);return find?[...new Set(a.lay.filter(s=>s&&nameOf(s[0]).toLowerCase().includes(find)).map(s=>s[0]))]:null}
 function all(from){
  const c=other();if(!c)return
  if(c.at==='loot'&&from==='pack')return
  if(c.at==='held'&&from==='pack')return note('Only rewards go here.')
  const keys=matching(from);act('all',{from:address(from),to:address(from==='pack'?'side':'pack'),...(keys?{keys}:{})});sel=null;g.sound?.play(from==='pack'?'set':'lift',.8)
 }
 // ---- Drawing ----------------------------------------------------------------
 const stamp=()=>{const c=other();return JSON.stringify([g.p.goods,g.p.lay,g.p.belt,g.p.tool,g.p.gear,g.p.condition,g.p.gold,round(g.p.hp),round(g.p.food),places().map(c=>[c.at,c.id,c.hold,c.name]),c&&[c.goods,c.lay,c.locked,c.mayTake,c.rack],g.p.worn,g.w.workshop?.known])}
 const cell=(at,s,i)=>{
  const mine=sel?.at===at&&sel.i===i
  if(!s)return `<button class="iv-cell iv-empty${mine?' on':''}" data-cell="${at}/${i}" aria-label="Empty square"></button>`
  const [k,n]=s,weapon=at!=='pack'&&other()?.weapon,dim=find&&!nameOf(k).toLowerCase().includes(find),pin=at==='pack'?g.p.belt.indexOf(k):-1
  return `<button class="iv-cell${mine?' on':''}${dim?' dim':''}" data-cell="${at}/${i}" aria-label="${nameOf(k)}, ${n}">${k==='gold'?'<span class="iv-coins">'+icon('gold')+'</span>':'<img alt="" draggable="false" src="/art/gear/'+k+'.webp">'}<b>${n>1?'×'+n:''}</b><i>${weapon?.key===k?weapon.condition+"%":num(n*weightOf(k))}</i>${pin>=0?`<u>${pin+1}</u>`:''}<span>${nameOf(k)}</span></button>`
 }
 const grid=(at,least)=>{const l=side(at).lay,rows=rowsFor(l,least);return `<div class="iv-grid" data-grid="${at}">${Array.from({length:rows*across},(_,i)=>cell(at,l[i],i)).join('')}</div>`}
 const tool=(op,label,name,off)=>`<button class="iv-tool" data-iv="${op}" ${off?'disabled':''} title="${name}" aria-label="${name}">${sign(label)}</button>`
 function load(){
  const b=burden(g.p),A=side('pack');let w=0;for(const k in A.goods)w+=(A.goods[k]||0)*weightOf(k)
  const heavy=w>b.free,full=w/b.most
  return `<div class="iv-load${heavy?' heavy':''}" title="Over ${b.free} you walk slower and cannot run or jump. ${b.most} is the most you can lift."><span>${icon('stone')}<b>${num(w)}</b> of ${b.free}${heavy?`<em>${w>=b.most?'You cannot lift any more':'Overloaded, you walk slower'}</em>`:''}</span><i><s style="width:${min(100,full*100)}%"></s><q style="left:${b.free/b.most*100}%"></q></i></div>`
 }
 const fill=c=>{
  const A=side('side'),n=cargoKeys.reduce((t,k)=>t+(A.goods[k]||0),0);let w=0;for(const k in A.goods)w+=(A.goods[k]||0)*weightOf(k)
  if(c.at==='loot')return {text:c.bag?.beast?'Carcass':c.bag?.body?'Body':'Loot bag',part:null}
  if(c.weight)return {text:num(w)+' of '+c.weight+' weight',part:w/c.weight}
  if(Number.isFinite(c.limit))return {text:n+' of '+c.limit+' pieces',part:c.limit?n/c.limit:1}
  if(c.at==='store')return {text:'Room for '+(c.room?round((A.goods.wood||0)+c.room('wood')):'plenty')+' of each',part:null}
  return {text:n+(n===1?' piece':' pieces'),part:null}
 }
 function storage(c){
  const f=fill(c),list=places()
  return `<header><div class="iv-tabs">${list.map((o,i)=>`<button data-iv="open/${i}" class="${same(o,c)?'on':''}">${esc(o.name)}</button>`).join('')}</div></header>
<div class="iv-bar"><div class="iv-load"><span><b>${f.text}</b>${c.mayTake===false?'<em>You can put things in here, but not take them out</em>':''}</span>${f.part!=null?`<i><s style="width:${min(100,f.part*100)}%"></s></i>`:''}</div>
${c.at==='loot'?'<button class="iv-act loot-all" data-iv="all/side">'+(pad.on?'Y · ':'')+'Take all</button>':tool('all/side','take','Take everything',c.mayTake===false||!A_(c))}${tool('sort/side','sort','Sort',c.mayTake===false)}${c.at==='chest'&&c.mine?tool('lock',c.locked?'lock':'open',c.locked?'Locked. Press to unlock':'Unlocked. Press to lock'):''}</div>${grid('side',5)}${c.at==='chest'?strip('rack',racked(c),'Weapons and armour in here','No weapons or armour in here'):''}`
 }
 // What it takes, with what there is of each: every ingredient, not only the four staples.
 const costs=cost=>{const have=suppliesAt(g.w,g.p);return Object.entries(cost).map(([k,n])=>`<span title="${nameOf(k)}" class="${(have[k]||0)<n?'short':''}"><img alt="" src="/art/gear/${k}.webp">${nameOf(k)} <b>${Math.floor(have[k]||0)} / ${n}</b></span>`).join('')}
 // A row of weapons and armour, one square each. side: rack, what lies in the chest, or mine, what one has.
 const picturesOf=(k,p)=>k==='steel'?'steel':k==='axe'?'oak':k==='bayonet'||k==='glass'?null:k
 const gearCell=(at,k,p)=>{
  const file=picturesOf(k),grade=at==='rack'?other()?.rack?.[k]?.[0]:isArmour(k)?gradeOf(p,k):+p.gear[k]||1,on=sel?.gear===k&&sel.from===at,worn=at!=='rack'&&isArmour(k)&&wornOf(p,armour[k].at)===k
  return `<button class="iv-cell${on?' on':''}${worn?' held':''}" data-gear="${at}/${k}" aria-label="${gearName(k)}">${file?`<img alt="" draggable="false" src="/art/gear/${file}.webp">`:icon(k==='glass'?'lantern':k)}${grade>1?`<b>${'★'.repeat(grade-1)}</b>`:''}${worn?'<u>On</u>':''}<span>${gearName(k)}</span></button>`
 }
 const strip=(at,list,name,none)=>`<div class="iv-strip"><h4>${list.length?name:none}</h4><div class="iv-row" data-strip="${at}">${list.map(k=>gearCell(at,k,g.p)).join('')}</div></div>`
 const A_=c=>Object.values(c.goods).some(n=>n>0)
 const meter=(name,v,most,kind)=>`<div class="iv-meter ${kind}"><span>${name}</span><b>${round(v)}</b><i><s style="width:${max(0,min(100,v/most*100))}%"></s></i></div>`
 function you(){
  const p=g.p,list=places(),kit=tools.filter(k=>k!=='hands'&&owns(p,k)),on=k=>sel?.kit===k
  const w=wearing(p),mine=armourKeys.filter(k=>hasArmour(p,k)),extra=[p.gear.glass&&'Beacon lens',p.gear.bayonet&&'Musket bayonet'].filter(Boolean)
  const wear=Object.entries(bodyParts).map(([at,name])=>{const k=wornOf(p,at);return `<button class="iv-cell iv-place${k?'':' iv-bare'}${sel?.place===at?' on':''}" data-place="${at}" aria-label="${name}: ${k?armour[k].name:'nothing'}">${k?`<img alt="" draggable="false" src="/art/gear/${k}.webp">`:''}${k&&gradeOf(p,k)>1?`<b>${'★'.repeat(gradeOf(p,k)-1)}</b>`:''}<span>${k?armour[k].name:name}</span></button>`}).join('')
  return `<header><h3>You</h3>${list.length?`<div class="iv-tabs">${list.map((o,i)=>`<button data-iv="open/${i}">Open ${esc(o.name)}</button>`).join('')}</div>`:''}</header>
<div class="iv-you"><div class="iv-dial" id="turntable"></div><div class="iv-stats">${meter('Health',p.hp,100,'hp')}${meter('Food',p.food,100,'food')}
<div class="iv-guard"><span title="How much of a blow your armour stops"><b>${round(w.guard)}%</b>Blows</span><span title="How much of an arrow or a bullet your armour stops"><b>${round(w.shot)}%</b>Shots</span><span title="How well it keeps the cold out, of 100"><b>${round(w.warm)}</b>Warmth</span><span title="What your armour weighs"><b>${num(w.weight)}</b>Weight</span></div>
<p class="iv-set">${w.set?`Full set of ${makes[w.set].name.toLowerCase()}. ${makes[w.set].bonus}`:extra.length?extra.join(' · '):''}</p>
<div class="iv-skills">${Object.entries(p.skills).map(([k,n])=>`<span>${k[0].toUpperCase()+k.slice(1)} <b>${n}</b></span>`).join('')}</div></div></div>
<h4>Wearing</h4><div class="iv-wear">${wear}</div>
${mine.length>1?`<h4>Your armour</h4><div class="iv-kit">${mine.map(k=>gearCell('mine',k,p)).join('')}</div>`:''}
<h4>Tools and weapons</h4><div class="iv-kit">${kit.map(k=>`<button class="iv-cell${on(k)?' on':''}${p.tool===k?' held':''}" data-kit="${k}" aria-label="${title(p,k)}">${kitIcon(k,p)}${p.belt.includes(k)?`<u>${p.belt.indexOf(k)+1}</u>`:''}<span>${title(p,k)}</span></button>`).join('')}</div>
<h4>Make</h4><div class="iv-kit">${Object.keys(supplies).filter(k=>!supplies[k].station).map(k=>`<button class="iv-cell iv-make${on(k)?' on':''}${needs(g.w,p,k)?' short':''}" data-kit="${k}" aria-label="Make ${supplies[k].name}">${k==='gold'?'<span class="iv-coins">'+icon('gold')+'</span>':'<img alt="" draggable="false" src="/art/gear/'+k+'.webp">'}<b>+${supplies[k].batch}</b><span>${supplies[k].name}</span></button>`).join('')}</div>`
 }
 function detail(){
  const p=g.p,key=t=>pad.on?'':`<kbd>${t}</kbd>`
  if(sel?.kit){
   const k=sel.kit,r=supplies[k]
   if(r){const why=needs(g.w,p,k);return `<div class="iv-what"><b>${r.name}</b><p>${r.desc}</p></div><div class="iv-do"><div class="iv-cost">${costs(r.cost)}</div><button class="iv-act" data-iv="make/${k}" ${why?'disabled':''}>Make ${r.batch}</button>${why?`<small>${why}</small>`:''}</div>`}
   return `<div class="iv-what"><b>${title(p,k)}</b><p>${p.condition?.[k]?'Condition '+p.condition[k]+'% · ':''}${toolUse[k]?.[1]||''}</p></div><div class="iv-do"><button class="iv-act" data-iv="wear/${k}">${p.tool===k?'Put away':'Take in hand'}</button></div>`
  }
  if(sel?.place)return `<div class="iv-what"><b>${bodyParts[sel.place]}</b><p>${armourKeys.some(k=>armour[k].at===sel.place&&hasArmour(p,k)&&!armour[k].free)?'Choose a piece below to put it on.':'Nothing to put on yet. Make some at a loom, a tanner’s frame or a weapons bench.'}</p></div>`
  if(sel?.gear){
   const k=sel.gear,a=isArmour(k)&&armour[k],at=sel.from,have=at==='rack'?other()?.rack?.[k]:p.gear[k]||a?.free
   if(!have){sel=null;return detail()}
   const grade=at==='rack'?have[0]:a?gradeOf(p,k):+p.gear[k]||1,q=a&&piecePower(k,grade),worn=a&&at!=='rack'&&wornOf(p,a.at)===k,used=at==='rack'?have[1]:p.condition?.[k]
   const facts=!a?(used!==undefined?'Condition '+used+'%. ':''):a.at==='shield'?`A block takes ${round(q.breath*100)}% of the usual breath. Weight ${q.weight}. `:`Stops ${round(q.guard)}% of a blow and ${round(q.shot)}% of a shot. Warmth ${round(q.warm)}. Weight ${q.weight}. `
   const file=picturesOf(k)
   return `${file?`<img class="iv-big" alt="" src="/art/gear/${file}.webp">`:''}<div class="iv-what"><b>${['','','Fine ','Masterwork '][grade]||''}${grade>1?gearName(k).toLowerCase():gearName(k)}</b><p>${facts}${a?a.desc:toolUse[k]?.[1]||''}</p></div><div class="iv-do"><span>${a&&at!=='rack'&&!(a.free&&worn)?`<button class="iv-act" data-iv="don/${k}">${worn?'Take off':'Put on'}</button>`:''}${at==='rack'?`<button class="iv-act" data-iv="draw/${k}" ${p.gear[k]?'disabled':''}>Take${key('F')}</button>`:other()?.at==='chest'&&stowable(k)?`<button class="iv-act" data-iv="stow/${k}" ${other().rack?.[k]?'disabled':''}>Put in${key('F')}</button>`:''}</span>${at==='rack'&&p.gear[k]?'<small>You have one of these already</small>':''}</div>`
  }
  const s=sel&&side(sel.at)?.lay[sel.i],c=other()
  if(!s)return `<div class="iv-what iv-help">${pad.on?'<p>Choose a stack to split it, move it or put it down.</p>':`<p><kbd>Drag</kbd> move a stack <kbd>Right drag</kbd> move half <kbd>F</kbd> ${c?'other side':'use'} <kbd>X</kbd> split <kbd>G</kbd> drop <kbd>1–8</kbd> quick slot</p>`}</div>`
  const [k,n]=s;if(!(amount>=1&&amount<=n))amount=n
  const mine=sel.at==='pack',blocked=mine?c?.at==='loot':c?.mayTake===false
  return `<div class="iv-what"><b>${nameOf(k)}</b><p>${k==='gold'?'Goes into your purse.':c?.weapon?.key===k?'Condition '+c.weapon.condition+'%. A worn weapon does less damage. Spare weapons give tools or gun parts.':about(k)||wares[k]?.from||''}</p></div>
<div class="iv-do">${n>1?`<label class="iv-amount"><button data-iv="less" aria-label="Fewer">−</button><input type="range" min="1" max="${n}" value="${amount}" aria-label="How many"><button data-iv="more" aria-label="More">+</button><output>${amount} of ${n}</output></label>`:''}
<span>${guided(k)?`<button class="iv-act" data-iv="guide/${k}">Uses${key('U')}</button>`:''}${c?`<button class="iv-act" data-iv="go" ${blocked?'disabled':''}>${mine?'Put in':'Take'}${key('F')}</button>`:supplies[k]&&mine?`<button class="iv-act" data-iv="use">Use${key('F')}</button>`:''}${n>1?`<button class="iv-act" data-iv="split" ${blocked?'disabled':''}>Split${key('X')}</button>`:''}${mine?`<button class="iv-act" data-iv="drop">Drop${key('G')}</button>`:''}</span></div>`
 }
 function paint(){
  if(!open())return
  if(guide.length){
   const box=root.querySelector('.mg-scroll'),focus=document.activeElement?.dataset?.iv,top=box?.scrollTop||0
   root.innerHTML=materialGuide(g,guide.at(-1))
   root.querySelector('.mg-scroll').scrollTop=top
   if(box&&focus)root.querySelector(`[data-iv="${focus}"]`)?.focus({preventScroll:true})
   drawn=stamp();return
  }
  const c=other();if(want&&!c){want=null;sel=null}
  const keep=[...root.querySelectorAll('.iv-grid')].map(e=>[e.dataset.grid,e.scrollTop]),on=document.activeElement,from=['cell','kit','gear','place','iv'].find(k=>root.contains(on)&&on.dataset?.[k]!==undefined),focus=from&&`[data-${from}="${on.dataset[from]}"]`,right=root.querySelector('.iv-right'),down=right?.querySelector('.iv-you')&&!c?right.scrollTop:0,typing=document.activeElement?.matches?.('.iv-find input')
  root.classList.toggle('racked',c?.at==='chest');root.classList.toggle('geared',c?.at==='chest'&&racked(c).length>7);const slid=[...root.querySelectorAll('.iv-row')].map(e=>[e.dataset.strip,e.scrollLeft,e.scrollTop])
  root.innerHTML=`<section class="iv-side"><header><h3>Inventory</h3><span class="iv-gold">${icon('gold')}<b>${g.p.gold}</b></span></header>
<div class="iv-bar">${load()}<label class="iv-find">${sign('find')}<input type="text" value="${esc(find)}" placeholder="Search" aria-label="Search" maxlength="20"></label>${tool('sort/pack','sort','Sort')}${tool('drop','drop','Drop the chosen stack',!(sel?.at==='pack'&&side('pack').lay[sel.i]))}${tool('all/pack','give',c?'Put everything in':'Open a chest or a store first',!c||c.at==='loot')}</div>
${grid('pack',5)}${c?.at==='chest'?strip('mine',gearOf(g.p),'Your weapons and armour','You have no weapons or armour of your own'):''}</section><section class="iv-side iv-right">${c?storage(c):you()}</section>
<footer><div class="iv-detail">${detail()}</div><div class="iv-belt" id="edit-belt">${beltSlots(g.p,true)}</div></footer>`
  for(const [k,y] of keep){const e=root.querySelector(`[data-grid="${k}"]`);if(e)e.scrollTop=y}
  for(const [k,x,y] of slid){const e=root.querySelector(`[data-strip="${k}"]`);if(e){e.scrollLeft=x;e.scrollTop=y}}
  if(typing){const i=root.querySelector('.iv-find input');i.focus();i.setSelectionRange(99,99)}else if(focus&&(pad.on||walking))root.querySelector(focus)?.focus({preventScroll:true})
  if(down)root.querySelector('.iv-right').scrollTop=down
  const host=root.querySelector('#turntable');if(host){dial??=turntable();const s=sel?.kit||sel&&sel.at&&side(sel.at)?.lay[sel.i]?.[0]||'me';dial.attach(host,s,g.p.gear,g.p,eldest(g.players,g.p));dial.render(g.clock)}
  drawn=stamp()
 }
 // ---- Hands on it ------------------------------------------------------------
 const parse=e=>{const el=e?.closest?.('[data-cell]');if(!el||!root.contains(el))return null;const [at,i]=el.dataset.cell.split('/');return {at,i:+i,el}}
 function start(e){
  walking=false
  const c=parse(e.target),kit=e.target.closest('[data-kit]')
  if(!e.button&&gearClick(e.target))return
  if(e.button>2||e.button===1||!c&&!kit)return
  if(e.button===2)e.preventDefault()
  const s=c&&side(c.at)?.lay[c.i]
  held={x:e.clientX,y:e.clientY,from:c,kit:kit?.dataset.kit,half:e.button===2,s,moved:false,shift:e.shiftKey}
 }
 function drag(e){
  if(!held)return
  if(!held.moved){
   if(Math.hypot(e.clientX-held.x,e.clientY-held.y)<6||!held.s&&!held.kit)return
   held.moved=true;ghost=document.createElement('div');ghost.className='iv-ghost'
   const k=held.kit||held.s[0],n=held.s&&(held.half?half(held.s[1]):held.s[1])
   ghost.innerHTML=k==='gold'?icon(k):`<img alt="" src="/art/gear/${k}.webp">${n>1?`<b>×${n}</b>`:''}`;document.body.append(ghost);root.classList.add('dragging')
  }
  ghost.style.transform=`translate(${e.clientX}px,${e.clientY}px)`
  const under=document.elementFromPoint(e.clientX,e.clientY),t=under?.closest('[data-cell],[data-slot]');if(over!==t){over?.classList.remove('over');over=t&&root.contains(t)?t:null;over?.classList.add('over')}
  ghost.classList.toggle('out',!under?.closest('.iv-shell')&&!!held.s&&held.from.at==='pack')
 }
 function finish(e){
  if(!held)return
  const h=held;held=null;ghost?.remove();ghost=null;over?.classList.remove('over');over=null;root.classList.remove('dragging')
  if(!open()||e.type==='pointercancel')return paint()
  if(h.s){
   const now=side(h.from.at)?.lay[h.from.i]
   if(!now||now[0]!==h.s[0]||now[1]!==h.s[1]){
    early=null;sel=null;note('That stack has changed. Choose it again.');return paint()
   }
  }
  if(!h.moved){
   if(h.kit){sel={kit:h.kit};return paint()}
   if(!h.s){sel=null;return paint()}
   if(h.shift)return across_(h.from.at,h.from.i)
   if(h.half)return split(h.from.at,h.from.i)
   const again=sel?.at===h.from.at&&sel.i===h.from.i&&performance.now()-last<380;last=performance.now()
   if(again)return across_(h.from.at,h.from.i)
   sel={at:h.from.at,i:h.from.i};amount=0;return paint()
  }
  const under=document.elementFromPoint(e.clientX,e.clientY),to=parse(under),slot=under?.closest('[data-slot]'),k=h.kit||h.s[0]
  if(slot)return pin(k,+slot.dataset.slot)
  if(!h.s)return paint()
  const n=h.half?half(h.s[1]):h.s[1]
  if(to)return shift(h.from.at,h.from.i,to.at,to.i,n)
  if(!under?.closest('.iv-shell'))return drop(h.from.at,h.from.i,n)
  paint()
 }
 // Once to look at it, twice to put it on or to hand it over.
 let gearAt=0
 function gearClick(t){
  const e=t.closest?.('[data-gear]'),q=t.closest?.('[data-place]');if(!e&&!q)return false
  if(q){const k=wornOf(g.p,q.dataset.place);sel=k&&!armour[k].free?{gear:k,from:'mine'}:{place:q.dataset.place};paint();return true}
  const [from,k]=e.dataset.gear.split('/'),again=sel?.gear===k&&sel.from===from&&(performance.now()-gearAt<420||pad.on);gearAt=performance.now();sel={gear:k,from}
  if(again)handOver();else paint()
  return true
 }
 function handOver(){
  const {gear:k,from}=sel,c=other()
  if(from==='rack')return press('draw/'+k)
  if(c?.at==='chest'&&stowable(k))return press('stow/'+k)
  if(isArmour(k))press('don/'+k)
 }
 let last=0
 function pin(k,slot){if(!owns(g.p,k))return note(cargoKeys.includes(k)?'Only tools and supplies go in the quick slots.':'Make one first.');send('belt',{kind:k,slot});g.sound?.play('page',.4)}
 function guideBack(){
  if(!open()||!guide.length)return false
  const k=guide.pop()
  if(origin&&!guide.length){g.openBook('resources',{resourceKey:origin.key});return true}
  paint()
  root.querySelector(`[data-iv="guide/${k}"]`)?.focus()
  return true
 }
 function press(cmd){
  const [op,a]=cmd.split('/'),s=sel?.at&&side(sel.at)?.lay[sel.i]
  if(op==='guide'){
   const i=guide.indexOf(a)
   if(i>=0)guide.length=i
   guide.push(a);paint()
   root.querySelector('.mg-scroll').scrollTop=0
   root.querySelector('[data-iv="return"]').focus()
   g.sound?.play('page',.4);return
  }
  if(op==='return')return guideBack()
  if(op==='map'){guide.length=0;g.openBook('resources',{resourceKey:a});return}
  if(guide.length)return
  if(op==='sort')return tidy(a)
  if(op==='all')return all(a)
  if(op==='open'){want=places()[+a]||null;sel=null;early=null;return paint()}
  if(op==='lock'){const c=other();if(c?.mine)act('lock',{locked:!c.locked});return}
  if(op==='make')return send('pack',{kind:a})
  if(op==='don'){send('wear',{kind:a});g.sound?.play('page',.5);return}
  if(op==='draw'||op==='stow'){act(op,{key:a});g.sound?.play(op==='draw'?'lift':'set',.7);sel=null;return paint()}
  if(op==='wear'){select(g.p.tool===a?'hands':a);return resume()}
  if(!s)return
  if(op==='less'||op==='more'){amount=min(s[1],max(1,(amount||s[1])+(op==='more'?1:-1)));return paint()}
  if(op==='go')return across_(sel.at,sel.i,amount||undefined)
  if(op==='use')return use(sel.at,sel.i)
  if(op==='split')return split(sel.at,sel.i,amount<s[1]?amount:0)
  if(op==='drop')return drop(sel.at,sel.i,amount||undefined)
 }
 // Keys work on the square under the mouse, or on the chosen one.
 let hover=null,walking=false
 function key(k){
  if(!open())return false
  if(guide.length)return true
  if(/^Arrow/.test(k))walking=true
  if(sel?.gear&&k==='KeyF'){handOver();return true}
  const c=hover&&side(hover.at)?.lay[hover.i]?hover:sel?.at?sel:null,n=c&&sel?.at===c.at&&sel.i===c.i&&amount?amount:undefined
  if(/^Digit[1-8]$/.test(k)){const what=sel?.kit||c&&side(c.at)?.lay[c.i]?.[0];if(what)pin(what,+k[5]-1);return !!what}
  if(!c||!side(c.at)?.lay[c.i])return false
  if(k==='KeyU'){
   const what=side(c.at).lay[c.i][0]
   if(guided(what)){sel=c;press('guide/'+what)}
   return true
  }
  if(k==='KeyF')across_(c.at,c.i,n);else if(k==='KeyX')split(c.at,c.i,n<side(c.at).lay[c.i][1]?n:0);else if(k==='KeyG')drop(c.at,c.i,n);else return false
  return true
 }
 function show_(target){
  guide.length=0;origin=null;hover=null;want=target||null;sel=null;amount=0;find='';early=null;began()
  modal('Inventory','<div class="iv"></div>','',true)
  const shell=document.querySelector('#dialog .panel');shell.classList.add('iv-shell');root=shell.querySelector('.iv')
  root.addEventListener('pointerdown',start);root.addEventListener('contextmenu',e=>e.preventDefault())
  root.addEventListener('pointerover',e=>{const c=parse(e.target);hover=c&&{at:c.at,i:c.i}})
  // The mouse has done its work by the time a click comes. What is left are keys and controllers.
  root.addEventListener('click',e=>{
   const b=e.target.closest('[data-iv]')
   if(b?.dataset.iv==='detail'){
    const el=b.lastElementChild
    el.hidden=!el.hidden;b.setAttribute('aria-expanded',String(!el.hidden));b.querySelector('em').textContent=el.hidden?'Details ›':'Hide details'
    if(!el.hidden)el.scrollIntoView({block:'nearest'})
    return
   }
   if(b){if(!b.disabled)press(b.dataset.iv);return}
   if(e.detail)return
   const c=parse(e.target),kit=e.target.closest('[data-kit]')
   if(gearClick(e.target))return
   if(kit){sel={kit:kit.dataset.kit};return paint()}
   if(!c)return
   // With a controller a stack is picked up on one square and put down on the next.
   const target=side(c.at),source=sel?.at&&side(sel.at)?.lay[sel.i]
   if(!target)return paint()
   if(source&&sel.at===c.at&&sel.i===c.i)return across_(c.at,c.i,amount||undefined)
   if(source&&(!target.lay[c.i]||target.lay[c.i][0]===source[0]))return shift(sel.at,sel.i,c.at,c.i,amount||undefined)
   sel={at:c.at,i:c.i};amount=0;paint()
  })
  root.addEventListener('input',e=>{
   if(e.target.type==='range'){amount=+e.target.value;const o=root.querySelector('.iv-amount output');if(o)o.textContent=amount+' of '+e.target.max}
   else{find=e.target.value.trim().toLowerCase();for(const el of root.querySelectorAll('.iv-cell[data-cell]:not(.iv-empty)')){const c=parse(el);el.classList.toggle('dim',!!find&&!nameOf(side(c.at).lay[c.i][0]).toLowerCase().includes(find))}}
  })
  // A slider that keeps the keys to itself would swallow the next F.
  root.addEventListener('change',e=>{if(e.target.type==='range'&&!pad.on)e.target.blur()})
  paint()
 }
 addEventListener('pointermove',drag);addEventListener('pointerup',finish);addEventListener('pointercancel',finish)
 return {open:show_,guideBack,key,tend,loot,
  inspect(site){show_();origin=site;press('guide/'+site.k)},
  get isOpen(){return open()},
  // Called while the page is up: true to the lake as soon as it has answered.
  update(){if(!open()||held)return;const s=stamp();if(early&&(s!==early.was||performance.now()>early.until)){early=null;paint()}else if(!early&&s!==drawn)paint()},
  render:t=>root?.isConnected&&!guide.length&&dial?.render(t)}
}
