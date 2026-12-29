import './shopBook.css'
import {gearName,hasGear,stowable} from '../shared/equipment.js'
import {cargoNames} from '../shared/goods.js'
import {rounds,isGun} from '../shared/arms.js'
import {paintCards} from './wearCards.js'
import {turntable} from './pack.js'
import {hats} from '../shared/looks.js'
import {isArmour} from '../shared/armour.js'
import {threatened,clothesOf,ownsClothes,tryOn,shopAt,openShop,sign,cost,remaining,buyingPrice,counterAt,hours} from '../shared/shops.js'
import {tackle} from './anglingUI.js'
import {icon} from './icons.js'

const {cos,sin,hypot}=Math
const picture=k=>k==='spoon'?tackle[2]:k==='rope'?'<svg viewBox="0 0 64 64">'+[0,1,2,3,4].map(i=>'<ellipse cx="32" cy="'+(42-5*i)+'" rx="24" ry="12" fill="none" stroke="#78441c" stroke-width="6"/><ellipse cx="32" cy="'+(42-5*i)+'" rx="24" ry="12" fill="none" stroke="#e9c187" stroke-width="5" stroke-dasharray="3 1"/>').join('')+'</svg>':`<img src="/art/gear/${k}.webp" alt="">`
const ownedTackle=(p,k)=>p.angling?.[k]||k==='spoon'&&p.angling?.xp>=12
const title=k=>k==='axe'?'Hardwood axe':cargoNames[k]?cargoNames[k][0].toUpperCase()+cargoNames[k].slice(1):gearName(k)
export function makeShops(g,{send,modal,note,page,active}){
 let shop,clerk,latest='',glass
 function mirror(o){
  const host=document.querySelector('.shop-glass')
  if(!host)return
  const p=g.p,fit=o&&tryOn(p,o)
  if(o&&!fit)return
  const model={...p,...fit,gear:{...p.gear},tool:'hands',aim:false,guard:false}
  if(o&&isArmour(o.k))model.gear[o.k]||=1
  const shield=o&&['targe','heater'].includes(o.k)
  glass??=turntable()
  glass.attach(host,shield?o.k:'me',model.gear,model,true)
  host.querySelector('b').textContent=o?o.name||title(o.k):'Mirror'
  glass.render(g.clock)
 }
 const tell=(op,k,role=clerk.role)=>send('shop',{op,k,role,id:shop.id})
 const button=(op,k,label,gold,disabled)=>`<button data-counter="${op}" data-key="${k}" ${disabled?'disabled':''}>${label}${gold?' <b>'+gold+'</b>'+icon('gold'):''}</button>`
 function draw(){
  const s=shop,p=g.p,root=document.querySelector('.shop-list')
  if(!root)return
  const stamp=JSON.stringify([g.w.shops?.[s.id],p.gold,p.gear,p.issued,p.goods,p.condition,p.angling,p.look,p.closet,Math.floor((g.w.time-80)/2400)])
  if(stamp===latest)return
  const list=clerk.role===2?[...s.list].sort((a,b)=>b.role-a.role):s.list
  const html=list.map(o=>{
   const {k,qty=1}=o
   if(s.kind==='cloth'){
    const suit=o.wear||o.hat
    if(suit&&!tryOn(p,o))return ''
    const mine=suit?ownsClothes(p,o):hasGear(p,k),left=remaining(g.w,s,o)
    const pic=o.wear?`<canvas data-w="${o.wear}"></canvas>`:o.hat?`<canvas data-h="${hats.indexOf(o.hat)}"></canvas>`:picture(k)
    const act=button('buy',k,mine?'Wear':left?'Buy':'Sold out',mine||!left?0:cost(s,o),!mine&&!left)
    return `<div class="shop-row" data-shelf="${k}">${pic}<div><b>${o.name||title(k)}</b><small>${o.desc}</small></div>${button('try',k,'Try on')}${act}</div>`
   }
   const gear=stowable(k)||o.tackle,have=o.tackle?ownedTackle(p,k):gear?hasGear(p,k)&&!(k==='axe'&&!p.gear.axe):p.goods[k]||0
   const left=remaining(g.w,s,o),owned=gear&&have
   if(o.onlySell&&have<qty)return ''
   const buy=owned&&p.condition?.[k]<100?button('repair',k,'Repair',3):owned?button('buy',k,'Owned',0,true):o.onlySell?'':button('buy',k,left?'Buy':'Sold out',left?cost(s,o):0,!left)
   const sell=!gear&&have>=qty?button('sell',k,'Sell',buyingPrice(s,o)):''
   return `<div class="shop-row" data-shelf="${k}">${picture(k)}<div><b>${o.name||title(k)}${qty>1?' × '+qty:''}</b><small>${o.desc}</small></div><aside>${!gear?'Pack '+have:''}${!o.onlySell?'<small>Stock '+left+'</small>':''}</aside>${sell+buy}</div>`
  }).join('')
  const purse=document.querySelector('.shop-money')
  purse.textContent=p.gold+' crowns'
  latest=stamp
  const scroll=root.scrollTop,focus=document.activeElement?.dataset
  root.innerHTML=html
  if(s.kind==='cloth'){
   paintCards(root,clothesOf(p))
   const pilot=root.querySelector('[data-shelf^="lined."]')
   if(pilot)paintCards(pilot,{...clothesOf(p),second:s.list[0].tint})
  }
  root.scrollTop=scroll
  if(focus?.counter)root.querySelector(`[data-counter="${focus.counter}"][data-key="${focus.key}"]`)?.focus({preventScroll:true})
 }
 function enter(s,c){
  shop=s
  clerk=c
  page()
  latest=''
  const goods='<div class="shop-list"></div>'
  const shelves=s.kind==='cloth'?'<div class="shop-fitting"><div class="shop-glass"><b>Mirror</b></div>'+goods+'</div>':goods
  modal(s.name,`<div class="shop-head"><span class="shop-said">${c.keeper.name}</span><b class="shop-money"></b></div>${shelves}`,sign[s.kind]+'   ·   '+hours,true)
  draw()
  const root=document.querySelector('.shop-list')
  if(s.kind==='cloth')mirror()
  if(s.kind==='general'){
   const tabs=document.createElement('nav')
   tabs.className='shop-tabs'
   for(const k of s.counters){
    const b=document.createElement('button')
    b.textContent=(k.role===2?'Druggist':'Provisions')+' · '+k.keeper.name
    b.onclick=()=>enter(s,k)
    tabs.append(b)
   }
   root.before(tabs)
  }
  root.onclick=e=>{
   const b=e.target.closest('[data-counter]')
   if(!b)return
   if(b.dataset.counter==='try')return mirror(s.list.find(o=>o.k===b.dataset.key))
   if(s.kind==='cloth')mirror(s.list.find(o=>o.k===b.dataset.key))
   tell(b.dataset.counter,b.dataset.key)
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
  offer(){
   const town=g.townAt(),q=g.walker,here=shopAt(town,q,1.8)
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
