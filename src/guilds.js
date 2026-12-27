import './guilds.css'
import {icon} from './icons.js'
import {built,distance} from '../shared/rules.js'
import {
 artisans,artisanIds,ports,portIds,patterns,wares,titles,bonds,beds,residents,rivalGuild,goodName,
 invitation,oath,promotion,handcraft,workOrder,workTypes,stockpile,shortage,multiply,chapters,project,
 season,prize,offer,crossing,receipt,standing,accord,relief,imports,heirloom,regatta,
 berth,inPort,atHall,departure,hasCargo,petition,portLock,reserve,flags,relay
} from '../shared/guilds.js'

// The crests are made from the same master cuts on the hall page, the roll of
// guilds and the ship's manifest. All lettering remains selectable by the pad.
const cuts={
 keel:'M3 18Q14 22 29 16L24 24Q16 27 8 25ZM13 19L15 3Q23 9 24 16ZM11 17L5 16L12 7ZM6 28Q9 27 12 28T18 28T26 27',
 pane:'M16 2L28 16 16 30 4 16ZM16 7L23 16 16 25 9 16ZM4 16H28M16 2V30M4 8L6 6M26 26L28 24M4 24L6 26M26 6L28 8',
 barrel:'M3 14Q13 3 24 14L30 8V21L24 16Q13 26 3 16ZM11 10Q16 15 11 20M7 14H8M5 26Q9 23 14 26T24 26M15 10L20 7V11M17 14H21M17 17H19',
 pitch:'M15 3L7 14H10L4 22H13V28H19V22H27L21 14H24ZM9 17L16 11 22 17M10 22L16 17 22 22',
 chain:'M7 14L4 11Q1 8 5 4Q8 1 11 4L20 13Q24 17 19 21Q16 23 13 20L11 18M24 18L28 22Q31 25 27 29Q24 31 21 28L12 19Q8 15 13 11Q16 9 19 12L21 14',
 hall:'M3 14L16 4 29 14M6 15V27H26V15M12 27V17Q16 13 20 17V27M23 9V5H26V11',
 north:'M5 26H27M8 25V13L5 10V5H9V8H14V5H18V8H23V5H27V10L24 13V25M9 13H23M13 25V20Q16 15 19 20V25',
 wick:'M9 27H23L20 15H12ZM11 13V8L16 4 21 8V13ZM14 9V12M3 14L8 12M24 12L29 14M3 6L7 8M25 8L29 6M9 18H23M16 21V23',
 bell:'M5 22Q9 18 9 13Q9 7 16 7T23 13Q23 18 27 22ZM4 24H28M13 26Q16 31 19 26M14 6V3H18V6M14 10Q12 12 12 16M6 8L4 14M26 8L28 14',
 race:'M6 29L10 3M10 4Q17 1 20 5T29 5L26 17Q21 19 17 15T9 15M4 24H12M14 25Q18 23 23 25T30 25',
 crest:'M5 19L3 9 11 14 16 5 21 14 29 9 27 19ZM7 22H25M10 26H22',
 check:'M5 17L12 24 27 7',
 arrow:'M4 16H27M20 9L27 16 20 23'
}
function mark(k){
 if(!cuts[k])return icon(k)
 return `<svg class="icon" viewBox="0 0 32 32" aria-hidden="true"><path d="${cuts[k]}"/></svg>`
}
function crest(k){
 const sigil=artisans[k]?.ware||k
 return `<span class="gc-crest gc-${sigil}" aria-hidden="true"><svg viewBox="0 0 64 76">
 <path fill="currentColor" stroke="#d6af72" d="M32 2Q41 9 60 7L58 39Q57 57 32 73Q7 57 6 39L4 7Q23 9 32 2Z"/>
 <path fill="#0002" d="M32 3V72Q7 57 6 39L4 8Q23 10 32 3Z"/>
 <g fill="none" stroke="#f4ce8a"><path d="M32 7Q42 13 56 11L54 39Q53 54 32 68Q11 54 10 39L8 11Q22 13 32 7Z"/>
 <path d="M13 15H21M43 15H51M26 57H38M32 59L34 61L32 63L30 61Z"/>
 <path transform="translate(11 13) scale(1.31)" stroke="#ffe6ae" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" d="${cuts[sigil]}"/></g>
 </svg></span>`
}
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const button=(label,key,cls='gc-button',why='')=>`<button type="button" data-gc="${key}" class="${cls}" ${why?'disabled title="'+escape(why)+'"':''}>${label}</button>`
const link=(label,key)=>button(label,key,'gc-link')
const label=s=>`<div class="gc-label">${s}</div>`
const flex=(left,right,cls='')=>`<div class="gc-flex ${cls}">${left}${right}</div>`
const count=(v,word)=>v+' '+word+(v===1?'':'s')
const quantity=(v,k)=>v===1?({gold:'Crown',food:'Ration'})[k]||goodName(k):goodName(k)
const muted=s=>`<div class="gc-muted">${s}</div>`
const note=s=>`<div class="gc-why">${s}</div>`
const title=s=>`<h3>${s}</h3>`
const copy=s=>`<p>${s}</p>`
const shortageText=(w,cost)=>{const s=shortage(w,cost);return s?'Need '+s:''}
function cost(items,w=null,names=false){
 const s=w&&stockpile(w)
 return `<span class="gc-cost">${Object.entries(items).map(([k,v])=>
  `<span class="${s&&s[k]<v?'gc-short':''}" title="${goodName(k)}${s?' · '+s[k]+' held':''}" aria-label="${v} ${goodName(k)}">${mark(k)}${v}${names?' '+quantity(v,k):''}</span>`
 ).join('')}</span>`
}
const reason=(w,q)=>q.why||shortageText(w,q.cost)
function purchase(w,q,text,key,cls='gc-button'){
 const why=reason(w,q)
 return flex(cost(q.cost,w),button(text,key,cls,why),'gc-buy')+(why?note(why):'')
}
const meter=(n,max)=>`<span class="gc-pips" aria-hidden="true">${Array.from({length:max},(_,i)=>`<i class="${i<n?'filled':''}"></i>`).join('')}</span>`
const timer=end=>`<span class="gc-clock" data-end="${end}"></span>`
const progress=(end,seconds)=>`<div class="gc-progress"><i data-end="${end}" data-duration="${seconds}"></i></div>`
const milestones=[['hall','Sail loft'],['keel','Jetty'],['wick','Ferry'],['pane','Seal'],['crest','Fleet']]
function roadmap(stage,selected){
 return '<div class="gc-journey">'+milestones.map(([k,text],i)=>
  button(mark(i<stage?'check':k)+text,'chapter '+i,'gc-step'+(stage===i?' current':stage>i?' passed':'')+(selected===i?' viewing':''))).join('')+'</div>'
}
function hero(k,heading,body,extra=''){
 return `<div class="gc-hero">${label(k)}<h4>${heading}</h4>${copy(body)}${extra}</div>`
}
function welcome(w){
 const home=built(w,'cottage')
 return hero('The first hearth','A place at the fire','Two boats drift in the lee of the headland. Give one guild a home and the other will settle across the Narrows.')+
 `<div class="gc-intro">${['boatwright','glass'].map(k=>`<div class="gc-block">${crest(k)}${title(artisans[k].guild)}${copy(artisans[k].line)}${muted(k==='glass'?'Elin can make crown glass and teach you to grind a lens.':'Torren builds oak keels and fits your skiff with longer oars.')}</div>`).join('')}</div>`+
 flex(copy(home?'Meet the envoys at your hearth hall with E.':'Raise a hearth hall in the survey with B.'),button(home?'Find the hall':'Return to shore',home?'pin hall':'resume'))
}
function roll(w,id,selected=false){
 const a=artisans[id],m=w.council.members[id],job=m?.job
 const status=job?timer(job.end)+(job.remaining>1?' ×'+job.remaining:''):
  m?(w.council.keeper===id?'Keeper':titles[m.level]):invitation(w,id).why?mark('lock'):'Invite'
 return button(crest(id)+`<span><strong>${a.name}</strong>${muted(job?job.name:a.guild)}</span><em>${status}</em>`,'crew '+id,'gc-roll'+(selected?' picked':''))
}
function seats(w){
 const n=residents(w).length,available=beds(w)
 return n>available?n+' settled':n+' / '+available
}
function desk(w,p,s){
 const c=w.council,index=s.chapter??c.stage,q=project(w,index),folk=residents(w)
 const current=c.stage===index,finished=c.stage>index
 let next
 if(q){
  const steps=q.tasks.map(([met,text,page,id])=>{
   const ok=finished||met
   const task=finished?text.replace(/ \(\d+\/\d+\)$/,''):text
   const row=`<span class="gc-check ${ok?'done':''}">${ok?mark('check'):''}</span><span>${task}</span>`
   return !ok&&page?button(row+mark('arrow'),page+(id?' '+id:''),'gc-task go'):`<div class="gc-task ${ok?'done':''}">${row}</div>`
  }).join('')
  const badge=current?'Town works':finished?'Completed':'Future project'
  next=hero('Charter '+(index+1)+' of '+chapters.length,q.name,q.text)+
   flex(label(badge),current?'':link('Back to today '+mark('arrow'),'hall'),'gc-heading')+
   steps+`<div class="gc-grant">${mark('crest')}${q.gain}</div>`
  if(current)next+=purchase(w,{cost:q.cost,why:q.why?'Complete the work above':''},'Fund project','fund','gc-button primary')
  else if(!finished)next+=flex(cost(q.cost,w),muted('After '+chapters[index-1].name.toLowerCase()),'gc-buy')
 }else{
  next=hero('Charter fulfilled','The free fleet','All five guilds sit at one table. Fly our colours in the Three Bells regatta.')+
   chapters.map(t=>`<div class="gc-task done">${mark('check')}${t.gain}</div>`).join('')+
   button('Three Bells','race','gc-button primary')
 }
 next+=roadmap(c.stage,index)
 const afloat=portIds.filter(k=>c.ports[k].cargo)
 const petitionNow=petition(w)
 const mail=petitionNow?button(crest(season(w).boom)+'<span>'+label(c.letter==null?'A sealed letter':'Season decision')+
  '<strong>'+petitionNow.name+'</strong></span>'+mark('arrow'),'read','gc-mail'):''
 const list=mail+flex(label('At the hearth  ·  '+seats(w)),link('Guilds '+mark('arrow'),'crew'))+
  folk.map(k=>roll(w,k)).join('')+
  (folk.length<5?link('+  Invite a guild','crew '+(artisanIds.find(k=>!invitation(w,k).why)||artisanIds.find(k=>!c.members[k]))):'')+
  (afloat.length?label('On the water')+afloat.map(k=>button(ports[k].name+'  ·  '+timer(c.ports[k].cargo.end),'trade '+k,'gc-link')).join(''):'')+
  (c.log.length?`<section class="gc-news">${label('From the clerk')}${c.log.slice(0,3).map(t=>muted(escape(t))).join('')}</section>`:
  `<section class="gc-news">${label('First orders')}${copy('Choose '+artisans[w.guild].name+' to send the first crew out. They work while you explore.')}${link('Give orders '+mark('arrow'),'crew '+w.guild)}</section>`)
 return `<div class="gc-desk"><article>${s.letter&&petitionNow?letters(w,petitionNow):next}</article><aside>${list}</aside></div>`
}
const split=(sidebar,main)=>`<div class="gc-split"><aside>${sidebar}</aside><article>${main}</article></div>`
const head=(id,a,b,body)=>`<div class="gc-head">${crest(id)}<div>${label(a)}${title(b)}${copy(body)}</div></div>`
function crew(w,p,s){
 const c=w.council,id=s.worker,m=c.members[id],a=artisans[id],qty=s.qty
 const sidebar=label('Guild seats  ·  '+seats(w))+
  [...residents(w),...artisanIds.filter(k=>!c.members[k])].map(k=>roll(w,k,id===k)).join('')+
  muted(residents(w).length>beds(w)?'Settled guilds stay when a hall comes down. Raise another to add seats.':'Two seats per hall. One more from the beacon or citadel.')
 let body=head(id,a.guild+'  ·  '+ports[a.port].name,a.name+' · '+a.role,m?.sworn?a.result:a.line)
 if(!m){
  const q=invitation(w,id)
  body+=`<div class="gc-block">${label('Offered at the hall')}${title(wares[a.ware])}
   ${flex(cost(a.recipe,w,true),mark('arrow')+cost({[a.ware]:1},null,true))}
   ${copy(a.gather[0]+' for free or train an adept to '+a.joint[0].toLowerCase()+'.')}
   ${purchase(w,q,'Welcome '+a.name,'hire '+id,'gc-button primary')}
   ${id===rivalGuild(w)?link('Visit North Landing’s envoy','pacts north'):''}</div>`
  return split(sidebar,body)
 }
 const j=m.job
 body+=flex(`<span class="gc-rank">${titles[m.level]} · ${count(m.work,'shift')}</span>`,link(bonds[m.loyalty]+meter(m.loyalty,3),'pacts '+a.port),'gc-status')
 if(j){
  body+=`<div class="gc-block">${flex(label('On shift  ·  '+(j.qty-j.remaining+1)+' / '+j.qty),timer(j.end))}
   ${title(j.name)}${progress(j.end,j.seconds)}
   ${flex(cost(j.reward,null,true),link('Recall','cancel '+id))}${muted('Each shift goes straight to stores. Recall refunds unfinished shifts.')}</div>`
 }else{
  body+=flex(label('Send crew'),`<div class="gc-switch">${[1,3].map(n=>button(n+' shift'+(n===1?'':'s'),'qty '+n,n===qty?'picked':'')).join('')}</div>`)
  for(const task of workTypes){
   const q=workOrder(w,id,task,qty),why=reason(w,q)
   body+=button(`<span>${q.name}${muted(why||q.seconds*qty+'s · '+(task==='gather'?'Free':'From stores'))}</span>`+
    `<span>${cost(q.cost,w)} ${mark('arrow')} ${cost(multiply(q.reward,qty))}</span>`,
    'work '+id+' '+task+' '+qty,'gc-job',why)
  }
 }
 const manual=handcraft(w,p,id),up=promotion(w,id),vow=oath(w,id)
 body+=flex(muted(m.level<2?'Adepts teach personal crafting.':manual.why||'Personal craft  ·  No wait'),button('Make '+wares[a.ware].toLowerCase()+' '+cost(manual.cost,w),'craft '+id,'gc-link',reason(w,manual)),'gc-manual')
 const rank=m.level===3?muted('Double yield from the workshop.'):
  muted(m.level===1?'Joint work, faster shifts and handcrafting.':'Double the yield of guild wares.')+
  purchase(w,up,'Train','train '+id)
 body+=`<div class="gc-pair"><section>${label(m.level===3?'Master':titles[m.level+1]+' training')}${rank}</section>
 <section>${label(m.sworn?'Oath sworn':'Personal oath')}${muted(m.sworn?'Loyal even under rival bids.':'Faster shifts, lasting loyalty and reserve duty.')}${m.sworn?'':purchase(w,vow,'Pledge','oath '+id)}</section></div>`
 return '<div class="gc-workshop">'+split(sidebar,body)+(m.sworn?duty(w,id):'')+'</div>'
}

