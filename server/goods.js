import {copper,amountOf,exactCoin,crowns,fromSilver} from '../shared/purse.js'
import {armedTool} from '../shared/arms.js'
import {roomKeys} from '../shared/workshop.js'
import {restoreShelves} from '../shared/shops.js'
import {refined} from '../shared/refining.js'
import {takeLoot} from './loot.js'
// A player has a purse and a pack. Stores, holds and unclaimed rewards use
// the same transactions. An account never comes from a network message.
import {settle as layoutFor,sorted,lift,place,arrange,square} from '../shared/slots.js'
import {cargoKeys,cargoNames,pouch,holdLimit,loadOf,manages,fits,burden,pileDistance,chestSize,chestAccess,nearby,townHere,holdHere} from '../shared/goods.js'
import {trunkAccess} from '../shared/trunks.js'
import {roomFor,storesOf} from '../shared/townLife.js'
import {district} from '../shared/streets.js'
import {aboard} from '../shared/crewmates.js'
import {ours} from '../shared/clans.js'
import {mayBuild} from '../shared/stores.js'
import {cleanName,keyOf} from './crew.js'
import {stow,draw,racked,contents,stowable,gearOf} from '../shared/gear.js'
import {refillRack} from '../shared/kitOut.js'
import {newItem} from '../shared/kit.js'

export const goodsVersion=3
export function canBuild(w,p,b){
 return mayBuild(w.province,p,b)
}
export const emptyGoods=()=>Object.fromEntries(cargoKeys.map(k=>[k,0]))
export const newStore=()=>({...emptyGoods(),gold:0})
export const newPockets=()=>({gold:0,goods:{...emptyGoods(),food:4},held:emptyGoods(),stores:{}})
const savedKeys=[...cargoKeys,'powder','shot']
export const validGoods=o=>!!o&&typeof o==='object'&&!Array.isArray(o)&&savedKeys.every(k=>
 !Object.hasOwn(o,k)||(Number.isSafeInteger(o[k])&&o[k]>=0))
