import {trees,attributes,rank,attr,progress,perk,points,choice,trainer,changeCost,pace,effect} from '../shared/growth.js'
import {offered} from '../shared/beginnings.js'
import {silver} from '../shared/purse.js'
import {stations,engraving} from './skillTree.js'

const art={
 oneHanded:'sword',twoHanded:'greatsword',dualWield:'both',blade:'longsword',axe:'waraxe',hammer:'maul',marksman:'bow',block:'heater',
 spellcraft:'runes',
 lightArmor:'jerkin',heavyArmor:'wardenBody',sneaking:'cloak',athletics:'hideBoots',restoration:'wand',combatMagic:'staff',
 speech:'mixedCoin',gathering:'pick',fishing:'whitefish',sailing:'yard-schooner',navigation:'lookingGlass',provisioning:'stew',survival:'deadfall',salvaging:'bar',crafting:'tools',shipwright:'yard-skiff'
}
export const image=t=>`<img alt="" draggable="false" src="/art/gear/${art[t.id]}.webp">`
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const tree=id=>trees.find(t=>t.id===id)
const ready=(p,t)=>t.perks.find(q=>q.options.length>1&&rank(p,t.id)>=q.rank&&!choice(p,t.id,q.rank))
const next=(p,t)=>t.perks.find(q=>q.rank>rank(p,t.id))
const pointLine=n=>n===1?'1 point':n+' points'
export function riseNote(m){
 const t=m.tree&&tree(m.tree),step=t?.perks.find(q=>q.rank===m.rank)
 return [t&&m.rank?t.name+' '+m.rank:'',step?.options.length>1?'Choose a perk':step?.options[0]?.name,m.level?'Level '+m.level+' · '+pointLine(pace.points):''].filter(Boolean).join('  ·  ')
}
function meter({need,xp},full){
 return `<div class="sk-xp" data-xp="${xp}"><i style="--xp:${need?100*xp/need:100}%"></i>${need?xp+' / '+need+' XP':full}</div>`
}
function index(p,t){
 let group=''
 return `<header><h2><img src="/seal.svg" alt="">Level ${progress(p).rank}</h2>${meter(progress(p),'Highest level')}</header>
 <div class="sk-list">${trees.map(o=>{
  let title=''
  if(o.group!==group){group=o.group;title='<h3>'+group+'</h3>'}
  return title+`<button data-skill="${o.id}" aria-pressed="${o===t}">${image(o)}<span>${o.name}</span>${ready(p,o)?'<em aria-label="Choose a perk" title="Choose a perk">◆</em>':''}<b>${rank(p,o.id)}</b></button>`
 }).join('')}</div>`
}
function stats(p,w){
 const n=points(p)
 // Whoever has not yet said who they were finds it here, marked.
 return `<header><h2>Attributes</h2>${offered(p,w)&&!n?'<button data-before><i>◆</i>Before all this · choose</button>':'<span>'+(n?pointLine(n)+' to spend':'Gain '+pointLine(pace.points)+' each level')+'</span>'+(offered(p,w)?'<button data-before><i>◆</i>Before all this · choose</button>':'')}</header>
 <div class="sk-stats">${attributes.map(a=>{
  const v=attr(p,a.id)
  return `<button data-stat="${a.id}"><b>${v}</b><span>${a.name}<small>${esc(effect(a.id,v))}</small></span>${n&&v<pace.limit?'<i>+</i>':''}</button>`
 }).join('')}</div>`
}
export function canopy(p,t){
 const rows=stations(t),up=next(p,t),r=progress(p,t.id)
 for(const o of rows.flat())o.lit=perk(p,o.id)
 const nodes=rows.flat().map(o=>{
  const state=o.lit?'learnt':r.rank<o.rank?'locked':choice(p,t.id,o.rank)?'other':'ready'
  return `<button class="${state} ${o.side}${rows[o.i].length===2?' fork':''}" data-perk="${o.id}" style="left:${o.x/10}%;top:${o.y/8}%"><b>${o.rank}</b><span>${esc(o.name)}</span></button>`
 }).join('')
 return `<header>${image(t)}<div><h2>${t.name} <b>${r.rank}</b></h2>${meter(r,'Highest rank')}</div></header>
 <div class="sk-next">${up?'Next at rank '+up.rank+'  ·  '+up.options.map(o=>esc(o.name)).join(' or '):'Highest rank'}</div>
 <div class="sk-canopy">${engraving(rows)}${nodes}</div>`
}
// Only the currently available action can be confirmed. Re-read the trainer,
// balance and choice on every press, including after the sheet has refreshed.
export function detail(p,t,id,stat){
 if(stat){
  const a=attributes.find(q=>q.id===stat),v=attr(p,stat),full=v>=pace.limit
  return {name:a.name+' '+v,text:a.about+'. Now: '+effect(stat,v)+'.'+(full?'':' One more: '+effect(stat,v+1)+'.'),state:full?'Highest value':points(p)?'Spend one point':'No points left',
   ...(!full&&points(p)>0&&{label:'Raise to '+(v+1),action:{op:'attribute',key:stat}})}
 }
 const row=t.perks.find(q=>q.options.some(o=>o.id===id))
 const {name,text}=row.options.find(o=>o.id===id),d={name,text}
 const selected=choice(p,t.id,row.rank)
 if(perk(p,id))return {...d,state:'Learned  ·  Rank '+row.rank}
 if(rank(p,t.id)<row.rank)return {...d,state:'Needs rank '+row.rank+(row.options.length>1?'  ·  Choose one':'')}
 if(!selected)return {...d,state:'Rank '+row.rank+'  ·  Choose one',label:'Choose perk',action:{op:'choose',id}}
 const inn=trainer(p),price=changeCost+' silver',old=row.options.find(o=>o.id===selected).name
 if(!inn)return {...d,state:'Visit an innkeeper to change for '+price}
 if(silver(p.gold)<changeCost)return {...d,state:'You need '+price+' to change'}
 return {...d,state:'Replace '+old+'  ·  '+inn,label:'Pay '+price,action:{op:'change',id}}
}
export function makeSkillBook(g,send,before){
 let root,t=trees[0],id='',stat='',sign='',review=false
 const find=s=>root.querySelector(s)
 const skill=()=>find('[data-skill="'+t.id+'"]')
 const node=()=>find('[data-perk="'+id+'"]')
 const attribute=()=>find('[data-stat="'+stat+'"]')
 const chosen=()=>attribute()||node()||skill()
 // Experience keeps coming in while a ship is under way. Refresh the two
 // bars alone unless a rank or a decision has actually changed.
 const stamp=()=>{
  const p=g.p
  return JSON.stringify([progress(p).rank,trees.map(o=>rank(p,o.id)),p.growth.spent,p.growth.choices,trainer(p),p.gold,offered(p,g.w)])
 }
 const initial=()=>{
  const row=ready(g.p,t)||next(g.p,t)||t.perks.at(-1)
  return row.options[0].id
 }
 function read(){
  const d=detail(g.p,t,id,stat)
  const here=chosen()
  for(const el of root.querySelectorAll('[data-perk],[data-stat]'))el.setAttribute('aria-pressed',String(el===here))
  find('footer').innerHTML=`<div><h3>${esc(d.name)}</h3><strong>${esc(d.state)}</strong><p>${esc(d.text)}</p></div>`+
   (d.action?`<button data-spend>${d.label}</button>`:'')
 }
 function show(){
  const old=find('.sk-list')?.scrollTop||0,top=find('.sk-stats')?.scrollTop||0
  sign=stamp();review=false
  root.innerHTML=`<aside>${index(g.p,t)}</aside><article>${canopy(g.p,t)}<footer aria-live="polite"></footer></article><aside>${stats(g.p,g.w)}</aside>`
  find('.sk-list').scrollTop=old;find('.sk-stats').scrollTop=top
  read()
 }
 function focus(el){
  el?.focus({preventScroll:true})
  el?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function select(el){
  const {skill:k,stat:a,perk:o}=el.dataset
  if(!k&&!a&&!o)return
  review=false
  if(k&&k!==t.id){
   skill().setAttribute('aria-pressed','false')
   t=tree(k);el.setAttribute('aria-pressed','true')
   find('article').innerHTML=canopy(g.p,t)+'<footer aria-live="polite"></footer>'
  }
  stat=a||''
  if(k)id=initial()
  if(o)id=o
  read()
 }
 function click(e){
  const el=e.target.closest('button')
  if(!el)return
  if(el.hasAttribute('data-before'))return before()
  if(el.hasAttribute('data-spend')){
   const d=detail(g.p,t,id,stat)
   if(d?.action&&stamp()===sign){
    send('growth',d.action)
    g.sound.play('page',.5)
   }
   review=false;focus(chosen())
  }else{
   if(document.activeElement!==el)focus(el)
   if(el.dataset.skill)focus(node())
   else if(find('[data-spend]')){review=true;focus(find('[data-spend]'))}
  }
 }
 function open(box){
  root=box;stat='';id=initial()
  root.onclick=click
  root.addEventListener('focusin',e=>select(e.target))
  show();focus(skill())
 }
 function refresh(){
  if(stamp()===sign){
   for(const [slot,key] of [['aside .sk-xp',undefined],['article .sk-xp',t.id]]){
    const el=find(slot),r=progress(g.p,key)
    if(r.need&&el.dataset.xp!==String(r.xp))el.outerHTML=meter(r)
   }
   return
  }
  const was=document.activeElement
  const active=root.contains(was)
  show()
  if(active)focus(was.dataset.skill?skill():chosen())
 }
 function back(){
  if(!review)return false
  review=false;focus(chosen());return true
 }
 function move(x,y){
  if(review)back()
  const el=document.activeElement,at=el?.dataset||{}
  const shift=(list,by)=>list[Math.max(0,Math.min(list.length-1,list.indexOf(el)+by))]
  const top=find('[data-before]')
  if(at.before!=null)focus(y>0?find('[data-stat]'):x<0?node()||skill():el)
  else if(at.stat&&y<0&&top&&el===find('[data-stat]'))focus(top)
  else if(at.stat)focus(x<0?node()||skill():shift([...root.querySelectorAll('[data-stat]')],y))
  else if(at.perk){
   const rows=t.perks,i=rows.findIndex(r=>r.options.some(o=>o.id===id)),j=rows[i].options.findIndex(o=>o.id===id)
   const to=x?rows[i].options[j+x]:rows[i-y]?.options[0]
   if(to)focus(find('[data-perk="'+to.id+'"]'))
   else if(x)focus(x<0?skill():find('[data-stat]'))
  }else if(at.skill)focus(x>0?node()||find('[data-stat]'):shift([...root.querySelectorAll('[data-skill]')],y))
  else focus(skill())
  return true
 }
 function key(e){
  const k=e.code
  if(k==='Enter'||k==='Space'||k==='NumpadEnter'){
   if(!e.repeat)(root.contains(document.activeElement)?document.activeElement:skill()).click()
   return true
  }
  if(k.startsWith('Arrow'))return move((k==='ArrowRight')-(k==='ArrowLeft'),(k==='ArrowDown')-(k==='ArrowUp'))
  return false
 }
 return {open,refresh,move,key,back}
}
