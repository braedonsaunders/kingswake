// Two-player trading modal: hand something over, ask for something, agree,
// and see the exact same live terms on both screens.
import './barter.css'
import {cargoNames} from '../shared/goods.js'
import {itemName,bundleEmpty,tradableKeys} from '../shared/barter.js'
import {icon} from './icons.js'

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const cap=s=>s?s[0].toUpperCase()+s.slice(1):''
const askOrder=['gold','wood','stone','ore','food','fish','grain','cloth','furs','sugar','tools','trailbread','stew','dressing','powder','shot',...Object.keys(cargoNames)]
const askKeys=[...new Set(askOrder.filter(k=>tradableKeys.includes(k)))]

export function makeBarter(g,{modal,resume,note,send,dialog}){
 let trade=null,askKey='food',askQty=1,open=false
 const $=id=>document.getElementById(id)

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

 function draw(){
  if(!trade||!trade.joined)return
  open=true
  dialog('barter')
  const t=trade
  const myGive=Object.entries(t.give||{}).filter(([,n])=>n>0)
  const myAsk=Object.entries(t.ask||{}).filter(([,n])=>n>0)
  const theirGive=Object.entries(t.theirGive||{}).filter(([,n])=>n>0)
  const theirAsk=Object.entries(t.theirAsk||{}).filter(([,n])=>n>0)

  // Pack items + crowns that can still be added to your offer.
  const carried=[]
  if(ownQty('gold')>0)carried.push(['gold',ownQty('gold')])
  for(const k of Object.keys(g.p?.goods||{})){
   const q=ownQty(k)
   if(q>0)carried.push([k,q])
  }

  const rowEditable=(kind,k,n)=>`<div class="bt-row" data-bt-row="${kind}/${k}"><span>${icon(k)||''}${esc(cap(itemName(k)))}</span><div class="bt-ctrl"><button type="button" data-bt="${kind}/${k}/-1" aria-label="One fewer">−</button><b>${n}</b><button type="button" data-bt="${kind}/${k}/1" aria-label="One more">+</button><button type="button" data-bt="${kind}/${k}/0" aria-label="Remove">×</button></div></div>`
  const rowStatic=(k,n)=>`<div class="bt-row"><span>${icon(k)||''}${esc(cap(itemName(k)))}</span><b>${n}</b></div>`

  const emptyBoth=bundleEmpty(t.give)&&bundleEmpty(t.theirGive)
  const canAgree=t.otherJoined&&!emptyBoth
  const myStatus=t.agree?'Agreed':'Reviewing'
  const theirStatus=!t.otherJoined?'Invited':t.theirAgree?'Agreed':'Reviewing'

  const html=`<div class="bt-grid">
   <section class="bt-col" data-bt-side="me">
    <h3><span>${esc(g.p?.name||'You')} (you)</span><span class="bt-state${t.agree?' ok':''}">${myStatus}</span></h3>
    <div class="bt-sec">
     <small>You hand over</small>
     <div class="bt-list">${myGive.length?myGive.map(([k,n])=>rowEditable('give',k,n)).join(''):'<p class="bt-empty">Nothing offered yet</p>'}</div>
     <div class="bt-add">${carried.map(([k,q])=>{const cur=t.give?.[k]||0,left=q-cur;return `<button type="button" class="bt-chip" data-bt="give/${k}/1" ${left<=0?'disabled':''}>+ ${esc(cap(itemName(k)))} <em>${cur}/${q}</em></button>`}).join('')||'<p class="bt-empty">Your pack is empty.</p>'}</div>
    </div>
    <div class="bt-sec">
     <small>You ask for</small>
     <div class="bt-list">${myAsk.length?myAsk.map(([k,n])=>rowEditable('ask',k,n)).join(''):'<p class="bt-empty">Nothing asked for</p>'}</div>
     <div class="bt-ask-form">
      <select id="bt-ask-key" aria-label="Item to ask for">${askKeys.map(k=>`<option value="${k}"${k===askKey?' selected':''}>${esc(cap(itemName(k)))}</option>`).join('')}</select>
      <input id="bt-ask-qty" type="number" min="1" max="999" value="${askQty}" aria-label="Quantity">
      <button type="button" class="bt-btn" data-bt="ask-add">Ask</button>
     </div>
    </div>
   </section>
   <section class="bt-col" data-bt-side="other">
    <h3><span>${esc(t.otherName)}</span><span class="bt-state${t.theirAgree?' ok':''}">${theirStatus}</span></h3>
    <div class="bt-sec">
     <small>${esc(t.otherName)} hands over</small>
     <div class="bt-list">${theirGive.length?theirGive.map(([k,n])=>rowStatic(k,n)).join(''):`<p class="bt-empty">${t.otherJoined?'Nothing offered yet':'Waiting for '+esc(t.otherName)+' to open the trade'}</p>`}</div>
    </div>
    <div class="bt-sec">
     <small>${esc(t.otherName)} asks for</small>
     <div class="bt-list">${theirAsk.length?theirAsk.map(([k,n])=>rowStatic(k,n)).join(''):'<p class="bt-empty">Nothing asked for</p>'}</div>
     ${theirAsk.length?`<button type="button" class="bt-btn" data-bt="match">Match request</button>`:''}
    </div>
   </section>
  </div>
  <div class="bt-foot">
   <p class="bt-note">${esc(t.note||(!t.otherJoined?'Waiting for '+t.otherName+' to accept.':t.agree&&!t.theirAgree?'Waiting for '+t.otherName+' to agree.':t.theirAgree&&!t.agree?t.otherName+' agrees. Press Agree to finish the trade.':'Nothing leaves your pack until you both agree.'))}</p>
   <div class="bt-actions">
    <button type="button" class="bt-btn" data-bt="cancel">Cancel</button>
    <button type="button" class="bt-btn primary" data-bt="agree" ${canAgree?'':'disabled'}>${t.agree?'Withdraw':'Agree'}</button>
   </div>
  </div>`

  modal('Trade with '+t.otherName,html,'Hand to hand')
  const panel=$('dialog').firstChild
  panel.classList.add('bt')
  const closeBtn=panel.querySelector('.close')
  if(closeBtn)closeBtn.dataset.do='barter-cancel'
  panel.onclick=e=>{
   const b=e.target.closest('[data-bt]')
   if(!b||b.disabled||!trade)return
   const parts=b.dataset.bt.split('/')
   const op=parts[0]
   if(op==='cancel')return cancel()
   if(op==='match')return send('barter',{op:'match',id:trade.id})
   if(op==='agree')return send('barter',{op:'agree',id:trade.id,termsRev:trade.termsRev,value:!trade.agree})
   if(op==='ask-add'){
    const k=$('bt-ask-key')?.value||askKey
    const q=Math.max(1,Math.floor(Number($('bt-ask-qty')?.value||1)))
    askKey=k;askQty=q
    const cur=trade.ask?.[k]||0
    send('barter',{op:'ask',id:trade.id,key:k,n:cur+q})
    return
   }
   if(op==='give'||op==='ask'){
    const k=parts[1],d=Number(parts[2])
    const cur=(op==='give'?trade.give?.[k]:trade.ask?.[k])||0
    const next=d===0?0:Math.max(0,cur+d)
    send('barter',{op,id:trade.id,key:k,n:next})
   }
  }
  const sel=$('bt-ask-key'),qty=$('bt-ask-qty')
  if(sel)sel.onchange=()=>{askKey=sel.value}
  if(qty)qty.onchange=()=>{askQty=Math.max(1,Math.floor(Number(qty.value||1)))}
 }

 function event(m){
  if(m.op==='state'){
   trade=m.trade
   if(trade?.joined)draw()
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
