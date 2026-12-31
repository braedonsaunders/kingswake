import {cityShopsAt} from '../shared/cities/blocks.js'
import './shopBook.css'
import {gearName,hasGear,stowable} from '../shared/equipment.js'
import {cargoNames} from '../shared/goods.js'
import {rounds,isGun} from '../shared/arms.js'
import {paintCards} from './wearCards.js'
import {turntable} from './pack.js'
import {hats} from '../shared/looks.js'
import {isArmour} from '../shared/armour.js'
import {threatened,clothesOf,ownsClothes,tryOn,shopAt,openShop,sign,cost,remaining,buyingPrice,counterAt,hours} from '../shared/shops.js'
import {tackle} from './tackle.js'
import {icon} from './icons.js'
import {pad} from './pad.js'

const {cos,sin,hypot,max,min}=Math
const picture=k=>k==='spoon'?tackle[2]:k==='rope'?'<svg viewBox="0 0 64 64">'+[0,1,2,3,4].map(i=>'<ellipse cx="32" cy="'+(42-5*i)+'" rx="24" ry="12" fill="none" stroke="#78441c" stroke-width="6"/><ellipse cx="32" cy="'+(42-5*i)+'" rx="24" ry="12" fill="none" stroke="#e9c187" stroke-width="5" stroke-dasharray="3 1"/>').join('')+'</svg>':`<img src="/art/gear/${k}.webp" alt="">`
const ownedTackle=(p,k)=>p.angling?.[k]||k==='spoon'&&p.angling?.xp>=12
const title=k=>k==='axe'?'Hardwood axe':cargoNames[k]?cargoNames[k][0].toUpperCase()+cargoNames[k].slice(1):gearName(k)
const gunAmmo=new Set(['musket','pistol','scatter','repeater','rifle','bayonet','powder','shot','gunparts'])
const thrownTraps=new Set(['throwknife','firepot','smokepot','grenade','snare','deadfall','spikes','tripbell'])
function sections(s){
 if(s.kind==='general'){
  const p=s.counters.find(k=>k.role===1)||s.counters[0],d=s.counters.find(k=>k.role===2)||s.counters[0]
  return [
   {id:'provisions',label:'Provisions',counter:p,match:o=>!o.onlySell&&o.role!==2},
   {id:'druggist',label:'Druggist',counter:d,match:o=>!o.onlySell&&o.role===2},
   {id:'sell',label:'Sell',counter:p,sellOnly:true,match:(o,pl)=>!stowable(o.k)&&!o.tackle&&(pl.goods[o.k]||0)>=(o.qty||1)}
  ]
 }
 if(s.kind==='gun')return [
  {id:'guns',label:'Guns & ammo',match:o=>gunAmmo.has(o.k)},
  {id:'blades',label:'Blades & bows',match:o=>!gunAmmo.has(o.k)&&!thrownTraps.has(o.k)},
  {id:'thrown',label:'Thrown & traps',match:o=>thrownTraps.has(o.k)}
 ]
 if(s.kind==='cloth')return [
  {id:'clothes',label:'Clothes',match:o=>!!o.wear},
  {id:'hats',label:'Hats',match:o=>!!o.hat},
  {id:'armour',label:'Armour',match:o=>!o.wear&&!o.hat}
 ]
 return [
  {id:'materials',label:'Materials',match:o=>!stowable(o.k)},
  {id:'tools',label:'Tools',match:o=>stowable(o.k)}
 ]
}
export function makeShops(g,{send,modal,note,page,active}){
 let shop,clerk,secs=[],secIdx=0,latest='',glass,lastGlass=''
 const qtyMap=new Map(),lastPos=new Map(),lastSec=new Map()
 const curSec=()=>secs[secIdx]||secs[0]
 const posKey=()=>shop?shop.id+':'+(curSec()?.id||''):''
 function mirror(o){
  const host=document.querySelector('.shop-glass')
  if(!host)return
  const p=g.p,fit=o&&tryOn(p,o)
  if(o&&!fit)return
  const key=o?o.k:''
  if(o&&key===lastGlass&&host.querySelector('canvas'))return
  lastGlass=key
  const model={...p,...fit,gear:{...p.gear},tool:'hands',aim:false,guard:false}
  if(o&&isArmour(o.k))model.gear[o.k]||=1
  const shield=o&&['targe','heater'].includes(o.k)
  glass??=turntable()
  glass.attach(host,shield?o.k:'me',model.gear,model,true)
  host.querySelector('b').textContent=o?o.name||title(o.k):'Mirror'
  glass.render(g.clock)
 }
 const tell=(op,k,extra={},role=clerk.role)=>send('shop',{op,k,role,id:shop.id,...extra})
 const button=(op,k,label,gold,disabled,cls='')=>`<button class="${cls}" data-counter="${op}" data-key="${k}" ${disabled?'disabled':''}>${label}${gold?' <b>'+gold+'</b>'+icon('gold'):''}</button>`
 function meta(s,p,o,sec){
  const {k,qty=1}=o
  if(s.kind==='cloth'){
   const suit=o.wear||o.hat,mine=suit?ownsClothes(p,o):hasGear(p,k),left=remaining(g.w,s,o)
   return {k,qty,cloth:true,canTry:true,canBuy:mine||left>0,canSell:false,maxLots:1,q:1,have:mine?1:0,haveLots:0,left,mine}
  }
  const gear=stowable(k)||o.tackle,have=o.tackle?ownedTackle(p,k):gear?hasGear(p,k)&&!(k==='axe'&&!p.gear.axe):p.goods[k]||0
  const left=remaining(g.w,s,o),owned=gear&&have,haveLots=gear?0:Math.floor(have/qty)
  const sellOnly=!!sec?.sellOnly||!!o.onlySell
  const canBuy=!sellOnly&&(owned?p.condition?.[k]<100:left>0)
  const canSell=!gear&&haveLots>0
  const maxLots=gear?1:max(1,sellOnly||!left?haveLots:left)
  const q=gear?1:max(1,min(qtyMap.get(k)||1,maxLots))
  const buyLots=min(q,left),sellLots=min(q,haveLots)
  return {k,qty,gear,cloth:false,sellOnly,have,haveLots,left,owned,canBuy,canSell,maxLots,q,buyLots,sellLots}
 }
 function savePos(root){
  if(!root||!shop)return
  const el=document.activeElement,row=el?.closest?.('.shop-row')
  const rows=[...root.querySelectorAll('.shop-row')]
  const prev=lastPos.get(posKey())
  const key=row?.dataset.shelf||prev?.key||'',idx=row?rows.indexOf(row):(prev?.idx??0)
  lastPos.set(posKey(),{key,idx:max(0,idx),scroll:root.scrollTop})
 }
 function pickRowButton(row){
  return row?.querySelector('[data-counter]:not(.shop-alt):not(:disabled)')||row?.querySelector('[data-counter]:not(:disabled)')
 }
 function controls(s,p,o,m){
  const {k}=m
  const step=m.maxLots>1?`<span class="shop-qty"><button class="shop-step shop-less" data-step="-1" data-key="${k}" ${m.q<=1?'disabled':''} aria-label="Fewer">−</button><b>${m.q}</b><button class="shop-step shop-more" data-step="1" data-key="${k}" ${m.q>=m.maxLots?'disabled':''} aria-label="More">+</button></span>`:''
  const buyLabel=m.owned&&p.condition?.[k]<100?'Repair':m.owned?'Owned':m.left?(m.buyLots>1?'Buy ×'+m.buyLots:'Buy'):'Sold out'
  const buy=m.sellOnly?'':m.owned&&p.condition?.[k]<100?button('repair',k,'Repair',3):m.owned?button('buy',k,'Owned',0,true):button('buy',k,buyLabel,m.left?cost(s,o)*m.buyLots:0,!m.left)
  const sellLabel=m.sellLots>1?'Sell ×'+m.sellLots:'Sell'
  const sell=m.canSell?button('sell',k,sellLabel,buyingPrice(s,o)*m.sellLots,false,m.canBuy?'shop-alt':''):''
  const sellAll=m.sellOnly&&m.haveLots>1?button('sellAll',k,'Sell all',buyingPrice(s,o)*m.haveLots,false,'shop-alt'):''
  return step+sellAll+sell+buy
 }
 function shelf(s,p,sec,o){
  const m=meta(s,p,o,sec),{k,qty}=m
  if(s.kind==='cloth'){
   const suit=o.wear||o.hat
   if(suit&&!tryOn(p,o))return ''
   const pic=o.wear?`<canvas data-w="${o.wear}"></canvas>`:o.hat?`<canvas data-h="${hats.indexOf(o.hat)}"></canvas>`:picture(k)
   const act=button('buy',k,m.mine?'Wear':m.left?'Buy':'Sold out',m.mine||!m.left?0:cost(s,o),!m.mine&&!m.left)
   return `<div class="shop-row" data-shelf="${k}">${pic}<div><b>${o.name||title(k)}</b><small>${o.desc}</small></div>${button('try',k,'Try on',0,false,m.canBuy?'shop-alt':'')}${act}</div>`
  }
  if(o.onlySell&&!m.canSell)return ''
  const packNote=!m.gear?'Pack '+m.have:'',stockNote=!m.sellOnly&&!o.onlySell?'<small>Stock '+m.left+'</small>':''
  return `<div class="shop-row shop-goods" data-shelf="${k}">${picture(k)}<div><b>${o.name||title(k)}${qty>1?' × '+qty:''}</b><small>${o.desc}</small></div><aside>${packNote}${stockNote}</aside>${controls(s,p,o,m)}</div>`
 }
 function draw(restoreFocus=false){
  const s=shop,p=g.p,root=document.querySelector('.shop-list')
  if(!root)return
  const sec=curSec()
  const stamp=JSON.stringify([sec?.id,g.w.shops?.[s.id],p.gold,p.gear,p.issued,p.goods,p.condition,p.angling,p.look,p.closet,Math.floor((g.w.time-80)/2400)])
  if(!restoreFocus&&stamp===latest)return
  const list=s.list.filter(o=>!sec||sec.match(o,p))
  const rows=list.map(o=>shelf(s,p,sec,o)).filter(Boolean)
  const html=rows.join('')||'<p class="shop-empty">Nothing in your pack to sell here.</p>'
  const total=document.querySelector('.shop-tabs .active .shop-total')
  if(total)total.textContent=' · '+rows.length
  const purse=document.querySelector('.shop-money')
  if(purse)purse.textContent=p.gold+' crowns'
  latest=stamp
  const activeEl=document.activeElement,inList=root.contains(activeEl)
  const hadKey=activeEl?.closest?.('.shop-row')?.dataset?.shelf,hadCounter=activeEl?.dataset?.counter
  const rowsBefore=[...root.querySelectorAll('.shop-row')]
  const hadIdx=hadKey?rowsBefore.findIndex(r=>r.dataset.shelf===hadKey):-1
  const saved=lastPos.get(posKey())
  const scroll=restoreFocus?(saved?.scroll??0):root.scrollTop
  root.firstElementChild.innerHTML=html
  if(s.kind==='cloth'){
   paintCards(root,clothesOf(p))
   const pilot=root.querySelector('[data-shelf^="lined."]')
   if(pilot)paintCards(pilot,{...clothesOf(p),second:s.list[0].tint})
  }
  root.scrollTop=scroll
  if(inList||restoreFocus){
   const wantKey=inList?hadKey:saved?.key,wantIdx=inList?hadIdx:(saved?.idx??0)
   let target=null
   if(wantKey&&hadCounter&&inList)target=root.querySelector(`[data-counter="${hadCounter}"][data-key="${CSS.escape(wantKey)}"]:not(:disabled)`)
   if(!target&&wantKey)target=pickRowButton(root.querySelector(`.shop-row[data-shelf="${CSS.escape(wantKey)}"]`))
   if(!target){
    const rows=[...root.querySelectorAll('.shop-row')]
    const base=max(0,min(rows.length-1,wantIdx<0?0:wantIdx))
    for(let d=0;d<rows.length&&!target;d++){
     if(base+d<rows.length)target=pickRowButton(rows[base+d])
     if(!target&&d&&base-d>=0)target=pickRowButton(rows[base-d])
    }
   }
   if(target){
    target.focus({preventScroll:true})
    if(restoreFocus)target.scrollIntoView({block:'nearest'})
    if(pad.on){for(const q of document.querySelectorAll('.pad-at'))if(q!==target)q.classList.remove('pad-at');target.classList.add('pad-at')}
    savePos(root)
   }
  }
 }
 function selectTab(i){
  const root=document.querySelector('.shop-list')
  savePos(root)
  secIdx=(i+secs.length)%secs.length
  const sec=curSec()
  if(sec.counter)clerk=sec.counter
  lastSec.set(shop.id+':'+(shop.kind==='general'?clerk.role:0),sec.id)
  const tabs=document.querySelectorAll('.shop-tabs button')
  tabs.forEach((b,idx)=>{b.classList.toggle('active',idx===secIdx);b.setAttribute('aria-selected',idx===secIdx?'true':'false')})
  latest=''
  draw(true)
 }
 function stepQty(k,dir){
  if(!shop)return false
  const o=shop.list.find(x=>x.k===k);if(!o)return false
  const m=meta(shop,g.p,o,curSec())
  if(m.maxLots<=1)return false
  const next=max(1,min(m.maxLots,m.q+dir))
  if(next===m.q)return false
  const row=document.querySelector(`.shop-list [data-shelf="${CSS.escape(k)}"]`)
  if(!row?.querySelector('.shop-qty'))return false
  qtyMap.set(k,next)
  // Keep focus, scroll and the other shelves in place between repeated presses.
  const updates=document.createElement('template')
  updates.innerHTML=controls(shop,g.p,o,meta(shop,g.p,o,curSec()))
  for(const el of row.querySelectorAll('[data-counter]')){
   const replacement=updates.content.querySelector(`[data-counter="${el.dataset.counter}"]`)
   if(!replacement){latest='';draw();return true}
   el.replaceChildren(...replacement.childNodes)
  }
  row.querySelector('.shop-qty b').textContent=next
  row.querySelector('.shop-less').disabled=next===1
  row.querySelector('.shop-more').disabled=next===m.maxLots
  return true
 }
 function enter(s,c){
  shop=s
  clerk=c
  secs=sections(s)
  const remembered=lastSec.get(s.id+':'+(s.kind==='general'?c.role:0))
  const startId=s.kind==='general'&&c.role===2?'druggist':remembered
  const found=startId?secs.findIndex(x=>x.id===startId):-1
  secIdx=found>=0?found:0
  if(curSec()?.counter)clerk=curSec().counter
  qtyMap.clear()
  lastGlass=''
  page()
  latest=''
  const goods='<div class="shop-list"><div class="shop-shelves"></div></div>'
  const shelves=s.kind==='cloth'?'<div class="shop-fitting"><div class="shop-glass"><b>Mirror</b></div>'+goods+'</div>':goods
  const tabs=secs.length>1?`<nav class="shop-tabs" role="tablist">${secs.map((x,i)=>`<button type="button" role="tab" class="${i===secIdx?'active':''}" aria-selected="${i===secIdx?'true':'false'}" data-sec="${i}">${x.label}<span class="shop-total"></span></button>`).join('')}</nav>`:''
  modal(s.name,`<div class="shop-head"><span class="shop-said">${clerk.keeper.name}</span><b class="shop-money"></b></div>${tabs}${shelves}`,sign[s.kind]+'   ·   '+hours,true)
  const root=document.querySelector('.shop-list')
  // The grid fits its longest description. Measure after fonts and wrapping
  // settle so a price is never stranded below the last visible shelf.
  new ResizeObserver(([entry])=>{
   const rows=entry.target.childElementCount
   if(rows&&entry.contentRect.height)root.style.setProperty('--shelf',entry.contentRect.height/rows+'px')
  }).observe(root.firstElementChild)
  draw(true)
  if(s.kind==='cloth'){
   const firstRow=root.querySelector('.shop-row')?.dataset.shelf
   mirror(firstRow?s.list.find(o=>o.k===firstRow):null)
  }
  const tabBar=document.querySelector('.shop-tabs')
  if(tabBar)tabBar.onclick=e=>{
   const b=e.target.closest('[data-sec]')
   if(b)selectTab(+b.dataset.sec)
  }
  root.addEventListener('focusin',e=>{
   const row=e.target.closest?.('.shop-row');if(!row)return
   savePos(root)
   if(s.kind==='cloth'&&pad.on)mirror(s.list.find(o=>o.k===row.dataset.shelf))
  })
  root.addEventListener('scroll',()=>savePos(root),{passive:true})
  root.onclick=e=>{
   const st=e.target.closest('[data-step]')
   if(st){stepQty(st.dataset.key,+st.dataset.step);return}
   const b=e.target.closest('[data-counter]')
   if(!b||b.disabled)return
   const k=b.dataset.key,op=b.dataset.counter,o=s.list.find(x=>x.k===k)
   if(!o)return
   if(op==='try')return mirror(o)
   if(s.kind==='cloth')mirror(o)
   const m=meta(s,g.p,o,curSec())
   if(op==='sellAll')return tell('sell',k,{all:true},o.role??clerk.role)
   if(op==='sell')return tell('sell',k,{lots:m.sellLots},o.role??clerk.role)
   if(op==='buy')return tell('buy',k,{lots:m.buyLots},o.role??clerk.role)
   tell(op,k,{},o.role??clerk.role)
  }
  tell('hello')
 }
 return {
  event(m){
   const said=m.by+'  ·  “'+m.line+'”'+(m.text?'   '+m.text:'')
   g.sound?.say(m.line,{voice:m.by,by:m.by,rank:3,subtitle:false})
   const label=active()&&document.querySelector('.shop-said')
   if(label)label.textContent=said
   else note(said)
  },
  update(){
   if(!active()||!shop)return
   draw()
   if(shop.kind==='cloth')glass?.render(g.clock)
  },
  rowInfo(k){
   if(!shop||!k)return null
   const o=shop.list.find(x=>x.k===k);if(!o)return null
   return {kind:shop.kind,...meta(shop,g.p,o,curSec())}
  },
  stepQty,
  tryOn(k){const o=shop?.list.find(x=>x.k===k);if(o)mirror(o)},
  sell(k){
   const o=shop?.list.find(x=>x.k===k);if(!o)return false
   const m=meta(shop,g.p,o,curSec());if(!m.canSell)return false
   tell('sell',k,{lots:m.sellLots},o.role??clerk.role);return true
  },
  sellAll(k){
   const o=shop?.list.find(x=>x.k===k);if(!o)return false
   const m=meta(shop,g.p,o,curSec());if(!m.canSell)return false
   tell('sell',k,{all:true},o.role??clerk.role);return true
  },
  offer(){
   const q=g.walker,town=q&&cityShopsAt(q.x,q.z)||g.townAt(),here=shopAt(town,q,1.8)
   if(!here)return
   const {l,s,x,z}=here
   const book=g.w.shops?.[s.id]
   if(book?.until>g.w.time){
    const a=book.alarm
    if(a?.by===g.p.id&&!a.done&&g.w.time-a.at<1.5)return {still:true,text:'<span class="holdup">Keep aiming for the till</span>',go:()=>{}}
    const left=Math.ceil((book.until-g.w.time)/100)
    const text=s.name+'  ·  Closed after a hold-up  ·  '+left+(left===1?' hour':' hours')+' left'
    return {soft:true,text,go:()=>note(text)}
   }
   if(!openShop(g.w,s))return {soft:true,text:s.name+'  ·  Closed  ·  '+hours,go:()=>note('Open '+hours)}
   if(z>=l.d/2)return
   if(g.aim&&isGun(g.p.tool)){
    const target=threatened(here,town,q)
    if(target&&rounds(g.p))return {text:'<span class="holdup">Hold up '+target.keeper.name+'</span>',go:()=>send('shop',{op:'rob',id:s.id})}
    return
   }
   const c=counterAt(s,x,z),yaw=q.yaw-town.yaw+l.a
   let best=.145,hit
   for(const d of s.displays){
    const dx=d.x-x,dz=d.z-z,r=dx*sin(yaw)-dz*cos(yaw)
    if(r<.25||r>6.4)continue
    const delta=hypot(dx*cos(yaw)+dz*sin(yaw),d.y-1.61-r*Math.tan(q.pitch))
    if(delta>=best)continue
    const blocked=s.counters.some(b=>{
     const t=(z-b.z+b.reach)/-dz
     return t>0&&t<1&&Math.abs(x+t*dx-b.x)<.24&&1.61+t*(d.y-1.61)<1.78
    })
    if(blocked)continue
    best=delta
    hit=d
   }
   if(hit){
    const o=s.list.find(o=>o.k===hit.k)
    if(o){
     if(s.kind==='cloth'&&(o.wear||o.hat)){
      if(!tryOn(g.p,o))return
      if(ownsClothes(g.p,o))return {text:'Wear '+o.name,go:()=>send('shop',{op:'buy',k:o.k,id:s.id})}
     }
     const have=o.tackle?ownedTackle(g.p,o.k):stowable(o.k)&&hasGear(g.p,o.k),left=remaining(g.w,s,o),name=(o.name||title(o.k))+(o.qty>1?' × '+o.qty:'')
     const price=cost(s,o)+' crowns'
     if(have||!left)return {text:name+'  ·  '+price+'  ·  '+(have?'Owned':'Sold out'),go:()=>c&&enter(s,c)}
     return {text:'Buy '+name+'  ·  '+price,go:()=>send('shop',{op:'buy',k:o.k,id:s.id})}
    }
   }
   if(c&&s.list.length)return {text:'Trade with '+c.keeper.name,go:()=>enter(s,c)}
  }
 }
}
