import {handStories,onWatch,handLine,canListen,trustWords,worried,evening,tableMood,tableNames,messDay} from '../shared/handStories.js'
import {shores} from '../shared/harbors.js'
import {seasonAt} from '../shared/season.js'
import {crowns} from '../shared/purse.js'
import {breakerFare} from '../shared/iceLock.js'
import {ours,berthSize,controlsPier,recallBlock} from '../shared/flotilla.js'
import {boatless,noShip} from '../shared/start.js'
import {specs,range,watchLine,watchRate,answering} from '../shared/navy.js'
import {gangway,canBoard} from '../shared/gangway.js'
import {harbour,harbours} from '../shared/harbours.js'
import {roles,berths,skills,story,nextRank,wage,recruit,signals} from '../shared/officers.js'
import {officerKind} from '../shared/cast.js'
import {peoples} from '../shared/peoples.js'
import {visage} from './visages.js'
import {portrait} from './portrait.js'
import {pad} from './pad.js'
import './flotilla.css'

export function fleetMenu(g,{modal,resume,note,send,escaped,btn,embark}){
 const all=()=>[g.p.ship,...ours(g.w.province,g.p)]
 const dock=s=>gangway(g.shore,g.w.province,s.active&&s.escort&&s.anchor?{...s,active:false,waiting:true}:s)
 const accessible=s=>!s.limp&&(!s.active||s.escort&&s.anchor)&&canBoard(dock(s),g.walker,s)
 function localPlank(s){
  const q=g.walker
  if(!q||q.swim||q.row||q.deck||q.gang||q.aboard||s.active||s.waiting||s.eta||s.winterCamp||s.limp)return
  const d=dock(s)
  if(d?.at&&range(q,d.at.D.port)<220&&g.townAt()?.port.id===s.port)return d.foot
 }
 const request=(op,s)=>send('fleet',{op,uid:s.uid})
 function offer(q){
  if(g.p.mate||boatless(g.p))return
  for(const s of ours(g.w.province,g.p)){
   if(s.eta||range(s,q)>68||!accessible(s))continue
   const d=dock(s),at=d.foot||d.distant
   if(at&&!q.swim&&!q.row&&range(at,q)>4)continue
   return {text:'Take out '+s.name,go:()=>request('take',s)}
  }
 }
 const yard=()=>{
  const s=g.p.ship,q=g.walker
  return q&&!q.swim&&!q.row&&!q.deck&&!s.active&&!s.eta&&!s.waiting&&range(q,s)<280
 }
 const face=o=>'<i class="fleet-face" style="'+portrait(visage(o.name,officerKind(o),o.people).face)+'"></i>'
 function yarn(key){
  const p=g.p,s=p.ship,h=s.handStories?.[key],story=handStories[key]
  if(!onWatch(s,h))return crew()
  const port=shores[story.port],act=(label,op,i=0)=>btn(label,'fleet-'+op+'-'+s.uid+'-'+key+'-'+h.step+'-'+i,'action')
  const hint=h.step==='done'?story.effect:h.step==='bound'?'Dock at '+port.name:!canListen(p)?'Speak together on a quiet deck. The captain gives the word.':h.step==='back'?story.task:''
  const buttons=h.step==='bound'?act('Mark '+port.name,'call'):!canListen(p)?'':
   h.step==='ask'?act('Promise a stop at '+port.name,'hear'):
   h.step==='back'&&story.ready(s)?story.choices.map(([text],i)=>act(text,'hear',i)).join(''):''
  modal(story.title,'<div class="crew-book"><p>“'+handLine(h,story)+'”</p><b>'+hint+'</b></div>'+buttons+btn('Crew','fleet-crew')+btn('Close','resume'),escaped(h.name)+' · '+escaped(s.name),true)
 }
 function crew(){
  const {p,w}=g,s=p.ship
  if(!s||boatless(p))return note(noShip)
  const h=specs(s),free=h.hands-s.crew
  const enough=k=>s.goods?.[k]>0||!p.mate&&p.goods?.[k]>0
  const fed=s.supperUntil>w.time||enough('food')||!p.mate&&p.fed>w.time,cold=seasonAt(w).cold>=.5
  const line=(name,value,why)=>'<div><small>'+name+'</small><strong>'+value+'</strong><span>'+why+'</span></div>'
  const guns=h.broadside?answering(s,h)+' of '+h.broadside:'None'
  const stories=Object.entries(s.handStories||{}).filter(([,h])=>onWatch(s,h))
  const calls=stories.map(([key,h])=>{
   const tale=handStories[key],hint=h.step==='ask'?'A word aboard':h.step==='bound'?'Dock at '+shores[tale.port].name:h.step==='back'?'Back aboard':tale.effect
   return btn(escaped(h.name)+' · '+tale.title+'<small>'+trustWords[h.trust]+' · '+hint+'</small>','fleet-yarn-'+s.uid+'-'+key,'secondary small')
  }).join('')
  const names=s.signed?.filter(name=>!stories.some(([,h])=>h.name===name))
  const signed=names?.length?'<p>Signed at the fire · '+escaped(names.join(', '))+'</p>':''
  const ashore=s.ashore?.length?'<p>Waiting ashore · '+escaped(s.ashore.join(', '))+'</p>':''
  const uneasy=worried(s),served=s.supperDay===messDay(w.time)
  const warning=uneasy?'<p><b>'+escaped(uneasy.name)+'</b> '+(uneasy.trust?'is muttering. Keep food and winter timber aboard.':'wants to go ashore. Meet at the inn where you dock, or earn back trust by sharing supper or keeping your promise.')+'</p>':''
  const supper=s.crew<2?'':evening(w.time)&&!served&&canListen(p)&&s.anchor?
   btn(tableNames[tableMood(s)]+' · Share one ration','fleet-supper-'+s.uid,'action'):
   '<p>'+(served?'The watch has eaten together.':'Share supper at anchor from 6 to 9 pm to build trust.')+'</p>'
  const last=s.farewell?'<p>Left at '+shores[s.farewell.port].name+' · '+escaped(s.farewell.name)+'</p>':''
  const short=free>0?'Sign up to four hands at any inn. At your own fire open Town book, choose People and give a settler a berth.':'Every hammock is taken. Speak to a hand on deck to hear how the watch feels.'
  modal('Crew','<div class="crew-book"><div class="crew-figures">'+
   line('Hands',s.crew+' of '+h.hands,free?free+' empty':'Full watch')+
   line('Morale',Math.round(s.morale)+'/100',s.morale<40?'Low':s.morale>=85?'High':'Content')+
   line('Base work',Math.round(watchRate(s,h)*100)+'%','Before hand skills')+
   line('Guns',guns,'On each side')+'</div>'+
   (calls?'<div class="crew-calls">'+calls+'</div>':'')+
   warning+supper+'<p>'+short+'</p><p>Hands split a tenth of every prize. Wins and shares lift morale. Losing a hand brings it down.</p>'+
   '<p><b>'+(fed?'Fed':'Bring rations')+' · '+(!cold?'Warm':enough('wood')?'Timber aboard':'Bring timber')+'</b><br>Keep rations in the hold or the skipper’s pack. In winter keep timber there too.</p>'+signed+ashore+last+
   '</div>'+(p.mate?'':btn('Officers and fleet','fleet-open','secondary'))+btn('Close','resume','action'),escaped(s.name)+' · '+h.name,true)
 }
 function open(uid,role='captain',i=0){
  if(boatless(g.p))return note(noShip)
  if(g.p.mate)return note('Return to your own ship first.')
  const v=g.w.province,ships=all(),here=g.walker||g.p.ship
  const chosen=ships.find(s=>s.uid===uid)||ships[0],sea=g.p.ship.active&&!g.walker
  const act=(label,op,extra='',on=false)=>btn(label,'fleet-'+op+'-'+chosen.uid+extra,(on?'action':'secondary')+' small')
  const list=ships.map(s=>{
   const h=specs(s),port=g.shore.ports.find(o=>o.id===s.port)||harbour(v,s.port),d=range(here,s)
   const distance=d<1000?Math.round(d)+' m':(d/1000).toFixed(1)+' km'
   const state=s.limp&&s.eta?'Limping home':s.limp?'Needs mending':s.eta?'On the way':s.active?s.tactic||s.signal||'At sea':s.waiting&&!s.rented?'At anchor':port?.name||'In port'
   const o=s.officers?.captain
   return btn((o?face(o):'<i class="fleet-face vacant">⚓</i>')+'<span><b>'+escaped(s.name)+'</b>  ·  '+Math.ceil(100*s.hp/h.hp)+'%<small>'+escaped(state)+' · '+(s===ships[0]?'Your ship':distance)+'</small><small>'+(o?escaped(o.name)+' · '+o.level:'No captain')+'</small></span>','fleet-log-'+s.uid,'secondary '+(s===chosen?'chosen':''))
  }).join('')
  const s=chosen,h=specs(s),sunk=s.hp<=0||v.damageAtSea?.['m'+s.id]?.sunk!=null
  const plank=!sunk&&!accessible(s)&&localPlank(s)
  const why=plank?'Already here · Walk to the marked plank to take her out.':g.walker&&!sunk&&!s.eta&&!accessible(s)?recallBlock(g.w,g.p,s,g.w.time,{at:here}):''
  const change=s.winterCamp?(s.winterCamp.tow?'Breaker on the way':act('Hire ice-breaker · '+crowns(breakerFare(s)),'breaker')):s.limp&&s.eta?'':s.limp?act('Mend · '+crowns(5),'mend'):sunk?(s.hp<=0?'Raise at the yard':'Salvage in two minutes'):s.eta?'':g.walker&&accessible(s)?act('Take out','take'):plank?act('Mark plank','mark'):g.walker?act('Send for','send'):''
  const join=s!==ships[0]&&!s.limp&&!sunk&&s.officers?.captain?(s.escort?act('Leave fleet','leave'):act('Join fleet','join','',true)):''
  const supply=g.p.fleetFund&&s.officers?.captain&&!s.active&&!s.waiting&&!s.limp&&!s.winterCamp&&!sunk&&!s.eta&&(s.kits<h.kits||s.crew<h.hands||s.rig<100||s.hp<h.hp)
  const actions=(s===ships[0]?btn('Crew','fleet-crew','secondary small'):'')+change+join+(supply?act('Send captain for repairs and hands · '+crowns(5),'provision'):'')+(plank?'':act('Mark on map','mark'))
  const posts=roles.map(k=>{
   const o=s.officers?.[k]
   return act(berths[k]+'<small>'+(o?escaped(o.name)+' · '+o.level:'Open')+'</small>','post','-'+k,k===role)
  }).join('')
  const held=s.officers?.[role],o=held||recruit(s,role,i,ships)
  const title=escaped(o.name)+' · '+peoples[o.people].name
  const training=held?[5,10].map((n,j)=>{
   const pick=o['at'+n],ways=skills[role][j]
   if(pick!=null)return '<small>'+n+' · '+ways[pick]+'</small>'
   if(o.level<n)return ''
   return ways.map((t,a)=>act(n+' · '+t,'skill','-'+role+'-'+a+'-'+n)).join('')
  }).join(''):act('Next hand','post','-'+role+'-'+((i+1)%7))+act('Hire · '+crowns(wage(role)),'hire','-'+role+'-'+i,true)
  const details='<div class="fleet-card">'+face(o)+'<div><strong>'+title+'</strong><small>'+(held?berths[role]+' · Level '+o.level+(o.level<10?' · '+Math.floor(o.xp)+' / '+nextRank(o.level):''):'Hire at a harbour')+'</small><p>'+story(o).map(escaped).join('<br>')+'</p></div></div>'
  const orders=sea&&s.escort?signals.map((k,j)=>act(k,'signal','-'+j,k===s.signal)).join(''):''
  const piers=harbours(v).filter(o=>controlsPier(v,g.p,o.own)&&range(o,here)<215)
  const berth=piers.map(o=>{const ship=[...ships,...v.berths||[],...g.players.map(p=>p.ship)].find(s=>s.destination===o.id||(!s.active&&!s.waiting&&!s.eta&&s.port===o.id));return berthSize({L:o.own.span||40})+' berth · '+(ship?escaped(ship.name):'Available')}).join(' · ')
  const tip=sea?'Hold '+(pad.on?'RS and lean':'\\ and move the mouse or press 1–6')+' · Release to signal all, or look at one ship.':berth
  const watch=s===ships[0]?'<small>'+watchLine(s,h)+(s.signed?.length?' · '+escaped(s.signed.join(', ')):'')+(s.ashore?.length?' · Awaiting berths: '+escaped(s.ashore.join(', ')):'')+'</small><small>Keep rations and winter timber aboard. Hands share a tenth of prizes.'+(s.crew<h.hands?' Sign hands at a tavern or your fire (Town book · People).':'')+'</small>':''
  modal('Fleet','<div class="fleet-book"><div class="shiplist">'+list+'</div><section><strong>'+escaped(s.name)+' · '+h.name+'</strong><small>'+(g.p.fleetFund?'Fleet fund · '+crowns(g.p.fleetFund.gold)+' · ':'')+h.type+(s.takenFrom?' · Prize from '+escaped(s.takenFrom):'')+'</small>'+watch+'<div class="fleet-actions">'+actions+'</div>'+(why?'<small>'+escaped(why)+'</small>':'')+'<div class="fleet-actions">'+orders+'</div><div class="fleet-posts">'+posts+'</div>'+details+'<div class="fleet-actions">'+training+'</div></section></div><p class="desc">'+tip+'</p>'+(yard()?btn('Open shipyard','fleet-yard','action'):'')+btn('Close','resume'),'Ship’s book',true)
 }
 function choose(k){
  if(k==='fleet-yard')return embark()
  if(k==='fleet-crew')return crew()
  if(k==='fleet-open')return open()
  const [,op,id,role,i,level]=k.split('-'),s=all().find(o=>o.uid===+id)
  if(op==='log'||op==='post')return open(+id,role,+i||0)
  if(op==='yarn')return s===g.p.ship?yarn(role):crew()
  resume()
  if(!s)return
  if(op==='call'){
   const {x,z,name}=shores[handStories[role].port]
   return send('waypoint',{op:'set',x,z,name})
  }
  if(op==='hear')return send('fleet',{op,uid:s.uid,key:role,step:i,choice:+level,name:s.handStories?.[role]?.name})
  if(op==='breaker')return send('winter',{op:'hire'})
  if(op==='mark'){
   const {x,z}=localPlank(s)||s
   return send('waypoint',{op:'set',x,z,name:s.name})
  }
  if(op==='signal')return send('fleet',{op,uid:s.uid,signal:signals[+role]})
  if(op==='hire'||op==='skill')return send('fleet',{op,uid:s.uid,role,i:+i,level:+level})
  request(op,s)
 }
 return {open,crew,yarn,choose,offer,yard}
}
