import {chartControls,mark,sameMark} from './waypoint.js'
import {most} from '../shared/archery.js'
import {stolen,stolenById} from '../shared/magpies.js'
import {racers,marbleRanks} from '../shared/youngsters.js'
import {races,raceById,cupNames,clock} from '../shared/races.js'
import {places,ranks,nextRank} from '../shared/places.js'
import {kinds} from '../shared/gazetteer.js'
import {sites} from '../shared/sites.js'
import {creatures} from '../shared/wildlife.js'
import {skies,skyIds,forecast} from '../shared/skies.js'
import {hoards} from '../shared/treasure.js'
import {keeps} from '../shared/keeps.js'
import {dogs} from '../shared/dogs.js'
import {culprits} from '../shared/pillory.js'
import {cards} from '../shared/cards.js'
import {rivals} from '../shared/rivals.js'
import {echoes,awake,echoById,eras,listeners,hearsay} from '../shared/echoes.js'
import {mapTools,distanceLabel} from './navyChart.js'
// Where to look, for whoever has not looked there yet.
const tracks={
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

// One book for the whole lake: its chart, its names, the strange things on it
// and whatever you carried home.
export function makeLakebook(g,{modal,resume,note,chart}){
 let tab='places',tools,chosen=null,hover=null,drag=null,raf=0
 const self=()=>g.soar?.body&&g.soar.on?g.soar.body:g.walker||g.p.ship
 const stamp=()=>JSON.stringify([tab,g.p.places?.length,g.p.sights?.length,g.p.odd?.length,g.p.echoes?.length,g.p.keeps?.length,g.p.heard?.length,g.p.maps?.length,g.p.beasts?.length,g.p.skies?.length,g.p.cups&&Object.keys(g.p.cups).length,g.p.marbles?.length,g.p.noses?.length,Object.keys(g.p.dogs||{}).length,g.p.hauled?.length,g.p.returned?.length,tab==='skies'?Math.floor((g.w?.time||0)/20):0,g.p.cards?.length,g.p.beat?.length,g.players?.length,g.p.waypoint?.name,chosen?.name])
 let last=''
 const el=k=>document.getElementById('lb-'+k)
 function row(o,been,extra){return `<button class="lb-row ${been?'been':''} ${chosen?.name===o.name?'on':''}" data-lb="see/${o.key}"><b style="font-weight:400">${o.name}</b><span>${extra}</span></button>`}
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
 function list(){
  const p=g.p,known=p.places||[],seen=p.sights||[],heard=p.heard||[]
  if(tab==='places'){
   const groups=new Map(regions.map(([k])=>[k,[]]))
   for(const q of places)groups.get(region(q)).push(q)
   return [...groups].map(([k,a])=>`<h3>${k} · ${a.filter(q=>known.includes(q.id)).length} / ${a.length}</h3>`+a.sort((a,b)=>b.weight-a.weight||a.name.localeCompare(b.name)).map(q=>row({name:q.name,key:'p.'+q.id},known.includes(q.id),(known.includes(q.id)?'':'')+kinds[q.kind])).join('')).join('')
  }
  if(tab==='wonders'){
   const met=sites.filter(s=>!s.small&&seen.includes(s.id)),told=sites.filter(s=>!s.small&&!seen.includes(s.id)&&heard.includes(s.id)),small=sites.filter(s=>s.small),odd=small.filter(s=>p.odd?.includes(s.id))
   return `<h3>Seen with your own eyes · ${met.length}</h3>`+(met.map(s=>row({name:s.name,key:'s.'+s.id},true,s.kind)).join('')||'<p class="desc">Nothing yet. The lake keeps its best things a little out of the way.</p>')+
    `<h3>Only heard about · ${told.length}</h3>`+(told.map(s=>row({name:s.talk||'A story',key:'s.'+s.id},false,'Rumour')).join('')||'<p class="desc">Ask people what they have seen. Someone always has a story.</p>')+
    `<h3>Odd things · ${odd.length} / ${small.length}</h3>`+(odd.map(s=>row({name:s.name,key:'s.'+s.id},true,'Odd')).join('')||'<p class="desc">Walk out of any town, along the shore, and keep looking at the trees.</p>')
  }
  if(tab==='echoes'){
   const met=p.echoes||[]
   return `<p class="desc lb-other">Look for a split stone with light in it, or a lamp on open water. People in the inns can point you to the nearest.</p>`+
    Object.entries(eras).map(([k,era])=>{const all=echoes.filter(e=>e.era===k),open=all.filter(e=>!e.kept);return `<h3 style="color:#${era.tint.toString(16)}">${era.name} · ${open.filter(e=>met.includes(e.id)).length} / ${open.length}</h3>`+all.map(e=>e.kept?row({name:e.name,key:'e.'+e.id},true,'Only told'):met.includes(e.id)?row({name:e.name,key:'e.'+e.id},true,e.year):row({name:'Near '+nearby(e).name,key:'e.'+e.id},false,(p.heard||[]).includes('~'+e.id)?'Told of · '+e.year:e.year)).join('')}).join('')
  }
  if(tab==='beasts'){
   const met=p.beasts||[],all=Object.entries(creatures)
   return `<h3>Creatures · ${met.length} of ${all.length}</h3>`+all.map(([k,c])=>met.includes(k)?row({name:c.name,key:'b.'+k},true,'Seen'):row({name:tracks[k]?.[0]||'Something',key:'b.'+k},false,tracks[k]?.[1]||'')).join('')
  }
  if(tab==='skies'){
   const met=p.skies||[]
   return `<h3>Skies · ${met.length} / ${skyIds.length}</h3>`+(p.keeps?.includes('weatherglass')?`<div class="lb-row glass"><b style="font-weight:400">${weather()}</b></div>`:'')+skyIds.map(k=>met.includes(k)?row({name:skies[k].name,key:'y.'+k},true,'Seen'):row({name:skies[k].hint,key:'y.'+k},false,'')).join('')
  }
  if(tab==='maps'){
   const found=g.w.province?.sites?.found||{},maps=(p.maps||[]).filter(k=>hoards[k]).map(k=>({...hoards[k],id:k,done:!!found['hoard.'+k]}))
   return `<h3>Treasure maps · ${maps.length}</h3>`+(maps.map(m=>row({name:m.name,key:'m.'+m.id},!m.done,m.done?'Dug up':'Unsolved')).join('')||'<p class="desc">Keep an eye on the water when you sail. Some bottles have a corner of the lake drawn inside them.</p>')
  }
  if(tab==='friends'){
   const town=id=>chart().ports.find(q=>q.id===id).name,met=p.dogs||{},ids=Object.keys(dogs)
   return `<h3>Dogs · ${ids.filter(k=>met[k]).length} / ${ids.length}</h3>`+ids.map(k=>row({name:met[k]?dogs[k].name:'Somebody with four legs',key:'d.'+k},!!met[k],town(k))).join('')+
    `<h3>Noses scratched · ${(p.noses||[]).length} / ${Object.keys(culprits).length}</h3>`+((p.noses||[]).map(k=>row({name:culprits[k].name,key:'n.'+k},true,town(k))).join('')||'<p class="desc">In the square of every town there are two boards, and by day there is generally somebody in them who cannot reach their own nose.</p>')
  }
  if(tab==='races'){
   const all=g.w.province?.races||{},won=p.marbles||[],kids=Object.entries(racers)
   const tray=`<h3>Marbles · ${won.length} / ${kids.length}</h3><p class="desc">In every harbour there is one child who is quicker than the rest. To the end of the pier, for whatever is in their pocket.</p><div class="lb-tray">${kids.map(([id,r])=>`<button data-lb="see/j.${id}" class="${won.includes(id)?'won':''} ${chosen?.kid===id?'on':''}" style="--glass:${r.colour}" aria-label="${won.includes(id)?r.marble:'An empty place'}"><i></i></button>`).join('')}</div>`
   return `<h3>Races · ${races.filter(r=>p.cups?.[r.id]===3).length} / ${races.length} gold</h3><p class="desc">Red on the right. Cross the line, and the clock starts. Straight through the middle of a gate, the wind is kinder for a while.</p>`+races.map(r=>row({name:r.name,key:'r.'+r.id},!!p.cups?.[r.id],p.cups?.[r.id]?cupNames[p.cups[r.id]]:r.where)+(all[r.id]||[]).slice(0,4).map((q,i)=>`<div class="lb-row time"><b style="font-weight:400">${i+1}. ${say(q.name)}</b><span>${clock(q.t)}</span></div>`).join('')).join('')+tray+shoot(p)
  }
  if(tab==='cards'){
   const own=p.cards||[],beat=p.beat||[],crew=(g.players||[]).filter(o=>o.id!==p.id)
   return `<h3>Three Waters · ${new Set(own).size} / ${Object.keys(cards).length} cards</h3>`+(own.length?'<button class="secondary small" data-lb="deck">Look through your cards</button>':'<p class="desc">In every inn on the lake there is somebody with a pack of cards, looking at the door. Baptiste, at West Reach, will teach anybody.</p>')+
    crew.map(o=>`<div class="lb-row"><b style="font-weight:400">${say(o.name)}</b><button class="secondary small" data-lb="ask/${o.id}">Ask for a game</button></div>`).join('')+
    `<h3>Around the lake · ${beat.length} / ${rivals.length} beaten</h3>`+rivals.map(r=>{const port=chart().ports.find(q=>q.id===r.id);return `<div class="lb-row ${beat.includes(r.id)?'been':''}"><b style="font-weight:400">${beat.includes(r.id)||r.id==='west'?r.name:'Somebody'}</b><span>${port.name}${beat.includes(r.id)?' · beaten':''}</span></div>`}).join('')
  }
  return `<h3>Keepsakes · ${(p.keeps||[]).length} / ${Object.keys(keeps).length}</h3>`+((p.keeps||[]).map(k=>keeps[k]&&row({name:keeps[k].name,key:'k.'+k},true,keeps[k].use?'Useful':'Keepsake')).join('')||'<p class="desc">Your pockets are empty.</p>')+`<h3>Stolen goods · ${(p.returned||[]).length} / ${stolen.length} brought home</h3>`+((p.hauled||[]).map(k=>row({name:stolenById[k].name,key:'t.'+k},p.returned?.includes(k),p.returned?.includes(k)?'Back home':'For '+chart().ports.find(q=>q.id===stolenById[k].port).name)).join('')||'<p class="desc">A family of thieves works the lanes, under black and white sails. Whatever is missing, they have it.</p>')
 }
 function info(){
  const known=g.p.places||[],o=chosen
  if(!o&&tab==='echoes'){
   const n=(g.p.echoes||[]).length,next=listeners.find(r=>r.n>n),mark=[...listeners].reverse().find(r=>r.n<=n)
   return `<strong>${mark?mark.title:'The Other Lake'}</strong><small>${n} of ${awake.length} echoes heard${next?' · '+(next.n-n)+' more to '+next.title:''}</small><div class="lb-bar"><i style="width:${n/awake.length*100}%"></i></div><em>There is another lake under this one, with the same shores. Everything in this part of the book really happened there, in the places where you hear it.</em>`
  }
  // Every part of the book counts its own things.
  const p=g.p,part=!o&&{
   wonders:[(p.sights||[]).length,sites.filter(s=>!s.small&&!s.secret).length,'wonders seen','Wonders','Places somebody built, or left, or cannot explain. Rumours in the inns point at the stretch of shore. The rest is walking.'],
   beasts:[(p.beasts||[]).length,Object.keys(creatures).length,'creatures seen','Creatures','Get close enough for a good look and stand still, and it is written down here. The spyglass, T, counts from much further off. Loons and herons keep to quiet bays, moose and deer to the shore at first and last light.'],
   keeps:[(p.keeps||[]).length,Object.keys(keeps).length,'keepsakes','Keepsakes','What people gave you, and what you should perhaps have left where it was.'],
   friends:[Object.keys(p.dogs||{}).length+(p.noses||[]).length,Object.keys(dogs).length+Object.keys(culprits).length,'friends made','Friends','The ones nobody writes histories about.'],
   cards:[new Set(p.cards||[]).size,Object.keys(cards).length,'cards','Three Waters','A card game for two people and three stretches of water. There is a player in every inn.'],
   maps:[(p.maps||[]).filter(k=>g.w.province?.sites?.found?.['hoard.'+k]).length,(p.maps||[]).length,'dug up','Treasure maps','Lay the drawing against the shore until the two agree. Then bring a spade.'],
   skies:[(p.skies||[]).length,skyIds.length,'skies seen','Skies','Some things are only overhead for an hour, a few nights in the year.'],
   races:[races.filter(r=>p.cups?.[r.id]===3).length,races.length,'gold cups','Contests','Races on the water, races down the pier, and a row of straw targets.']
  }[tab]
  if(part){const [n,all,unit,name,text]=part;return `<strong>${name}</strong><small>${n} of ${all} ${unit}</small><div class="lb-bar"><i style="width:${all?n/all*100:0}%"></i></div><em>${text}</em>`}
  if(!o){
   const n=known.length,next=nextRank(n),prev=[...ranks].reverse().find(r=>r.n<=n)
   return `<strong>${prev?prev.title:'New to the lake'}</strong><small>${n} of ${places.length} waters named${next?' · '+(next.n-n)+' more to '+next.title:''}</small><div class="lb-bar"><i style="width:${n/places.length*100}%"></i></div><em>Every water on this chart is real, and so is every shore. Sail there and the name is yours.</em>`
  }
  const been=o.place&&known.includes(o.id)||o.site&&((o.small?g.p.odd:g.p.sights)||[]).includes(o.id)
  const at=o.x===undefined?'':`<small>${o.kindName||''} · ${far(o)} ${heading(self(),o)} of you</small>`
  const pin=sameMark(g.p.waypoint,o)
  return `<strong>${say(o.name)}</strong>${at}<em>${o.race?o.note:o.place?been?o.note||'You have been here.':'You have not been here yet.':o.site?been?o.line:o.rumour||o.line:o.text||''}</em>`+
   (o.html||'')+(o.echo&&!o.echo.kept?'<div class="row"><button class="secondary small" data-lb="hear">Hear it again</button></div>':'')+(o.x===undefined?'':`<div class="row"><button class="secondary small" data-lb="pin">${pin?'Clear waypoint':'Set waypoint'}</button>${o.faint?'':(g.navPaused?'<button class="secondary small" data-lb="sail">Plot a course</button>':'')+'<button class="secondary small" data-lb="fly">'+(g.soar.on?'Fly here':'Fly over it')+'</button>'+(g.players.length>1?'<button class="secondary small" data-lb="show">Show the others</button>':'')}</div>`)
 }
 function paint(){
  const side=el('list'),key=stamp()
  if(!side||key===last)return
  last=key
  const top=side.dataset.tab===tab?side.scrollTop:0
  side.dataset.tab=tab
  side.innerHTML=list();side.scrollTop=top;el('note').innerHTML=info()
  for(const b of document.querySelectorAll('.lb-head [data-lb]'))b.classList.toggle('active',b.dataset.lb==='tab/'+tab)
  const canvas=el('note').querySelector('canvas')
  if(canvas&&chosen?.paint)chosen.paint(canvas)
 }
 function draw(){
  const canvas=el('map')
  if(!canvas)return void(raf=0)
  raf=requestAnimationFrame(draw)
  paint()
  const s=g.p.ship,me=self()
  tools.draw(canvas,{...s,x:me.x,z:me.z,yaw:me.yaw,route:g.navPaused?s.route:[]},g,false,chosen?.x!==undefined?{x:chosen.x,z:chosen.z}:null,null,hover)
 }
 function pick(key,center=true){
  const [kind,id]=[key[0],key.slice(2)]
  if(kind==='p'){const q=places.find(q=>q.id===id);chosen={...q,place:true,kindName:kinds[q.kind]}}
  if(kind==='s'){
   const s=sites.find(s=>s.id===id),been=g.reveal||((s.small?g.p.odd:g.p.sights)||[]).includes(id)
   // A rumour points at a stretch of water, never at the thing itself.
   const near=been?s:places.filter(q=>q.weight>1).sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z))[0]
   chosen={...s,...(been?{x:s.x,z:s.z}:hunt(s.x,s.z)),name:been?s.name:s.talk||'A story',site:true,faint:!been,kindName:been?s.kind:'Somewhere near '+near.name}
  }
  if(kind==='e'){
   const e=echoById.get(id),been=e.kept||g.p.echoes?.includes(id),told=g.reveal||g.p.heard?.includes('~'+id),q=e.kept?null:been||told?{x:e.sx,z:e.sz}:hunt(e.sx,e.sz)
   chosen=been?{id,name:e.name,echo:e,...(q||{}),kindName:e.year,text:e.text+(e.more?'<br><br>'+e.more:''),html:`<small>${e.kept?e.year+'. '+reasons[e.kept]:'<details><summary>Where this is written down</summary>'+e.from.join(', ')+'</details>'}</small>`}:{id,name:told?e.stand==='water'?'A lamp on the water':'A split stone':'Not heard yet',...q,faint:!told,kindName:e.year,text:told?'“'+hearsay(e)+'”':e.stand==='water'?'There should be a lamp on the water, somewhere near '+nearby(e).name+'.':'There should be a split stone with light in it, somewhere near '+nearby(e).name+'.'}
  }
  if(kind==='r'){const r=raceById.get(id);chosen={id,name:r.name,x:r.gates[0][0],z:r.gates[0][1],race:true,place:true,kindName:r.where,note:r.line+' '+'Gold '+clock(r.cups[0])+'. Silver '+clock(r.cups[1])+'. Bronze '+clock(r.cups[2])+'.'}}
  if(kind==='t'){const q=stolenById[id],port=chart().ports.find(o=>o.id===q.port),home=g.p.returned?.includes(id);chosen={id,name:q.name,x:port.x,z:port.z,place:true,race:true,kindName:port.name,note:home?q.thanks:q.text+' It belongs in '+port.name+'.'}}
  if(kind==='j'){const r=racers[id],port=chart().ports.find(q=>q.id===id),won=g.p.marbles?.includes(id),next=marbleRanks.find(k=>k.n>(g.p.marbles?.length||0));chosen={kid:id,name:won?r.marble:'An empty place',x:port.x,z:port.z,place:true,race:true,kindName:port.name,note:won?'It was '+r.name+'’s. '+(next?next.n-g.p.marbles.length+' more, and they call you '+next.title+'.':'That is all of them.'):'Somebody small in '+port.name+' has the marble that goes here.'}}
  if(kind==='y'){const o=skies[id],met=g.p.skies?.includes(id);chosen={id,name:met?o.name:'Not seen yet',text:met?o.note:o.hint}}
  if(kind==='b'){const c=creatures[id],met=g.p.beasts?.includes(id);chosen={id,name:met?c.name:'Not seen yet',text:met?c.note:c.night?'Something that is only about after dark.':c.wet?'Something that lives on the water.':'Something that lives in the woods. Walk slowly.'}}
  if(kind==='d'||kind==='n'){
   const port=chart().ports.find(q=>q.id===id),d=dogs[id],c=culprits[id],met=kind==='n'||g.p.dogs?.[id],n=g.p.dogs?.[id]?.n
   chosen={id,name:kind==='n'?c.name:met?d.name:'Somebody with four legs',x:port.x,z:port.z,place:true,race:true,kindName:port.name,note:kind==='n'?'In the boards. '+c.crime+'.':met?d.tale+(n>1?' You have said hello '+n+' times.':''):'Every town has one dog. You have not been introduced.'}
  }
  if(kind==='k'){const k=keeps[id];chosen={id,name:k.name,text:k.text,html:k.use?`<small>${k.use}</small>`:''}}
  if(kind==='m'){const m={...hoards[id],id,done:!!g.w.province?.sites?.found?.['hoard.'+id]};chosen={name:m.name,text:m.text+(m.done?'':'<br><br><b>Bring a spade.</b>'),html:'<canvas width="640" height="420" style="width:100%"></canvas>',paint:c=>g.drawTreasure?.(c,m)}}
  if(center&&chosen?.x!==undefined&&tools){
   const m=tools.map
   m.x=chosen.x;m.z=chosen.z;m.zoom=Math.max(m.zoom,chosen.weight===3?3.2:5.2)
  }
  g.sound?.play('page',.5)
 }
 function open(which){
  if(which)tab=which
  if(!chart()){note('The chart is still being unrolled');return}
  tools??=mapTools(chart())
  modal('The Lake Book',`<div class="lb-head"><div><small>Kept by ${say(g.p.name)}</small><h2>The Lake Book</h2></div><div class="tabs">${[['places','Places'],['wonders','Wonders'],['echoes','Echoes'],['beasts','Creatures'],['skies','Skies'],['maps','Treasure maps'],['keeps','Keepsakes'],['races','Contests'],['cards','Cards'],['friends','Friends']].map(([k,n])=>`<button class="secondary" data-lb="tab/${k}">${n}</button>`).join('')}</div></div>
  <div class="lb-body"><div class="lb-map"><canvas id="lb-map" aria-label="Chart of Lake Nipissing. Scroll to zoom, drag to move, click to set or clear a waypoint."></canvas><div class="lb-tools"><button data-lb="in" aria-label="Closer">+</button><button data-lb="out" aria-label="Further">−</button><button data-lb="me">Where I am</button><button data-lb="all">Whole lake</button></div></div>
  <div class="lb-side"><div class="lb-note" id="lb-note"></div><div class="lb-list" id="lb-list"></div></div></div>`,'Lake Nipissing',true)
  const panel=document.getElementById('dialog').firstChild
  panel.classList.add('lakebook')
  last='';chosen=g.p.waypoint&&{...g.p.waypoint};hover=null
  panel.onclick=async e=>{
   const b=e.target.closest('[data-lb]')
   if(!b)return
   const [op,...rest]=b.dataset.lb.split('/'),canvas=el('map')
   if(op==='tab'){tab=rest[0];chosen=null;g.sound?.play('page',.6)}
   if(op==='see')pick(rest.join('/'))
   if(op==='hear'){const e=chosen.echo;g.sound?.hushGroup?.('echo');for(const text of [e.text,e.more])if(text)g.sound?.say(text,{rank:4,subtitle:false,wait:30,group:'echo'})}
   if(op==='in'||op==='out')tools.zoom(canvas.clientWidth/2,canvas.clientHeight/2,op==='in'?1.7:1/1.7)
   if(op==='me')tools.center(self())
   if(op==='deck')return g.cards.decks()
   if(op==='ask'){g.report('cards',{op:'ask',to:+rest[0]});return resume()}
   if(op==='all')tools.center()
   if(op==='pin')mark(g,sameMark(g.p.waypoint,chosen)?null:chosen)
   if(op==='show'){g.company.mark(chosen);g.sound?.play('page',.8)}
   if(op==='fly'){if(!g.soar.on){await g.soar.start()}resume();return g.soar.go(chosen)}
   if(op==='sail'){mark(g,chosen);resume();g.sailTo?.(chosen)}
   last=''
  }
  const canvas=el('map'),spot=e=>{const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
  canvas.onpointerdown=e=>{drag={...spot(e),far:0};canvas.setPointerCapture(e.pointerId)}
  canvas.onpointermove=e=>{
   const p=spot(e);hover=p
   if(!drag)return
   drag.far+=Math.hypot(p.x-drag.x,p.y-drag.y)
   tools.pan(p.x-drag.x,p.y-drag.y);drag.x=p.x;drag.y=p.y
  }
  canvas.onpointerup=e=>{
   const p=spot(e),still=drag?.far<5
   drag=null
   if(!still)return
   pickMap(p.x,p.y)
  }
  function pickMap(x,y){
   const q=tools.target(x,y),hit=tools.named(x,y),old=g.p.waypoint
   hover=null
   if(tools.marked(x,y,old)||sameMark(q,old)){
    mark(g,null);chosen=null;last='';return
   }
   if(!q.track&&hit?.place)pick('p.'+hit.place.id,false)
   else if(!q.track&&hit?.wonder)pick('s.'+hit.wonder.id,false)
   else if(!q.track&&hit?.echo){tab='echoes';pick('e.'+hit.echo.id,false)}
   else chosen={...q,kindName:q.track?'Vessel':hit?.home||hit?.port?'Town':chart().water(q.x,q.z)?'Open water':'Dry land'}
   if(chosen?.x!=null)mark(g,chosen)
   last=''
  }
  chartControls(canvas,tools,pickMap)
  canvas.onpointerleave=()=>hover=null
  canvas.onwheel=e=>{const p=spot(e);tools.zoom(p.x,p.y,Math.exp(-Math.max(-300,Math.min(300,e.deltaY))*.002));e.preventDefault()}
  if(!raf)draw()
 }
 return {open,pick,get tab(){return tab}}
}
