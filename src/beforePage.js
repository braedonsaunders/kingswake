// The one page of who a person was: ten attributes on the left, the book of
// skills on the right, three answers ready made and a last look before it
// counts. It can be shut; nothing is given until it is answered.
import {trees,attributes,attr,rank,effect,opening,pace} from '../shared/growth.js'
import {about,suggestions,offered,nearCut,question} from '../shared/beginnings.js'
import {bayLesson} from '../shared/start.js'
import {image,esc} from './skillBook.js'
import './beforePage.css'

const columns=[['Fighting'],['Armour and movement','Magic'],['World']]
const first=t=>t.perks[0].options[0]
const left=give=>opening.points-Object.values(give).reduce((n,v)=>n+v,0)

// Nothing here but the choosing itself, so it can be tried without a screen.
export function draft(){
 const d={give:{},majors:[]}
 return Object.assign(d,{
  left:()=>left(d.give),
  ready:()=>left(d.give)===0&&d.majors.length===opening.majors,
  more(p,key){
   const n=d.give[key]||0
   if(!left(d.give)||n>=opening.most||attr(p,key)+n>=pace.limit)return false
   d.give[key]=n+1;return true
  },
  less(key){if(!d.give[key])return false;d.give[key]--;return true},
  pick(id){
   const i=d.majors.indexOf(id)
   if(i>=0)d.majors.splice(i,1)
   else if(d.majors.length<opening.majors)d.majors.push(id)
   else return false
   return true
  },
  take(s){d.give={...s.give};d.majors=[...s.majors]},
  wants(){
   const n=left(d.give),m=opening.majors-d.majors.length
   return [n?'Give '+n+' more '+(n===1?'point':'points'):'',m?'Choose '+m+' more '+(m===1?'skill':'skills'):''].filter(Boolean).join('  ·  ')
  }
 })
}

function choosing(p){
 const rows=attributes.map(a=>`<div class="bf-row" data-row="${a.id}">
  <span><strong>${a.name}</strong><small></small></span>
  <button data-less="${a.id}" aria-label="Less ${a.name}">−</button><b></b><button data-more="${a.id}" aria-label="More ${a.name}">+</button></div>`).join('')
 const book=columns.map(groups=>`<div>${groups.map(g=>'<h5>'+g+'</h5>'+trees.filter(t=>t.group===g).map(t=>
  `<button data-tree="${t.id}" aria-pressed="false">${image(t)}<span><strong>${t.name}</strong><small>${esc(about[t.id]||'')}</small></span>${rank(p,t.id)>=opening.rank?'<em>rank '+rank(p,t.id)+'</em>':'<em></em>'}</button>`).join('')).join('')}</div>`).join('')
 return `<header>
  <div><h3>Before all this</h3><p>${question}</p></div>
  <nav><span>Ready answers, yours to change</span>${suggestions.map(s=>`<button data-ready="${s.id}">${s.name}</button>`).join('')}</nav>
 </header>
 <section class="bf-attrs"><h4>What you are made of<b data-left></b></h4>${rows}</section>
 <section class="bf-trees"><h4>What your hands already know<b data-picked></b></h4><div>${book}</div></section>
 <footer><div aria-live="polite"></div><button data-check></button></footer>`
}
function checking(p,d){
 const stats=attributes.map(a=>{const v=attr(p,a.id)+(d.give[a.id]||0);return `<li${d.give[a.id]?' class="up"':''}><b>${v}</b><span><strong>${a.name}</strong><small>${effect(a.id,v)}</small></span></li>`}).join('')
 const majors=trees.filter(t=>d.majors.includes(t.id)).map(t=>`<li>${image(t)}<span><strong>${t.name}</strong><small>${rank(p,t.id)>=opening.rank?'Already rank '+rank(p,t.id):'Rank '+opening.rank+'  ·  '+esc(first(t).name)}</small></span></li>`).join('')
 return `<div class="bf-check">
  <h3>Is this who you were?</h3>
  <div><ul class="bf-made">${stats}</ul><ul class="bf-known">${majors}</ul></div>
  <p>It is asked once and cannot be given again.</p>
  <nav><button data-back>Change something</button><button data-done>Yes, that was me</button></nav>
 </div>`
}

// Straight ahead first, then whatever is nearest that way.
function toward(list,from,x,y){
 const f=from.getBoundingClientRect();let best,score=1e9
 for(const el of list){
  const r=el.getBoundingClientRect()
  const ahead=x?x*(r.x+r.width/2-f.x-f.width/2):y*(r.y+r.height/2-f.y-f.height/2)
  if(el===from||ahead<4)continue
  const off=x?Math.abs(r.y+r.height/2-f.y-f.height/2):Math.max(0,r.left-f.right,f.left-r.right)
  const s=ahead+off*(x?3:2.4)
  if(s<score){score=s;best=el}
 }
 return best
}

