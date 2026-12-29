import {pad} from './pad.js'
import {asset} from './asset.js'
import {ensurePortText} from './dialogueStream.js'
import {harbourNotes,wares} from '../shared/market.js'
import './realm.css'
import {marketPage} from './marketBook.js'
import {loadAtlas} from './atlas.js'
import {icon} from './icons.js'
import {stage} from './parley.js'
import {
 towns,stories,houses,shores,ids,isPort,realmNPC,openRealmState,traveler,realmHelp,
 chapter,influence,disposition,rank,regard,sealCount,petition,missing,bundle,quote,sale,counter,
 nextLetter,objectiveFor,realmObjective,distanceKm,finished,rites,witnesses,succession,flotilla,postscripts,convoyStep,passage,mediation,resolution,
 supper,tables,tableAt,welcome,audienceLine,realmHashes
} from '../shared/realm.js'

import {carried} from '../shared/goods.js'
import {goods} from '../shared/rules.js'
import {again,sayAgain} from '../shared/smallTalk.js'
import {weatherAt} from '../shared/skies.js'
import {hourOf} from '../shared/attend.js'

const books=new WeakMap()
const roles=['local','market','court']
const tabs={local:'Resident',market:'Market',court:'Court',wake:'King’s wake',book:'Voyages',ports:'Ports'}
const name=id=>shores[id].name
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const note=s=>'<div class="lr-note">'+s+'</div>'
const tag=s=>'<div class="lr-tag">'+s+'</div>'
const title=s=>'<h3>'+s+'</h3>'
const speech=s=>'<blockquote>“'+s+'”</blockquote>'
const copy=s=>'<p>'+s+'</p>'
const aside=s=>'<section class="lr-inset">'+s+'</section>'
const row=(a,b)=>'<div class="lr-row">'+a+b+'</div>'
const lead=(over,head,body='')=>tag(over)+title(head)+(body?speech(body):'')
const positive=s=>'<span class="lr-good">'+s+'</span>'
const dim=s=>'<span class="lr-dim">'+s+'</span>'
const action=(label,key,cls='',why='')=>'<button type="button" class="'+cls+'" data-realm="'+key+'"'+(why?' disabled title="'+escape(why)+'"':'')+'>'+label+'</button>'
const link=(label,key)=>action(label,key,'lr-link')
const primary=(label,key,why='')=>action(label+'<i>›</i>',key,'lr-choice lr-primary',why)+(why?note(why):'')
const choice=(text,detail,key,why='')=>action('<span>'+text+(detail?note(detail):'')+'</span><i>›</i>',key,'lr-choice',why)+(why?note(why):'')
const section=(left,right)=>'<div class="lr-split"><aside>'+left+'</aside><article>'+right+'</article></div>'
const pin=(a,k,label='Track')=>link(icon('compass')+(a.track===k?'Tracking · Clear':label),a.track===k?'track':'track '+k)
const road=(id,to)=>{
 if(!isPort(id)||to===id)return to===id?'Here':''
 const bearing=Math.atan2(shores[to].x-shores[id].x,shores[id].z-shores[to].z)
 return '≈ '+distanceKm(id,to).toFixed(1)+' km · '+['N','NE','E','SE','S','SW','W','NW'][Math.round(bearing*4/Math.PI+8)%8]
}
const chip=(h,s=houses[h].name)=>'<span style="color:'+houses[h].color+'">'+s+'</span>'
const sailing=()=>note('At the pier, '+(pad.on?'choose Ship on the wheel':'press N')+' to board. Open the chart and select your destination to plot a course.')
const trackTo=(a,k,to,id)=>row(link(name(to)+' · '+road(id,to),'ports '+to),pin(a,k))+(isPort(id)&&id!==to&&distanceKm(id,to)>1?sailing():'')
function arrival(r,a,id,role){
 return ids.find(k=>stories[k].to===id&&stories[k].role===role&&a.letters[k]===1&&r.tales[k]?.choice==null)
}
// How often each of them has been spoken to, and who has already been heard on the
// subject of rain. What they opened with the first time can always be asked for.
const spoken=new Map(),had=new Set()
function greeting(g,id,role){
 const q=g.walker,key=id+role,n=spoken.get(key)||0;if(!q||!again[id]?.[role])return ''
 spoken.set(key,n+1)
 const hour=hourOf(g.w.time)
 return sayAgain(id,role,n,{had,rain:weatherAt(g.w.time,q.x,q.z).rain>.3,night:hour>1480||hour<-60})
}
const now=(s,role,text)=>s.line&&s.lineFor===role&&s.panel!=='first'?s.line:text
const back=(s,role,label)=>s.line&&s.lineFor===role&&s.panel!=='first'?link(label,role+' first'):''
// Something has been carried here for this person.
export const business=(g,role)=>{const r=g.w.realm,a=g.p.realm,id=g.p.district;return !!(r&&a&&(arrival(r,a,id,role)||role==='market'&&a.bale?.to===id))}
function pageFor(g,role){
 const {w,p}=g,id=p.district
 if(!isPort(id))return 'book'
 if(Object.hasOwn(tabs,role))return role
 if(w.realm?.tales[id]?.choice!=null&&!w.realm.tales[id].closed)return 'local'
 const k=roles.find(x=>w.realm&&p.realm&&arrival(w.realm,p.realm,id,x))
 if(k)return k
 return p.realm?.bale?.to===id?'market':'local'
}
export function openRealm(g,hooks,role){
 hooks.modal('The eighteen shores','<div id="lr"></div>','Kingswake',true)
 const root=document.getElementById('lr')
 const s={root,hooks,met:!!role,id:g.p.district,port:g.p.district||g.p.realm?.seen.at(-1)||'west',page:pageFor(g,role),panel:''}
 books.set(g,s)
 if(role&&isPort(s.id)){s.line=greeting(g,s.id,role);s.lineFor=role}
 if(g.w.realm&&g.p.realm)s.reply=arrival(g.w.realm,g.p.realm,s.id,s.page)
 // Whoever looks at the counter remembers its prices on the next one.
 if(isPort(s.id)&&g.p.travel)hooks.send('market',{op:'look'})
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-realm]')
  if(!b||b.disabled)return
  g.sound?.play?.('page')
  click(g,s,b.dataset.realm)
 })
 root.addEventListener('keydown',e=>{
  if(!e.target.closest('nav')||!['ArrowRight','ArrowLeft'].includes(e.key))return
  e.preventDefault()
  const list=[...root.querySelectorAll('nav button:enabled')]
  list[(list.indexOf(e.target)+(e.key==='ArrowLeft'?-1:1)+list.length)%list.length]?.click()
  root.querySelector('nav .lr-sel')?.focus()
 })
 render(g,s,true)
 root.querySelector('nav .lr-sel')?.focus({preventScroll:true})
}
export function refreshRealm(g){
 const s=books.get(g)
 if(s?.root.isConnected&&!s.root.querySelector('button:active'))render(g,s,false)
}

