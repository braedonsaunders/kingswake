import * as T from 'three'
import {seesPiece} from './fixtureSight.js'
import {cabinBase,inRoom} from '../shared/cabins.js'
import {localPlayer} from './cabinUse.js'
import {product} from './workshopProduct.js'
import {gunGoods} from '../shared/arms.js'
import {suppliesAt,cargoKeys,cargoNames} from '../shared/goods.js'
import {picture} from './pocket.js'
import {pad} from './pad.js'
import './workshop.css'
import {icon} from './icons.js'
import {goods,plans} from '../shared/rules.js'
import {mayBuild} from '../shared/stores.js'
import {holdAt,DAY} from '../shared/holds.js'
import {buildName,roomMap} from '../shared/rooms.js'
import {at} from '../shared/foundation.js'
import {atStation,comfort,count,duration,extents,firstSpace,furniture,learned,limit,materials,missing,placementError,
 costOf,needOf,gradeIn,prerequisites,reach,storeysOf,recipes,snap,tech,timed,usable,useError} from '../shared/workshop.js'
import {BEST,grades} from '../shared/armour.js'
import {wares} from '../shared/market.js'
import {studio} from './workshopStudio.js'
import {drawFurniture} from './workshopArt.js'

const designs=Object.values(furniture),groups=[...new Set(designs.map(f=>f.group)),'Stores']
const cap=o=>Object.fromEntries(Object.entries(o).map(([k,n])=>[k,n[0].toUpperCase()+n.slice(1)]))
const names={...goods,...materials,...gunGoods},called={...cap(cargoNames),...names},sources={peg:'table',bar:'kiln',nsteel:'kiln',cloth:'loom',leather:'tanner',spirit:'still',ink:'desk'}
// What it looks like, where it has a picture, and otherwise a sign for it.
const sign=k=>k==='gold'?icon('gold'):cargoKeys.includes(k)||materials[k]?picture(k):icon(k)
// Every row of the tree on the page, however many there are.
const rows=1+Math.max(...Object.values(tech).map(t=>t.row)),high=t=>(t.row+.5)/rows*100
const tabs=['Furnish','Arrange','Craft','Research']
const stationName=(g,b)=>b.kind==='cabin'?'Cabin':b.kind==='deck'?buildName(g.w.province.builds,b,plans,g.shore?{ground:(x,z)=>g.shore.height(x,z),wet:(x,z)=>g.shore.height(x,z)<-.45}:undefined):'Hearth hall'
const button=(action,title,cls='',disabled=false)=>`<button data-wk="${action}" class="${cls}" ${disabled?'disabled':''}>${title}</button>`
const tag=s=>`<div class="wk-tag">${s}</div>`
const copy=s=>`<p>${s}</p>`
const message=(s,warning=false)=>`<div class="wk-help ${warning?'wk-error':''}">${s}</div>`
const clock=n=>Math.floor(n/60)+'m '+(n%60?Math.ceil(n%60)+'s':'')
const list=(items,fn)=>items.map(fn).join('')
const hint='Finish a deck or hearth hall from the survey, then stand within 5 m.'
const blanks={known:{},stores:{},made:{}}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const recipesFor=b=>(b?.furniture||[]).filter(f=>atStation(f.kind).length)
const partSource=key=>furniture[sources[key]]?.name
const tradeList=id=>designs.filter(f=>f.need===id)
const recipesOf=id=>Object.entries(recipes).filter(([,r])=>r[2]===id)

