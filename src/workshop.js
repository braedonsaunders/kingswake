import {iceBerth} from '../shared/iceBerth.js'
import {townAt} from '../shared/lakeside.js'
import {rigs,rigOf,kitKey,hasPlan,icePlans,planSale,planLock,nearFire,worn} from '../shared/iceFleet.js'
import {crowns} from '../shared/purse.js'
import {hutAt,towing} from '../shared/iceRig.js'
import {ours} from '../shared/clans.js'
import {turntable} from './pack.js'
import {tiers,powerAt,focusPower,markets,trails} from '../shared/ladder.js'
import {shores} from '../shared/harbors.js'
import {arms} from '../shared/weapons.js'
import {guns} from '../shared/arms.js'
import {piecePower,isArmour,heavyPiece} from '../shared/armour.js'
import {seesPiece} from './fixtureSight.js'
import {shipRoom} from '../shared/shipRooms.js'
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
import {landOf,DAY} from '../shared/holds.js'
import {buildName,roomMap} from '../shared/rooms.js'
import {atStation,comfort,count,duration,furniture,learned,materials,missing,
 costOf,needOf,ownedTier,nextTier,tiered,partsOf,splintable,prerequisites,reach,storeysOf,recipes,tech,timed,usable,useError} from '../shared/workshop.js'
import {BEST,tierLabels} from '../shared/armour.js'
import {wares} from '../shared/market.js'
import {studio,blank} from './workshopStudio.js'
import {drawFurniture} from './workshopArt.js'

const designs=Object.values(furniture)
const cap=o=>Object.fromEntries(Object.entries(o).map(([k,n])=>[k,n[0].toUpperCase()+n.slice(1)]))
const names={...goods,...materials,...gunGoods},called={...cap(cargoNames),...names},sources={peg:'table',bar:'kiln',nsteel:'kiln',cloth:'loom',leather:'tanner',spirit:'still',ink:'desk'}
// What it looks like, where it has a picture, and otherwise a sign for it.
const sign=k=>k==='gold'?icon('gold'):cargoKeys.includes(k)||materials[k]?picture(k):icon(k)
// Every row of the tree on the page, however many there are.
const rows=1+Math.max(...Object.values(tech).map(t=>t.row)),high=t=>(t.row+.5)/rows*100
const tabs=['Craft','Research','Ice']
const stationName=(g,b)=>b.kind==='iceHut'?'Fishing hut':b.kind==='cabin'?'Cabin':b.kind==='deck'?buildName(g.w.province.builds,b,plans,g.shore?{ground:(x,z)=>g.shore.height(x,z),wet:(x,z)=>g.shore.height(x,z)<-.45}:undefined):'Hearth hall'
const button=(action,title,cls='',disabled=false)=>`<button data-wk="${action}" class="${cls}" ${disabled?'disabled':''}>${title}</button>`
const tag=s=>`<div class="wk-tag">${s}</div>`
const copy=s=>`<p>${s}</p>`
const message=(s,warning=false)=>`<div class="wk-help ${warning?'wk-error':''}">${s}</div>`
const clock=n=>Math.floor(n/60)+'m '+(n%60?Math.ceil(n%60)+'s':'')
const list=(items,fn)=>items.map(fn).join('')
const hint='Stand within 5 m of a finished deck or hearth hall.'
const blanks={known:{},stores:{},made:{}}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const recipesFor=b=>(b?.furniture||[]).filter(f=>atStation(f.kind).length)
const partSource=key=>furniture[sources[key]]?.name
const tradeList=id=>designs.filter(f=>!f.gift&&f.need===id)
const recipesOf=id=>Object.entries(recipes).filter(([,r])=>r[2]===id)