function click(g,s,cmd){
 const [op,key,val]=cmd.split(' '),p=g.p,r=g.w.realm
 const send=(op,fields={})=>s.hooks.send('realm',{op,at:s.id,rev:s.rev,...fields})
 if(op==='quests')return g.quests.open()
 if(op==='leave')return s.hooks.resume()
 if(op==='track')return send('track',{key:key||''})
 if(op==='trade')return s.hooks.send('market',{op:key,k:val,n:+cmd.split(' ')[3]})
 if(op==='act'){
  if(key==='pack'){if(s.coin)g.purse?.why('Parcel from '+name(s.id));send(key,{key:val,coin:s.coin===true})}
  else if(key==='toast')send(key,{choice:+val})
  else if(key==='escort')send(key,{choice:+val,use:cmd.split(' ')[3]||''})
  else if(key==='rule')send(key,{key:val,confirm:true})
  else if(key==='read'){s.panel=s.id;send(key,{choice:+val})}
  else if(key==='answer')send(key,{key:s.reply,choice:+val})
  else send(key)
  return
 }
 if(op==='reply'){
  s.reply=key
  if(key)s.page=stories[key].role
 }else if(op==='coin')s.coin=key==='yes'
 else if(op==='table'){
  s.page='book'
  s.entry='tables'
  s.table=key
  s.reply=''
 }
 else if(op==='choose')s.confirm=key
 else if(op==='port')s.port=key
 else if(op==='entry')s.entry=key
 else{
  s.page=op
  s.panel=key||''
  s.reply=''
  s.confirm=''
  if(op==='ports'&&key)s.port=key
  if(op==='book')s.entry=key
  if(op==='wake'&&!key&&witnesses[s.id]&&!r?.shrines[s.id])s.panel=s.id
  if(op==='market'&&!key&&r&&p.realm)s.reply=arrival(r,p.realm,s.id,op)
  if(op==='court'&&r&&p.realm)s.reply=arrival(r,p.realm,s.id,op)
 }
 render(g,s,true)
}

