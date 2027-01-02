import {hold,reach} from '../shared/fallen.js'
import {mates,helmOf,aboard,apart} from '../shared/crewmates.js'
import {roadThreat} from '../shared/marches.js'
import {pad,words} from './pad.js'
import './party.css'
// The people you came with: how they are, what they are at, and what to do when
// one of them is lying in the road.
const {hypot,min,max,ceil}=Math
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')
export function makeParty(g,{send,note,held,place}){
 const strip=document.createElement('div'),fallen=document.createElement('div')
 strip.id='party';fallen.id='fallen';fallen.hidden=true;fallen.setAttribute('role','status')
 document.querySelector('#hud').append(strip);document.body.append(fallen)
 fallen.innerHTML='<div class="ring"><b></b></div><h3></h3><p></p><small></small><i class="quit"><u></u></i>'
 const [ring,title,line,hint,quit]=fallen.children,last=new Map()
 let helping=null,giving=0,was='',asked=-9
 const syncHeight=()=>document.body.style.setProperty('--party',strip.offsetHeight+'px')
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(syncHeight).observe(strip)
 addEventListener('resize',syncHeight)
 const away=o=>{const a=!o.soar&&o.travel,q=g.walker;return a&&q?hypot(a.x-q.x,a.z-q.z):Infinity}
 const write=(e,t)=>{if(e.kw!==t)e.textContent=e.kw=t}
 // In a word or two, what somebody is doing just now.
 function doing(o){
  const t=g.w.time,j=o.justice,s=o.ship,q=o.travel
  if(o.air)return ['Flying · '+Math.round(o.air.y)+' m up','']
  if(o.down)return ['Down','bad']
  if(j?.until>t)return [j.boards?'In the stocks':'Arrested','bad']
  if(j?.level>0||j?.pursuit)return ['Wanted','warn']
  if(o.resting)return ['Asleep','']
  if(o.soar)return ['Seeing the sights','']
  if(o.flight)return ['Up in a balloon','']
  if(q){
   if(q.practice)return ['Practising','']
   if(o.inFight||roadThreat(g.w,q))return ['In a fight','warn']
   if(o.lifting)return ['Helping','']
   if(o.tuneEnd>t)return ['Playing the lute','']
   if(o.doing?.k==='sit')return ['Sitting down','']
   if(q.deck)return [q.deck.hull?'Over the rail':'On the galley','']
   if(q.swim)return ['In the water','']
   return [o.district&&o.district!==g.p.district?'In '+place(q,o.district):'','']
  }
  if(s?.active){if(s.hp<=0)return ['Going down','bad'];if(s.hitAt&&t-s.hitAt<12)return ['Ship hit','warn'];if(o.race)return ['Racing','']
   return [s.id===g.p.ship?.id?helmOf(g.players,s)===o.id?'At the helm':aboard(o)?'On deck':'':s.anchor?'At anchor':'Under sail','']}
  return [o.atYard?'In the shipyard':'','']
 }
 // Things that happen to a friend out of sight are worth a word.
 function watch(o){
  const j=o.justice?.until>g.w.time?o.justice.boards?'boards':'jail':'',old=last.get(o.id);last.set(o.id,j)
  if(old===undefined||old===j)return
  if(j)note(o.name+(j==='boards'?' has been put in the stocks':' has been arrested'));else if(old)note(o.name+' is free again')
 }
 function draw(){
  const list=g.clean?[]:mates(g);for(const o of list)watch(o)
  const html=list.map(o=>{const [say,cls]=doing(o),n=max(0,min(100,Math.round(o.hp)))
   return `<div class="${cls}"><b>${esc(o.name)}</b><span class="track"><i style="width:${n}%"></i></span><small>${say}</small></div>`}).join('')
  // What sits above the names is told how much room they take.
  if(html!==was){strip.innerHTML=was=html;syncHeight()}
 }
 // --- somebody down
 function near(){
  const q=g.walker;if(!q||g.p.down||g.p.hp<=0||q.swim||g.p.flight||g.p.soar||g.sitting?.busy)return null
  let best=null,d=reach
  for(const o of mates(g)){const a=o.travel;if(!o.down||!a||(a.deck?.id||0)!==(q.deck?.id||0))continue;const k=away(o);if(k<d&&Math.abs((a.y||0)-(q.y||0))<1.8){d=k;best=o}}
  return best
 }
 function help(){
  const o=near();if(!o)return false
  if(helping?.id===o.id)return true
  g.stowTool?.();helping={id:o.id,at:g.clock,pad:pad.on};send('fallen',{op:'lift',id:o.id});g.sound?.play('cloth',.6);return true
 }
 const label=o=>'Help '+esc(o.name)+' up'
 const meter=()=>{const o=helping&&g.players.find(p=>p.id===helping.id);return o?.down?`<div class="cutmeter lift"><i style="width:${(100*o.down.k).toFixed(0)}%"></i></div>`:''}
 function stop(tell=true){if(!helping)return;helping=null;if(tell)send('fallen',{op:'stop'})}
 function update(dt){
  if(!g.p||!g.w)return
  if(g.clock-asked>.25||g.clock<asked){asked=g.clock;draw()}
  if(helping){
   const o=g.players.find(p=>p.id===helping.id)
   if(!o?.down||g.p.hp<=0||g.mode!=='play')stop()
   else if(!helping.pad&&!held('KeyE')&&g.clock-helping.at>.12)stop()
   else if(g.clock-helping.at>.6&&!g.p.lifting)stop(false)
  }
  // --- and when it is you
  const d=g.p.down
  if(!!d!==!!g.wounds.down){if(d)g.wounds.fall();else g.wounds.up()}
  fallen.hidden=!d||g.clean
  document.body.classList.toggle('fallen',!!d)
  if(!d){giving=0;return}
  const left=max(0,d.until-g.w.time),by=d.by&&g.players.find(p=>p.id===d.by),near=mates(g).filter(o=>!o.down&&!o.soar&&o.hp>0).map(o=>[o,away(o)]).filter(([,k])=>k<1e4).sort((a,b)=>a[1]-b[1])[0]
  const mate=!near&&g.walker?.deck?.hull&&mates(g).find(o=>!o.down&&!o.soar&&o.hp>0&&!o.travel&&o.ship?.id===g.p.ship?.id)
  ring.style.setProperty('--k',by?d.k:left/hold);ring.classList.toggle('help',!!by);write(ring.firstChild,by?'':String(ceil(left)))
  write(title,by?by.name+' has you':'You are down')
  write(line,by?'Hold still':near?near[0].name+(near[1]<4?' is right beside you':' is '+apart(near[1])+' away'):mate?mate.name+' is aboard '+mate.ship.name+' and can climb back over':'There is nobody left to come')
  const quitting=g.mode==='play'&&held('Space');giving=quitting?giving+dt:max(0,giving-dt*3)
  write(hint,words('Hold Space to let the ferryman take you home'))
  quit.firstChild.style.width=100*min(1,giving/1.2)+'%'
  if(giving>=1.2){giving=-9;send('fallen',{op:'yield'})}
 }
 function event(m){
  if(m.id===g.p.id){if(m.op==='up'&&m.helper)note(m.helper+' pulled you up');return}
  if(m.op==='down'){note(m.name+' is down');g.sound?.play?.('bell',.5)}
  else if(m.op==='up')note(m.by===g.p.id?m.name+' is back on their feet':m.name+' is up again')
 }
 return {update,event,near,help,label,meter,stop,get helping(){return !!helping}}
}
