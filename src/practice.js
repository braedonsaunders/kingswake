import {asset} from './asset.js'
import './practice.css'

export function mark(){
 if(document.getElementById('practice-mark'))return
 const el=document.createElement('div')
 el.id='practice-mark';el.textContent='Practice lake'
 document.body.append(el)
 document.title='Practice lake · Kingswake'
}

export function practicePage(data,{modal,btn,show,send,resume,opening}){
 mark()
 const {cards,current,turn}=data,dialog=document.getElementById('dialog')
 const picture=c=>`<img alt="" src="${asset('/practice/'+c.picture+'.webp')}">`
 let detail=false,chosen='',first=data.visit
 function page(title,html,focus){
  show()
  modal(title,html,'Practice lake',!detail)
  const panel=dialog.firstChild
  panel.classList.add(detail?'practice-detail':'practice-list')
  panel.querySelector('[data-do="'+focus+'"]')?.focus()
 }
 function list(text=''){
  detail=false
  const here=cards.find(c=>c.id===current)
  const groups=[...new Set(cards.map(c=>c.group))]
  const card=c=>`<button class="practice-card" data-do="practice-${c.id}">${picture(c)}<strong>${c.title}</strong><small>${c.minutes} min</small><span>${c.line}</span></button>`
  const rows=groups.map(group=>`<h3>${group}</h3><div class="practice-grid">${cards.filter(c=>c.group===group).map(card).join('')}</div>`).join('')
  page('Where shall we start?',(text?'<p role="alert">'+text+'</p>':'')+
   '<div class="practice-tools">'+btn(here?'Continue · '+here.title:'Continue here','practice-continue')+
   (here?btn('Start this over','practice-'+current):'')+'</div>'+rows,'practice-'+(chosen||cards[0].id))
 }
 function back(){
  if(detail)return list()
  resume()
  if(first&&data.opening)opening()
  first=false
 }
 function choose(id){
  if(id==='list')return list()
  if(id==='continue')return back()
  if(id==='start'){
   dialog.querySelector('.action').disabled=true
   send('practice',{op:'start',id:chosen})
   return
  }
  const c=cards.find(c=>c.id===id)
  if(!c)return
  chosen=id;detail=true
  page(c.title,picture(c)+'<p>'+c.line+'</p><h3>Start here with everyone on the lake?</h3><p>This replaces the current game for everyone.</p>'+
   btn('Start here','practice-start','action')+btn('Back to the list','practice-list'),'practice-start')
 }
 return {list,choose,back,turn}
}