function render(g,s,navigated){
 const {root}=s
 if(s.id!==g.p.district){
  Object.assign(s,{id:g.p.district,page:pageFor(g),panel:'',reply:'',confirm:''})
  navigated=true
 }
 const w=g.w.realm?g.w:{...g.w,realm:openRealmState()},r=w.realm,p=g.p.realm?g.p:{...g.p,realm:traveler()},a=p.realm
 const {page,id}=s,land=isPort(id),town=towns[id]
 const fleet=convoyStep(r,p)
 if(realmHashes){
  const miss=[id,s.port,s.reply,s.table,fleet.target].filter(k=>isPort(k)&&realmHashes[k]&&!towns[k]?.petition)
  if(miss.length)Promise.all(miss.map(k=>ensurePortText(k).catch(()=>{}))).then(()=>{if(s.root?.isConnected){s.signature='';render(g,s,true)}})
 }
 const signature=JSON.stringify([r.rev,w.market?.[id],p.prices,p.ship.port,p.ship.active,p.ship.goods,carried(p),a,p.gear,p.skills,land&&petition(w,id,p),s.reply&&mediation(w,p,s.reply).why,
  g.players?.map(x=>[x.id,x.name,x.district,x.realm?.bale?.to])])
 if(!navigated&&s.signature===signature)return
 s.rev=r.rev
 s.signature=signature
 const nav=Object.entries(tabs).map(([key,label])=>{
  const notice=key==='local'&&r.tales[id]?.choice!=null&&!r.tales[id].closed||key==='market'&&a.bale?.to===id||
    key==='wake'&&(witnesses[id]&&!r.shrines[id]||id==='crown'&&!r.rule)||arrival(r,a,id,key)||
    !!finished(r)&&fleet.target===id&&(key===fleet.role||key==='book')||
    (key==='local'||key==='book')&&tables[id]&&!supper(p,id).why
  return action(label+(notice?'<sup>◆</sup>':''),key,page===key?'lr-sel':'',!land&&roles.includes(key)?'Make landfall':'')
 }).join('')
 let body
 speaker=''
 if(roles.includes(page)&&land){
  const k=arrival(r,a,id,page)
  const via=s.reply&&stories[s.reply]?.to===id&&stories[s.reply].role===page&&r.tales[s.reply]
  const pending=k?choice('From '+name(k)+' · '+stories[k].name,'Open the letter','reply '+k):''
  const fleetHere=finished(r)&&fleet.target===id&&fleet.role===page
  const summon=fleetHere?row(tag('The moth boats'),link('Meet the guild fleet ›','book moths')):''
  const content=via?reply(w,p,s):pending+summon+({local:resident,market:market,court:court})[page](w,p,s)
  body=audience(w,id,page,content)
 }else if(page==='ports')body=portsPage(w,p,s)
 else if(page==='wake')body=wake(w,p,s,g)
 else body=journal(w,p,s,g.players||[])
 const balance=carried(p),stores=Object.keys(goods).map(k=>'<span title="'+bundle({[k]:balance[k]})+'">'+icon(k)+balance[k]+'</span>').join('')
 const prevEl=document.activeElement?.closest?.('[data-realm]')
 const prev=prevEl?.dataset.realm
 const prevRow=prevEl?.closest?.('.mk-row')
 const prevRowIdx=prevRow?[...root.querySelectorAll('.mk-row')].indexOf(prevRow):-1
 const prevAns=root.querySelector('.pl-answers')?.scrollTop||0
 const scroll=root.querySelector('aside')?.scrollTop||0
 const article=root.querySelector('article')
 const offset=article?.scrollTop||0
 const oldHeading=article?.querySelector('h3')?.textContent
 root.innerHTML='<header>'+seal(land?town.house:'keel')+'<div>'+tag(land?town.bench:'Passage book')+
  '<h2>'+(land?name(id):'The eighteen shores')+'</h2></div><div class="lr-stock">'+stores+'</div></header>'+
  '<nav aria-label="Lake society">'+nav+'</nav>'+body+
  '<footer>'+row('<span>'+icon('compass')+escape(realmObjective(w,p)[1])+'</span>',(g.quests?link('Quests · L','quests'):'')+link('Leave','leave'))+'</footer>'
 // Face to face there is no book, only the two of you. Anybody else's words are read in the book.
 const near=g.parley?.on&&g.talking&&speaker===id+g.talking&&stage(root,g,{leave:(s.reply||page!==g.talking&&roles.includes(g.talking)?action('Something else',g.talking,'lr-choice leave'):'')+action('Take your leave','leave','lr-choice leave')})
 // The book's own look belongs to the book.
 root.id=near?'face':'lr';root.parentElement.parentElement.classList.toggle('parley',!!near)
 const aside=root.querySelector('aside:not(.pl-answers)')
 if(aside&&s.lastPage===page)aside.scrollTop=scroll
 if(aside&&navigated){
  const item=aside.querySelector('.lr-sel')
  if(item&&(item.offsetTop<aside.scrollTop||item.offsetTop+item.offsetHeight>aside.scrollTop+aside.clientHeight))
   aside.scrollTop=Math.max(0,item.offsetTop-aside.clientHeight*.35)
 }
 if(!navigated&&oldHeading===root.querySelector('article h3')?.textContent)(root.querySelector('article')||{}).scrollTop=offset
 if(navigated&&s.lastPage!==page)root.parentElement.scrollTop=0
 s.lastPage=page
 g.sound?.read?.(root,near?'.pl-line :is(.did,blockquote),.pl-answers p':'article blockquote,article p',land&&towns[id][page]?.name)
 const ans=root.querySelector('.pl-answers')
 if(ans&&s.lastPage===page)ans.scrollTop=prevAns
 if(prev){
  const enabled=[...root.querySelectorAll('[data-realm]:enabled')]
  let b=enabled.find(b=>b.dataset.realm===prev)
  if(!b&&prevRowIdx>=0){
   const rows=[...root.querySelectorAll('.mk-row')]
   for(let d=0;d<rows.length&&!b;d++){
    for(const i of d?[prevRowIdx+d,prevRowIdx-d]:[prevRowIdx])if(rows[i])b=b||rows[i].querySelector('[data-realm]:enabled')
   }
  }
  ;(b||root.querySelector('nav .lr-sel'))?.focus({preventScroll:true})
 }
}
let speaker=''
function audience(w,id,role,body){
 speaker=id+role
 const h=chapter(id),npc=realmNPC(id,role),n=regard(w.realm,id)
 const queen=id==='rook'&&role==='court'&&w.realm.rule==='march'
 return '<div class="lr-audience"><figure>'+portrait(id,role)+'<figcaption>'+tag(queen?'Queen of the lake':npc.title)+
  '<strong>'+(queen?'Queen Vey':npc.name)+'</strong>'+row(chip(h),rank(n)+' · '+n+'/4')+'</figcaption></figure><article>'+body+'</article></div>'
}
function resident(w,p,s){
 const {id}=s,t=w.realm.tales[id],q=stories[id],a=p.realm,chosen=resolution(id,t?.choice)
 if(s.panel==='about'||s.panel==='more'){
  const l=again[id].about,more=s.panel==='more'
  return lead('Home',name(id),l[+more])+(more?'':action('And what else?','local more','lr-choice'))+action('Show me the harbour ledger','ports '+id,'lr-choice')+action('Something else','local','lr-choice leave')
 }
 const intro=lead('A favour · '+name(id),q.name,now(s,'local',q.opening)),ask=back(s,'local','Tell me about '+q.name[0].toLowerCase()+q.name.slice(1)+' again')
 if(!t)return intro+aside(row(tag('Carry a letter'),dim(road(id,q.to)))+copy('Find '+towns[q.to][q.role].name+' in '+name(q.to)+'.')+
  sailing()+note('4 crowns on your return · Your answer can sway two houses.'))+(s.met?primary('I’ll take it','act favor'):note('Speak to '+towns[id].local.name+' in '+name(id)+' to accept this.'))+
  ask+link('Tell me about '+name(id),'local about')
 const step=nextLetter(w.realm,p,id)
 if(!chosen||!t.closed&&step.at!==id)return intro+aside(tag(step.title)+
  trackTo(a,id,step.at,id)+note(chosen?'A friend answered. Collect the reply there to bring it back.':'Carry the letter ashore and open '+tabs[step.role]+'. Anyone on your voyage can pick up a copy here.'))+ask+link('Tell me about '+name(id),'local about')
 if(!t.closed)return lead('An answer from '+name(q.to),q.name)+aside(tag(chosen.label)+speech(chosen.answer))+
  primary('Tell '+towns[id].local.name.split(' ')[0]+' · 4 crowns','act return')
 const heard=a.friends.includes(id)
 const table=tableAt(id),dinner=supper(p,table)
 return lead('Homecoming · '+name(id),q.name,heard?now(s,'local',chosen.home):chosen.home)+aside(row(tag(heard?'Your keepsake':'A gift for you'),
   heard?link('Table of friends · '+(3-dinner.absent.length)+'/3','table '+table):'')+
  title(q.token)+note('Unlocks a personal commission here at a friend’s price.'))+
  (heard?(!dinner.why?primary('Stay for supper','table '+table):'')+row(link('See the market','market goods'),link('Read the letter','book '+id))+link('Tell me about '+name(id),'local about'):
   primary('Accept the keepsake','act listen'))
}
function reply(w,p,s){
 const k=s.reply,t=w.realm.tales[k],q=stories[k],chosen=resolution(k,t.choice),third=mediation(w,p,k)
 const intro=lead('A letter from '+name(k),q.name,chosen?chosen.answer:q.reply)
 return intro+(chosen?aside(tag('Your crew chose · '+chosen.label)+trackTo(p.realm,k,k,s.id)+note('Bring the reply back to '+towns[k].local.name+'.')):
  note('One choice for the crew. Houses change their prices at ±2.')+
  q.options.map(({label,side},i)=>{
   const lose=q.options[1-i].side
   return choice(label,chip(side,'+1 '+houses[side].name)+' &nbsp; · &nbsp; −1 '+houses[lose].name,'act answer '+i)
  }).join('')+
  action('<span>'+third.label+note(third.why||positive('+1 standing here · No house takes sides'))+'</span><i>›</i>','act answer 2','lr-choice',third.why))+
  link('Back to '+tabs[s.page].toLowerCase(),'reply')
}
function court(w,p,s){
 const r=w.realm,{id}=s,t=towns[id],h=t.house,q=petition(w,id,p),signed=r.seals[id]
 const policy=houses[h].name+' · '+disposition(influence(r,h))+' ('+influence(r,h)+')'
 const session=witnesses[id]&&!r.shrines[id]?link('Hear testimony ›','wake'):
  id==='crown'&&!r.rule?link('Claim the chair ›','wake vote'):''
 // The same words come up in every court. Said once, in plain ones.
 if(s.panel==='terms')return title('What the words mean')+[
  ['Seal','Each of the 18 ports can give your crew its seal, once. Pay for the work the port asks for, or do the deed it names. '+t.court.name+' keeps the seal of '+name(id)+'.'],
  ['What a seal is worth','No duty on parcels bought in that port, personal commissions at its market, and +1 with the house it belongs to.'],
  ['Duty','1 or 2 extra crowns on each parcel you buy. Forts charge it, and so does any port whose house has you at −2 or lower.'],
  ['Houses',Object.values(houses).map(h=>h.name).join(', ')+'. Each port belongs to one of the three. The letters you deliver raise one house and lower another. At +2 parcels cost 1 crown less, at −2 they cost 1 more.'],
  ['The succession','The king died without an heir. With 5 seals, 2 letters answered and the 4 testimonies read, your crew can vote in Corvenne on who rules. The vote happens once and changes prices everywhere.']
 ].map(([k,v])=>aside(tag(k)+copy(v))).join('')+link('Back to the court','court')
 const current=audienceLine(w,id),earlier=s.panel==='earlier'
 return row(tag(chip(h,policy)),session)+title(t.bench)+speech(earlier?t.petition:now(s,'court',current))+
  back(s,'court','What is before the court?')+(current!==t.petition?link(earlier?'News from court':'Before the vote',earlier?'court':'court earlier'):'')+
  (signed?aside(tag('Seal granted · '+t.work)+copy(t.done)+note('Duty lifted · Personal commission available at market.')):
   aside(row(tag('Petition for a seal'),dim(sealCount(r)+' / 18'))+title(t.work)+
    copy(q.credit?positive(q.how+' · Recognized in full'):bundle(q.cost)+' or '+q.how[0].toLowerCase()+q.how.slice(1))+
    note('Opens commissions, lifts duty and gives +1 to '+houses[h].name+'.'))+
   primary(q.credit?'Present your deed':'Fund the petition','act seal',q.why))+
   row(link('The succession','wake vote'),link('Houses & tolls','wake houses'))+link('What do seals, duty and houses mean?','court terms')
}
function market(w,p,s){
 const {id}=s,t=towns[id],r=w.realm,a=p.realm,f=a.bale,held=r.store[id]
 const {duty,order}=counter(w,p,id)
 // Somebody with a parcel for this counter has come about the parcel.
 const panel=s.panel==='goods'||s.panel!=='trade'&&f?.to!==id?'goods':'trade'
 let body=row(tag('Market'+(duty?' · Duty +'+duty+' on parcels':'')),link(panel==='trade'?'Buy and sell goods':f?'Your parcel':'Carry a parcel for pay','market '+(panel==='trade'?'goods':'trade')))
 if(panel==='goods'){
  return body+speech(now(s,'market',t.line))+marketPage(w,p,id)+
   row(tag('For yourself'),'')+choice(order.name+(order.batch?' × '+order.batch:''),bundle(order.cost)+' · Personal · '+order.desc,'act order',order.why)
 }
 if(f){
  const q=sale(w,f,id,false,p)
  body+=title(towns[f.from].ware)+copy(name(f.from)+' → '+name(f.to)+' · '+f.pay+' crowns')+
   (q.back?note('You are at the packing quay. Your full payment can be returned.'):
    q.match?positive('Buyer waiting · '+t.market.name):trackTo(a,'bale',f.to,id))+
   choice(q.back?'Unpack for '+bundle(f.cost):'Sell here · '+bundle(q.reward),q.back?'Full refund':q.match?'Agreed price · +1 local delivery':'Off route · Lower price','act sell')
  if(!q.back)body+=choice('Give as relief','+1 '+houses[t.house].name+' · +1 local delivery'+(r.rule==='light'?' · 3 crowns':' · No payment'),'act relief')
  body+=choice('Leave for a friend','Anyone can collect here, even after you leave.','act store',held?'Store occupied':'')
 }else{
  const deal=k=>quote(w,p,id,k,s.coin===true),near=deal('near')
  if(held)body+=choice('Collect '+towns[held.from].ware,'In the shared store · Bound for '+name(held.to),'act take')
  body+=title(t.ware)+speech(now(s,'market',t.line))+
   row(tag('One parcel · '+bundle(near.cost)),link(s.coin?'Use materials':'Use crowns','coin '+(s.coin?'no':'yes')))+
   ['near','far'].map(k=>{
    const q=deal(k)
    const friend=welcome(p,q.to)
    return action('<span>Pack for '+name(q.to)+note(road(id,q.to)+(q.fair?' · Fair bonus included':'')+
      (friend?' · '+positive('+'+bundle(friend)) :''))+'</span><b>'+q.pay+' '+icon('gold')+'</b>','act pack '+k,'lr-choice',q.why)
   }).join('')+(near.why?note(near.why):'')+
   note('Prices hold at sea. The fairs move after '+(3-r.sales%3)+' more '+(r.sales%3===2?'delivery':'deliveries')+'. Each traveller can carry one parcel at a time.')
 }
 return body
}