const tabs={hall:'Hall',crew:'Guilds',trade:'Contracts',pacts:'Envoys',kit:'Heirlooms',race:'Regatta'}
const screens={hall:desk,crew,trade:freight,pacts,kit,race:races}
const books=new WeakMap()
function clocks(root,time){
 const sail=root.querySelector('[data-boat]')
 if(sail){
  const path=root.querySelector('.gc-course')
  const elapsed=time-Number(sail.dataset.boat)
  const duration=Number(sail.dataset.land)-Number(sail.dataset.boat)
  const t=duration>0?Math.min(1,Math.max(0,elapsed/duration)):1
  const point=path.getPointAtLength(t*path.getTotalLength())
  sail.setAttribute('transform','translate('+point.x+' '+point.y+')')
 }
 for(const el of root.querySelectorAll('[data-end]')){
  const left=Number(el.dataset.end)-time
  if(el.dataset.duration)el.style.width=Math.min(100,Math.max(0,100-100*left/Number(el.dataset.duration)))+'%'
  else{
   const text=left<0?'Late':Math.ceil(left)+'s'
   el.classList.toggle('gc-late',left<0)
   if(el.textContent!==text)el.textContent=text
  }
 }
}
function render(game,s,force=false){
 const {root}=s,{w,p}=game,c=w.council,ready=!!c?.members?.[w.guild]
 const signature=JSON.stringify([c,w.raid,w.encounters&&Object.values(w.encounters).map(e=>e.cleared),w.stock,w.trades,w.route,w.lit,w.guild,w.found,w.builds.filter(b=>b.done).map(b=>b.kind),
  p.skills,p.council,atHall(w,p),...portIds.concat('home').map(k=>inPort(p,k)),portIds.map(k=>c?.ports[k].cargo?.end<w.time)])
 if(force||s.key!==signature){
  s.key=signature
  s.rev=c?.rev
  if(ready&&!s.worker)s.worker=w.guild
  const focus=root.contains(document.activeElement)?document.activeElement.dataset.gc:null
  const scroll=root.querySelector('.gc-page')?.scrollTop||0
  const offset=root.querySelector('aside')?.scrollLeft||0
  const stores=ready?storeBar(w.stock,s.item)+storeBar(c.wares,s.item):cost(w.stock)
  const nav=Object.entries(tabs).map(([k,v])=>button(v,k,s.page===k?'picked':'')).join('')
  const page=ready?screens[s.page](w,p,s):welcome(w)
  const alert=w.raid?button('Raid on the hall · Return to defend · G','resume','gc-alert'):''
  root.innerHTML=`<div class="gc-stores">${stores}</div><nav aria-label="Council">${ready?nav:''}</nav>${alert}<div class="gc-page">${s.item?source(w,s.item):''}${page}</div>`
  if(!s.turn)root.querySelector('.gc-page').scrollTop=scroll
  game.sound?.read?.(root,'.gc-page p')
  const side=root.querySelector('aside')
  if(side&&side.scrollWidth>side.clientWidth){
   const picked=side.querySelector('.picked')
   side.scrollLeft=picked?picked.offsetLeft-side.offsetLeft-(side.clientWidth-picked.offsetWidth)/2:offset
  }
  for(const tab of root.querySelectorAll('nav button'))tab.setAttribute('aria-pressed',tab.classList.contains('picked'))
  if(focus){
   const selected=root.querySelector('[data-gc="'+focus+'"]:enabled')||root.querySelector('nav .picked')
   selected?.focus({preventScroll:true})
  }
  s.turn=false
 }
 clocks(root,w.time)
}
function select(game,s,key){
 const {w}=game,[op,id,flag,n]=key.split(' ')
 const {resume,send}=s.hooks
 if(op==='resume')return resume()
 if(op==='pin'){
  const target=id==='hall'?{...built(w,'cottage'),name:'Hearth hall'}:berth(id)
  game.pin={name:target.name,x:target.x,z:target.z,council:true}
  return resume()
 }
 if(Object.hasOwn(tabs,op)){
  s.turn=s.page!==op
  s.page=op
  s.item=''
  s.chapter=undefined
  s.letter=false
  if(id&&op==='crew'){s.worker=id;s.qty=1}
  if(id&&op==='kit')s.tool=id
  if(id&&(op==='trade'||op==='pacts'))s.port=id
 }else if(op==='qty')s.qty=Number(id)
 else if(op==='chapter'){s.chapter=Number(id)===w.council.stage?undefined:Number(id);s.turn=true}
 else if(op==='read'){s.letter=true;s.turn=true}
 else if(op==='supply'){s.item=s.item===id?'':id;s.turn=true}
 else if(op==='fine'||op==='ferry')s[op]=id==='1'
 else{
  const cmd={op:op==='regatta'?id:op,id,rev:s.rev}
  if(op==='letter')cmd.choice=Number(id)
  if(op==='work'){cmd.task=flag;cmd.qty=Number(n)}
  if(op==='import')cmd.item=flag
  if(op==='deliver')cmd.bounty=flag==='bounty'
  if(op==='load'){cmd.fine=s.fine;cmd.ferry=s.ferry}
  send('council',cmd)
  return
 }
 render(game,s,true)
}
export function council(game,hooks){
 const {w,p}=game,c=w.council
 const local=portIds.find(id=>c?.ports[id].cargo&&!c.ports[id].cargo.ferry&&inPort(p,id))
 if(game.pin?.council&&distance(p,game.pin)<=8)game.pin=null
 const page=c?.race&&inPort(p,relay(w,p).to)?'race':local?'trade':'hall'
 hooks.modal('Harbour council','<div id="gc"></div>','The West Reach',true)
 const root=document.getElementById('gc')
 const s={root,hooks,page,port:local||'north',tool:p.council?.tool||'logging',worker:w.guild,qty:1,fine:false,ferry:false}
 books.set(game,s)
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-gc]')
  if(!b||b.disabled)return
  game.sound?.play?.('page')
  select(game,s,b.dataset.gc)
 })
 root.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
  const pages=[...root.querySelectorAll('nav button')]
  let index=pages.indexOf(e.target)
  if(index<0)return
  if(e.key==='ArrowLeft')index--
  else if(e.key==='ArrowRight')index++
  else return
  e.preventDefault()
  const tab=pages[(index+pages.length)%pages.length]
  select(game,s,tab.dataset.gc)
  root.querySelector('nav .picked')?.focus({preventScroll:true})
 })
 render(game,s)
 const ring=root.querySelector('[data-gc="regatta ring"]:enabled')
 const focus=ring||root.querySelector('nav .picked, [data-gc="resume"]')
 focus?.focus({preventScroll:true})
}
export function refreshCouncil(game){
 const s=books.get(game)
 if(s?.root.isConnected&&!s.root.querySelector('button:active'))render(game,s)
}

