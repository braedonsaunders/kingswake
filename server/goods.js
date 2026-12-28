// A player has a purse and a pack. Stores, holds and unclaimed rewards use
// the same transactions. An account never comes from a network message.
import {cargoKeys,cargoNames,holdLimit,loadOf,manages,fits,pileDistance,nearby,townHere,holdHere} from '../shared/goods.js'
import {roomFor,storesOf} from '../shared/townLife.js'
import {district} from '../shared/streets.js'
import {aboard} from '../shared/crewmates.js'
import {cleanName,keyOf} from './crew.js'

export const goodsVersion=2
export function canBuild(w,p,b){
 const h=townHere(w,p,b)
 return h?manages(h,p):b.owner===p.id
}
export const emptyGoods=()=>Object.fromEntries(cargoKeys.map(k=>[k,0]))
export const newStore=()=>({...emptyGoods(),gold:0})
export const newPockets=()=>({gold:0,goods:{...emptyGoods(),food:4},held:emptyGoods(),parts:{},stores:{}})
export const validGoods=o=>!!o&&cargoKeys.every(k=>Number.isSafeInteger(o[k])&&o[k]>=0)
export const good=k=>typeof k==='string'&&Object.hasOwn(cargoNames,k)
const valid=b=>b&&typeof b==='object'&&!Array.isArray(b)&&Object.entries(b).every(([k,n])=>(good(k)||k==='gold')&&Number.isSafeInteger(n)&&n>=0)
export const hold=s=>({goods:s.goods,limit:holdLimit(s)})
const waiting=p=>({goods:p.held,limit:Infinity})
export function store(w,h){
 const d=w.province.hearths[h.id]
 return {goods:d.stock,coins:d.stock,kept:d.kept,room:k=>roomFor(k,storesOf(w.province,h))}
}
const pack=p=>({goods:p.goods,coins:p,weighted:true})
const accounts=from=>Array.isArray(from)?from:[from.weighted||from.limit!=null||from.room?from:pack(from)]
const amount=(a,k)=>k==='gold'?a.coins?.gold??0:a.goods[k]||0
const spare=(a,k)=>Math.max(0,amount(a,k)-(a.kept?.[k]||0))
const room=(a,k)=>k==='gold'?(a.coins?Number.MAX_SAFE_INTEGER-a.coins.gold:0):a.weighted?fits(a,k):Math.max(0,a.room?Math.floor(a.room(k)-amount(a,k)):a.limit-loadOf(a.goods))
export function materials(w,p,b){
 const h=townHere(w,p,b)
 if(!manages(h,p))return [pack(p)]
 return b?[store(w,h),pack(p)]:[pack(p),store(w,h)]
}
export function have(from,cost){
 const list=accounts(from)
 return valid(cost)&&Object.entries(cost).every(([k,n])=>list.reduce((sum,a)=>sum+spare(a,k),0)>=n)
}
// Check both sides against a private copy, including shared space between
// different goods. A refund can use the space the purchase just freed.
function settle(from,cost,to,credit){
 if(!valid(cost)||!valid(credit))return false
 const staged=new Map()
 function stage(account){
  if(!staged.has(account.goods))staged.set(account.goods,{...account,goods:{...account.goods},coins:account.coins&&{gold:account.coins.gold}})
  return staged.get(account.goods)
 }
 function apply(list,bundle,sign){
  for(const [k,n] of Object.entries(bundle)){
   let rest=n
   for(const owner of list){
    const a=stage(owner),take=Math.min(rest,sign<0?spare(a,k):room(a,k))
    if(take>0){
     const dest=k==='gold'?a.coins:a.goods
     dest[k]=(dest[k]||0)+sign*take;rest-=take
    }
    if(!rest)break
   }
   if(rest)return false
  }
  return true
 }
 if(!apply(from,cost,-1)||!apply(to,credit,1))return false
 for(const a of new Set([...from,...to])){
  const next=staged.get(a.goods)
  if(!next)continue
  Object.assign(a.goods,next.goods)
  if(a.coins)a.coins.gold=next.coins.gold
 }
 return true
}
export const pay=(from,cost)=>settle(accounts(from),cost,[],{})
export const give=(to,bundle)=>settle([],{},accounts(to),bundle)
export const exchange=(at,cost,credit)=>{const a=accounts(at);return settle(a,cost,a,credit)}
export const move=(from,to,bundle)=>settle(accounts(from),bundle,accounts(to),bundle)
export const captain=(world,s)=>world.active.get(s.id)||Object.values(world.people).find(p=>p.id===s.id)
export function prize(world,s,n){
 const owner=captain(world,s),crew=[...world.active.values()].filter(p=>p.ship===s&&(aboard(p)||!!p.travel?.deck?.hull)&&p!==owner)
 const share=Math.floor(n/(crew.length+1))
 for(const p of crew)give(p,{gold:share})
 give(owner,{gold:n-share*crew.length})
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
 const {w}=world,fail=text=>world.msg(text,'',p.id),h=townHere(w,p)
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
 if(!(p.hp>0))return
 const one=good(a.key)&&Number.isSafeInteger(a.n)&&a.n>0
 if(a.op==='drop'||a.op==='take'){
  const q=p.travel
  if(!q||q.row||q.deck||q.swim||p.flight)return fail('Stand on land first.')
  const piles=w.province.piles
  if(a.op==='drop'){
   if(!one)return
   const near=piles.find(o=>pileDistance(o,q)<=3)
   if(!near&&piles.length>=400)return fail('There are too many piles. Use an existing pile.')
   const goods=near?.goods||emptyGoods()
   if(!move(p,{goods,limit:Number.MAX_SAFE_INTEGER},{[a.key]:a.n}))return fail('Check the quantity in your pack.')
   if(!near)piles.push({id:++w.serial,x:q.x,y:q.y,z:q.z,goods,by:p.name})
  }else{
   const pile=piles.find(o=>o.id===a.id)
   if(!pile||!(pileDistance(pile,q)<=3))return fail('Move closer to the pile.')
   let took=0
   for(const k of cargoKeys){
    const n=Math.min(fits(p,k),pile.goods[k])
    if(n&&move({goods:pile.goods,limit:Infinity},p,{[k]:n}))took+=n
   }
   if(!took)return fail(fullPack)
   if(!loadOf(pile.goods))piles.splice(piles.indexOf(pile),1)
   world.msg('Picked up '+took+(took===1?' item.':' items.'),'page',p.id)
  }
  return
 }
 if(a.op!=='move'||a.from===a.to)return
 const list=nearby(w,{...p,quay:quay(world,p)})
 const at=kind=>{
  if(kind==='pack')return pack(p)
  const local=list.find(o=>o.at===kind&&(o.hold==null||o.hold===a.hold)&&(o.id==null||o.id===a.id))
  if(!local)return
  if(kind==='store')return store(w,h)
  if(kind==='pile')return {goods:local.goods,limit:Infinity}
  if(kind==='hold')return hold(p.ship)
  if(kind==='held'&&kind===a.from)return waiting(p)
 }
 const from=at(a.from),to=at(a.to)
 if(!from||!to)return fail('Move closer to the store or harbour.')
 if(a.from==='store'&&!manages(h,p))return fail('The owner has not shared this town with you.')
 const all=a.all===true&&a.from==='pack'&&a.to==='store'
 if(!all&&!one&&!(a.key==='gold'&&Number.isSafeInteger(a.n)&&a.n>0))return
 const bundle=all?Object.fromEntries(cargoKeys.map(k=>[k,p.goods[k]])):{[a.key]:a.n}
 if(!move(from,to,bundle))return fail('Check the quantity and the space available.')
 if(a.from==='pile'&&!loadOf(from.goods))w.province.piles=w.province.piles.filter(o=>o.id!==a.id)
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
