import {crowns} from '../shared/purse.js'
import {winterLine} from '../shared/iceLock.js'
import {questions,signal} from '../shared/shoal.js'
import {orders,rankOf,reinstatement} from '../shared/orders.js'
import {parcels} from '../shared/parcels.js'
import {shores} from '../shared/harbors.js'
import './quests.css'
import {grades} from '../shared/holds.js'
import {icon} from './icons.js'
import {pad} from './pad.js'
const tabs=['Nearby','Active','Rumours','Resolved','Orders']
const glyph={Mystery:'lantern',Survival:'wood',Expedition:'compass',Intrigue:'people',Encounter:'food'}
const btn=(cmd,label,cls='',disabled=false,attrs='')=>`<button type="button" data-q="${cmd}" class="${cls}" ${disabled?'disabled':''} ${attrs}>${label}</button>`
const tag=text=>'<small>'+text+'</small>'
const metres=n=>n>999?(n/1000).toFixed(1)+' km':Math.ceil(n)+' m'
const pin=()=>'<i class="q-diamond" aria-hidden="true"></i>'
export function createQuests(g,api){
 let root,selected,tab,confirm=false,stamp='',pending=null
 const player=()=>g.walker?{...g.p,travel:g.walker}:g.p
 function pages(){
  const list=g.jobs.list()
  list.Orders=Object.values(orders).map(order=>{
   const {id,name,ranks}=order,rank=rankOf(g.p,order),card=g.p.jobs?.orders?.[id]
   const tag=!order.quests.length?'They have not found you yet':rank?ranks[rank-1].name:card?.state==='expelled'?'Expelled':card?'Left':'Open to you'
   return {id:'~'+id,title:name,tag,rank,card,order}
  })
  return list
 }
 function orderPage({order,rank,tag:status,card},list){
  const {id,name,colour,mark,house,ranks,line}=order,next=ranks[rank]
  const standing=card?.standing||0,expelled=card?.state==='expelled',held=Object.keys(card?.held||{}).length
  const work=e=>e.job.order===id&&!e.job.contact
  const task=list.Active.find(work)||list.Rumours.find(work),tracked=task&&task.id===g.jobs.state().track
  const head=`<div class="q-hero q-plain q-order" style="--ink:${colour}">${icon(mark)}<div>${order.quests.length?tag(house):""}<h3>${name}</h3></div></div>`
  if(!order.quests.length)return head+'<div class="q-body"><p>'+status+'</p></div>'
  const note=['cutwardens','redwake'].includes(id)?'<p class="q-oath">If the watch records an offence while you have a Redwake contract open, the Cutwardens expel you. It costs '+crowns(reinstatement)+' to return.</p>':''
  const restore=expelled?'Pay '+crowns(reinstatement)+' and return':card?'Rejoin':'Join'
  const act=rank||expelled?btn('confirm',rank?'Leave order':'Make amends','q-alt'):btn('jjoinOrder '+id,restore,'q-alt')
  const decide='<div class="q-abandon">'+(rank?'Leave and keep your place? ':'Take the money from your purse? ')+btn((rank?'jleaveOrder ':'jatone ')+id,rank?'Leave':restore,'q-risk',!rank&&g.p.gold<reinstatement)+btn('keep','Cancel')+'</div>'
  const where=order.directions?'<p>'+order.directions+'</p>':''
  const service=rank?'<span class="q-ranks">'+ranks.map((r,i)=>`<i class="${i<rank?'earned':''}"></i>`).join('')+'</span>'+ranks[rank-1].gives:held?held+' on hold. Return to pick up where you left off.':line
  const goal=task?'<div class="q-goal"><div>'+tag(task.job.title)+'<h4>'+task.task+'</h4></div>'+btn('jtrack '+task.id,pin()+(tracked?'Tracking':'Track'),'q-track',false,'aria-pressed="'+tracked+'"')+'</div>':rank?'<p>'+(order.quests.length&&standing>=order.quests.length?'Your work here is done.':'No call for you just yet.')+'</p>':''
  const local=[...list.Active,...list.Rumours].filter(e=>e.job.order===id&&e.job.contact).sort((a,b)=>a.spot.range-b.spot.range)
  const ports=local.length?'<p>Port work pays locally. Only the house story earns rank.</p>'+local.map(e=>{
   const home=shores[e.job._giver.place],label=home.name+' · '+e.job.title
   return '<div class="q-goal"><div>'+tag(label)+'<h4>'+e.task+'</h4></div>'+btn('jtrack '+e.id,pin()+(e.id===g.jobs.state().track?'Tracking':'Track'),'q-track')+'</div>'
  }).join(''):''
  const step=next&&!expelled&&(!card||rank)?'<p>'+tag(rank?'Next rank · '+next.name+' · '+standing+' / '+next.need:'On joining · '+next.name)+next.gives+'</p>':''
  return head+'<div class="q-body" style="--ink:'+colour+'"><div class="q-goal"><div>'+tag(status)+'<h4>'+service+'</h4></div>'+(confirm?'':act)+'</div>'+(confirm?decide:'')+where+goal+step+note+ports+'</div>'
 }
 function errands(){
  const out=[],w=g.w,me=g.walker||g.p.ship
  const first=g.jobs.outing()
  if(first)out.push(first)
  const far=o=>me&&Number.isFinite(o.x)?Math.hypot(o.x-me.x,o.z-me.z):Infinity
  const b=g.p.bale
  if(b){
   const to=shores[b.to]
   out.push({id:'~bale',kind:'Expedition',tag:'Parcel',title:parcels[b.from][0],text:'Take it to the market at '+to.name+' for '+crowns(b.pay)+'.',range:far(to),pin:{x:to.x,z:to.z,name:to.name}})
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
  const track=o.pin&&o.range>80?btn('pin',pin()+(g.lakePin?.name===o.pin.name?'Marked':'Mark on the chart'),'q-track',false,'aria-pressed="'+(g.lakePin?.name===o.pin.name)+'"'):''
  const go=o.action?btn('go',o.action.label,'q-alt'):''
  return `<div class="q-hero q-plain">${icon(glyph[o.kind])}<div>${tag(o.tag)}<h3>${o.title}</h3></div></div><div class="q-body"><div class="q-goal"><div>${tag(near)}<h4>${o.text}</h4></div>${track}</div>${go}${o.more?'<p>'+o.more+'</p>':''}</div>`
 }
 function jobPage(row){
  const e=row,J=g.jobs,jb=J.state(),k=J.kindInfo(e.job.main?'main':e.job.kind),pay=e.job.main?'':J.bundleText(e.reward)
  const head='<div class="q-hero q-plain">'+icon(k.icon)+'<div>'+tag(k.label+(e.spot?.area?' &nbsp; / &nbsp; '+e.spot.area:''))+'<h3>'+e.job.title+'</h3></div></div>'
  const logHtml=e.logs?.length?'<details open><summary>Notes · '+e.logs.length+'</summary><ul class="q-job-log">'+e.logs.map(l=>'<li>'+l+'</li>').join('')+'</ul></details>':''
  if(e.done){
   return head+'<div class="q-body">'+tag('Resolved')+(e.after?'<p>'+e.after+'</p>':'')+(pay?'<p class="q-gain">Received &nbsp; '+pay+'</p>':'')+logHtml+'</div>'
  }
  const tracked=jb.track===e.id,spot=e.spot||{},dist=spot.camp||(spot.here?'Here':Number.isFinite(spot.range)?J.metres(spot.range)+' away':'')
  const loc=[spot.area,dist].filter(Boolean).join(' &nbsp; · &nbsp; ')
  const trackBtn=btn('jtrack '+e.id,pin()+(tracked?'Tracking':'Track'),'q-track',false,'aria-pressed="'+tracked+'"')
  let body='<div class="q-goal"><div>'+tag(loc)+'<h4>'+e.task+'</h4></div>'+trackBtn+'</div>'
  if(e.offer)return head+'<div class="q-body">'+body+'<p>'+(e.job.rumour||e.job.offer||'')+'</p></div>'
  if(pay)body+='<p class="q-job-reward">For '+pay+'</p>'
  const trick=e.step?.trick
  if(questions[trick]&&spot.here){
   body+='<p>'+signal(trick,g.walker||g.p.ship,g.w,e.record)+'</p>'
   for(const [i,line] of questions[trick].entries())body+=btn('jhail '+e.id+' '+i,line,'q-alt')
  }
  if(e.step?.trick==='quay'&&!e.record.impound&&!e.record.paid&&!g.walker&&g.p.ship?.active&&!g.p.own){
   const berth=jb.done['shoal.alderman']?.e==='berth'
   body+='<p>Ease below 5 mph. '+(berth?'Use the quiet berth 75 to 110 m off the scales.':'Show the tag when you slow.')+' Fog or a shuttered lamp after dark can hide the tray.</p>'
   body+=btn('jhail '+e.id+' 0',e.record.stowed?'Stowed under ice':'Hide the tray · 6 hold spaces','q-alt',!!e.record.stowed)
   body+=btn('jhail '+e.id+' 2',e.record.shutter?'Open the lamp':'Shutter the lamp','q-alt')
   if(e.record.warn)body+=btn('jhail '+e.id+' 1','Pay the watch · '+crowns(4),'q-alt')
  }
  if(e.step?.do==='choose'&&spot.here){
   body+='<section class="q-speech"><p>'+(e.step.text||'Make your choice.')+'</p></section><div class="q-choices">'+(e.step.options||[]).map((o,i)=>{
    const why=J.why(e,o)
    return btn('jchoose '+e.id+' '+i,'<span>'+o.say+(o.cost?' · '+J.bundleText(o.cost):'')+(why?'<em>'+why+'</em>':'')+'</span><i>›</i>','q-reply',!!why)
   }).join('')+'</div>'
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
  if(!e.job.main)body+=confirm?'<div class="q-abandon">Abandon this job? '+btn('jabandon '+e.id,'Abandon','q-risk')+btn('keep','Keep')+'</div>':btn('confirm','Abandon job','q-drop')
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
   const area=e.target.closest('nav,aside,article')
   if(!area||!['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(e.key))return
   e.preventDefault()
   const list=[...area.querySelectorAll('button:enabled')],i=list.indexOf(e.target)
   if(area.matches('nav')&&e.key==='ArrowDown'||area.matches('article')&&e.key==='ArrowLeft')return root.querySelector('aside [aria-pressed=true]')?.focus()
   if(area.matches('aside')){
    if(e.key==='ArrowRight')return root.querySelector('article button:enabled')?.focus()
    if(e.key==='ArrowLeft'||!i&&e.key==='ArrowUp')return root.querySelector('nav [aria-pressed=true]')?.focus()
   }
   if(area.matches('article'))return list[(i+list.length+(e.key==='ArrowUp'?-1:1))%list.length]?.focus()
   const next=list[(i+list.length+(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1))%list.length]
   next?.click()
   root.querySelector('[data-q="'+next.dataset.q+'"]')?.focus()
  })
  const list=pages()
  const first=g.jobs.outing()
  selected=first?.id||g.jobs.state().track||list.Active.find(e=>e.job.main)?.id||list.Nearby[0]?.id||list.Active[0]?.id
  tab=first?'Active':tabs.find(t=>list[t].some(e=>e.id===selected))||'Nearby'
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
  if(cmd==='confirm')confirm=true
  if(cmd.startsWith('j')){
   if(cmd==='jtrack'){g.lakePin=null;g.hunt='';g.shorePin=null}
   pending={rev:g.jobs.state().rev,cmd,expires:performance.now()+2400}
   root.setAttribute('aria-busy','true')
   const op={jhail:'hail',jjoinOrder:'joinOrder',jleaveOrder:'leaveOrder',jatone:'atone',jtrack:'track',jabandon:'abandon',jchoose:'choose',jretry:'retry',jrestart:'restartEscort',jdrop:'dropParcel'}[cmd]
   g.jobs[op](arg,Number(button.dataset.q.split(' ')[2]))
   return
  }
  // What is put on the chart is what the corner of the screen is about from then on.
  if(cmd==='go'){
   const o=errands().find(o=>o.id===selected)
   if(o?.action){g.goChecklist?.(o.action);return}
  }
  if(cmd==='pin'){
   const o=errands().find(o=>o.id===selected);g.lakePin=g.lakePin?.name===o?.pin?.name?null:o?.pin||null
   if(g.lakePin){g.hunt='';g.shorePin=null;g.picked=false}
  }
  paint(pages(),true)
  if(cmd==='confirm')root.querySelector('.q-abandon button:enabled')?.focus({preventScroll:true})
  else if(cmd==='keep')root.querySelector('[data-q="confirm"]')?.focus({preventScroll:true})
 }
 function paint(list,reset=false){
  const b=g.jobs.state(),others=errands(),entries=tab==='Active'?[...list.Active,...others]:list[tab]
  const row=entries.find(e=>e.id===selected)||entries[0]
  selected=row?.id
  const key=JSON.stringify([b.rev,tab,selected,confirm,others.map(o=>[o.id,o.text]),g.lakePin?.name,list.Nearby.map(e=>e.id),list.Rumours.length,row?.task,row?.spot?.here,Math.round(row?.spot?.range||0),row?.step?.options?.map(o=>g.jobs.why(row,o))])
  if(!reset&&key===stamp)return
  if(!reset&&root.querySelector('button:active'))return
  stamp=key
  const focus=document.activeElement?.dataset.q,scroll=root.querySelector('aside')?.scrollTop||0
  const reading=root.querySelector('article')?.scrollTop||0,trail=root.querySelector('details[open]')
  const links=tabs.map(t=>btn('tab '+t,t+' <span>'+(list[t].length+(t==='Active'?others.length:0))+'</span>','',false,'aria-pressed="'+(tab===t)+'"')).join('')
  const rows=entries.map(o=>{
   const {id,job,spot}=o
   if(o.order)return btn('read '+id,icon(o.order.mark)+'<span>'+tag(o.tag)+'<b>'+o.title+'</b></span>','q-row q-order',false,'aria-pressed="'+(id===selected)+'" style="--ink:'+o.order.colour+'"')
   if(!job)return btn('read '+id,icon(glyph[o.kind])+'<span>'+tag(o.tag)+'<b>'+o.title+'</b></span>','q-row',false,'aria-pressed="'+(id===selected)+'"')
   const k=g.jobs.kindInfo(job.main?'main':job.kind),label=job.main?k.label:spot?.here?'Here':spot?.area||k.label
   return btn('read '+id,icon(k.icon)+'<span>'+tag(label)+'<b>'+job.title+'</b></span>'+(b.track===id?pin():''),'q-row',false,'aria-pressed="'+(id===selected)+'"')
  }).join('')
  const empty={Nearby:'Follow a rumour to its source or keep exploring the shoreline.',Active:'Nobody is waiting for you. That will not last.',Rumours:'The lake is quiet. New leads may surface as you travel.',Resolved:'Your decisions and their consequences will be kept here.'}
  root.innerHTML=`<header>${icon('compass')}<h2>Quest journal</h2><nav aria-label="Quest lists">${links}</nav></header>
   <div class="q-pages"><aside aria-label="${tab} quests">${rows||tag('No entries')}</aside>
   <article aria-live="polite">${row?row.order?orderPage(row,list):row.job?jobPage(row):errandPage(row):'<div class="q-empty">'+icon('lantern')+'<h3>'+tab+'</h3><p>'+empty[tab]+'</p>'+(list.Rumours.length?btn('tab Rumours','Browse rumours','q-alt'):'')+'</div>'}</article></div>
   <footer>${winterLine(g.p.ship,g.w.time).replaceAll('&','&amp;').replaceAll('<','&lt;')} ${btn('close','<kbd>Tab</kbd> Back to the world')}</footer>`
  root.querySelector('aside').scrollTop=scroll
  if(reset&&focus&&root.querySelector('[data-q="'+focus+'"]')){
   root.querySelector('[data-q="'+focus+'"]').focus({preventScroll:true})
  }
  if(!reset){
   if(trail&&root.querySelector('details'))root.querySelector('details').open=true
   root.querySelector('article').scrollTop=reading
   if(focus)root.querySelector('[data-q="'+focus+'"]')?.focus({preventScroll:true})
  }
  root.querySelector('aside button[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
  g.sound?.read?.(root,'.q-speech p,.q-body>p',row?.spot?.here&&row.spot.name)
 }
 function refresh(){
  if(g.mode!=='dialog'||!root?.isConnected)return
  const b=g.jobs.state()
  if(pending){
   if(pending.rev===b.rev&&performance.now()<pending.expires)return
   if(pending.cmd==='jabandon')tab='Rumours'
   if(pending.cmd==='jchoose')tab=b.done[selected]?'Resolved':'Active'
   pending=null;root.removeAttribute('aria-busy');paint(pages(),true)
   if(tab==='Orders'&&!root.contains(document.activeElement))root.querySelector('aside [aria-pressed=true]')?.focus()
  }else paint(pages())
 }
 return {open,refresh}
}