// The pilot's chart shows headlands and stops, with the actual marker driven
// by world coordinates. Routes are schematic. A bearing sets the real compass.
function chart(w,p,id,route=null){
 const pathIds=route||['home',id]
 const x=n=>156+n*2.25,y=n=>93+n*2.15
 const point=k=>x(berth(k).x)+' '+y(berth(k).z)
 const pin=k=>{
  const {x:px,z}=berth(k)
  return `<g transform="translate(${x(px)} ${y(z)})" fill="${id===k?'#ffd370':'#d9d2af'}">
   <circle r="${id===k?10:7}" stroke="currentColor" stroke-width="2" fill="#172f33"/>
   <path d="M0-5L4 0 0 5-4 0Z"/>
   <text y="${z<0?-14:24}" text-anchor="middle">${({north:'North',wick:'Wick',bell:'Bell',home:'Home'})[k]}</text></g>`
 }
 // Curve around either end of the granite spur. Only show the direct
 // northbound cut when the world's flood fill has found a real passage.
 const curves={
  'home-north':w.route?null:['296 114','288 30'],
  'home-wick':['230 105','252 136'],
  'home-bell':['108 103','55 118'],
  'north-wick':['175 51','232 46'],
  'north-bell':['35 50','40 74'],
  'bell-wick':['28 16','202 72']
 }
 let path='M'+point(pathIds[0])
 for(let i=1;i<pathIds.length;i++){
  const a=pathIds[i-1],b=pathIds[i]
  const controls=curves[a+'-'+b]||curves[b+'-'+a]?.slice().reverse()
  path+=(controls?' C'+controls.join(' ')+' ':' L')+point(b)
 }
 const load=w.council.ports[id]?.cargo
 const boat=!route&&load?`<g data-boat="${load.start??w.time}" data-land="${load.end}" stroke="#231c16" stroke-width=".8">
   <path d="M-10 1Q0 4 9 1L5 6H-6Z" fill="#a87644"/>
   <path d="M-2-14L-2 1L8 0Q8-8-2-14Z" fill="${load.ferry?'#ffdb91':'#ed5337'}"/>
   <path d="M-3-12L-4 0L-10-1Z" fill="#ffecc8"/></g>`:''
 return `<svg viewBox="0 0 312 174" class="gc-chart" aria-label="Route to ${berth(id).name}">
 <defs><pattern id="gc-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(33)"><rect width="4" height="4" fill="#746541"/><path d="M0 0V4" stroke="#071e21" opacity=".6"/></pattern></defs>
 <g fill="none" stroke="#fbd79d" stroke-opacity=".22" stroke-width=".6"><circle cx="156" cy="92" r="56"/><circle cx="156" cy="92" r="86"/><path d="M156 0V174M0 92H312M20 0L290 174M20 174L290 0"/></g>
 <g fill="url(#gc-hatch)" stroke="#cbad76" stroke-width="1">
 <path d="M37-5L64 24 88 32 104 18 133 19 156 32 174 25 190 13 203 20 212 14 234 24 259-5Z"/>
 <path d="M58 190L70 159 83 162 95 146 110 140 116 129 139 125 157 123 171 127 188 117 206 123 218 141 235 146 241 163 256 181Z"/>
 <path d="M59 95L73 84 84 85 111 72 125 78 158 83 175 76 184 78 212 72 228 78 245 96 217 101 195 98 181 106 154 101 123 104 112 99 93 105Z"/>
 <path d="M271 53L289 48 296 67 285 82 268 74ZM17 127L23 109 35 113 46 129 29 141Z"/>
 </g>
 ${w.route?'<path d="M156 81V103" stroke="#28464a" stroke-width="9"/>':''}
 <path d="${path}" class="gc-course"/>${[...portIds,'home'].map(pin).join('')}${boat}
 <g transform="translate(${x(p.x)} ${y(p.z)}) rotate(${p.yaw*180/Math.PI})"><path fill="#fa8053" stroke="#2f180a" d="M0-9L6 6 0 3-6 6Z"/></g>
 </svg>`
}
function harborList(w,p,id,tab){
 const c=w.council,s=season(w)
 return label(tab==='trade'?'Bills of lading':'The three harbours')+portIds.map(k=>{
  const port=c.ports[k],load=port.cargo
  const text=tab==='trade'?load?(load.ferry?'Ferry':'Under sail'):portLock(w,k)?'Closed':s.boom===k?'High demand':inPort(p,k)?'Alongside':'Open':
   c.ally===k?'Treaty':standing(port.trust)
  return button(crest(k)+`<span><strong>${ports[k].name}</strong>${muted(text)}</span><em>${tab==='trade'?
   load?timer(load.end):cost({gold:offer(w,k).reward.gold}):port.trust+' / 6'}</em>`,tab+' '+k,'gc-roll'+(k===id?' picked':''))
 }).join('')+chart(w,p,id)+flex(muted(inPort(p,id)?'Alongside':Math.ceil(distance(p,berth(id)))+' m away'),
    tab==='trade'&&c.ports[id].cargo?muted(c.ports[id].cargo.ferry?'Hired ferry':'Red Sails'):
     link('Set bearing '+mark('compass'),'pin '+id))
}
function treatyNote(c,id){
 const lost=c.ports[id].trust
 return (lost?'−1 trust at '+ports[id].name+'. ':'')+(c.ally===id&&lost<=3?'Ends your treaty. ':'')+
  residents({council:c}).filter(k=>artisans[k].port===id&&c.members[k].loyalty>(c.members[k].sworn?2:0))
   .map(k=>artisans[k].name+' loses loyalty.').join(' ')
}
function pacts(w,p,{port:id}){
 const c=w.council,f=c.ports[id],a=ports[id],q=relief(w,id),t=accord(w,id)
 const locals=artisanIds.filter(k=>artisans[k].port===id)
 let body=head(id,a.role,a.speaker+' · '+a.name,a.story)
 body+=flex(label(standing(f.trust)+'  ·  '+f.trust+' trust')+meter(f.trust,6),link('View contract '+mark('arrow'),'trade '+id),'gc-status')+
  `<div class="gc-pair"><section>${label('Send relief')}${copy('Gain one trust and win over '+locals.map(k=>artisans[k].name).join(' & ')+'.')}
   ${purchase(w,q,'Send','aid '+id)}</section>
   <section>${label(c.ally===id?'Treaty in force':'Exclusive treaty')}${copy(a.treaty)}
   ${c.ally===id?'':purchase(w,t,c.ally?'Switch':'Sign','treaty '+id)+
    (c.ally?note('Replaces '+ports[c.ally].name+'. '+treatyNote(c,c.ally)):'')}</section></div>`
 body+=flex(label('Imports'),muted(inPort(p,id)?'Dock price':'Includes 3 crowns for passage'),'gc-heading')
 body+=a.imports.map(k=>{
  const q=imports(w,p,id,k)
  return flex(cost(q.reward,null,true),button('Buy '+cost(q.cost,w),'import '+id+' '+k,'gc-button',reason(w,q)),'gc-import')
 }).join('')+muted('Deliver at the fair price for two trust. At three, imports cost two less and freight pays two more. At five, save another crown on imports.')
 return split(harborList(w,p,id,'pacts'),body)
}
const choice=(op,options,active)=>`<div class="gc-switch">${options.map((text,i)=>button(text,op+' '+i,Number(active)===i?'picked':'')).join('')}</div>`
function freight(w,p,s){
 const c=w.council,id=s.port,a=ports[id],f=c.ports[id],q=offer(w,id),j=f.cargo
 let body=flex(label(a.name+'  ·  '+f.sales+' delivered'),link('Envoy '+mark('arrow'),'pacts '+id))
 if(!j){
  const deal=crossing(w,p,id,s.fine,s.ferry)
  const road={north:'Thorn’s patrol',bell:'Cinder Hollow',wick:'Rook Ridge'}[id]
  body+=title(q.name)+(q.escort?muted('Road cleared · 2 extra crowns included'):muted('Clear '+road+' for 2 more crowns per contract.'))+
   `<div class="gc-manifest">${flex(label('Load'),cost(deal.cost,w,true))}
    ${flex(label('Receive'),cost(deal.reward,null,true))}</div>`
  body+=flex(choice('fine',['Stores','Fine +'+q.extra],s.fine),choice('ferry',['Sail','Hire −5'],s.ferry))
  body+=copy(s.ferry?'Ferry arrives in '+deal.seconds+'s. Earn one trust. Red Sails claim the pennant.':
   'Deliver at '+a.name+' with G within '+deal.seconds+'s for '+(s.fine?'two pennants':'a pennant')+'. Late boats still get paid.')
  const why=reason(w,deal)
  const bearing=deal.why.startsWith('Pack')?'home':id
  body+=flex(why?note(why)+link('Set bearing · '+berth(bearing).name,'pin '+bearing):muted('Any crew at a hall or south landing can carry it.'),button(s.ferry?'Hire ferry':'Pack cargo','load '+id,'gc-button primary',why),'gc-buy')
 }else{
  const r=receipt(w,id,false),near=inPort(p,id),carry=hasCargo(p,id,j)
  body+=flex(title(j.name),timer(j.end))+
   `<div class="gc-manifest">${flex(label('Packed by '+escape(j.by)),cost(j.cost,null,true))}
    ${flex(label('Receive'),cost(j.reward,null,true))}</div>`
  if(j.ferry)body+=copy('The ferry brings home your goods and one trust. Red Sails take the pennant.')
  else{
   body+=flex(label((r.late?'Late arrival':'On course')+'  ·  '+count(r.points,'pennant')),departure(w,p,id)?link('Unpack','unload '+id):'')
   if(!carry)body+=flex(copy('A friend packed this cargo. Stop at a distant hall or the south landing to collect your copy of the bill.'),button('Find landing','pin home'),'gc-buy')
   else if(near){
    body+=`<div class="gc-pair"><section>${button('Fair price','deliver '+id+' fair','gc-button primary')}${copy('+2 trust here. Your friends in port gain loyalty.')}</section>
    <section>${button('Bounty +8 '+mark('gold'),'deliver '+id+' bounty')}${copy('No trust gained. '+treatyNote(c,a.rival))}</section></div>`
   }else body+=flex(copy('Sail within eight paces of '+a.name+' and press G. You can deliver from the skiff.'),button('Set bearing','pin '+id),'gc-buy')
  }
 }
 const current=season(w)
 body+=`<section class="gc-season">${flex(label('Season '+(1+Math.floor(c.sales/4))+'  ·  '+current.name),muted((4-c.sales%4)+' left · '+count(c.wins,'season')+' won'))}
 ${flex('<span class="gc-us">Our fleet &nbsp; '+c.score+'</span><span class="gc-them">Red Sails &nbsp; '+c.red+'</span>',cost(prize(w)),'gc-score')}
 ${muted(current.weather+'. '+ports[current.boom].name+' pays '+current.premium+' extra. Red Sails take a pennant per run, two if you’re late. Beat them in four sales with fine cargo or council letters.')}</section>`
 return split(harborList(w,p,id,'trade'),body)
}
function kit(w,p,s){
 const k=s.tool,a=patterns[k],q=heirloom(w,p,k),owned=p.council?.learned[k]
 const other=Object.entries(patterns).map(([key,item])=>button(crest(item.guild)+`<span><strong>${item.name}</strong>`+
  muted(key[0].toUpperCase()+key.slice(1)+' · '+p.skills[key])+'</span>'+(p.council?.tool===key?mark('check'):''),'kit '+key,'gc-roll'+(key===k?' picked':''))).join('')
 const kept=p.council?.tool===k
 const picture=hero('Heirloom of the '+artisans[a.guild].guild,a.name,a.desc,engraving(k))
 return split(label('Personal equipment')+other,picture+
  `<div class="gc-block">${flex(label('Pattern keeper'),link(artisans[a.guild].name+' '+mark('arrow'),'crew '+a.guild))}
   ${copy('A single heirloom travels with you. Change tools for free. Your companions can learn the same patterns.')}
   ${!owned?cost(q.cost,w,true):''}
   ${kept?'<div class="gc-grant">'+mark('check')+'Equipped · '+escape(p.name)+'</div>':flex(q.why?note(q.why):muted(owned?'Ready to equip':'Personal craft'),button(owned?'Equip':'Make & equip','equip '+k,'gc-button primary',reason(w,q)),'gc-buy')}
   ${!q.why&&reason(w,q)?note(reason(w,q)):''}
   ${q.why.startsWith('Forge')?link('Mark hearth hall','pin hall'):''}</div>`)
}
function races(w,p){
 const c=w.council,r=c.race,q=regatta(w),leg=r?.leg||0,signal=relay(w,p),id=signal?.target||'home'
 const why=c.stage<chapters.length?'Complete all five town projects':
  r&&!signal.carrying?'Join the relay at '+berth(id).name:
  !inPort(p,id)?'Sail to '+berth(id).name:r?'':shortageText(w,q.cost)
 const rings=q.order.map((k,i)=>button('<span class="gc-check '+(i<leg?'done':'')+'">'+(i<leg?mark('check'):i+1)+'</span>'+berth(k).name,'pin '+k,'gc-task'+(k===id&&r?' go':''))).join('')
 const action=flex(why?note(why):muted(r?'Ring from your skiff':'The clock starts when you launch.'),button(r?'Ring bell':'Launch','regatta '+(r?'ring':'race'),'gc-button primary',why),'gc-buy')+
  (!inPort(p,id)?link('Set bearing · '+berth(id).name,'pin '+id):'')
 const tip=r?(signal.carrying?'Carry the signal from '+berth(signal.from).name+' to '+berth(signal.to).name+'.':'Collect the signal at '+berth(signal.from).name+'.')+' Anyone at the bell when it rings can take the next leg.':
  'Ring at each harbour in order, then return to the south landing. Sail solo or meet at each bell to pass the signal.'
 return split(label('Three Bells  ·  '+count(c.medals,'gold medal'))+chart(w,p,id,['home',...q.order])+rings+
  muted('Best passage  ·  '+(c.best[q.index]?c.best[q.index]+'s':'Unsailed')),
  hero('Regatta '+(c.runs+1)+'   ·   Three Bells',q.name,tip)+(r?action:'')+
  `<div class="gc-manifest">${flex(label(r?'Time to beat':'Load'),r?timer(r.start+q.time):cost(q.cost,w,true))}
   ${flex(label('Purse'),cost(q.reward,null,true))}</div>
   ${flex(label('Gold · '+q.time+'s'),cost(q.medal,null,true))}
   <div class="gc-flags">${flags.map(([name,gain],i)=>
    `<section class="${c.colors?.[i]?'won':''} ${i===q.index?'current':''}">${mark(c.colors?.[i]?'check':i===q.index?'race':'lock')}${label(name)}${muted(gain)}</section>`).join('')}</div>
   ${muted(c.colors?.[q.index]?'These colors already fly on your fleet. A new medal still earns the gold bonus.':'Win gold to fly '+flags[q.index][0]+' permanently. Each finish opens the next course.')}
   ${r?'':action}`)
}

