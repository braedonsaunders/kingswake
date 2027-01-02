import {amountOf,copper} from '../shared/purse.js'
// Server-authoritative player-to-player trading.
// Goods and crowns stay in each player's own pack until both agree on the same
// terms revision, then move in a single atomic settle() call. Dropping a
// connection, walking away, or cancelling mid-trade never loses or duplicates anything.
import {distance} from '../shared/rules.js'
import {canTrade,barterRange,barterBreakRange,validKey,cleanBundle,bundleEmpty,bundleSummary} from '../shared/barter.js'
import {barter,pack,have} from './goods.js'
import {newItem,supplies} from '../shared/kit.js'

const spot=p=>p?.travel||p?.ship

function apart(a,b){
 const pa=spot(a),pb=spot(b)
 if(!pa||!pb)return Infinity
 if((pa.deck?.id||null)!==(pb.deck?.id||null))return Infinity
 return distance(pa,pb)
}

export function initBarter(world){
 world.barters=new Map()
 world.barterByPlayer=new Map()
 world.barterSeq=0
}

function sessionOf(world,pid){
 const id=world.barterByPlayer?.get(pid)
 return id?world.barters.get(id)||null:null
}

export function barterView(world,pid){
 const s=sessionOf(world,pid)
 if(!s)return null
 const otherId=s.a===pid?s.b:s.a
 const other=world.active.get(otherId)
 return {
  id:s.id,
  rev:s.rev,
  termsRev:s.termsRev,
  me:pid,
  other:otherId,
  otherName:other?.name||s.names[otherId]||'Player',
  joined:!!s.joined[pid],
  otherJoined:!!s.joined[otherId],
  give:{...s.give[pid]},
  ask:{...s.ask[pid]},
  theirGive:{...s.give[otherId]},
  theirAsk:{...s.ask[otherId]},
  agree:!!s.agree[pid],
  theirAgree:!!s.agree[otherId],
  note:s.note||''
 }
}

function push(world,s,op='state',extra={}){
 for(const pid of [s.a,s.b]){
  if(!world.active.has(pid))continue
  world.emit({type:'barter',op,only:pid,trade:op==='state'?barterView(world,pid):null,...extra})
 }
}

function closeSession(world,s,reason='',op='closed'){
 if(!s||!world.barters.has(s.id))return
 world.barters.delete(s.id)
 world.barterByPlayer.delete(s.a)
 world.barterByPlayer.delete(s.b)
 push(world,s,op,{reason})
}

export function leaveBarter(world,p){
 if(!p||!world.barters)return
 const s=sessionOf(world,p.id)
 if(s)closeSession(world,s,p.name+' left the lake')
}

export function tickBarter(world){
 if(!world.barters?.size)return
 for(const s of [...world.barters.values()]){
  const pa=world.active.get(s.a),pb=world.active.get(s.b)
  if(!pa||!pb){closeSession(world,s,'Connection lost');continue}
  if(!canTrade(pa)||!canTrade(pb)){closeSession(world,s,'Trade interrupted');continue}
  if(apart(pa,pb)>barterBreakRange){closeSession(world,s,'Too far apart to trade');continue}
 }
}

function ownQty(p,k){
 return k==='gold'?Math.max(0,p.gold||0):Math.max(0,Math.floor(p.goods?.[k]||0))
}