function listItem(text,detail,key,selected){
 return action('<span>'+text+note(detail)+'</span><i>›</i>',key,'lr-item'+(selected?' lr-sel':''))
}
function convoy(w,p){
 const r=w.realm,{at,leg,end,target,carry,role}=convoyStep(r,p),a=p.realm,id=p.district
 const history=(r.moths||[]).map(({from,choice})=>{
  const q=flotilla[from]
  return row(tag(name(from)),note(q.legs[choice].label))
 }).join('')
 if(end)return audience(w,'west','local',lead('The moth boats · Seventeen families',flotilla.west.legs[r.moths.at(-1).choice].label)+
   copy(postscripts[at])+positive(flotilla.west.legs[r.moths.at(-1).choice].detail)+aside(history)+link('Return to voyages','book log'))
 const q=flotilla[at],speaker=realmNPC(target,role)
 let content=row(tag('The moth boats · '+(leg+1)+' / 5'),link('All voyages','book log'))+title(q.title)
 if(!finished(r)||!carry||at!==id){
  content+=copy('Seventeen families have passage out of Corvenne. One has no papers. Guide their little boats the length of the lake.')+
   aside(tag(!finished(r)?'Bring one favour home first':carry?'Lead the convoy':'Join the convoy')+
    copy('Meet '+speaker.name+' in '+name(target)+'.')+trackTo(a,'moths',target,id))+
   note('The crew can change pilots at each stop. Meet them where the last leg began to take the lead.')+(history?aside(history):'')
 }else{
  content+=speech(q.voice)+note('Choose together. Each decision stands for the whole voyage.')+
   q.legs.map((_,i)=>{
    const {label,detail,to,cost,met,consume,condition,credit,why}=passage(w,p,i)
    const alt=met?positive((consume?'Spend ':'Use ')+condition):bundle(cost)+(condition?' or '+condition:'')
    const head=isPort(to)?name(to)+' · '+label:label
    return choice(head,(alt?alt+'<br>':'')+detail,'act escort '+i+' '+(met?credit:''),why)
   }).join('')
 }
 return audience(w,target,role,content)
}
function company(w,p,s){
 const a=p.realm,k=s.table||tableAt(s.id)||'west',t=tables[k],{chosen,absent,why}=supper(p,k)
 const leave=link('All voyages','book log')
 const detail='At these three ports, every parcel you deliver to its named buyer brings a gift for shared stores.'
 if(!why)return audience(w,k,'local',row(tag('Supper in '+name(k)),leave)+
  title(t.name)+speech(t.scene)+note('Your own toast · '+detail)+t.toasts.map(({label,gift},i)=>
   choice(label,positive('+'+bundle(gift))+' · Permanent personal choice','act toast '+i)).join(''))
 const list=Object.keys(tables).map(key=>{
  const dinner=supper(p,key)
  return listItem(tables[key].name,name(key)+' · '+(dinner.chosen?positive('+'+bundle(dinner.chosen.gift)):
    dinner.absent.length?3-dinner.absent.length+' / 3':positive('Invited')),'table '+key,key===k)
 }).join('')
 const seats=t.guests.map(id=>{
  const friend=a.friends.includes(id)
  return action('<span>'+towns[id].local.name+note(name(id)+' · '+(friend?positive(stories[id].token):stories[id].name))+
    '</span><i>›</i>',w.realm.tales[id]?'book '+id:'ports '+id,'lr-item')
 }).join('')
 const body=row(tag('Supper in '+name(k)),leave)+title(t.name)+
  (chosen?copy(chosen.line)+aside(tag(chosen.label)+positive('+'+bundle(chosen.gift))+' · '+detail):
   absent.length?copy('Bring word home to each of these three people. Hear their endings yourself, even if a friend carried the letters. They’ll set a place for you in '+name(k)+'.'):
    aside(tag('You’re invited')+trackTo(a,'table-'+k,k,s.id)+copy(detail)))+seats
 return section(tag('Table of friends · '+a.friends.length+'/18')+list,body)
}
function journal(w,p,s,players){
 const r=w.realm,a=p.realm,id=p.district,open=Object.keys(r.tales).filter(k=>!r.tales[k].closed)
 const entries=[...(a.bale?['bale']:[]),'log','moths','tables',...open,...Object.keys(r.tales).filter(k=>r.tales[k].closed)]
 const k=entries.includes(s.entry)?s.entry:entries.includes(a.track)&&a.track!=='moths'?a.track:entries[0]
 if(k==='moths')return convoy(w,p)
 if(k==='tables')return company(w,p,s)
 const list=entries.map(key=>{
  if(key==='tables')return listItem('Table of friends',a.friends.length+' keepsakes · '+Object.keys(a.tables||{}).length+' / 6 suppers','entry tables',false)
  if(key==='moths'){
   const {target,end,leg}=convoyStep(r,p)
   return listItem('The moth boats',end?positive('Home in West Reach'):name(target)+' · '+leg+'/5','entry moths',false)
  }
  const t=r.tales[key],q=stories[key]
  const heading=q?q.name:key==='log'?'Ship’s company':towns[a.bale.from].ware
  const follow=q?nextLetter(r,p,key):null
  const detail=q?t.closed?positive(a.friends.includes(key)?q.token:'Return for a keepsake'):name(follow.at)+' · '+tabs[follow.role]:
   key==='log'?finished(r)+' favours done · '+a.delivered+' deliveries':'On board · '+name(a.bale.to)
  return listItem(heading,detail,'entry '+key,k===key)
 }).join('')
 let body=''
 if(k==='log'){
  body=lead('Your voyage · '+a.seen.length+' / 18 shores','Ship’s company')+
   note(realmHelp)+aside(row(tag('Keepsakes · '+a.friends.length+'/18'),positive(a.friends.length>=3?'+1 crown per sale':'3 earn +1 per sale'))+
   players.map(u=>row(escape(u.name),dim((isPort(u.district)?name(u.district):'Away')+(u.realm?.bale?' → '+name(u.realm.bale.to):'')))).join(''))+
   Object.entries(r.store).map(([key,f])=>row(link('Stored at '+name(key),'ports '+key),note(towns[f.from].ware+' → '+name(f.to)))).join('')+
   (r.log.length?tag('Latest news')+r.log.map(line=>note(escape(line))).join(''):link('Meet your first resident','ports '+(id||'west')))
 }else if(k==='bale'){
  const f=a.bale
  body=lead('From '+name(f.from),towns[f.from].ware)+copy('Agreed · '+f.pay+' crowns at '+name(f.to))+
   aside(tag('Paid · '+bundle(f.cost))+trackTo(a,k,f.to,id))+
   copy('Return unopened goods for a full refund at the packing quay. Another market pays 2 crowns, accepts relief or holds the parcel for a friend.')+
   (isPort(id)?primary('Visit this market','market'):'')
 }else{
  const story=stories[k],t=r.tales[k],step=nextLetter(r,p,k),chosen=resolution(k,t.choice),complete=t.closed&&a.friends.includes(k)
  const current=step.at===id
  body=lead(name(k)+' · '+towns[k].local.name,story.name)+
   (complete?positive(story.token):aside(row(tag(step.title),pin(a,k))+row(link(name(step.at)+' · '+tabs[step.role],'ports '+step.at),
    current?link('Speak now',''+step.role):dim(road(id,step.at)))))+
   speech(story.opening)+(chosen?tag(towns[story.to][story.role].name+' · '+name(story.to))+copy(story.reply)+tag(chosen.label)+speech(chosen.answer):'')+
   (t.closed?tag('Homecoming')+copy(chosen.home):'')
 }
 return section(tag('Letters & cargo · '+open.length+' open')+'<div class="lr-list">'+list+'</div>',body)
}