// Only balances and their orders change. A ship's selected cannon shot,
// a player's last shot number and the armour rating are unrelated.
function combine(o){
 if(!o||!Object.hasOwn(o,'shot')&&!Object.hasOwn(o,'powder'))return
 o.ammo=Math.max(o.ammo||0,o.powder||0,o.shot||0)
 delete o.shot;delete o.powder
}
function quote(o){
 if(!o||!o.powder&&!o.shot)return
 o.ammo??=o.powder||o.shot
 delete o.shot;delete o.powder
}
function rename(o,k){
 if(o?.[k]==='powder'||o?.[k]==='shot')o[k]='ammo'
}
export function restoreAmmo({w,people}){
 const v=w.province
 for(const p of Object.values(people)){
  combine(p.goods);combine(p.held)
  for(const s of [p.ship,p.own,...p.ships||[]])combine(s?.goods)
 }
 for(const b of v.builds){combine(b.goods);rename(b,'makes')}
 for(const t of Object.values(v.trunks||{}))combine(t.goods)
 for(const list of [v.piles,v.loot])for(const o of list||[])combine(o.goods)
 for(const d of Object.values(v.hearths||{})){
  combine(d.stock);combine(d.kept);combine(d.sacks);quote(d.board)
  for(const l of Object.values(d.lines||{})){
   for(const plan of [l,l.next]){rename(plan,'send');rename(plan,'bring')}
   for(const item of [l.load,l.got,l.traded,l.receipt])rename(item,'k')
  }
 }
 restoreShelves(w)
 for(const port of Object.values(w.market||{}))quote(port)
}
// Existing lakes have no balances yet for the new trade goods. Routes and
// inventory transfers both do arithmetic directly on these balances.
export function fillBalances(people,v){
 const fill=o=>{if(o)for(const k of cargoKeys)o[k]??=0}
 for(const p of Object.values(people)){
  fill(p.goods);fill(p.held)
  // Former workshop balances were weightless. Never slow a returning player.
  // Excess goes to the same collection point as quest rewards.
  if(p.parts){
   const {free}=burden(p)
   for(const k of Object.keys(refined)){
    const n=p.parts[k]
    if(!Number.isSafeInteger(n)||n<=0)continue
    const keep=Math.min(n,fits(p,k,free))
    p.goods[k]+=keep;p.held[k]+=n-keep
   }
   delete p.parts
  }
  fill(p.ship?.goods);fill(p.own?.goods);for(const s of p.ships||[])fill(s.goods)
 }
 for(const b of v.builds)if(chestSize(b))fill(b.goods)
 for(const pile of v.piles)fill(pile.goods)
 for(const d of Object.values(v.hearths||{}))fill(d.stock)
}
export const good=k=>typeof k==='string'&&Object.hasOwn(cargoNames,k)
const valid=b=>b&&typeof b==='object'&&!Array.isArray(b)&&Object.entries(b).every(([k,n])=>(k==='gold'?exactCoin(n):good(k)&&Number.isSafeInteger(n))&&n>=0)
export const hold=s=>({goods:s.goods,limit:holdLimit(s)-racked(s).length-(s.pocket?.n||0)})
const waiting=p=>({goods:p.held,limit:Infinity})
export function store(w,h){
 const d=w.province.hearths[h.id]
 return {goods:d.stock,coins:d.stock,kept:d.kept,room:k=>roomFor(k,storesOf(w.province,h))}
}
export const pack=p=>({goods:p.goods,coins:p,worn:p.worn,gear:p.gear,issued:p.issued,weighted:400})
const accounts=from=>Array.isArray(from)?from:[from.weighted||from.limit!=null||from.room?from:pack(from)]
const amount=(a,k)=>k==='gold'?a.coins?.gold??0:a.goods[k]||0
const units=(k,n)=>k==='gold'?copper(n):n
const spare=(a,k)=>Math.max(0,units(k,amount(a,k))-units(k,a.kept?.[k]||0))
const room=(a,k)=>k==='gold'?(a.coins?Number.MAX_SAFE_INTEGER-copper(a.coins.gold):0):a.weighted?fits(a,k,a.weighted):Math.max(0,a.room?Math.floor(a.room(k)-amount(a,k)):a.limit-loadOf(a.goods))
export function materials(w,p,b){
 const h=townHere(w,p,b)
 if(!manages(h,p))return [pack(p)]
 return b?[store(w,h),pack(p)]:[pack(p),store(w,h)]
}
export function have(from,cost){
 const list=accounts(from)
 return valid(cost)&&Object.entries(cost).every(([k,n])=>list.reduce((sum,a)=>sum+spare(a,k),0)>=units(k,n))
}
// Check both sides against a private copy, including shared space between
// different goods. A refund can use the space the purchase just freed.
function settle(from,cost,to,credit,other=[]){
 if(!valid(cost)||!valid(credit))return false
 const staged=new Map()
 function stage(account){
  if(!staged.has(account.goods))staged.set(account.goods,{...account,goods:{...account.goods},coins:account.coins&&{gold:account.coins.gold}})
  return staged.get(account.goods)
 }
 function apply(list,bundle,sign){
  for(const [k,n] of Object.entries(bundle)){
   let rest=units(k,n)
   for(const owner of list){
    const a=stage(owner),take=Math.min(rest,sign<0?spare(a,k):room(a,k))
    if(take>0){
     const dest=k==='gold'?a.coins:a.goods
     const value=units(k,dest[k]||0)+sign*take
     if(k==='gold'&&copper(amountOf(value))!==value)return false
     dest[k]=k==='gold'?amountOf(value):value;rest-=take
    }
    if(!rest)break
   }
   if(rest)return false
  }
  return true
 }
 if(!apply(from,cost,-1)||!apply(to,credit,1))return false
 // Across a counter, the same quantities must fit in the opposite direction.
 if(other.length&&(!apply(other,credit,-1)||!apply(other,cost,1)))return false
 for(const a of new Set([...from,...to,...other])){
  const next=staged.get(a.goods)
  if(!next)continue
  Object.assign(a.goods,next.goods)
  dirty.add(a.goods)
  if(a.coins)a.coins.gold=next.coins.gold
 }
 return true
}
export const makeSupply=(w,p,cost,items)=>settle(materials(w,p),cost,[pack(p)],items)
export const pay=(from,cost)=>settle(accounts(from),cost,[],{})
export const give=(to,bundle)=>settle([],{},accounts(to),bundle)
export const exchange=(at,cost,credit)=>{const a=accounts(at);return settle(a,cost,a,credit)}
export const barter=(at,cost,credit,other)=>settle(at,cost,at,credit,[other])
export const move=(from,to,bundle,credit=bundle)=>settle(accounts(from),bundle,accounts(to),credit)
export const captain=(world,s)=>world.active.get(s.id)||Object.values(world.people).find(p=>p.id===s.id)
export function prize(world,s,n,paid=new Map()){
 const owner=captain(world,s),crew=[...world.active.values()].filter(p=>p.ship===s&&(aboard(p)||!!p.travel?.deck?.hull)&&p!==owner)
 const share=Math.floor(n/(crew.length+1)),rest=n-share*crew.length
 for(const p of crew)if(give(p,{gold:share}))paid.set(p,share)
 if(give(owner,{gold:rest}))paid.set(owner,rest)
 return paid
}
// Earned goods cannot be lost. This also handles a reward received ashore
// while the player is sailing aboard somebody else's ship.
export function reward(world,p,bundle){
 const ship=holdHere(world.w,p),before={...p.held}
 const to=[pack(p),...(ship?[hold(ship)]:[]),waiting(p)]
 if(!give(to,bundle))throw Error('Invalid reward '+JSON.stringify(bundle))
 for(const k of cargoKeys){
  const n=p.held[k]-before[k]
  if(n)world.msg('Your pack is full. '+n+' '+cargoNames[k]+' '+(n===1?'is':'are')+' waiting for you at any harbour market.','',p.id)
 }
}
const fullPack='You cannot carry any more. Store some, or put some down.'
const warned=new WeakMap()
export function gather(world,p,bundle){
 if(give(p,bundle)){warned.delete(p);return true}
 if(!(warned.get(p)>world.w.time)){
  world.msg(fullPack,'',p.id)
  warned.set(p,world.w.time+4)
 }
 return false
}