export function makeBefore(g,{send,note,modal,resume,began}){
 let root,d=draft(),whose,checked=false,asking=0,sent=0
 const find=s=>root.querySelector(s)
 const mark=key=>{
  if(g.p.growth.before?.[key])return
  ;(g.p.growth.before??={})[key]=true
  send('growth',{op:'before',mark:key})
 }
 const focus=el=>{el?.focus({preventScroll:true});el?.scrollIntoView({block:'nearest'})}
 function detail(el){
  const box=find('footer>div');if(!box)return
  const key=el?.dataset.more||el?.dataset.less,id=el?.dataset.tree,s=suggestions.find(s=>s.id===el?.dataset.ready)
  if(key){
   const a=attributes.find(a=>a.id===key),v=attr(g.p,key)+(d.give[key]||0)
   box.innerHTML=`<h5>${a.name} ${v}</h5><p>${a.about}. Now: ${effect(key,v)}.${v<pace.limit?' One more: '+effect(key,v+1)+'.':''}</p>`
  }else if(id){
   const t=trees.find(t=>t.id===id),q=first(t),had=rank(g.p,id)
   box.innerHTML=`<h5>${t.name}</h5><p>${had>=opening.rank?'You are already rank '+had+' in it.':'Starts at rank '+opening.rank+' with '+esc(q.name)+': '+esc(q.text)}</p>`
  }else if(s){
   box.innerHTML=`<h5>${s.name}</h5><p>Fills all fifteen points and ten skills. Change any of them after.</p>`
  }else box.innerHTML=`<h5>Fifteen points and ten skills</h5><p>A skill you choose starts at rank ${opening.rank}, with its first lesson learned. It earns no level and changes nothing about how fast you learn.</p>`
 }
 function read(){
  for(const a of attributes){
   const row=find(`[data-row="${a.id}"]`),n=d.give[a.id]||0,v=attr(g.p,a.id)+n
   row.classList.toggle('up',!!n)
   row.querySelector('b').textContent=v
   row.querySelector('small').textContent=effect(a.id,v)
   row.querySelector('[data-less]').setAttribute('aria-disabled',String(!n))
   row.querySelector('[data-more]').setAttribute('aria-disabled',String(!d.left()||n>=opening.most||v>=pace.limit))
  }
  for(const el of root.querySelectorAll('[data-tree]')){
   const on=d.majors.includes(el.dataset.tree)
   el.setAttribute('aria-pressed',String(on))
   el.setAttribute('aria-disabled',String(!on&&d.majors.length>=opening.majors))
  }
  find('[data-left]').textContent=d.left()?d.left()+' to give':'All '+opening.points+' given'
  find('[data-picked]').textContent=d.majors.length+' of '+opening.majors
  const go=find('[data-check]')
  go.setAttribute('aria-disabled',String(!d.ready()))
  go.textContent=d.ready()?'Look it over':d.wants()
 }
 function draw(){
  checked=false
  root.innerHTML=choosing(g.p);read();detail()
 }
 function check(){
  checked=true
  root.innerHTML=checking(g.p,d);focus(find('[data-back]'))
 }
 function click(e){
  const el=e.target.closest('button');if(!el)return
  const a=el.dataset
  if(a.done!=null){
   if(Date.now()-sent<1000)return
   sent=Date.now()
   send('growth',{op:'begin',majors:d.majors,give:d.give})
   g.sound.play('page',.7);resume();note('That is who you were  ·  Skills shows what it gave')
   return
  }
  if(a.back!=null){draw();focus(find('[data-check]'));return}
  if(a.check!=null){if(d.ready())check();return}
  if(a.more)d.more(g.p,a.more)
  else if(a.less)d.less(a.less)
  else if(a.tree){if(!d.pick(a.tree)){find('footer>div').innerHTML='<h5>Ten are chosen</h5><p>Take one back before choosing another.</p>';return}}
  else if(a.ready)d.take(suggestions.find(s=>s.id===a.ready))
  else return
  if(document.activeElement!==el)focus(el)
  read();detail(el);g.sound.play('page',.25)
 }
 function open(){
  if(!offered(g.p,g.w))return false
  if(whose!==g.p.id){d=draft();whose=g.p.id}
  began()
  modal('Before all this','<section id="before"></section>','',true)
  root=document.getElementById('before')
  root.onclick=click
  root.addEventListener('focusin',e=>detail(e.target.closest('button')))
  root.addEventListener('pointerover',e=>{const el=e.target.closest('[data-tree],[data-more],[data-less],[data-ready]');if(el)detail(el)})
  draw();focus(find('[data-ready]'))
  mark('seen')
  return true
 }
 // From the last look back to the page; from the page, shut the book.
 function back(){
  if(!checked)return false
  draw();focus(find('[data-check]'));return true
 }
 function move(x,y){
  const el=document.activeElement,list=[...root.querySelectorAll('button')]
  if(!list.includes(el))focus(list[0])
  else focus(toward(list,el,x,y))
  return true
 }
 function key(e){
  if(!e.code.startsWith('Arrow'))return false
  return move((e.code==='ArrowRight')-(e.code==='ArrowLeft'),(e.code==='ArrowDown')-(e.code==='ArrowUp'))
 }
 // Annis asks once her lesson is over, while they are still standing by her.
 function lessonEnded(){
  if(!offered(g.p,g.w)||g.p.growth.before?.asked||!g.walker||!bayLesson(g.p,g.walker))return
  clearTimeout(asking)
  let tries=10
  const ask=()=>{
   if(!offered(g.p,g.w)||g.p.growth.before?.asked)return
   if(g.mode!=='play'||g.p.practice){if(--tries)asking=setTimeout(ask,1500);return}
   mark('asked')
   g.converse({id:'shanty-bay'},{id:'annis',talk:{name:'Annis Holt',nodes:{first:{text:question,
    choices:[{say:'Let me think.',begin:true},{say:'Ask me later.'}]}}},pick(c){if(c.begin)open();else resume();return true}},'first')
  }
  asking=setTimeout(ask,2200)
 }
 // Nobody passes the Cut without having seen it.
 function watch(){
  if(g.mode!=='play'||!g.walker||!g.p?.growth||g.p.growth.before?.cut||!offered(g.p,g.w)||!nearCut(g.p,g.walker))return
  if(open())mark('cut')
 }
 return {open,back,move,key,lessonEnded,watch}
}
