import {guided,materialGuide} from './materialGuide.js'
import './inventory.css'
import {consumeLabel,consumeEffects} from '../shared/consume.js'
import {pad,cap} from './pad.js'
import {icon} from './icons.js'
import {turntable,beltSlots} from './pack.js'
import {eldest} from './dress.js'
import {nearby,burden,cargoKeys,fits as fitInPack,suppliesAt} from '../shared/goods.js'
import {wares} from '../shared/market.js'
import {supplies,toolUse,title,owns,needs} from '../shared/kit.js'
import {tools,names} from '../shared/rules.js'
import {settle,arrange,place,lift,sorted,weightOf,across,rowsFor,half} from '../shared/slots.js'
import {armour,isArmour,places as bodyParts,makes,wornOf,hasArmour,gradeOf,titleOf,piecePower,wearing,armourKeys} from '../shared/armour.js'
import {contents,racked,gearName,stowable} from '../shared/gear.js'
import {materials} from '../shared/workshop.js'
import {guns,isGun,gunGoodsDesc} from '../shared/arms.js'
import {arms,melee} from '../shared/weapons.js'
// What you carry, square by square, and beside it whatever stands open in front
// of you. Drag with the left button for a whole stack and the right for half.
// The lake decides what really happens; this shows it a moment early.
const {round,max,min,abs}=Math
export const nameOf=k=>k==='gold'?'Crowns':k==='steel'?'Steel blade':wares[k]?.name||supplies[k]?.name||(isArmour(k)?armour[k].name:names[k])||materials[k]||gearName(k)
const about=k=>supplies[k]?.desc||({wood:'For building, and for the fire.',stone:'For walls, footings and forts.',ore:'For tools, nails and guns.',food:'What people live on. Eat it when you are hungry.',grain:'Feeds a town, or fetches a price where the soil is thin.',fish:'Caught in the lake. Every harbour away from good water wants it.',sugar:'Maple sugar, moulded in cakes. Dear in the forts and the capital.',cloth:'By the bolt. Everybody wears out their elbows.',furs:'From the back country. The capital pays best.',...gunGoodsDesc,tools:'Saws, hammers and hatchets from a forge.'})[k]||''
const line={sort:'M5 8H27M5 16H20M5 24H13',drop:'M16 4V20M9 14L16 21 23 14M5 27H27',give:'M5 11H25M19 5L25 11 19 17M27 23H7',take:'M27 11H7M13 5L7 11 13 17M5 23H25',find:'M20 13A7 7 0 1 1 6 13 7 7 0 0 1 20 13M18 18L27 27',lock:'M8 14H24V27H8ZM11 14V9A5 5 0 0 1 21 9V14',open:'M8 14H24V27H8ZM11 14V9A5 5 0 0 1 20 7'}
const sign=k=>`<svg class="icon" viewBox="0 0 32 32" aria-hidden="true"><path d="${line[k]}"/></svg>`
const num=n=>n>=100?round(n):round(n*10)/10
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])