export function quay(world,p){
 if(!p.travel||!p.district)return
 const port=world.atlas.ports.find(b=>b.id===p.district)
 if(!port)return
 const {world:at,tip,spawn}=district(world.atlas,port)
 return {pier:{...at(2.8,tip-10),y:spawn.y},market:{...at(1.64,tip-7),y:spawn.y}}
}

export function goodsAction(world,p,a){
 const {w}=world,fail=text=>world.msg(text,'',p.id)
 if(a.op==='share'||a.op==='unshare'){
  const town=w.province.holds?.find(o=>o.id===a.hold)
  if(!town||town.owner!==p.id)return fail('Only the owner can share this town.')
  const key=keyOf(cleanName(a.name)),other=Object.hasOwn(world.people,key)&&world.people[key]
  if(!other||other===p)return fail('Choose another player on this lake.')
  const names=new Set(town.with)
  if(a.op==='share')names.add(other.name)
  else names.delete(other.name)
  town.with=[...names]
  return
 }
 return operate(world,p,a,fail)
}

// Counts are authoritative. Settle each changed container once before sending
// or saving it, and before a second user operates on a recently changed stack.
const dirty=new WeakSet(),seen=new WeakMap()
function sync(owner,goods=owner.goods,field='lay'){
 if(!goods)return
 const equipment=field==='lay'?(owner.gear?gearOf(owner):owner.rack?racked(owner):[]):[]
 const stamp=equipment.join(',')
 if(dirty.has(goods)||seen.get(goods)!==stamp){
  owner[field]=layoutFor(owner[field],field==='lay'&&equipment.length?contents(owner,goods):stacks(goods))
  if(field==='lay'&&owner.belt)for(const [i,k] of owner.belt.entries()){
   if(good(k)&&!goods[k])owner.belt[i]=null
  }
  dirty.delete(goods);seen.set(goods,stamp)
 }
 return owner[field]
}
function stacks(goods){
 if(!Object.hasOwn(goods,'gold'))return goods
 const {gold,...rest}=goods
 return rest
}
export function syncStorage(world,saving=false){
 const {province:v}=world.w
 for(const p of saving?Object.values(world.people):world.active.values()){
  sync(p);sync(p,p.held,'heldLay');sync(p.ship)
  if(p.own)sync(p.own)
  // Transfers mark both lockers dirty, including changes to racked gear.
  // Don't rebuild a weapon list for every coffer on every sailing tick.
  if(p.ship&&!p.mate)for(const key of roomKeys)for(const f of p.ship[key]||[]){
   if(f.goods&&(dirty.has(f.goods)||!seen.has(f.goods)))sync(f)
  }
  const id=world.openChests.get(p.id)
  if(id&&(!(p.hp>0)||p.flight||p.travel?.swim||p.travel?.deck||p.travel?.row||!(v.vehicles?.[id]?trunkAccess(v,p,v.vehicles[id]):chestAccess(world.w,p,v.builds.find(b=>b.id===id)))))world.openChests.delete(p.id)
 }
 for(const d of Object.values(v.hearths||{}))sync(d,d.stock)
 for(const b of v.builds)if(b.goods)sync(b)
 for(const t of Object.values(v.trunks||{})){for(const k in t.goods)if(!t.goods[k])delete t.goods[k];sync(t)}
 for(const o of v.piles)sync(o)
}
const noPile='There are too many piles. Use an existing pile.'
const stale='That stack has changed. Choose it again.'
function ground(w,q){
 const piles=w.province.piles,near=piles.find(o=>!o.timber&&pileDistance(o,q)<=3)
 return near||(piles.length<400?{x:q.x,y:q.y,z:q.z,goods:emptyGoods(),lay:[]}:null)
}
function leave(w,p,pile){
 if(!pile.id){pile.id=++w.serial;pile.by=p.name;w.province.piles.push(pile)}
}
export function spillChest(world,p,b,to,refund){
 if(racked(b).length)return 'Take the weapons and armour out of the chest first.'
 const {w}=world,pile=loadOf(b.goods)?ground(w,b):null
 if(!pile&&loadOf(b.goods))return noPile
 if(!give(to,refund))return 'Make room for the building materials first.'
 if(pile){
  // The chest is about to leave the world. Transfer its contents first,
  // including all the portions of split stacks.
  move({goods:b.goods,weighted:chestSize(b)},{goods:pile.goods,limit:Infinity},{...b.goods})
  leave(w,p,pile)
 }
 for(const [who,id] of world.openChests)if(id===b.id)world.openChests.delete(who)
}

