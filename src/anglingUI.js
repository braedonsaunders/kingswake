import {lureSkill} from '../shared/angling.js'
import {clamp,feeding,kg,lures,ranks,species,yieldFor,kept,cupLength,sunlight} from '../shared/angling.js'
import {plate} from './anglingArt.js'
import {fishingView} from './anglingView.js'

const key=(k,label)=>'<span class="fish-input"><kbd>'+k+'</kbd> '+label+'</span>'
const pretty=txt=>String(txt).replace(/[<>&]/g,'')
const timer=s=>Math.floor(s/60)+'∶'+String(Math.floor(s%60)).padStart(2,'0')
const rule='<div class="fish-rule"><i></i></div>'
const etch='<path d="M13 61 Q31 53 49 61 T85 61 M20 68 Q32 62 45 68 T73 68" stroke="#91ceca" opacity=".82" fill="none"/>'
const eye='<circle cx="31" cy="30" r="4" fill="#f9e8b8"/><circle cx="31" cy="30" r="2" fill="#161a1d"/>'
const hook='<path d="M69 33 Q87 53 62 50 L57 44 L64 47 M73 43 L81 37" stroke="#ffebb8" fill="none" stroke-linejoin="round"/>'
export const tackle=[
 '<path d="M41 9v32a11 11 0 1 1-22 0l5 4" stroke="#ffdfad" fill="none"/><path d="M25 31 Q13 18 32 18 C66 19 20 44 54 45 S63 28 80 36" stroke="#813428" stroke-width="9" fill="none"/><path d="M25 30 Q13 17 32 17 C66 18 20 43 54 44 S63 27 80 35" stroke="#ffac85" stroke-dasharray="2 1" stroke-width="6.5" fill="none"/>',
 '<path d="M16 32Q32 15 65 30L79 21 76 33 80 41 65 35Q32 49 16 32" fill="#92c2bf" stroke="#eee3c1"/><path d="M17 32Q24 27 65 33Q35 44 17 32" fill="#ecdeb6"/>'+eye+hook,
 '<path d="M19 31 Q25 16 56 19 C88 21 66 49 46 42 Q25 37 19 31" fill="#be622b" stroke="#ffdd88"/><path d="M26 30 Q56 13 67 25 Q60 22 26 30" fill="#ffdf95"/><path d="M45 39 L58 20" stroke-width="9" stroke="#fff0cb"/>'+hook,
 '<path d="M42 29 L78 19 L63 32 L83 42 L51 38 L40 32Z" fill="#669a77" stroke="#94e0ac"/><path d="M38 32l38-10m-34 9 38 9m-42-9 29 2" stroke="#e4f7b7"/><circle cx="33" cy="31" r="12" fill="#9dd87e" stroke="#e9ffc4"/>'+eye+hook
].map(a=>'<svg class="fish-lure" viewBox="0 0 96 79" stroke-width="1.6" aria-hidden="true">'+a+etch+'</svg>')
function meter(m){
 const phase=m.phase,f=m.f
 const action=m.pad?'RT':'Space',press=m.pad?'RT':'Click'
 if(phase==='ready'||phase==='wind'){
  if(!m.point)return ['Find open water','Turn with '+(m.pad?'right stick':'A / D or mouse'),'']
  const cast=phase==='wind'
  return [cast?'Release in gold':m.point.ice?'Lower the line':'Hold to cast',cast?(m.point.ice?'Lower the bait gently':'A quiet landing draws larger fish'):(m.pad?key('RT','hold'):key('Click','or Space'))+'<span>Release in gold</span>','<div class="fish-meter cast"><i></i><b></b></div>']
 }
 if(phase==='flight')return [m.point?.ice?'Lowering bait…':'Casting…','Watch the float','']
 if(phase==='wait'){
  if(f.tug!=null)return [f.worked?'Good drift':'Line out',f.worked?'Better trophy chance · watch the float':'Let it settle · watch the float','']
  if(!f.tugAt||m.time>f.tugAt+.92)return ['Line out','Watch for the float to sink','']
  // The interpolated clock can lead the server by one tick. Only signal a
  // playable lift once a snapshot confirms the gold window has opened.
  const ready=m.tick>=f.tugAt
  return [ready?lures[m.lure].action:'Let it sink',key(m.pad?'A':'E',ready?'now · tempt a trophy':'in gold · optional')+'<span>Wait to strike</span>','<div class="fish-meter sink"><i></i><b></b></div>']
 }
 if(phase==='nibble')return ['A nibble','Wait for the float to sink…','']
 if(phase==='bite')return ['Set the hook!',key(press,'strike now')+(m.pad?'':key(action,'strike')),'<div class="fish-count"></div>']
 if(phase==='fight'){
  const text=f.tension>.78?'Ease off!':f.tension<.24?'Reel in!':f.run?'Running '+(f.side>0?'right':'left'):species[f.id].name
  const dir=m.pad?'LS':f.side>0?'A':'D'
  return [text,key(press,'reel')+key(dir,'lean '+(f.side>0?'left':'right'))+'<span>Release to ease</span>',
   '<div class="fish-meter tension"><i></i><b></b></div><div class="fish-scale"><span>Slack</span><strong>Line tension</strong><span>Snap</span></div><div class="fish-vigor"><i></i></div>']
 }
 if(phase==='net')return ['Lift the net!',key(m.pad?'A':'E','land your catch'),'<div class="fish-count"></div>']
 if(phase==='lift')return [species[m.bookData.catch.id].name,'In the net','']
 return ['Fish away',m.reason||'Hold to cast again','']
}
const latin=s=>'<div class="fish-latin">'+(s.also?s.also+' &nbsp;·&nbsp; ':'')+'<i>'+s.latin+'</i></div>'
// When it feeds, how far down, what it takes, and how long it grows here.
const habits=s=>({low:'Dawn and dusk',day:'Daylight',night:'After dark'})[s.light]+' &nbsp;·&nbsp; about '+(s.depth<2?s.depth.toFixed(1):Math.round(s.depth))+' m down &nbsp;·&nbsp; '+lures.filter((l,i)=>s.bait[i]>=.55).map(l=>l.name.toLowerCase()).join(', ')+'<br>'+s.min+' to '+s.max+' cm'+(s.inland?' &nbsp;·&nbsp; creeks and inland lakes, not the big water':'')
function ranking(board,score){
 return board.length?board.map((f,i)=>'<li><em>'+(i+1)+'</em><div>'+pretty(f.name)+'<small>'+species[f.id].name+' · '+f.place+'</small></div><strong>'+(score?f.points+' pts':kg(f.g))+'</strong></li>').join(''):'<li class="fish-empty">Land the first fish to claim a place.</li>'
}
function journal(m,w){
 const {bookData:b,page,pad}=m,{hall,records,cup,champion}=w.fishery
 const tabs=['Silver Creel','Field guide','Tackle']
 let body=''
 if(!page)body='<section><div class="fish-label">All time · biggest catch</div><ol>'+ranking(hall)+'</ol></section>'+
  '<section><div class="fish-label">This round · '+timer(cupLength-w.time%cupLength)+' left</div><ol>'+ranking(cup.board,true)+'</ol><p>Your best fish counts. Weight is scored against the size of a trophy of its species. Beat a friend in five minutes to win the Creel.</p>'+(champion?'<p>Last winner · '+pretty(champion.name)+' · '+champion.points+' pts</p>':'')+'</section>'
 if(page===1){
  const [id,s]=Object.entries(species)[m.selected],best=b.best[id],record=records[id]
  body='<section class="fish-species">'+Object.entries(species).map(([k,x],i)=>'<div class="'+(i===m.selected?'chosen':'')+'">'+x.name+'<strong>'+(b.best[k]?kg(b.best[k].g):'—')+'</strong></div>').join('')+'</section>'+
   '<section><div class="fish-label">Folio '+(m.selected+1)+' / '+Object.keys(species).length+' · '+Object.keys(b.best).length+' discovered</div><h3>'+s.name+'</h3>'+latin(s)+'<div class="fish-plate" data-fish="'+id+'"></div><p>'+s.hint+'</p><p class="fish-habits">'+habits(s)+'</p><p>Personal best · '+(best?kg(best.g)+' · '+best.cm+' cm':'Uncaught')+'<br>Lake record · '+(record?pretty(record.name)+' · '+kg(record.g):'Unclaimed')+'</p></section>'
 }
 if(page===2)body='<section><div class="fish-label">Personal craft · '+b.xp+' skill</div><ol>'+ranks.map((r,i)=>'<li><div>'+r.name+'<small>'+r.benefit+'</small></div><strong>'+(i===m.level?'Rigged':i<m.level?'Learned':r.xp+' skill')+'</strong></li>').join('')+'</ol><p>Land fish to train. A clean strike, a personal best, or releasing a fish earns extra skill.</p></section>'+
  '<section><div class="fish-label">Your tackle box</div><ol>'+lures.map((l,i)=>'<li>'+tackle[i]+'<div>'+l.name+'<small>'+l.hint+'</small></div><strong>'+(l.xp<=lureSkill(b)?'Ready':l.xp+' skill')+'</strong></li>').join('')+'</ol></section>'
 return '<div class="fish-label">Lake Nipissing · '+b.landed+' landed · '+b.released+' released · '+(b.wins||0)+' cups</div><h2>'+tabs[page]+'</h2>'+rule+
 '<div class="fish-columns">'+body+'</div>'+rule+'<footer>'+key(pad?'D-pad':'← →','turn page')+(page===1?key('↑ ↓','species'):'')+key(pad?'B':'Tab','close')+'</footer>'
}
function caught(m){
 const f=m.bookData.catch,v=yieldFor(f)
 return '<div class="fish-label">'+(f.trophy?'Trophy specimen · ':'')+(f.champion?'New lake record':f.first?'First of its kind in the lake records':f.personal?'Personal best':'In the net')+'</div>'+
  '<h2>'+species[f.id].name+'</h2>'+latin(species[f.id])+'<div class="fish-measure">'+kg(f.g)+' <i>◆</i> '+f.cm.toFixed(1)+' cm</div>'+
  '<div class="fish-plate" data-fish="'+f.id+'"></div>'+
  '<div class="fish-caption">'+f.place+' &nbsp; · &nbsp; '+lures[f.lure].name+' &nbsp; · &nbsp; +'+f.xp+' skill &nbsp; · &nbsp; '+f.points+' pts</div>'+rule+
  '<footer>'+(kept(f.id)?key(m.pad?'A':'1','Cook <small>+'+v.food+(v.food===1?' ration':' rations')+' & lunch</small>')+key(m.pad?'X':'2','Sell <small>+'+v.gold+(v.gold===1?' crown':' crowns')+'</small>'):'<p>There are not many left. Nobody on this lake keeps one.</p>')+key(m.pad?'B':'3','Release <small>+'+v.xp+' skill</small>')+'</footer>'
}
export function makeFisheryUI(){
 const root=document.createElement('aside')
 root.id='angling'
 root.hidden=true
 root.innerHTML='<header></header><div class="fish-top"></div><div class="fish-lower"></div><div class="fish-exit"></div><div class="fish-focus"></div><div class="fish-dial"></div><div class="fish-page"></div>'
 document.body.append(root)
 const [header,top,lower,exit,focus,dial,page]=root.children
 const set=(el,html)=>{if(el.mark!==html){el.mark=html;el.innerHTML=html}}
 function show(visible){
  root.hidden=!visible
  document.body.classList.toggle('is-fishing',visible)
 }
 function update(m,g){
  const {phase,f,point,pad,level,bookData:b}=m
  const now=g.w.time,t=m.time,open=m.book||phase==='caught'
  if(m.paint===m.now||m.paintedPhase===phase&&m.now-m.paint<16)return
  m.paintedPhase=phase
  m.paint=m.now
  root.dataset.phase=phase
  root.classList.toggle('is-open',open)
  if(open){
   set(page,m.book?journal(m,g.w):caught(m))
   const art=page.querySelector('.fish-plate')
   if(art&&!art.firstChild)art.append(plate(art.dataset.fish))
   return
  }
  const name=point&&g.w.province?.holds?.find(h=>Math.hypot(h.x-point.x,h.z-point.z)<150)?.name||point?.place||'Lake Nipissing',zone=point?.ice?'Ice fishing':point?.zone
  const ready=['ready','wind','lost'].includes(phase)
  const hint=point&&ready?species[feeding(point,m.lure)[0].id].name:null
  set(header,'<div class="fish-label">'+sunlight(now)+' · '+(zone||'Shore')+'</div><h3>'+name+'</h3><span>'+(point?point.depth.toFixed(1)+' m deep':'Face open water')+(hint?' · '+hint:'')+'</span>')
  const leader=g.w.fishery?.cup.board[0]
  set(top,'<div class="fish-label">Silver Creel · '+timer(cupLength-now%cupLength)+'</div><span>'+(leader?pretty(leader.name)+' · '+leader.points+' pts':'First catch takes the lead')+'</span>')
  set(lower,tackle[m.lure]+'<div><div class="fish-label">'+ranks[level].name+' · '+b.xp+' skill</div><h3>'+lures[m.lure].name+'</h3><span>'+(ready?key(pad?'D-pad':'1–'+lures.filter(a=>a.xp<=lureSkill(b)).length,'lures'):phase==='fight'?species[f.id].name+' · '+Math.ceil(100*f.energy)+'% vigor':lures[m.lure].hint)+'</span></div>')
  set(exit,(ready?key(pad?'Y':'Tab','Angler’s book')+key(pad?'RS':'A D','aim'):phase==='lift'?'':key(pad?'B':'R','retrieve'))+key(pad?'Menu':'K','leave'))
  const [label,desc,bar]=meter(m)
  set(dial,'<h3 role="status">'+label+'</h3>'+bar+'<div class="fish-keys">'+desc+'</div>'+(f?.helper?'<small>Long net · '+pretty(f.helper)+' nearby</small>':''))
  dial.classList.toggle('warning',phase==='fight'&&(f.tension>.78||f.tension<.24))
  const frac=phase==='fight'?f.tension:phase==='wait'&&f.tugAt?(t-f.at)/(f.tugAt+.92-f.at):m.power
  if(phase==='wait'&&f.tugAt)dial.style.setProperty('--sink',100*(f.tugAt-f.at)/(f.tugAt+.92-f.at)+'%')
  dial.style.setProperty('--value',clamp(frac)*100+'%')
  dial.style.setProperty('--mark',m.mark*100+'%')
  dial.style.setProperty('--vigor',(f?.energy||0)*100+'%')
  dial.style.setProperty('--timer',clamp((f?.until-t)/(f?.until-f?.at)||0)*100+'%')
  focus.hidden=!point||phase==='flight'||phase==='lift'
  set(focus,(phase==='bite'?'!':m.range.toFixed(1)+' m'))
 }
 return {show,update,...fishingView(focus)}
}