// Trace the real survey once. The dotted line measures separation, never a
// navigable channel. In particular, the western islands hide many shoals.
let coast='',loading
function mapOf(id,k){
 const point=key=>Math.round(shores[key].x/100)+' '+Math.round(shores[key].z/100)
 const dots=ids.map(key=>{
  const big=key===k||key===id
  return '<g data-realm="port '+key+'" transform="translate('+point(key)+')"><title>'+name(key)+'</title><circle r="12" fill="transparent"/><circle r="'+(big?9:5)+'" fill="'+(key===k?'#ffde95':key===id?'#fff':houses[chapter(key)].color)+'" stroke="#192b29" stroke-width="2"/>'+
   (big?'<circle r="14" fill="none" stroke="#fff0bc" stroke-width="2"/>':'')+'</g>'
 }).join('')
 return '<svg viewBox="-440 -165 880 332" class="lr-map" role="img" aria-label="Lake ports, '+name(k)+' marked in gold">'+
  '<defs><pattern width="32" height="32" patternUnits="userSpaceOnUse" id="lr-grid"><path d="M0 32V0H32" fill="none" stroke="#eecc9625"/></pattern></defs>'+
  '<path d="'+coast+'" fill-rule="evenodd" fill="#18393d" stroke="#bca773" stroke-width="1.3"/>'+
  '<rect x="-450" y="-175" width="900" height="350" fill="url(#lr-grid)"/>'+
  (isPort(id)&&k!==id?'<path d="M'+point(id)+'L'+point(k)+'" stroke-dasharray="5 5" stroke="#ffe0a3" stroke-width="2.2"/>':'')+dots+
  '<path fill="#f7d297" d="M379 -98l10 -40 10 40-10 -8Z"/><text x="389" y="-75" text-anchor="middle" font-size="22" fill="#ffe2ae">N</text></svg>'
}
async function getCoast(){
 const {coast:rings}=await loadAtlas()
 return rings.filter(ring=>ring.length>90).map(ring=>{
  let last,points=[]
  for(const [x,z] of ring){
   if(last&&(x-last[0])**2+(z-last[1])**2<350**2)continue
   points.push(Math.round(x/100)+' '+Math.round(z/100))
   last=[x,z]
  }
  return points.length>=3?'M'+points.join(' ')+'Z':''
 }).join('')
}
function portsPage(w,p,s){
 const id=p.district,a=p.realm,r=w.realm,k=isPort(s.port)?s.port:'west',t=towns[k],q=stories[k],h=t.house
 if(!coast&&!s.mapRequested){
  s.mapRequested=true
  ;(loading??=getCoast()).then(path=>{
   coast=path
   const map=s.root.querySelector('.lr-map')
   if(map)map.outerHTML=mapOf(s.id,s.port)
  }).catch(()=>{loading=null})
 }
 const list=ids.map(key=>{
  const signed=r.seals[key],visited=a.seen.includes(key)
  return listItem((signed?positive('◆ '):visited?'◇ ':'')+name(key),towns[key].ware+' · '+(key===id?'Here':rank(regard(r,key))),'port '+key,k===key)
 }).join('')
 const log=harbourNotes(p,k)
 const quotes=rows=>rows.map(({k,n})=>wares[k].name+(n==null?'':' <b>'+n+'</b>')).join(' · ')
 const trade=log?aside(tag('Day '+(log.day+1)+' · Crowns per crate')+
  copy('<b>Buys dear</b> · '+quotes(log.buys))+copy('<b>Sells cheap</b> · '+quotes(log.offers))):''
 const detail=chip(h)+(isPort(id)?' · '+road(id,k):'')
 const body=row(tag(detail),pin(a,'port-'+k,'Mark port'))+title(name(k))+trade+mapOf(id,k)+
  note('Select a shore · Sailing distance above · Line shows bearing only')+row(tag(t.bench),r.seals[k]?positive('Seal held'):dim(bundle(t.cost)))+
  copy(t.court.name+' · '+t.work)+
  row(tag(t.ware),dim(counter(w,p,k).order.name))+copy('Buyers in '+name(t.near)+' and '+name(t.far)+'.')+
  row(tag(q.name),dim(t.local.name))+copy('A letter for '+towns[q.to][q.role].name+' in '+name(q.to)+'.')+
  (id===k?row(link('Visit resident','local'),link('Open market','market')):'')
 return section(tag('Shores · '+a.seen.length+' seen · '+sealCount(r)+' seals')+'<div class="lr-list">'+list+'</div>',body)
}
function housesPage(r){
 return lead('Friends & rivals','Three houses')+copy('Each seal gives its house one voice. Letters change two scores. Relief at any foreign market restores one voice to its house.')+
  Object.entries(houses).map(([k,h])=>{
   const n=influence(r,k)
   return aside(row(tag(chip(k)),dim(disposition(n)+' · '+n))+note(ids.filter(id=>chapter(id)===k).map(name).join(', '))+copy(h.benefit))
  }).join('')+
  note('At +2, parcels cost 1 crown less. At −2, unsealed courts charge 1 more. Forts add a second duty until won over. A seal lifts all duties here. House benefits follow the vote in Corvenne.')
}
function election(w,p,s){
 const r=w.realm,at=p.district==='crown'
 if(s.confirm&&!r.rule){
  const h=houses[s.confirm]
  return lead('The final vote · Corvenne',h.motion)+copy(h.law)+aside(tag('Permanent law')+copy(h.benefit))+
   copy('This settles the succession for everyone on this voyage.')+
   primary('Affix the five seals','act rule '+s.confirm,succession(r,s.confirm).why)+link('Reconsider','choose')
 }
 return lead('Corvenne · The vacant chair','A kingdom by water')+copy('When the king died without an heir, the lords closed the roads. The last guilds fled by water. Now the pilots have called all eighteen shores to speak.')+
  aside(succession(r).tasks.map(([task,n,m])=>row(task,n>=m?positive('◆ '+m+' / '+m):dim(n+' / '+m))).join(''))+
  note('Bring two of your five seals from your chosen house. Its standing must be neutral or better. Vote in Corvenne.')+
  Object.entries(houses).map(([k,h])=>{
   const why=succession(r,k).why
   return choice(h.motion,chip(k)+' · '+sealCount(r,k)+' seals · '+influence(r,k)+' voices<br>'+h.benefit,
    at&&!why?'choose '+k:'wake houses',at&&why||'')
  }).join('')
}
function wake(w,p,s,g){
 const r=w.realm,id=p.district,a=p.realm,k=s.panel||(!r.rule&&witnesses[id]&&!r.shrines[id]?id:'vote')
 if(rites.includes(k)&&k===id&&!r.shrines[k]){
  const q=witnesses[k]
  return audience(w,k,'court',row(tag('Testimony · '+q.place),link('All stations','wake vote'))+title(q.name)+speech(q.voice)+
   aside(copy(q.clue))+tag(q.question)+
   '<div class="lr-options">'+q.choices.map(([line],i)=>action(line,'act read '+i,'lr-choice')).join('')+'</div>')
 }
 if(rites.includes(k)&&k===id&&r.shrines[k]&&!r.rule){
  const q=witnesses[k],next=objectiveFor(w,p,'wake')?.[2]
  const passage=next&&rites.includes(next)?row(tag('Next testimony'),dim(road(id,next)))+copy('Find '+towns[next].court.name+' in '+name(next)+'.')+sailing()+pin(a,'wake'):''
  return audience(w,k,'court',tag('Heard · '+q.name)+(q.choices[a.did?.[k]]?'<p class="did">'+q.choices[a.did[k]][1]+'</p>':'')+speech(q.reading)+aside(row(tag('Yours to carry'),positive('◆ '+rites.filter(key=>r.shrines[key]).length+' / '+rites.length))+title(q.relic)+note('One of the accounts that must be heard before Corvenne can vote. The others can wait until your sails take you there.')+passage)+link('All stations','wake vote'))
 }
 const left=row(tag('Pilgrimage'),r.rule?'':pin(a,'wake'))+rites.map(key=>
  listItem((r.shrines[key]?positive('◆ '):'')+name(key),r.shrines[key]?witnesses[key].relic:road(id,key)||witnesses[key].name,'wake '+key,key===k)).join('')+
  listItem('Corvenne',r.rule?'The settlement':'The succession','wake vote',k==='vote')+
  listItem('Three houses','Standing & duties','wake houses',k==='houses')
 let body
 if(k==='houses')body=housesPage(r)
 else if(rites.includes(k)){
  const q=witnesses[k]
  body=lead(name(k)+' · '+q.place,q.name)+
   (r.shrines[k]?aside(tag(q.relic)+copy(q.reading)+(q.choices[a.did?.[k]]?copy(q.choices[a.did[k]][1]):''))+speech(q.voice)+
    row(link('Next station','wake '+(rites.find(key=>!r.shrines[key])||'vote')),link('See the vote','wake vote')):
    copy('Speak with '+towns[k].court.name+' on this shore. All four accounts can be heard in any order.')+trackTo(a,'port-'+k,k,id))
 }else if(r.rule){
  const h=houses[r.rule]
  body=lead('Corvenne · '+h.name,h.motion)+copy(h.ending)+aside(tag('Law of the lake')+copy(h.law)+positive(h.benefit))+
   row(link('Other shores','ports'),link('Our voyage','book'))
 }else body=election(w,p,s)
 return section(left,body)
}

