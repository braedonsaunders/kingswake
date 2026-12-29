import './shopBook.css'
import {gearName,hasGear,stowable} from '../shared/equipment.js'
import {cargoNames} from '../shared/goods.js'
import {shopAt,openShop,sign,cost,remaining,buyingPrice,counterAt,hours} from '../shared/shops.js'
import {icon} from './icons.js'

const {cos,sin,abs,hypot}=Math
const title=k=>k==='axe'?'Hardwood axe':cargoNames[k]?cargoNames[k][0].toUpperCase()+cargoNames[k].slice(1):gearName(k)
export function makeShops(g,{send,modal,note,page,active}){
 let shop,clerk,latest=''
 const tell=(op,k,role=clerk.role)=>send('shop',{op,k,role,id:shop.id})
 const button=(op,k,label,gold,disabled)=>`<button data-counter="${op}" data-key="${k}" ${disabled?'disabled':''}>${label}${gold?' <b>'+gold+'</b>'+icon('gold'):''}</button>`
 function draw(){
  const s=shop,p=g.p,root=document.querySelector('.shop-list')
  if(!root)return
  const html=s.list.map(o=>{
   const {k,qty=1}=o,gear=stowable(k),have=gear?hasGear(p,k)&&!(k==='axe'&&!p.gear.axe):p.goods[k]||0
   const left=remaining(g.w,s,o),owned=gear&&have
   if(o.onlySell&&!have)return ''
   const buy=owned&&p.condition?.[k]<100?button('repair',k,'Repair',3):owned?button('buy',k,'Owned',0,true):o.onlySell?'':button('buy',k,left?'Buy':'Sold out',left?cost(s,o):0,!left)
   const sell=!gear&&have>=qty?button('sell',k,'Sell',buyingPrice(s,o)):''
   return `<div class="shop-row" data-shelf="${k}"><img src="/art/gear/${k}.webp" alt=""><div><b>${title(k)}${qty>1?' × '+qty:''}</b><small>${o.desc}</small></div><aside>${!gear?'Pack '+have:''}${!o.onlySell?'<small>Stock '+left+'</small>':''}</aside>${sell+buy}</div>`
  }).join('')
  const purse=document.querySelector('.shop-money')
  purse.textContent=p.gold+' crowns'
  if(html===latest)return
  latest=html
  const scroll=root.scrollTop
  root.innerHTML=html
  root.scrollTop=scroll
 }
 function enter(s,c){
  shop=s
  clerk=c
  page()
  latest=''
  modal(s.name,`<div class="shop-head"><span class="shop-said">${c.keeper.name}</span><b class="shop-money"></b></div><div class="shop-list"></div>`,sign[s.kind]+'   ·   '+hours,true)
  draw()
  const root=document.querySelector('.shop-list')
  root.onclick=e=>{
   const b=e.target.closest('[data-counter]')
   if(b)tell(b.dataset.counter,b.dataset.key)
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
  update(){if(active()&&shop)draw()},
  offer(){
   const town=g.townAt(),q=g.walker,here=shopAt(town,q,1.8)
   if(!here)return
   const {l,s,x,z}=here
   if(!openShop(g.w,s))return {soft:true,text:s.name+'  ·  Closed  ·  '+hours,go:()=>note('Open '+hours)}
   if(z>=l.d/2)return
   const c=counterAt(s,x,z),yaw=q.yaw-town.yaw+l.a
   let best=.145,hit
   for(const d of s.displays){
    const dx=d.x-x,dz=d.z-z,r=dx*sin(yaw)-dz*cos(yaw)
    if(r<.25||r>6.4)continue
    const delta=hypot(dx*cos(yaw)+dz*sin(yaw),d.y-1.61-r*Math.tan(q.pitch))
    if(delta<best){best=delta;hit=d}
   }
   if(hit){
    const o=s.list.find(o=>o.k===hit.k)
    if(o){
     const have=stowable(o.k)&&hasGear(g.p,o.k),left=remaining(g.w,s,o),name=title(o.k)+(o.qty>1?' × '+o.qty:'')
     const price=cost(s,o)+' crowns'
     if(have||!left)return {text:name+'  ·  '+price+'  ·  '+(have?'Owned':'Sold out'),go:()=>c&&enter(s,c)}
     return {text:'Buy '+name+'  ·  '+price,go:()=>send('shop',{op:'buy',k:o.k,id:s.id})}
    }
   }
   if(c&&s.list.length)return {text:'Trade with '+c.keeper.name,go:()=>enter(s,c)}
  }
 }
}
