import {crowns,amountOf,copper,pileOf} from '../shared/purse.js'
// Keep the revision on the screen with the terms it represents. Agreement
// must never cover a friend's change that has not reached this screen yet.
import {canTrade,itemName,bundleEmpty,bundleSummary,tradableKeys} from '../shared/barter.js'
import {distance} from '../shared/rules.js'

// Friends can stand on the same plank as the person we need. An invite
// to share a job is still useful there, but trade can wait for a turn.
export function offerTrades(g,q,add,busy,talkKey){
 const pending=g.barter.pending()
 for(const o of g.players||[]){
  if(o.id===g.p.id||!o.travel||!canTrade(o))continue
  if((o.travel.deck?.id||null)!==(q.deck?.id||null))continue
  const d=distance(o.travel,q),inc=pending?.other===o.id,both=d<=6&&g.jobs?.invited().find(k=>k.by===o.id)
  if(both)add(1.4,o.travel,{focus:true,text:'Join '+o.name+' <em class="tale">'+both.title+'</em>',go:()=>g.jobs.join(both.id)})
  if(busy||d>(inc?12:5))continue
  if(talkKey){
   const [place,person]=talkKey.split('.')
   if(g.jobs?.markOf(place,person)==='step')continue
  }
  if(inc)add(2.6,o.travel,{text:'Accept trade with '+o.name,go:()=>g.barter.accept()})
  else add(1.15,o.travel,{focus:true,text:'Trade with '+o.name,go:()=>g.barter.open(o.id)})
 }
}

const cap=s=>s?s[0].toUpperCase()+s.slice(1):''
export function makeBarter(g,{resume,note,send}){
 let trade=null,open=false
 function ownQty(k){
  return k==='gold'?copper(g.p?.gold||0):Math.max(0,Math.floor(g.p?.goods?.[k]||0))
 }

 function openWith(toId){
  send('barter',{op:'open',to:toId})
 }

 function accept(){
  if(!trade)return
  send('barter',{op:'accept',id:trade.id})
 }

 function cancel(){
  if(trade)send('barter',{op:'cancel',id:trade.id})
  trade=null
  if(open){open=false;resume()}
 }

 function counter(){
  const t=trade
  const rows=op=>tradableKeys.flatMap(k=>{
   const own=ownQty(k),value=t[op][k]||0,have=k==='gold'?copper(value):value,ask=op==='ask'
   if(!ask&&!own&&!have)return []
   const qty=k==='gold'?n=>crowns(amountOf(n),true):null,name=cap(itemName(k)),limit=(ask?(qty?copper(9999):9999):own)-have
   return [{id:op+'/'+k,key:k,op,name,art:qty?pileOf(have||own):k,have,formatQty:qty,limit:Math.max(0,limit),badge:have?(ask?'Asking ':'Giving ')+(qty?qty(have):have):'',
    text:'In your pack · '+(qty?qty(own):own),actions:{buy:ask?'Ask':'Give',sell:'Remove'},disabled:limit<=0?'All added':''}]
  })
  const edit=(i,n)=>send('barter',{op:i.op,id:t.id,key:i.key,[i.formatQty?'copper':'n']:i.have+n})
  const canAgree=t.otherJoined&&!(bundleEmpty(t.give)&&bundleEmpty(t.theirGive))
  const controls=[
   {label:'Match request',key:'L3',disabled:bundleEmpty(t.theirAsk),run:()=>send('barter',{op:'match',id:t.id})},
   {label:t.agree?'Withdraw':'Agree',key:'Y',disabled:!canAgree,run:()=>send('barter',{op:'agree',id:t.id,termsRev:t.termsRev,value:!t.agree})}
  ]
  const terms=['You offer',bundleSummary(t.give),'You ask for',bundleSummary(t.ask),t.otherName+' offers',bundleSummary(t.theirGive),t.otherName+' asks for',bundleSummary(t.theirAsk)]
  const line=t.note||(!t.otherJoined?'Waiting for '+t.otherName+' to accept.':t.agree?'Waiting for '+t.otherName+' to agree.':t.theirAgree?t.otherName+' agreed.':'Check both offers before agreeing.')
  return {title:'Trade',keeper:t.otherName,purse:g.p.gold,line,note:terms.join('\n'),controls,section:1,all:'Everything',
   sections:[{name:'Give',items:rows('give')},{name:'Ask for',items:rows('ask')}],
   labels:{buy:'Edit',sell:'Remove'},on:{close:cancel,buy:edit,sell:(i,n)=>edit(i,-n)}}
 }
 function event(m){
  if(m.op==='state'){
   trade=m.trade
   if(trade?.joined){
    if(open&&g.counter.active)g.counter.update()
    else{open=true;g.counter.open(counter)}
   }
   return
  }
  if(m.op==='done'||m.op==='closed'){
   const wasOpen=open
   trade=null;open=false
   if(wasOpen&&g.mode==='dialog')resume()
   if(m.op==='closed'&&m.reason)note(m.reason)
  }
 }

 return {
  open:openWith,
  accept,
  cancel,
  event,
  get active(){return trade},
  get isOpen(){return open&&g.mode==='dialog'},
  incomingFrom:id=>!!trade&&!trade.joined&&trade.other===id,
  pending:()=>trade&&!trade.joined?trade:null
 }
}