export function barterAction(world,p,a){
 if(!world.barters)initBarter(world)
 const fail=text=>world.msg(text,'',p.id)
 const op=a.op

 if(op==='open'||op==='accept'){
  const cur=sessionOf(world,p.id)
  if(cur){
   if(cur.joined[p.id]){push(world,cur);return}
   const other=world.active.get(cur.a===p.id?cur.b:cur.a)
   if(!other||!canTrade(p)||!canTrade(other)||apart(p,other)>barterRange){
    closeSession(world,cur,'Too far apart to trade');return
   }
   cur.joined[p.id]=true;cur.rev++;cur.note=''
   push(world,cur)
   return
  }
  const toId=Number(a.to)
  if(!Number.isSafeInteger(toId)||toId===p.id)return
  const other=world.active.get(toId)
  if(!other)return fail('That player is not here.')
  if(!canTrade(p)||!canTrade(other))return fail('Cannot trade right now.')
  if(apart(p,other)>barterRange)return fail('Move closer to trade with '+other.name+'.')
  const busy=sessionOf(world,other.id)
  if(busy){
   if(busy.a===p.id||busy.b===p.id){
    busy.joined[p.id]=true;busy.rev++;busy.note=''
    push(world,busy)
    return
   }
   return fail(other.name+' is already trading with somebody else.')
  }
  const id=++world.barterSeq
  const s={
   id,rev:1,termsRev:1,a:p.id,b:other.id,
   names:{[p.id]:p.name,[other.id]:other.name},
   joined:{[p.id]:true,[other.id]:false},
   give:{[p.id]:{},[other.id]:{}},
   ask:{[p.id]:{},[other.id]:{}},
   agree:{[p.id]:false,[other.id]:false},
   note:''
  }
  world.barters.set(id,s)
  world.barterByPlayer.set(p.id,id)
  world.barterByPlayer.set(other.id,id)
  push(world,s)
  world.msg(p.name+' wants to trade with you.','page',other.id)
  return
 }

 const s=sessionOf(world,p.id)
 if(!s)return
 if(a.id!=null&&Number(a.id)!==s.id)return
 const otherId=s.a===p.id?s.b:s.a
 const other=world.active.get(otherId)

 if(op==='cancel'||op==='decline'){
  closeSession(world,s,p.name+(op==='decline'?' declined the trade.':' cancelled the trade.'))
  return
 }

 if(!other||!canTrade(p)||!canTrade(other)||apart(p,other)>barterBreakRange){
  closeSession(world,s,'Trade interrupted')
  return
 }

 if(op==='give'||op==='ask'){
  if(!s.joined[p.id])s.joined[p.id]=true
  const k=a.key
  if(!validKey(k))return
  let n=Math.floor(Number(a.n))
  if(!Number.isSafeInteger(n)||n<0)n=0
  if(k==='gold'&&a.copper!==undefined){
   if(!Number.isSafeInteger(a.copper)||a.copper<0||copper(amountOf(a.copper))!==a.copper)return
   n=amountOf(a.copper)
  }
  if(op==='give')n=Math.min(n,ownQty(p,k))
  else n=Math.min(n,9999)
  const bag=s[op][p.id]
  if(n<=0)delete bag[k]
  else bag[k]=n
  // Any change to either side clears both agreements and advances termsRev.
  s.agree[s.a]=false;s.agree[s.b]=false;s.note='';s.termsRev++;s.rev++
  push(world,s)
  return
 }

 if(op==='match'){
  if(!s.joined[p.id])s.joined[p.id]=true
  const wanted=cleanBundle(s.ask[otherId])
  const next={}
  for(const [k,n] of Object.entries(wanted)){
   const put=Math.min(n,ownQty(p,k))
   if(put>0)next[k]=put
  }
  s.give[p.id]=next
  s.agree[s.a]=false;s.agree[s.b]=false;s.note='';s.termsRev++;s.rev++
  push(world,s)
  return
 }

 if(op==='agree'){
  if(!s.joined[p.id]||!s.joined[otherId])return fail('Wait for '+other.name+' to join the trade.')
  const want=a.value!==false
  const seenRev=a.termsRev!=null?Number(a.termsRev):Number(a.rev)
  if(want&&seenRev!==s.termsRev){
   // Terms changed while agreeing; resend live state without accepting.
   push(world,s)
   return
  }
  const giveA=cleanBundle(s.give[s.a]),giveB=cleanBundle(s.give[s.b])
  if(want&&bundleEmpty(giveA)&&bundleEmpty(giveB))return fail('Offer something to trade first.')
  s.agree[p.id]=want;s.note='';s.rev++
  if(!s.agree[s.a]||!s.agree[s.b]){
   push(world,s)
   return
  }
  const pA=world.active.get(s.a),pB=world.active.get(s.b)
  if(!pA||!pB||!canTrade(pA)||!canTrade(pB)||apart(pA,pB)>barterBreakRange){
   closeSession(world,s,'Trade interrupted')
   return
  }
  if(!have(pA,giveA)||!have(pB,giveB)){
   s.agree[s.a]=false;s.agree[s.b]=false;s.termsRev++;s.rev++
   s.note=!have(pA,giveA)?pA.name+' no longer has those goods.':pB.name+' no longer has those goods.'
   push(world,s)
   return
  }
  if(!barter([pack(pA)],giveA,giveB,pack(pB))){
   s.agree[s.a]=false;s.agree[s.b]=false;s.termsRev++;s.rev++
   s.note='Not enough room in one of your packs.'
   push(world,s)
   return
  }
  for(const k of Object.keys(giveB))if(supplies[k])newItem(pA,k)
  for(const k of Object.keys(giveA))if(supplies[k])newItem(pB,k)
  world.barters.delete(s.id)
  world.barterByPlayer.delete(s.a)
  world.barterByPlayer.delete(s.b)
  const noteA=`Traded ${bundleSummary(giveA)} for ${bundleSummary(giveB)} with ${pB.name}.`
  const noteB=`Traded ${bundleSummary(giveB)} for ${bundleSummary(giveA)} with ${pA.name}.`
  world.emit({type:'barter',op:'done',only:pA.id,trade:null,reason:noteA})
  world.emit({type:'barter',op:'done',only:pB.id,trade:null,reason:noteB})
  // One exchange between two hands. The terms remain private.
  const left=spot(pA),right=spot(pB)
  const at={x:(left.x+right.x)/2,z:(left.z+right.z)/2,y:1+((left.y??1)+(right.y??1))/2}
  world.emit({type:'shoreHit',local:true,sound:giveA.gold||giveB.gold?'coin':'cloth',v:.79,at})
  world.msg(noteA,'',pA.id)
  world.msg(noteB,'',pB.id)
 }
}
