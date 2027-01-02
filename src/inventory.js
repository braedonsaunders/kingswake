import {practiceReady} from './fencing.js'
import {crowns,copper,pileOf,coinRate} from '../shared/purse.js'
import {maxHealth,maxStamina} from '../shared/growth.js'
import {will} from '../shared/will.js'
import {bowRange} from '../shared/combat.js'
import {powerAt,focusPower} from '../shared/ladder.js'
import {wardrobe} from './armourRack.js'
import {guided,materialGuide} from './materialGuide.js'
import './inventory.css'
import {consumeLabel,consumeEffects} from '../shared/consume.js'
import {pad,cap} from './pad.js'
import {icon} from './icons.js'
import {turntable,beltSlots} from './pack.js'
import {eldest} from './dress.js'
import {pouch,nearby,burden,cargoKeys,suppliesAt} from '../shared/goods.js'
import {wares} from '../shared/market.js'
import {supplies,toolUse,title,owns,needs} from '../shared/kit.js'
import {tools} from '../shared/rules.js'
import {settle,arrange,place,lift,sorted,weightOf,weigh,across,rowsFor,half} from '../shared/slots.js'
import {armour,isArmour,places as bodyParts,makes,wornOf,hasArmour,armourTier,piecePower,heavyPiece,wearing,armourKeys} from '../shared/armour.js'
import {contents,racked,stowable} from '../shared/gear.js'
import {nameOf} from './itemName.js'
import {guns,isGun,gunGoodsDesc} from '../shared/arms.js'
import {arms} from '../shared/weapons.js'
// What you carry, square by square, and beside it whatever stands open in front
// of you. Whatever is under the pointer, or under the frame a controller moves,
// is what is meant: one press sends it across, and nothing has to be chosen
// first. Dragging still puts a stack on a square of its own.
// The lake decides what really happens; this shows it a moment early.
const {round,floor,max,min,abs}=Math
const about=k=>supplies[k]?.desc||({wood:'For building, and for the fire.',stone:'For walls, footings and forts.',ore:'For tools, nails and guns.',food:'What people live on. Eat it when you are hungry.',grain:'Feeds a town, or fetches a price where the soil is thin.',fish:'Caught in the lake. Every harbour away from good water wants it.',sugar:'Maple sugar, moulded in cakes. Dear in the forts and the capital.',cloth:'By the bolt. Everybody wears out their elbows.',furs:'From the back country. The capital pays best.',...gunGoodsDesc,tools:'Saws, hammers and hatchets from a forge.'})[k]||''
const line={sort:'M5 8H27M5 16H20M5 24H13',drop:'M16 4V20M9 14L16 21 23 14M5 27H27',give:'M5 11H25M19 5L25 11 19 17M27 23H7',take:'M27 11H7M13 5L7 11 13 17M5 23H25',find:'M20 13A7 7 0 1 1 6 13 7 7 0 0 1 20 13M18 18L27 27',lock:'M8 14H24V27H8ZM11 14V9A5 5 0 0 1 21 9V14',open:'M8 14H24V27H8ZM11 14V9A5 5 0 0 1 20 7'}
const sign=k=>`<svg class="icon" viewBox="0 0 32 32" aria-hidden="true"><path d="${line[k]}"/></svg>`
const num=n=>n>=100?round(n):round(n*10)/10
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])

