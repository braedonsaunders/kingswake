import './quests.css'
import {quests,emptyJournal,readQuest,unlocked,place,locate,impediment,requirement,rewardText,hospitality} from '../shared/quests.js'
import {objectiveFor,stories,shores,traveler,openRealmState} from '../shared/realm.js'
import {grades} from '../shared/holds.js'
import {shore as empty} from '../shared/firstLight.js'
import {townAt} from '../shared/lakeside.js'
import {harbour} from '../shared/harbours.js'
import {roadThreat} from '../shared/marches.js'
import {portFinds,diveBed} from '../shared/dives.js'
import {distance} from '../shared/rules.js'
import {armed} from '../shared/justice.js'
import {icon} from './icons.js'
import {firstLightAction} from '../shared/checklists.js'
import {pad} from './pad.js'
import {panorama} from './questsArt.js'

const tabs=['Nearby','Active','Rumours','Resolved']
const glyph={Mystery:'lantern',Survival:'wood',Expedition:'compass',Intrigue:'people',Encounter:'food'}
const ids=Object.keys(quests)
const btn=(cmd,label,cls='',disabled=false,attrs='')=>`<button type="button" data-q="${cmd}" class="${cls}" ${disabled?'disabled':''} ${attrs}>${label}</button>`
const tag=text=>'<small>'+text+'</small>'
const metres=n=>n>999?(n/1000).toFixed(1)+' km':Math.ceil(n)+' m'
const pin=()=>'<i class="q-diamond" aria-hidden="true"></i>'
// N is only worth saying where it does something: beside one's own ship.
let boat=()=>''
const travelHint=spot=>spot.port==='field'?'Find safe ground':spot.port==='site'?boat()+'Sail to '+spot.name:boat()+'Sail to '+spot.area
function direction(spot){
 if(spot.here)return 'Here'
 if(!Number.isFinite(spot.range)||spot.range>1500)return travelHint(spot)
 return metres(spot.range)
}