export function createWorkshop(g,{send,note,pose,mode,resume,modal,planDeck,dialog,page}){
 const root=document.createElement('section')
 root.id='workshop';root.hidden=true
 root.setAttribute('role','dialog');root.setAttribute('aria-label','Workshop')
 document.body.append(root)
 const $=s=>root.querySelector(s)
 let art,rack,baseId,tab,trade,current,recipe,signature,check=0,health,second
 const aboard=()=>typeof baseId==='string'&&baseId.startsWith('cabin:')
 const q=()=>aboard()?localPlayer(g.p):g.walker
 const ws=()=>g.w.workshop||blanks
 const buildings=()=>aboard()?([shipRoom(g.p.ship,q())].filter(Boolean)):[...g.w.province.builds,hutAt(g.w.province,q())].filter(Boolean).flatMap(storeysOf).filter(b=>reach(b,q())).sort((a,b)=>distance(a,q())-distance(b,q()))
 const selected=()=>buildings().find(b=>b.id===baseId)
 const fixture=b=>b?.furniture?.find(f=>f.id===current)
 const available=k=>learned(ws(),k)
 const costs=cost=>`<div class="wk-cost">${list(Object.entries(cost),([k,n])=>{
  const have=count(g.w,g.p,k)
  const text=sign(k)+called[k]+' <b>'+(k==='gold'?crowns(have,true)+' / '+crowns(n,true):have+' / '+n)+'</b>'
  const cls=have<n?'wk-short':''
  return sources[k]?button('source:'+k,text,cls):`<span class="${cls}">${text}</span>`
 })}</div>`
 const image=id=>`<img src="${art.thumb(id)||blank}" data-thumb="${id}" alt="" draggable="false">`
 const preview='<div class="wk-product" title="Drag to turn"><small class="by-hand">Drag to turn</small></div>'
 const details=(title,html)=>`<aside><h3>${title}</h3>${html}</aside>`
 const short=cost=>{
  const keys=missing(g.w,g.p,cost)
  // What no bench makes has to be gone and got, so it says where.
  return list(keys.filter(k=>sources[k]),k=>button('source:'+k,'Make '+names[k]+' at '+partSource(k)+' ›','wk-link'))+list(keys.filter(k=>!sources[k]&&!wares[k]?.pattern&&wares[k]?.from),k=>`<p class="wk-from"><b>${called[k]}</b> ${wares[k].from}</p>`)
 }
 let choice,tier,binding,splints=false
 function selectors(k,has){
  const low=nextTier(g.p,recipe)
  if(recipe!==choice||tier<low){choice=recipe;tier=binding=low;splints=false}
  if(!tiered(k))return ''
  const m=tiers[tier],market=Object.keys(markets).find(id=>markets[id].includes(tier))
  const [a,b]=partsOf(k,splints)
  const pattern=has<BEST&&splintable(k)?button('splints',splints?'Metal splints · Use wood instead':'Wood binding · Use metal instead','wk-secondary'):''
  const change=(op,t,title,min,max)=>'<div class="wk-part">'+button(op+':-1','−','',t<=min)+'<span>'+title+'</span>'+button(op+':1','+','',t>=max)+'</div>'
  const control=has===BEST||recipe==='elfbow'?'':change('tier',tier,tier+' · '+m[a].name,low,BEST)+change('binding',binding,binding+' · '+tiers[binding][b].name,Math.max(1,tier-1),Math.min(BEST,tier+1))
  const power=t=>{
   if(isArmour(k)){
    const p=piecePower(k,t)
    return k==='cloak'?'+'+p.will+' Will · +'+Math.round(p.power*100)+'% spells':p.breath?Math.round(100*(1-p.breath))+'% less block cost':(heavyPiece(k)?'Heavy':'Light')+' · '+p.guard+'% guard'
   }
   if(k==='wand'||k==='staff')return '×'+focusPower({tool:k,gear:{[k]:t}}).power.toFixed(2)+' spells'
   return Math.round((guns[k]?guns[k].damage*guns[k].pellets:arms[k]?.damage|| (k==='bow'?35:46))*powerAt(t))+' damage'
  }
  return tag((has?'Yours · '+has+'   /   ':'')+tierLabels[tier])+'<strong class="wk-power">'+(has&&has<tier?power(has)+' → ':'')+power(tier)+'</strong>'+pattern+control+
   '<p class="wk-region">'+m.region+' · '+trails[tier]+' · Trade at '+shores[market].name+'</p>'
 }
 let ice='runner',grade=0
 function iceShop(){
  const p=g.p,q=g.walker,fire=nearFire(g.w,q)
  const port=q&&!q.ride&&!q.aboard&&!q.deck&&!q.row&&!q.swim&&townAt(g.shore,q.x,q.z)?.port.id
  const cards=list(Object.entries(rigs),([k,r],i)=>{
   const a=icePlans[k],owned=hasPlan(p,k)
   return button('plans:'+k,'<img src="/art/gear/'+kitKey(r.first+2)+'.webp" alt=""><strong>'+r.name+'</strong><span>'+(owned?'Plans learned':a.city)+'</span><small>'+(owned?'✓':icon('lock'))+' '+(i+1)+'</small>','wk-card'+(k===ice?' wk-on':''))
  })
  const r=rigs[ice],a=icePlans[ice],key=grade===3?r.hut:kitKey(r.first+grade)
  const [,name,,cost,,,desc]=recipes[key],known=hasPlan(p,ice),here=planSale(p,ice,port)
  const options=list([0,1,2,3],i=>button('grade:'+i,i===3?r.house:'Material grade '+(r.first+i),'wk-line'+(grade===i?' wk-on':'')))
  const help=r.engine?'Load 30 timber or 10 sledge charcoal in the stern rack for 30 minutes. Stoke from the seat. A cold boiler takes a minute.':'Catch a fair wind on smooth ice. Drifts slow the runners.'
  const issue=fire&&useError(g.w,p,fire,key)
  const act=!known?message(a.hint)+(here?button('icePlan:'+ice,a.price?'Buy plans · '+crowns(a.price):'Collect plans','wk-primary',p.gold<a.price):''):
   fire&&ice==='runner'?button('campCraft:'+key,'Build by the fire','wk-primary',!!issue)+(issue?message(issue):''):
   button('pattern:'+key,'At the crafting table ›','wk-primary')
  return '<div class="wk-list">'+tag('Ice plans · One pattern for all three grades and the hut')+'<div class="wk-grid">'+cards+'</div></div>'+
   details(name,act+copy(desc)+(grade!==3?message(help):'')+(ice==='runner'&&!fire?message('You can also build beside a bonfire.'): '')+costs(cost)+options)
 }
 function craft(b){
  const stations=recipesFor(b)
  const f=stations.find(o=>o.id===current)||stations[0]
  if(!f){
   const deck=!b&&!aboard()&&!g.walker.aboard
   const steps=runnerPlans()+(deck?message(hint)+button('deck','Plan a deck','wk-primary')+button('design:table','Preview crafting table','wk-secondary'):
    button('design:table','Place a crafting table','wk-primary'))
   return `<div class="wk-room">${preview}</div>`+details('Crafting table',copy('Make or buy a table, then use it to carve wooden pins for research.')+steps)
  }
  current=f.id
  const opts=atStation(f.kind)
  if(!opts.includes(recipe))recipe=opts[0]
  const [,,,,key,n,desc]=recipes[recipe],has=ownedTier(g.p,recipe),best=has>=BEST,controls=selectors(key,has),need=needOf(g.p,recipe,tier),cost=costOf(g.p,recipe,tier,binding,splints)
  const countMade=ws().made[recipe]||0
  const issue=planLock(g.p,recipe)||(!usable(b,f,q())?'Move within 2.45 m of this station':useError(g.w,g.p,b,recipe,tier,binding,splints))
  const output=key==='gold'?crowns(n):timed(key)?clock(duration(b,n)):n>1?'× '+n:''
  const choices=list(stations,o=>button('station:'+o.id,image(o.kind)+furniture[o.kind].name,'wk-piece '+(o.id===f.id?'wk-on':'')))
  const patterns=list(opts,k=>{
   const [,name,need,,key,n]=recipes[k]
   const locked=planLock(g.p,k)
   return button('recipe:'+k,'<strong>'+name+'</strong><span>'+(locked?icon('lock')+' '+locked:!available(need)?icon('lock')+' '+tech[need].name:ownedTier(g.p,k)?(tierLabels[ownedTier(g.p,k)]||'You have it').trim():key==='gold'?crowns(n):timed(key)?clock(duration(b,n)):n>1?'× '+n:ws().made[k]?'✓':'')+'</span>','wk-line '+(k===recipe?'wk-on':''))
  })
  return `<div class="wk-craft"><div class="wk-benches">${choices}</div><div class="wk-patterns">${tag('Recipes')}${patterns}</div></div>
   <aside>${runnerPlans()}${product(key,recipes[recipe][1])}${tag(furniture[f.kind].name)}<h3>${recipes[recipe][1]} ${output}</h3>${controls}${copy(desc)}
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
 function effects(){
  return list([['edge','Weapons'],['tools','Tools'],['fed','Endurance']],([k,label])=>{
   const t=(k==='fed'?g.p.fed:g.p.workshop?.[k])-g.w.time
   return t>0?label+' '+clock(Math.ceil(t))+' &nbsp; ':''
  })||'Your supplies'
 }
 function runnerPlans(){
  if(aboard()){
   const s=g.p.ship,load=s.iceLoad
   if(s.id!==g.p.id||!selected()?.weather||!iceBerth(s.hull,'runner'))return ''
   if(load)return load.motion?message('The yard is working.'):button('lower:'+load.id,'Lower '+rigs[load.kind].name+' onto ice','wk-primary')
   let choices=''
   for(const v of Object.values(g.w.province.vehicles||{})){
    if(v.owner===g.p.id&&v.onIce&&!v.lifting&&!v.carrier&&distance(v,s)<65&&iceBerth(s.hull,v.kind))
     choices+=button('hoist:'+v.id,'Hoist '+rigOf(v).name+' #'+v.id,'wk-primary')
   }
   return choices
  }
  const a=g.walker
  if(!a||a.ride||a.swim||a.aboard||a.deck||a.row||aboard())return ''
  let out=''
  const kit=g.p.workshop
  for(const r of Object.values(rigs))for(let tier=r.first;tier<r.first+3;tier++)
   if(kit?.[kitKey(tier)])out+=button('launch:'+tier,'Set down '+r.name+' · Tier '+tier,'wk-secondary')
  for(const v of Object.values(g.w.province.vehicles||{})){
   const r=rigOf(v)
   if(!r||v.carrier||v.lifting||!ours(v.owner,g.p))continue
   if(v.hauled&&v.owner===g.p.id)out+=button('return:'+v.id,'Launch saved '+r.name+' #'+v.id,'wk-secondary')
   else if(!v.hauled&&(distance(a,v)<r.half+2.7||v.hut?.bolted&&distance(a,v.hut)<3||towing(v)&&distance(a,v)<r.half+r.hz+3.6)){
    if((v.runnerUse||v.boilerUse)&&distance(a,v)<r.half+2.7&&Math.abs(a.y-v.y)<=2.4){
     const label=(worn(v)?'Overhaul due':'Overhaul')+' · '+r.name+' · 1 timber, 1 iron'
     out+=button('overhaul:'+v.id,label,'wk-secondary')
    }
    if(towing(v))out+=button('bolt:'+v.id,'Unpin and bolt down hut','wk-secondary')
    else if(v.hut||kit?.[r.hut])out+=button('hitch:'+v.id,'Hitch '+r.house.toLowerCase()+' to '+r.name+' #'+v.id,'wk-secondary')
   }
  }
  return out?'<div class="wk-benches">'+out+'</div>':''
 }
 function render(){
  const bases=buildings(),b=selected()
  const scrolls=['.wk-grid','.wk-scroll','.wk-benches','.wk-patterns','aside']
  const prev=scrolls.map(s=>$(s)?.scrollTop||0),focus=document.activeElement?.dataset?.wk
  const summary=Object.entries(names).filter(([id])=>!materials[id]&&(!gunGoods[id]||count(g.w,g.p,id))).map(([id,name])=>
   `<span title="${name}">${sign(id)} ${id==='gold'?crowns(tab==='Ice'?g.p.gold:count(g.w,g.p,id),true):count(g.w,g.p,id)}</span>`).join('')
  const stock=Object.entries(materials).map(([id,name])=>button('source:'+id,name+' <b>'+count(g.w,g.p,id)+'</b>')).join('')
  const select=aboard()?b?.weather?'On deck':b?.runBelow?'Below deck':'Ship cabin':b?`<select aria-label="Floor">${list(bases,j=>`<option value="${j.id}" ${j===b?'selected':''}>${stationName(g,j)} #${j.id} · ${distance(j,q()).toFixed(1)} m</option>`)}</select> <span>◆ &nbsp; Comfort ${comfort(b)} / 12</span>`:'No floor nearby'
  root.innerHTML=`<div class="wk-shell">
   <header><div><img src="/seal.svg" alt=""><h2>Workshop</h2></div><div class="wk-stock">${summary}</div>${button('close','×','wk-close')}</header>
   <div class="wk-bar"><nav role="tablist">${list(tabs,k=>`<button data-wk="tab:${k}" role="tab" aria-selected="${tab===k}" class="${tab===k?'wk-on active':''}">${k}</button>`)}</nav><div>${select}</div></div>
   <div class="wk-main ${tab==='Research'?'wk-wide':''}">${({Craft:craft,Research:research,Ice:iceShop})[tab](b)}</div>
   <footer><div>${stock}</div><span class="wk-effects">${effects()}</span><span class="by-hand">Esc &nbsp; Close</span></footer></div>`
  $('.wk-close').setAttribute('aria-label','Close workshop')
  if($('select'))$('select').onchange=e=>{
   baseId=Number(e.target.value);current=undefined;render()
  }
  const result=$('.wk-result'),key=recipe&&recipes[recipe]?.[4]
  if(tab==='Craft'&&result&&tiered(key)){
   result.replaceChildren()
   rack??=turntable()
   rack.attach(result,key,{[key]:tier},g.p)
   rack.render(.28)
  }
  if($('.wk-product'))art.display($('.wk-product'),fixture(b)?.kind||'table')
  scrolls.forEach((s,i)=>{if($(s))$(s).scrollTop=prev[i]})
  let target=focus&&!(pad.on&&focus.startsWith('tab:'))?[...root.querySelectorAll('[data-wk]')].find(el=>el.dataset.wk===focus&&!el.disabled):null
  if(!target&&pad.on)target=root.querySelector('.wk-card.wk-on,.wk-line.wk-on,.wk-tree .wk-on,.wk-piece.wk-on')||root.querySelector('aside .wk-primary:enabled')||root.querySelector('.wk-bar .active')
  if(target){target.focus({preventScroll:true});if(pad.on){for(const q of document.querySelectorAll('.pad-at'))if(q!==target)q.classList.remove('pad-at');target.classList.add('pad-at')}}
  signature=stamp()
 }
 function stamp(){
  const b=selected()
  const issue=tab==='Craft'&&recipe&&b?useError(g.w,g.p,b,recipe,tier,binding,splints):''
  return JSON.stringify([baseId,buildings().map(j=>j.id),suppliesAt(g.w,g.p),g.p.stores,ws(),b?.furniture,b?.joinery,g.p.workshop,g.p.fed,issue,g.p.gear])
 }
 function sendAction(op,extra){
  if(!aboard()||g.walker)pose()
  send('workshop',{op,base:baseId,...extra})
 }
 function selectStation(f){
  current=f.id;tab='Craft';recipe=atStation(f.kind)[0]
 }
 // Furniture is made where it is going to stand.
 function furnish(k){const sea=aboard()&&g.mode==='workshop'&&g.navPaused;close();g.furnish(k,sea)}
 function action(value){
  const [op,key]=value.split(':'),b=selected(),item=fixture(b)
  if(op==='plans'){ice=key;grade=0}
  if(op==='grade')grade=Number(key)
  if(op==='icePlan'||op==='campCraft')return sendAction(op,{kind:key})
  if(op==='hoist'||op==='lower'){close();return send('transport',{op,id:Number(key)})}
  if(['launch','return','hitch','bolt','overhaul'].includes(op)){
   close();pose()
   return send('transport',op==='launch'?{op,tier:Number(key)}:{op:op==='return'?'launch':op,id:Number(key)})
  }
  if(op==='close')return close()
  if(op==='deck'){close();return planDeck()}
  if(op==='design')return furnish(key)
  if(op==='tab')tab=key
  if(pad.on&&(op==='recipe'&&key===recipe||op==='trade'&&key===trade)){
   const btn=root.querySelector('aside .wk-primary:enabled')
   if(btn&&btn.dataset.wk!==value)return action(btn.dataset.wk)
  }
  if(op==='trade'){tab='Research';trade=key}
  if(op==='station'){
   const f=b?.furniture?.find(o=>o.id===Number(key))
   if(f)selectStation(f)
  }
  if(op==='source'||op==='pattern'){
   const id=op==='source'?Object.keys(recipes).find(k=>recipes[k][4]===key):key
   const station=recipes[id][0],found=buildings().flatMap(j=>recipesFor(j).filter(o=>o.kind===station).map(o=>({j,o})))
    .sort((a,b)=>distance(a.o,q())-distance(b.o,q()))[0]
   if(!found)return furnish(station)
   baseId=found.j.id;selectStation(found.o);recipe=id
  }
  if(op==='recipe')recipe=key
  if(op==='splints'){splints=!splints;binding=tier}
  if(op==='tier')binding=tier+=Number(key)
  if(op==='binding')binding+=Number(key)
  if(op==='study')sendAction('study',{kind:trade})
  if(op==='craft'&&item)sendAction('craft',{id:item.id,kind:recipe,tier,binding,splints})
  g.sound?.play('page',.45)
  render()
  if(['tab','trade','source','pattern','station','plans'].includes(op))for(const s of ['.wk-scroll','aside'])if($(s))$(s).scrollTop=0
 }
 pad.onchange(()=>{if(!root.hidden)render()})
 root.addEventListener('click',e=>{
  const key=e.target.closest('button')?.dataset.wk
  if(key)action(key)
 })
 root.addEventListener('dblclick',e=>{
  const key=e.target.closest('.wk-line')?.dataset?.wk
  if(!key||tab==='Ice')return
  const btn=root.querySelector('aside .wk-primary:enabled')
  if(btn)action(btn.dataset.wk)
 })
 root.addEventListener('focusin',e=>{
  if(!pad.on)return
  const key=e.target.closest('button')?.dataset?.wk;if(!key)return
  const [op,id]=key.split(':')
  if(op==='recipe'&&id!==recipe){recipe=id;render()}
  else if(op==='trade'&&id!==trade){trade=id;render()}
 })
 function close(){
  root.hidden=true;root.replaceChildren()
  baseId=null
  if(g.mode==='workshop')resume()
 }
 function open(base,f){
  if(g.mode!=='play'&&!(base?.kind==='cabin'&&g.navPaused)||!g.p||g.angling?.active)return
  if(base?.kind!=='cabin')pose()
  baseId=null
  pad.clear()
  mode('workshop')
  art??=studio()
  baseId=(base||buildings()[0])?.id
  tab='Craft';current=f?.id;trade='join'
  if(f){
   if(atStation(f.kind).length)selectStation(f)
   else if(f.kind==='books')tab='Research'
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
  if(signature!==stamp())render()
  else if($('.wk-result canvas'))rack.render(g.w.time)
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
   if(rank<score){score=rank;best=[furniture[f.kind].name,()=>['cot','bed'].includes(f.kind)&&modal?openBed(b,f):['chest','cabinet'].includes(f.kind)?g.furnish(f.kind):open(b,f)]}
  }
  return best
 }
 window.addEventListener('keydown',e=>{
  if(root.hidden)return
  e.stopImmediatePropagation()
  if(e.code==='Escape'||e.code==='KeyO'){
   e.preventDefault()
   close()
  }
 },true)
 window.addEventListener('resize',()=>{if(!root.hidden)render()})
  function openBed(b,f,pickWho=false){
  if(!modal||!dialog)return open(b,f)
  const h=landOf(g.w.province,b),folk=(h&&g.hearths?.[h.id]?.folk)||[]
  const place=stationName(g,b),sub=h?place+' · '+h.name:place,homeId=b.kind==='deck'?(roomMap(g.w.province.builds).get(b.id)?.id??-b.id):b.id
  const canOwn=!f.fixed&&mayBuild(g.w.province,g.p,b)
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
    +(canOwn?`<button class="secondary" data-bed="arrange"><span>Move it or pack it away</span></button>`:'')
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
   if(op==='arrange')return g.furnish(f.kind)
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
 const cleanLabel=s=>s?s.replace(/\s+/g,' ').replace(/\s*›$/,'').trim():''
 function padInfo(){
  if(root.hidden)return null
  const el=document.activeElement?.closest?.('button'),wk=el?.dataset?.wk||''
  const prim=/^(recipe|trade):/.test(wk)?root.querySelector('aside .wk-primary:enabled'):el
  return {primary:cleanLabel(prim?.textContent)||'Choose'}
 }
 return {open,openBed,bedKey,interact,update,padInfo,thumb:k=>(art??=studio()).thumb(k),draw:drawFurniture(g),state:()=>!root.hidden?{
  tab,base:baseId,trade,current,recipe,tier,binding,splints,comfort:comfort(selected()),...ws(),parts:Object.fromEntries(Object.keys(materials).map(k=>[k,count(g.w,g.p,k)]))}:undefined}
}