export function makeInventory(g,{modal,send,select,resume,note,began}){
 const guide=[]
 let rack=false,tier=1
 let origin=null
 let root=null,want=null,sel=null,focused=null,look=null,more=false,carry=null,amount=0,find='',ghost=null,held=null,early=null,drawn='',dial=null,over=null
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
 const real=at=>{const c=at==='pack'?g.p:other();return c?c.at==='loot'?c.goods:contents(c):{}}
 // How many of these still fit, counting moves that are already on the wire.
 function room(at,k){
  const unit=weightOf(k)
  if(at==='pack'){
   if(!(unit>0))return 0
   return max(0,floor((400-weigh(side('pack').goods)+1e-9)/unit))
  }
  const c=other();if(!c)return 0
  if(c.at==='loot'||c.at==='held')return 0
  const cur=side('side').goods
  if(c.weight)return unit>0?max(0,floor((c.weight-weigh(cur)+1e-9)/unit)):0
  if(Number.isFinite(c.limit)){
   const used=Object.values(cur).reduce((t,n)=>t+(n||0),0)
   return max(0,c.limit-used)
  }
  if(c.room){
   const delta=(cur[k]||0)-(real('side')[k]||0)
   return max(0,c.room(k)-delta)
  }
  return Infinity
 }
 // Several presses may be on their way at once. What is shown stays shown until
 // the lake has caught up with all of them, or has had time enough to refuse.
 function show(next,focusTarget){early={...early&&performance.now()<early.until?early:{},...next,until:performance.now()+1400};paint(focusTarget)}
 const caughtUp=()=>['pack','side'].every(at=>{const a=early[at]?.goods;if(!a)return true;const b=real(at);return Object.keys({...a,...b}).every(k=>(a[k]||0)===(b[k]||0))})
 // Everybody nearby sees the lid of a chest go up, and down again.
 let lid=null,search=null
 function loot(c,at=performance.now()){
  search={id:c.id,at}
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
 function weaponStats(k,tier=1,used=100){
  const mult=(.65+.0035*(used??100))*powerAt(tier)
  if(isGun(k)){const u=guns[k];return {kind:'gun',k,name:nameOf(k),dmg:round(u.damage*u.pellets*mult),range:u.range,holds:u.holds,reload:u.reload}}
  if(k==='bow'||k==='crossbow')return {kind:'bow',k,name:nameOf(k),dmg:round((arms[k]?.damage||35)*mult),range:arms[k]?.reach||bowRange}
  if(k==='sword'||k==='steel'||arms[k]){
   const u=arms[k],base=u?u.damage:(k==='steel'||g.p.gear?.steel?46:29)
   return {kind:'melee',k,name:nameOf(k),dmg:round(base*mult),reach:u?u.reach:2.45,delay:u?u.delay:.57}
  }
  return null
 }
 const cellWeapon=(ref,c)=>{
  const s=ref?.at&&side(ref.at)?.lay[ref.i]
  if(!s)return null
  const {tier,used}=piece(ref.at==='pack',s[0],c)
  return weaponStats(s[0],tier,used)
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
   const {tier,used}=piece(true,k,c),w=weaponStats(k,tier,used)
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
   parts.push(cmp(a.reload,sameKind?b.reload:null,' s',true,1))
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
   act('arrange',{at:address(from),from:i,to:j,n,key:k});sel=other()||pad.on?null:{at:from,i:j};focused={at:from,i:j};amount=0;more=false
   g.sound?.play('set',.5);return show({[from]:{goods:a.goods,lay}},{at:from,i:j})
  }
  const c=other(),b=side(to);if(!c||!b)return
  if(c.at==='loot'){
   if(to!=='pack')return note('You can only take things from a loot bag.')
   const special=k==='gold'||c.weapon?.key===k
   const fits=k==='gold'?s[1]:special?n:min(n,room('pack',k))
   if(k!=='gold'&&fits<1)return note('You cannot carry any more.')
   act('move',{from:'loot',to:'pack',key:k,n:fits,cell:i,slot:j??undefined})
   const A={goods:{...a.goods,[k]:a.goods[k]-fits},lay:structuredClone(a.lay)};lift(A.lay,i,k,fits);A.lay=settle(A.lay,A.goods)
   const next={[from]:A}
   if(!special){
    const B={goods:{...b.goods,[k]:(b.goods[k]||0)+fits},lay:structuredClone(b.lay)}
    if(j!=null&&(!B.lay[j]||B.lay[j][0]===k))place(B.lay,k,fits,j)
    B.lay=settle(B.lay,B.goods);next.pack=B
   }
   if(fits<n)note('Only '+fits+' would fit.')
   sel=null;more=false;amount=0;g.sound?.play('lift',.65);return show(next,{at:from,i})
  }
  if(to!=='pack'&&c.at==='held')return note('Only rewards go here.')
  if(from!=='pack'&&c.mayTake===false)return note('Only the people who run this place can take from it.')
  if(stowable(k)&&b.goods[k]){
   if(to==='pack'&&g.p.issued[k]&&!g.p.gear[k]&&!c.rack?.[k]?.[2]){
    act('move',{from:c.at,to,key:k,n:1,cell:i});sel=null;more=false;return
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
  sel=null;more=false;amount=0
  g.sound?.play(to==='pack'?'lift':'set',.65);show({[from]:A,[to]:B},{at:from,i})
 }
 const across_=(at,i,n)=>{const to=at==='pack'?'side':'pack';if(to==='side'&&!other())return use(at,i);shift(at,i,to,null,n)}
 function use(at,i){
  const s=side(at)?.lay[i];if(!s)return
  if(at==='pack'&&pouch(s[0]))return act('unseal',{key:s[0],cell:i})
  if(consumeLabel(s[0])){
   if(at!=='pack'&&!other()?.mayTake)return note('You cannot take items from there.')
   send('use',{...extra(),kind:s[0],at:address(at),cell:i})
   return
  }
  if(at!=='pack'||!useName(at,i))return
  const k=s[0],hand=k==='steel'?'sword':k
  if(isArmour(k))return press('don/'+k)
  if(tools.includes(hand))return press('wear/'+hand)
  if(supplies[k]){select(k);resume()}
 }
 // The one thing a square is for. With something open beside the pack that is to
 // send it over; otherwise to eat it, wear it, or take it in hand.
 function primary(at,i){
  const s=side(at)?.lay[i]
  if(carry){const f=carry;carry=null;return f.at===at&&f.i===i||!side(f.at)?.lay[f.i]?paint({at,i}):shift(f.at,f.i,at,i)}
  if(!s)return
  if(other())return across_(at,i)
  if(useName(at,i))return use(at,i)
  openMore(at,i)
 }
 function openMore(at,i){
  const s=side(at)?.lay[i];if(!s)return false
  sel={at,i};focused={at,i};look=sel;amount=s[1];more=true;paint()
  if(pad.on||walking)placeFocus(root.querySelector('.iv-pop .iv-act:enabled')||root.querySelector('.iv-pop input[type=range]')||root.querySelector('.iv-pop button:enabled'))
  return true
 }
 // What using it would be called, if there is any use in it here.
 function useName(at,i){
  const k=side(at)?.lay[i]?.[0],hand=k==='steel'?'sword':k;if(!k)return ''
  if(at==='pack'&&pouch(k))return 'Open · '+pouch(k).silver+' silver'
  if(consumeLabel(k))return at==='pack'||other()?.mayTake?consumeLabel(k):''
  if(at!=='pack')return ''
  // Nobody holds the reins and an axe.
  if(g.p.travel?.ride&&!isArmour(k))return ''
  return isArmour(k)?wornOf(g.p,armour[k].at)===k?'Take off':'Put on':tools.includes(hand)?g.p.tool===hand?'Put away':'Take in hand':supplies[k]?'Use':''
 }
 function make(k){const why=needs(g.w,g.p,k);if(why)return note(why);send('pack',{kind:k});g.sound?.play('page',.4)}
 function drop(at,i,n){
  const a=side(at),s=a?.lay[i];if(!s)return
  if(at!=='pack')return note('Take it first, then drop it.')
  const k=s[0];n=min(n??s[1],s[1])
  const A={goods:{...a.goods,[k]:a.goods[k]-n},lay:structuredClone(a.lay)};lift(A.lay,i,k,n);A.lay=settle(A.lay,A.goods)
  act('drop',{key:k,n,cell:i});sel=null;more=false;amount=0;g.sound?.play('thud',.4);show({pack:A},{at:'pack',i})
 }
 function split(at,i,n){
  const a=side(at),s=a?.lay[i];if(!s||s[1]<2)return
  let j=a.lay.indexOf(null);if(j<0)j=a.lay.length
  shift(at,i,at,j,min(n||half(s[1]),s[1]-1))
 }
 const tidy=at=>{const a=side(at);if(!a)return;act('sort',{at:address(at)});sel=null;more=false;show({[at]:{goods:a.goods,lay:sorted(a.goods)}},{at,i:0})}
 const matching=at=>{const a=side(at);return find?[...new Set(a.lay.filter(s=>s&&nameOf(s[0]).toLowerCase().includes(find)).map(s=>s[0]))]:null}
 function all(from){
  const c=other();if(!c)return
  if(c.at==='loot'&&from==='pack')return note('You can only take things from a loot bag.')
  if(c.at==='held'&&from==='pack')return note('Only rewards go here.')
  if(c.mayTake===false&&from==='side')return note('Only the people who run this place can take from it.')
  const keys=matching(from);early=null;sel=null;more=false
  act('all',{from:address(from),to:address(from==='pack'?'side':'pack'),...(keys?{keys}:{})})
  g.sound?.play(from==='pack'?'set':'lift',.8)
 }
 // ---- Drawing ----------------------------------------------------------------
 const stamp=()=>{const c=other();return JSON.stringify([pad.on,!!carry,g.p.god,g.p.goods,g.p.lay,g.p.belt,g.p.tool,g.p.gear,g.p.issued,g.p.condition,g.p.gold,round(g.p.hp),round(g.p.food),round(g.p.stamina),round(g.p.will),maxHealth(g.p),maxStamina(g.p),will(g.p).max,places().map(c=>[c.at,c.id,c.hold,c.name]),c&&[c.goods,c.crowns,c.lay,c.locked,c.mayTake,c.rack],g.p.worn,g.w.workshop?.known])}
 const cell=(at,s,i,c)=>{
  const mine=(more||!other())&&sel?.at===at&&sel.i===i||carry?.at===at&&carry.i===i
  if(!s)return `<button class="iv-cell iv-empty${mine?' on':''}" data-cell="${at}/${i}" aria-label="Empty square"></button>`
  const [k,n]=s,p=g.p,pack=at==='pack',hand=k==='steel'?'sword':k
  const info=piece(pack,k,c),dim=find&&!nameOf(k).toLowerCase().includes(find),pin=pack?p.belt.indexOf(hand):-1
  const worn=pack&&(isArmour(k)?wornOf(p,armour[k].at)===k:p.tool===hand)
  const file=k==='axe'&&(pack?p.gear.axe:!info.entry?.[2])?'oak':k
  return `<button class="iv-cell${mine?' on':''}${worn?' held':''}${dim?' dim':''}" data-cell="${at}/${i}" data-key="${k}" aria-label="${nameOf(k)}, ${k==='gold'?crowns(n):n}">${k==='gold'?'<span class="iv-coins">'+icon(pileOf(copper(n)))+'</span>':'<img alt="" draggable="false" src="/art/gear/'+file+'.webp">'}<b>${k==='gold'?crowns(n,true):n>1?'×'+n:info.tier>1?'T'+info.tier:''}</b><i>${weightOf(k)?num(n*weightOf(k))+' lb':''}</i>${info.used!=null&&info.used<100?`<em class="iv-fit${info.used<30?' bad':''}" title="Condition ${round(info.used)}%"><s style="width:${max(4,info.used)}%"></s></em>`:''}${worn?'<u>On</u>':pin>=0?`<u>${pin+1}</u>`:''}<span>${nameOf(k)}</span></button>`
 }
 function piece(pack,k,c){
  if(!stowable(k))return {}
  if(pack)return {tier:isArmour(k)?armourTier(g.p,k):+g.p.gear[k]||1,used:g.p.condition?.[k]}
  const entry=c?.rack?.[k],weapon=c?.weapon?.key===k?c.weapon:null
  return {entry,tier:entry?.[0]||weapon?.tier||1,used:entry?.[1]??weapon?.condition}
 }
 const grid=(at,least,c)=>{const l=side(at).lay,rows=rowsFor(l,least);return `<div class="iv-grid" data-grid="${at}">${Array.from({length:rows*across},(_,i)=>cell(at,l[i],i,c)).join('')}</div>`}
 const tool=(op,label,name,off)=>`<button class="iv-tool" data-iv="${op}" ${off?'disabled':''} title="${name}" aria-label="${name}">${sign(label)}</button>`
 function load(){
  const b=burden(g.p),A=side('pack');let w=0;for(const k in A.goods)w+=(A.goods[k]||0)*weightOf(k)
  const heavy=w>b.free,full=w/b.most,over=w-b.free
  // Where it all sits, so that the total can be believed: the same numbers as on the squares.
  const parts=[['Goods',k=>!stowable(k)],['Weapons and tools',k=>stowable(k)&&!isArmour(k)],['Armour',isArmour]].map(([name,is])=>[name,Object.keys(A.goods).reduce((t,k)=>is(k)?t+(A.goods[k]||0)*weightOf(k):t,0)]).filter(o=>o[1]>0)
  const most=heavy?Object.keys(A.goods).map(k=>[k,(A.goods[k]||0)*weightOf(k)]).sort((a,b)=>b[1]-a[1]).slice(0,3).filter(o=>o[1]>0):[]
  return `<div class="iv-load${heavy?' heavy':''}" title="Above ${b.free} lb you walk slower. You can run until ${(b.free+b.most)/2} lb and always jump. ${b.most} lb is the most you can lift."><span>${icon('stone')}<b>${num(w)}</b> of ${b.free} lb${heavy?`<em>${w>=b.most?'You cannot lift any more':num(over)+' lb too much, you walk slower'}</em>`:''}</span><i><s style="width:${min(100,full*100)}%"></s><q style="left:${b.free/b.most*100}%"></q></i><small>${parts.map(([name,n])=>name+' '+num(n)).join(' · ')}${most.length?' &nbsp; Heaviest: '+most.map(([k,n])=>nameOf(k)+' '+num(n)).join(', '):''}</small></div>`
 }
 const fill=c=>{
  const A=side('side'),n=Object.values(A.goods).reduce((t,n)=>t+n,0);let w=0;for(const k in A.goods)w+=(A.goods[k]||0)*weightOf(k)
  if(c.at==='loot')return {text:c.bag?.beast?'Carcass':c.bag?.body?'Body':'Loot bag',part:null}
  if(c.weight)return {text:num(w)+' of '+c.weight+' lb',part:w/c.weight}
  if(Number.isFinite(c.limit))return {text:n+' of '+c.limit+' pieces',part:c.limit?n/c.limit:1}
  if(c.at==='store')return {text:'Room for '+(Number.isFinite(c.each)?c.each:c.room?round((A.goods.wood||0)+c.room('wood')):'plenty')+' of each',part:null}
  return {text:n+(n===1?' piece':' pieces'),part:null}
 }
 // The money the town keeps, which builds and buys for everybody who runs it.
 function till(c){
  const act=(way,n,text)=>`<button class="iv-act" data-iv="crowns/${way}${n}" ${n>0?'':'disabled'}>${text}</button>`,mine=g.p.gold,ten=(n,verb)=>act(verb==='Put in'?'':'-',min(10,n),verb+' '+crowns(n>0?min(10,n):10,true))
  return `<div class="iv-till">${c.mayTake&&g.equipment?.armoury(c.hold)?'<button class="iv-act" data-iv="armoury">Armoury</button>':''}<span class="iv-gold">${icon(pileOf(copper(c.crowns)))}<b>${crowns(c.crowns,true)}</b> in the store</span>${ten(mine,'Put in')}${act('',mine,'Put in all')}${c.mayTake===false?'':ten(c.crowns,'Take')+act('-',c.crowns,'Take all')}</div>`
 }
 function storage(c){
  const f=fill(c),list=places()
  return `<header><div class="iv-tabs" role="tablist">${list.map((o,i)=>`<button data-iv="open/${i}" role="tab" aria-selected="${same(o,c)}" class="${same(o,c)?'on':''}" title="${esc(o.name)}">${esc(o.name)}</button>`).join('')}</div></header>
<div class="iv-bar"><div class="iv-load"><span><b>${f.text}</b>${c.mayTake===false?'<em>You can put things in here, but not take them out</em>':''}</span>${f.part!=null?`<i><s style="width:${min(100,f.part*100)}%"></s></i>`:''}</div>
${c.at==='loot'?'<button class="iv-act loot-all" data-iv="all/side">Take all</button>':tool('all/side','take','Take everything',c.mayTake===false||!A_(c))}${tool('sort/side','sort','Sort',c.mayTake===false)}${c.at==='chest'&&c.mine?tool('lock',c.locked?'lock':'open',c.locked?'Locked. Press to unlock':'Unlocked. Press to lock'):''}</div>${c.at==='store'?till(c):''}${grid('side',5,c)}`
 }
 // What it takes, with what there is of each: every ingredient, not only the four staples.
 const costs=cost=>{const have=suppliesAt(g.w,g.p);return Object.entries(cost).map(([k,n])=>`<span title="${nameOf(k)}" class="${(have[k]||0)<n?'short':''}"><img alt="" src="/art/gear/${k}.webp">${nameOf(k)} <b>${floor(have[k]||0)} / ${n}</b></span>`).join('')}
 const A_=c=>racked(c).length||Object.values(c.goods).some(n=>n>0)
 const meter=(name,v,most,kind)=>`<div class="iv-meter ${kind}"><span>${name}</span><b>${round(v)} / ${most}</b><i><s style="width:${max(0,min(100,v/most*100))}%"></s></i></div>`
 function you(){
  const p=g.p,pool=will(p),list=places(),on=k=>sel?.kit===k
  const w=wearing(p),extra=[p.gear.glass&&'Beacon lens',p.gear.bayonet&&'Musket bayonet'].filter(Boolean)
  const wear=Object.entries(bodyParts).map(([at,name])=>{const k=wornOf(p,at);return `<button class="iv-cell iv-place${k?'':' iv-bare'}${sel?.place===at?' on':''}" data-place="${at}" aria-label="${name}: ${k?armour[k].name:'nothing'}">${k?`<img alt="" draggable="false" src="/art/gear/${k}.webp">`:''}${k&&armourTier(p,k)>1?`<b>${'T'+armourTier(p,k)}</b>`:''}<span>${k?armour[k].name:name}</span></button>`}).join('')
  return `<header><h3>You</h3>${practiceReady(g)?`<button class="iv-act" data-iv="practice">${p.practice?'End practice':g.townAt?.()?'Practise with the watch':'Practise with Annis'}</button>`:''}${list.length?`<div class="iv-tabs">${list.map((o,i)=>`<button data-iv="open/${i}">Open ${esc(o.name)}</button>`).join('')}</div>`:''}</header>
<div class="iv-you"><div class="iv-dial" id="turntable"></div><div class="iv-stats">${meter('Health',p.hp,maxHealth(p),'hp')}${meter('Food',p.food,100,'food')}${meter('Stamina',p.stamina??maxStamina(p),maxStamina(p),'stamina')}${meter('Will',pool.now,pool.max,'will')}
<div class="iv-guard"><span title="How much of a blow your armour stops"><b>${round(w.guard)}%</b>Blows</span><span title="How much of an arrow or a bullet your armour stops"><b>${round(w.shot)}%</b>Shots</span><span title="How well it keeps the cold out, of 100"><b>${round(w.warm)}</b>Warmth</span><span title="What your armour weighs"><b>${num(w.weight)}</b>Weight</span></div>
<p class="iv-set">${w.set?`Full set of ${makes[w.set].name.toLowerCase()}. ${makes[w.set].bonus}`:extra.length?extra.join(' · '):''}</p></div></div>
<h4>Wearing</h4><div class="iv-wear">${wear}</div>
<h4>Make</h4><div class="iv-kit">${Object.keys(supplies).filter(k=>!supplies[k].station).map(k=>`<button class="iv-cell iv-make${on(k)?' on':''}${needs(g.w,p,k)?' short':''}" data-kit="${k}" aria-label="Make ${supplies[k].name}">${k==='gold'?'<span class="iv-coins">'+icon('gold')+'</span>':'<img alt="" draggable="false" src="/art/gear/'+k+'.webp">'}<b>+${supplies[k].batch}</b><span>${supplies[k].name}</span></button>`).join('')}</div>`
 }
 // What the words at the foot of the page are about: the stack whose popover is
 // open, then whatever is highlighted or pointed at, then the one chosen for reading.
 const activeRef=()=>{
  const full=q=>q?.at&&side(q.at)?.lay[q.i]?q:null
  if(more)return full(sel)
  if(pad.on||walking)return full(focused)
  return other()?full(look):full(sel)||full(look)
 }
 // Controller actions on a single stack, in plain words.
 function squarePadMoves(at,i){
  const s=side(at)?.lay[i];if(!s)return []
  const c=other(),list=[],mine=at==='pack',n=s[1]
  const blocked=c&&(mine?c.at==='loot'||c.at==='held':c.mayTake===false)
  const over=mine?'Put in':'Take',halfLabel=n>1?(mine?'Put half in':'Take half'):(mine?'Put in 1':'Take 1')
  const use_=useName(at,i)
  if(c&&!blocked){
   list.push(['A',over])
   if(s[0]!=='gold')list.push(['X',halfLabel,()=>shift(at,i,mine?'side':'pack',null,half(n))])
  }
  if(!c)list.push(['A',use_||'More'])
  if(!c&&n>1)list.push(['X','Split',()=>split(at,i)])
  if(c&&use_)list.push(['Y',use_,()=>use(at,i)])
  if(!c)list.push(['Y','Drop',()=>drop(at,i)])
  list.push(['R3','More',()=>openMore(at,i)])
  return list
 }
 function detail(){
  const p=g.p,way=(t,label)=>label?`<span class="iv-way"><kbd>${t}</kbd>${label}</span>`:'',c=other()
  const padWay=(b,label)=>label?`<span class="iv-way">${b.split(' ').map(cap).join('')}${label}</span>`:''
  const thing=more?null:pad.on||walking?look:look?.kit||look?.place?look:sel&&!sel.at?sel:null
  if(carry){
   const k=side(carry.at)?.lay[carry.i]?.[0]
   const strip=pad.on?`<div class="iv-do iv-ways"><span>${padWay('A','Put it here')}${padWay('B','Cancel')}</span></div>`:''
   return `<div class="iv-what"><b>${nameOf(k||'')}</b><p>Choose the square to put it on.</p></div>${strip}`
  }
  if(thing?.kit){
   const k=thing.kit,r=supplies[k]
   if(r){
    const why=needs(g.w,p,k),fx=consumeEffects(k)
    const hint=why?`<small>${why}</small>`:`<span>${pad.on?padWay('A','Make '+r.batch):way('Click','Make '+r.batch)}</span>`
    return `<div class="iv-what"><b>${r.name}</b><p>${fx?fx+' ':''}${r.desc}</p></div><div class="iv-do"><div class="iv-cost">${costs(r.cost)}</div>${hint}</div>`
   }
   return `<div class="iv-what"><b>${title(p,k)}</b><p>${p.condition?.[k]?'Condition '+p.condition[k]+'% · ':''}${toolUse[k]?.[1]||''}</p></div><div class="iv-do">${pad.on?`<span>${padWay('A',p.tool===k?'Put away':'Take in hand')}</span>`:`<button class="iv-act" data-iv="wear/${k}">${p.tool===k?'Put away':'Take in hand'}</button>`}</div>`
  }
  if(thing?.place){
   const k=wornOf(p,thing.place)
   if(k)return `<div class="iv-what"><b>${armour[k].name}</b><p>${armour[k].desc}</p></div><div class="iv-do"><span>${armour[k].free?'':pad.on?padWay('A','Take off'):way('Click','Take off')}</span></div>`
   return `<div class="iv-what"><b>${bodyParts[thing.place]}</b><p>${armourKeys.some(k=>armour[k].at===thing.place&&hasArmour(p,k)&&!armour[k].free)?'Choose a piece in your inventory to put it on.':'Nothing to put on yet. Make some at a loom, a tanner’s frame or a weapons bench.'}</p></div>`
  }
  if(rack)return '<div class="iv-what"><b>Free in God mode</b><p>Choose a tier, then wear a set or pick one piece. Scroll down for weapons and ammunition.</p></div>'
  const ref=activeRef(),s=ref&&side(ref.at)?.lay[ref.i]
  if(!s){
   if(pad.on)return `<div class="iv-what iv-help"><p>Move to a stack to see what it is and what you can do with it.</p></div>`
   return `<div class="iv-what iv-help">${c?`<p><kbd>Click</kbd> put in or take <kbd>Right click</kbd> half <kbd>Drag</kbd> place or drop</p>`:`<p><kbd>Double click</kbd> use <kbd>Drag</kbd> move <kbd>Right click</kbd> split <kbd>G</kbd> drop <kbd>1-8</kbd> quick slot</p>`}</div>`
  }
  const [k,n]=s;if(!(amount>=1&&amount<=n))amount=n
  const mine=ref.at==='pack',blocked=mine?c?.at==='loot'||c?.at==='held':c?.mayTake===false
  const a=isArmour(k)&&armour[k],{tier,used}=piece(mine,k,c),q=a&&piecePower(k,tier),hand=k==='steel'?'sword':k
  const verb=useName(ref.at,ref.i),fx=consumeEffects(k)
  const wStat=weaponStats(k,tier,used),wCmp=wStat&&compareRef(wStat,ref,c)
  const focus=['wand','staff'].includes(k)&&focusPower({tool:k,gear:{[k]:tier}})
  const facts=focus?'Spells ×'+focus.power.toFixed(2)+' · Will cost '+round(100*focus.thrift)+'%. ':k==='cloak'?'+'+q.will+' Will · +'+round(q.power*100)+'% spells. ':a?(a.at==='shield'?`Blocking uses ${round(q.breath*100)}% stamina.`:`${heavyPiece(k)?'Heavy · Slower and louder':'Light'} · Stops ${round(q.guard)}% of a blow and ${round(q.shot)}% of a shot. Warmth ${round(q.warm)}.`):(used!=null?'Condition '+used+'%. ':'')+(fx?fx+' ':'')
  const desc=k.endsWith('Piece')?'Old coin. A bank pays full value, a merchant three quarters and the Ashen Spit fence half.':pouch(k)?'Open for '+pouch(k).silver+' silver or give it sealed to a shopkeeper to earn trust.':k==='gold'?crowns(n)+' goes into your purse.':!mine&&c?.weapon?.key===k?'Spare weapons give tools or gun parts.':a?a.desc:about(k)||toolUse[hand]?.[1]||wares[k]?.from||''
  const cmpHtml=wStat?formatStats(wStat,wCmp):'',over=mine?'Put in':'Take'
  const what=`<div class="iv-what"><b>${tier>1?'Tier '+tier+' · ':''}${nameOf(k)}</b>${cmpHtml}<p>${facts} ${desc}</p></div>`
  if(pad.on){
   const list=squarePadMoves(ref.at,ref.i)
   return `${what}<div class="iv-do iv-ways"><span>${list.map(([b,label])=>padWay(b,label)).join('')}</span></div>`
  }
  if(look?.preview&&!sel)return `${what}<div class="iv-do">Point to an item to see its controls.</div>`
  const canSplit=n>1&&(!c||!(c.mayTake===false&&!mine)&&c.at!=='loot')
  const canPin=mine&&owns(g.p,hand)
  const moreBtn=`<button class="iv-way iv-way-btn" data-iv="more-open"><kbd>V</kbd>More</button>`
  if(c){
   const halfLabel=n>1?(mine?'Put half in':'Take half'):(mine?'Put in 1':'Take 1')
   return `${what}<div class="iv-do iv-ways"><span>${blocked?'':way('Click',over)}${blocked||k==='gold'?'':way('Right click',halfLabel)}${blocked?'':way('F',over)}${way('R',verb)}${way('X',canSplit?'Split':'')}${way('G',mine?'Drop':'')}${way('1-8',canPin?'Quick slot':'')}${way('U',guided(k)?'Uses':'')}${moreBtn}</span></div>`
  }
  return `${what}<div class="iv-do iv-ways"><span>${verb?way('Double click',verb)+way('F',verb):''}${way('X',canSplit?'Split':'')}${way('G','Drop')}${way('1-8',canPin?'Quick slot':'')}${way('U',guided(k)?'Uses':'')}${moreBtn}</span></div>`
 }
 // Small popover anchored on the highlighted square for amount, split, move, drop, uses.
 function popover(){
  if(!more||!sel?.at)return ''
  const s=side(sel.at)?.lay[sel.i];if(!s)return ''
  const [k,n]=s;if(!(amount>=1&&amount<=n))amount=n
  const c=other(),mine=sel.at==='pack',blocked=mine?c?.at==='loot'||c?.at==='held':c?.mayTake===false,over=mine?'Put in':'Take'
  const canMove=(mine||!blocked)&&c?.at!=='loot'
  const canSplit=n>1&&(mine||!blocked)&&!(c?.at==='loot'&&!mine)
  const slider=k!=='gold'&&n>1?`<label class="iv-amount"><button data-iv="less" aria-label="Fewer">−</button><input type="range" min="1" max="${n}" value="${amount}" aria-label="How many"><button data-iv="more" aria-label="More">+</button><output>${amount} of ${n}</output></label>`:''
  const goBtn=c&&!blocked?`<button class="iv-act" data-iv="go">${over}${k==='gold'?' '+crowns(n,true):n>1?' '+amount:''}</button>`:''
  const splitBtn=canSplit?`<button class="iv-act" data-iv="split">Split</button>`:''
  const moveBtn=canMove?`<button class="iv-act" data-iv="carry">Move</button>`:''
  const dropBtn=mine?`<button class="iv-act" data-iv="drop">Drop${n>1?' '+amount:''}</button>`:''
  const useGuide=guided(k)?`<button class="iv-act" data-iv="guide/${k}">Uses</button>`:''
  return `<div class="iv-pop" role="dialog" aria-label="${esc(nameOf(k))} actions"><div class="iv-pop-head"><b>${esc(nameOf(k))}${k==='gold'?' '+crowns(n,true):n>1?' ×'+n:''}</b>${pad.on?`<span class="iv-pop-close">${cap('B')}</span>`:'<button class="iv-pop-x" data-iv="more-close" aria-label="Close">×</button>'}</div>${slider}<div class="iv-pop-acts">${goBtn}${splitBtn}${moveBtn}${dropBtn}${useGuide}</div></div>`
 }
 function placePopover(){
  const pop=root?.querySelector('.iv-pop')
  if(!pop||!sel?.at)return
  const sq=root.querySelector(`[data-cell="${sel.at}/${sel.i}"]`)
  if(!sq)return
  const r=root.getBoundingClientRect(),q=sq.getBoundingClientRect(),pw=pop.offsetWidth||260,ph=pop.offsetHeight||130
  let left=q.right-r.left+8
  if(left+pw>r.width-6)left=q.left-r.left-pw-8
  left=max(6,min(r.width-pw-6,left))
  let top=q.top-r.top
  if(top+ph>r.height-6)top=r.height-ph-6
  top=max(6,top)
  pop.style.left=round(left)+'px';pop.style.top=round(top)+'px'
 }
 function syncPopoverAmount(){
  const o=root?.querySelector('.iv-pop .iv-amount output');if(o)o.textContent=amount+' of '+root.querySelector('.iv-pop input[type=range]')?.max
  const go=root?.querySelector('.iv-pop [data-iv=go]');if(go&&sel){const over=sel.at==='pack'?'Put in':'Take';go.textContent=over+' '+amount}
  const dr=root?.querySelector('.iv-pop [data-iv=drop]');if(dr)dr.textContent='Drop '+amount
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
 function colsOf(gridEl){
  const tpl=gridEl&&typeof getComputedStyle==='function'&&getComputedStyle(gridEl).gridTemplateColumns
  const n=tpl?tpl.trim().split(/\s+/).filter(Boolean).length:0
  return n>0?n:across
 }
 // Move square by square inside a grid, and from the last column of one panel
 // straight into the nearest row of the other panel.
 function padMove(dx,dy){
  if(!open()||guide.length||more)return false
  const cur=parse(document.activeElement)
  if(!cur)return false
  const gridEl=root.querySelector(`[data-grid="${cur.at}"]`)
  if(!gridEl)return false
  const cells=[...gridEl.querySelectorAll('[data-cell]')],cols=colsOf(gridEl)
  const i=cur.i,col=i%cols,row=floor(i/cols)
  let target=null
  if(dx){
   if(col+dx>=0&&col+dx<cols&&i+dx>=0&&i+dx<cells.length){
    target=cells[i+dx]
   }else if(dx>0&&cur.at==='pack'&&other()){
    target=crossCell(cur.el,'side',row,0)
   }else if(dx<0&&cur.at==='side'){
    target=crossCell(cur.el,'pack',row,-1)
   }else{
    return false
   }
  }else if(dy){
   const next=i+dy*cols
   if(next>=0&&next<cells.length)target=cells[next]
   else if(dy>0)return true
   else return false
  }
  if(!target)return false
  placeFocus(target)
  const cp=parse(target)
  if(cp){focused={at:cp.at,i:cp.i};look=focused;syncDetail()}
  return true
 }
 function crossCell(fromEl,toAt,fromRow,edge){
  const toGrid=root.querySelector(`[data-grid="${toAt}"]`)
  if(!toGrid)return null
  const toCells=[...toGrid.querySelectorAll('[data-cell]')],cols=colsOf(toGrid)
  if(!toCells.length)return null
  const colWant=edge<0?cols-1:0
  const fr=fromEl.getBoundingClientRect()
  if(fr.height>0){
   const fy=fr.top+fr.height/2
   let best=null,dist=1e9
   for(let j=colWant;j<toCells.length;j+=cols){
    const r=toCells[j].getBoundingClientRect()
    const d=abs(r.top+r.height/2-fy)
    if(d<dist){dist=d;best=toCells[j]}
   }
   if(best)return best
  }
  const rows=max(1,Math.ceil(toCells.length/cols))
  return toCells[min(rows-1,fromRow)*cols+colWant]||toCells[0]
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
  if(!g.p.god)rack=false
  const c=other();if(want&&!c){want=null;sel=null;more=false;if(focused?.at==='side')focused=null}
  if(carry&&!side(carry.at)?.lay[carry.i])carry=null
  if(more&&!side(sel?.at)?.lay[sel?.i])more=false
  const keep=[...root.querySelectorAll('.iv-grid')].map(e=>[e.dataset.grid,e.scrollTop])
  const on=document.activeElement,inRoot=root.contains(on),inPop=!!on?.closest?.('.iv-pop')
  const prevCell=parse(on)||(sel?.at?{at:sel.at,i:sel.i}:focused)
  const from=['cell','kit','place','iv'].find(k=>inRoot&&on.dataset?.[k]!==undefined)
  const exactSel=from&&`[data-${from}="${CSS.escape(on.dataset[from])}"]`
  const right=root.querySelector('.iv-right'),down=right?.querySelector('.iv-you')&&!c?right.scrollTop:0
  const typing=document.activeElement?.matches?.('.iv-find input')
  root.innerHTML=`<section class="iv-side">${rack?wardrobe(g.p,tier):`<header><h3>Inventory</h3>${g.p.god?'<div class="iv-tabs"><button class="on" data-iv="wardrobe">Wardrobe</button></div>':''}<span class="iv-gold"><small>${coinRate}</small> ${icon(pileOf(copper(g.p.gold)))}<b>${crowns(g.p.gold,true)}</b></span></header>
<div class="iv-bar">${load()}<label class="iv-find">${sign('find')}<input type="text" value="${esc(find)}" placeholder="Search" aria-label="Search" maxlength="20"></label>${tool('sort/pack','sort','Sort')}${c||pad.on?'':tool('drop','drop','Drop the chosen stack',!(sel?.at==='pack'&&side('pack').lay[sel.i]))}${tool('all/pack','give',c?'Put everything in':'Open a chest or a store first',!c||c.at==='loot')}</div>
${grid('pack',5)}`}</section><section class="iv-side iv-right">${c?storage(c):you()}</section>
<footer><div class="iv-detail">${detail()}</div><div class="iv-belt" id="edit-belt">${beltSlots(g.p,true)}</div></footer>${popover()}`
  for(const [k,y] of keep){const e=root.querySelector(`[data-grid="${k}"]`);if(e)e.scrollTop=y}
  if(more)placePopover()
  if(typing){const i=root.querySelector('.iv-find input');i.focus();i.setSelectionRange(99,99)}
  else if(more&&(pad.on||walking)){
   const target=(inPop&&exactSel&&root.querySelector('.iv-pop '+exactSel+':not(:disabled)'))||root.querySelector('.iv-pop .iv-act:enabled')||root.querySelector('.iv-pop input[type=range]')||root.querySelector('.iv-pop button:enabled')
   if(target)placeFocus(target)
  }else if((inRoot||focusTarget)&&(pad.on||walking)){
   let target=null
   if(focusTarget?.at){
    target=nearestCell(focusTarget.at,focusTarget.i)
   }else if(exactSel&&!inPop){
    target=root.querySelector(exactSel+':not(:disabled)')
   }
   if(!target&&prevCell?.at)target=nearestCell(prevCell.at,prevCell.i)
   if(!target)target=nearestCell('pack',0)
   if(target){
    placeFocus(target)
    const cp=parse(target)
    if(cp){focused={at:cp.at,i:cp.i};look=focused}
   }
  }
  if(down)root.querySelector('.iv-right').scrollTop=down
  const host=root.querySelector('#turntable');if(host){dial??=turntable();const ref=activeRef(),s=look?.kit||ref&&side(ref.at)?.lay[ref.i]?.[0]||'me';dial.attach(host,s==='gold'?pileOf(copper(side(ref.at).lay[ref.i][1])):s,ref&&ref.at!=='pack'&&s!=='me'?{[s]:piece(false,s,other()).tier}:g.p.gear,g.p,eldest(g.players,g.p));dial.render(g.clock)}
  drawn=stamp()
 }
 function syncDetail(){
  if(!open()||guide.length)return
  const box=root.querySelector('.iv-detail');if(box)box.innerHTML=detail()
  const host=root.querySelector('#turntable');if(host){dial??=turntable();const ref=activeRef(),s=look?.kit||ref&&side(ref.at)?.lay[ref.i]?.[0]||'me';dial.attach(host,s==='gold'?pileOf(copper(side(ref.at).lay[ref.i][1])):s,ref&&ref.at!=='pack'&&s!=='me'?{[s]:piece(false,s,other()).tier}:g.p.gear,g.p,eldest(g.players,g.p));dial.render(g.clock)}
 }
 // ---- Hands on it ------------------------------------------------------------
 const parse=e=>{const el=e?.closest?.('[data-cell]');if(!el||!root.contains(el))return null;const [at,i]=el.dataset.cell.split('/');return {at,i:+i,el}}
 function start(e){
  walking=false
  if(more&&!e.target.closest('.iv-pop')&&!e.target.closest('[data-iv="more-open"]')){padBack();return}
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
   ghost.innerHTML=k==='gold'?icon(pileOf(copper(n))):`<img alt="" src="/art/gear/${k}.webp">${n>1?`<b>×${n}</b>`:''}`;document.body.append(ghost);root.classList.add('dragging')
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
   if(h.kit)return make(h.kit)
   if(!h.s){sel=null;more=false;return paint()}
   if(other())return shift(h.from.at,h.from.i,h.from.at==='pack'?'side':'pack',null,h.half&&!h.shift?half(h.s[1]):h.s[1])
   if(h.half)return split(h.from.at,h.from.i)
   const again=sel?.at===h.from.at&&sel.i===h.from.i&&performance.now()-last<380;last=performance.now()
   if(again){last=0;return use(h.from.at,h.from.i)}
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
 function gearClick(t){
  const q=t.closest?.('[data-place]');if(!q)return false
  const place=q.dataset.place,k=wornOf(g.p,place)
  look={place};sel=null;amount=0
  if(k&&!armour[k].free)press('don/'+k);else syncDetail()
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
  if(op==='practice')return g.practice()
  if(op==='armoury'){const q=g.equipment.armoury(other()?.hold);if(q)g.equipment.open(q);return}
  if(op==='more-open'){if(ref)openMore(ref.at,ref.i);return}
  if(op==='more-close'){padBack();return}
  if(op==='wardrobe'&&g.p.god){rack=!rack;want=sel=look=focused=carry=null;more=false;return paint()}
  if(op==='tier'&&rack){tier=+a;return paint()}
  if(op==='fit'&&rack){look=sel=null;send('wardrobe',{kind:a,tier});return}
  if(op==='guide'){
   const i=guide.indexOf(a)
   if(i>=0)guide.length=i
   guide.push(a);more=false;paint()
   root.querySelector('.mg-scroll').scrollTop=0
   placeFocus(root.querySelector('[data-iv="return"]'))
   g.sound?.play('page',.4);return
  }
  if(op==='return')return guideBack()
  if(op==='map'){guide.length=0;g.openBook('resources',{resourceKey:a});return}
  if(guide.length)return
  if(op==='sort')return tidy(a)
  if(op==='crowns'){const n=Number(a),c=other();if(c?.at==='store'&&n)send('goods',{op:'move',from:n>0?'pack':'store',to:n>0?'store':'pack',key:'gold',copper:copper(abs(n)),hold:c.hold});return}
  if(op==='all')return all(a)
  if(op==='open'){want=places()[+a]||null;sel=null;look=null;more=false;carry=null;early=null;paint({at:'side',i:0});const sg=root.querySelector('[data-grid=side]');if(sg)sg.scrollTop=0;return}
  if(op==='lock'){const c=other();if(c?.mine)act('lock',{locked:!c.locked});return}
  if(op==='make')return make(a)
  if(op==='don'){send('wear',{kind:a});g.sound?.play('page',.5);if(pad.on&&document.activeElement?.closest?.('.iv-pop'))padBack();return}
  if(op==='wear'){select(g.p.tool===a?'hands':a);return resume()}
  if(!s)return
  if(op==='less'||op==='more'){amount=min(s[1],max(1,(amount||s[1])+(op==='more'?1:-1)));return paint()}
  if(op==='go')return across_(ref.at,ref.i,amount||undefined)
  if(op==='carry'){carry={at:ref.at,i:ref.i};more=false;sel=null;return paint(carry)}
  if(op==='use')return use(ref.at,ref.i)
  if(op==='split')return split(ref.at,ref.i,amount<s[1]?amount:0)
  if(op==='drop')return drop(ref.at,ref.i,more&&amount||undefined)
 }
 // Keys work on the square under the mouse, or on the highlighted one.
 let hover=null,walking=false
 function key(k){
  if(!open())return false
  if(guide.length)return true
  if(more){
   if(k==='Escape'||k==='KeyV'){padBack();return true}
   if(k==='ArrowLeft'||k==='ArrowRight'){
    const s=sel?.at&&side(sel.at)?.lay[sel.i]
    if(s&&s[1]>1){amount=min(s[1],max(1,(amount||s[1])+(k==='ArrowRight'?1:-1)));const inp=root.querySelector('.iv-pop input[type=range]');if(inp)inp.value=amount;syncPopoverAmount()}
    return true
   }
   if(k==='Enter'||k==='KeyF'){const b=k==='Enter'&&document.activeElement?.closest?.('.iv-pop [data-iv]');if(b&&!b.disabled)press(b.dataset.iv);else if(other())press('go');else if(sel&&useName(sel.at,sel.i))use(sel.at,sel.i);return true}
  }
  if(/^Arrow/.test(k)){
   walking=true
   const dx=k==='ArrowRight'?1:k==='ArrowLeft'?-1:0,dy=k==='ArrowDown'?1:k==='ArrowUp'?-1:0
   if(!parse(document.activeElement)){
    const startCell=hover?.at?root.querySelector(`[data-cell="${hover.at}/${hover.i}"]`):nearestCell(other()?'side':'pack',0)
    if(startCell){placeFocus(startCell);const cp=parse(startCell);if(cp){focused={at:cp.at,i:cp.i};look=focused;syncDetail()}}
    return true
   }
   padMove(dx,dy)
   return true
  }
  const c=more?sel:!pad.on&&hover&&side(hover.at)?.lay[hover.i]?hover:walking&&focused?.at?focused:sel?.at?sel:null,n=more&&amount?amount:undefined
  if(/^Digit[1-8]$/.test(k)){const what=c&&side(c.at)?.lay[c.i]?.[0]||look?.kit;if(what)pin(what,+k[5]-1);return !!what}
  if(!c||!side(c.at)?.lay[c.i])return false
  if(k==='Enter'||k==='KeyF'){if(other())across_(c.at,c.i,n);else if(useName(c.at,c.i))use(c.at,c.i);return true}
  if(k==='KeyR'&&useName(c.at,c.i)){use(c.at,c.i);return true}
  if(k==='KeyV'){more?padBack():openMore(c.at,c.i);return true}
  if(k==='KeyU'){
   const what=side(c.at).lay[c.i][0]
   if(guided(what))press('guide/'+what)
   return true
  }
  if(k==='KeyX'){split(c.at,c.i,n<side(c.at).lay[c.i][1]?n:0);return true}
  if(k==='KeyG'){drop(c.at,c.i,n);return true}
  return false
 }
 function show_(target){
  // The press that opens the screen must never also act on the first square.
  pad.clear()
  rack=false;guide.length=0;origin=null;hover=null;walking=false;want=target||null;sel=null;focused=null;look=null;more=false;carry=null;amount=0;find='';early=null;began()
  // Preview an actual stack without selecting it for a drop or a quick slot.
  // Making the full character here can stall the first opening.
  if(!target&&!pad.on){
   const i=side('pack').lay.findIndex(Boolean)
   if(i>=0)look={at:'pack',i,preview:true}
  }
  modal('Inventory','<div class="iv"></div>','',true)
  const shell=document.querySelector('#dialog .panel');shell.classList.add('iv-shell');root=shell.querySelector('.iv')
  root.addEventListener('pointerdown',start);root.addEventListener('contextmenu',e=>e.preventDefault())
  root.addEventListener('pointerover',e=>{
   const c=parse(e.target);hover=c&&{at:c.at,i:c.i};if(pad.on||held||more||guide.length)return
   const kit=e.target.closest('[data-kit]')?.dataset.kit,place=e.target.closest('[data-place]')?.dataset.place
   const next=c?hover:kit?{kit}:place?{place}:null
   // On the way to a button the pointer crosses empty ground. What was last pointed at stays.
   if(!next||c&&!side(c.at)?.lay[c.i]||JSON.stringify(next)===JSON.stringify(look))return
   walking=false;look=next;syncDetail()
  })
  root.addEventListener('focusin',e=>{
   const c=parse(e.target),kit=e.target.closest('[data-kit]')?.dataset.kit,place=e.target.closest('[data-place]')?.dataset.place
   if(!c){if((kit||place)&&(pad.on||walking)){look=kit?{kit}:{place};syncDetail()}return}
   if(!focused||focused.at!==c.at||focused.i!==c.i||look?.at!==c.at||look.i!==c.i){
    focused={at:c.at,i:c.i};look=focused
    if(!more)amount=0
    if(pad.on||walking)syncDetail()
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
   const slot=e.target.closest('[data-slot]')
   if(slot&&(pad.on||walking||sel?.at)){const q=sel?.at?sel:focused,k=q&&side(q.at)?.lay[q.i]?.[0];if(k)pin(k,+slot.dataset.slot);return}
   if(e.detail)return
   const c=parse(e.target),kit=e.target.closest('[data-kit]')
   if(gearClick(e.target))return
   if(kit)return make(kit.dataset.kit)
   if(c)primary(c.at,c.i)
  })
  root.addEventListener('input',e=>{
   if(e.target.type==='range'){amount=+e.target.value;syncPopoverAmount()}
   else{find=e.target.value.trim().toLowerCase();for(const el of root.querySelectorAll('.iv-cell[data-cell]:not(.iv-empty)')){const c=parse(el);el.classList.toggle('dim',!!find&&!nameOf(side(c.at).lay[c.i][0]).toLowerCase().includes(find))}}
  })
  // A slider that keeps the keys to itself would swallow the next F.
  root.addEventListener('change',e=>{if(e.target.type==='range'&&!pad.on)e.target.blur()})
  paint(pad.on?(target&&side('side')?.lay.some(Boolean)?{at:'side',i:0}:{at:'pack',i:0}):null)
 }
 addEventListener('pointermove',drag);addEventListener('pointerup',finish);addEventListener('pointercancel',finish)
 // ---- With a controller ------------------------------------------------------
 // Every button acts on the framed square at once. The same list says what each
 // of them would do, and does it, so the words can never promise anything else.
 function moves(el){
  if(!open()||guide.length)return []
  const c=other(),list=[]
  if(more&&el?.closest?.('.iv-pop'))return side(sel?.at)?.lay[sel?.i]?.[1]>1?[['Left Right','Amount']]:[]
  if(carry)return [['A','Put it here']]
  const kit=el?.closest?.('[data-kit]')?.dataset.kit,place=el?.closest?.('[data-place]')?.dataset.place
  if(kit&&supplies[kit])list.push(['A','Make '+supplies[kit].batch])
  if(place){const k=wornOf(g.p,place);if(k&&!armour[k].free)list.push(['A','Take off'])}
  if(el?.closest?.('[data-slot]')){const k=focused&&side(focused.at)?.lay[focused.i]?.[0];if(k)list.push(['A','Put '+nameOf(k)+' here'])}
  if(!list.length&&el?.closest?.('[data-iv]'))list.push(['A','Choose'])
  const at=parse(el)
  if(at&&side(at.at)?.lay[at.i]){
   list.push(...squarePadMoves(at.at,at.i))
   list.push(['Menu','More',()=>openMore(at.at,at.i)])
  }
  if(c&&c.mayTake!==false&&side('side').lay.some(Boolean))list.push(['RT','Take everything',()=>all('side')])
  if(c&&c.at!=='loot'&&c.at!=='held'&&side('pack').lay.some(Boolean))list.push(['LT','Put everything in',()=>all('pack')])
  return list
 }
 const padDo=(name,el)=>{const m=moves(el).find(q=>q[0]===name&&q[2]);if(!m)return false;m[2]();return true}
 // From one side to the other, on the same row where there is something.
 function padSide(){
  if(!open()||guide.length||more)return false
  if(!other()){if(!places().length)return false;press('open/0');return true}
  const at=focused?.at==='side'?'pack':'side',i=focused?.i||0
  const target=nearestCell(at,i)
  if(!target)return false
  placeFocus(target)
  const cp=parse(target)
  if(cp){focused={at:cp.at,i:cp.i};look=focused;syncDetail()}
  return true
 }
 function padBack(){
  if(!open())return false
  if(guide.length)return guideBack()
  if(rack){press('wardrobe');return true}
  if(carry){const q=carry;carry=null;paint(q);return true}
  if(more){const q=sel;more=false;sel=null;amount=0;paint(q);if(q)placeFocus(nearestCell(q.at,q.i));return true}
  return false
 }
 return {open:show_,guideBack,key,tend,loot,moves,padDo,padSide,padMove,padBack,
  inspect(site){show_();origin=site;press('guide/'+site.k)},
  get isOpen(){return open()},
  // Called while the page is up: true to the lake as soon as it has answered.
  update(){if(!open()||held)return;if(early){if(performance.now()>early.until||caughtUp()){early=null;paint()}}else if(stamp()!==drawn)paint()},
  render:t=>root?.isConnected&&!guide.length&&dial?.render(t)}
}