export function createQuests(g,api){
 const blank=emptyJournal(),heard=new Set()
 boat=()=>{if(pad.on)return '';const q=g.walker,s=g.p?.ship;if(!q||!s)return '';const at=s.active?s:shores[s.port]?{x:shores[s.port].landX,z:shores[s.port].landZ}:harbour(g.w.province,s.port);return at&&distance(at,q)<700?'N · ':''}
 let root,selected,tab,confirm=false,stamp='',pending=null,lastCheck=-1,lastHint=-10,unheard=0,word=null
 const state=()=>g.p?.quests||blank
 const player=()=>g.walker?{...g.p,travel:g.walker}:g.p
 const position=at=>locate(at,player(),api.chart())
 const current=()=>g.walker?townAt(api.chart(),g.walker.x,g.walker.z)?.port.id:''
 function bedHere(){
  const port=current(),id=hospitality(state(),port)
  if(id&&position(port+'.inn').here)return id
 }
 function diveTarget(){
  const q=g.walker||g.p.ship
  return portFinds.filter(s=>!Object.hasOwn(g.w.salvage||{},s.id)&&diveBed(api.chart(),s)!==null)
   .sort((a,b)=>distance(q,a)-distance(q,b))[0]
 }
 function pages(){
  const b=state(),port=current(),local=[],active=[],rumours=[],resolved=[];unheard=0
  for(const id of ids){
   const entry=readQuest(id,b)
   if(!entry.page){resolved.push(entry);continue}
   if(!entry.record&&!unlocked(entry.story,b,g.p,g.w))continue
   entry.spot=position(entry.page.at)
   if(entry.spot.here||entry.spot.port===port||entry.spot.range<180)local.push(entry)
   if(entry.record)active.push(entry)
   // A town's stories are told in that town.
   else if(id===b.track||entry.spot.port==='field'||entry.spot.port==='site'&&entry.spot.range<2500||port===entry.spot.port||g.p.ship?.known?.includes(entry.spot.port))rumours.push(entry)
   else unheard++
  }
  const rank=e=>(e.spot.here?0:1)*100+(e.id===b.track?0:e.record?20:40)+(e.spot.port==='field'?5:Math.min(19,e.spot.range*.05))
  const sort=(a,b)=>rank(a)-rank(b)
  const jl=g.jobs?.list?.()||{Nearby:[],Active:[],Resolved:[]},jt=g.jobs?.state?.().track||''
  const wrapJob=e=>({id:'job:'+e.id,jobId:e.id,isJob:true,entry:e,spot:e.spot,record:e.record})
  const jNear=jl.Nearby.map(wrapJob),jAct=jl.Active.map(wrapJob),jRes=jl.Resolved.map(wrapJob)
  const nearAll=[...local.sort(sort),...jNear]
  const actAll=[...jAct.filter(e=>e.jobId===jt),...active.sort(sort),...jAct.filter(e=>e.jobId!==jt)]
  return {Nearby:nearAll,Active:actAll,Rumours:rumours.sort(sort),Resolved:[...jRes,...resolved.reverse()]}
 }
// Everything else that somebody is waiting for: the crown, letters, parcels,
 // supper, and what a town of one's own is short of. One list for the lot.
 function errands(){
  const out=[],w=g.w,p=g.p,r=w.realm||openRealmState(),a=p.realm||traveler(),b=state(),jt=g.jobs?.state?.().track||"",me=g.walker||p.ship,s=g.first?.step??p.first?.s
  const far=o=>o&&Number.isFinite(o.x)?Math.hypot(o.x-me.x,o.z-me.z):Infinity
  if(s===0){
   const port=api.chart()?.ports?.find(p=>p.id==='west')
   out.push({id:'~lot',kind:'Encounter',tag:'Still Water',title:'A boat for a button',text:'Osric Grey is selling something on the pier. There are no other bidders.',on:!b.track&&!jt,action:firstLightAction({step:0,osric:port})})
  }
  if(s===1){
   const to=g.first.destination()
   out.push({id:'~light',kind:'Survival',tag:to===empty?'Across Keith’s Bay':'By skiff',title:'First light',text:'Take the boat to a shore with nobody on it, light a fire, and see who comes. Any empty shore will do.',range:far(to),on:!b.track&&!jt,pin:to&&{...to},action:firstLightAction({step:1,destination:to})})
  }
  const full={...w,realm:r},one={...p,realm:a}
  for(const k of new Set(['wake','bale',...(r.moths?['moths']:[]),...Object.keys(r.tales),a.track])){
   const q=k&&objectiveFor(full,one,k);if(!q)continue
   // The one it is about, where they are standing now, for whoever is in their town.
   const port=shores[q[2]],near=g.walker&&port&&townAt(api.chart(),g.walker.x,g.walker.z),who=near?.port.id===q[2]&&near.npc.find(n=>n.role===(q[3]==='wake'?'court':q[3])),t=who||{x:port?.landX,z:port?.landZ}
   out.push({id:'~'+k,realm:k,kind:k==='wake'?'Intrigue':k==='bale'?'Expedition':'Encounter',tag:k==='wake'?'The crown':k==='bale'?'A parcel':k==='moths'?'The moth boats':stories[k]?'A favour':'An invitation',
    title:q[0],text:q[1],more:stories[k]?.opening&&r.tales[k]?'“'+stories[k].opening+'”':k==='wake'?'The king left no heir. Four people on this lake each have a piece of what he meant to happen next.':'',range:far(t),on:!b.track&&!jt&&!(s<2)&&a.track===k})
  }
  const pies=g.magpies?.errand();if(pies)out.push(pies)
  for(const h of w.province?.holds||[]){
   const d=g.hearths?.[h.id];if(!d)continue
   const todo=g.town?.short(h)||[]
   const asks=(d.asks||[]).filter(o=>o.seen).length
   out.push({id:'~h'+h.id,kind:'Survival',tag:grades[h.grade]?.name||'Camp',title:h.name,text:todo.length?'To grow, it needs '+todo.map(o=>o.text.toLowerCase()+(o.of>1?' ('+o.n+' of '+o.of+')':'')).join(', ')+'.':grades[h.grade]?.line||'',
    more:[d.folk.length+(d.folk.length===1?' person lives here.':' people live here.'),d.matter?'They have something to settle, and are waiting for you.':'',asks?asks+(asks===1?' of them has asked you for something.':' of them have asked you for something.'):''].filter(Boolean).join(' '),range:far(h),pin:{x:h.x,z:h.z,name:h.name},action:{op:'book',hold:h.id,tab:'town',label:'Open Town Book'}})
  }
  return out
 }
 function errandPage(o){
  const near=Number.isFinite(o.range)?o.range<60?'Here':metres(o.range)+' away':''
  const track=o.realm?btn('follow '+o.realm,pin()+(o.on?'Tracking':'Track'),'q-track',false,'aria-pressed="'+!!o.on+'"'):o.pin&&o.range>80?btn('pin',pin()+(g.lakePin?.name===o.pin.name?'Marked':'Mark on the chart'),'q-track',false,'aria-pressed="'+(g.lakePin?.name===o.pin.name)+'"'):''
  const go=o.action?btn('go',o.action.label,'q-alt'):''
  return `<div class="q-hero q-plain">${icon(glyph[o.kind])}<div>${tag(o.tag)}<h3>${o.title}</h3></div></div><div class="q-body"><div class="q-goal"><div>${tag(near)}<h4>${o.text}</h4></div>${track}</div>${go}${o.more?'<p>'+o.more+'</p>':''}</div>`
 }
 function jobPage(row){
  const e=row.entry,J=g.jobs,jb=J.state(),k=J.kindInfo(e.job.main?'main':e.job.kind),pay=J.bundleText(e.reward)
  const head='<div class="q-hero q-plain">'+icon(k.icon)+'<div>'+tag(k.label+(e.spot?.area?' &nbsp; / &nbsp; '+e.spot.area:''))+'<h3>'+e.job.title+'</h3></div></div>'
  const logHtml=e.logs?.length?'<details open><summary>Notes · '+e.logs.length+'</summary><ul class="q-job-log">'+e.logs.map(l=>'<li>'+l+'</li>').join('')+'</ul></details>':''
  if(e.done){
   return head+'<div class="q-body">'+tag('Resolved')+(e.after?'<p>'+e.after+'</p>':'')+(pay?'<p class="q-gain">Received &nbsp; '+pay+'</p>':'')+logHtml+'</div>'
  }
  const tracked=jb.track===e.id,spot=e.spot||{},dist=spot.here?'Here':Number.isFinite(spot.range)?J.metres(spot.range)+' away':''
  const loc=[spot.area,dist].filter(Boolean).join(' &nbsp; · &nbsp; ')
  const trackBtn=btn('jtrack '+e.id,pin()+(tracked?'Tracking':'Track'),'q-track',false,'aria-pressed="'+tracked+'"')
  let body='<div class="q-goal"><div>'+tag(loc)+'<h4>'+e.task+'</h4></div>'+trackBtn+'</div>'
  if(pay)body+='<p class="q-job-reward">For '+pay+'</p>'
  if(e.step?.do==='choose'&&spot.here){
   body+='<section class="q-speech"><p>'+(e.step.text||'Make your choice.')+'</p></section><div class="q-choices">'+(e.step.options||[]).map((o,i)=>btn('jchoose '+e.id+' '+i,'<span>'+o.say+'</span><i>›</i>','q-reply')).join('')+'</div>'
  }else if(e.step?.do==='bring'||e.step?.do==='mend'){
   const need=J.missingText(player(),J.stepCost(e.step))
   if(need)body+='<div class="q-call">'+icon('compass')+'<div>'+need+'</div></div>'
  }else if(e.step?.do==='carry'&&g.walker&&!g.walker.swim){
   if(spot.target?.kind!=='parcel')body+=btn('jdrop '+e.id,'Put parcel down','q-alt')
  }else if(e.step?.do==='reach'&&e.record?.expired&&spot.here){
   body+=btn('jretry '+e.id,'Try again','q-alt')
  }else if(e.step?.do==='escort'){
   const esc=J.escortOf?.(e.id)
   if(esc){
    body+='<div class="q-call">'+icon('people')+'<div>'+esc.name+'  ·  '+esc.hp+'/'+esc.maxHp+' hp  ·  '+esc.state+'</div></div>'
    body+=btn('jrestart '+e.id,'Restart escort','q-alt')
   }
  }
  body+=logHtml
  body+=confirm?'<div class="q-abandon">Abandon this job? '+btn('jabandon '+e.id,'Abandon','q-risk')+btn('keep','Keep')+'</div>':btn('confirm','Abandon job','q-drop')
  return head+'<div class="q-body">'+body+'</div>'
 }
 function open(){
  if(!g.p||!g.w)return
  if(g.mode==='play')api.pose()
  api.dialog('quests')
  api.modal('Quest journal','<div id="q-book"></div>','Kingswake',true)
  root=document.getElementById('q-book')
  root.addEventListener('click',click)
 root.addEventListener('focusin',e=>{
  if(!pad.on||pending)return
  const row=e.target.closest('.q-row[data-q^="read "]')
  if(!row)return
  const id=row.dataset.q.slice(5)
  if(id&&id!==selected){selected=id;confirm=false;paint(pages(),false)}
 })
  root.addEventListener('keydown',e=>{
   const area=e.target.closest('nav,aside')
   if(!area||!['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(e.key))return
   e.preventDefault()
   const list=[...area.querySelectorAll('button')],i=list.indexOf(e.target)
   const next=list[(i+list.length+(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1))%list.length]
   next?.click()
   root.querySelector('[data-q="'+next.dataset.q+'"]')?.focus()
  })
  const list=pages(),b=state()
  const near=list.Nearby.find(e=>e.spot.here)
  const jt=g.jobs?.state?.().track;selected=near?.id||bedHere()||b.track||(jt?'job:'+jt:'')||errands().find(o=>o.on)?.id||!g.p.ship?.active&&list.Nearby[0]?.id||list.Active[0]?.id||list.Nearby[0]?.id||list.Rumours[0]?.id||list.Resolved[0]?.id
  tab=selected?.[0]==='~'?'Active':tabs.find(t=>list[t].some(e=>e.id===selected))||'Nearby'
  pending=null;confirm=false
  paint(list,true)
  root.querySelector('nav button[aria-pressed=true]')?.focus({preventScroll:true})
 }
 function click(e){
  const button=e.target.closest('[data-q]')
  if(!button||button.disabled||pending)return
  const [cmd,arg]=button.dataset.q.split(' ')
  g.sound?.play?.('page')
  confirm=false
  if(cmd==='close')return api.resume()
  if(cmd==='tab'){tab=arg;selected=null}
  if(cmd==='read')selected=arg
  if(cmd==='lead'){tab='Rumours';selected=arg}
  if(cmd==='confirm')confirm=true
  // Following an errand lets go of the mystery, and the other way about.
  if(cmd==='jtrack'){
    const jid=arg,jb=g.jobs.state();if(jb.track!==jid){g.lakePin=null;g.hunt='';g.shorePin=null}
    pending={jrev:jb.rev,cmd,expires:performance.now()+2400};root.setAttribute('aria-busy','true')
    g.jobs.track(jid);return
   }
   if(cmd==='jabandon'){
    const jb=g.jobs.state();pending={jrev:jb.rev,cmd,expires:performance.now()+2400};root.setAttribute('aria-busy','true')
    g.jobs.abandon(arg);return
   }
   if(cmd==='jchoose'){
    const [jid,ci]=button.dataset.q.split(' ').slice(1),jb=g.jobs.state()
    pending={jrev:jb.rev,cmd,expires:performance.now()+2400};root.setAttribute('aria-busy','true')
    g.jobs.choose(jid,Number(ci));return
   }
   if(cmd==='jdrop'){
    const jb=g.jobs.state();pending={jrev:jb.rev,cmd,expires:performance.now()+2400};root.setAttribute('aria-busy','true')
    g.jobs.dropParcel(arg);return
   }
   if(cmd==='jretry'){
    const jb=g.jobs.state();pending={jrev:jb.rev,cmd,expires:performance.now()+2400};root.setAttribute('aria-busy','true')
    g.jobs.retry(arg);return
   }
   if(cmd==='jrestart'){
    const jb=g.jobs.state();pending={jrev:jb.rev,cmd,expires:performance.now()+2400};root.setAttribute('aria-busy','true')
    g.jobs.restartEscort(arg);return
   }
   if(cmd==='follow'){
   const b=state();if(b.track)api.send('quest',{id:b.track,op:'track',rev:b.rev});const jt=g.jobs?.state?.().track;if(jt)g.jobs.track(jt)
   api.send('realm',{op:'track',at:g.p.district,rev:g.w.realm?.rev,key:arg});g.lakePin=null;g.hunt='';g.shorePin=null;g.picked=true;api.note('Following  ·  '+(errands().find(o=>o.realm===arg)?.title||'the crown'));return
  }
  // What is put on the chart is what the corner of the screen is about from then on.
  if(cmd==='go'){
   const o=errands().find(o=>o.id===selected)
   if(o?.action){g.goChecklist?.(o.action);return}
  }
  if(cmd==='pin'){
   const o=errands().find(o=>o.id===selected);g.lakePin=g.lakePin?.name===o?.pin?.name?null:o?.pin||null
   if(g.lakePin){const b=state();if(b.track)api.send('quest',{id:b.track,op:'track',rev:b.rev});g.hunt='';g.shorePin=null;g.picked=false}
  }
  if(['choose','track','abandon','stay'].includes(cmd)){
   if(g.p.justice?.until>g.w.time)return api.note('Wait until the watch releases you.')
   const rev=Number(root.dataset.rev)
   // One thing at a time in the corner of the screen: whatever was asked for last.
   if(cmd==='track'&&state().track!==selected){g.lakePin=null;g.hunt='';g.shorePin=null}
   pending={rev,cmd,expires:performance.now()+2400}
   root.setAttribute('aria-busy','true')
   api.send('quest',{id:cmd==='stay'?arg:selected,op:cmd,rev,choice:cmd==='choose'?Number(arg):undefined})
   return
  }
  paint(pages(),true)
  if(cmd==='confirm')root.querySelector('.q-abandon .q-risk,.q-abandon button')?.focus({preventScroll:true})
  else if(cmd==='keep')root.querySelector('[data-q="confirm"]')?.focus({preventScroll:true})
 }
 function transcript(history){
  if(!history.length)return ''
  return '<details><summary>Retrace your steps · '+history.length+'</summary>'+
   history.map(({page,reply})=>'<section>'+tag(place(page.at).name+' · '+place(page.at).area)+'<p>'+page.text+'</p><b>› '+reply.label+'</b>'+(reply.note?'<p>'+reply.note+'</p>':'')+'</section>').join('')+'</details>'
 }
 function lodging(port){
  const id=hospitality(state(),port)
  if(!id)return ''
  const spot=position(port+'.inn'),why=impediment(g.w,player(),spot)
  const full=g.p.hp>=100&&g.p.food>=90
  return '<div class="q-bed">'+tag('Guest of '+spot.area)+'<p>One free stay at the quayside inn restores health and hunger.</p>'+
   (spot.here?btn('stay '+id,why||(full?'Fully rested':'Rest at the inn'),'q-alt',!!why||full):'')+'</div>'
 }
 function detail(entry){
  const {id,story,history,record,page,last,spot}=entry,b=state()
  const origin=place(story.pages.start.at)
  const head=`<div class="q-hero">${panorama(id,story.kind)}<div>${tag(story.kind+' &nbsp; / &nbsp; '+origin.area)}<h3>${story.title}</h3></div></div>`
  if(!page){
   const more=ids.filter(k=>quests[k].requires&&!b.done[k]&&!b.open[k]&&unlocked(quests[k],b,g.p,g.w)&&
    !unlocked(quests[k],{...b,done:{...b.done,[id]:null}},g.p,g.w))
   return head+'<div class="q-body">'+tag('Resolved')+'<h4>'+last.ending+'</h4><p>'+last.after+'</p><p class="q-gain">Received &nbsp; '+rewardText(last.give)+'</p>'+
    more.map(k=>btn('lead '+k,'New lead · '+quests[k].title+' ›','q-alt')).join('')+
    lodging(origin.port)+transcript(history)+'</div>'
  }
  const block=impediment(g.w,player(),spot),here=spot.here,tracked=b.track===id
  const track=page.at==='field'&&!record?'':btn('track',pin()+(tracked?'Tracking':'Track'),'q-track',false,'aria-pressed="'+tracked+'"')
  const range=direction(spot)
  const location=range.includes(spot.area)?range:spot.area+' &nbsp; · &nbsp; '+range
  let content='<div class="q-goal"><div>'+tag(location)+'<h4>'+page.task+'</h4></div>'+track+'</div>'
  if(!last&&here&&!block)content+='<p class="q-memory">'+story.rumor+'</p>'
  if(last)content+='<p class="q-memory">'+last.note+'</p>'
  if(!here||block){
   if(!last)content+='<p>'+story.rumor+'</p>'
   const how=spot.role==='inn'?'Enter the striped inn beside the quay gate.':spot.role==='road'?'Clear the camp, then approach its fire.':spot.who?'Meet '+spot.name+', '+spot.who.title.toLowerCase()+'.':spot.port==='site'?spot.name+' is '+(spot.area.length?'on the shore near '+spot.area+'.':'marked on the chart.'):'Go to '+spot.name+'.'
   content+='<div class="q-call">'+icon('compass')+'<div>'+ (here?block:how)+'</div></div>'
  }else if(g.walker&&(spot.who||g.questFolk?.of(entry))){
   // Said to somebody's face, or with the thing in hand. Not from in here.
   const one=g.questFolk?.of(entry),pay=page.choices.map(c=>c.cost&&!requirement(g.w,player(),entry,{...c,cost:undefined})&&requirement(g.w,player(),entry,c)).find(Boolean)
   content+='<div class="q-call">'+icon('compass')+'<div>'+(one?.thing?'It is right here. Look for the glint, and turn it over.':(spot.who?spot.name:one.name)+' is right here. Go up and talk.')+(pay?' '+pay+'.':'')+'</div></div>'
  }else{
   content+='<section class="q-speech">'+tag(spot.who?spot.name+' &nbsp; / &nbsp; '+spot.who.title:spot.name)+'<p>'+page.text+'</p></section>'
   const final=page.choices.every(c=>c.ending)
   if(final)content+=tag('Choose an ending')
   content+='<div class="q-choices">'+page.choices.map((c,i)=>{
    const why=requirement(g.w,player(),entry,c)
    const lines=[c.cost?'Spend from crew · '+rewardText(c.cost):'',why].filter(Boolean)
    return btn('choose '+i,'<span>'+c.label+lines.map(line=>'<em class="'+(line===why?'q-need':'')+'">'+line+'</em>').join('')+'</span><i>›</i>','q-reply',!!why)
   }).join('')+'</div>'
  }
  if(here&&spot.role==='inn')content+=lodging(spot.port)
  if(record){
   content+=transcript(history)
   content+=confirm?'<div class="q-abandon">Discard this path and start over? '+btn('abandon','Discard','q-risk')+btn('keep','Keep')+'</div>':btn('confirm','Abandon quest','q-drop')
  }
  return head+'<div class="q-body">'+content+'</div>'
 }
 function paint(list,reset=false){
  const b=state(),jRev=g.jobs?.state?.().rev||0,jTrack=g.jobs?.state?.().track||''
  const others=errands(),entries=tab==='Active'?[...list.Active.filter(e=>e.id===b.track||e.jobId&&e.jobId===jTrack),...others,...list.Active.filter(e=>e.id!==b.track&&!(e.jobId&&e.jobId===jTrack))]:list[tab],row=entries.find(e=>e.id===selected)||entries[0]
  selected=row?.id
  const key=JSON.stringify([b.rev,jRev,jTrack,tab,selected,confirm,others.map(o=>[o.id,o.text,o.on]),g.lakePin?.name,list.Nearby.map(e=>e.id),list.Rumours.length,
   row?.story&&row?.spot&&[direction(row.spot),impediment(g.w,player(),row.spot),row.spot.here&&row.page.choices.map(c=>requirement(g.w,player(),row,c))],
   row?.isJob&&[row.entry.task,row.spot?.here,Math.round(row.spot?.range||0)],
   !row?.spot&&row?.story&&bedHere()&&impediment(g.w,player(),position(current()+'.inn')),
   g.p.food>=90&&g.p.hp>=100])
  if(!reset&&key===stamp)return
  if(!reset&&root.querySelector('button:active'))return
  stamp=key
  const focus=document.activeElement?.dataset.q,scroll=root.querySelector('aside')?.scrollTop||0
  const reading=root.querySelector('article')?.scrollTop||0,trail=root.querySelector('details[open]')
  root.dataset.rev=b.rev
  const links=tabs.map(t=>btn('tab '+t,t+' <span>'+(list[t].length+(t==='Active'?others.length:0))+'</span>','',false,'aria-pressed="'+(tab===t)+'"')).join('')
  const rows=entries.map(({id,story,spot,record,isJob,entry,...o})=>{
   if(isJob){
    const k=g.jobs.kindInfo(entry.job.main?'main':entry.job.kind),label=spot?.here?'Here':spot?.area||k.label
    return btn('read '+id,icon(k.icon)+'<span>'+tag(label+(record?' · Job':''))+'<b>'+entry.job.title+'</b></span>'+(jTrack===entry.id?pin():''),'q-row',false,'aria-pressed="'+(id===selected)+'"')
   }
   if(!story)return btn('read '+id,icon(glyph[o.kind])+'<span>'+tag(o.tag)+'<b>'+o.title+'</b></span>'+(o.on?pin():''),'q-row',false,'aria-pressed="'+(id===selected)+'"')
   const start=place(story.pages.start.at)
   const label=spot?.here?'Here':spot?.area||start.area
   return btn('read '+id,icon(glyph[story.kind])+'<span>'+tag(label+(record?' · Active':''))+'<b>'+story.title+'</b></span>'+(b.track===id?pin():''),'q-row',false,'aria-pressed="'+(id===selected)+'"')
  }).join('')
  const empty={Nearby:'Follow a rumour to its source or keep exploring the shoreline.',Active:'Nobody is waiting for you. That will not last.',Rumours:'The lake is quiet. New leads may surface as you travel.',Resolved:'Your decisions and their consequences will be kept here.'}
  root.innerHTML=`<header>${icon('compass')}<h2>Quest journal</h2><nav aria-label="Quest lists">${links}</nav></header>
   <div class="q-pages"><aside aria-label="${tab} quests">${rows||tag('No entries')}${tab==='Rumours'&&unheard?'<p class="q-unheard">'+(unheard===1?'One more is':unheard+' more are')+' being told in towns you have not set foot in.</p>':''}</aside>
   <article aria-live="polite">${row?row.isJob?jobPage(row):row.story?detail(row):errandPage(row):'<div class="q-empty">'+icon('lantern')+'<h3>'+tab+'</h3><p>'+empty[tab]+'</p>'+btn('tab Rumours','Browse rumours','q-alt')+'</div>'}</article></div>
   <footer><span>Choices are yours &nbsp; · &nbsp; Crew stores are shared</span>${btn('close','<kbd>Tab</kbd> Back to the world')}</footer>`
  root.querySelector('aside').scrollTop=scroll
  if(reset&&focus&&root.querySelector('[data-q="'+focus+'"]')&&!focus.startsWith('choose ')){
   root.querySelector('[data-q="'+focus+'"]').focus({preventScroll:true})
  }
  if(!reset){
   if(trail&&root.querySelector('details'))root.querySelector('details').open=true
   root.querySelector('article').scrollTop=reading
   if(focus)root.querySelector('[data-q="'+focus+'"]')?.focus({preventScroll:true})
  }
  root.querySelector('aside button[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
  g.sound?.read?.(root,'.q-speech p,.q-body>p:not(.q-memory)',row?.spot?.here&&row.spot.name)
 }
 function refresh(){
  if(g.mode==='dialog'&&root?.isConnected){
   const list=pages(),b=state()
   let reset=false
   if(pending){
    const jRev=g.jobs?.state?.().rev||0
    if(pending.jrev!=null){
     if(jRev===pending.jrev&&performance.now()<pending.expires)return
     if(jRev!==pending.jrev){
      if(pending.cmd==='jabandon'){tab='Active';selected=null;reset=true}
      if(pending.cmd==='jchoose'){const jid=selected?.startsWith('job:')?selected.slice(4):'';tab=g.jobs?.state?.().done?.[jid]?'Resolved':'Active';reset=true}
     }
     pending=null;root.removeAttribute('aria-busy');paint(list,reset);return
    }
    if(b.rev===pending.rev&&performance.now()<pending.expires)return
    if(b.rev!==pending.rev){
     if(pending.cmd==='choose'){tab=b.done[selected]?'Resolved':'Active';reset=true}
     if(pending.cmd==='abandon'){tab='Rumours';reset=true}
    }
    else api.note('Journal unchanged. Review the requirements and try again.')
    pending=null
    root.removeAttribute('aria-busy')
   }
   paint(list,reset)
  }else if(g.mode==='play'&&g.clock-lastCheck>.65){
   lastCheck=g.clock
   if(g.opening?.quiet||g.first?.hush||g.clean||g.angling?.active||g.clock-lastHint<9||g.walker&&(g.p.justice?.level||roadThreat(g.w,g.walker)))return
   const b=state()
   const about=ids.filter(id=>{const s=quests[id];return s.kind==='Encounter'&&s.requires&&!b.done[id]&&!b.open[id]&&unlocked(s,b,g.p,g.w)})
   const fresh=word&&about.find(id=>!word.has(id));word??=new Set(about)
   if(fresh){word.add(fresh);lastHint=g.clock;api.note('A new rumour  ·  '+quests[fresh].title+'  ·  L');return}
   const near=pages().Nearby.find(e=>!e.isJob&&e.spot.here&&!heard.has(e.id)&&!e.record&&!impediment(g.w,player(),e.spot))
   if(near&&g.first?.step!==1&&(near.spot.port==='field'||!b.track&&!g.jobs?.state?.().track)){
    heard.add(near.id);lastHint=g.clock
    const one=g.questFolk?.of(near)
    api.note(near.spot.who||one?(one?.thing?near.page.task:(one?.name||near.spot.name)+' has something on their mind'):near.spot.port==='field'?'L  ·  On the trail  ·  '+near.story.title:near.page.task)
   }else{
    const id=bedHere()
    if(id&&!heard.has('bed-'+id)){
     heard.add('bed-'+id);lastHint=g.clock
     api.note('A bed is waiting for you at the inn')
    }
   }
  }
 }
 function guide(){
  const b=state()
  if(!b.track)return null
  const entry=readQuest(b.track,b),{story,page}=entry
  const spot=position(page.at)
  // A crew recovery immediately retargets the next unclaimed buoy. Never
  // replace the actual dive interaction or direct swimmers into a filled bed.
  if(entry.id==='soundings'&&page.at==='field'&&page.choices.every(c=>requirement(g.w,player(),entry,c))){
   const target=diveTarget(),n=Object.keys(g.w.salvage||{}).length
   const hint=target?'Dive at the buoy · '+metres(distance(g.walker||g.p.ship,target)):'Look for another shore'
   return {title:story.title,text:n+' recovered · '+hint,target:target&&{...target,y:0}}
  }
  if(entry.id==='pine'&&page.at==='field'){
   const q=g.walker||g.p.ship
   const target=g.w.province.builds.filter(b=>b.done).sort((a,b)=>distance(q,a)-distance(q,b))[0]
   if(!target)return {title:story.title,text:'Find a completed building · B to build'}
   if(distance(q,target)>5)return {title:story.title,text:'Test the beams · '+metres(distance(q,target)),target}
  }
  const why=spot.here&&impediment(g.w,player(),spot)
  const text=spot.here?why||page.task:!Number.isFinite(spot.range)||spot.range>1500?travelHint(spot):spot.name+' · '+metres(spot.range)
  return {title:story.title,text,target:spot.here&&g.questFolk?.of(entry)?.at||spot.door||spot.target}
 }
 // A page that can be read right where somebody is standing. A person comes
 // with a face, the end of a pier does not. role: whose page, or null for a place.
 let seen={at:-9,list:[]}
 const later=new Set()
 // Somebody standing there with a story to tell is not put off until the boat
 // has sailed. The journal says to go up and talk to them, and so one can.
 const inPerson=e=>e.spot.who||g.questFolk?.of(e)?.actor
 function ready(role=null){
  if(g.clock-seen.at>.3){
   const b=state()
   seen={at:g.clock,list:g.p?.justice?.level||g.p?.hp<=0?[]:pages().Nearby.filter(e=>!e.isJob&&e.spot.here&&!(g.first?.step===1&&!e.record&&!inPerson(e))&&(e.spot.port!=='field'||e.record&&b.track===e.id&&e.page.choices.some(c=>!requirement(g.w,player(),e,c)))&&(e.spot.role!=='road'||!impediment(g.w,player(),e.spot)))}
  }
  return seen.list.find(e=>(e.spot.who?e.spot.role:null)===role&&(e.record||!later.has(e.id)||g.questFolk?.of(e)?.actor)&&(!g.questFolk||g.questFolk.near(e)))
 }
 // What it costs is only fair to say. What comes of it is not known yet.
 const offer=c=>c.cost?'Costs '+rewardText(c.cost):''
 function talk(entry,more){
  const one=g.questFolk?.of(entry)
  // Some pages are something to do before they are something to read.
  if(g.toll?.before(one?.key,one,()=>talk(entry,more)))return
  if(g.handiwork?.before(keyFor(entry),entry,()=>talk(entry,more)))return
  if(entry.spot.who||armed(g.p))api.stow?.()
  seen.at=-9
  const {id,story,page,spot,record}=entry,{who}=spot,npc=who&&g.townAt?.()?.npc.findIndex(n=>n.role===spot.role)
  const face=one?one.actor:who&&npc>=0?g.towns?.person(spot.port,npc)?.actor:null
  api.converse({id:spot.port,name:spot.area},{id:spot.role||'trail',face,
   talk:{name:who?who.name+', '+who.title.toLowerCase():one?.name||page.task,title:story.title,tale:story.title,nodes:{first:{text:page.text,leave:record?'Take your leave':'Not today',
    choices:[...page.choices.map((c,i)=>({say:c.label,line:i,step:true,why:requirement(g.w,{...player(),tool:who?'hands':g.p.tool},entry,c),extra:offer(c)})),...(more?[{say:spot.role==='market'?'Buy or sell goods':'Something else',more:1}]:[])]}}},
   leave:()=>{if(!record)later.add(id)},
   pick:c=>{if(c.more){more();return true}if(c.line===undefined)return;choose(entry,c.line,more,face);return true}})
 }
 function choose(entry,line,more,face,live=false){
  const one=g.questFolk?.of(entry)
  const {id,story,spot}=entry,rev=state().rev,from=performance.now()
  api.send('quest',{id,op:'choose',rev,choice:line})
  const wait=setInterval(()=>{
   if(!live&&g.mode!=='dialog')return clearInterval(wait)
   const b=state();if(b.rev===rev){if(performance.now()-from>2400){clearInterval(wait);if(!live)api.resume()}return}
   clearInterval(wait);seen.at=-9
   const next=readQuest(id,b),last=next.last
   if(!next.page)return api.converse({id:spot.port,name:spot.area},{id:spot.role||'trail',face,talk:{name:face?(one?.name||spot.name)+', '+last.ending:last.ending,title:story.title,tale:story.title,nodes:{first:{text:last.after,tail:'Received &nbsp; '+rewardText(last.give),leave:'Go on',choices:[]}}}})
   next.spot=position(next.page.at)
   if(next.spot.here&&next.spot.port!=='field'&&next.spot.role===spot.role)return talk(next,more)
   api.resume();g.places?.say(story.title,last.note||next.page.task,{kind:'Written down',time:7,note:next.page.task+'  ·  '+direction(next.spot)})
  },60)
 }
 // For what is done with the hands: the page of that name, if it is the one to
 // read and this is the place for it; what stands in the way; and the answer.
 const keyFor=e=>e.id+'/'+Object.keys(e.story.pages).find(k=>e.story.pages[k]===e.page)
 function currently(key){
  const [id,name]=key.split('/'),b=state();if(!b.open?.[id])return null
  const e=readQuest(id,b);if(!e.page||e.page!==e.story.pages[name])return null
  e.spot=position(e.page.at);return e
 }
 const whyNot=key=>{const e=currently(key);if(!e)return 'Not now';const no=impediment(g.w,player(),e.spot);if(no)return no;const all=e.page.choices.map(c=>requirement(g.w,{...player(),tool:e.spot.who?'hands':g.p.tool},e,c));return all.every(Boolean)?all[0]:''}
 const faceOf=e=>{const n=e.spot.who&&g.townAt?.()?.npc.findIndex(n=>n.role===e.spot.role);return g.questFolk?.of(e)?.actor||(n>=0?g.towns?.person(e.spot.port,n)?.actor:null)}
 const settle=(key,line)=>{const e=currently(key);if(e&&!whyNot(key))choose(e,line,null,faceOf(e),true)}
 // One free night for whoever has done the town a good turn.
 function bed(){const id=bedHere();return id&&(g.p.hp<100||g.p.food<90)&&!impediment(g.w,{...player(),tool:'hands'},position(current()+'.inn'))?id:null}
 const sleep=id=>{api.stow?.();setTimeout(()=>api.send('quest',{id,op:'stay',rev:state().rev}),180)}
 // Who in this town could do with a hand, for anybody who asks at the bar.
 const leads=()=>pages().Nearby.filter(e=>!e.isJob&&!e.record&&e.page.at!=='field').map(e=>{const {who,name,area}=e.spot,one=g.questFolk?.of(e);return {title:e.story.title,who:who?.name||one?.name||'',where:who||one?area:name,at:one?.at||e.spot}})
 return {current:currently,why:whyNot,settle,read:key=>{const e=currently(key);if(e)talk(e)},open,refresh,guide,state,pinned:()=>!!state().track,ready,talk,bed,sleep,leads,kindnesses:()=>pages().Resolved.length}
}
