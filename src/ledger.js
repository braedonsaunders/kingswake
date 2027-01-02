import './ledger.css'
import {pad,cap} from './pad.js'
// Everything that can be read or looked through, on one strip along the top.
// The menu that stops the game is another thing, and a short one.
export function makeLedger(g,h){
 const bar=document.createElement('nav');bar.id='ledger';bar.setAttribute('aria-label','Game pages');bar.hidden=true;document.body.append(bar)
 let list=[],now='',sign='',last='quests'
 const all={
  map:['Map',()=>h.map()],quests:['Quests',()=>g.quests.open()],gear:['Inventory',()=>h.pack()],crafting:['Crafting',()=>h.journal('Crafting')],skills:['Skills',()=>h.journal('Skills')],
  holdings:['Outposts',()=>h.journal('Settlement')],bounties:['Bounties',()=>h.journal('Bounties')],standing:['Standing',()=>h.standing()],testing:['Testing',()=>h.testing()]
 }
 const where=()=>Object.keys(all).filter(k=>k!=='testing'||g.p?.god)
 // Which leaf is the page that is open now, if it is one of these at all.
 function leaf(){
  if(g.mode!=='dialog')return ''
  const p=h.page()
  if(p==='journal')return {Crafting:'crafting',Skills:'skills',Settlement:'holdings',Bounties:'bounties'}[h.tab()]||''
  if(p==='lakebook')return 'map'
  if(p==='standing')return g.talking?'':'standing'
  return {quests:'quests',pack:'gear',testing:'testing'}[p]||''
 }
 function update(){
  if(leaf()==='testing'&&!g.p?.god)h.resume()
  now=leaf();const due=now?h.marked?.()||'':''
  const s=now+'|'+(now?where().join():'')+pad.on+due
  if(s===sign)return
  sign=s;bar.hidden=!now;document.body.dataset.leaf=now;document.body.classList.toggle('ledger-on',!!now)
  if(!now)return
  // M is for the map. The journal opens where it was left, and never on the map.
  if(now!=='map')last=now
  list=where()
  const k=(p,t)=>'<span class="turn">'+(pad.on?cap(p):'<kbd>'+t+'</kbd>')+'</span>'
  bar.innerHTML=k('LB','Q')+list.map(id=>`<button data-leaf="${id}" aria-current="${id===now?'page':'false'}" class="${id===now?'active':''}">${all[id][0]}${id===due?'<i class="due" aria-label="Something is waiting">◆</i>':''}</button>`).join('')+k('RB','E')+`<button data-exit aria-label="Close" title="Close">${pad.on?cap('B'):'×'}</button>`
 }
 const go=id=>{if(!where().includes(id))return;all[id][1]();g.sound.play('page',.6);update()}
 bar.addEventListener('click',e=>{if(e.target.closest('[data-exit]'))return h.resume();const b=e.target.closest('[data-leaf]');if(b)go(b.dataset.leaf)})
 const turn=way=>{if(!now||list.length<2)return false;go(list[(list.indexOf(now)+way+list.length)%list.length]);return true}
 const letters={KeyM:'map',KeyJ:'map',KeyL:'quests',KeyI:'gear',KeyC:'crafting',KeyG:'standing'}
 return {update,turn,get lastPage(){return all[where().includes(last)?last:'gear'][0]},get on(){return !!now},open(id=last){go(where().includes(id)?id:'gear')},
  key(k){
   if(!now)return false
   if(k==='KeyQ')return turn(-1)
   if(k==='KeyE')return turn(1)
   if(k==='Tab'){h.resume();return true}
   let to=letters[k];if(!to)return false
   if(k==='KeyC'&&['skills','holdings','bounties'].includes(now))to=now
   if(to===now)h.resume();else if(list.includes(to))go(to)
   return true
  }}
}
