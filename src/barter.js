// Keep the revision on the screen with the terms it represents. Agreement
// must never cover a friend's change that has not reached this screen yet.
import {itemName,bundleEmpty,bundleSummary,tradableKeys} from '../shared/barter.js'

const cap=s=>s?s[0].toUpperCase()+s.slice(1):''
export function makeBarter(g,{resume,note,send}){
 let trade=null,open=false
 function ownQty(k){
  return k==='gold'?Math.max(0,Math.floor(g.p?.gold||0)):Math.max(0,Math.floor(g.p?.goods?.[k]||0))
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
   const own=ownQty(k),have=t[op][k]||0,ask=op==='ask'
   if(!ask&&!own&&!have)return []
   const name=cap(itemName(k)),limit=(ask?9999:own)-have
   return [{id:op+'/'+k,key:k,op,name,art:k,have,limit:Math.max(0,limit),badge:have?(ask?'Asking ':'Giving ')+have:'',
    text:'In your pack · '+own,actions:{buy:ask?'Ask':'Give',sell:'Remove'},disabled:limit<=0?'All added':''}]
  })
  const edit=(i,n)=>send('barter',{op:i.op,id:t.id,key:i.key,n:(t[i.op][i.key]||0)+n})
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