// Layout edits are allowed only on nearby, writable containers. A donor can
// add to a town's store without being able to rearrange or withdraw from it.
function endpoint(world,p,a,kind,list){
 const {w}=world
 let owner=p,account,field='lay',mayTake=true
 if(kind==='pack')account=pack(p)
 else{
  const ref=list.find(o=>o.at===kind&&(o.hold==null||o.hold===a.hold)&&(o.id==null||o.id===a.id))
  if(!ref)return
  mayTake=ref.mayTake
  if(kind==='hold'){owner=p.ship;account=hold(owner)}
  if(kind==='held'){field='heldLay';account=waiting(p)}
  if(kind==='store'){owner=w.province.hearths[ref.hold];account=store(w,townHere(w,p))}
  if(kind==='chest'){owner=ref.fitting||(ref.vehicle?(w.province.trunks??={})[ref.id]??={goods:{},lay:[],locked:true}:w.province.builds.find(b=>b.id===ref.id));account={goods:owner.goods,weighted:ref.weight,rack:owner.rack}}
  if(kind==='pile'){owner=w.province.piles.find(o=>o.id===ref.id);account={goods:owner.goods,limit:Infinity}}
 }
 const lay=sync(owner,account.goods,field)
 return {owner,account,lay,field,mayTake,id:kind==='chest'?a.id:0}
}
const validN=n=>Number.isSafeInteger(n)&&n>0
const matches=(lay,i,k,n)=>square(i)&&lay[i]?.[0]===k&&lay[i][1]>=n