function letters(w,q){
 const chosen=w.council.letter
 return `<div class="gc-letter">${label('A letter from '+q.from+' · '+season(w).name)}${title(q.name)}
  ${copy('“'+q.text+'”')}${muted('One decision for the whole hall this season.')}
  ${q.choices.map((o,i)=>{
   const score=o.point>0?' · +'+o.point+' for our fleet':o.point<0?' · +'+(-o.point)+' for Red Sails':''
   const why=chosen==null?reason(w,o):''
   return button(flex('<strong>'+o.title+'</strong>',chosen===i?mark('check'):Object.keys(o.cost).length?'<span>Give '+cost(o.cost,w)+'</span>':muted('Free'))+
    muted('+1 trust at '+ports[o.port].name+score)+'<span>Receive '+cost(o.reward,null,true)+'</span>'+(why?note(why):''),
    'letter '+i,'gc-letter-choice'+(chosen===i?' chosen':''),why||(chosen!=null?'Decided':''))
  }).join('')}
  ${link('Return to town works','hall')}</div>`
}
function duty(w,id){
 const c=w.council,m=c.members[id],q=reserve(w,id),assigned=id===c.keeper
 if(q.why||!m.sworn)return ''
 const left=assigned?(m.job?'On shift':c.due?timer(c.due):'Stores full'):
  c.keeper?'Replaces '+artisans[c.keeper].name:'One keeper'
 return `<section class="gc-duty">${label('Reserve duty')} ${muted(left)}${muted('When idle, '+artisans[id].name+' gathers '+goodName(q.item).toLowerCase()+' every 36s up to '+q.goal+'.')}
 ${button(assigned?'Stand down':'Appoint','keep '+id)}</section>`
}
function storeBar(stock,selected){
 return `<span class="gc-cost">${Object.entries(stock).map(([k,v])=>
  `<button data-gc="supply ${k}" class="${selected===k?'picked':''}" title="${goodName(k)} · Show sources" aria-label="${v} ${goodName(k)} · Show sources">${mark(k)}${v}</button>`
 ).join('')}</span>`
}
function source(w,item){
 const id=artisanIds.find(k=>artisans[k].ware===item)
 const grow=artisanIds.find(k=>artisans[k].gather[1][item])
 const port=portIds.find(k=>ports[k].imports.includes(item))
 const info=id?'Made by '+artisans[id].name+' from '+cost(artisans[id].recipe,w,true):({
  wood:'Fell pines with the axe (1) and split the trunks.',stone:'Break rocks with the pick (2) or dig with the spade (3).',
  ore:'Break outcrops or dig three times with the spade.',food:'Pick wild berries with E or send Mira fishing.',
  gold:'Defeat raiders, trade at North Landing or fulfill contracts.'
 })[item]
 const maker=id||grow
 return `<div class="gc-source">${title(mark(item)+' '+goodName(item))}
  <div>${copy(info)}${maker?link(artisans[maker].guild+' '+mark('arrow'),'crew '+maker):''}
   ${port?link('Import · '+ports[port].name+' '+mark('arrow'),'pacts '+port):item==='gold'?link('View contracts','trade'):''}</div>
   ${link('Close','supply')}</div>`
}

