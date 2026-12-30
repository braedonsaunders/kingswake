import {companyVoice,factions,vaultOrders} from '../shared/factions.js'
import './places.css'
import {belowRock} from '../shared/lakeside.js'
import {words} from './pad.js'
import {placeAt,placeById,places,ranks,nextRank,rankFor} from '../shared/places.js'
import {byRoad} from '../shared/marches.js'
import {havenById} from '../shared/anchorages.js'
import {cargoNames} from '../shared/goods.js'
import {goods,names} from '../shared/rules.js'
import {isGun} from '../shared/arms.js'
import {creatures} from '../shared/wildlife.js'
import {kinds} from '../shared/gazetteer.js'
import {echoById,hearsay} from '../shared/echoes.js'
import {siteById,markAt} from '../shared/sites.js'
import {furniture} from '../shared/workshop.js'
import {holdAt} from '../shared/holds.js'

// The name of the water, set across the sky for a few seconds as you enter it.
export function makeAnnouncer(g){
 const el=document.createElement('div')
 el.id='landfall';el.setAttribute('role','status')
 document.body.append(el)
 const syncAside=()=>{if(el.classList.contains('aside')&&el.classList.contains('on')&&!el.hidden&&el.offsetHeight>0)document.body.style.setProperty('--aside-h',(el.offsetHeight+16)+'px')}
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(syncAside).observe(el)
 const queue=[],seen=new Map(),named=new Map()
 const plain=t=>t.toLowerCase().replace(/^the /,'').replace(/[^a-z]/g,'')
 let until=0,here,since=0,rested=0
 function say(title,line='',{kind='',big=false,time=0,note='',now=false,spot=false,urgent=false,aside=false}={}){
  // Some things will not wait for the end of a sentence.
  if(now){queue.length=0;until=0}
  // Falls are a water on the chart and a sight of their own. One card is enough.
  const name=plain(title),twin=spot&&queue.find(o=>plain(o.title)===name)
  if(twin){if(line&&(big||!twin.line))Object.assign(twin,{line,kind,big,time:time||6.8});twin.note||=note;return}
  if(spot&&!big&&performance.now()-(named.get(name)??-1e9)<60000)return
  queue.push({title,line,kind,big,note,urgent,aside,spot,time:time||(line?6.8:3.8)})
  if(queue.length>3)queue.splice(0,queue.length-3)
 }
 let shown=null
 // When two people turn to trade, keep the name of the bay off their faces.
 function beside(o){
  const q=g.walker
  return o.spot&&!o.aside&&q&&(g.p.tool==='shovel'||g.players?.some(p=>p.id!==g.p.id&&p.travel&&Math.hypot(q.x-p.travel.x,q.z-p.travel.z,q.y-p.travel.y)<4))
 }
 function show(o){
  shown=o
  named.set(plain(o.title),performance.now())
  // At the helm the middle of the picture belongs to the ship and the water ahead.
  const helm=g.mode==='nav'
  if(!helm&&beside(o))o.aside=true
  el.className=(helm?'helm ':o.aside?'aside ':o.big?'big ':'')+'on'
  document.body.classList.toggle('titled',!o.aside&&!helm)
  el.innerHTML=(o.kind?`<small>${o.kind}</small>`:'')+`<h2>${o.title}</h2><i></i>`+(o.line?`<p>${o.line}</p>`:'')+(o.note?`<b>${words(o.note)}</b>`:'')
  syncAside()
  until=performance.now()+o.time*1000
 }
 // A place already on the chart is only named again after a long absence.
 function visit(){
  if(!g.p?.places||performance.now()-since<900)return
  since=performance.now()
  const q=g.walker||(g.mode==='nav'?g.p.ship:null)
  if(!q)return
  if(g.walker&&(belowRock(g.shore,q)||holdAt(g.w.province||{},q.x,q.z)))return
  const at=placeAt(q.x,q.z)
  if(at===here)return
  const old=here
  here=at
  if(!at||old===undefined||!g.p.places.includes(at.id))return
  const last=seen.get(at.id)||-1e9
  seen.set(at.id,g.clock)
  if(g.clock-last>420)say(at.name,'',{kind:kinds[at.kind],time:3,spot:true})
 }
 // Somebody has seen a stone or a lamp, and points.
 function hearsaid(id,kind){
  const e=echoById.get(id.slice(1)),q=g.walker||g.p?.ship;if(!e)return
  const d=q?Math.hypot(e.sx-q.x,e.sz-q.z):0,way=q?['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(Math.atan2(e.sx-q.x,q.z-e.sz)/Math.PI*4+8)%8]:''
  say(e.stand==='water'?'A lamp on the water':'A split stone','“'+hearsay(e)+'”',{kind,note:(q?(d>950?(d/1000).toFixed(1)+' km ':Math.round(d/50)*50+' m ')+way+' of here  ·  ':'')+'J · Lake Book',time:10,aside:true})
  g.sound?.play('page',.6)
 }
 function event(m){
  if(m.type==='place'){
   const p=placeById.get(m.id)
   if(!p)return
   seen.set(p.id,g.clock)
   say(p.name,p.note,{kind:kinds[p.kind],note:m.n+' of '+places.length+' waters named',spot:true})
   if(m.rank)say(m.rank,'You know '+m.n+' names on the lake. That is worth something to a crew.',{big:true,kind:'Lake knowledge',note:'+'+(m.gold+m.marks)+' crowns',time:6})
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
   say(c.name,c.note,{kind:'First sighting',aside:true,note:m.n+' of '+Object.keys(creatures).length+' creatures · +3 crowns'})
   g.sound?.play('page',.8)
  }
  if(m.type==='outlaw'){
   if(m.key==='news')return say(m.inn?'Overheard at the next table':'On the road with all they own','“'+m.news.replaceAll('&','&amp;').replaceAll('<','&lt;')+'”',{time:9,aside:true})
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
   g.gunFind={...m,until:performance.now()+11000}
   say(m.name,m.beats,{big:true,urgent:true,kind:'Firearm looted · '+m.condition+'% condition',note:keyLine,time:11})
   g.sound?.play('treasure',.85);return
  }
  if(m.type==='spoils'){
   const c=byRoad.get(m.camp)
   if(!c)return
   if(m.haul){
    const {goods:bag,weapon,marks,trophy}=m.haul
    const list=Object.entries(bag).map(([k,n])=>n+' '+cargoNames[k])
    if(weapon&&!isGun(weapon))list.push(weapon==='steel'?'Steel blade':names[weapon])
    if(trophy&&furniture[trophy])list.push(furniture[trophy].name+' (Trophy)')
    say(c.prize,c.name+' taken. '+list.join(' · '),{big:true,kind:trophy?'Stronghold taken':'Bounty collected',note:'+'+marks+' crowns'+(trophy?' · Trophy stored for home':''),time:8})
    g.sound?.play('chest',1);return
   }
   say(c.prize,'Taken back from '+c.name+'. '+c.effect+'.',{big:true,kind:'The road is clear',time:7.5,
    note:Object.entries(m.by?{gold:m.marks||0}:{...c.reward,gold:(c.reward.gold||0)+(m.marks||0)}).filter(e=>e[1]).map(([k,n])=>'+'+n+' '+(goods[k]||'crowns').toLowerCase()).join(' · ')})
   g.sound?.play('chest',1);g.sound?.play('treasure',.8)
  }
  if(m.type==='rumour'){
   if(m.id[0]==='~')return hearsaid(m.id,m.inn?'Overheard at the next table':'Overheard on the quay')
   const s=siteById.get(m.id)
   say(s.talk,'“'+s.rumour+'”',{kind:m.inn?'Overheard at the next table':'Overheard on the quay',note:'J · Lake Book',time:9,aside:true})
   g.sound?.play('page',.6)
  }
  if(m.type==='glimpse'){const s=siteById.get(m.id);g.note?.('Seen from the air  ·  '+s.talk+'  ·  J');g.sound?.play('page',.5)}
  if(m.type==='way'){const s=siteById.get(m.id);if(s){say(s.name,s.line,{kind:s.kind,time:5,spot:true,aside:true});g.sound?.play('page',.6)}}
  if(m.type==='sight'){
   const s=siteById.get(m.id)
   if(!s)return
   say(s.name,s.line,{big:s.big,kind:s.kind,time:s.big?8:6,spot:true})
   g.sound?.play(s.big?'bell-ship':'success',.6)
  }
 }
 function update(){
  // The lake can introduce itself when nobody is trying to kill you, or beat
  // you to the next buoy.
  // A discovery still goes into the book. Suppress both fresh and queued
  // bay titles under a town sign, including one already on its way in.
  if((shown?.kind===kinds.bay||queue.some(o=>o.kind===kinds.bay))&&g.walker&&g.townAt?.()){
   for(let i=queue.length-1;i>=0;i--)if(queue[i].kind===kinds.bay)queue.splice(i,1)
   if(shown?.kind===kinds.bay){until=0;shown=null;el.classList.remove('on');document.body.classList.remove('titled')}
  }
  const at=g.walker||g.p?.ship,combating=!!(g.fight||g.feedback&&(g.feedback.kind==='hurt'||g.feedback.kind==='crack')&&g.clock-g.feedback.time<4||at&&g.w?.province?.enemies?.some(e=>e.hp>0&&!e.calm&&e.target===g.p?.id&&Math.hypot(e.x-at.x,e.z-at.z)<48))
  const dancing=g.p?.doing?.k==='dance'
  const busy=dancing||g.angling?.active||combating||g.aim||Object.values(g.w?.province?.tracks||{}).some(e=>e.warn&&e.target===g.p?.id)||g.halls?.free||g.wounds?.on||g.mode==='nav'&&(g.helm?.combat||g.p?.race||g.p?.ship?.lost),pressing=busy&&queue.findIndex(o=>o.urgent)
  if(pressing>0)queue.unshift(...queue.splice(pressing,1))
  if(busy&&!(shown?.urgent)&&!(pressing>=0)){
   // Hold back non-urgent title cards while dancing so they never cover the partner's face.
   if(dancing&&shown&&!shown.urgent&&until-performance.now()>1200)queue.unshift(shown)
   if(el.classList.contains('on')){el.classList.remove('on');document.body.classList.remove('titled');until=performance.now()+900}
   shown=null;return
  }
  visit()
  // Not over a page somebody is reading, and not over a dog with a hand on its head.
  const quiet=g.dogs?.state()?.petting||g.mode==='nav'&&document.getElementById('navy')?.className===''||g.opening?.quiet||g.first?.hush||g.sound?.talking||g.mode==='dialog'||g.mode==='nav'&&(g.desk||g.charted?.())||g.mode==='loading'||g.mode==='menu'||g.mode==='survey'||g.clean||document.body.classList.contains('asleep')
  el.hidden=quiet
  if(queue[0]?.kind===kinds.bay&&g.townAt?.())queue.shift()
  if(quiet){if(until)until+=16;return}
  if(shown&&g.mode==='play'&&beside(shown)){
   shown.aside=true;el.className='aside on';document.body.classList.remove('titled');syncAside()
  }
  if(performance.now()<until)return
  if(el.classList.contains('on')){el.classList.remove('on');document.body.classList.remove('titled');until=performance.now()+(queue[0]?.urgent?200:700);rested=performance.now()+9000;shown=null;return}
  // What was picked up at the next table can wait until the last thing has been read.
  const next=queue.findIndex(o=>!o.aside||performance.now()>rested)
  if(next>=0&&(!busy||queue[next].urgent))show(queue.splice(next,1)[0])
 }
 return {say,event,update,hearsaid}
}
