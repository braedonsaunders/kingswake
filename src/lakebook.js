import {frostLine} from '../shared/winter.js'
import {later,spells,learned} from '../shared/spells.js'
import {orderJobs} from '../shared/orders.js'
import {oddPage,found} from './wonders/book.js'
import {bySettlement,towns,skyline} from './chartSettlements.js'
import {caveById} from '../shared/caves/index.js'
import {placeKinds,badgeSign} from './placeIcons.js'
import {frenchDams} from './frenchDams.js'
import {resources,survey} from './resourceChart.js'
import './lakemap.css'
import {pad,cap,words} from './pad.js'
import {icon} from './icons.js'
import {besideMark,chartKeys,parts,order,rail} from './chartCard.js'
import {chartControls,mark,sameMark,placeCard} from './waypoint.js'
import {callsAt,rounds} from '../shared/galleys.js'
import {most} from '../shared/archery.js'
import {stolen,stolenById} from '../shared/magpies.js'
import {racers,marbleRanks} from '../shared/youngsters.js'
import {races,raceById,cupNames,clock} from '../shared/races.js'
import {places,ranks,nextRank,placeById} from '../shared/places.js'
import {kinds} from '../shared/gazetteer.js'
import {chartSite,sites,visited} from '../shared/sites.js'
import {creatures} from '../shared/wildlife.js'
import {monsters} from '../shared/monsters.js'
import {skies,skyIds,forecast} from '../shared/skies.js'
import {hoards,chartWing,readable,fares,finds,slipsFound,missingPins} from '../shared/treasure.js'
import {keeps} from '../shared/keeps.js'
import {dogs} from '../shared/dogs.js'
import {culprits} from '../shared/pillory.js'
import {cards} from '../shared/cards.js'
import {rivals} from '../shared/rivals.js'
import {echoes,awake,echoById,eras,listeners,hearsay} from '../shared/echoes.js'
import {ensureEchoText,ensureSiteText} from './dialogueStream.js'
import {mapTools,distanceLabel} from './navyChart.js'
import {companies,factions} from '../shared/factions.js'
import {crew,market,matches,spoils,upperBank} from './chartIndex.js'
import {camps,byRoad} from '../shared/marches.js'
import {campStrength} from '../shared/campLife.js'
import {strongholdRumours} from '../shared/outlaws.js'
import {furniture} from '../shared/workshop.js'
// How much of the glass the rail, an open list, the menu strip and the prompts take up.
const RAIL=76,DRAWER=404,TOP=56,BOTTOM=52
let tick=0
// Where to look, for whoever has not looked there yet.
const tracks={
 owl:['Two ears on silent wings','Glades after dark'],raven:['Tail like a wedge','Winter roads'],peregrine:['A falling knife','Ridges at noon'],canadaGoose:['The last warning','Southbound before frost'],
 swan:['Two white sails','Quiet bays in spring'],rattlesnake:['A wavering line in the mud','Sunny marsh edges'],
 elk:['High antler rubs','Ridges at dusk'],coyote:['Two voices on the road','Verge after dark'],lynx:['Round prints without claws','Winter woods'],wolverine:['Five toes, broad pad','High forest in winter'],
 marten:['Yellow throat','Mossy log at dawn'],fisher:['In pursuit of prickles','Dusk under the trees'],mink:['White chin','Stony waterline at dusk'],muskrat:['Thin tail in the wake','Still bays before frost'],
 moose:['Big tracks in a wet bay','Water lilies'],bear:['A log turned over','Berry shores'],deer:['A white tail, going','Wood’s edge'],fox:['Something watching','Open shore'],wolf:['Singing, a long way off','High woods, night'],
 skunk:['Three in a row','Shore paths'],beaver:['Chips round a stump','Shallow bays'],loon:['A voice at dusk','Open water'],heron:['A post that was not there before','Reeds'],eagle:['White head, dead pine','Tall shore pines'],
 otter:['A slide in the mud','Shallow bays'],turtle:['Rings by a log','Warm shallows'],hare:['Small, brown and very still','Woods'],raccoon:['Wet little handprints','Shore, night'],porcupine:['Bark gone from a hemlock','Woods'],sheep:['Wool caught on a rail','Pastures and farm edges, by day']
}

