import './ledger.css'
import {pad,cap} from './pad.js'
// Everything that can be read or looked through, on one strip along the top.
// The menu that stops the game is another thing, and a short one.
export function makeLedger(g,h){
 const bar=document.createElement('nav');bar.id='ledger';bar.hidden=true;document.body.append(bar)
 let list=[],now='',sign='',last='quests'
 const all={
  map:['Map',()=>h.map()],quests:['Quests',()=>g.quests.open()],gear:['Gear',()=>h.pack()],crafting:['Crafting',()=>h.journal('Crafting')],skills:['Skills',()=>h.journal('Skills')],
  holdings:['Outposts',()=>h.journal('Settlement')],bounties:['Bounties',()=>h.journal('Bounties')],realm:['Realm',()=>h.realm()],council:['Council',()=>h.council()],book:['Lake book',()=>h.book()]
 }
 const where=()=>g.navPaused?['map','quests','gear','skills']:g.walker||g.soar?.on?['map','quests','gear','crafting','skills','holdings','bounties','realm']:['map','quests','gear','crafting','skills','holdings','council',...(h.sailed()?['book']:[])]
 // Which leaf is the page that is open now, if it is one of these at all.
 function leaf(){
  if(g.mode!=='dialog')return ''
  const p=h.page()
  if(p==='journal')return document.getElementById('chart')?'map':{Crafting:'crafting',Skills:'skills',Settlement:'holdings',Bounties:'bounties'}[h.tab()]||''
  if(p==='lakebook')return g.walker||g.navPaused||g.soar?.on?'map':'book'
  if(p==='realm')return g.talking?'':'realm'
  return {quests:'quests',pack:'gear',council:'council'}[p]||''
 }
 function update(){
  now=leaf();const s=now+'|'+(now?where().join():'')+pad.on
  if(s===sign)return
  sign=s;bar.hidden=!now;document.body.classList.toggle('ledger-on',!!now)
  if(!now)return
  // M is for the map. The journal opens where it was left, and never on the map.
  if(now!=='map')last=now
  list=where()
  const k=(p,t)=>'<span class="turn">'+(pad.on?cap(p):'<kbd>'+t+'</kbd>')+'</span>'
  bar.innerHTML=k('LB','Q')+list.map(id=>`<button data-leaf="${id}" class="${id===now?'active':''}">${id==='holdings'&&!g.walker?'Settlement':all[id][0]}</button>`).join('')+k('RB','E')
 }
 const go=id=>{all[id][1]();g.sound.play('page',.6);update()}
 bar.addEventListener('click',e=>{const b=e.target.closest('[data-leaf]');if(b)go(b.dataset.leaf)})
 const turn=way=>{if(!now||list.length<2)return false;go(list[(list.indexOf(now)+way+list.length)%list.length]);return true}
 const letters={KeyM:'map',KeyJ:'map',KeyL:'quests',KeyI:'gear',KeyC:'crafting',KeyG:'realm'}
 return {update,turn,get on(){return !!now},open(id=last){go(where().includes(id)?id:'map')},
  key(k){
   if(!now)return false
   if(k==='KeyQ')return turn(-1)
   if(k==='KeyE')return turn(1)
   if(k==='Tab'){h.resume();return true}
   let to=letters[k];if(!to)return false
   if(k==='KeyJ'&&!g.walker&&list.includes('book'))to='book'
   if(k==='KeyG'&&list.includes('council'))to='council'
   if(k==='KeyC'&&['skills','holdings','bounties'].includes(now))to=now
   if(to===now)h.resume();else if(list.includes(to))go(to)
   return true
  }}
}
