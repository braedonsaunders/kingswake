import {clanOf,asksFor,nameOf,most} from '../shared/clans.js'
import {apart,whereabouts} from '../shared/crewmates.js'
import {pad,words as said} from './pad.js'
import './clan.css'
const words=k=>pad.on?said('Menu'):'<kbd>'+k+'</kbd>'

// The page on which people decide to share. Everything on it is one press.
export function makeClan(g,{modal,btn,send,note,escaped,began,open}){
 let first=true,key='',leaving=false
 const here=id=>g.players.some(o=>o.id===id),name=id=>escaped(nameOf(g.w,id)||'Somebody')
 function position(id){
  const o=g.players.find(p=>p.id===id),q=o?.air,me=whereabouts(g.p)
  if(!q)return o?'On the lake':'Away'
  const d=me&&Math.hypot(q.x-me.x,q.y-me.y,q.z-me.z)
  return 'Flying · '+Math.round(q.y)+' m up'+(d&&id!==g.p.id?' · '+apart(d)+' away':'')
 }
 const location=id=>`<i data-flight="${id}">${position(id)}</i>`
 const stamp=()=>JSON.stringify([g.w.clans,g.w.roll,g.players.map(o=>o.id),leaving])
 // An invitation stays in sight until it is answered. It is answered on a page
 // of its own, and never by a key pressed for something else.
 const card=document.createElement('div');card.id='clan-ask';card.hidden=true;card.setAttribute('role','status');document.body.append(card)
 let told=''
 function invite(){
  const c=clanOf(g.w,g.p)?null:asksFor(g.w,g.p)[0],text=c?`<b>${name(c.asked.find(o=>o.id===g.p.id).by)} invites you to ${escaped(c.name)}</b><span>Clan members share towns, buildings and vehicles.</span><small>${words('Esc')} · Answer in the menu</small>`:''
  if(text!==told){card.innerHTML=told=text;card.hidden=!text}
 }
 // A message sent while somebody was away is only seen if it is said again.
 function hear(){
  if(first){first=false;const c=asksFor(g.w,g.p)[0];if(c)note(nameOf(g.w,c.asked.find(o=>o.id===g.p.id).by)+' invites you to '+c.name+'. Open the menu to answer.')}
  invite()
  if(g.mode==='dialog')for(const el of document.querySelectorAll('#dialog [data-flight]')){
   const text=position(+el.dataset.flight);if(el.textContent!==text)el.textContent=text
  }
  if(open()&&key!==stamp()&&document.activeElement?.id!=='clan-name')page()
 }
 const asks=()=>asksFor(g.w,g.p)
 const canAsk=id=>{
  const c=clanOf(g.w,g.p)
  if(id===g.p.id)return false
  if(!c)return !asks().some(o=>o.with.includes(id))
  return !c.with.includes(id)&&!c.asked.some(o=>o.id===id)&&c.with.length+c.asked.length<most
 }
 function page(){
  const c=clanOf(g.w,g.p),lead=c?.lead===g.p.id,row=(who,note,buttons='')=>`<div class="cl-row"><strong>${who}</strong><small>${note}</small><span>${buttons}</span></div>`
  began();key=stamp()
  const mine=asks().map(o=>{const by=name(o.asked.find(q=>q.id===g.p.id).by);return row(escaped(o.name),by+' invites you · '+o.with.length+(o.with.length===1?' member':' members'),(c?'':btn('Join','clan-join-'+o.id,'small action'))+btn('Decline','clan-decline-'+o.id,'small'))}).join('')
  const people=c?c.with.map(id=>row(name(id)+(id===g.p.id?' (you)':''),(id===c.lead?'Leader · ':'')+location(id),lead&&id!==g.p.id?btn('Make leader','clan-lead-'+id,'small')+btn('Remove','clan-remove-'+id,'small'):'')).join('')+
   c.asked.map(o=>row(name(o.id),'Invited by '+name(o.by),lead||o.by===g.p.id?btn('Withdraw','clan-withdraw-'+o.id,'small'):'')).join(''):''
  const free=Object.keys(g.w.roll||{}).map(Number).filter(canAsk).sort((a,b)=>here(b)-here(a)||name(a).localeCompare(name(b)))
  modal(c?escaped(c.name):'Clan',`<p>Clan members share everything: towns, buildings, stores, chests and vehicles, even while the owner is away. Each member can use, change and take down what the others built.</p>
  ${mine?`<h3>Invitations</h3>${mine}${c?'<p class="hint">Leave your clan to join another one.</p>':''}`:''}
  ${people?`<h3>Members</h3>${people}`:''}
  ${lead?`<form id="clan-form"><label for="clan-name">Clan name</label><input id="clan-name" maxlength="20" spellcheck="false" autocomplete="off" value="${escaped(c.name)}"><button class="secondary small">Save</button></form>`:''}
  <h3>Invite</h3>${free.map(id=>row(name(id),location(id),btn('Invite','clan-invite-'+id,'small'))).join('')||'<p class="hint">Nobody else to invite. Players appear here once they have joined this lake.</p>'}
  <hr>${btn('Back','back')}${c?btn(leaving?'Leave '+escaped(c.name)+'? Press again':'Leave clan','clan-leave'):''}`,'Lake Nipissing')
  document.querySelector('#dialog .panel').classList.add('clan')
  const form=document.getElementById('clan-form');if(form)form.onsubmit=e=>{e.preventDefault();const to=document.getElementById('clan-name');to.blur();send('clan',{op:'name',name:to.value})}
 }
 function press(k){
  const [op,id]=k.split('-')
  if(!op){leaving=false;return page()}
  if(op==='leave'&&!leaving){leaving=true;return page()}
  leaving=false
  send('clan',op==='join'||op==='decline'?{op,clan:+id}:op==='leave'?{op}:{op,id:+id})
 }
 return {hear,page,location,press,asks,canAsk,get clan(){return clanOf(g.w,g.p)}}
}
