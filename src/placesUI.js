import {crowns} from '../shared/purse.js'
import {companyVoice,factions,vaultOrders} from '../shared/factions.js'
import {words} from './pad.js'
import {placeById} from '../shared/places.js'
import {byRoad} from '../shared/marches.js'
import {havenById} from '../shared/anchorages.js'
import {cargoNames} from '../shared/goods.js'
import {goods,names} from '../shared/rules.js'
import {isGun} from '../shared/arms.js'
import {creatures} from '../shared/wildlife.js'
import {echoById,hearsay} from '../shared/echoes.js'
import {siteById,markAt} from '../shared/sites.js'
import {furniture} from '../shared/workshop.js'

// The server adds waters to the book once. Crossing a boundary on the
// way back is not another discovery, even after a long absence.
export function makeAnnouncer(g){
 const el=document.createElement('div')
 el.id='landfall';el.hidden=true;el.setAttribute('role','status')
 document.body.append(el)
 const queue=[],waters=new Set(),named=new Set()
 const plain=t=>t.toLowerCase().replace(/^the /,'').replace(/[^a-z]/g,'')
 let shown=null,until=0
 function dismiss(){
  shown=null;el.hidden=true;el.className='';until=0
 }
 function say(title,line='',{kind='',time=4,note='',now=false,spot=false,bay=false,urgent=false,reading=false,valid}={}){
  // A fall can be both a water and a landmark. Leave its story in the book.
  if(spot){
   const name=plain(title)
   if(named.has(name))return
   named.add(name)
  }
  if(now){queue.length=0;dismiss()}
  const card={title,line,kind,note,urgent,reading,bay,valid,expires:spot?performance.now()+4000:Infinity,time:reading?time:Math.min(time,4)}
  if(urgent)queue.unshift(card)
  else queue.push(card)
  if(queue.length>3)queue.splice(queue.findIndex(o=>!o.urgent),1)
 }
 function show(o,t){
  shown=o
  el.innerHTML=(o.kind?'<small>'+o.kind+'</small>':'')+(o.title?'<h2>'+o.title+'</h2>':'')+(o.line?'<p>'+o.line+'</p>':'')+(o.note?'<b>'+words(o.note)+'</b>':'')
  el.hidden=false
  el.className=o.reading?'reading on':'on'
  until=t+o.time*1000
 }
 // Somebody has seen a stone or a lamp, and points.
 function hearsaid(id,kind){
  const e=echoById.get(id.slice(1)),q=g.walker||g.p?.ship;if(!e)return
  const d=q?Math.hypot(e.sx-q.x,e.sz-q.z):0,way=q?['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(Math.atan2(e.sx-q.x,q.z-e.sz)/Math.PI*4+8)%8]:''
  say(e.stand==='water'?'A lamp on the water':'A split stone','“'+hearsay(e)+'”',{kind,note:(q?(d>950?(d/1000).toFixed(1)+' km ':Math.round(d/50)*50+' m ')+way+' of here  ·  ':'')+'J · Lake Book'})
  g.sound?.play('page',.6)
 }
 function event(m){
  if(m.type==='place'){
   const p=placeById.get(m.id)
   if(!p||waters.has(p.id))return
   waters.add(p.id)
   say(p.name,'',{kind:'New water',spot:true,bay:p.kind==='bay',note:m.rank?m.rank+' · +'+crowns(m.gold+m.marks):''})
   g.sound?.play(m.rank?'success':'page',.7)
  }
  if(m.type==='site'){
   const s=siteById.get(m.site),k=s?.marks.find(k=>k.id===m.mark)
   if(!k||!g.walker)return
   const at=markAt(s,k,g.w?.time,g.w),d=Math.hypot(at.x-g.walker.x,at.z-g.walker.z)
   if(d<60)g.sound?.play(m.sound==='note'?'note'+(m.n??0)%4:m.sound,1/(1+d*.12))
  }
  if(m.type==='creature'){
   const c=creatures[m.kind]
   say(c.name,'',{kind:'First sighting',spot:true,note:'+'+crowns(3)})
   g.sound?.play('page',.8)
  }
  if(m.type==='outlaw'){
   if(m.key==='news')return say(m.inn?'Overheard at the next table':'On the road with all they own','“'+m.news.replaceAll('&','&amp;').replaceAll('<','&lt;')+'”')
   const q=g.walker
   if(!q||Math.hypot(q.x-m.at.x,q.z-m.at.z)>65)return
   const line=m.key==='freed'?(m.line||'Thank you, friend. Take what they missed in my coat.'):{keep:'Give them a volley! I’ll take the door!',gate:'Shields up! Hold the pay chest!',mouth:'Hold the jetty! Signal the sloop!',depot:'Keep that brass gun singing! Hold the hill!',wreck:'Boarders on the sand! Clear the main deck!',spike:'They’ve spiked the gun! Rush the pit!',chute:'Timber! Clear the gate, the chute’s gone!',boiler:'Get back! The boiler’s going up!',trail:'I’ll take the book to the others!',seen:'There! By the trees!',challenge:'Hold right there! One more step and we fire!',run:'Get to the bell!',quiet:'The rope! Who’s left to pull it?',bell:'To arms! Bring the reserve!',fetch:'Fetch the captain! Trouble at the gate!',yield:'Hands up! Don’t shoot, I’m done!',flee:'Leave the chest! Back to the bush!',dog:'Quiet, hound! Somebody’s in the yard!'}[m.key]
   const by=m.name||(byRoad.get(m.camp)||havenById.get(m.camp))?.name,at={x:m.at.x,y:m.at.y+1.5,z:m.at.z}
   const id=g.w.province.encounters?.[m.camp]?.garrison||byRoad.get(m.camp)?.faction
   if(id==='grubb'&&Object.hasOwn(vaultOrders,m.key)){
    const {who,event,text}=vaultOrders[m.key]
    if(!g.sound?.bark?.(who,event,{id:m.who,by,at,rank:3,r:65}))g.sound?.written?.(text,{by})
    return
   }
   if(id&&['challenge','seen','run','bell','flee','yield'].includes(m.key)){
    const {who,event}=companyVoice(id,m.key,m.who)
    if(!g.sound?.bark?.(who,event,{id:m.who,by:factions[id].name,at,rank:3,rest:3,r:90}))g.sound?.written?.(line,{by})
    return
   }
   if(m.key==='freed')g.sound?.words?.(line,{by,at,rank:3})
   // Each of them has their own words for it. What is written here is for a page without sound.
   else if(line&&!g.sound?.bark?.(['keep','gate','mouth','depot','wreck'].includes(m.key)?'captain':'bandit','camp-'+m.key,{id:m.who||0,by,at,rank:3,rest:3,r:90}))g.sound?.written?.(line,{by})
   return
  }
  if(m.type==='gunFind'){
   const keyLine=m.onBelt?'Belt slot '+(m.slot+1)+' · Press Z or '+(m.slot+1)+' to draw':'Press Z to put on belt slot '+(m.slot+1)+' and draw'
   const found=g.gunFind={...m,until:performance.now()+11000}
   say(m.name,m.beats,{urgent:true,kind:'Firearm looted · '+m.condition+'% condition',note:keyLine,valid:()=>g.gunFind===found&&performance.now()<found.until})
   g.sound?.play('treasure',.85);return
  }
  if(m.type==='spoils'){
   const c=byRoad.get(m.camp)
   if(!c)return
   if(m.haul){
    const {goods:bag,weapon,marks,trophy}=m.haul
    const list=Object.entries(bag).map(([k,n])=>n+' '+cargoNames[k])
    if(weapon&&!isGun(weapon))list.push(weapon==='steel'?'Refitted cutlass':names[weapon])
    if(trophy&&furniture[trophy])list.push(furniture[trophy].name+' (Trophy)')
    say(c.prize,c.name+' taken. '+list.join(' · '),{kind:trophy?'Stronghold taken':'Bounty collected',note:'+'+crowns(marks)+(trophy?' · Trophy stored for home':'')})
    g.sound?.play('chest',1);return
   }
   say(c.prize,'Taken back from '+c.name+'. '+c.effect+'.',{kind:'The road is clear',
    note:Object.entries(m.by?{gold:m.marks||0}:{...c.reward,gold:(c.reward.gold||0)+(m.marks||0)}).filter(e=>e[1]).map(([k,n])=>'+'+(k==='gold'?crowns(n):n+' '+(goods[k]||k).toLowerCase())).join(' · ')})
   g.sound?.play('chest',1);g.sound?.play('treasure',.8)
  }
  if(m.type==='rumour'){
   if(m.id[0]==='~')return hearsaid(m.id,m.inn?'Overheard at the next table':'Overheard on the quay')
   const s=siteById.get(m.id)
   say(s.talk,'“'+s.rumour+'”',{kind:m.inn?'Overheard at the next table':'Overheard on the quay',note:'J · Lake Book'})
   g.sound?.play('page',.6)
  }
  if(m.type==='glimpse'){const s=siteById.get(m.id);say(s.talk,'',{kind:'Seen from the air',note:'J · Lake Book'});g.sound?.play('page',.5)}
  if(m.type==='way'){const s=siteById.get(m.id);if(s){say(s.name,'',{kind:s.kind,spot:true});g.sound?.play('page',.6)}}
  if(m.type==='sight'){
   const s=siteById.get(m.id)
   if(!s)return
   say(s.name,'',{kind:s.kind,spot:true})
   g.sound?.play(s.big?'bell-ship':'success',.6)
  }
 }
 function busy(){
  if(g.mode!=='play'&&g.mode!=='nav'&&g.mode!=='fly')return true
  if(g.clean||g.opening?.quiet||g.dogs?.state()?.petting||g.angling?.active||g.halls?.free)return true
  if(g.talking||g.parley?.busy||g.sound?.talking||g.quick?.active||g.earthTools?.active||g.fit?.on||g.scope?.on||g.navPaused)return true
  if(g.mode==='play'&&['shovel','hammer','drill','pick'].includes(g.p?.tool))return true
  if(g.mode==='nav'){
   const ui=document.getElementById('navy')
   if(g.helm?.combat||g.p?.ship?.lost||g.desk||g.charted?.()||ui?.className===''||ui?.classList.contains('nv-aim'))return true
  }
  if(g.fight||g.aim||g.swing||g.p?.guard||g.wounds?.on||g.feedback&&['hurt','crack'].includes(g.feedback.kind)&&g.clock-g.feedback.time<4)return true
  const at=g.walker||g.p?.ship,v=g.w?.province
  if(at&&v?.enemies?.some(e=>e.hp>0&&!e.calm&&e.target===g.p?.id&&Math.hypot(e.x-at.x,e.z-at.z)<48))return true
  if(Object.values(v?.tracks||{}).some(e=>e.warn&&e.target===g.p?.id))return true
  return document.body.classList.contains('asleep')||document.getElementById('pad-wheel')?.hidden===false||document.getElementById('notices')?.childElementCount
 }
 function update(){
  const t=performance.now()
  // Do not resume half a sentence or announce the last bay after a fight.
  while(queue.length&&t>=queue[0].expires)queue.shift()
  if(!shown&&!queue.length)return
  if(busy()||shown?.bay&&g.walker&&g.townAt?.()){
   if(shown)dismiss()
   return
  }
  if(shown){
   if(t>=until||shown.valid&&!shown.valid())dismiss()
   else if(until-t<=350)el.classList.remove('on')
   return
  }
  const o=queue[0]
  if(g.p?.race&&!o.urgent)return
  queue.shift()
  if(o.valid&&!o.valid()||o.bay&&g.townAt?.())return
  show(o,t)
 }
 function remember(ids){
  for(const id of ids||[]){
   waters.add(id)
   const p=placeById.get(id)
   if(p)named.add(plain(p.name))
  }
 }
 return {say,event,update,hearsaid,remember}
}