const regions=[
 ['The West Arm',p=>p.x<-30500],
 ['West Bay to Hay Narrows',p=>p.x<-12600],
 ['Cache Bay and the Sturgeon',p=>p.x<4200&&p.z<-4000],
 ['The Great North Bay',p=>p.x>9000&&p.z<-2500],
 ['Callander and the South Bay',p=>p.x>21000],
 ['The open lake',p=>p.z<2600],
 ['The south shore and the French River',()=>true]
]
const region=p=>regions.find(([,test])=>test(p))[0]
const say=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const heading=(a,b)=>['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(((Math.atan2(b.x-a.x,a.z-b.z)*180/Math.PI+360)%360)/45)%8]

// Why some of the true stories have no stone.
const reasons={
 dokis:'It happened on the land of Dokis First Nation. It is told in this book, and nowhere on this lake is it acted out.',
 nipissing:'It belongs to Nipissing First Nation. It is told in this book, and nowhere on this lake is it acted out.',
 quiet:'People were lost or hurt here, and their families are still around the lake. So it is only told.',
 far:'It happened a little off the edge of this chart.',
 told:'This is what people say about the Manitou Islands, and what is known. It is told here so that nobody mixes it up with what we made up.'
}
// Somewhere to start looking from: within a stone's throw of a thing nobody
// has found yet, and never on top of it.
const hunt=(x,z)=>{const a=(x*.731+z*.417)%6.283,r=62+Math.abs((x*13.7+z*7.3)%38);return {x:x+r*Math.sin(a),z:z+r*Math.cos(a),vague:true}}
const nearby=e=>places.filter(q=>q.weight>1).sort((a,b)=>Math.hypot(a.x-e.x,a.z-e.z)-Math.hypot(b.x-e.x,b.z-e.z))[0]

const hex=n=>'#'+n.toString(16).padStart(6,'0')

// One book for the whole lake: its chart, its names, the strange things on it
// and whatever you carried home. The chart is the whole screen. The book lies
// over the left edge of it for as long as somebody is reading.
import {gifts,giftHint,knowsGift} from '../shared/greatBeasts.js'
function furtherLessons(p){
 const lessons=Object.entries(later).map(([k,a])=>{
  const line=learned(p,k)?a.hint:'Learn from '+orderJobs.find(j=>j.id===a.job).title
  return '<div class="lb-row"><b>'+spells[a.base].name+(a.tier===2?' II':' III')+' · '+a.name+'</b><span>'+line+'</span></div>'
 })
 return '<h3>The Still Pool</h3><p class="desc">Each Tidecaller lesson below leaves you a new way to cast. At Reader rank, '+(pad.on?'hold LB':'hold R or LB')+' at the basin to bind garnet to a blade, moose hide to a coat or silver ore to your figurehead.</p>'+lessons.join('')
}

export function makeLakebook(g,{send,modal,resume,note,chart}){
 let tab='places',drawer=false,tools,chosen=null,hover=null,pointed=null,drag=null,raf=0,glide=null,peek=null,peeking=null,peekAt=0,shown=null,keysNow='',home=false
 const self=()=>g.soar?.body&&g.soar.on?g.soar.body:g.walker||g.p.ship
 const lodgings=()=>Object.entries(g.w.deeds||{}).filter(([,d])=>d.owner===g.p.id)
  .map(([id,d])=>({...d,key:'l.'+id,kindName:'Your room',zoom:35,text:'Go just inside the front door to rest.'}))
 const edition=()=>JSON.stringify([tab,drawer,Object.keys(g.w.deeds||{}).length,pad.on,g.p.blood,Object.keys(g.p.gifts||{}).length,g.p.places?.length,g.p.sights?.length,g.p.oddDays?.length,g.p.echoes?.length,g.p.keeps?.length,g.p.heard?.length,g.p.maps?.length,g.p.beasts?.length,g.p.skies?.length,g.p.cups&&Object.keys(g.p.cups).length,g.p.marbles?.length,g.p.noses?.length,Object.keys(g.p.dogs||{}).length,g.p.hauled?.length,g.p.returned?.length,tab==='skies'?Math.floor((g.w?.time||0)/20):0,g.p.cards?.length,g.p.beat?.length,g.players?.length])
 let last='',check=0,query='',answers=[],friendAt=0
 const el=k=>document.getElementById('lb-'+k)
 // What has no place on the lake opens out where it stands in the list.
 function row(o,been,extra){
  return `<button class="lb-row ${been?'been':''}" data-lb="see/${o.key}"><b style="font-weight:400">${o.name}</b><span>${extra}</span></button>`
 }
 // Changing the selection should leave the other rows and the scroll position alone.
 function selectRow(side){
  const old=side.querySelector('.on')
  if(old){
   old.classList.remove('on')
   if(old.detail!==undefined)old.lastElementChild.textContent=old.detail
  }
  side.querySelector('[autofocus]')?.removeAttribute('autofocus')
  el('note')?.remove()
  const pick=chosen?.key&&side.querySelector('[data-lb="see/'+CSS.escape(chosen.key)+'"]')
  if(pick){
   pick.classList.add('on')
   if(chosen.x===undefined){
    pick.insertAdjacentHTML('afterend',`<div class="lb-note" id="lb-note">${told(chosen,true)}</div>`)
    const canvas=el('note').querySelector('canvas')
    if(canvas&&chosen.paint)chosen.paint(canvas)
   }else if(chosen.resource){
    pick.detail??=pick.lastElementChild.textContent
    pick.lastElementChild.innerHTML=(pad.on?cap('A'):'')+(sameMark(g.p.waypoint,chosen)?'Clear waypoint':'Set waypoint')
   }
  }
  const focus=pick||side.querySelector('button')
  focus?.setAttribute('autofocus','')
 }
 const words={storm:'a blow',clear:'clearing',fog:'fog, from the west',lights:'the lights, after dark'}
 const soon=s=>s<45?'any minute':s<100?'in a minute or so':'in about '+Math.round(s/60)+' minutes'
 function weather(){const q=self(),f=forecast(g.w.time,q.x,q.z);return (f.now==='storm'?'Go in.':'Fair, for now.')+(f.next.length?' Next: '+f.next.map(o=>words[o.what]+' '+soon(o.in)).join(', then ')+'.':' And staying that way.')}
 const far=o=>distanceLabel(Math.hypot(o.x-self().x,o.z-self().z))
 // The slate at Lafleche Point, as Dibble keeps it.
 function shoot(p){
  const mine=p.shoot,best=g.w.province?.butts?.best||[],known=(p.sights||[]).includes('fleche')
  if(!known&&!(p.heard||[]).includes('fleche'))return ''
  return `<h3>The Long Shoot${mine?' · '+mine.won+(mine.won===1?' win':' wins'):''}</h3>`+row({name:'The Long Shoot',key:'s.fleche'},!!mine,mine?'Best '+mine.best+' of '+most:known?'Lafleche Point':'Rumour')+best.slice(0,4).map((q,i)=>`<div class="lb-row time"><b style="font-weight:400">${i+1}. ${say(q.name)}</b><span>${q.n}</span></div>`).join('')
 }
 const knownPlace=item=>!item||(item.port?g.p.ship?.known?.includes(item.q.id):visited(g.p,item.q))
 const findRow=o=>row({key:o.key,name:say(o.name)+'<small>'+o.detail+'</small>'},knownPlace(bySettlement.get(o.key)),far(o))
 const friendRow=o=>findRow({...o,detail:o.kindName})
 // What lives out in the open water is listed once somebody has told of it.
 function deeps(p){
  const rows=Object.entries(monsters).filter(([k])=>p.monsters?.seen[k]||p.monsters?.told[k]).map(([k,q])=>p.monsters.seen[k]?row({name:q.name,key:'g.'+k},true,p.monsters.slain[k]?'Beaten':'Seen'):row({name:'Something in the deep water',key:'g.'+k},false,'Sailors’ talk'))
  return rows.length?'<h3>Out in the deep water</h3>'+rows.join('')+'<h3>Creatures</h3>':''
 }
 function list(){
  const p=g.p,known=p.places||[],seen=p.sights||[],heard=p.heard||[]
  if(tab==='legend')return legend()
  if(tab==='resources')return '<button class="secondary small" data-lb="find/market">Find a supplier</button>'+Object.entries(resources).map(([k,[name,tint]])=>
   '<h3><span style="color:'+tint+'">◆</span> '+name+'</h3>'+survey.filter(q=>q.k===k).map(q=>
    row({key:q.key,name:q.siteName},true,(q.length?q.length+' m seam · ':'')+far(q)+' away')).join('')).join('')
  if(tab==='places'){
   if(query){
    answers=matches(g,chart().ports,self(),query)
    return answers.map(findRow).join('')||'<p class="desc">No match. Try a shorter name, a kind of place or something to buy.</p>'
   }
   const groups=new Map(regions.map(([k])=>[k,[]]))
   for(const q of places)groups.get(region(q)).push(q)
   const main=towns.filter(t=>t.rank>=4)
   const townList=[5,4].map(rank=>'<h3>'+(rank===5?'Cities':'Towns')+'</h3>'+main.filter(t=>t.rank===rank).map(t=>row({name:t.q.name,key:t.key},knownPlace(t),far(t.q))).join('')).join('')
   const rooms=lodgings()
   const homes=rooms.length?'<h3>Your rooms</h3>'+rooms.map(o=>row(o,true,far(o))).join(''):''
   return homes+townList+[...groups].map(([k,a])=>`<h3>${k} · ${a.filter(q=>known.includes(q.id)).length} / ${a.length}</h3>`+a.sort((a,b)=>b.weight-a.weight||a.name.localeCompare(b.name)).map(q=>row({name:q.name,key:'p.'+q.id},known.includes(q.id),kinds[q.kind])).join('')).join('')
  }
  if(tab==='wonders'){
   const met=sites.filter(s=>!s.way&&!s.uncharted&&seen.includes(s.id)),told=sites.filter(s=>!s.way&&!s.uncharted&&!visited(p,s)&&heard.includes(s.id)),road=sites.filter(s=>s.way&&!s.uncharted)
   return oddPage(p,g.w)+`<h3>Seen with your own eyes · ${met.length}</h3>`+(met.map(s=>row({name:s.name,key:'s.'+s.id},true,s.kind)).join('')||'<p class="desc">Nothing yet. The lake keeps its best things a little out of the way.</p>')+
    `<h3>Only heard about · ${told.length}</h3>`+(told.map(s=>row({name:s.talk||'A story',key:'s.'+s.id},false,'Rumour')).join('')||'<p class="desc">Ask people what they have seen. Someone always has a story.</p>')+
    `<h3>Along the roads · ${road.filter(s=>visited(p,s)).length} / ${road.length}</h3>`+(road.filter(s=>visited(p,s)).map(s=>row({name:s.name,key:'s.'+s.id},true,s.kind)).join('')||'<p class="desc">Every road goes somewhere, and people live beside all of them.</p>')
  }
  if(tab==='echoes'){
   const met=p.echoes||[]
   return Object.entries(eras).map(([k,era])=>{const all=echoes.filter(e=>e.era===k),open=all.filter(e=>!e.kept);return `<h3 style="color:#${era.tint.toString(16)}">${era.name} · ${open.filter(e=>met.includes(e.id)).length} / ${open.length}</h3>`+all.map(e=>e.kept?row({name:e.name,key:'e.'+e.id},true,'Only told'):met.includes(e.id)?row({name:e.name,key:'e.'+e.id},true,e.year):row({name:'Near '+nearby(e).name,key:'e.'+e.id},false,(p.heard||[]).includes('~'+e.id)?'Told of · '+e.year:e.year)).join('')}).join('')
  }
  if(tab==='beasts'){
   const met=p.beasts||[],all=Object.entries(creatures)
   return deeps(p)+all.map(([k,c])=>met.includes(k)?row({name:c.name,key:'b.'+k},true,'Seen'):row({name:tracks[k]?.[0]||'Something',key:'b.'+k},false,tracks[k]?.[1]||'')).join('')
  }
  if(tab==='skies'){
   const met=p.skies||[],cold=frostLine(g.w)
   const alert=cold?`<div class="lb-row glass"><b>Cold snap · ${cold}</b></div><p>Sun dogs by day, a ring round the moon and smoke rising straight up. Get dry under a roof, a sail tent or beside a fire.</p>`:''
   return alert+(!cold&&p.keeps?.includes('weatherglass')?`<div class="lb-row glass"><b style="font-weight:400">${weather()}</b></div>`:'')+skyIds.map(k=>met.includes(k)?row({name:skies[k].name,key:'y.'+k},true,'Seen'):row({name:skies[k].hint,key:'y.'+k},false,'')).join('')
  }
  if(tab==='maps'){
   const found=g.w.province?.sites?.found||{},maps=(p.maps||[]).filter(k=>hoards[k]).map(k=>({...hoards[k],id:k,done:!!found['hoard.'+k]}))
   return (maps.map(m=>row({name:m.name,key:'m.'+m.id},!m.done,m.done?'Found':'Unsolved')).join('')||'<p class="desc">Keep an eye on the water when you sail. Some bottles have a corner of the lake drawn inside them.</p>')
  }
  if(tab==='friends'){
   const town=id=>chart().ports.find(q=>q.id===id).name,met=p.dogs||{},ids=Object.keys(dogs)
   const online=crew(g)
   return `<h3>On the lake · ${online.length}</h3>`+(online.map(friendRow).join('')||'<p class="desc">You have the lake to yourself.</p>')+`<h3>Dogs · ${ids.filter(k=>met[k]).length} / ${ids.length}</h3>`+ids.map(k=>row({name:met[k]?dogs[k].name:'Somebody with four legs',key:'d.'+k},!!met[k],town(k))).join('')+
    `<h3>Noses scratched · ${(p.noses||[]).length} / ${Object.keys(culprits).length}</h3>`+((p.noses||[]).map(k=>row({name:culprits[k].name,key:'n.'+k},true,town(k))).join('')||'<p class="desc">In the square of every town there are two boards, and by day there is generally somebody in them who cannot reach their own nose.</p>')
  }
  if(tab==='races'){
   const all=g.w.province?.races||{},won=p.marbles||[],kids=Object.entries(racers)
   const tray=`<h3>Marbles · ${won.length} / ${kids.length}</h3><p class="desc">In every harbour there is one child who is quicker than the rest. To the end of the pier, for whatever is in their pocket.</p><div class="lb-tray">${kids.map(([id,r])=>`<button data-lb="see/j.${id}" class="${won.includes(id)?'won':''} ${chosen?.kid===id?'on':''}" style="--glass:${r.colour}" aria-label="${won.includes(id)?r.marble:'An empty place'}"><i></i></button>`).join('')}</div>`
   return `<h3>Races · ${races.filter(r=>p.cups?.[r.id]===3).length} / ${races.length} gold</h3><p class="desc">Red on the right. Cross the line, and the clock starts. Straight through the middle of a gate, the wind is kinder for a while.</p>`+races.map(r=>row({name:r.name,key:'r.'+r.id},!!p.cups?.[r.id],p.cups?.[r.id]?cupNames[p.cups[r.id]]:r.where)+(all[r.id]||[]).slice(0,4).map((q,i)=>`<div class="lb-row time"><b style="font-weight:400">${i+1}. ${say(q.name)}</b><span>${clock(q.t)}</span></div>`).join('')).join('')+tray+shoot(p)
  }
  if(tab==='cards'){
   const own=p.cards||[],beat=p.beat||[],crew=(g.players||[]).filter(o=>o.id!==p.id)
   return `<h3>Three Waters · ${new Set(own).size} / ${Object.keys(cards).length} cards</h3>`+(own.length?'<button class="secondary small" data-lb="deck">Look through your cards</button>':'<p class="desc">In every inn on the lake there is somebody with a pack of cards, looking at the door. Baptiste, at Still Water, will teach anybody.</p>')+
    crew.map(o=>`<div class="lb-row"><b style="font-weight:400">${say(o.name)}</b><button class="secondary small" data-lb="ask/${o.id}">Ask for a game</button></div>`).join('')+
    `<h3>Around the lake · ${beat.length} / ${rivals.length} beaten</h3>`+rivals.map(r=>{const port=chart().ports.find(q=>q.id===r.id);return `<div class="lb-row ${beat.includes(r.id)?'been':''}"><b style="font-weight:400">${beat.includes(r.id)||r.id==='west'?r.name:'Somebody'}</b><span>${port.name}${beat.includes(r.id)?' · beaten':''}</span></div>`}).join('')
  }
  const blood=(p.awakened?'<h3>Will</h3><p class="desc">'+(pad.on?'Hold LB for spells. Tap RB to change pages and X to change focus. Release LB to choose, then hold RB to cast.':'Hold R or LB for spells. Choose a hand, wand or staff. Press / or hold RB to cast.')+' Look down to keep a light close. Aim at a friend to mend them. After 75 casts a staff takes one hand.</p>'+furtherLessons(p):'')+(p.blood?'<h3>Will and the old blood</h3><p class="desc">'+(pad.on?'Hold LB and tap RB to reach Old blood. Lean and release LB to choose a gift.':'Choose on the R wheel or press the semicolon key to cycle gifts.')+' Rest, eat or sit by a fire to recover Will.</p>'+Object.entries(gifts).filter(([k])=>knowsGift(p,k)).map(([k,v])=>'<div class="lb-row"><b>'+v.name+(p.blood===k?' · Chosen':'')+'</b><span>'+words(giftHint(p,k))+'</span></div>').join(''):'')
  return blood+`<h3>Keepsakes · ${(p.keeps||[]).length} / ${Object.keys(keeps).length}</h3>`+((p.keeps||[]).map(k=>keeps[k]&&row({name:keeps[k].name,key:'k.'+k},true,keeps[k].use?'Useful':'Keepsake')).join('')||'<p class="desc">Your pockets are empty.</p>')+`<h3>Stolen goods · ${(p.returned||[]).length} / ${stolen.length} brought home</h3>`+((p.hauled||[]).map(k=>row({name:stolenById[k].name,key:'t.'+k},p.returned?.includes(k),p.returned?.includes(k)?'Back home':'For '+chart().ports.find(q=>q.id===stolenById[k].port).name)).join('')||'<p class="desc">A family of thieves works the lanes, under black and white sails. Whatever is missing, they have it.</p>')
 }
 // Every part of the book counts its own things.
 function counts(){
  const p=g.p,n=(p.echoes||[]).length,heard=listeners.find(r=>r.n>n),ear=[...listeners].reverse().find(r=>r.n<=n),known=(p.places||[]).length,next=nextRank(known),prev=[...ranks].reverse().find(r=>r.n<=known)
  return {
   places:[known,places.length,'waters named',prev?prev.title:'New to the lake','Sail to a water and its name is yours.',next&&next.n-known+' more to '+next.title],
   echoes:[n,awake.length,'echoes heard',ear?ear.title:'The Other Lake','Veil-Sight opens for a minute at a split stone or a lamp on open water. The shore is ours. The age belongs to the other side of the veil. Its history is true.',heard&&heard.n-n+' more to '+heard.title],
   wonders:[(p.sights||[]).filter(id=>sites.find(s=>s.id===id&&!s.way&&!s.secret)).length,sites.filter(s=>!s.way&&!s.secret).length,'landmarks seen','Landmarks','Rumours in the inns point at the stretch of shore. The rest is walking.'],
   beasts:[(p.beasts||[]).length,Object.keys(creatures).length,'creatures seen','Creatures','Get close enough for a good look and stand still. The spyglass counts from much further off.'],
   keeps:[(p.keeps||[]).length,Object.keys(keeps).length,'keepsakes','Keepsakes','What people gave you, and what you should perhaps have left where it was.'],
   friends:[Object.keys(p.dogs||{}).length+(p.noses||[]).length,Object.keys(dogs).length+Object.keys(culprits).length,'friends made','Friends','The ones nobody writes histories about.'],
   cards:[new Set(p.cards||[]).size,Object.keys(cards).length,'cards','Three Waters','A card game for two people and three stretches of water. There is a player in every inn.'],
   maps:[(p.maps||[]).filter(k=>g.w.province?.sites?.found?.['hoard.'+k]).length,(p.maps||[]).length,'found','Treasure maps','Match the shore, read a bearing or piece a torn chart together. Look for crossed sticks or a brass lock.'],
   skies:[(p.skies||[]).length,skyIds.length,'skies seen','Skies','Some things are only overhead for an hour, a few nights in the year.'],
   races:[races.filter(r=>p.cups?.[r.id]===3).length,races.length,'gold cups','Contests','Races on the water, races down the pier, and a row of straw targets.'],
   resources:[0,0,'','Resources','Choose a site to see it on the map. The shaded areas show where to look. Smaller deposits occur elsewhere.'],
   legend:[0,0,'','Map symbols','What everything on this map stands for.']
  }
 }
 const tally=(k,allParts=counts())=>{const [n,all]=allParts[k];return k==='legend'||k==='resources'?'':all?n+'/'+all:'0'}
 const sign=(svg,name,what='')=>`<div class="lb-sign"><svg viewBox="-14 -14 28 28" aria-hidden="true">${svg}</svg><b>${name}</b><span>${what}</span></div>`
 function legend(){
  const dot=(r,f,s='#1a1816',w=2)=>`<circle r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`,anchor=(f,ring,ink)=>`<circle r="12.5" fill="${f}" stroke="${ring}" stroke-width="1.8"/><g transform="scale(.76)" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"><circle cy="-7.6" r="2.2"/><path d="M0 -5.2V8.400M-4.400 -2.200H4.400M-7.600 1.800Q-6.400 8.200 0 8.800 6.400 8.200 7.600 1.800"/></g>`,house=(f,s)=>`<path d="M-7 6V-2L0 -9 7 -2V6Z" fill="${f}" stroke="${s}" stroke-width="1.6"/>`
  return '<h3>You and your marks</h3>'+sign('<path d="M0 -11L7 8 0 5 -7 8Z" fill="#85f4e3" stroke="#0d1718" stroke-width="2"/>','You')+
   sign('<path d="M0 12L-8 -2A8 8 0 1 1 8 -2Z" fill="#ffd18a" stroke="#201509" stroke-width="2"/><circle cy="-5" r="3" fill="#483219"/>','Waypoint','Also shown in the world')+
   sign('<path d="M-13 6L0 -4 13 2" fill="none" stroke="#ffd18a" stroke-width="2" stroke-dasharray="5 4"/>','Your course')+sign(dot(5,'#85f4e3','#08201f'),'Another player')+
   '<h3>Dangers</h3>'+
   sign('<path d="M-7 7L0 -8 7 7Z" fill="#e8944a" stroke="#211108" stroke-width="2"/>','Bandit camp','Company colours')+
   sign('<path d="M-6 9V-11L10 -8 -3 0V9Z" fill="#ff7853" stroke="#211108" stroke-width="2"/>','Hideout')+
   sign('<path d="M-10 8V-8H-6V-4H-2V-9H2V-4H6V-8H10V8Z" fill="#ff4f3a" stroke="#211108" stroke-width="2"/>','Stronghold')+
   sign(dot(10,'#1a100c','#ff7654')+'<path d="M0 -6V6M-5 -2H5M-5 2Q0 9 5 2" fill="none" stroke="#ff7654" stroke-width="2"/>','Pirate anchorage','Teal when empty')+
   sign('<path d="M-12 -9H12V9H-12Z" fill="#68a89a"/>','Shallow water','Depth in metres')+
   sign('<path d="M0 -12Q7.500 -1.500 5 10.500H-5Q-7.500 -1.500 0 -12Z" fill="#ff7654" stroke="#071b20" stroke-width="1.5"/>','Hostile ship')+
   '<h3>Settlements</h3>'+[5,4,3,2].map(rank=>sign('<path fill-rule="evenodd" fill="#ffd18a" d="'+skyline(rank)+'"/>',['','','Hamlet or camp','Village','Town','City'][rank])).join('')+
   '<h3>Ports</h3>'+sign(anchor('#f2e6cc','#fff7e2','#1d2a2a'),'Town','You have been here')+sign(anchor('#1b2f30','#c49c6d','#e2c08c'),'Town','Not visited yet')+sign(anchor('#85f4e3','#fff7e2','#1d2a2a'),'Town','Your cargo is for here')+
   sign('<path d="M-10 8V-2L-3 -9 3 -2V-5L7 -9 11 -5V8Z" fill="#0b2a2c" stroke="#ffd18a" stroke-width="1.7"/>','A town players built')+sign(house('#071b20','#85f4e3'),'Outpost')+sign('<circle r="11" fill="#ffd18a" stroke="#201914" stroke-width="2"/><circle r="9" fill="#2c2619"/><path d="M-4 -5C-8 7 8 7 4 -5" fill="none" stroke="#ffd18a" stroke-width="2"/>','Livery stable','Horses and carriages for sale')+
   '<h3>On the water</h3>'+rounds.map(r=>sign(`<path d="M0 -12Q5 -5 4 11H-4Q-5 -5 0 -12Z" fill="#f6efe0" stroke="#071b20"/><path d="M-7 -3h3v7h-3zM4 -3h3v7h-3z" fill="${hex(r.sash)}" stroke="#071b20" stroke-width=".7"/>`,'Galley',r.name.replace(/^The /,''))).join('')+
   sign('<path d="M-7 -7L7 7M7 -7L-7 7" stroke="#1d1206" stroke-width="6"/><path d="M-7 -7L7 7M7 -7L-7 7" stroke="#ffd18a" stroke-width="3"/>','Wreck or cargo adrift')+sign('<circle r="11" fill="#e9e3d2" stroke="#0b0d10" stroke-width="2"/><path d="M7 -2L1 -2 -6 -7 -3 0 -8 5 -1 2 4 0Z" fill="#14171c"/>','The Magpies','Thieves')+
   sign('<path d="M-5 11V-10" stroke="#1b1108" stroke-width="3"/><path d="M-4 -10h12v9h-12z" fill="#fff3dc" stroke="#1b1108"/><path d="M-4 -10h4v4.500h-4zM4 -10h4v4.500h-4zM0 -5.500h4v4.500h-4z" fill="#1b1108"/>','Start of a race')+
   sign('<path d="M0 -11L10 -5V5L0 11 -10 5V-5Z" fill="#402c38" stroke="#efc897" stroke-width="1.8"/><path d="M-2 6V-6L6 -4 -2 -1" fill="none" stroke="#efc897" stroke-width="1.8"/>','Floating post')+
   '<h3>Companies</h3>'+companies.map(f=>sign(dot(9,hex(f.colour),hex(f.trim)),f.name,g.w.factions?.[f.id]?.gone?'Disbanded':'Bandit camps')).join('')+
   '<h3>Places on land</h3>'+Object.keys(placeKinds).map(k=>sign(badgeSign(k,true),placeKinds[k].name)).join('')+sign(badgeSign('camp',false),'Dark badge','Not visited yet')+
   '<h3>Found on the way</h3>'+sign('<path d="M0 -11L2.600 -2.600 11 0 2.600 2.600 0 11 -2.600 2.600 -11 0 -2.600 -2.600Z" fill="#ffd98f" stroke="#1b1108"/>','Wonder')+
   Object.values(eras).map(e=>sign(`<path d="M-1.300 -10L-5 -8 -7 7 -2 9ZM1.300 -10L5 -8 7 7 2 9Z" fill="${hex(e.tint)}" stroke="#150f08"/>`,'Echo',e.name)).join('')+
   '<h3>With a list open</h3>'+sign(dot(6,'#ffd18a','#1a1208'),'In your book')+sign(dot(5,'#0c2226','#ecd9b0'),'Not found yet')+sign('<circle r="11" fill="#ffcf8622" stroke="#ffcf86" stroke-width="2" stroke-dasharray="4 4"/>','Search around here')
 }
 // Where the things in the open list are, for as long as it is open.
 function marks(){
  if(!drawer)return []
  const p=g.p,known=p.places||[],out=[],put=(o,been,vague,tint)=>o&&out.push({x:o.x,z:o.z,key:o.key,been,vague,tint})
  if(tab==='resources')for(const q of survey)out.push({...q,been:true,resource:true})
  if(tab==='places'&&!query)for(const o of lodgings())put(o,true)
  if(tab==='places'&&query){
   for(const q of answers)if(q.key.startsWith('p.'))put(q,known.includes(q.key.slice(2)))
  }else if(tab==='places')for(const q of places)put({...q,key:'p.'+q.id},known.includes(q.id))
  if(tab==='wonders')for(const s of sites){
   const met=found(p,s)
   if(met||!s.way&&p.heard?.includes(s.id))put({...chartSite(s,g.w),key:'s.'+s.id},met)
  }
  if(tab==='echoes')for(const e of awake){const met=p.echoes?.includes(e.id),sure=met||p.heard?.includes('~'+e.id);put({...(sure?{x:e.sx,z:e.sz}:hunt(e.sx,e.sz)),key:'e.'+e.id},met,!sure,hex(eras[e.era].tint))}
  if(tab==='races')for(const r of races)put({x:r.gates[0][0],z:r.gates[0][1],key:'r.'+r.id},!!p.cups?.[r.id])
  if(tab==='friends')for(const k in dogs)put({...chart().ports.find(q=>q.id===k),key:'d.'+k},!!p.dogs?.[k])
  if(tab==='keeps')for(const k of p.hauled||[])put({...chart().ports.find(q=>q.id===stolenById[k].port),key:'t.'+k},p.returned?.includes(k))
  return out
 }
 const soonest=s=>soon(Math.max(0,s)),townName=id=>chart().ports.find(q=>q.id===id)?.name||id
 // Which galleys are due at a pier, the soonest first.
 const calls=id=>'<div class="lb-times"><small>Packets from here</small>'+callsAt(id,g.w.time,g.w.province?.galley||{},3).map(c=>`<span><i style="background:${hex(c.ship.round.sash)}"></i><b>${c.ship.name} for ${townName(c.to)}</b>${c.at<=g.w.time?'at the pier now':soonest(c.at-g.w.time)}</span>`).join('')+'</div>'
 const liner=id=>{const s=g.galleys?.list.find(l=>l.s.id===id)?.at;return s?s.port?'At '+townName(s.port)+'. Leaving '+soonest(s.left)+'.':'Next stop '+townName(s.to)+', '+soonest(s.eta)+'.':''}
 // Everything there is to say about one thing. bare: only to look at.
 function told(o,inline,bare){
  const known=g.p.places||[],been=o.place&&known.includes(o.id)||o.site&&visited(g.p,o)
  const at=o.x===undefined?'':`<small>${o.kindName||''} · ${far(o)} ${heading(self(),o)} of you</small>`,pin=sameMark(g.p.waypoint,o)
  const text=o.quay?(g.p.ship?.known?.includes(o.id)?'You have been here.':'You have not been here yet.'):o.track==='galley'?liner(o.id):o.race?o.note:o.place?been?o.note||'You have been here.':'You have not been here yet.':o.site?been?o.line:g.p.heard?.includes(o.id)?o.land?'Marked from directions on the road.':o.rumour||o.line:'You have not been here yet.':o.text||''
  const guide=o.quay?market(o.id,g.p):o.id==='frenchriver'?'For the falls, look for Chaudière Rapids on the French River.':o.id==='chaudiererapids'?'Fast water over rock shelves. Approach on foot from the upper bank.':''
  const next=o.id==='frenchriver'?['p.chaudiererapids','Find the rapids']:o.id==='chaudiererapids'?['bank','Find the upper bank']:null
  return (inline?'':`<strong>${say(o.name)}</strong>`)+at+(text?`<em>${text}</em>`:'')+(guide?`<em>${guide}</em>`:'')+(next&&!bare?`<div class="row"><button class="secondary small" data-lb="see/${next[0]}">${next[1]}</button></div>`:'')+(o.quay?calls(o.id):'')+(o.html||'')+(bare?'':(o.echo&&!o.echo.kept?'<div class="row"><button class="secondary small" data-lb="hear">Hear it again</button></div>':'')+
   (o.x===undefined?'':`<div class="row"><button class="secondary small" autofocus data-lb="pin">${pin?'Clear waypoint':'Set waypoint'}</button>${o.resource?'<button class="secondary small" data-lb="uses">Uses</button>':g.walker&&!g.walker.deck?'<button class="secondary small" data-lb="ships">Send for a ship</button>':''}${o.faint?'':(g.navPaused?'<button class="secondary small" data-lb="sail">Plot a course</button>':'')+'<button class="secondary small" data-lb="fly">'+(g.soar.on?'Fly here':'Fly over it')+'</button>'+(g.players.length>1?'<button class="secondary small" data-lb="show">Show the others</button>':'')}</div>`))
 }
 function search(value){
  const input=el('find'),side=el('list')
  query=value.trim()
  if(input.value.trim()!==query)input.value=query
  for(const b of el('head').querySelectorAll('[data-lb^="find/"]'))b.setAttribute('aria-pressed',query===b.dataset.lb.slice(5))
  side.innerHTML=list()
  side.scrollTop=0
  selectRow(side)
  el('map').marks=marks()
 }
 function paint(){
  const now=performance.now()
  if(last&&now<check)return
  check=now+100
  const page=edition(),key=[page,g.p.waypoint?.x,g.p.waypoint?.z,chosen?.name,chosen?.key,chosen?.quay||chosen?.track?Math.floor(g.w.time/5):0].join('/')
  if(key===last)return
  last=key
  const canvas=el('map'),panel=canvas.closest('.lakebook'),side=el('list')
  shown=null
  if(side.edition===page){if(drawer)selectRow(side);canvas.stamp=null;return}
  side.edition=page
  const pages=counts(),top=side.dataset.tab===tab?side.scrollTop:0,[n,all,unit,name,text,more]=pages[tab]
  panel.classList.toggle('open',drawer)
  for(const b of panel.querySelectorAll('.lb-rail button')){
   const k=b.dataset.lb.slice(4),on=drawer&&k===tab,count=b.querySelector('b'),value=tally(k,pages)
   b.classList.toggle('active',on);b.setAttribute('aria-expanded',on)
   if(count.textContent!==value)count.textContent=value
  }
  side.dataset.tab=tab
  if(drawer){
   el('head').innerHTML=`<div class="turn"><h2>${parts[tab]}</h2>${pad.on?cap('X'):''}<button data-lb="shut" class="lb-shut" aria-label="Close this list">‹</button></div>`+(unit?`<small>${name===parts[tab]?'':name+' · '}${n} of ${all} ${unit}${more?' · '+more:''}</small><div class="lb-bar"><i style="width:${all?n/all*100:0}%"></i></div>`:'')+`<p>${text}</p>`
   if(tab==='places'){
    el('head').insertAdjacentHTML('beforeend',`<div class="lb-find"><input type="search" id="lb-find" maxlength="64" aria-label="Find on the lake" placeholder="Find a place, goods or a player" autocomplete="off">${[['market','Markets'],['camp','Camps'],['falls','Falls'],['crew','Crew']].map(([key,name])=>`<button data-lb="find/${key}">${name}</button>`).join('')}</div>`)
    const input=el('find')
    input.oninput=()=>search(input.value)
    input.onkeydown=e=>{
     if(e.key==='Escape'&&!query)return
     e.stopPropagation()
     if(e.key==='Enter'){e.preventDefault();side.querySelector('button')?.click()}
    }
    search(query)
   }else{
    side.innerHTML=list()
    selectRow(side)
   }
   side.scrollTop=top
  }else side.replaceChildren()
  canvas.marks=marks();canvas.drawer=drawer
 }
 // The card goes with whatever is picked out, or with what is being pointed at.
 function card(canvas){
  const box=el('card'),h=tools.map.height,free={left:drawer?RAIL+DRAWER+10:RAIL+10,right:14,top:TOP+8,bottom:BOTTOM+10},crosshair=pad.on&&!drawer&&!canvas.buttons
  const m=tools.map,held=crosshair&&chosen?.x!==undefined&&Math.hypot(chosen.x-m.x,chosen.z-m.z)*m.scale<tools.hand()
  // What has been picked out keeps its card for as long as the cross is on it.
  const at=drag||held?null:crosshair?{x:m.width/2,y:h/2}:hover,q=at&&thing(at.x,at.y),same=q&&chosen&&(q.key?q.key===chosen.key:sameMark(q,chosen)),id=q&&!same?q.key||q.name:null
  if(id!==peeking){peeking=id;peekAt=performance.now();if(!id)peek=null}
  if(id&&performance.now()-peekAt>170)peek=q
  const o=peek||(chosen?.x===undefined?null:chosen);canvas.told=false
  if(!o){if(!box.classList.contains('away'))box.className='lb-card away';shown=null;return}
  if(shown!==(o===peek?id:o)){
   shown=o===peek?id:o;box.innerHTML=o===peek?told(o,false,true):'<button class="lb-off" data-lb="off" aria-label="Close">×</button>'+told(o);box.className='lb-card'+(o===peek?' peek':'')
  }
  if(besideMark(box,canvas,tools.map,o,free))canvas.told=sameMark(o,g.p.waypoint)
 }
 function prompts(canvas){
  const pin=pad.on&&!canvas.buttons?tools.marked(tools.map.width/2,tools.map.height/2,g.p.waypoint):false,now=[pad.on,drawer,!!canvas.buttons,pin].join()
  if(now===keysNow)return;keysNow=now
  el('keys').innerHTML=chartKeys(!pad.on?[['','<i>Click</i> Set or clear waypoint'],['','<i>Drag</i> Move'],['','<i>Scroll</i> Zoom'],['Esc',drawer?'Close list':'Close map']]:drawer?[['A','Choose'],['LS','List'],['X','Next collection'],['RS','Move map'],['LT RT','Zoom'],['B','Close list']]:
   canvas.buttons?[['A','Choose'],['LS','Back to map'],['Y','Collections'],['B','Close map']]:[['A',pin?'Clear waypoint':'Set waypoint'],['LS','Move'],['LT RT','Zoom'],['X','Where I am'],['Y','Collections'],['Pad','Buttons'],['B','Close map']])
 }
 function draw(){
  const canvas=el('map')
  if(!canvas||g.mode!=='dialog')return void(raf=0)
  const width=canvas.settling?tools.map.width:canvas.clientWidth
  if(!width)return void(raf=0)
  raf=requestAnimationFrame(draw)
  canvas.track()
  const sheet=chosen?.sheet
  if(sheet&&!sheet.done&&(sheet.open!==readable(sheet,g.p,g.w)||g.w.province.sites.found['hoard.'+sheet.id])){
   chosen=read(chosen.key);last=''
  }
  paint()
  const s=g.p.ship,me=self(),m=tools.map,now=performance.now(),dt=Math.min(.05,(now-tick)/1000);tick=now
  // Something under way keeps its card beside it.
  if(chosen?.track==='site'&&chosen.crawler){const {x,z}=chosen.crawler(g.w.time,g.w);chosen.x=x;chosen.z=z}
  if(chosen?.track==='galley'){const l=g.galleys?.list.find(l=>l.s.id===chosen.id)?.at;if(l){chosen.x=l.x;chosen.z=l.z}}
  if(chosen?.track==='mate'&&now>=friendAt){
   friendAt=now+250
   const o=crew(g).find(o=>o.id===chosen.id)
   if(o){
    if(chosen.kindName!==o.kindName||far(chosen)!==far(o))shown=null
    Object.assign(chosen,o)
   }
   else{chosen.track=null;chosen.kindName='Last seen';chosen.text='';shown=null}
  }
  if(glide){
   const k=1-Math.exp(-dt*9),z=Math.log(glide.zoom/m.zoom);m.x+=(glide.x-m.x)*k;m.z+=(glide.z-m.z)*k;m.zoom*=Math.exp(z*k)
   if(Math.hypot(glide.x-m.x,glide.z-m.z)*(m.scale||0)<.5&&Math.abs(z)<.004){Object.assign(m,glide);glide=null}
  }
  canvas.frame={left:drawer?RAIL+DRAWER:RAIL,top:TOP,bottom:18,brief:drawer&&width<1400}
  const changed=tools.draw(canvas,{...s,x:me.x,z:me.z,yaw:me.yaw,route:g.navPaused?s.route:[]},g,false,chosen?.x!==undefined?{x:chosen.x,z:chosen.z,id:1}:null,null,peek||pad.on?null:hover)
  // How wide the paper is only shows once it has been drawn.
  if(home){const to=typeof home==="object"?home:me;home=false;Object.assign(m,over(to,m.zoom))}
  // Pointing at nothing, or away from the paper, puts the card away as well.
  if((changed||peeking&&shown!==peeking||hover!==pointed)&&(!drag||shown||chosen)){pointed=hover;card(canvas)}
  prompts(canvas)
 }
 // The named thing under a point of the glass, if there is one.
 function thing(x,y){
  const m=tools.map,w=m.width/2,h=m.height/2
  const hit=tools.named(x,y)
  if(hit?.tag?.landing)return read((hit.port?'h.':'s.')+hit.tag.q.id)
  let best=null,near=tools.hand();for(const q of el('map').marks||[]){const d=Math.hypot(w+(q.x-m.x)*m.scale-x,h+(q.z-m.z)*m.scale-y);if(d<near){near=d;best=q}}
  if(best)return read(best.key)
  const q=tools.target(x,y),port=!q.track&&!hit?.place&&chart().ports.find(o=>Math.hypot(w+(o.x-m.x)*m.scale-x,h+(o.z-m.z)*m.scale-y)<tools.hand())
  if(q.track==='site')return read('s.'+q.id)
  if(q.track==='mate')return read('f.'+q.id)
  if(q.track)return {...q,kindName:{galley:'Galley',barge:'Barge',enemy:'Hostile ship',mate:'Player'}[q.track]||'Ship'}
  if(hit?.place)return placeCard(hit.place)
  if(hit?.wonder)return read('s.'+hit.wonder.id)
  if(hit?.cave)return read('c.'+hit.cave.id)
  if(hit?.echo)return read('e.'+hit.echo.id)
  if(port||hit?.port)return read('h.'+(hit?.port||port).id)
  if(hit?.post){
   const {name,x,z,story,kind}=hit.post
   return {name,x,z,text:story,kindName:'Floating '+kind}
  }
  if(hit?.outlaw)return camp(hit.outlaw)
  if(hit?.home)return {...q,kindName:'A town players built'}
  if(q.site)return {...q,kindName:'Outpost'}
  return null
 }
 function camp(o){
  const enc=g.w.province?.encounters?.[o.id],hav=o.berths&&g.w.fleet?.havens?.[o.id]
  const company=factions[enc?.garrison||o.faction]
  const trophy=o.trophy&&furniture[o.trophy]?' Strongroom trophy: '+furniture[o.trophy].name+'.':''
  const blurb=(o.size===2&&strongholdRumours[o.kind]?strongholdRumours[o.kind]:o.story||o.effect||'Outlaw camp along the trail.')+trophy
  const reward=o.berths?'':spoils(o,enc)
  const strength=enc?.looted?'Taken':enc?.cleared?'Unguarded':campStrength(o,hav)
  return {key:o.berths?undefined:'a.'+o.id,id:o.id,name:o.name,x:o.x,z:o.z,kindName:(company?company.name+' · ':'')+strength,text:blurb,html:reward?'<small class="lb-haul">'+(o.chest?'Strongroom':'By the fire')+' · '+reward+'</small>':''}
 }
 // Everything the book knows about one of its entries.
 function read(key){
  let chosen=null
  const [kind,id]=[key[0],key.slice(2)]
  if(key==='bank')return upperBank
  if(kind==='a'&&byRoad.has(id))return camp(byRoad.get(id))
  if(kind==='l')return lodgings().find(o=>o.key===key)
  if(kind==='f')return crew(g).find(o=>o.key===key)
  if(kind==='u')chosen={...survey.find(q=>q.key===key),resource:true}
  if(kind==='h'){const q=chart().ports.find(q=>q.id===id);chosen={id,name:q.name,x:q.x,z:q.z,quay:true,kindName:bySettlement.get(key)?.kind||'Town'}}
  if(kind==='p'){const q=placeById.get(id);if(q)chosen=placeCard(q)}
  if(kind==='c'){const q=caveById.get(id);if(q)chosen={id,name:q.name,x:q.x,z:q.z,kindName:q.kind,text:q.text}}
  if(kind==='s'){
   const s=sites.find(s=>s.id===id),met=found(g.p,s)
   const been=g.reveal||met
   // Where it stands is on the chart. What it is called you learn by going there.
   const settlement=bySettlement.get(key),named=been||settlement
   chosen={...chartSite(s,g.w),name:named?s.name:s.kind,site:true,faint:!named,kindName:settlement?.kind||(named?s.kind:'Not visited yet')}
  }
  if(kind==='e'){
   const e=echoById.get(id),been=e.kept||g.p.echoes?.includes(id),told=g.reveal||g.p.heard?.includes('~'+id),q=e.kept?null:been||told?{x:e.sx,z:e.sz}:hunt(e.sx,e.sz)
   chosen=been?{id,name:e.name,echo:e,...(q||{}),kindName:'Veil-Sight · '+e.year,text:e.text+(e.more?'<br><br>'+e.more:''),html:(id==='big-chaudiere'?frenchDams():'')+`<small>${e.kept?e.year+'. '+reasons[e.kept]:'<details><summary>Where this is written down</summary>'+e.from.join(', ')+'</details>'}</small>`}:{id,name:told?e.stand==='water'?'A lamp on the water':'A split stone':'Not heard yet',...q,faint:!told,kindName:'Veil-Sight · '+e.year,text:told?'“'+hearsay(e)+'”':e.stand==='water'?'There should be a lamp on the water, somewhere near '+nearby(e).name+'.':'There should be a split stone with light in it, somewhere near '+nearby(e).name+'.'}
  }
  if(kind==='r'){const r=raceById.get(id);chosen={id,name:r.name,x:r.gates[0][0],z:r.gates[0][1],race:true,place:true,kindName:r.where,note:r.line+' '+'Gold '+clock(r.cups[0])+'. Silver '+clock(r.cups[1])+'. Bronze '+clock(r.cups[2])+'.'}}
  if(kind==='t'){const q=stolenById[id],port=chart().ports.find(o=>o.id===q.port),home=g.p.returned?.includes(id);chosen={id,name:q.name,x:port.x,z:port.z,place:true,race:true,kindName:port.name,note:home?q.thanks:q.text+' It belongs in '+port.name+'.'}}
  if(kind==='j'){const r=racers[id],port=chart().ports.find(q=>q.id===id),won=g.p.marbles?.includes(id),next=marbleRanks.find(k=>k.n>(g.p.marbles?.length||0));chosen={kid:id,name:won?r.marble:'An empty place',x:port.x,z:port.z,place:true,race:true,kindName:port.name,note:won?'It was '+r.name+'’s. '+(next?next.n-g.p.marbles.length+' more, and they call you '+next.title+'.':'That is all of them.'):'Somebody small in '+port.name+' has the marble that goes here.'}}
  if(kind==='y'){const o=skies[id],met=g.p.skies?.includes(id);chosen={id,name:met?o.name:'Not seen yet',text:met?o.note:o.hint}}
  if(kind==='b'){const c=creatures[id],met=g.p.beasts?.includes(id);chosen={id,name:met?c.name:'Not seen yet',text:met?c.note:c.night?'Something that is only about after dark.':c.wet?'Something that lives on the water.':'Something that lives in the woods. Walk slowly.'}}
  if(kind==='g'){const q=monsters[id],met=g.p.monsters?.seen[id],won=g.p.monsters?.slain[id];chosen={id,name:met?q.name:'Not seen yet',text:met?q.page+(won?'<br><br>You have sent it down'+(won>1?' '+won+' times.':'.'):''):q.rumour[1]}}
  if(kind==='d'||kind==='n'){
   const port=chart().ports.find(q=>q.id===id),d=dogs[id],c=culprits[id],met=kind==='n'||g.p.dogs?.[id],n=g.p.dogs?.[id]?.n
   chosen={id,name:kind==='n'?c.name:met?d.name:'Somebody with four legs',x:port.x,z:port.z,place:true,race:true,kindName:port.name,note:kind==='n'?'In the boards. '+c.crime+'.':met?d.tale+(n>1?' You have said hello '+n+' times.':''):'Every town has one dog. You have not been introduced.'}
  }
  if(kind==='k'){const k=keeps[id];chosen={id,name:k.name,text:k.text,html:k.use?`<small>${k.use}</small>`:''}}
  if(kind==='m'){
   const m={...hoards[id],id,done:!!g.w.province?.sites?.found?.['hoard.'+id]}
   m.open=m.done||readable(m,g.p,g.w)
   m.slips=slipsFound(g.w)
   m.wing=m.half&&chartWing(g.p,id)
   if(m.wing&&!m.open)m.text='You have the '+m.wing+' wing. Both of you must unfold your charts. Sailing alone? Duncan at Goose Island Landing has a tracing.'
   const hint=m.grave?'Read the board before digging.':m.frost&&g.p.tales.includes('frozen.'+id)?'Carry the frozen box to a lit fire.':m.bed!=null?(m.bed< -2?'Dive and open the chest.':'Reach down in the shallows.'):m.cache?'Open the box by hand.':'Bring a spade.'
   chosen={sheet:m,name:m.name,text:(m.verse?'The last line tells where to look.':m.open&&m.joined||m.text)+(m.done||!m.open?'':'<br><br><b>'+hint+'</b>'),
    html:'<canvas width="640" height="420" style="width:100%"></canvas>',paint:c=>g.drawTreasure?.(c,m)}
  }
  if(chosen?.sheet){
   const m=chosen.sheet
   if(m.pins&&!m.done){
    const missing=missingPins(g.w,m)
    chosen.text+=missing.length?'<br>Missing brass pins · '+missing.map(k=>hoards[k].name).join(', '):'<br>All three pins fit.'
   }
   if(m.done&&m.find&&g.p.tales.includes('relic.'+m.find)){
    const [name,tier,story]=finds[m.find]
    chosen.text='<b>'+name+' · Tier '+tier+'</b><br>'+story
   }
   if(m.done&&m.slip!=null)chosen.text=fares[m.slip]+'<br><br>'+m.slips.length+' of 4 receipts. Match their backs. Find the guard on the main pier at High-Anchor.'
   if(m.grave&&m.done)chosen.text=g.w.province.sites.state['rest.'+m.id]?'The seal remains whole.':'The seal was broken.'
  }
  if(chosen)chosen.key=key
  return chosen
 }
 function pick(key,center=true){
  chosen=read(key);peek=null;last=''
  if(chosen?.sheet&&g.p.kin?.length)send('treasure',{op:'unfold',id:chosen.sheet.id})
  if(key[0]==='e'){const e=echoById.get(key.slice(2));if(e?._h&&!e._loaded)ensureEchoText(e).then(()=>{if(chosen?.key===key){chosen=read(key);last=''}}).catch(()=>{})}
  else if(key[0]==='s'){const s=sites.find(o=>o.id===key.slice(2));if(s?.settle?._h&&!s.settle._loaded)ensureSiteText(s).then(()=>{if(chosen?.key===key){chosen=read(key);last=''}}).catch(()=>{})}
  if(center&&chosen?.x!==undefined&&tools){
   // Show the doorstep up close. Return to a useful scale when
   // choosing the next stop, which may be across the lake.
   const level=chosen.zoom||((query&&tab==='places'||chosen.track==='mate')?key[0]==='a'?18:8:tools.map.zoom)
   const zoom=chosen.resource?Math.min(85,22000/(chosen.length||200)):Math.max(level,chosen.weight===3?3.2:5.2)
   glide=over(chosen,zoom)
   // A list choice has a known destination. Let the worker get
   // there first and keep the paper under the pointer until rest.
   tools.prepareView(glide,g.options?.quality==='low')
  }
  g.sound?.play('page',.5)
 }
 // The middle of the part of the chart that can be seen, and not of the glass.
 const over=(q,zoom)=>{
  const m=tools.map,offset=q.resource?(RAIL+DRAWER-340)/2:DRAWER/2
  return {x:q.x-(drawer&&m.scale?offset*m.zoom/(m.scale*zoom):0),z:q.z,zoom}
 }
 const slip=way=>{const m=tools?.map;glide=null;if(m?.scale)m.x-=way*DRAWER/2/m.scale}
 function turn(k){
  if(!drawer)slip(1)
  drawer=true;tab=k
  if(tab==='resources'){chosen=null;whole()}
  else{
   if(tools.map.inset)whole()
   if(chosen?.x===undefined||chosen?.resource)chosen=null
  }
  last='';g.sound?.play('page',.6)
 }
 // Puts away the open list. False: there was none.
 function shut(){
  if(!drawer||!el('map'))return false
  slip(-1);drawer=false;if(chosen?.x===undefined)chosen=null
  if(tools.map.inset){tools.map.inset=0;if(tools.map.zoom<1)whole()}
  el('map').buttons=false;last='';g.sound?.play('page',.4);return true
 }
 function whole(){
  glide=null
  tools.map.inset=drawer&&tab==='resources'?RAIL+DRAWER:0
  tools.center()
  if(drawer&&!tools.map.inset)slip(1)
 }
 const toMe=()=>{const m=tools.map,q=over(self(),Math.max(8,m.zoom)),near=Math.hypot(q.x-m.x,q.z-m.z)*(m.scale||0)<4;if(near&&m.zoom>1.05)whole();else glide=q}
 // The waypoint, as the thing it was put on.
 function marked(){
  const q=g.p.waypoint;if(!q)return null
  const at=(list,k)=>{const o=list.find(o=>Math.hypot(o.x-q.x,o.z-q.z)<1);return o&&read(k+o.id)}
  if(q.track==='site')return read('s.'+q.id)
  if(q.track==='mate')return read('f.'+q.id)||{...q,kindName:'Last seen'}
  if(!q.track)if(sameMark(upperBank,q))return upperBank
  return !q.track&&(at(chart().ports,'h.')||at(places,'p.')||at(camps,'a.'))||{...q,kindName:q.track?'Ship':chart().water(q.x,q.z)?'Open water':'Dry land'}
 }
 // which: a part of the book to open it at. view: where another chart was looking.
 function open(which,view){
  if(!chart()){note('The chart is still being unrolled');return}
  query=''
  if(which)tab=which;drawer=!!which
  tools??=mapTools(chart())
  modal('Map',`<div class="lb-map"><canvas id="lb-map" aria-label="Map of Lake Nipissing. Scroll to zoom, drag to move, click to set or clear a waypoint."></canvas>
  <aside class="lb-drawer"><header id="lb-head"></header><div class="lb-list" id="lb-list"></div></aside>${rail()}
  <div class="lb-card away" id="lb-card"></div>
  <div class="lb-tools"><button data-lb="in" aria-label="Zoom in">+</button><button data-lb="out" aria-label="Zoom out">−</button><button data-lb="me" aria-label="Where I am">${icon('locate')}<em>Where I am</em></button><button data-lb="all" aria-label="Whole lake">${icon('whole')}<em>Whole lake</em></button></div>
  <div class="chart-keys" id="lb-keys"></div></div>`,'Lake Nipissing',true)
  const panel=document.getElementById('dialog').firstChild
  panel.classList.add('lakebook');panel.querySelector('.close').dataset.do='resume'
  last=keysNow='';glide=peek=peeking=shown=null;chosen=marked();hover=null
  tools.map.inset=0
  const m=tools.map
  if(which==='resources'){
   tools.map.width=el('map').clientWidth;whole()
   // Give the controller the selected row on the very first paint.
   if(view?.resourceKey)pick(view.resourceKey)
  }else if(view?.focus){
   const f=view.focus
   if(f.key){
    tools.map.width=el('map').clientWidth;whole();pick(f.key,true)
   }else if(Number.isFinite(f.x)&&Number.isFinite(f.z)){
    chosen={...f,kindName:f.kindName||'Target'}
    const zoom=Math.max(8,f.zoom||view?.zoom||m.zoom)
    home=m.scale?false:chosen
    Object.assign(m,over(chosen,zoom),{scale:(m.scale||0)/m.zoom*zoom})
   }
  }
  // It opens where you are, every time, as close as it was last looked at.
  else{const zoom=Math.max(8,view?.zoom||m.zoom);home=!m.scale;Object.assign(m,over(self(),zoom),{scale:(m.scale||0)/m.zoom*zoom})}
  panel.onclick=async e=>{
   const b=e.target.closest('[data-lb]')
   if(!b)return
   const [op,...rest]=b.dataset.lb.split('/'),canvas=el('map')
   if(op==='tab')drawer&&tab===rest[0]?shut():turn(rest[0])
   if(op==='find'){
    if(tab!=='places'){query=rest[0];turn('places')}
    else search(query===rest[0]?'':rest[0])
   }
   if(op==='shut')shut()
   if(op==='off'){chosen=null;canvas.buttons=false}
   if(op==='see'){
    const k=rest.join('/')
    if(chosen?.key===k&&chosen.resource)mark(g,sameMark(g.p.waypoint,chosen)?null:chosen)
    else if(chosen?.key===k&&chosen.x===undefined)chosen=null
    else pick(k)
   }
   if(op==='hear'){const e=chosen.echo;g.sound?.hushGroup?.('echo');for(const text of [e.text,e.more])if(text)g.sound?.say(text,{rank:4,subtitle:false,wait:30,group:'echo'})}
   if(op==='in'||op==='out'){glide=null;tools.zoom(canvas.clientWidth/2,canvas.clientHeight/2,op==='in'?1.7:1/1.7)}
   if(op==='uses'&&chosen?.resource)return g.inventory.inspect(chosen)
   if(op==='ships')return g.fleet.open()
   if(op==='me')toMe()
   if(op==='deck')return g.cards.decks()
   if(op==='ask'){g.report('cards',{op:'ask',to:+rest[0]});return resume()}
   if(op==='all')whole()
   if(op==='pin')mark(g,sameMark(g.p.waypoint,chosen)?null:chosen)
   if(op==='show'){g.company.mark(chosen);g.sound?.play('page',.8)}
   if(op==='fly'){if(!g.soar.on){await g.soar.start()}resume();return g.soar.go(chosen)}
   if(op==='sail'){mark(g,chosen);resume();g.sailTo?.(chosen)}
   if(op==='off'||op==='see'||op==='pin')last=''
  }
  const canvas=el('map'),spot=e=>({x:e.clientX,y:e.clientY})
  let pending
  canvas.track=()=>{
   if(!pending)return
   const p=hover=pending
   pending=null
   if(!drag)return
   drag.far+=Math.hypot(p.x-drag.x,p.y-drag.y)
   tools.pan(p.x-drag.x,p.y-drag.y);drag.x=p.x;drag.y=p.y
  }
  canvas.onpointerdown=e=>{glide=null;pending=null;drag={...spot(e),far:0};canvas.setPointerCapture(e.pointerId)}
  canvas.onpointermove=e=>{pending=spot(e)}
  canvas.onpointercancel=()=>drag=pending=hover=null
  canvas.onpointerup=e=>{
   canvas.track()
   const p=spot(e),still=drag?.far<5
   drag=null
   if(!still)return
   pickMap(p.x,p.y)
  }
  // One press sets the mark, on open water or on whatever is there.
  function pickMap(x,y){
   const q=tools.target(x,y),old=g.p.waypoint
   hover=peek=null;glide=null
   const hit=thing(x,y)
   // A place is not always marked on the very spot it was clicked on.
   if((!tools.named(x,y)?.tag?.landing&&tools.marked(x,y,old))||sameMark(q,old)||hit?.x!=null&&sameMark(hit,old)){
    mark(g,null);chosen=null;last='';return
   }
   if(hit?.key)pick(hit.key,false)
   else chosen=hit||{...q,kindName:chart().water(q.x,q.z)?'Open water':'Dry land'}
   if(chosen?.x!=null){
    // The lake takes a mark down on arrival, so one set underfoot is gone at once.
    const me=self();if(!g.soar?.on&&Math.hypot(chosen.x-me.x,chosen.z-me.z)<(g.walker?14:35))note('You are already here')
    else mark(g,chosen)
   }
   last=''
  }
  chartControls(canvas,tools,pickMap)
  canvas.moved=()=>glide=null
  // The buttons of the pad that belong to this page and to no other.
  canvas.chartKeys=()=>{
   if(pad.hit(3)){drawer?shut():turn(tab);return true}
   if(!drawer){if(pad.hit(2)){toMe();return true}return false}
   // A page with nothing to choose on it is only read.
   const page=el('list'),read=!page.querySelector('button'),up=pad.L.y||(pad.down(13)?1:0)-(pad.down(12)?1:0);if(read&&Math.abs(up)>.1)page.scrollTop+=up*13
   // The bumpers turn the pages of the whole book, here as everywhere.
   if(pad.hit(2)){turn(order[(order.indexOf(tab)+1)%order.length]);pad.rumble(0,.2,40);return true}
   return false
  }
  canvas.onpointerleave=()=>pending=hover=null
  canvas.onwheel=e=>{canvas.track();glide=null;const p=spot(e);tools.zoom(p.x,p.y,Math.exp(-Math.max(-300,Math.min(300,e.deltaY))*.002));e.preventDefault()}
  if(!raf)draw()
  if(view?.resourceKey){
   paint()
   el('list').querySelector('.on')?.scrollIntoView({block:'nearest'})
  }
 }
 return {open,pick,shut,tally,show:k=>{tab=k;last=''},get tab(){return tab},get drawer(){return drawer}}
}
