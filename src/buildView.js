import {crowns} from '../shared/purse.js'
import {suppliesAt,cargoNames} from '../shared/goods.js'
import './buildView.css'
import {cap} from './pad.js'
import {hintFor,houseNews,storeyed} from './joinery.js'
import {plans,goods} from '../shared/rules.js'
import {panels,costOf,turned} from '../shared/joinery.js'
import {handmade} from '../shared/standing.js'
import {furniture,count,materials} from '../shared/workshop.js'
import {lookingAt} from './buildRemove.js'
import {pagesOf,spot,stuff,height,toShelf,turnItem,turnPage,turnStuff} from './buildBook.js'

const names=Object.fromEntries(Object.entries({...cargoNames,...materials,...goods}).map(([k,n])=>[k,n.toLowerCase()]))
const key=(k,label)=>`<span><kbd>${k}</kbd> ${label}</span>`
const type=h=>h&&!h.base&&panels[h.kind][1]

export function pinPlan(g){
 const s=g.survey,a=s.house?.target?.action
 if(s.pin){s.pin=null;return}
 if(!s.ghost)return
 if(type(s.house)){
  if(a)s.pin={id:a.id,r:Number(a.slot[2])||0}
 }else{
  const {x,z,tie}=s.ghost
  s.pin={x,z,tie}
 }
}
function nudge(g,dir){
 const s=g.survey,p=s.pin
 if(!p||p.id!=null)return
 const r=(Math.round(g.walker.yaw*2/Math.PI)+dir)&3
 const step=s.snap&&s.kind==='deck'?3:.5
 p.x+=[0,step,0,-step][r];p.z+=[-step,0,step,0][r]
 delete p.tie
 s.ghost=null
}
export function buildKey(g,k,trigger,shift=false){
 const s=g.survey,h=s.house
 if(k==='KeyC')trigger('build-copy')
 else if(k==='Tab')turnPage(g,shift?-1:1,trigger)
 else if(k==='KeyF')pinPlan(g)
 else if(s.pin?.x!=null&&k.startsWith('Arrow'))nudge(g,['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(k))
 else if(/^Digit[1-9]$/.test(k)){
  // The same number again takes the next thing in that category.
  const {row,shelf}=spot(g),q=row[Number(k.at(-1))-1]
  if(q)q===shelf?turnItem(g,1,trigger):toShelf(g,q,trigger)
 }else if(k==='KeyQ')turnStuff(g,shift?-1:1,trigger)
 else if(k==='KeyE'&&h&&(storeyed(h)||type(h)==='roof'))trigger('join-up')
 else return false
 return true
}

// A fitted piece under the sight can belong to a different trade from the tool.
const sample=s=>s.house?.target?.old&&(s.pin||s.house.kind==='paint')?s.house.target.action:s.remove?.slot?s.remove:s.house?.target?.old?s.house.target.action:null

// Match the piece on the sight, including its finish and compass bearing.
export function samplePiece(g,trigger){
 const s=g.survey
 // A chair is not copied. It is picked up, to be put down somewhere else.
 if(s.room){if(s.remove?.piece){s.room=g.rooms.lift(s.remove);s.remove=null}return}
 let h=s.house,a=sample(s)
 if(!a){
  // A whole building or a floor: another one like it.
  const b=s.remove&&g.w.province.builds.find(b=>b.id===s.remove.id);if(!b)return
  s.r=b.r;return trigger(b.kind==='deck'?'join-tool-'+(b.skin||(b.block?'block':b.posts?'piles':'deck')):'choose-'+b.kind)
 }
 const b=g.w.province.builds.find(b=>b.id===a.id)
 const p=b?.joinery?.[a.slot]
 if(!p)return
 if(!h){trigger('join-tool-'+p.kind);h=s.house}
 if(p.mat)h[a.slot==='roof'?'roof':'wall']=p.mat
 if(p.paint)h.paint=p.paint
 trigger('join-tool-'+p.kind)
 if(p.at!=null)h.copiedHeight=p.at
 if(p.r!=null){s.r=(b.r+p.r)&3;h.turned=true}
}

// One bar for both views. Only what is in it changes.
export function buildOverlay(el,s,pad){
 const mark=[s.first,!!s.palette,pad].join();if(el.dataset.view===mark&&el.querySelector('.build-dock'))return
 el.dataset.view=mark;el.dataset.control=pad?'pad':'mouse'
 el.classList.toggle('aiming',!!s.first&&!s.palette)
 el.classList.toggle('browsing',!!s.palette)
 el.innerHTML=`${s.first?'<div class="build-sight"><i></i></div>':''}
  <aside id="build-land"></aside>
  <div class="build-dock">
   <div id="build-action"></div>
   <div class="build-panel">
    <div id="build-piece"></div>
    <div id="build-items"></div>
    <div class="build-foot"><div id="build-pages"></div><div id="build-bar"></div></div>
   </div>
   <div id="build-keys"></div>
  </div>`
}
const thumb=(g,o)=>o.img||o.room&&g.workshop.thumb?.(o.kind)
const picture=(g,o,sign)=>{const at=thumb(g,o);return at?`<img src="${at}" alt="" draggable="false">`:o.sign||sign||'<i></i>'}
let shown=''
export function buildHUD(g,write,stock,pad){
 const s=g.survey,h=s.house,o=s.room,t=h?.target,group=type(h),el=document.getElementById('planner')
 const {shelf,item,row,page}=spot(g),choice=stuff(g),high=height(g),supplies=suppliesAt(g.w,g.p,s.ghost)
 const mat=group&&choice&&choice.name!=='Colour'?choice.at:null
 const cost=o?g.rooms.cost(o):group?t?.cost||costOf({kind:h.kind,mat}):s.site?.cost||plans[s.kind].cost
 const plan=!group&&!o&&s.remove&&!s.remove.done&&!s.remove.slot,held=!plan&&lookingAt(s),fitted=s.error==='Already fitted',state=plan?'ready':fitted||held?'fitted':s.error?'blocked':'ready';if(el.dataset.status!==state)el.dataset.status=state
 const two=(a,b)=>pad?cap(a)+(b?cap(b):''):''
 // --- what is in hand
 const swatches=choice?`<span class="build-stuff">${two('Up','Down')}${!pad&&choice.list.length>1?'<kbd>Q</kbd>':''}${choice.list.map(q=>`<button data-do="${q.key}" title="${q.name}" class="${q.id===choice.at?'on':''}${q.tint===undefined?' word':''}">${q.tint===undefined?q.name:`<i style="background:#${q.tint.toString(16).padStart(6,'0')}"></i>`}</button>`).join('')}${choice.list[0].tint===undefined?'':'<em>'+choice.list.find(q=>q.id===choice.at)?.name+'</em>'}</span>`:''
 const lots=Object.entries(cost).filter(([k])=>k!=='gold'),fee=o?(o.from==='move'?'':Object.keys(cost).length?bill(g,cost):'<span class="free">You have '+(g.p.stores?.[o.kind]||0)+'</span>'):fitted?'':lots.length||cost.gold?stock(cost,supplies,true):'<span class="free">Free</span>'
 const refund=t?.credit&&Object.keys(t.credit).length?' + '+stock(t.credit):''
 const lift=high?`<span class="build-high">${pad?(choice?cap('LT')+'+':'')+cap('Up')+cap('Down'):'<kbd>[</kbd><kbd>]</kbd>'} ${high}</span>`:''
 write('build-piece',`<strong>${item.name}</strong>${swatches}${lift}${fee+refund}`)
 // --- the things in this category
 const cards=!s.first||s.palette
 write('build-items',shelf.items.length<2&&!s.palette?'':two('Left')+`<div class="strip">${shelf.items.map(q=>`<button data-do="${q.key}" title="${q.name}" class="${q===item?'on':''}${q.lock?' locked':''}${q.want?' want':''}">${picture(g,q,shelf.sign)}<b>${q.name}</b>${q.n?`<small>${q.n}</small>`:''}${q.want?'<u>Wanted</u>':''}${s.palette&&q.lock?`<s>${q.lock}</s>`:''}</button>`).join('')}</div>`+two('Right'))
 const list=pagesOf(g);write('build-pages',(list.length<2?'':two('View')+(pad?'':'<kbd>Tab</kbd>'))+pagesOf(g).map(([k,n])=>`<button data-do="page-${k}" class="${k===page?'on':''}">${n}</button>`).join(''))
 write('build-bar',two('LB')+row.map((q,i)=>`<button data-do="shelf-${q.id}" title="${q.name}" class="${q===shelf?'on':''}">${pad||i>8?'':`<small>${i+1}</small>`}${q.sign}${q===shelf?`<b>${q.name}</b>`:''}</button>`).join('')+two('RB'))
 if(shown!==item.key+s.palette+s.first){shown=item.key+s.palette+s.first;el.querySelector('.strip .on')?.scrollIntoView({block:'nearest',inline:'center'})}
 // --- what pressing the button would do
 const seen=s.remove&&!s.remove.error&&s.remove.name,manual=s.pin&&!s.pin.auto
 const verb=plan?'Hold to build':o?o.from==='move'?'Put it here':'Place':group?(t?.old?'Replace '+panels[t.old][0].toLowerCase():'Fit'):!handmade({kind:s.kind})&&s.kind!=='camp'?'Place the plan':'Build'
 const extra=plan?s.remove.name:t?.label||(s.clears?'Clears '+s.clears:'')||(s.ghost?.on?'On the floor':s.site?.tied?'Joined':s.site?.span?'Berth up to '+s.site.span+' m':'')
 const go=pad?cap(s.first?'RT':'A'):'<kbd>Click</kbd>'
 write('build-action',(manual?'<b>Pinned</b> &nbsp;·&nbsp; ':'')+(plan?go+' '+verb:held?s.remove.name:s.error?item.lock&&!s.room?item.lock:s.error:go+' '+verb)+(extra&&(plan||!s.error)?' &nbsp;·&nbsp; '+extra:''))
 // --- what else can be done with it
 const edge=group==='edge',turn=o||!group||turned(h.kind)||edge,k=pad?(b,q,label)=>'<span>'+b.split(' ').map(cap).join('')+' '+label+'</span>':(b,q,label)=>key(q,label)
 write('build-keys',[
  turn&&k('X','R',edge?'Edge':'Turn'),
  seen&&k('Y','C',o?'Pick up':'Copy'),
  seen&&(pad?'<span>Hold '+cap('Y')+(o?' Pack away':' Remove')+'</span>':key('Hold X',o?'Pack away':'Remove')),
  s.pin&&!group&&!o&&!pad&&key('Arrows','Nudge'),!o&&k('L3','F',manual?'Unpin':'Pin'),
  !group&&!o&&!pad&&key('Z',s.snap?'Snap on':'Snap off'),
  !o&&(pad?'<span>Hold '+cap('View')+' '+(s.first?'From above':'On foot')+'</span>':key('V',s.first?'From above':'On foot')),
  !pad&&s.first&&!s.sea&&key('Right click',s.palette?'Back to building':'Browse'),
  !s.first&&!pad&&key('W A S D','Move')+key('Scroll','Zoom'),!s.first&&pad&&'<span>'+cap('LT')+cap('RT')+' Zoom</span>',
  k('B','B','Done')
 ].filter(Boolean).join(''))
 if(cards)write('build-land',o?room(g,o):h?(houseNews(g)||'<p>'+hintFor(h)+'</p>'):'<h3>'+plans[s.kind].name+'</h3><p>'+plans[s.kind].desc+'</p><div id="build-soil"></div>')
 else write('build-land','')
}
const bill=(g,cost)=>`<span class="build-bill">${Object.entries(cost).map(([k,n])=>`<span class="${count(g.w,g.p,k)<n?'short':''}">${k==='gold'?crowns(n):n+' '+(names[k]||k)}</span>`).join('')}</span>`
const room=(g,o)=>{const f=furniture[o.kind];return `<h3>${f.name}</h3><p>${f.desc}</p><p>${f.w} × ${f.d} m${f.comfort?' · +'+f.comfort+' comfort':''}</p>`}

export {layOn} from './buildAim.js'