const heraldry={
 keel:'M5 32Q24 40 43 30L36 39H15ZM22 31V8Q35 17 36 27ZM18 30L8 27L18 15ZM7 44Q12 40 18 44T30 44T41 44',
 light:'M15 34V20L12 17 24 7 36 17 33 20V34L36 38H12ZM13 18H35M12 34H36M24 21Q33 30 24 32Q17 31 24 21ZM7 14L2 10M7 24H1M41 14L46 10M41 24H47',
 march:'M10 10V22L14 25V38H34V25L38 22V10H32V15H27V10H21V15H16V10ZM21 38V30Q24 25 27 30V38M11 22H37M7 42H41'
}
function seal(h){
 return `<svg viewBox="0 0 60 66" class="lr-seal" aria-hidden="true"><path d="M30 2Q46 9 57 7L54 38Q52 51 30 63Q8 51 6 38L3 7Q14 9 30 2Z"
 fill="${houses[h].color}" fill-opacity=".15" stroke="#d8b16f"/><path fill="#0003" d="M30 3V62Q8 51 6 38L3 7Q14 9 30 3Z"/>
 <path d="${heraldry[h]}" transform="translate(8 7) scale(.92)" fill="none" stroke="#f5d699" stroke-width="1.6" stroke-linejoin="round"/></svg>`
}
// Everybody with a name as they are met on the quay. tools/people/portraits.mjs takes the pictures.
const portrait=(id,role)=>`<img src="${asset(`/folk/portraits/${id}-${role}.webp`)}" alt="${realmNPC(id,role).name}" width="660" height="840" decoding="sync">`
