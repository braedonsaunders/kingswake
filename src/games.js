import {pad} from './pad.js'
import {startGroups,frontPage,padStart} from './startGroups.js'
import {crowns} from '../shared/purse.js'
import {asset} from './asset.js'
import {inside} from './zoom.js'
import './games.css'

export const invited=new URLSearchParams(location.search).get('game')
export function address(id){
 const at=location.pathname+(id&&id!=='main'?'?game='+encodeURIComponent(id):'')
 history.replaceState(null,'',at)
 if(inside)parent.history.replaceState(null,'',at)
}
export function mark(game){
 if(!game||game.id==='main')return
 const el=$('game-mark')||document.createElement('div')
 el.id='game-mark';el.textContent=game.name
 document.body.append(el)
 document.title=game.name+' · Kingswake'
}
const $=id=>document.getElementById(id)
const picture=c=>`<img loading="lazy" alt="" src="${asset('/games/'+c.picture+'.webp')}">`
const age=t=>t?new Date(t).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'New game'
export function gamePage({modal,btn,escaped,show,exit,play,current}){
 let data,section,choice,form,category=-1
 function page(title,html,focus,wide=false){
  show()
  modal(title,html,'Kingswake',wide)
  const panel=$('dialog').firstChild
  panel.classList.add(wide?'game-list':'game-detail')
  panel.querySelector(focus)?.focus({preventScroll:true})
 }
 function list(){
  section='list'
  const card=g=>`<div class="game-entry"><button class="game-card" data-do="game-join-${g.id}">${picture(g)}
   <strong>${escaped(g.name)}</strong><small>${g.id==='main'?'Main game':g.public?'Open':'Private'}</small>
   <span>${g.date?g.date.season+' · '+g.date.name+' '+g.date.day+' · ':''}${g.people.length?escaped(g.people.join(', ')):'Nobody here'}</span>
   <span>${g.id==='main'?'Time keeps passing':(g.people.length?'Playing now':age(g.played))+' · Paused while empty'}</span>
   <b>${g.id===current()?.id?'Continue':'Join'}</b></button>
   ${g.copyMain?'<div class="game-tools">'+btn('Save a copy','game-copy-main')+'</div>':
    g.owner?'<div class="game-tools">'+btn('Rename','game-rename-'+g.id)+btn('Delete','game-delete-'+g.id)+'</div>':''}</div>`
  const removed=data.deleted.map(g=>btn('Restore '+escaped(g.name)+'<span class="desc">Until '+age(g.until)+'</span>','game-restore-'+g.id)).join('')
  page('Games',btn('New game','game-new','action')+'<div class="game-grid">'+data.games.map(card).join('')+'</div>'+(removed?'<h3>Recently deleted</h3>'+removed:''),'.action',true)
 }
 function instructions(){
  if(section!=='pick')return
  const lines=new Map(data.cards.map(c=>[c.id,c.line]))
  for(const el of $('dialog').querySelectorAll('.game-instructions')){
   const id=el.parentElement.dataset.do.slice('game-pick-'.length)
   const line=lines.get(id)
   el.textContent=pad.on?padStart(line):line
  }
 }
 pad.onchange(instructions)
 // The lake begins at Shanty Bay. Everything else is a shortcut for trying one
 // part of it, so the long list stays folded until somebody asks for it.
 function pick(){
  section='pick'
  const card=c=>`<button class="game-card" data-do="game-pick-${c.id}">${picture(c)}<strong>${c.title}</strong><small>${c.minutes} min · ${crowns(c.gold)}</small><span class="game-instructions"></span></button>`
  const shelf=(title,cards)=>`<h3>${title}</h3><div class="game-grid">${cards.map(card).join('')}</div>`
  if(category===-1){
   const {first,picks,rest}=frontPage(data.cards)
   page('New game',btn('Back to games','game-list')+shelf('Start from the beginning',first)+shelf('Or try something',picks)+
    btn('Jump to another part of the game<span class="desc">'+rest+' more places to start, sorted by kind</span>','game-section-0','secondary'),'.game-card',true)
   return instructions()
  }
  const groups=startGroups(data.cards)
  const tabs=groups.map(([name,cards],i)=>`<button type="button" aria-pressed="${i===category}" data-do="game-section-${i}">${name} <small>${cards.length}</small></button>`).join('')
  page('Jump to a part of the game',btn('Back','game-new')+'<nav class="game-sections" aria-label="Starting points">'+tabs+'</nav>'+shelf(...groups[category]),'.game-card',true)
  instructions()
 }
 function details(c){
  choice=c;section='details'
  page('New game',picture(c)+'<h3>'+c.title+'</h3><p>Starting purse · '+crowns(c.gold)+'</p>'+btn('Change starting point','game-pick','secondary small')+
   '<form id="new-game"><label>Game name<input id="game-name" maxlength="36" required></label>'+
   '<label>Who can join<select id="game-access"><option value="private">Only people I invite</option><option value="all">Everybody on this server</option></select></label>'+
   '<label><input id="game-test" type="checkbox"> Allow testing tools</label><label><input id="game-look" type="checkbox"> Keep my look</label>'+
   '<button class="action">Start game</button><p role="alert"></p></form>','#game-name')
  const el=$('new-game')
  $('game-name').value=form.name
  $('game-access').value=form.public?'all':'private'
  $('game-test').checked=form.testing;$('game-look').checked=form.keep
  el.oninput=()=>{form={name:$('game-name').value,public:$('game-access').value==='all',testing:$('game-test').checked,keep:$('game-look').checked}}
  el.onsubmit=e=>{e.preventDefault();request({op:'create',point:choice.id,...form})}
 }
 function invite(){
  section='invite'
  const g=current(),url=location.origin+'/?game='+g.invite
  page('Invite a friend','<p>Anyone with this link can join '+escaped(g.name)+'.</p><input id="game-link" aria-label="Invite link" readonly value="'+escaped(url)+'">'+btn('Copy link','game-copy-link','action'),'.action')
  $('game-link').onclick=e=>e.target.select()
 }
 function edit(g,op){
  section=g.id==='main'?'copy-main':op
  const names={restart:'Start this over',copy:'Save a copy',rename:'Rename',delete:'Delete'}
  const named=op==='rename'||op==='copy',name=escaped(g.name)
  const text=op==='restart'?'Everyone in '+name+' will start again together. You keep your looks and lose all progress. Save a copy first if you want to come back.':
   op==='delete'?'Everyone will leave '+name+'. You can restore it here for seven days.':
   section==='copy-main'?'Try something on a private copy with everyone’s characters and progress. The main lake stays as it is.':
   op==='copy'?'Keep playing here. The copy is private and includes everyone’s progress.':''
  page(names[op],picture(g)+'<form id="edit-game"><p>'+text+'</p>'+
   (named?'<label>Game name<input id="game-name" maxlength="36" required></label>':'')+
   '<button class="action">'+names[op]+'</button>'+'<button type="button" data-do="back" class="secondary">Cancel</button>'+'<p role="alert"></p></form>',named?'#game-name':'[data-do=back]')
  if(named){
   $('game-name').value=op==='copy'?g.name.slice(0,29)+' · Copy':g.name
   $('game-name').select()
  }
  $('edit-game').onsubmit=e=>{
   e.preventDefault()
   if(!e.currentTarget.querySelector('.action').disabled)request({op,id:g.id,name:$('game-name')?.value})
  }
 }
 async function request(a){
  const button=$('dialog').querySelector('.action')
  if(button)button.disabled=true
  try{
   const r=await fetch('/games',a?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(a)}:{cache:'no-store'})
   const result=await r.json()
   if(!r.ok)throw Error(result.error||'Could not open the games list.')
   if(a?.op==='create')return play(result.id)
   if(a?.op==='restart'||a?.op==='delete'&&a.id===current()?.id)return
   if(a)return request()
   data=result;list()
  }catch(e){
   const alert=$('dialog').querySelector('[role=alert]')
   if(alert)alert.textContent=e.message
   else page('Games','<p>'+escaped(e.message)+'</p>'+btn('Back','back'),'.secondary')
  }finally{if(button)button.disabled=false}
 }
 function choose(id){
  if(id==='list')return list()
  if(id==='new'){category=-1;form={name:''};return pick()}
  if(id.startsWith('section-')){category=Number(id.slice(8));return pick()}
  if(id==='pick')return pick()
  if(id.startsWith('pick-'))return details(data.cards.find(c=>c.id===id.slice(5)))
  if(id.startsWith('join-'))return play(id.slice(5))
  if(id==='invite')return invite()
  if(id==='copy-main')return edit(data.games.find(g=>g.id==='main'),'copy')
  if(id==='restart'||id==='copy')return edit(current(),id)
  if(id.startsWith('restore-'))return request({op:'restore',id:id.slice(8)})
  for(const op of ['rename','delete'])if(id.startsWith(op+'-'))return edit(data.games.find(g=>g.id===id.slice(op.length+1)),op)
  if(id==='copy-link'){
   const input=$('game-link')
   if(!navigator.clipboard)return input.select()
   navigator.clipboard.writeText(input.value).then(()=>{$('dialog').querySelector('.action').textContent='Link copied'}).catch(()=>input.select())
  }
 }
 function back(){
  if(section==='details')return pick()
  if(section==='pick'&&category>=0){category=-1;return pick()}
  if(['pick','rename','delete','copy-main'].includes(section))return list()
  exit()
 }
 return {open:()=>request(),back,choose}
}