export function createWorkshop(g,{send,note,pose,mode,resume,modal,dialog,page}){
 const root=document.createElement('section')
 root.id='workshop';root.hidden=true
 root.setAttribute('role','dialog');root.setAttribute('aria-label','Workshop')
 document.body.append(root)
 const $=s=>root.querySelector(s)
 let art,baseId,tab,group,kind,trade,current,recipe,ghost,source,signature,check=0,pending,expires,health,crewStamp,second,placing=null
 const ray=new T.Raycaster(),hitPt=new T.Vector3()
 const aboard=()=>typeof baseId==='string'&&baseId.startsWith('cabin:')
 const q=()=>aboard()?localPlayer(g.p):g.walker
 const ws=()=>g.w.workshop||blanks
 const buildings=()=>aboard()?(inRoom(g.p.ship,q())?[cabinBase(g.p.ship)]:[]):g.w.province.builds.flatMap(storeysOf).filter(b=>reach(b,q())).sort((a,b)=>distance(a,q())-distance(b,q()))
 function crew(){
  return [q(),...(g.players||[]).filter(p=>p.id!==g.p.id&&(!aboard()||p.ship?.id===g.p.ship.id)).map(p=>aboard()?localPlayer(p):p.travel).filter(Boolean)]
 }
 const crewPosition=()=>JSON.stringify(crew().map(p=>[snap(p.x),snap(p.y),snap(p.z)]))
 const selected=()=>buildings().find(b=>b.id===baseId)
 const fixture=b=>b?.furniture?.find(f=>f.id===current)
 const available=k=>learned(ws(),k)
 const costs=cost=>`<div class="wk-cost">${list(Object.entries(cost),([k,n])=>{
  const have=count(g.w,g.p,k)
  const text=sign(k)+called[k]+' <b>'+have+' / '+n+'</b>'
  const cls=have<n?'wk-short':''
  return sources[k]?button('source:'+k,text,cls):`<span class="${cls}">${text}</span>`
 })}</div>`
 const items=()=>designs.filter(f=>group==='Stores'?g.p.stores[f.id]:f.group===group)
 const image=id=>`<img src="${art.thumb(id)}" alt="" draggable="false">`
 const preview='<div class="wk-product" title="Drag to turn"><small class="by-hand">Drag to turn</small></div>'
 const details=(title,html)=>`<aside><h3>${title}</h3>${html}</aside>`
 const short=cost=>{
  const keys=missing(g.w,g.p,cost)
  // What no bench makes has to be gone and got, so it says where.
  return list(keys.filter(k=>sources[k]),k=>button('source:'+k,'Make '+names[k]+' at '+partSource(k)+' ›','wk-link'))+list(keys.filter(k=>!sources[k]&&wares[k]?.from),k=>`<p class="wk-from"><b>${called[k]}</b> ${wares[k].from}</p>`)
 }
 function catalog(b){
  const options=items()
  const filter=`<div class="wk-groups">${list(groups,k=>button('group:'+k,k,k===group?'wk-on':''))}</div>`
  const cards=list(options,f=>button('design:'+f.id,
   `<small>${!available(f.need)?icon('lock'):g.p.stores[f.id]?'× '+g.p.stores[f.id]:''}</small>${image(f.id)}<strong>${f.name}</strong><span>${f.trophy?'Trophy':available(f.need)?icon('gold')+' '+f.price:tech[f.need].name}</span>`,'wk-card '+(f.id===kind?'wk-on':'')))
  const left=`<div class="wk-list">${filter}<div class="wk-grid">${cards||'<p>Pack a piece in Arrange to store it. Reuse it here or across the lake at no cost.</p>'}</div></div>`
  const f=furniture[kind]
  if(!options.length)return left+details('Your furniture',copy('No furniture packed.')+button('tab:Arrange','Open layout','wk-primary'))
  const stored=g.p.stores[kind]
  const canMake=!b||!!missing(g.w,g.p,f.cost).length,canBuy=!b||suppliesAt(g.w,g.p).gold<f.price
  const controls=!available(f.need)?button('trade:'+f.need,icon('lock')+' Study '+tech[f.need].name+' ›','wk-primary')
   :stored?(aboard()?button('place:stores','Place from stores  ·  '+stored,'wk-primary',!b):`<div class="wk-actions">${button('inroom:stores','Place in room  ·  '+stored,'wk-primary',!b)}${button('place:stores','Floor plan','wk-secondary',!b)}</div>`)
   :f.trophy?`<p class="wk-from">Earned from a stronghold strongroom chest.</p>`
   :tag('Build with materials')+costs(f.cost)+short(f.cost)+`<div class="wk-actions">${button('place:make','Build','wk-primary',canMake)}${button('place:buy','Buy  '+icon('gold')+f.price,'wk-secondary',canBuy)}</div>`+(aboard()?'':`<div class="wk-actions">${button('inroom:make','Build in room','wk-secondary',canMake)}${button('inroom:buy','Buy in room','wk-secondary',canBuy)}</div>`)
  return left+`<aside>${preview}${tag(f.w+' × '+f.d+' m'+(f.comfort?' &nbsp; ◆ &nbsp; +'+f.comfort+' comfort':''))}<h3>${f.name}</h3>${copy(f.desc)}${controls}${!b?message(hint):''}</aside>`
 }
 function arrange(b){
  if(!b)return details('No floor in reach',copy(hint)+button('tab:Furnish','Browse designs','wk-secondary'))
  const placed=b.furniture||[],f=ghost||fixture(b),type=furniture[f?.kind]
  const pieces=list(placed,o=>button('pick:'+o.id,image(o.kind)+furniture[o.kind].name,'wk-piece '+(o.id===current?'wk-on':'')))
  const instructions=ghost?pad.on?'Push it with the left stick &nbsp; · &nbsp; D-pad for a nudge':'Click or drag to position &nbsp; · &nbsp; Arrows to nudge':'Select furniture to move, use or pack'
  const left=`<div class="wk-room">${tag('Floor plan &nbsp; / &nbsp; '+(b.span?b.span*2+' × '+b.span*2:b.kind==='deck'?'3 × 3':'5 × 5')+' m')}
   <div class="wk-plan"></div><div class="wk-help">${instructions}</div></div>`
  if(ghost){
   const purchase=source==='buy'?costs({gold:type.price}):source==='make'?costs(type.cost):''
   return left+details(type.name,tag(source==='stores'?'From stores':source==='move'?'Reposition':'Confirm placement')+purchase+
    `<div class="wk-position"></div><div class="wk-actions">${button('rotate',pad.on?'Rotate':'Rotate  ·  R','wk-secondary')}${aboard()?'':button('inroom:'+source,'Place in room','wk-secondary')}${button('cancel','Cancel','wk-secondary')}</div>
    <div class="wk-verdict" role="status"></div>${button('confirm',({buy:'Buy & place',make:'Build & place',stores:'Place',move:'Move'})[source]+(pad.on?'':'  ·  Enter'),'wk-primary')}
    ${message('The short bar marks the front. Blue discs mark the crew.'+(pad.on?'':' Hold Shift to nudge by 25 cm.'))}
    ${b.kind==='cottage'&&!b.furniture?message('Your first piece replaces the hall’s starter furnishings. The fireplace stays.'):''}`)
  }
  const actions=f?tag(type.group+' &nbsp; ◆ &nbsp; +'+type.comfort+' comfort')+
   (atStation(f.kind).length?button('station:'+f.id,'Use station','wk-primary'):copy(type.desc))+
   `<div class="wk-actions">${aboard()?'':button('inroom:move','Move in room','wk-secondary')}${button('move','Floor plan','wk-secondary')}${button('store','Pack away','wk-secondary')}</div>`:''
  return left+details(type?.name||'Empty floor',actions+`<div class="wk-scroll">${pieces||copy('Choose your first design to start furnishing this floor.')}</div>`+
   button('tab:Furnish','Add furniture','wk-link')+message('Each distinct design adds comfort. Every point adds 15s to timed benefits and 5 health to rest.'))
 }
 function craft(b){
  const stations=recipesFor(b)
  const f=stations.find(o=>o.id===current)||stations[0]
  if(!f){
   return `<div class="wk-room">${preview}</div>`+details('Crafting table',copy('Start with a crafting table. Carve wooden pins and spend them on your first three trades.')+
    button('design:table','View crafting table','wk-primary')+message(b?'Choose another furnished floor above or build here.':hint))
  }
  current=f.id
  const opts=atStation(f.kind)
  if(!opts.includes(recipe))recipe=opts[0]
  const [,,,,key,n,desc]=recipes[recipe],need=needOf(g.p,recipe),cost=costOf(g.p,recipe),has=gradeIn(g.p,recipe),best=has>=BEST
  const countMade=ws().made[recipe]||0
  const issue=!usable(b,f,q())?'Move within 2.45 m of this station':useError(g.w,g.p,b,recipe)
  const output=timed(key)?clock(duration(b,n)):n>1?'× '+n:''
  const choices=list(stations,o=>button('station:'+o.id,image(o.kind)+furniture[o.kind].name,'wk-piece '+(o.id===f.id?'wk-on':'')))
  const patterns=list(opts,k=>{
   const [,name,need,,key,n]=recipes[k]
   return button('recipe:'+k,'<strong>'+name+'</strong><span>'+(!available(need)?icon('lock')+' '+tech[need].name:gradeIn(g.p,k)?(grades[gradeIn(g.p,k)]||'You have it').trim():timed(key)?clock(duration(b,n)):n>1?'× '+n:ws().made[k]?'✓':'')+'</span>','wk-line '+(k===recipe?'wk-on':''))
  })
  return `<div class="wk-craft"><div class="wk-benches">${choices}</div><div class="wk-patterns">${tag('Recipes')}${patterns}</div></div>
   <aside>${product(key,recipes[recipe][1])}${tag(furniture[f.kind].name)}<h3>${recipes[recipe][1]} ${output}</h3>${has?tag('Yours: '+((grades[has]||'As made').trim()+(best?'':'  ›  '+grades[has+1].trim()))):''}${copy(desc)}
   ${costs(cost)}${short(cost)}
   ${!available(need)?button('trade:'+need,'Study '+tech[need].name+' ›','wk-primary'):button('craft',key==='rest'?'Rest':timed(key)||key==='meal'?'Use':has&&!best?'Make it better':'Craft','wk-primary',!!issue)}
   ${message(issue||(countMade?'Crew completions  ·  '+countMade:'First craft grants one building skill point.'),!!issue)}</aside>`
 }
 function research(b){
  const selectedTech=tech[trade],known=available(trade),requires=prerequisites(ws(),trade)
  const edges=list(Object.entries(tech),([id,t])=>list(t.parents,k=>{
   const parent=tech[k],x=parent.col*20+10,y=high(parent),end=high(t)
   const c=available(k)?available(id)?'#e3c384':'#8eada3':'#506465'
   return `<path d="M${x} ${y} H${x+6} C${x+11} ${y},${x+9} ${end},${x+14} ${end} H${x+20}" stroke="${c}" stroke-width="${trade===id||trade===k?2:1}" vector-effect="non-scaling-stroke"/>`
  }))
  const nodes=list(Object.entries(tech),([id,t])=>{
   const cls=available(id)?'known':prerequisites(ws(),id).length?'locked':'ready'
   return `<button data-wk="trade:${id}" class="${cls} ${id===trade?'wk-on':''}" style="left:${t.col*20+10}%;top:${high(t)}%"><i>${icon(t.icon)}</i><strong>${t.name}</strong><small>${available(id)?'✓':cls==='locked'?icon('lock'):'◆'}</small></button>`
  })
  const need=list(requires,k=>button('trade:'+k,tech[k].name+' ›','wk-link'))
  const cards=list(tradeList(trade),f=>button('design:'+f.id,image(f.id)+f.name,'wk-piece'))+
   list(recipesOf(trade),([k,[station,name]])=>button('pattern:'+k,name+'<small>'+furniture[station].name+' ›</small>','wk-line'))
  const total=Object.keys(tech).filter(available).length
  return `<div class="wk-map">${tag('Crew discoveries &nbsp; · &nbsp; '+total+' / '+Object.keys(tech).length)}
   <div class="wk-tree"><svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">${edges}</svg>${nodes}</div>
   ${message('✓ &nbsp; Learned &nbsp; &nbsp; ◆ &nbsp; Open for study &nbsp; &nbsp; '+icon('lock')+' &nbsp; Prerequisites')}</div>`+
   details(selectedTech.name,tag(known?'Learned by the crew':requires.length?'Requires':'Study cost')+
    (requires.length?need:known?'':costs(selectedTech.cost)+short(selectedTech.cost)+button('study','Research','wk-primary',!b||!!missing(g.w,g.p,selectedTech.cost).length)+(!b?message(hint):''))+
    tag('Unlocks')+`<div class="wk-scroll">${cards}</div>`)
 }
 function drawPlan(){
  const b=selected(),el=$('.wk-plan')
  if(!el||!b)return
  crewStamp=crewPosition()
  const error=ghost?placementError(b,ghost,crew()):''
  if(ghost){
   const a=$('[data-wk=confirm]')
   a.disabled=!!error||!!pending
   $('.wk-position').innerHTML=tag('Facing &nbsp; '+((ghost.r-b.r+4)%4)*90+'° &nbsp; · &nbsp; 5 cm steps')
   $('.wk-verdict').innerHTML=message(error||'Clear to place',!!error)
  }
  art.plan(el,b,current,ghost,error,crew(),pos=>{
   if(ghost.x===pos.x&&ghost.z===pos.z)return
   Object.assign(ghost,pos);drawPlan()
  },id=>{current=id;render()})
 }
 function effects(){
  return list([['edge','Weapons'],['tools','Tools'],['fed','Endurance']],([k,label])=>{
   const t=(k==='fed'?g.p.fed:g.p.workshop?.[k])-g.w.time
   return t>0?label+' '+clock(Math.ceil(t))+' &nbsp; ':''
  })||'Your supplies'
 }
 function render(){
  const bases=buildings(),b=selected()
  const scrolls=['.wk-grid','.wk-scroll','.wk-benches','.wk-patterns','aside']
  const prev=scrolls.map(s=>$(s)?.scrollTop||0),focus=document.activeElement?.dataset?.wk
  if(!b)ghost=null
  if(!ghost&&tab==='Arrange'&&!fixture(b))current=b?.furniture?.[0]?.id
  if(tab==='Furnish'&&!items().some(f=>f.id===kind))kind=items()[0]?.id
  const summary=Object.entries(names).filter(([id])=>!materials[id]&&(!gunGoods[id]||count(g.w,g.p,id))).map(([id,name])=>
   `<span title="${name}">${sign(id)} ${count(g.w,g.p,id)}</span>`).join('')
  const stock=Object.entries(materials).map(([id,name])=>button('source:'+id,name+' <b>'+count(g.w,g.p,id)+'</b>')).join('')
  const select=aboard()?'Ship cabin':b?`<select aria-label="Floor">${list(bases,j=>`<option value="${j.id}" ${j===b?'selected':''}>${stationName(g,j)} #${j.id} · ${distance(j,q()).toFixed(1)} m</option>`)}</select> <span>◆ &nbsp; Comfort ${comfort(b)} / 12</span>`:'No floor nearby'
  root.innerHTML=`<div class="wk-shell">
   <header><div><img src="/seal.svg" alt=""><h2>Workshop</h2></div><div class="wk-stock">${summary}</div>${button('close','×','wk-close')}</header>
   <div class="wk-bar"><nav role="tablist">${list(tabs,k=>`<button data-wk="tab:${k}" role="tab" aria-selected="${tab===k}" class="${tab===k?'wk-on active':''}">${k}</button>`)}</nav><div>${select}</div></div>
   <div class="wk-main ${tab==='Research'?'wk-wide':''}">${({Furnish:catalog,Arrange:arrange,Craft:craft,Research:research})[tab](b)}</div>
   <footer><div>${stock}</div><span class="wk-effects">${effects()}</span><span class="by-hand">Esc &nbsp; ${ghost?'Cancel':'Close'}</span></footer></div>`
  $('.wk-close').setAttribute('aria-label','Close workshop')
  if($('select'))$('select').onchange=e=>{
   baseId=Number(e.target.value);current=undefined;ghost=null;render()
  }
  if($('.wk-product'))art.display($('.wk-product'),tab==='Craft'?fixture(b)?.kind||'table':kind)
  if(tab==='Arrange')drawPlan()
  scrolls.forEach((s,i)=>{if($(s))$(s).scrollTop=prev[i]})
  let target=focus&&!(pad.on&&focus.startsWith('tab:'))?[...root.querySelectorAll('[data-wk]')].find(el=>el.dataset.wk===focus&&!el.disabled):null
  if(!target&&pad.on&&!ghost)target=root.querySelector('.wk-card.wk-on,.wk-line.wk-on,.wk-tree .wk-on,.wk-piece.wk-on')||root.querySelector('.wk-bar .active')
  if(target){target.focus({preventScroll:true});if(pad.on){for(const q of document.querySelectorAll('.pad-at'))if(q!==target)q.classList.remove('pad-at');target.classList.add('pad-at')}}
  signature=stamp()
 }
 function stamp(){
  const b=selected()
  const issue=tab==='Craft'&&recipe&&b?useError(g.w,g.p,b,recipe):''
  return JSON.stringify([baseId,buildings().map(j=>j.id),suppliesAt(g.w,g.p),g.p.stores,ws(),b?.furniture,b?.joinery,g.p.workshop,g.p.fed,issue,g.p.gear])
 }
 function sendAction(op,extra){
  if(!aboard()||g.walker)pose()
  send('workshop',{op,base:baseId,...extra})
 }
 function selectStation(f){
  current=f.id;tab='Craft';recipe=atStation(f.kind)[0]
 }
 function choose(k){
  tab='Furnish';kind=k;group=furniture[k].group
 }
 function action(value){
  const [op,key]=value.split(':'),b=selected(),item=fixture(b)
  if(op==='close'){close();return}
  if(pending)return
  if(op==='rotate'&&ghost){ghost.r=(ghost.r+1)%4;if(b){const [u,v]=extents(ghost),mx=Math.max(0,Math.floor((limit(b)-u)*20)/20),mz=Math.max(0,Math.floor((limit(b)-v)*20)/20);ghost.x=snap(Math.max(b.x-mx,Math.min(b.x+mx,ghost.x)));ghost.z=snap(Math.max(b.z-mz,Math.min(b.z+mz,ghost.z)))}drawPlan();return}
  if(op==='confirm'&&ghost){
   if(!b||placementError(b,ghost,crew()))return
   pending={...ghost,ids:b.furniture?.map(f=>f.id)||[]};expires=performance.now()+1500
   sendAction(source==='move'?'move':'place',{...ghost,source});drawPlan();return
  }
  if(op==='cancel'&&source!=='move')tab='Furnish'
  ghost=null
  if(op==='tab')tab=key
  if(op==='group'){group=key;kind=items()[0]?.id}
  const sameItem=pad.on&&(op==='design'&&key===kind||op==='recipe'&&key===recipe||op==='pick'&&Number(key)===current||op==='trade'&&key===trade)
  if(sameItem){
   const btn=root.querySelector('aside .wk-primary:enabled')||(op==='pick'?root.querySelector('aside [data-wk="inroom:move"]:enabled,aside [data-wk="move"]:enabled'):null)
   if(btn&&btn.dataset.wk!==value)return action(btn.dataset.wk)
  }
  if(op==='design'){if(tab==='Furnish'&&group==='Stores')kind=key;else choose(key)}
  if(op==='trade'){tab='Research';trade=key}
  if(op==='pick'){current=Number(key);tab='Arrange'}
  if(op==='station'){
   const f=b?.furniture?.find(o=>o.id===Number(key))
   if(f)selectStation(f)
  }
  if(op==='source'||op==='pattern'){
   const id=op==='source'?Object.keys(recipes).find(k=>recipes[k][4]===key):key
   const station=recipes[id][0],found=buildings().flatMap(j=>recipesFor(j).filter(o=>o.kind===station).map(o=>({j,o})))
    .sort((a,b)=>distance(a.o,q())-distance(b.o,q()))[0]
   if(found){baseId=found.j.id;selectStation(found.o);recipe=id}
   else choose(station)
  }
  if(op==='recipe')recipe=key
  if(op==='study')sendAction('study',{kind:trade})
  if(op==='craft'&&item)sendAction('craft',{id:item.id,kind:recipe})
  if(op==='store'&&item)sendAction('store',{id:item.id,rev:item.rev})
  if(op==='inroom'&&b&&!aboard()){
   const item_=key==='move'?item:null
   const start=ghost&&key===source?{...ghost}:item_?{...item_}:firstSpace(b,kind,crew())
   placing={source:key,kind:start.kind,name:furniture[start.kind].name,id:start.id,rev:start.rev,baseId:b.id,base:b,r:start.r,x:start.x,z:start.z,y:b.y,error:''}
   g.sound?.play('page',.45)
   close()
   return
  }
  if(op==='place'&&b){ghost=firstSpace(b,kind,crew());source=key;tab='Arrange'}
  if(op==='move'&&item){ghost={...item};source='move'}
  g.sound?.play('page',.45)
  render()
  if(['tab','group','trade','source','pattern','station'].includes(op)){
   for(const s of ['.wk-grid','.wk-scroll','aside'])if($(s))$(s).scrollTop=0
  }
 }
 pad.onchange(()=>{if(!root.hidden)render()})
 root.addEventListener('click',e=>{
  const key=e.target.closest('button')?.dataset.wk
  if(key)action(key)
 })
 root.addEventListener('dblclick',e=>{
  const key=e.target.closest('.wk-card,.wk-line,.wk-piece')?.dataset?.wk
  if(!key)return
  const btn=root.querySelector('aside .wk-primary:enabled')||(key.startsWith('pick:')?root.querySelector('aside [data-wk="inroom:move"]:enabled,aside [data-wk="move"]:enabled'):null)
  if(btn)action(btn.dataset.wk)
 })
 root.addEventListener('focusin',e=>{
  if(!pad.on||ghost||pending)return
  const key=e.target.closest('button')?.dataset?.wk;if(!key)return
  const [op,id]=key.split(':')
  if(op==='design'&&id!==kind){kind=id;render()}
  else if(op==='recipe'&&id!==recipe){recipe=id;render()}
  else if(op==='pick'&&Number(id)!==current){current=Number(id);render()}
  else if(op==='trade'&&id!==trade){trade=id;render()}
 })
 function close(){
  root.hidden=true;root.replaceChildren()
  pending=ghost=null;baseId=null
  if(g.mode==='workshop')resume()
 }
 function open(base,f){
  if(g.mode!=='play'&&!(base?.kind==='cabin'&&g.navPaused)||!g.p||g.angling?.active)return
  if(base?.kind!=='cabin')pose()
  placing=null
  baseId=null
  pad.clear()
  mode('workshop')
  art??=studio()
  baseId=(base||buildings()[0])?.id
  tab='Furnish';group='Stations';kind='table';current=f?.id;trade='join'
  if(f){
   if(atStation(f.kind).length)selectStation(f)
   else if(f.kind==='books')tab='Research'
   else if(['cabinet','chest'].includes(f.kind))group='Stores'
   else tab='Arrange'
  }
  health=g.p.hp
  root.hidden=false
  render()
 }
 function update(){
  if(root.hidden)return false
  if(g.mode!=='workshop'||g.p.hp<health||aboard()&&!selected()){close();return false}
  health=g.p.hp
  if(performance.now()<check)return true
  check=performance.now()+100
  if(pending){
   const result=selected()?.furniture?.find(o=>pending.id?o.id===pending.id&&o.rev!==pending.rev:
    !pending.ids.includes(o.id)&&o.kind===pending.kind&&o.x===pending.x&&o.z===pending.z)
   if(result){current=result.id;ghost=pending=null;render()}
   else if(performance.now()>expires){pending=null;render()}
  }
  if(ghost?.id&&!pending&&fixture(selected())?.rev!==ghost.rev){
   ghost=null;note('The crew changed this piece. Select it again.')
  }
  if(signature!==stamp())render()
  else if(tab==='Arrange'&&crewStamp!==crewPosition())drawPlan()
  if(second!==Math.floor(g.w.time)){
   second=Math.floor(g.w.time)
   $('.wk-effects').innerHTML=effects()
  }
  return true
 }
 function interact(){
  if(!g.w||!g.walker||aboard())return null
  const a=q()
  let best,score=Infinity
  for(const b of buildings())for(const f of b.furniture||[]){
   if(!usable(b,f,a)||!atStation(f.kind).length&&furniture[f.kind].group!=='Storage')continue
   const dx=f.x-a.x,dz=f.z-a.z,d=distance(f,a)
   const facing=(dx*Math.sin(a.yaw)-dz*Math.cos(a.yaw))/(d||1)
   if(!seesPiece(a,f,b.y,g.w.province.builds))continue
   const rank=d-facing*1.55
   if(rank<score){score=rank;best=[furniture[f.kind].name,()=>['cot','bed'].includes(f.kind)&&modal?openBed(b,f):open(b,f)]}
  }
  return best
 }
 window.addEventListener('keydown',e=>{
  if(root.hidden)return
  e.stopImmediatePropagation()
  if(e.code==='Escape'||e.code==='KeyO'){
   e.preventDefault()
   if(ghost&&!pending&&e.code==='Escape')action('cancel')
   else close()
   return
  }
  if(!ghost||pending||e.target.matches('select'))return
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code]
  if(d){
   const step=e.shiftKey?.25:.05,pt=at({...ghost,r:selected().r},d[0]*step,d[1]*step)
   Object.assign(ghost,{x:snap(pt.x),z:snap(pt.z)})
   drawPlan()
  }else if(e.code==='KeyR')action('rotate')
  else if(e.code==='Enter')action('confirm')
  else return
  e.preventDefault()
 },true)
 window.addEventListener('resize',()=>{if(!root.hidden)render()})
  function openBed(b,f,pickWho=false){
  if(!modal||!dialog)return open(b,f)
  const h=holdAt(g.w.province,b.x,b.z),folk=(h&&g.hearths?.[h.id]?.folk)||[]
  const place=stationName(g,b),sub=h?place+' · '+h.name:place,homeId=b.kind==='deck'?(roomMap(g.w.province.builds).get(b.id)?.id??-b.id):b.id
  const canOwn=mayBuild(g.w.province,g.p,b)
  const restErr=useError(g.w,g.p,b,'rest'),heal=30+comfort(b)*5
  const tod=((g.w.time%DAY)+DAY)%DAY,morningClose=((34-tod)%DAY+DAY)%DAY<120
  const owner=f.for&&folk.find(o=>o.id===f.for)
  const desc=f.keep?'Kept for yourself. No resident will take this bed.':owner?'Given to '+owner.n+'. They will come home here in the evening.':folk.length?'The sheets smell of wood smoke. Open to residents of '+h.name+'.':'The sheets smell of wood smoke.'
  let btns
  if(pickWho){
   btns=folk.map(o=>`<button class="secondary" data-bed="for:${o.id}" ${f.for===o.id?'disabled':''}><span>Give to ${o.n}</span><span class="desc">${f.for===o.id?'Their bed now':o.h===homeId?'Sleeps here':o.h?'Has a bed elsewhere':'No bed yet'}</span></button>`).join('')
    +(f.for?`<button class="secondary" data-bed="open"><span>Open bed to any resident</span></button>`:'')
    +`<button class="secondary leave" data-bed="back"><span>Back</span></button>`
  }else{
   btns=`<button class="secondary" data-bed="sleep" ${morningClose?'disabled':''}><span>Sleep until morning.</span>${morningClose?'<span class="desc">It is as good as morning already</span>':''}</button>`
    +`<button class="secondary" data-bed="rest" ${restErr?'disabled':''}><span>Rest for health.</span><span class="desc">${restErr||'Recover +'+heal+' health'}</span></button>`
    +(canOwn?(f.keep?`<button class="secondary" data-bed="open"><span>Open bed to residents</span></button>`:`<button class="secondary" data-bed="keep"><span>Keep this bed for yourself</span></button>`)+(folk.length?`<button class="secondary" data-bed="pick"><span>Give this bed to a resident</span></button>`:''):'')
    +(canOwn?`<button class="secondary" data-bed="arrange"><span>Move or pack in Workshop</span></button>`:'')
    +`<button class="secondary leave" data-bed="x"><span>Get up.</span></button>`
  }
  page?.('bed')
  modal(furniture[f.kind].name,`<div class="letter talk">${desc}</div><div class="replies">${btns}</div>`,sub)
  dialog().firstChild.classList.add('talk-panel')
  dialog().querySelector('.replies button:not(:disabled)')?.focus({preventScroll:true})
  dialog().querySelector('.replies').onclick=e=>{
   const btn=e.target.closest('[data-bed]');if(!btn||btn.disabled)return
   const [op,val]=btn.dataset.bed.split(':')
   g.sound?.play('page',.5)
   if(op==='x')return resume()
   if(op==='sleep'){pose();send('workshop',{op:'sleep',base:b.id,id:f.id});return resume()}
   if(op==='rest'){pose();send('workshop',{op:'craft',base:b.id,id:f.id,kind:'rest'});return resume()}
   if(op==='keep'){pose();send('workshop',{op:'bed',base:b.id,id:f.id,keep:true});f.keep=true;delete f.for;return openBed(b,f,false)}
   if(op==='open'){pose();send('workshop',{op:'bed',base:b.id,id:f.id,keep:false});delete f.keep;delete f.for;return openBed(b,f,false)}
   if(op==='pick')return openBed(b,f,true)
   if(op==='for'){const who=+val;pose();send('workshop',{op:'bed',base:b.id,id:f.id,for:who});delete f.keep;f.for=who;return openBed(b,f,false)}
   if(op==='back')return openBed(b,f,false)
   if(op==='arrange'){resume();open(b,f);tab='Arrange';render();return}
  }
 }
 function bedKey(code){
  if(!dialog)return false
  const list=[...dialog().querySelectorAll('.replies [data-bed]')]
  if(!list.length)return false
  if(/^(Digit|Numpad)[1-9]$/.test(code)){const b=list[+code.at(-1)-1];if(b&&!b.disabled)b.click();return true}
  if(code==='KeyE'){const b=document.activeElement?.matches('[data-bed]')?document.activeElement:list.find(o=>!o.disabled);if(b&&!b.disabled)b.click();return true}
  return false
 }
 function roomCheck(b,p){
  const err=placementError(b,p,crew())
  if(err)return err
  if(p.source==='make'&&missing(g.w,g.p,furniture[p.kind].cost).length)return 'More materials needed'
  if(p.source==='buy'&&suppliesAt(g.w,g.p).gold<furniture[p.kind].price)return 'Not enough crowns'
  if(p.source==='stores'&&!(g.p.stores[p.kind]>0))return 'None left in stores'
  return ''
 }
 function aimRoom(camera){
  if(!placing)return null
  if(g.mode!=='play'||!g.walker||g.walker.ride||g.swim||g.walker.aboard||g.p?.down){placing=null;return null}
  const floors=buildings()
  if(!floors.length){placing.base=null;placing.error='Stand within 5 m of a floor';return placing}
  ray.setFromCamera({x:0,y:0},camera)
  let hit=null,bestT=Infinity
  if(Math.abs(ray.ray.direction.y)>.001){
   for(const b of floors){
    const t=(b.y-ray.ray.origin.y)/ray.ray.direction.y
    if(t<=.15||t>10||t>=bestT)continue
    ray.ray.at(t,hitPt)
    const span=(b.span??(b.kind==='deck'?1.5:2.5))+.35
    if(Math.abs(hitPt.x-b.x)<=span&&Math.abs(hitPt.z-b.z)<=span){bestT=t;hit={b,x:hitPt.x,z:hitPt.z}}
   }
  }
  const b=hit?.b||floors.find(o=>o.id===placing.baseId)||floors[0]
  const [u,v]=extents(placing),mx=Math.max(0,Math.floor((limit(b)-u)*20)/20),mz=Math.max(0,Math.floor((limit(b)-v)*20)/20)
  const tx=hit?hit.x:q().x+Math.sin(q().yaw)*2.2,tz=hit?hit.z:q().z-Math.cos(q().yaw)*2.2
  placing.x=snap(Math.max(b.x-mx,Math.min(b.x+mx,tx)))
  placing.z=snap(Math.max(b.z-mz,Math.min(b.z+mz,tz)))
  placing.baseId=b.id;placing.base=b;placing.y=b.y
  placing.error=roomCheck(b,placing)
  return placing
 }
 function placeRotate(){if(placing){placing.r=(placing.r+1)%4;g.sound?.play('page',.35)}}
 function placeCancel(){placing=null}
 function placeConfirm(){
  if(!placing)return false
  const b=buildings().find(o=>o.id===placing.baseId)
  if(!b){note('Stand within 5 m of a floor');return true}
  const err=roomCheck(b,placing)
  if(err){note(err);return true}
  pose()
  const payload={kind:placing.kind,x:placing.x,z:placing.z,r:placing.r,source:placing.source,...(placing.id!=null?{id:placing.id,rev:placing.rev}:{})}
  send('workshop',{op:placing.source==='move'?'move':'place',base:b.id,...payload})
  g.sound?.play('page',.5)
  placing=null
  return true
 }
 function placeToPlan(){
  const p=placing;if(!p)return
  const b=buildings().find(o=>o.id===p.baseId)||buildings()[0]
  placing=null
  if(!b)return
  open(b)
  tab='Arrange';kind=p.kind;group=furniture[p.kind].group;source=p.source
  ghost={kind:p.kind,x:p.x,z:p.z,r:p.r,...(p.id!=null?{id:p.id,rev:p.rev}:{})}
  if(p.id!=null)current=p.id
  render()
 }
 const cleanLabel=s=>s?s.replace(/\s+/g,' ').replace(/\s*›$/,'').trim():''
 function padInfo(){
  if(root.hidden||ghost)return null
  const el=document.activeElement?.closest?.('button'),wk=el?.dataset?.wk||""
  const onRow=/^(design|recipe|pick|trade):/.test(wk)
  const prim=onRow?(root.querySelector('aside .wk-primary:enabled')||(wk.startsWith('pick:')?root.querySelector('aside [data-wk="inroom:move"]:enabled,aside [data-wk="move"]:enabled'):null)):el
  const alt=root.querySelector('aside [data-wk="store"]:enabled,aside [data-wk="place:buy"]:enabled,aside [data-wk="place:stores"]:enabled')
  return {primary:cleanLabel(prim?.textContent)||'Choose',alt:cleanLabel(alt?.textContent)||""}
 }
 function padAlt(){
  if(root.hidden||ghost)return false
  const alt=root.querySelector('aside [data-wk="store"]:enabled,aside [data-wk="place:buy"]:enabled,aside [data-wk="place:stores"]:enabled')
  if(!alt)return false
  action(alt.dataset.wk);return true
 }
 return {open,openBed,bedKey,interact,update,padInfo,padAlt,placing:()=>placing,placeConfirm,placeRotate,placeCancel,placeToPlan,draw:drawFurniture(g,aimRoom),state:()=>!root.hidden?{
  tab,base:baseId,kind,trade,current,recipe,ghost,source:ghost?source:undefined,comfort:comfort(selected()),...ws(),parts:Object.fromEntries(Object.keys(materials).map(k=>[k,count(g.w,g.p,k)]))}:placing?{placing:{kind:placing.kind,source:placing.source,base:placing.baseId,x:placing.x,z:placing.z,r:placing.r,error:placing.error}}:undefined}
}
