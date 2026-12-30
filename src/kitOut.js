import './kitOut.css'
import {cap,pad} from './pad.js'
import {kitIcon} from './pack.js'
import {gearReply,introduction} from '../shared/peopleTalk.js'
import {manages} from '../shared/stores.js'
import {slots,attack,protection,weapon,fighterKit,labelOf,fitsSlot,slotOf} from '../shared/kitOut.js'

const safe=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
const image=o=>kitIcon(o.key,{gear:{[o.key]:o.issued?0:o.grade}})
function effect(o,stock){
 if(!weapon(o.key)){
  const p=protection(o)
  return p.guard+'% against blows'+(p.shot?' · '+p.shot+'% against shots':'')
 }
 const a=attack(o,stock)
 return a.damage+' damage · '+a.range+' m · '+a.reload+' s'+(a.ammo===0?' · Empty':'')
}
const tile=(o,stock)=>image(o)+'<span>'+labelOf(o)+'<small>'+effect(o,stock)+(o.condition<100?' · '+o.condition+'% condition':'')+'</small></span>'
const guard=n=>Math.round(n*100)+'%'
export function makeEquipment(g,{send,modal,began,note}){
 let who,root,state,source,drag,waiting=false,serial=0
 function can(p){
  if(p.hold!=null)return !p.resident?.kid&&!p.resident?.dazed&&manages(g.w.province.holds?.find(h=>h.id===p.hold),g.p)
  if(p.ship!=null)return p.ship===g.p.ship.id&&!g.p.mate
  return !!p.friend&&typeof p.id==='string'&&!p.population?.person?.kid
 }
 const sendTo=(op,more={})=>{
  if(waiting)return
  waiting=true
  send('kitOut',{op,key:who.hold==null&&who.ship==null?who.id:undefined,hold:who.hold,ship:who.ship,index:who.index,serial,source,rev:state?.rev,...more})
 }
 function open(p){
  who=p;state=source=root=null;serial++;waiting=false
  sendTo('open')
 }
 function draw(){
  const {kit,stock,sources,armoury,message}=state
  const current=sources.find(s=>s.key===source)||sources[0],f=fighterKit({kit},stock)
  source=current.key
  const cards=Object.entries(slots).map(([at,name])=>{
   const o=kit[at]
   return '<button data-slot="'+at+'" '+(o?'draggable="true"':'aria-disabled="true"')+'><b>'+name+'</b>'+(o?tile(o,stock):'<i>Empty</i>')+'</button>'
  }).join('')
  const tabs=sources.map(s=>'<button data-source="'+s.key+'" aria-pressed="'+(current===s)+'">'+safe(s.name)+' <small>'+s.pieces.length+'</small></button>').join('')
  const list=current.pieces.map((o,i)=>'<button draggable="true" data-item="'+i+'">'+tile(o,stock)+'<i>+</i></button>').join('')
  const focus=document.activeElement?.dataset,old=focus?.slot?'[data-slot="'+focus.slot+'"]':focus?.item?'[data-item="'+focus.item+'"]':focus?.source?'[data-source="'+focus.source+'"]':focus?.op?'[data-op="'+focus.op+'"]':null
  const scroll=root.querySelector('.ko-items')?.scrollTop||0
  root.innerHTML=`<header><div><small>${safe(state.place)}</small><h2>${safe(state.name)}</h2></div>
    <div class="ko-def"><span>${guard(f.guard)}<small>Blows stopped</small></span><span>${guard(f.shot)}<small>Shots stopped</small></span></div></header>
   <div class="ko-sides"><section><h3>Worn &amp; carried</h3><div class="ko-list">${cards}</div></section>
    <section><nav>${tabs}</nav><div class="ko-list ko-items">${list||'<p>No spare weapons or armour here.</p>'}</div></section></div>
   ${state.field?'<div class="ko-ammo">Only loaded rounds here. Town stores supply defenders during raids.</div>':`<div class="ko-ammo">${state.ship?'Ship’s hold':'Town store'} · ${stock.powder||0} powder · ${stock.shot||0} shot · ${state.arrows} arrows <span>One powder and one shot per round.</span></div>`}
   <footer><span aria-live="polite">${message?safe(message):pad.on?cap('A')+' Give or take back':'Click to give or take back. Drag to choose a hand.'}</span>
    ${armoury?'<button data-op="all">Equip everybody</button>':''}<button data-op="best">Best for them</button></footer>`
  root.querySelector('.ko-items').scrollTop=scroll
  if(old)(root.querySelector(old)||root.querySelector('[data-item]')||root.querySelector('[data-op="best"]'))?.focus({preventScroll:true})
 }
 function move(el,slot){
  const {item,slot:at,op,source:key}=el.dataset
  if(key){source=key;state.message='';draw();return}
  if(op)return sendTo(op)
  if(at&&state.kit[at])return sendTo('take',{slot:at})
  if(item==null)return
  const o=state.sources.find(s=>s.key===source).pieces[item]
  const to=slot||slotOf(state.kit,o.key)
  if(fitsSlot(o.key,to))sendTo('give',{slot:to,item:+item,piece:o})
 }
 function event(m){
  if(m.serial!==serial||!who)return
  waiting=false
  if(m.error){note(m.error);return}
  if(!root){
   began()
   modal('','<div class="kit-out"></div>','',true)
   root=document.querySelector('#dialog .kit-out')
   root.parentNode.classList.add('ko-panel')
   root.onclick=e=>{const b=e.target.closest('button');if(b&&!waiting)move(b)}
   root.ondragstart=e=>{drag=e.target.closest('[draggable]');if(drag)e.dataTransfer.setData('text/plain','kit')}
   root.ondragend=()=>{drag=null}
   root.ondragover=e=>{if(drag)e.preventDefault()}
   root.ondrop=e=>{
    e.preventDefault()
    if(!drag)return
    const to=e.target.closest('[data-slot]')
    if(to&&drag.dataset.item!=null)move(drag,to.dataset.slot)
    if(drag.dataset.slot&&e.target.closest('.ko-items'))move(drag)
    drag=null
   }
  }
  if(!root.isConnected||g.mode!=='dialog')return
  if(m.ship)m.name=introduction(who).name
  if(m.reply&&who.at)g.people.say(who,gearReply(m.reply))
  state=m;draw()
 }
 const register=()=>g.people.action({label:'Equip',stay:true,when:can,open})
 function armoury(id){
  const q=g.hearths[id]?.folk.find(q=>!q.kid&&!q.dazed),at=g.p.travel
  if(!q||!at||!g.w.province.builds.some(b=>b.kind==='store'&&b.done&&Math.hypot(b.x-at.x,b.z-at.z)<=7))return
  return {index:q.id,hold:id}
 }
 return {can,open,event,register,armoury}
}