export function makeInventory(g,{modal,send,select,resume,note,began}){
 const guide=[]
 let origin=null
 let root=null,want=null,sel=null,focused=null,amount=0,find='',ghost=null,held=null,early=null,drawn='',dial=null,over=null
 // ---- What there is ----------------------------------------------------------
 const places=()=>nearby(g.w,g.p)
 const same=(a,b)=>!!a&&!!b&&a.at===b.at&&(a.id??a.hold??'')===(b.id??b.hold??'')
 const other=()=>want&&(places().find(c=>same(c,want))||null)
 const side=at=>{
  if(early&&performance.now()<early.until&&early[at])return early[at]
  const c=at==='pack'?g.p:other()
  if(!c)return null
  const goods=c.at==='loot'?c.goods:contents(c)
  return {goods,lay:settle(c.lay,goods)}
 }
 const open=()=>g.mode==='dialog'&&!!root?.isConnected
 const address=at=>{const c=other();return at==='pack'?'pack':c.at}
 const extra=()=>{const c=other();return c?{...(c.id!=null?{id:c.id}:{}),...(c.hold?{hold:c.hold}:{})}:{}}
 const act=(op,o)=>send('goods',{op,...extra(),...o})
 // How many of these would still go in there.
 const room=(at,k)=>{if(at==='pack')return fitInPack(g.p,k);const c=other();return c?.room?max(0,c.room(k)):Infinity}
 function show(next,focusTarget){early={...next,until:performance.now()+650,was:stamp()};paint(focusTarget)}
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
 // ---- Weapon stats & comparison ---------------------------------------------
 function weaponStats(k,grade=1,used=100){
  const mult=(.65+.0035*(used??100))*(1+.16*max(0,grade-1))
  if(isGun(k)){const u=guns[k];return {kind:'gun',k,name:nameOf(k),dmg:round(u.damage*u.pellets*mult),range:u.range,holds:u.holds,reload:u.reload,each:!!u.each}}
  if(k==='bow')return {kind:'bow',k,name:nameOf(k),dmg:round(35*mult),range:90}
  if(k==='sword'||k==='steel'||arms[k]){
   const u=arms[k],base=u?u.damage:(k==='steel'||g.p.gear?.steel?46:29)
   return {kind:'melee',k,name:nameOf(k),dmg:round(base*mult),reach:u?u.reach:2.45,delay:u?u.delay:.57}
  }
  return null
 }
 const cellWeapon=(ref,c)=>{
  const s=ref?.at&&side(ref.at)?.lay[ref.i]
  if(!s)return null
  const {grade,used}=piece(ref.at==='pack',s[0],c)
  return weaponStats(s[0],grade,used)
 }
 function compareRef(cur,curRef,c){
  if(!cur)return null
  // If another weapon is selected (or marked with A), compare directly against it.
  if(sel?.at&&curRef&&(sel.at!==curRef.at||sel.i!==curRef.i)){
   const w=cellWeapon(sel,c)
   if(w)return w
  }
  // Otherwise compare against equipped weapon, or best owned weapon of the same kind.
  const p=g.p,candidates=[p.tool,p.stowed,...(side('pack')?.lay.filter(Boolean).map(s=>s[0])||[])].filter(Boolean)
  for(const k of candidates){
   const key=k==='sword'&&p.gear?.steel?'steel':k
   if(key===cur.k||k===cur.k)continue
   const {grade,used}=piece(true,k,c),w=weaponStats(k,grade,used)
   if(w&&(k===p.tool||w.kind===cur.kind))return w
  }
  return null
 }
 function formatStats(a,b){
  if(!a)return ''
  const cmp=(val,ref,unit='',lower=false,dec=0)=>{
   const fmt=v=>dec?v.toFixed(dec):String(round(v))
   if(ref==null||abs(val-ref)<(dec?.005:.5))return `<span><b>${fmt(val)}${unit}</b></span>`
   const d=val-ref,good=lower?d<0:d>0
   return `<span><b>${fmt(val)}${unit}</b><em class="${good?'iv-up':'iv-dn'}">${d>0?'+':''}${fmt(d)}</em></span>`
  }
  const sameKind=b&&b.kind===a.kind
  const parts=[]
  parts.push(cmp(a.dmg,b?.dmg,' dmg'))
  if(a.kind==='gun'){
   parts.push(cmp(a.range,sameKind?b.range:null,' m'))
   parts.push(cmp(a.holds,sameKind?b.holds:null,a.holds===1?' rd':' rds'))
   parts.push(cmp(a.reload,sameKind?b.reload:null,a.each?' s/rd':' s',true,1))
  }else if(a.kind==='melee'){
   parts.push(cmp(a.reach,sameKind?b.reach:null,' m',false,2))
   parts.push(cmp(a.delay,sameKind?b.delay:null,' s',true,2))
  }else if(a.kind==='bow'){
   parts.push(cmp(a.range,b?.range,' m'))
  }
  return `<div class="iv-cmp">${parts.join('')}${b?`<small class="iv-vs">vs ${esc(b.name)}</small>`:''}</div>`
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
   act('arrange',{at:address(from),from:i,to:j,n,key:k});sel={at:from,i:j};focused={at:from,i:j};amount=0
   g.sound?.play('set',.5);return show({[from]:{goods:a.goods,lay}},{at:from,i:j})
  }
  const c=other(),b=side(to);if(!c||!b)return
  if(c.at==='loot'){
   if(to!=='pack')return note('You can only take things from a loot bag.')
   act('move',{from:'loot',to:'pack',key:k,n,cell:i,slot:j??undefined})
   sel=null;amount=0;g.sound?.play('lift',.65);return
  }
  if(to!=='pack'&&c.at==='held')return note('Only rewards go here.')
  if(from!=='pack'&&c.mayTake===false)return note('Only the people who run this place can take from it.')
  if(stowable(k)&&b.goods[k]){
   if(to==='pack'&&g.p.issued[k]&&!g.p.gear[k]&&!c.rack?.[k]?.[2]){
    act('move',{from:c.at,to,key:k,n:1,cell:i});sel=null;return
   }
   return note(to==='pack'?'You have one of those already.':'There is one of those in there already.')
  }
  const fits=min(n,room(to,k))
  if(fits<1)return note(to==='pack'?'You cannot carry any more.':'There is no room for more '+nameOf(k).toLowerCase()+' in there.')
  const A={goods:{...a.goods},lay:structuredClone(a.lay)},B={goods:{...b.goods},lay:structuredClone(b.lay)}
  A.goods[k]-=fits;B.goods[k]=(B.goods[k]||0)+fits
  lift(A.lay,i,k,fits);if(j!=null&&(!B.lay[j]||B.lay[j][0]===k))place(B.lay,k,fits,j)
  A.lay=settle(A.lay,A.goods);B.lay=settle(B.lay,B.goods)
  act('move',{from:address(from),to:address(to),key:k,n:fits,cell:i,...(j!=null?{slot:j}:{})})
  if(fits<n)note('Only '+fits+' would fit.')
  if(!A.lay[i])sel=null;amount=0
  g.sound?.play(to==='pack'?'lift':'set',.65);show({[from]:A,[to]:B},{at:from,i})
 }
 const across_=(at,i,n)=>{const to=at==='pack'?'side':'pack';if(to==='side'&&!other())return use(at,i);shift(at,i,to,null,n)}
 function use(at,i){
  const s=side(at)?.lay[i];if(!s)return
  if(consumeLabel(s[0])){
   if(at!=='pack'&&!other()?.mayTake)return note('You cannot take items from there.')
   send('use',{...extra(),kind:s[0],at:address(at),cell:i})
   return
  }
  if(at!=='pack')return
  const k=s[0],hand=k==='steel'?'sword':k
  if(isArmour(k))return press('don/'+k)
  if(tools.includes(hand))return press('wear/'+hand)
  if(supplies[k]){select(k);resume()}
 }
 function drop(at,i,n){
  const a=side(at),s=a?.lay[i];if(!s)return
  if(at!=='pack')return note('Take it first, then drop it.')
  const k=s[0];n=min(n??s[1],s[1])
  const A={goods:{...a.goods,[k]:a.goods[k]-n},lay:structuredClone(a.lay)};lift(A.lay,i,k,n);A.lay=settle(A.lay,A.goods)
  act('drop',{key:k,n,cell:i});if(!A.lay[i])sel=null;amount=0;g.sound?.play('thud',.4);show({pack:A},{at:'pack',i})
 }
 function split(at,i,n){
  const a=side(at),s=a?.lay[i];if(!s||s[1]<2)return
  let j=a.lay.indexOf(null);if(j<0)j=a.lay.length
  shift(at,i,at,j,min(n||half(s[1]),s[1]-1))
 }
 const tidy=at=>{const a=side(at);if(!a)return;act('sort',{at:address(at)});sel=null;show({[at]:{goods:a.goods,lay:sorted(a.goods)}},{at,i:0})}
 const matching=at=>{const a=side(at);return find?[...new Set(a.lay.filter(s=>s&&nameOf(s[0]).toLowerCase().includes(find)).map(s=>s[0]))]:null}
 function all(from){
  const c=other();if(!c)return
  if(c.at==='loot'&&from==='pack')return
  if(c.at==='held'&&from==='pack')return note('Only rewards go here.')
  const keys=matching(from);act('all',{from:address(from),to:address(from==='pack'?'side':'pack'),...(keys?{keys}:{})});sel=null;g.sound?.play(from==='pack'?'set':'lift',.8)
 }
 // ---- Drawing ----------------------------------------------------------------
 const stamp=()=>{const c=other();return JSON.stringify([pad.on,g.p.goods,g.p.lay,g.p.belt,g.p.tool,g.p.gear,g.p.issued,g.p.condition,g.p.gold,round(g.p.hp),round(g.p.food),places().map(c=>[c.at,c.id,c.hold,c.name]),c&&[c.goods,c.lay,c.locked,c.mayTake,c.rack],g.p.worn,g.w.workshop?.known])}
 const cell=(at,s,i,c)=>{
  const mine=sel?.at===at&&sel.i===i
  if(!s)return `<button class="iv-cell iv-empty${mine?' on':''}" data-cell="${at}/${i}" aria-label="Empty square"></button>`
  const [k,n]=s,p=g.p,pack=at==='pack',hand=k==='steel'?'sword':k
  const info=piece(pack,k,c),dim=find&&!nameOf(k).toLowerCase().includes(find),pin=pack?p.belt.indexOf(hand):-1
  const worn=pack&&(isArmour(k)?wornOf(p,armour[k].at)===k:p.tool===hand)
  const file=k==='axe'&&(pack?p.gear.axe:!info.entry?.[2])?'oak':k
  return `<button class="iv-cell${mine?' on':''}${worn?' held':''}${dim?' dim':''}" data-cell="${at}/${i}" data-key="${k}" aria-label="${nameOf(k)}, ${n}">${k==='gold'?'<span class="iv-coins">'+icon('gold')+'</span>':'<img alt="" draggable="false" src="/art/gear/'+file+'.webp">'}<b>${n>1?'×'+n:info.grade>1?'★'.repeat(info.grade-1):''}</b><i>${info.used!=null?info.used+'%':num(n*weightOf(k))}</i>${worn?'<u>On</u>':pin>=0?`<u>${pin+1}</u>`:''}<span>${nameOf(k)}</span></button>`
 }
 function piece(pack,k,c){
  if(!stowable(k))return {}
  if(pack)return {grade:isArmour(k)?gradeOf(g.p,k):+g.p.gear[k]||1,used:g.p.condition?.[k]}
  const entry=c?.rack?.[k],weapon=c?.weapon?.key===k?c.weapon:null
  return {entry,grade:entry?.[0]||weapon?.grade||1,used:entry?.[1]??weapon?.condition}
 }
 const grid=(at,least,c)=>{const l=side(at).lay,rows=rowsFor(l,least);return `<div class="iv-grid" data-grid="${at}">${Array.from({length:rows*across},(_,i)=>cell(at,l[i],i,c)).join('')}</div>`}
 const tool=(op,label,name,off)=>`<button class="iv-tool" data-iv="${op}" ${off?'disabled':''} title="${name}" aria-label="${name}">${sign(label)}</button>`
 function load(){
  const b=burden(g.p),A=side('pack');let w=0;for(const k in A.goods)w+=(A.goods[k]||0)*weightOf(k)
  const heavy=w>b.free,full=w/b.most
  return `<div class="iv-load${heavy?' heavy':''}" title="Above ${b.free} you walk slower. You can run until ${(b.free+b.most)/2} and always jump. Maximum ${b.most}."><span>${icon('stone')}<b>${num(w)}</b> of ${b.free}${heavy?`<em>${w>=b.most?'You cannot lift any more':'Overloaded, you walk slower'}</em>`:''}</span><i><s style="width:${min(100,full*100)}%"></s><q style="left:${b.free/b.most*100}%"></q></i></div>`
 }
 const fill=c=>{
  const A=side('side'),n=Object.values(A.goods).reduce((t,n)=>t+n,0);let w=0;for(const k in A.goods)w+=(A.goods[k]||0)*weightOf(k)
  if(c.at==='loot')return {text:c.bag?.beast?'Carcass':c.bag?.body?'Body':'Loot bag',part:null}
  if(c.weight)return {text:num(w)+' of '+c.weight+' weight',part:w/c.weight}
  if(Number.isFinite(c.limit))return {text:n+' of '+c.limit+' pieces',part:c.limit?n/c.limit:1}
  if(c.at==='store')return {text:'Room for '+(Number.isFinite(c.each)?c.each:c.room?round((A.goods.wood||0)+c.room('wood')):'plenty')+' of each',part:null}
  return {text:n+(n===1?' piece':' pieces'),part:null}
 }
 function storage(c){
  const f=fill(c),list=places()
  return `<header><div class="iv-tabs" role="tablist">${list.map((o,i)=>`<button data-iv="open/${i}" role="tab" aria-selected="${same(o,c)}" class="${same(o,c)?'on':''}" title="${esc(o.name)}">${esc(o.name)}</button>`).join('')}</div></header>
<div class="iv-bar"><div class="iv-load"><span><b>${f.text}</b>${c.mayTake===false?'<em>You can put things in here, but not take them out</em>':''}</span>${f.part!=null?`<i><s style="width:${min(100,f.part*100)}%"></s></i>`:''}</div>
${c.at==='loot'?'<button class="iv-act loot-all" data-iv="all/side">Take all</button>':tool('all/side','take','Take everything',c.mayTake===false||!A_(c))}${tool('sort/side','sort','Sort',c.mayTake===false)}${c.at==='chest'&&c.mine?tool('lock',c.locked?'lock':'open',c.locked?'Locked. Press to unlock':'Unlocked. Press to lock'):''}</div>${grid('side',5,c)}`
 }
 // What it takes, with what there is of each: every ingredient, not only the four staples.
 const costs=cost=>{const have=suppliesAt(g.w,g.p);return Object.entries(cost).map(([k,n])=>`<span title="${nameOf(k)}" class="${(have[k]||0)<n?'short':''}"><img alt="" src="/art/gear/${k}.webp">${nameOf(k)} <b>${Math.floor(have[k]||0)} / ${n}</b></span>`).join('')}
 const A_=c=>racked(c).length||Object.values(c.goods).some(n=>n>0)
 const meter=(name,v,most,kind)=>`<div class="iv-meter ${kind}"><span>${name}</span><b>${round(v)}</b><i><s style="width:${max(0,min(100,v/most*100))}%"></s></i></div>`
 function you(){
  const p=g.p,list=places(),on=k=>sel?.kit===k
  const w=wearing(p),extra=[p.gear.glass&&'Beacon lens',p.gear.bayonet&&'Musket bayonet'].filter(Boolean)
  const wear=Object.entries(bodyParts).map(([at,name])=>{const k=wornOf(p,at);return `<button class="iv-cell iv-place${k?'':' iv-bare'}${sel?.place===at?' on':''}" data-place="${at}" aria-label="${name}: ${k?armour[k].name:'nothing'}">${k?`<img alt="" draggable="false" src="/art/gear/${k}.webp">`:''}${k&&gradeOf(p,k)>1?`<b>${'★'.repeat(gradeOf(p,k)-1)}</b>`:''}<span>${k?armour[k].name:name}</span></button>`}).join('')
  return `<header><h3>You</h3>${list.length?`<div class="iv-tabs">${list.map((o,i)=>`<button data-iv="open/${i}">Open ${esc(o.name)}</button>`).join('')}</div>`:''}</header>
<div class="iv-you"><div class="iv-dial" id="turntable"></div><div class="iv-stats">${meter('Health',p.hp,100,'hp')}${meter('Food',p.food,100,'food')}
<div class="iv-guard"><span title="How much of a blow your armour stops"><b>${round(w.guard)}%</b>Blows</span><span title="How much of an arrow or a bullet your armour stops"><b>${round(w.shot)}%</b>Shots</span><span title="How well it keeps the cold out, of 100"><b>${round(w.warm)}</b>Warmth</span><span title="What your armour weighs"><b>${num(w.weight)}</b>Weight</span></div>
<p class="iv-set">${w.set?`Full set of ${makes[w.set].name.toLowerCase()}. ${makes[w.set].bonus}`:extra.length?extra.join(' · '):''}</p>
<div class="iv-skills">${Object.entries(p.skills).map(([k,n])=>`<span>${k[0].toUpperCase()+k.slice(1)} <b>${n}</b></span>`).join('')}</div></div></div>
<h4>Wearing</h4><div class="iv-wear">${wear}</div>
<h4>Make</h4><div class="iv-kit">${Object.keys(supplies).filter(k=>!supplies[k].station).map(k=>`<button class="iv-cell iv-make${on(k)?' on':''}${needs(g.w,p,k)?' short':''}" data-kit="${k}" aria-label="Make ${supplies[k].name}">${k==='gold'?'<span class="iv-coins">'+icon('gold')+'</span>':'<img alt="" draggable="false" src="/art/gear/'+k+'.webp">'}<b>+${supplies[k].batch}</b><span>${supplies[k].name}</span></button>`).join('')}</div>`
 }
 const activeRef=()=>{
  if(pad.on&&focused?.at&&side(focused.at)?.lay[focused.i])return focused
  if(sel?.at&&side(sel.at)?.lay[sel.i])return sel
  return focused?.at?focused:null
 }
 function detail(){
  const p=g.p,key=t=>pad.on?'':`<kbd>${t}</kbd>`
  if(sel?.kit){
   const k=sel.kit,r=supplies[k]
   if(r){const why=needs(g.w,p,k),fx=consumeEffects(k);return `<div class="iv-what"><b>${r.name}</b><p>${fx?fx+' ':''}${r.desc}</p></div><div class="iv-do"><div class="iv-cost">${costs(r.cost)}</div><button class="iv-act" data-iv="make/${k}" ${why?'disabled':''}>Make ${r.batch}</button>${why?`<small>${why}</small>`:''}</div>`}
   return `<div class="iv-what"><b>${title(p,k)}</b><p>${p.condition?.[k]?'Condition '+p.condition[k]+'% · ':''}${toolUse[k]?.[1]||''}</p></div><div class="iv-do"><button class="iv-act" data-iv="wear/${k}">${p.tool===k?'Put away':'Take in hand'}</button></div>`
  }
  if(sel?.place)return `<div class="iv-what"><b>${bodyParts[sel.place]}</b><p>${armourKeys.some(k=>armour[k].at===sel.place&&hasArmour(p,k)&&!armour[k].free)?'Choose a piece in your inventory to put it on.':'Nothing to put on yet. Make some at a loom, a tanner’s frame or a weapons bench.'}</p></div>`
  const ref=activeRef(),s=ref&&side(ref.at)?.lay[ref.i],c=other()
  if(!s)return `<div class="iv-what iv-help">${pad.on?'<p>Choose a stack to move, split, equip or compare.</p>':`<p><kbd>Drag</kbd> move a stack <kbd>Right drag</kbd> move half <kbd>F</kbd> ${c?'other side':'use'} <kbd>X</kbd> split <kbd>G</kbd> drop <kbd>1–8</kbd> quick slot</p>`}</div>`
  const [k,n]=s;if(!(amount>=1&&amount<=n))amount=n
  const mine=ref.at==='pack',blocked=mine?c?.at==='loot':c?.mayTake===false
  const a=isArmour(k)&&armour[k],{grade,used}=piece(mine,k,c),q=a&&piecePower(k,grade),hand=k==='steel'?'sword':k
  const verb=consumeLabel(k),action=a?(wornOf(p,a.at)===k?'Take off':'Put on'):tools.includes(hand)?(p.tool===hand?'Put away':'Take in hand'):supplies[k]?'Use':''
  const fx=consumeEffects(k)
  const wStat=weaponStats(k,grade,used),wCmp=wStat&&compareRef(wStat,ref,c)
  const facts=a?(a.at==='shield'?`Blocking uses ${round(q.breath*100)}% stamina.`:`Stops ${round(q.guard)}% of a blow and ${round(q.shot)}% of a shot. Warmth ${round(q.warm)}.`):(used!=null?'Condition '+used+'%. ':'')+(fx?fx+' ':'')
  const desc=k==='gold'?'Goes into your purse.':!mine&&c?.weapon?.key===k?'Spare weapons give tools or gun parts.':a?a.desc:about(k)||toolUse[hand]?.[1]||wares[k]?.from||''
  const cmpHtml=wStat?formatStats(wStat,wCmp):''
  return `<div class="iv-what"><b>${grade>1?grade===3?'Masterwork ':'Fine ':''}${nameOf(k)}</b>${cmpHtml}<p>${facts} ${desc}</p></div>
<div class="iv-do">${n>1?`<label class="iv-amount"><button data-iv="less" aria-label="Fewer">−</button><input type="range" min="1" max="${n}" value="${amount}" aria-label="How many"><button data-iv="more" aria-label="More">+</button><output>${amount} of ${n}</output></label>`:''}
<span>${verb?`<button class="iv-act" data-iv="use" ${!mine&&blocked?'disabled':''}>${verb}${key('R')}</button>`:''}${guided(k)?`<button class="iv-act" data-iv="guide/${k}">Uses${key('U')}</button>`:''}${c?`<button class="iv-act" data-iv="go" ${blocked?'disabled':''}>${mine?'Put in':'Take'}${key('F')}</button>`:''}${!verb&&action&&mine?`<button class="iv-act" data-iv="use">${action}${c?'':key('F')}</button>`:''}${n>1?`<button class="iv-act" data-iv="split" ${blocked?'disabled':''}>Split${key('X')}</button>`:''}${mine?`<button class="iv-act" data-iv="drop">Drop${key('G')}</button>`:''}</span></div>`
 }
 function nearestCell(at,idx){
  const gridEl=root?.querySelector(`[data-grid="${at}"]`)
  if(!gridEl)return root?.querySelector('[data-grid="pack"] [data-cell]')
  const cells=[...gridEl.querySelectorAll('[data-cell]')]
  if(!cells.length)return null
  const base=max(0,min(cells.length-1,idx||0))
  // Prefer the exact cell if filled, else the nearest filled cell in the same grid, else the exact cell.
  if(!cells[base].classList.contains('iv-empty'))return cells[base]
  for(let d=1;d<cells.length;d++){
   if(base+d<cells.length&&!cells[base+d].classList.contains('iv-empty'))return cells[base+d]
   if(base-d>=0&&!cells[base-d].classList.contains('iv-empty'))return cells[base-d]
  }
  return cells[base]
 }
 function placeFocus(el){
  if(!el)return
  el.focus({preventScroll:true})
  el.scrollIntoView({block:'nearest',inline:'nearest'})
  if(pad.on){for(const q of document.querySelectorAll('.pad-at'))if(q!==el)q.classList.remove('pad-at');el.classList.add('pad-at')}
 }
 function paint(focusTarget=null){
  if(!open())return
  if(guide.length){
   const box=root.querySelector('.mg-scroll'),focus=document.activeElement?.dataset?.iv,top=box?.scrollTop||0
   root.innerHTML=materialGuide(g,guide.at(-1))
   root.querySelector('.mg-scroll').scrollTop=top
   if(box&&focus)placeFocus(root.querySelector(`[data-iv="${focus}"]`))
   drawn=stamp();return
  }
  const c=other();if(want&&!c){want=null;sel=null;if(focused?.at==='side')focused=null}
  const keep=[...root.querySelectorAll('.iv-grid')].map(e=>[e.dataset.grid,e.scrollTop])
  const on=document.activeElement,inRoot=root.contains(on),inDo=!!on?.closest?.('.iv-do')
  const prevCell=parse(on)||(sel?.at?{at:sel.at,i:sel.i}:focused)
  const from=['cell','kit','place','iv'].find(k=>inRoot&&on.dataset?.[k]!==undefined)
  const exactSel=from&&`[data-${from}="${CSS.escape(on.dataset[from])}"]`
  const right=root.querySelector('.iv-right'),down=right?.querySelector('.iv-you')&&!c?right.scrollTop:0
  const typing=document.activeElement?.matches?.('.iv-find input')
  root.innerHTML=`<section class="iv-side"><header><h3>Inventory</h3><span class="iv-gold">${icon('gold')}<b>${g.p.gold}</b></span></header>
<div class="iv-bar">${load()}<label class="iv-find">${sign('find')}<input type="text" value="${esc(find)}" placeholder="Search" aria-label="Search" maxlength="20"></label>${tool('sort/pack','sort','Sort')}${tool('drop','drop','Drop the chosen stack',!(activeRef()?.at==='pack'&&side('pack').lay[activeRef().i]))}${tool('all/pack','give',c?'Put everything in':'Open a chest or a store first',!c||c.at==='loot')}</div>
${grid('pack',5)}</section><section class="iv-side iv-right">${c?storage(c):you()}</section>
<footer><div class="iv-detail">${detail()}</div><div class="iv-belt" id="edit-belt">${beltSlots(g.p,true)}</div></footer>`
  for(const [k,y] of keep){const e=root.querySelector(`[data-grid="${k}"]`);if(e)e.scrollTop=y}
  if(typing){const i=root.querySelector('.iv-find input');i.focus();i.setSelectionRange(99,99)}
  else if((inRoot||focusTarget)&&(pad.on||walking)){
   let target=null
   if(focusTarget?.at){
    target=nearestCell(focusTarget.at,focusTarget.i)
   }else if(exactSel&&!(inDo&&!root.querySelector(exactSel+':not(:disabled)'))){
    target=root.querySelector(exactSel+':not(:disabled)')
   }
   if(!target&&prevCell?.at)target=nearestCell(prevCell.at,prevCell.i)
   if(!target)target=nearestCell('pack',0)
   if(target){
    placeFocus(target)
    const cp=parse(target)
    if(cp)focused={at:cp.at,i:cp.i}
   }
  }
  if(down)root.querySelector('.iv-right').scrollTop=down
  const host=root.querySelector('#turntable');if(host){dial??=turntable();const ref=activeRef(),s=sel?.kit||ref&&side(ref.at)?.lay[ref.i]?.[0]||'me';dial.attach(host,s,g.p.gear,g.p,eldest(g.players,g.p));dial.render(g.clock)}
  drawn=stamp()
 }
 function syncDetail(){
  if(!open()||guide.length)return
  const box=root.querySelector('.iv-detail');if(box)box.innerHTML=detail()
  const host=root.querySelector('#turntable');if(host){dial??=turntable();const ref=activeRef(),s=sel?.kit||ref&&side(ref.at)?.lay[ref.i]?.[0]||'me';dial.attach(host,s,g.p.gear,g.p,eldest(g.players,g.p));dial.render(g.clock)}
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
   if(again){last=0;return consumeLabel(h.s[0])?use(h.from.at,h.from.i):across_(h.from.at,h.from.i)}
   sel={at:h.from.at,i:h.from.i};amount=0;return paint()
  }
  const under=document.elementFromPoint(e.clientX,e.clientY),to=parse(under),slot=under?.closest('[data-slot]'),k=h.kit||h.s[0]
  if(slot)return pin(k,+slot.dataset.slot)
  if(!h.s)return paint()
  const n=h.half?half(h.s[1]):h.s[1]
  if(to)return shift(h.from.at,h.from.i,to.at,to.i,n)
  if(!under?.closest('.iv-shell'))return drop(h.from.at,h.from.i,n)
  paint(pad.on?(target&&side('side')?.lay.some(Boolean)?{at:'side',i:0}:{at:'pack',i:0}):null)
 }
 function gearClick(t){
  const q=t.closest?.('[data-place]');if(!q)return false
  const place=q.dataset.place,k=wornOf(g.p,place),i=side('pack').lay.findIndex(s=>s?.[0]===k)
  sel=i>=0?{at:'pack',i}:{place};amount=0;paint()
  if(i>=0)root.querySelector(`[data-cell="pack/${i}"]`)?.scrollIntoView({block:'nearest'})
  return true
 }
 let last=0
 function pin(k,slot){if(k==='steel')k='sword';if(!owns(g.p,k))return note(cargoKeys.includes(k)?'Only tools and supplies go in the quick slots.':'Make one first.');send('belt',{kind:k,slot});g.sound?.play('page',.4)}
 function guideBack(){
  if(!open()||!guide.length)return false
  const k=guide.pop()
  if(origin&&!guide.length){g.openBook('resources',{resourceKey:origin.key});return true}
  paint()
  placeFocus(root.querySelector(`[data-iv="guide/${k}"]`)||nearestCell('pack',0))
  return true
 }
 function press(cmd){
  const [op,a]=cmd.split('/'),ref=activeRef(),s=ref?.at&&side(ref.at)?.lay[ref.i]
  if(op==='guide'){
   const i=guide.indexOf(a)
   if(i>=0)guide.length=i
   guide.push(a);paint()
   root.querySelector('.mg-scroll').scrollTop=0
   placeFocus(root.querySelector('[data-iv="return"]'))
   g.sound?.play('page',.4);return
  }
  if(op==='return')return guideBack()
  if(op==='map'){guide.length=0;g.openBook('resources',{resourceKey:a});return}
  if(guide.length)return
  if(op==='sort')return tidy(a)
  if(op==='all')return all(a)
  if(op==='open'){want=places()[+a]||null;sel=null;early=null;paint({at:'side',i:0});const sg=root.querySelector('[data-grid=side]');if(sg)sg.scrollTop=0;return}
  if(op==='lock'){const c=other();if(c?.mine)act('lock',{locked:!c.locked});return}
  if(op==='make')return send('pack',{kind:a})
  if(op==='don'){send('wear',{kind:a});g.sound?.play('page',.5);if(pad.on&&document.activeElement?.closest?.('.iv-do'))padBack();return}
  if(op==='wear'){select(g.p.tool===a?'hands':a);return resume()}
  if(!s)return
  if(op==='less'||op==='more'){amount=min(s[1],max(1,(amount||s[1])+(op==='more'?1:-1)));return paint()}
  if(op==='go')return across_(ref.at,ref.i,amount||undefined)
  if(op==='use')return use(ref.at,ref.i)
  if(op==='split')return split(ref.at,ref.i,amount<s[1]?amount:0)
  if(op==='drop')return drop(ref.at,ref.i,amount||undefined)
 }
 // Keys work on the square under the mouse, or on the chosen one.
 let hover=null,walking=false
 function key(k){
  if(!open())return false
  if(guide.length)return true
  if(/^Arrow/.test(k))walking=true
  const c=!pad.on&&hover&&side(hover.at)?.lay[hover.i]?hover:sel?.at?sel:null,n=c&&sel?.at===c.at&&sel.i===c.i&&amount?amount:undefined
  if(/^Digit[1-8]$/.test(k)){const what=sel?.kit||c&&side(c.at)?.lay[c.i]?.[0];if(what)pin(what,+k[5]-1);return !!what}
  if(!c||!side(c.at)?.lay[c.i])return false
  if(k==='KeyR'&&consumeLabel(side(c.at).lay[c.i][0])){use(c.at,c.i);return true}
  if(k==='KeyU'){
   const what=side(c.at).lay[c.i][0]
   if(guided(what)){sel=c;press('guide/'+what)}
   return true
  }
  if(k==='KeyF')across_(c.at,c.i,n);else if(k==='KeyX')split(c.at,c.i,n<side(c.at).lay[c.i][1]?n:0);else if(k==='KeyG')drop(c.at,c.i,n);else return false
  return true
 }
 function show_(target){
  guide.length=0;origin=null;hover=null;want=target||null;sel=null;focused=null;amount=0;find='';early=null;began()
  modal('Inventory','<div class="iv"></div>','',true)
  const shell=document.querySelector('#dialog .panel');shell.classList.add('iv-shell');root=shell.querySelector('.iv')
  root.addEventListener('pointerdown',start);root.addEventListener('contextmenu',e=>e.preventDefault())
  root.addEventListener('pointerover',e=>{const c=parse(e.target);hover=c&&{at:c.at,i:c.i}})
  root.addEventListener('focusin',e=>{
   const c=parse(e.target)
   if(!c)return
   if(!focused||focused.at!==c.at||focused.i!==c.i){
    focused={at:c.at,i:c.i}
    amount=0
    if(pad.on)syncDetail()
   }
  })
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
   sel={at:c.at,i:c.i};focused={at:c.at,i:c.i};amount=0;paint()
  })
  root.addEventListener('input',e=>{
   if(e.target.type==='range'){amount=+e.target.value;const o=root.querySelector('.iv-amount output');if(o)o.textContent=amount+' of '+e.target.max}
   else{find=e.target.value.trim().toLowerCase();for(const el of root.querySelectorAll('.iv-cell[data-cell]:not(.iv-empty)')){const c=parse(el);el.classList.toggle('dim',!!find&&!nameOf(side(c.at).lay[c.i][0]).toLowerCase().includes(find))}}
  })
  // A slider that keeps the keys to itself would swallow the next F.
  root.addEventListener('change',e=>{if(e.target.type==='range'&&!pad.on)e.target.blur()})
  paint(pad.on?(target&&side('side')?.lay.some(Boolean)?{at:'side',i:0}:{at:'pack',i:0}):null)
 }
 addEventListener('pointermove',drag);addEventListener('pointerup',finish);addEventListener('pointercancel',finish)
 function quickUse(el,perform=false){
  const c=parse(el),s=c&&side(c.at)?.lay[c.i],k=s?.[0]
  if(!k)return ''
  const o=other(),mine=c.at==='pack'
  if(o){
   const blocked=mine?o.at==='loot':o.mayTake===false
   if(blocked)return ''
   if(perform)across_(c.at,c.i)
   return mine?'Move all':'Take all'
  }
  const label=consumeLabel(k)
  if(label){if(perform)use(c.at,c.i);return label}
  if(mine){
   const hand=k==='steel'?'sword':k
   if(isArmour(k)){const l=wornOf(g.p,armour[k].at)===k?'Take off':'Put on';if(perform)press('don/'+k);return l}
   if(tools.includes(hand)){const l=g.p.tool===hand?'Put away':'Take in hand';if(perform)press('wear/'+hand);return l}
   if(supplies[k]){if(perform)use(c.at,c.i);return 'Use'}
  }
  return ''
 }
 function padMoveOne(el){
  const c=parse(el),s=c&&side(c.at)?.lay[c.i],o=other()
  if(!s)return false
  if(o){
   if(o.at==='loot')return false
   if(c.at!=='pack'&&o.mayTake===false)return false
   across_(c.at,c.i,1);return true
  }
  return false
 }
 function padSplit(el){
  const c=parse(el),s=c&&side(c.at)?.lay[c.i]
  if(!s||s[1]<2)return false
  split(c.at,c.i);return true
 }
 function padBack(){
  if(!open())return false
  if(guide.length)return guideBack()
  const at=document.activeElement
  if(at?.closest?.('.iv-do')){
   const ref=focused||sel
   placeFocus(nearestCell(ref?.at||'pack',ref?.i||0))
   return true
  }
  if(sel){sel=null;amount=0;paint(focused||{at:'pack',i:0});return true}
  return false
 }
 function padHint(el){
  if(!open()||guide.length)return null
  const inDo=!!el?.closest?.('.iv-do')
  const c=parse(el),s=c&&side(c.at)?.lay[c.i],o=other()
  return {inDo,hasOther:!!o,isLoot:o?.at==='loot',hasItem:!!s,n:s?.[1]||0,selected:!!sel,xLabel:quickUse(el)}
 }
 return {open:show_,guideBack,key,tend,loot,quickUse,padMoveOne,padSplit,padBack,padHint,
  inspect(site){show_();origin=site;press('guide/'+site.k)},
  get isOpen(){return open()},
  // Called while the page is up: true to the lake as soon as it has answered.
  update(){if(!open()||held)return;const s=stamp();if(early&&(s!==early.was||performance.now()>early.until)){early=null;paint()}else if(!early&&s!==drawn)paint()},
  render:t=>root?.isConnected&&!guide.length&&dial?.render(t)}
}