// Metal, horn and walnut, engraved on a rose of sixteen winds. Each pattern
// has its own silhouette so the player can recognize it from across a room.
function engraving(key){
 const objects={
  logging:`<path fill="#89532f" d="M45 133Q54 112 71 91L111 29 118 32 80 95Q62 119 57 141L46 140Z"/>
  <path d="M51 135Q56 118 74 94L95 60M48 124L59 128 51 117 62 121 55 111 66 115 59 105 70 109"/>
  <path fill="url(#gc-steel)" d="M73 28Q90 36 115 41L128 49 120 65 96 54Q80 49 80 75Q57 70 45 50Z"/>
  <path d="M56 42Q67 58 81 63M59 40Q71 55 82 59M73 36L89 45 75 44 87 51" />
  <path fill="#664124" d="M102 37L115 43 105 59 93 52Z"/><path d="M102 43L107 45 104 52 99 49Z"/>`,
  mining:`<path fill="#804a2b" d="M73 91L86 103 48 145 33 131Z"/><path d="M41 133L74 99M50 120L60 130M52 117L63 127M59 110L69 119"/>
   <circle cx="104" cy="69" r="41" fill="url(#gc-brass)"/><circle cx="104" cy="69" r="36" fill="#233d41"/>
   <circle cx="104" cy="69" r="31" fill="url(#gc-glass)"/><path stroke-width="4" stroke="#fffae1" d="M81 62Q85 49 101 45M122 86L127 79"/>
   <path d="M87 79L97 63 109 59 121 74 104 89ZM97 63L104 74 109 59M87 79L104 74 121 74M104 74V89"/>`,
  building:`<path fill="url(#gc-brass)" d="M44 22L62 29 37 110 143 138 137 154 16 120Z"/>
   <path fill="#61442c" d="M49 63L98 133 78 127 43 79Z"/>
   <path d="M23 118L47 40 54 42 27 119 132 147M28 109Q33 101 37 111L25 116ZM40 119L44 113M47 120L49 117M54 122L57 116M61 124L62 121M67 126L71 119M75 128L77 125M81 130L84 124M88 132L89 128M95 134L98 128M102 136L104 132M109 138L111 132M116 140L117 136M123 142L125 136M130 144L131 140"/>
   <path fill="url(#gc-steel)" d="M86 105L124 27 131 31 94 110 84 119Z"/><path d="M89 104L127 30M118 40L126 44"/>`,
  fighting:`<path stroke-width="6" stroke="#9d743f" stroke-dasharray="3 3" d="M46 28Q55 75 85 66Q125 67 128 24"/>
  <path fill="url(#gc-steel)" d="M46 73L72 63 85 32 100 65 124 73 119 114 85 146 50 115Z"/>
  <path fill="#7e3628" d="M52 77L85 64 117 77 112 111 85 137 56 111Z"/>
  <path d="M70 112H100M74 117H96M70 90L78 96 85 83 93 96 103 90 99 106H72ZM85 45V60"/>
  <circle fill="url(#gc-brass)" cx="85" cy="67" r="7"/>`,
  sailing:`<path d="M122 26Q137 17 142 24Q152 36 126 38Q74 32 100 16L114 19 Q126 27 106 39"/>
  <path fill="url(#gc-steel)" d="M107 38L119 46 77 119Q48 154 28 121Q20 105 42 71L42 99 37 94Q30 111 42 120Q54 130 68 113Z"/>
  <circle fill="none" stroke-width="5" cx="119" cy="34" r="10"/>
  <path stroke-width="4" stroke="#a86e3d" d="M102 46L115 54 99 52 112 59 96 57 109 65 92 63 106 70"/>
  <path d="M74 114L99 71M129 44Q157 73 128 108L94 128"/>
  <path fill="#bd4a2d" d="M131 90Q119 130 97 144Q86 117 113 103Z"/><path d="M97 138L123 101M97 129L108 123M107 120L107 111M114 114L121 112"/>`
 }
 return `<svg class="gc-engraving" viewBox="0 0 170 170" aria-hidden="true"><defs>
 <linearGradient id="gc-steel" x2=".83" y2=".72"><stop stop-color="#213638"/><stop offset=".34" stop-color="#ced7c2"/><stop offset=".36" stop-color="#6b8683"/><stop offset=".65" stop-color="#35484b"/><stop offset="1" stop-color="#c0c8b2"/></linearGradient>
 <linearGradient id="gc-brass" x2=".66" y2=".7"><stop stop-color="#71532d"/><stop offset=".47" stop-color="#e5b577"/><stop offset=".84" stop-color="#794b25"/><stop offset="1" stop-color="#c28b49"/></linearGradient>
 <linearGradient id="gc-glass" x2=".75" y2=".89"><stop stop-color="#c6eee2"/><stop offset=".55" stop-color="#478380"/><stop offset="1" stop-color="#263d43"/></linearGradient>
 </defs><g fill="none" stroke="#e7bd7a" stroke-width=".65" opacity=".56">
 <circle cx="85" cy="85" r="68"/><circle cx="85" cy="85" r="65" stroke-dasharray="1 3"/>
 ${Array.from({length:16},(_,i)=>`<path transform="rotate(${i*22.5} 85 85)" d="M85 38V13M82 22L85 ${i%2?11:5} 88 22M84 54L85 24 86 54"/>`).join('')}
 </g><g stroke="#f8d99d" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" fill="none">${objects[key]}</g></svg>`
}
