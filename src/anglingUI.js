import {crowns} from '../shared/purse.js'
import {greatFish} from '../shared/greatFish.js'
import {tackle} from './tackle.js'
import {calendar} from '../shared/season.js'
import {smeltRun,haunt,seasons,shoal,gramsAt} from '../shared/angling.js'
import {clamp,feeding,kg,lures,ranks,species,yieldFor,kept,cupLength,sunlight} from '../shared/angling.js'
import {plate} from './anglingArt.js'
import {fishingView} from './anglingView.js'

const key=(k,label)=>'<span class="fish-input">'+[k].flat().map(c=>'<kbd>'+c+'</kbd>').join('')+' '+label+'</span>'
const pretty=txt=>String(txt).replace(/[<>&]/g,'')
const timer=s=>Math.floor(s/60)+'∶'+String(Math.floor(s%60)).padStart(2,'0')
const rule='<div class="fish-rule"><i></i></div>'
function meter(m){
 const phase=m.phase,f=m.f
 const action=m.pad?'RT':'Space',press=m.pad?'RT':'Click'
 if(phase==='ready'||phase==='wind'){
  if(m.assist&&phase!=='wind')return ['Net it for '+pretty(m.assist.name)+'!',key(m.pad?'A':'E','lend a hand · Fishing XP'),'']
  if(!m.point)return ['Find open water','Turn with '+(m.pad?'right stick':'A / D or mouse'),'']
  const cast=phase==='wind'
  return [cast?'Release in gold':m.point.ice?'Lower the line':'Hold to cast',cast?(m.point.ice?'Lower the bait gently':'A quiet landing draws larger fish'):(m.pad?key('RT','hold'):key('Click','or Space'))+'<span>Release in gold</span>','<div class="fish-meter cast"><i></i><b></b></div>']
 }
 if(phase==='flight')return [m.point?.ice?'Lowering bait…':'Casting…','Watch the float','']
 if(phase==='wait'){
  if(f.tug!=null)return [f.worked?'Good drift':'Line out',f.worked?'Better trophy chance · watch the float':'Let it settle · watch the float','']
  if(!f.tugAt||m.tick>f.tugAt+.92)return ['Line out','Watch for the float to sink','']
  // The interpolated clock can lead the server by one tick. Only signal a
  // playable lift once a snapshot confirms the gold window has opened.
  const ready=m.tick>=f.tugAt
  return [ready?lures[m.lure].action:f.trail?greatFish[f.trail].name:'Let it sink',key(m.pad?'A':'E',ready?'now · tempt a trophy':'in gold · optional')+'<span>Wait to strike</span>','<div class="fish-meter sink"><i></i><b></b></div>']
 }
 if(phase==='nibble')return ['A nibble','Wait for the float to sink…','']
 if(phase==='bite')return ['Set the hook!',key(press,'tap now')+(m.pad?'':key(action,'tap now')),'<div class="fish-count"></div>']
 if(phase==='fight'){
  const text=f.tension>.78?'Release to save the line!':f.tension<.24?'Reel in the slack!':f.ice&&f.run?'Diving!':f.run?'Running '+(f.side>0?'right':'left'):f.great?greatFish[f.id].name:species[f.id].name
  const dir=m.pad?'LS':f.side>0?'A':'D'
  const drag=['Light','Medium','Tight'][m.drag+1]
  return [text,key(press,'reel')+key(dir,'lean '+(f.side>0?'left':'right'))+key(m.pad?['Up','Down']:'↑ ↓','drag · '+drag),
   '<div class="fish-meter tension"><i></i><b></b></div><div class="fish-scale"><span>Slack</span><strong>'+(f.payout?'Giving line':'Release to ease')+'</strong><span>Snap</span></div><div class="fish-vigor"><i></i></div>']
 }
 if(phase==='net')return ['Lift the net!',key(m.pad?'A':'E','land your catch'),'<div class="fish-count"></div>']
 if(phase==='lift')return [m.bookData.catch.great?greatFish[m.bookData.catch.id].name:species[m.bookData.catch.id].name,'In the net','']
 return ['Fish away',m.reason||'Hold to cast again','']
}
const latin=s=>'<div class="fish-latin">'+(s.also?s.also+' &nbsp;·&nbsp; ':'')+'<i>'+s.latin+'</i></div>'
// When it feeds, how far down, what it takes, and how long it grows here.
function habits(id,s,w){
 const season=calendar(w).season
 const strip=seasons.map(name=>{
  const {depth,rate}=shoal(id,name)
  return '<span class="'+(name===season?'current':'')+'">'+name+'<b>'+depth+' m</b>'+(rate>=1.3?'Keen':rate>=.7?'Steady':'Slow')+'</span>'
 }).join('')
 const light={low:'Dawn and dusk',day:'Daylight',night:'After dark'}[s.light]
 const bait=lures.filter((l,i)=>s.bait[i]>=.55).map(l=>l.name.toLowerCase()).join(', ')
 const mass=n=>kg(Math.round(gramsAt(s,n)))
 return '<div class="fish-year">'+strip+'</div><p class="fish-habits">'+light+' · '+bait+'<br>'+s.min+'–'+s.max+' cm · about '+mass(s.min)+'–'+mass(s.max)+(s.inland?'<br>Creeks and inland lakes only':'')+'</p>'
}
function ranking(board,score){
 return board.length?board.map((f,i)=>'<li><em>'+(i+1)+'</em><div>'+pretty(f.name)+'<small>'+species[f.id].name+' · '+f.place+'</small></div><strong>'+(score?f.points+' pts':kg(f.g))+'</strong></li>').join(''):'<li class="fish-empty">Land the first fish to claim a place.</li>'
}
function journal(m,w){
 const {bookData:b,page,pad}=m,{hall,records,cup,champion}=w.fishery
 const tabs=['Silver Creel','Field guide','Tackle','Tales from the lake']
 let body=''
 if(!page)body='<section><div class="fish-label">All time · biggest catch</div><ol>'+ranking(hall)+'</ol></section>'+
  '<section><div class="fish-label">This round · '+timer(cupLength-w.time%cupLength)+' left</div><ol>'+ranking(cup.board,true)+'</ol><p>Your best fish counts. Weight is scored against the size of a trophy of its species. Beat a friend in five minutes to win the Creel.</p>'+(champion?'<p>Last winner · '+pretty(champion.name)+' · '+champion.points+' pts</p>':'')+'</section>'
 if(page===1){
  const [id,s]=Object.entries(species)[m.selected],best=b.best[id],record=records[id]
  body='<section class="fish-species">'+Object.entries(species).map(([k,x],i)=>'<div class="'+(i===m.selected?'chosen':'')+'">'+x.name+'<strong>'+(b.best[k]?kg(b.best[k].g):'—')+'</strong></div>').join('')+'</section>'+
   '<section><div class="fish-label">Folio '+(m.selected+1)+' / '+Object.keys(species).length+' · '+Object.keys(b.best).length+' discovered</div><h3>'+s.name+'</h3>'+latin(s)+'<div class="fish-plate" data-fish="'+id+'"></div><p>'+s.hint+'</p>'+habits(id,s,w)+'<p>Personal best · '+(best?kg(best.g)+' · '+best.cm+' cm':'Uncaught')+'<br>Lake record · '+(record?pretty(record.name)+' · '+kg(record.g):'Unclaimed')+'</p></section>'
 }
 if(page===3){
  const tales=Object.entries(greatFish),[id,f]=tales[m.tale],released=b.great?.[id]!=null
  const count=tales.filter(([k])=>b.great?.[k]!=null).length
  body='<section class="fish-tales"><div class="fish-species">'+tales.map(([k,x],i)=>'<div class="'+(i===m.tale?'chosen':'')+'">'+x.name+'<strong>'+(b.great?.[k]!=null?x.cm+' cm':'')+'</strong></div>').join('')+
   '<div class="fish-label">'+count+' / '+tales.length+' released</div></div><p>Cast on the seam. Work the bait as it settles. Each fish will take your line once a day.</p></section>'+
   '<section><div class="fish-label">'+species[id].name+' · '+(released?'Released':'Heard at the wharf')+'</div><h3>'+f.name+'</h3><div class="fish-plate" data-fish="'+id+'" '+(released?'data-great':'')+'></div><p>“'+f.rumour+'”</p><p class="fish-habits">'+f.trick+'<br>'+(released?f.mark+' · '+f.cm+' cm<br>Replica · Furniture / Decor':'Release it for a life-size replica.')+'</p></section>'
 }
 if(page===2)body='<section><div class="fish-label">Personal craft · '+m.skill+' Fishing</div><ol>'+ranks.map((r,i)=>'<li><div>'+r.name+'<small>'+r.benefit+'</small></div><strong>'+(i===m.level?'Rigged':i<m.level?'Learned':r.level+' Fishing')+'</strong></li>').join('')+'</ol><p>Land fish to train. A clean strike, a personal best, or releasing a fish earns extra skill.</p></section>'+
  '<section><div class="fish-label">Your tackle box</div><ol>'+lures.map((l,i)=>'<li>'+tackle[i]+'<div>'+l.name+'<small>'+l.hint+'</small></div><strong>'+(l.level<=m.lures?'Ready':l.level+' Fishing')+'</strong></li>').join('')+'</ol></section>'
 return '<div class="fish-label">Lake Nipissing · '+b.landed+' landed · '+b.released+' released · '+(b.wins||0)+' cups</div><h2>'+tabs[page]+'</h2>'+rule+
 '<div class="fish-columns">'+body+'</div>'+rule+'<footer>'+key(pad?['Left','Right']:'← →','turn page')+(page===1||page===3?key(pad?['Up','Down']:'↑ ↓','fish'):'')+key(pad?'B':'Tab','close')+'</footer>'
}
function caught(m){
 const f=m.bookData.catch,v=yieldFor(f),great=f.great&&greatFish[f.id]
 return '<div class="fish-label">'+(f.trophy?'Trophy specimen · ':'')+(f.champion?'New lake record':f.first?'First of its kind in the lake records':f.personal?'Personal best':'In the net')+'</div>'+
  '<h2>'+(great?great.name:species[f.id].name)+'</h2>'+(great?'<div class="fish-latin">'+species[f.id].name+' · '+great.mark+'</div>':latin(species[f.id]))+'<div class="fish-measure">'+kg(f.g)+' <i>◆</i> '+f.cm.toFixed(1)+' cm</div>'+
  '<div class="fish-plate" data-fish="'+f.id+'" '+(great?'data-great':'')+'></div>'+
  '<div class="fish-caption">'+(f.netter?'Netted by '+pretty(f.netter)+' · ':'')+f.place+' &nbsp; · &nbsp; '+lures[f.lure].name+' &nbsp; · &nbsp; +'+f.xp+' Fishing XP &nbsp; · &nbsp; '+f.points+' pts</div>'+rule+
  '<footer>'+(great?'<p>'+(m.bookData.great?.[f.id]!=null?'You know each other.':'Release for a wall trophy · Furniture / Decor')+'</p>':kept(f.id)?key(m.pad?'A':'1','Cook <small>+'+v.food+(v.food===1?' ration':' rations')+(f.ice?' & chowder':' & lunch')+'</small>')+key(m.pad?'X':'2','Sell <small>+'+crowns(v.gold)+'</small>'):'<p>There are not many left. Nobody on this lake keeps one.</p>')+key(m.pad?'B':'3','Release <small>+'+v.xp+' Fishing XP</small>')+'</footer>'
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
   if(art&&!art.firstChild)art.append(plate(art.dataset.fish,art.hasAttribute('data-great')))
   return
  }
  const name=point&&g.w.province?.holds?.find(h=>Math.hypot(h.x-point.x,h.z-point.z)<150)?.name||point?.place||'Lake Nipissing',zone=smeltRun(point)?'Smelt run · try a jig':point?.ice?'Ice fishing':point?.zone
  const ready=['ready','wind','lost'].includes(phase)
  const local=ready&&haunt(m.hotspot,m.lure)
  const hint=local&&now-(b.great?.[local]??-Infinity)>=2400?greatFish[local].name+' · '+(greatFish[local].lift<0?'Lift early':'Wait for gold'):point&&ready?species[feeding(point,m.lure)[0].id].name:null
  set(header,'<div class="fish-label">'+(point?.season||calendar(g.w).season)+' · '+sunlight(now)+' · '+(zone||'Shore')+'</div><h3>'+name+'</h3><span>'+(point?point.depth.toFixed(1)+' m deep':'Face open water')+(hint?' · '+hint:'')+'</span>')
  const leader=g.w.fishery?.cup.board[0]
  set(top,'<div class="fish-label">Silver Creel · '+timer(cupLength-now%cupLength)+'</div><span>'+(leader?pretty(leader.name)+' · '+leader.points+' pts':'First catch takes the lead')+'</span>')
  set(lower,tackle[m.lure]+'<div><div class="fish-label">'+ranks[level].name+' · '+m.skill+' Fishing</div><h3>'+lures[m.lure].name+'</h3><span>'+(ready?key(pad?['Left','Right']:'1–'+lures.filter(a=>a.level<=m.lures).length,'lures'):phase==='fight'?species[f.id].name+' · '+Math.ceil(100*f.energy)+'% vigor':lures[m.lure].hint)+'</span></div>')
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
  set(focus,(phase==='bite'?'!':phase==='fight'&&f.ice?f.down.toFixed(1)+' m down':m.range.toFixed(1)+' m'))
 }
 return {show,update,...fishingView(focus)}
}