function operate(world,p,a,fail){
 const {w}=world,q=p.travel
 if(a.op==='close'){world.openChests.delete(p.id);return}
 if(!(p.hp>0))return
 if(a.op==='unseal'){
  const item=pouch(a.key)
  if(!item||p.down||!matches(sync(p),a.cell,a.key,1))return fail(stale)
  const gold=amountOf(fromSilver(item.silver))
  if(!exchange(p,{[a.key]:1},{gold}))return fail(stale)
  lift(p.lay,a.cell,a.key,1)
  const place=q||p.ship
  world.emit({type:'pouch',at:{x:place.x,y:(place.y??1.5)+1,z:place.z},k:a.key})
  return world.msg('Opened the '+item.name+' · +'+crowns(gold),'',p.id)
 }
 if(a.op==='drop'){
  if(!q||q.row||q.deck||q.swim||p.flight)return fail('Stand on land first.')
  if(!(good(a.key)||stowable(a.key))||!validN(a.n))return
  if(a.cell!==undefined&&!matches(sync(p),a.cell,a.key,a.n))return fail(stale)
  const pile=ground(w,q)
  if(!pile)return fail(noPile)
  if(stowable(a.key)){
   if(a.n!==1)return
   const error=stow(p,pile,a.key)
   if(error)return fail(error)
   leave(w,p,pile)
   return
  }
  if(!move(p,{goods:pile.goods,limit:Infinity},{[a.key]:a.n}))return fail(stale)
  if(a.cell!==undefined)lift(p.lay,a.cell,a.key,a.n)
  leave(w,p,pile)
  return
 }
 const list=nearby(w,p,world.helms?.get(p.id)?.deck)
 if(a.to==='loot')return fail('You can only take items from a body.')
 if(a.from==='loot'||a.at==='loot'){sync(p);return takeLoot(world,p,a,list,give,fail)}
 const at=kind=>endpoint(world,p,a,kind,list)
 const missing='That container is no longer available. Move closer and try again.'
 const refused='The owner has not shared this town with you. Ask for an invitation to their clan.'
 // Older clients still send these two verbs while a server is updating.
 if(a.op==='stow'||a.op==='draw'){
  const put=a.op==='stow'
  if(!stowable(a.key))return
  if(!put&&!at('chest')?.owner.rack?.[a.key])return fail('Somebody already took that.')
  a={...a,op:'move',from:put?'pack':'chest',to:put?'chest':'pack',n:1}
 }
 if(a.op==='open'||a.op==='lock'){
  const found=at('chest'),chest=found?.owner
  if(!chest)return fail(missing)
  if(a.op==='open'){world.openChests.set(p.id,found.id);return}
  const v=w.province.vehicles[found.id]
  if(!ours((v||chest).owner,p))return fail(v?'Only the owner of this vehicle and their clan can lock it.':'Only the player who placed this chest and their clan can lock it.')
  if(typeof a.locked==='boolean')chest.locked=a.locked
  return
 }
 if(a.op==='arrange'||a.op==='sort'){
  const c=at(a.at)
  if(!c)return fail(missing)
  if(!c.mayTake)return fail(refused)
  if(a.op==='sort')c.owner[c.field]=sorted(c.field==='lay'?contents(c.owner,c.account.goods):stacks(c.account.goods))
  else if(a.key!==undefined&&c.lay[a.from]?.[0]!==a.key||!arrange(c.lay,a.from,a.to,a.n))return fail(stale)
  return
 }
 if(a.op==='take'){
  const stack=at('pile')
  if(!stack)return fail(missing)
  if(stack.owner.timber){
   // One tree's wood, gum and maple are a single pickup. Stage it all
   // before moving any goods so another player can still collect it.
   if(!stack.mayTake)return fail(refused)
   if(!move(stack.account,at('pack').account,{...stack.account.goods}))return fail(fullPack)
   w.province.piles=w.province.piles.filter(o=>o.id!==a.id)
   return
  }
  a={op:'all',id:a.id,from:'pile',to:'pack'}
 }
 if(!['move','all'].includes(a.op)||a.from===a.to||a.to==='held')return
 const from=at(a.from),to=at(a.to)
 if(!from||!to)return fail(missing)
 if(!from.mayTake)return fail(refused)
 const source=from.account,target=to.account
 function transfer(k,i,slot){
  if(to.owner.kind==='rack'&&(!armedTool(k)||racked(to.owner).length>=5))return 'The stand holds five weapons.'
  if(a.to!=='pack'&&to.owner.rack?.[k])return 'There is one of those in there already.'
  if(a.from==='held')return stale
  if(a.from!=='pack'&&!from.owner.rack?.[k])return stale
  if(a.to==='pack'&&p.gear[k])return 'You have one of those already.'
  if(target.weighted&&!fits(to.owner,k,target.weighted))return 'There is not enough carrying capacity.'
  if(a.to==='hold'&&!room(target,k))return 'There is no room in the hold.'
  if(a.from==='pack'||a.to==='pack'){
   const error=a.from==='pack'?stow(p,to.owner,k):draw(p,from.owner,k)
   if(error)return error
   if(a.to==='pack')newItem(p,k==='steel'?'sword':k)
  }else{
   ;(to.owner.rack??={})[k]=from.owner.rack[k]
   delete from.owner.rack[k]
  }
  refillRack(from.owner,k)
  if(a.to==='hold')target.limit--
  if(a.to==='chest')target.rack=to.owner.rack
  dirty.add(source.goods);dirty.add(target.goods)
  if(i!=null)lift(from.lay,i,k,1)
  if(slot!=null)place(to.lay,k,1,slot)
 }

 if(to.owner.kind==='rack'&&(a.op==='all'||!armedTool(a.key)))return fail('Choose a single weapon for the stand.')
 if(a.op==='all'){
  if(a.keys!==undefined&&(!Array.isArray(a.keys)||!a.keys.every(k=>good(k)||stowable(k))))return
  let moved=0,left=0
  for(const [i,s] of from.lay.entries()){
   if(!s||a.keys&&!a.keys.includes(s[0]))continue
   const [k,n]=s
   if(stowable(k)){if(transfer(k,i))left++;else moved++;continue}
   const count=Math.min(n,room(target,k))
   if(count>0&&move(source,target,{[k]:count})){
    lift(from.lay,i,k,count)
    moved+=count;left+=n-count
   }else left+=n
  }
  if(!moved&&!left)return fail(stale)
  if(!moved&&a.to==='pack')return fail(fullPack)
  if(left)fail('Moved '+moved+'. '+left+' did not fit.')
 }else{
  const {key:k,cell,slot}=a,all=a.all===true&&a.from==='pack'&&a.to==='store'
  const change=k==='gold'&&a.copper!==undefined
  if(!all&&(!(good(k)||k==='gold'||stowable(k))||!validN(change?a.copper:a.n)))return
  const n=change?amountOf(a.copper):a.n
  if(change&&copper(n)!==a.copper)return
  if(cell!==undefined&&!matches(from.lay,cell,k,n))return fail(stale)
  if(slot!==undefined&&(!square(slot)||k==='gold'))return
  if(!all&&stowable(k)){
   if(n!==1)return fail(stale)
   const error=transfer(k,cell,slot);if(error)return fail(error)
  }else{
  const bundle=all?{...p.goods}:{[k]:n}
  if(!move(source,target,bundle))return fail('Check the quantity and the space available.')
  // Money that everybody shares is moved in front of everybody.
  if(!all&&k==='gold'&&(a.from==='store'||a.to==='store')){
   const h=townHere(w,p),put=a.to==='store'
   for(const o of world.active.values())if(o===p||manages(h,o))world.msg((o===p?'You':p.name)+(put?' put ':' took ')+crowns(n)+' '+(put?'in the store at ':'from the store at ')+h.name,'coin',o.id)
  }
  if(!all){
   if(cell!==undefined)lift(from.lay,cell,k,n)
   if(slot!==undefined)place(to.lay,k,n,slot)
  }
 }
 }
 if(a.from==='pile'&&!loadOf(source.goods)&&!racked(from.owner).length)w.province.piles=w.province.piles.filter(o=>o.id!==a.id)
}

