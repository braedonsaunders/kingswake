import {harbourNotes,wares} from '../shared/market.js'
import './realm.css'
import {marketPage} from './marketBook.js'
import {loadAtlas} from './atlas.js'
import {icon} from './icons.js'
import {stage} from './parley.js'
import {
 towns,stories,houses,shores,ids,isPort,realmNPC,openRealmState,traveler,realmHelp,
 chapter,influence,disposition,rank,regard,sealCount,petition,missing,bundle,quote,sale,counter,
 nextLetter,realmObjective,distanceKm,finished,rites,witnesses,succession,flotilla,postscripts,convoyStep,passage,mediation,resolution,
 supper,tables,tableAt,welcome,audienceLine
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
const trackTo=(a,k,to,id)=>row(link(name(to)+' · '+road(id,to),'ports '+to),pin(a,k))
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
  if(key==='pack')send(key,{key:val,coin:s.coin===true})
  else if(key==='toast')send(key,{choice:+val})
  else if(key==='escort')send(key,{choice:+val,use:cmd.split(' ')[3]||''})
  else if(key==='rule')send(key,{key:val,confirm:true})
  else if(key==='read')send(key,{choice:+val})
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
 const prev=document.activeElement?.dataset.realm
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
 if(prev){
  const b=[...root.querySelectorAll('[data-realm]:enabled')].find(b=>b.dataset.realm===prev)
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
  note('4 crowns on your return · Your answer can sway two houses.'))+(s.met?primary('I’ll take it','act favor'):note('Speak to '+towns[id].local.name+' in '+name(id)+' to accept this.'))+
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
 if(g&&rites.includes(k)&&k===id&&r.shrines[k]&&g.talking==='court'&&g.parley?.on){
  const q=witnesses[k]
  return audience(w,k,'court',tag('Heard · '+q.name)+(q.choices[a.did?.[k]]?'<p class="did">'+q.choices[a.did[k]][1]+'</p>':'')+speech(q.reading)+aside(row(tag('Yours to carry'),positive('◆ '+rites.filter(key=>r.shrines[key]).length+' / '+rites.length))+title(q.relic)+note('One of the accounts that must be heard before Corvenne can vote. The others can wait until your sails take you there.')))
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
// Layered cuts for each sitter. Highlights face the lake. Keep the horizon,
// collar and eyes at the same levels as the player turns between speakers.
const locks={black:'#161c22',dark:'#382523',silver:'#948f7e',chestnut:'#5f3223',copper:'#8e4124'}
const skins=[
 ['#f5bf87','#db8856','#96503b','#552c2a'],
 ['#f0ab6e','#c77546','#82403a','#45252a'],
 ['#e99958','#b56332','#743529','#42252a'],
 ['#cb814e','#99502c','#602d28','#301d23']
]
const dyes=[['#215252','#072129'],['#79392a','#301e24'],['#414355','#141929'],['#825533','#321e1b'],['#4a5840','#182323']]
// Sky, horizon, disc, shallows, deep water. A few clear nights are reserved
// for the lantern ports. See the same colors again on a return journey.
const skies={
 dawn:['#385457','#c47f56','#ffeab4','#bd9462','#555953'],
 marsh:['#2e5660','#92a898','#fff6c7','#99b1a6','#40646a'],
 dusk:['#362939','#b44930','#ffe597','#ca7252','#593936'],
 stars:['#121731','#32466b','#fff5d1','#64789a','#29334c'],
 mist:['#465f76','#b8bdbb','#fff9e5','#becac6','#446363'],
 smoke:['#362731','#88423c','#f68340','#a45939','#4a3739'],
 pine:['#333c35','#a98b56','#ffea9e','#a29871','#345250'],
 violet:['#2d2444','#935470','#ffdc98','#966579','#413858']
}
const skiesByPort={west:'dawn',oak:'pine',veil:'marsh',thorn:'dusk',cairn:'mist',elm:'smoke',
 lamp:'stars',saint:'mist',salt:'pine',kiln:'smoke',rook:'dusk',white:'mist',crown:'violet',
 bell:'stars',pine:'pine',tarn:'marsh',drift:'dawn',ash:'smoke'}
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const cut=(fill,d,more='')=>'<path fill="'+fill+'" d="'+d+'" '+more+'/>'
const etch=(color,width,d,opacity=1)=>cut('none',d,'stroke="'+color+'" stroke-width="'+width+'" opacity="'+opacity+'"')
function backdrop(id,seed){
 const kind=shores[id].kind
 const sky=skiesByPort[id],night=sky==='stars',marsh=sky==='marsh',smoke=sky==='smoke'
 const skyline=['fort','capital','abbey','glass','forge','market'].includes(kind)
 const needles=(x,y,h)=>`<path transform="translate(${x} ${y}) scale(${h/100})" d="M-1 0L-1-19 -18-16 -8-25 -13-23 -5-34 -16-30 -2-51 -12-45 -4-62 -8-59 -2-79 0-100 5-69 3-70 11-45 4-54 7-45 15-31 5-35 17-19 11-20 20-12 2-15 2 0Z"/>`
 const spire=(x,y,i)=>`<g transform="translate(${x} ${y})">`+
  cut('#38413e','M0 0H16V92H0Z')+cut('#946846','M11 0H16V92H11Z')+
  cut('#2b3637',kind==='fort'?'M-2 4V-6H2V-1H5V-6H11V-1H14V-6H18V4Z':kind==='forge'?'M1 0H15L13-22H4Z':'M-4 1H20L12-14 8-'+(i%2?40:26)+' 4-15Z')+
  cut('#f7bf65','M5 11V6Q7 2 9 6V11ZM5 23V18H8V23Z')+'</g>'
 const x=night?272:marsh?226:204+seed*13%65,y=night?87:smoke?160:sky==='mist'?95:124
 const r=night?43:sky==='mist'?57:marsh?73:seed%3===0?94:81
 const sparks=repeat(58,i=>`<circle cx="${(i*97+seed)%360}" cy="${(i*i*31)%196}" r="${i%4*.38+.35}" fill="${smoke?'#ff9964':'#ffedc4'}" opacity="${.22+i%13*.06}"/>`)
 const reed=(x,h)=>`<g transform="translate(${x} 321) scale(${h/140})"><path d="M0 0Q2-70 12-140M2-22Q-2-56-18-80M4-44L26-99" stroke="#17292a" stroke-width="2" fill="none"/><path d="M10-145L6-109Q7-104 11-106L15-143Z" fill="#242a2a"/></g>`
 return cut('url(#lr-sky)','M0 0H360V450H0Z')+
  (night||smoke?sparks:'')+
  `<circle cx="${x}" cy="${y}" r="${r+11}" fill="#ffdc99" opacity=".16"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#lr-sun)"/>
   <circle cx="${x}" cy="${y}" r="${r+6}" fill="none" stroke="#f9dc92" stroke-width=".7"/>`+
  etch('#ffe9bc',1,'M14 73H121L57 76 92 78H0M265 114H369M303 117H342M293 86H360M269 87H286M9 151H136M40 156H100',night?.25:.54)+
  cut(skies[sky][1],'M317 90L365 81V104L281 106 310 103 252 101 299 97 280 95Z','opacity=".53"')+
  cut(skies[sky][4],'M0 182L24 171 48 177 53 174 61 178 103 169 165 202 229 190 255 198 263 194 293 188 304 181 313 182 328 175 346 178 367 165V238H0Z','opacity=".62"')+
  cut(skies[sky][4],'M0 182L74 190 99 213 228 212 285 202 316 193 373 188V238H0Z')+
  '<g fill="#2d3938">'+repeat(46,i=>needles(i*4+201,221-i*.6,6+(i*seed*13)%19))+'</g>'+
  (kind==='capital'?spire(286,140,1)+spire(266,156,1)+spire(333,133,1):'')+
  (skyline?spire(294,181,0)+spire(313,kind==='fort'?140:167,1)+spire(332,181,2)+
    cut('#2b3335','M264 217V205L277 190H303L316 205V217ZM321 217V196L333 183H360V218Z')+
    cut('#e59955','M282 202h4v6h-4ZM292 202h4v6h-4ZM337 195h4v5h-4Z'):'')+
  (kind==='fort'?cut('#232632','M319 138V87H321V138ZM320 89Q304 96 278 83L288 97 266 100Q294 111 321 104Z')+
   etch('#c26537',2,'M320 95Q307 103 290 95'):'')+
  (kind==='forge'?cut('#3b2d37','M319 152Q317 132 270 119T199 74Q218 95 282 100T319 152','opacity=".63"'):'')+
  (night?cut('#fed36d','M319 141L359 119V152Z','opacity=".27"')+cut('#f3d482','M317 138H323V144H317Z'):'')+
  '<g fill="#202f32">'+repeat(11,i=>needles(i*7,228-i*1.6,122-i*8+(i*seed)%51))+
  repeat(7,i=>needles(317+i*8,225,16+i*5+(!skyline?i*11:0)))+'</g>'+
  cut('url(#lr-water)','M0 210L78 221 113 223 248 220 360 212V420H0Z')+
  repeat(33,i=>etch(i%3?'#fbd8a4':'#192f34',.4+i%3*.4,`M${(i*59+seed)%364} ${221+(i*7%51)}h${11+i*31%72}`,.63))+
  (marsh?repeat(10,i=>reed(i%2?330+i*3:i*5,115+i*47%70)):
   kind==='wood'?'<g fill="#15292c">'+needles(339,300,256)+needles(313,310,145)+needles(354,324,216)+'</g>':
   cut('#182931','M287 250Q313 254 338 247L330 255H296ZM311 251L314 213 314 251ZM307 222L314 215 296 216Z')+
   cut(night?'#99755c':'#ead09b','M315 220Q331 226 330 244L315 247ZM310 226V247L296 245Z'))+
  (night?'':etch('#312c30',1.55,'M54 106q5 -1 8 3 2 -6 10 -7M70 113q3 -1 5 2 1 -5 6 -5M286 60q5 -3 9 1 1 -6 8 -7M303 68q4 -1 6 2 1 -5 7 -6'))
}
function portrait(id,role){
 const npc=realmNPC(id,role),[style,tone,skin,hat]=npc.look.split(' ')
 const seed=ids.indexOf(id)*3+roles.indexOf(role)+1
 const [hi,mid,shade,shadow]=skins[skin],hair=locks[tone],old=tone==='silver'
 const [cloth,fold]=dyes[seed%5]
 const ink='#191a21',gold='#e3ac5d',glint='#ffdf90'
 const braid=style==='braid',coil=style==='coil',beard=style==='beard',fork=style==='fork',short=style==='crop'
 const long=braid||coil||style==='veil'
 const copper=old?'#efcc95':tone==='copper'?'#df8241':'#b67a49'
 const [dusk,haze,sun,shallows,deep]=skies[skiesByPort[id]]
 const gradients=[
  ['sky',dusk,haze,shallows],['sun',sun,shallows,sun],
  ['water',shallows,deep,'#1a3235'],['cloth',cloth,fold,ink]
 ].map(([k,a,b,c])=>`<linearGradient id="lr-${k}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".58" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('')
 const neck=cut(shadow,'M112 155Q131 222 101 244L142 310 218 315Q185 257 202 207Z')+
  cut(shade,'M145 180L198 219Q187 245 199 277L170 258Z')+
  cut(mid,'M179 230L193 239 197 273 186 254Z')
 const nose=long?239+seed%5:244+seed%10
 const jaw=long?(seed%2?'Q226 223 219 228L210 230 184 224 151 204':'Q224 232 207 236L170 221 152 202'):
  seed%2?'L230 223 223 232 200 232 161 208':'L225 232 186 234 161 212'
 const spectacles=['Jan Sedge','Bess Flint','Iris Quill','Colm Rust','Giles Fir','Tom Little','Vanna Tin'].includes(npc.name)
 const plume=['Lord Alder','Lady Vey','Ames Drake','Hart Oxley','Odo Penn','Silke Haw','Hester Wick'].includes(npc.name)
 const face=cut(mid,`M111 135Q132 73 204 96L220 116 225 139 222 149 226 159 ${nose} 180 239 184 227 187 227 193 231 197 228 201 229 204 225 208 225 212 229 219 ${jaw} 123 195Z`)+
  cut(shade,'M129 100L191 95 218 117 202 111 184 114 164 138 158 166 181 180 188 196 207 219 221 227 211 229 181 222 135 199 115 161Z')+
  cut(shadow,'M115 131L164 113 151 149 154 176 145 189 173 216 144 203 124 182Z')+
  cut(hi,`M193 111L214 111 222 138 206 132 185 133ZM218 155L225 159 ${nose} 180 234 180 228 176ZM181 160L208 161 218 171 206 185 193 183 181 173ZM209 212L223 210 227 219 218 221Z`)+
  cut(shade,'M222 152L218 169 224 177 217 181 226 189 228 186 238 184 228 181 222 172Z')+
  cut(shadow,'M217 182Q221 177 229 183L222 184Z')+
  cut(shade,'M168 134L205 133 222 143 216 153 205 159 188 155Z')+
  cut(shadow,'M181 143L201 138 220 146 202 146 193 150Z')+
  cut(ink,old?'M180 139L197 129 218 131 214 134 200 133Z':long?'M179 136Q192 126 214 135L219 140 201 136 190 134Z':'M178 137L193 129 221 136 219 142 210 141 193 135Z')+
  cut('#f6ce94','M195 151Q205 144 214 148L210 154 201 154Z')+
  '<circle fill="#202028" cx="208" cy="150" r="4.2"/><circle fill="#fff6c9" cx="210" cy="149" r="1.15"/>'+
  cut(ink,'M186 146L195 148Q204 143 219 148L207 148 194 152Z')+
  etch(shadow,1,'M199 155Q209 158 215 153M182 147L194 152M215 183L210 187 208 194M217 208H225')+
  cut('#a34534','M206 199L219 194 222 195 228 193 231 197 227 200 229 203 220 206 214 204Z')+
  cut('#472027',long?'M206 198L220 198 230 197 225 200 214 200Z':'M207 201L220 198 231 197 227 200Z')+
  etch(hi,1.6,'M220 203L226 202')+
  (old?etch(shadow,.88,'M181 143L171 139M191 151L178 151M194 154L181 160M195 158L188 166M201 160Q208 162 216 158M217 186Q202 197 208 208M190 124L211 120M192 129L218 126M181 178L195 193M211 203L209 213',.81):'')+
  ([10,12,18,30,32].includes(seed)?etch(hi,1.8,'M193 120L196 131M199 143L202 147M206 159L211 174',.85):'')+
  (seed%3===1?repeat(12,i=>`<circle cx="${186+i*11%23}" cy="${163+i*17%12}" r="${.4+i%4*.25}" fill="${shade}" opacity=".8"/>`):'')+
  (spectacles?`<ellipse cx="214" cy="154" rx="13" ry="16" stroke="${glint}" stroke-width="1.8" fill="#84bdc745"/>`+
   etch(gold,2,'M151 155L201 152M227 155L232 160')+etch('#fffde7',1,'M205 147L213 141M205 155L218 143'):'')+
  cut('url(#lr-shade)','M168 158L185 175 197 206 212 224 192 219 166 202 156 182Z')+
  etch(glint,1.3,`M219 116L225 138M224 156L${nose} 180 239 184M226 207L225 212 229 219`)
 const ear=cut(shade,'M152 157Q138 139 127 154Q122 164 138 181Q147 194 155 178Z')+
  cut(mid,'M131 157Q134 141 151 158L146 161Q141 153 131 157Z')+
  etch(shadow,2.4,'M134 164Q143 153 148 167Q138 164 143 175L148 177')+
  (long||seed%3===0?'<ellipse cx="147" cy="188" rx="5.2" ry="10" fill="none" stroke="#ffca6b" stroke-width="2.6"/>'+cut(gold,'M147 195L152 205 147 212 142 205Z'):'')
 const mane=cut(ink,'M142 195L124 197 129 220 116 215 102 229 103 207 83 224 97 189 84 197 91 175 82 178 90 123 120 84 156 67 197 75 214 102 173 142Z')+
  (coil?'<circle cx="91" cy="132" r="38" fill="'+hair+'"/>'+etch(copper,1.5,'M69 147Q44 98 98 98Q132 101 121 143M67 154Q44 121 78 103Q97 92 119 119'):'')+
  cut(hair,'M94 157Q85 99 118 83L107 86Q140 58 179 70L165 62Q195 60 217 84Q234 103 214 119L217 108 201 120 206 109 168 126 180 123Q157 141 159 168L147 159 137 179 128 164 119 194 112 180 101 189Z')+
  cut(ink,'M96 167Q99 124 151 114L128 134 166 112 153 145 135 161 124 188 123 173 109 199 110 174Z','opacity=".51"')+
  etch(copper,1.2,'M93 149Q99 107 159 92T222 102M102 132Q118 99 169 96M108 143Q119 123 143 117M145 138L170 115M175 110Q201 91 213 97M191 77Q216 81 222 103M112 96Q128 79 162 76M118 158L112 174',.8)+
  (short&&hat==='bare'?cut(hair,'M112 108L158 61 152 76 184 55 179 74 221 62 212 75 244 78 220 88 231 90 213 105 180 100Z')+
   etch(copper,1,'M157 85L184 65M169 88L211 69M194 86L221 79'):'')
 const whiskers=beard||fork?cut(hair,'M150 164L163 147Q166 189 196 192L218 185 232 188 239 202 224 200 211 201 226 208 233 206 241 238 237 234 239 255 229 247 225 271 211 259 198 268 190 253 181 258 172 238 168 246 151 208Z')+
  cut(ink,'M157 188L175 216 203 238 208 264 199 261 187 239 188 255 166 226Z','opacity=".57"')+
  (fork?cut(hair,'M193 236L200 279 213 299 218 268 220 243 238 289 239 254 230 223Z'):'')+
  etch(copper,1.35,'M176 195L189 206M200 200L218 188 232 193M219 195L234 198M191 219Q218 216 229 233M230 218L238 242M200 231L216 248M178 217L184 236M163 195L172 226M211 227L222 253')+
  etch(glint,1.5,'M216 187L232 189 239 201M232 211L240 236'):''
 const gear={
  bare:'',
  cap:cut(fold,'M75 148L64 126Q54 95 89 76Q164 28 218 83L231 104Q179 95 75 148Z')+
   cut(cloth,'M70 119Q142 61 223 87L231 105Q174 88 80 145Z')+etch(gold,2,'M78 136Q169 85 230 101')+etch('#e5c387',1,'M64 109Q104 66 161 60M91 110L82 131M115 97L107 118M145 88L134 106M186 83L178 96',.64),
  hood:cut(fold,'M232 112Q220 42 147 38Q82 33 63 116L74 175 52 253 114 267 151 195Q129 93 205 93Z')+
   cut(cloth,'M72 228L89 165Q64 96 117 63Q191 21 230 109Q128 37 113 194Z')+
   etch(gold,2,'M133 227Q122 114 168 94Q205 82 231 111')+etch('#b58246',1,'M110 214Q105 45 205 87M131 202Q114 133 159 95M90 94Q100 62 138 52'),
  scarf:cut(cloth,'M65 128Q54 75 137 62Q223 47 228 114Q203 97 169 107L94 146 92 241 77 216 63 239 75 142 52 154Z')+
   cut(fold,'M63 127L95 114 109 132 90 134 86 183 73 142 50 145Z')+
   etch(gold,2,'M91 129Q202 67 227 112M119 104Q173 77 211 93M74 189L69 222')+
   etch(glint,1.3,'M172 62Q212 59 226 98'),
  hat:cut(fold,'M91 127L101 61 108 55 194 48 221 97 250 84 269 90Q242 120 155 125L66 158 32 136Z')+
   cut(cloth,'M106 62L191 53 208 85 101 105Z')+
   etch(gold,2.4,'M100 110L213 85M38 137Q89 110 263 89')+
   cut(gold,'M183 91L193 85 204 91 195 100Z'),
  mail:cut('#33383a','M72 213L87 110Q96 48 156 53Q212 53 226 108L173 115 145 167 158 235 126 259Z')+
   cut('url(#lr-mail)','M85 135L166 109 144 164 160 249 81 226Z')+
   cut('#696458','M88 115Q97 57 158 55Q211 57 226 106L189 100 159 104 130 123Z')+
   cut('#3a4243','M88 110Q101 66 148 57Q115 81 129 119Z')+
   etch(gold,3,'M85 119Q168 80 231 108M171 105Q143 65 157 55')+
   etch(glint,1.4,'M162 55Q208 55 226 103M84 126L150 106'),
  diadem:cut('#9d6329','M90 116L93 94 122 101 143 75 170 89 191 62 208 90 225 69 227 104Q189 87 101 131Z')+
   etch(glint,2,'M94 97L122 103 143 76 170 91 191 63 208 91 225 71M97 123Q173 83 227 100')+
   cut('#99ded0','M192 79L199 91 191 99 184 91Z')
 }[hat]+(plume?cut('#7f352d','M122 104Q99 58 41 38L49 63 67 74 52 71Q65 89 94 93L81 94Z')+
  etch(gold,1.6,'M124 106Q88 84 49 46M70 66L60 50M82 77L79 62M95 86L91 72M74 70L59 63M89 81L74 78M110 94L99 94')+
  '<circle cx="123" cy="106" r="7" fill="#924229" stroke="#f1bf67"/>':'')
 const cloak=role==='market'?cut(fold,'M27 312L69 272 202 289 221 333 275 364 162 324 91 305 16 352Z')+
  etch(gold,3,'M42 301Q77 270 169 301L201 325M53 293L88 338M70 286L101 336M86 287L114 339')+
  etch('#f1cd9c',1,'M52 310Q89 294 195 330M43 320Q88 301 197 339M26 332Q86 308 196 347'):
  role==='local'?cut(cloth,'M78 216Q134 219 212 276L231 324 185 298 105 263 70 266 89 247 67 249Z')+
   etch('#fdcc86',1.6,'M77 225Q153 241 209 285M90 247L197 287M94 256L185 292')+
   cut(fold,'M88 252Q52 238 9 264L48 261 29 276 80 271 97 257Z'):
   cut('#99784e','M41 293L51 268 80 254 67 248 119 251 165 280 160 287 201 310 133 293 137 300 92 283 89 290 71 281Z')+
    etch('#eed99f',2,'M47 286L67 267 84 263M56 284L77 269 105 267M74 279L100 272 133 278M127 289L136 285 170 294M80 256L118 259')
 const coat=cut('url(#lr-cloth)','M-28 468L9 322Q23 283 91 252L84 219 116 208 163 244 205 272 209 244 231 272 307 311Q340 342 353 465Z')+
  cut(cloth,'M18 339Q60 271 123 275L201 297 263 397 149 319 112 310 122 289 81 308Z')+
  cut(fold,'M78 224L110 216 155 250 226 287 249 338 119 268 79 261Z')+
  cut(cloth,'M75 220L112 210Q170 257 225 274L232 291 106 238 81 243Z')+
  cut('url(#lr-shade)','M15 370L35 310 116 272 217 331 93 310Z')+
  etch(gold,2.4,'M76 222L110 212Q161 254 224 276L254 328M89 248Q145 255 219 300L245 347M211 250L230 274 308 312')+
  etch(glint,1,'M34 299Q67 272 104 270L171 295M96 240Q149 244 226 290M174 257L220 280 234 306')+
  etch('#cc9455',3,'M13 343L84 302 145 304 185 341',.48)+
  cloak+(role==='court'?repeat(11,i=>`<circle cx="${103+i*10}" cy="${275+i*i*.46}" r="4" fill="#ac7640" stroke="#fad38c"/>`):'')+
  (braid?repeat(12,i=>`<g transform="translate(${92+i*1.3+Math.cos(i)*3} ${171+i*12}) rotate(${i%2?16:-20})">`+cut(hair,'M-11 2Q-10-12 5-17Q21-5 8 8L2 17Z')+etch(copper,1.8,'M-8 0Q-8-6 4-13M3 10L9 2')+'</g>')+cut(gold,'M95 305L121 302 119 314 101 317Z'):'')+
  `<g transform="translate(209,315)"><circle r="23" fill="${fold}" stroke="${gold}" stroke-width="3"/><circle r="19" fill="#36362c" stroke="${glint}"/><path transform="translate(-14 -14) scale(.58)" d="${heraldry[chapter(id)]}" stroke="${glint}" fill="none" stroke-width="2"/></g>`
 return `<svg viewBox="0 0 360 450" preserveAspectRatio="xMidYMin slice" role="img" aria-label="${npc.name}">
 <defs>${gradients}
 <pattern id="lr-shade" width="4" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(26)"><path d="M1 0V6" stroke="#0e1116" opacity=".44"/></pattern>
 <pattern id="lr-mail" width="6" height="5" patternUnits="userSpaceOnUse"><path d="M0 0Q3 7 6 0" stroke="#ad8e63" fill="none"/></pattern>
 <filter id="lr-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".54" numOctaves="3" stitchTiles="stitch"/></filter>
 <pattern id="lr-noise" width="96" height="96" patternUnits="userSpaceOnUse"><rect width="96" height="96" filter="url(#lr-grain)"/></pattern>
 </defs>${backdrop(id,seed)}
 <g transform="rotate(${(seed*7)%17-8} 166 222)"><g transform="translate(166 220) scale(${(long?.89:.99)+seed%5*.031} ${.94+seed*3%6*.02}) translate(-166 -220)">${neck+face+mane+ear+gear+whiskers}</g></g>
 ${coat}<rect width="360" height="450" fill="url(#lr-noise)" opacity=".42" style="mix-blend-mode:overlay"/>
 </svg>`
}
