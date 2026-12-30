import {amounts,testingItems} from '../shared/testing.js'
import {BEST,grades} from '../shared/armour.js'
import {icon} from './icons.js'
import {picture} from './pocket.js'
import {pad} from './pad.js'
import './testing.css'

const vehicles={
 car:'M4 21V13H14L19 7H29V18H36V10H39V21H36M10 21H28M17 13H27V9H20ZM11 22a4 4 0 1 1-8 0a4 4 0 1 1 8 0M36 22a4 4 0 1 1-8 0a4 4 0 1 1 8 0',
 horse:'M9 26L11 16L8 9L12 12L19 5H29L32 2L33 8L39 13L36 16L29 13L26 17L29 26M25 26L21 18H16L13 26M11 13Q1 10 3 22L7 16',
 buggy:'M2 23H12L18 15H34L36 21H30M17 15L15 7H19L23 15M31 7H13L16 3H30ZM26 15L29 7M30 22a5 5 0 1 1-10 0a5 5 0 1 1 10 0',
 carriage:'M3 19V7L6 3H28L31 7V14H38V20H36M7 22a4 4 0 1 1 8 0a4 4 0 1 1-8 0M27 22a4 4 0 1 1 8 0a4 4 0 1 1-8 0M15 21H27M8 8H15V14H8ZM19 8H26V14H19Z'
}
const art=k=>vehicles[k]?'<svg viewBox="0 0 42 30"><path d="'+vehicles[k]+'"/></svg>':k==='hp'?icon(k):picture(k)
const rows=[...testingItems.values()],groups=['All',...new Set(rows.map(o=>o.group))]
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const index=rows.map(o=>[o,normal(o.key+' '+o.name+' '+o.group+' '+(o.hint||''))])
const size=20
export function openTesting(g,{modal,send,resume}){
 if(!g.p?.god)return
 let group='All',page=0,recent=[]
 try{recent=JSON.parse(localStorage.kwTesting||'[]').filter(id=>testingItems.has(id)).slice(0,8)}catch{}
 const choices=new Map()
 const tool=(id,name)=>'<button data-test-action="'+id+'">'+name+'</button>'
 modal('Testing',`<section id="testing">
  <header><input type="search" placeholder="Find an item or action" aria-label="Search testing" maxlength="72">${tool('undo','Undo last')}${tool('clear','Clear what I put here')}</header>
  <div class="ts-main"><aside>${groups.map(k=>'<button data-test-group="'+k+'">'+k+'</button>').join('')}</aside>
   <section><header><strong></strong><span></span></header><div class="ts-list"></div></section>
  </div>
  <footer>${pad.on?'':'Enter chooses the first result'}<div></div></footer>
 </section>`,'God mode',true)
 const root=document.getElementById('testing'),input=root.querySelector('input'),list=root.querySelector('.ts-list'),nav=root.querySelector('footer div')
 root.parentNode.classList.add('testing-page')
 function option(o){
  if(!choices.has(o.id))choices.set(o.id,{n:1,grade:1,wear:!!o.pieces})
  return choices.get(o.id)
 }
 function controls(o){
  const {n,grade,wear}=option(o)
  return (o.stack?tool('amount','× '+n):'')+(o.graded?tool('grade',grades[grade]||'Standard'):'')+(o.pieces?tool('wear',wear?'Wear':'Pack'):'')
 }
 function draw(){
  const q=normal(input.value.trim()),terms=q.split(/\s+/)
  const order=o=>{const i=recent.indexOf(o.id);return i>=0?i:recent.length}
  const items=index.filter(([o,s])=>q?terms.every(t=>s.includes(t)):group==='All'||o.group===group).map(([o])=>o)
  const rank=o=>q&&[o.key,normal(o.name)].includes(q)?-1:order(o)
  if(q||group==='All')items.sort((a,b)=>rank(a)-rank(b))
  const start=page*size,visible=items.slice(start,start+size)
  for(const b of root.querySelectorAll('[data-test-group]'))b.setAttribute('aria-pressed',String(!q&&b.dataset.testGroup===group))
  root.querySelector('strong').textContent=q?'Search results':group==='All'&&recent.length?'Recently used first':group
  root.querySelector('.ts-main header span').textContent=items.length?start+1+'–'+(start+visible.length)+' of '+items.length:''
  list.innerHTML=visible.map((o,i)=>`<div data-test-row="${o.id}"><button data-give="${o.id}" ${i?'':'autofocus'}>${art(o.art)}<span>${o.name}<small>${o.hint||o.group}</small></span></button><div>${controls(o)}</div></div>`).join('')||'<p>No matches. Try a shorter name.</p>'
  list.scrollTop=0
  nav.innerHTML=(page?tool('prev','Previous'):'')+(start+size<items.length?tool('next','Next'):'')
 }
 function give(id){
  const o=testingItems.get(id)
  if(!o)return
  if(o.op==='vehicle')import('./rides.js').then(m=>m.requestRide(o.key))
  send('testing',{id,...option(o)})
  recent=[id,...recent.filter(k=>k!==id)].slice(0,8)
  try{localStorage.kwTesting=JSON.stringify(recent)}catch{}
 }
 root.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const {testAction:k,give:id,testGroup:cat}=b.dataset
  if(id)return give(id)
  if(k==='undo'||k==='clear')return send('testing',{id:k})
  if(cat||k==='prev'||k==='next'){
   if(cat){group=cat;input.value='';page=0}
   else page+=k==='next'?1:-1
   draw()
   if(!cat)list.querySelector('button')?.focus()
   return
  }
  const row=b.closest('[data-test-row]'),o=testingItems.get(row.dataset.testRow),c=option(o)
  if(k==='amount')c.n=amounts[(amounts.indexOf(c.n)+1)%amounts.length]
  if(k==='grade')c.grade=c.grade%BEST+1
  if(k==='wear')c.wear=!c.wear
  row.lastElementChild.innerHTML=controls(o)
  if(pad.on)row.querySelector('[data-test-action="'+k+'"]').focus()
 }
 input.oninput=()=>{page=0;draw()}
 input.onkeydown=e=>{
  if(e.key==='Tab'){e.preventDefault();resume()}
  if(e.key==='Enter'||e.key==='ArrowDown'){
   e.preventDefault()
   const top=list.querySelector('[data-give]')
   if(e.key==='Enter'){if(!e.repeat)top?.click()}
   else top?.focus()
  }
 }
 draw()
 if(!pad.on)input.focus()
}