// Cargo already in transit belongs to the town even if its last free bay
// filled during the trip. Keep the consignment together until it fits.
export function deliver(w,h,bundle){
 if(give(store(w,h),bundle))return
 const d=w.province.hearths[h.id]
 ;(d.waiting??=[]).push({...bundle})
}
export function unload(w,h){
 const d=w.province.hearths[h.id]
 if(d.waiting?.length)d.waiting=d.waiting.filter(b=>!give(store(w,h),b))
}

// Pay for a single use at the source. No intermediate transfer into the pack,
// even if it is full. Called only after the healing or meal checks succeed.
export function spendOne(world,p,a){
 const {kind:k,cell,at='pack'}=a,v=world.w.province
 const fail=text=>{world.msg(text,'',p.id);return false}
 const list=at==='pack'?[]:nearby(world.w,p)
 if(at==='loot'){
  const b=list.find(o=>o.at==='loot'&&o.id===a.id)?.bag
  if(!b)return fail('The body is out of reach.')
  const lay=layoutFor(b.lay,b.goods)
  if(!b.goods[k]||cell!=null&&!matches(lay,cell,k,1))return fail(stale)
  if(!--b.goods[k])delete b.goods[k]
  if(cell!=null)lift(lay,cell,k,1)
  b.lay=layoutFor(lay,b.goods)
  if(!b.lay.length)v.loot.splice(v.loot.indexOf(b),1)
  return true
 }
 const source=endpoint(world,p,a,at,list)
 if(!source||!source.mayTake)return fail('You cannot take items from there.')
 if(cell!=null&&!matches(source.lay,cell,k,1)||!pay(source.account,{[k]:1}))return fail(stale)
 if(cell!=null)lift(source.lay,cell,k,1)
 if(at==='pile'&&!loadOf(source.account.goods)&&!racked(source.owner).length)v.piles=v.piles.filter(o=>o.id!==a.id)
 if(at==='pack'&&!p.goods[k]){
  const slot=p.belt?.indexOf(k)??-1
  if(slot>=0)p.belt[slot]=null
 }
 return true
}
