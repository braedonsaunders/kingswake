import {dealPrice,original,questions} from '../shared/bargains.js'
import {perk,maxHealth} from '../shared/growth.js'
import {deedAt} from '../shared/lotDeeds.js'
import {prices} from '../shared/keepers.js'
import {lotShopAt} from '../shared/lotShops.js'
import {bankEntries} from './bankBook.js'
import {barKeys,looseMetals,metalCounter,metalPrices} from '../shared/banking.js'
import {crowns,amountOf} from '../shared/purse.js'
import {counterPeople,counterTrade} from './counterPeople.js'
import {workTalk} from '../shared/workTalk.js'
import {keepsakes} from '../shared/trades.js'
import {bundleText} from '../shared/jobs.js'
import {tierOf,tierLabels,powerAt,focusPower} from '../shared/ladder.js'
import {bowRange} from '../shared/combat.js'
import {upgrade,forgePrice,greatCaptain,takesOrders} from '../shared/shops.js'
import {machines} from '../shared/transport.js'
import {gearName,hasGear,stowable} from '../shared/equipment.js'
import {cargoNames,valuables} from '../shared/goods.js'
import {rounds,isGun,guns,powderLesson} from '../shared/arms.js'
import {paintCards} from './wearCards.js'
import {arms} from '../shared/weapons.js'
import {hats} from '../shared/looks.js'
import {armour,isArmour,armourTier,piecePower,wornOf} from '../shared/armour.js'
import {threatened,clothesOf,ownsClothes,tryOn,shopAt,shopDay,openShop,remaining,buyingPrice,counterAt,hours} from '../shared/shops.js'
import {tackle} from './tackle.js'

const {cos,sin,hypot}=Math
const picture=k=>k==='spoon'?tackle[2]:k==='rope'?'<svg viewBox="0 0 64 64">'+[0,1,2,3,4].map(i=>'<ellipse cx="32" cy="'+(42-5*i)+'" rx="24" ry="12" fill="none" stroke="#78441c" stroke-width="6"/><ellipse cx="32" cy="'+(42-5*i)+'" rx="24" ry="12" fill="none" stroke="#e9c187" stroke-width="5" stroke-dasharray="3 1"/>').join('')+'</svg>':k
const ownedTackle=(p,k)=>p.angling?.[k]||k==='spoon'&&perk(p,'ashRod')
const title=k=>k==='axe'?'Hardwood axe':cargoNames[k]?cargoNames[k][0].toUpperCase()+cargoNames[k].slice(1):gearName(k)
const gunAmmo=new Set(['musket','pistol','scatter','bayonet','ammo','gunparts'])
const thrownTraps=new Set(['throwknife','firepot','smokepot','grenade','snare','deadfall','spikes','tripbell'])
function shelf(s,o){
 if(o.section)return o.section
 if(s.kind==='general')return o.role===2?'Druggist':'Provisions'
 if(s.kind==='gun')return gunAmmo.has(o.k)?'Guns & ammo':thrownTraps.has(o.k)?'Thrown & traps':'Blades & bows'
 if(s.kind==='cloth')return o.wear?'Clothes':o.hat?'Hats':'Armour'
 return stowable(o.k)?'Tools':'Materials'
}
const bows={bow:{damage:35,range:bowRange,delay:.64},crossbow:arms.crossbow}
const blades={...arms,sword:{damage:29,reach:2.45,delay:.57},steel:{damage:46,reach:2.45,delay:.57}}
function stats(p,k,tier){
 const row=(name,value,compare,unit='',lower=false)=>({name,value,compare,unit,lower})
 if(isArmour(k)){
  const old=wornOf(p,armour[k].at),a=piecePower(k,tier||1),b=old?piecePower(old,armourTier(p,old)):{}
  if(k==='cloak')return [row('Will',a.will,b.will||0),row('Spell bonus',Math.round(100*a.power),Math.round(100*(b.power||0)),'%')]
  if(a.breath)return [row('Block cost',Math.round(100*a.breath),Math.round(100*b.breath),'%',true),row('Weight',a.weight,b.weight,'',true)]
  return [a.guard!=null&&row('Blade protection',a.guard,b.guard,'%'),a.shot!=null&&row('Shot protection',a.shot,b.shot,'%'),a.warm!=null&&row('Warmth',a.warm,b.warm),row('Weight',a.weight,b.weight,'',true)].filter(Boolean)
 }
 if(k==='wand'||k==='staff'){
  const a=focusPower({gear:{[k]:tier},tool:k}),b=focusPower(p)
  return [row('Spell power',Math.round(100*a.power),Math.round(100*b.power),'%'),row('Will cost',Math.round(100*a.thrift),Math.round(100*b.thrift),'%',true)]
 }
 const table=guns[k]?guns:bows[k]?bows:blades,a=table[k]
 if(!a)return
 const held=p.tool==='sword'&&p.gear.steel?'steel':p.tool
 const other=table[held]?held:hasGear(p,k)?k:Object.keys(table).find(t=>hasGear(p,t)),b=table[other]||{}
 const power=v=>v.damage*(v.pellets||1)
 return [row('Damage',Math.round(power(a)*powerAt(tier||1)),b.damage&&Math.round(power(b)*powerAt(tierOf(p,other)))),row('Range',a.range||a.reach,b.range||b.reach,' m'),a.reload?row(a.each?'Reload per round':'Reload',a.reload,b.reload,' s',true):row('Recovery',a.delay,b.delay,' s',true)]
}
const questionArt={askRoad:'lantern',askVillage:'trailbread',askRuin:'pick',askCamp:'pistol',askFire:'peasoup',askRemedy:'yarrow',oldRoutes:'coinPouch'}
function stock(g,s,o){
 if(o.chart||o.goods||o.horse||o.heal)return {id:o.k,name:o.name,art:o.heal?'tonic':o.chart?'compass':o.horse?'horse':'food',price:dealPrice(g.p,s,o),limit:1,
  stock:remaining(g.w,s,o),disabled:o.heal?(!g.w.province.jobs?.changes?.['deux-boot']?'Leaking':g.p.hp>=maxHealth(g.p)?'Healthy':''):o.chart&&g.w.salvage?.[o.chart.id]?'Recovered':'',
  actions:{buy:o.heal?'Bathe':o.chart?'Mark':'Buy'},text:o.desc||bundleText(o.goods)}
 const p=g.p,k=o.k,suit=o.wear||o.hat,wear=suit||isArmour(k),fit=wear&&tryOn(p,o)
 if(wear&&!fit)return
 const gear=wear||stowable(k)||o.tackle
 const have=gear?Number(!!(suit?ownsClothes(p,o):o.tackle?ownedTackle(p,k):hasGear(p,k)&&!upgrade(p,o)&&!(k==='axe'&&!p.gear.axe))):p.goods[k]||0
 const mine=gear&&have,locked=isGun(k)&&!mine&&!g.w.workshop.blackPowder,repair=mine&&!wear&&p.condition?.[k]<100
 const look=fit&&{...fit,gear:{...p.gear,[k]:o.tier||p.gear[k]||1},tool:'hands',name:p.name,id:p.id}
 const art=o.wear?`<canvas data-w="${o.wear}"></canvas>`:o.hat?`<canvas data-h="${hats.indexOf(o.hat)}"></canvas>`:picture(k)
 return {id:k,tier:o.tier,grade:o.tier?tierLabels[o.tier]:undefined,name:o.name||title(k),art,lot:o.qty||1,have,role:o.role,onlySell:o.onlySell,repair,
  price:repair?3:mine||o.onlySell?undefined:dealPrice(g.p,s,o),sell:gear?undefined:buyingPrice(s,o),limit:gear?1:undefined,
  stock:mine||o.onlySell?undefined:remaining(g.w,s,o),disabled:mine&&!wear&&!repair?'Owned':locked?'Narrow Port':'',
  actions:{buy:repair?'Repair':mine&&wear?'Wear':'Buy'},stats:stats(p,k,o.tier),text:locked?powderLesson:o.desc,
  model:!suit&&!o.tackle&&(isGun(k)||arms[k]||isArmour(k)||['bow','steel','sword'].includes(k))?k:null,fit:fit?{kind:'me',player:look}:null}
}
// The same offer belongs on the shelf and in the player's sell list.
// Banks buy loose metal outright, but the assayer has to weigh each bar.
function metalEntries(groups,s,p,w){
 const here=metalCounter(s),scale=w.shops?.[s.id]?.scale,held=scale?.until>w.time
 const descriptions={
  goldOre:'Smelt three loads into one gold bar at a bellows furnace. Bring two pieces of wood.',
  silverOre:'Smelt two loads into one silver bar at a bellows furnace. Bring one piece of wood.',
  goldPiece:'The cutter went out of circulation years ago. A bank still honours the stamp.',
  silverPiece:'Old anchor money. Keep it in the pack until you find a good price.'
 }
 const entries=keys=>keys.filter(k=>s.bank||p.goods[k]).map(k=>{
  const prices=metalPrices(k),rate=amountOf(prices[here]),have=p.goods[k]||0,bar=barKeys.includes(k)
  const stats=Object.entries(prices).map(([name,n])=>({name:(name==='Fence'?'Ashen Spit fence':name)+(name===here?' · here':''),value:crowns(amountOf(n),true)}))
  const item={id:k,art:k,name:title(k),model:valuables[k]?k:null,have,stats,badge:crowns(rate,true),grade:'Price per '+(bar?'bar':valuables[k]?'coin':'load')}
  if(!bar||!s.bank)return {...item,operation:bar?'sellBar':'sellMetal',limit:bar?1:have,want:bar?1:have,
   payout:rate,sell:rate,actions:{buy:'Sell'},disabled:have?'':'None in pack',
   text:descriptions[k]||'Banks pay full weight at High-Anchor, Narrow Port and Sturgeon’s Gate.'}
  const weighed=held&&scale.by===p.id&&scale.k===k
  return {...item,operation:weighed?'redeem':'weigh',quoteId:weighed?scale.id:null,
   limit:1,grade:valuables[k].weight+' lb',actions:{buy:(weighed?'Redeem':'Weigh')+' · '+crowns(rate),sell:false},
   disabled:!have?'Bring a bar in your pack':held&&scale.by!==p.id?'Scale in use':'',
   text:weighed?'The scale is level. Redeem one bar or take it away.':'Set one bar on the scale. You keep it until you accept the payment.'}
 })
 if(s.bank){
  groups.set('Weigh & redeem',entries(barKeys))
  groups.set('Ore & old coin',entries(looseMetals))
 }else{
  const items=entries([...barKeys,...looseMetals])
  if(items.length)groups.set(here==='Fence'?'Fence':'Precious metals',items)
 }
}
export function makeShops(g,{send,note}){
 let shop,keeper,line
 const beds=price=>['morning','dusk'].map(till=>({
  id:'lodging.'+till,till,art:'<svg viewBox="0 0 96 72" fill="#78441c" stroke="#edc386" stroke-width="2"><path d="M9 19h7v24h64V30h7v32h-7V51H16v11H9z"/><path fill="#f5e3ba" d="M17 42v-9q6-6 23 0v9z"/><path fill="#345c5e" d="M34 42v-9q12-7 45-1v10z"/></svg>',limit:1,price,badge:price?'':'By deed',
  name:'Sleep until '+till,actions:{buy:'Rest'},text:'Recover your health. Time passes when everyone has turned in.'
 }))
 function lodging(id,i){
  g.counter.close()
  send('inn',{op:i.till?'lodging':'deed',id,till:i.till,price:i.price})
 }
 function homeOffer(q){
  const h=deedAt(g.shore,q)
  if(!h)return
  const owner=g.w.deeds?.[h.id]?.owner
  if(owner!=null&&owner!==g.p.id)return
  const mine=owner===g.p.id
  return {text:mine?'Rest in your room':'Read the lodging deed',go:()=>g.counter.open({
   title:h.name,keeper:mine?'Your room':'Lodging deed',purse:g.p.gold,
   sections:[{name:mine?'Rest':'Terms',items:mine?beds():[{
    id:'deed',name:'A permanent room',price:h.price,art:'ink',limit:1,actions:{buy:'Sign and pay'},
    text:'One payment secures a bed here for good. The family stays and the door goes on your map.'
   }]}],on:{buy:i=>lodging(h.id,i)}
  })}
 }
 function chat(s,c){
  if(s.lot){
   g.counter.close()
   if(!g.people.talkTo(c.key))note('Come closer to '+c.keeper.name+'.')
   return
  }
  const d=g.townAt()
  if(!d||!d.shops.some(l=>l.shop===s))return
  const name=c.keeper.name
  const {nodes,choices}=workTalk(g,counterPeople(d,c),name,d.port.id,counterTrade(s,c))
  const back={say:s.bank?'Back to the scale.':'Let me see your stock.',trade:true}
  for(const page of Object.values(nodes))page.choices.push(back)
  nodes.first={text:c.keeper.lines[0],choices:[...choices,back]}
  g.converse({id:d.port.id,name:d.port.name},{id:s.id,talk:{name,voice:name,nodes},
   pick(option){if(option.trade){enter(s,c,true);return true}}
  },'first')
 }
 function enter(s,c,returning=false){
  shop=s;keeper=c.keeper.name;line=''
  let pledge
  const tell=(op,i,extra)=>send('shop',{op,k:i?.key||i?.id,role:i?.role??c.role,id:s.id,...extra})
  const on={buy(i,lots){
   if(i.till)return lodging(s.lot,i)
   if(i.operation==='donate'&&(pledge?.id!==i.id||pledge.lots!==lots)){
    pledge={id:i.id,lots}
    line='Pledge '+(i.formatQty?crowns(amountOf(lots)):valuables[i.key].name)+' permanently? Press again to confirm.'
    return
   }
   if(pledge)line=''
   pledge=null
   tell(i.operation||(i.gift?'gift':i.repair?'repair':'buy'),i,{lots,quote:i.quoteId,venture:i.venture})
  }}
  if(!s.bank)on.sell=(i,lots,all)=>tell(i.operation||'sell',i,{lots,all})
  const paint=root=>{
   const look=clothesOf(g.p)
   paintCards(root,look)
   for(const pilot of root.querySelectorAll('[data-item^="lined."]')){
    const o=s.list.find(o=>o.k===pilot.dataset.item)
    if(o)paintCards(pilot,{...look,second:o.tint})
   }
  }
  g.counter.open(()=>{
   const groups=new Map()
   if(s.inn)groups.set('Rooms',beds(prices.bed))
   for(const o of s.list){
    const item=stock(g,s,o)
    if(!item)continue
    const key=shelf(s,o)
    if(!groups.has(key))groups.set(key,[])
    const full=item.price&&!item.repair&&original(g.p,s,o)
    if(full)item.text='Before bargaining · '+crowns(full)+'.'+(item.text?' '+item.text:'')
    groups.get(key).push(item)
    if(item.repair&&perk(g.p,'fairMending'))groups.get(key).push({
     id:'mend.'+o.k,key:o.k,role:o.role,art:item.art,name:'Mend '+item.name,operation:'repairCloth',
     badge:'1 cloth',limit:1,actions:{buy:'Mend'},disabled:g.p.goods.cloth?'':'Need cloth'
    })
   }
   if(takesOrders(s))groups.set('Dwarven forge',[{
    id:'wagon',role:1,name:machines.wagon.name,price:forgePrice,limit:1,actions:{buy:'Order'},
    art:'<svg viewBox="0 0 100 72" fill="#93603a" stroke="#ebc882" stroke-width="3"><path d="M8 39h84v11H8zM12 39V23h10V10l-3-6h16l-3 6v13h6v16M48 39V20h6v19m8 0V27h24V17h5v22"/><g fill="#332621"><circle cx="25" cy="51" r="14"/><circle cx="75" cy="51" r="14"/></g><path d="M25 38v26M12 51h26m37-13v26M62 51h26"/></svg>',
    text:'Four seats and an iron chest. Fired with coal and steered by a tiller. Collect it on the road outside the gate.',
    disabled:greatCaptain(g.p)?'':'Requires a fifth-tier ship'
   }])
   if(metalCounter(s))metalEntries(groups,s,g.p,g.w)
   if(s.kind!=='bank'&&!g.p.pouchGifts?.[s.id+c.role]){
    const gifts=Object.entries(valuables).filter(([k,v])=>v.trust&&g.p.goods[k]).map(([k,v])=>({
     id:k,name:title(k),gift:true,art:k,role:c.role,limit:1,badge:v.silver+' silver',actions:{buy:'Give sealed',sell:false},
     text:'Give '+c.keeper.name+' the unopened pouch. Earn '+v.trust+' standing with their people, once per keeper.'
    }))
    if(gifts.length)groups.set('Gifts',gifts)
   }
   if(!s.bank&&perk(g.p,'askRoad')){
    const items=Object.entries(questions).filter(([id])=>perk(g.p,id)).map(([id,name])=>({
     id,name,operation:'ask',art:questionArt[id],limit:1,badge:'Ask',actions:{buy:'Ask'}
    }))
    groups.set('Ask the keeper',items)
   }
   const note=s.bank?bankEntries(groups,s,g.p,g.w):''
   const sections=[...groups].map(([name,items])=>({name,items}))
   const controls=[{label:'Talk to '+c.keeper.name,key:'View',code:'KeyT',run:()=>chat(s,c)}]
   return {title:s.name,keeper,controls,line,hours,note,purse:g.p.gold,sections,section:s.kind==='general'&&c.role===2?2:0,paint:s.kind==='cloth'?paint:null,on}
  })
  if(!returning)tell('hello')
 }
 return {
  event(m){
   if(m.directions){
    if(g.counter.active&&shop?.id===m.id)line=m.directions
    else note(m.directions)
    return
   }
   const said='“'+m.line+'”'+(m.text?'   '+m.text:'')
   const c=shop?.id===m.id&&shop.counters.find(x=>x.keeper.name===m.by)
   g.sound?.say(m.line,{voice:!shop?.lot&&m.line===c?.keeper.lines[0]?m.by:c?.keeper.voice||m.by,by:m.by,sex:c?.keeper?.sex,place:m.id?.split('.')[0],rank:3,subtitle:false})
   if(g.counter.active&&shop?.id===m.id){
    keeper=m.by
    const last=keepsakes(g.w,shop).at(-1)
    line=said+(last?.end?'   ·   On the top shelf — '+last.end:'')
   }
   else note(m.by+'  ·  '+said)
  },
  offer(){
   const q=g.walker,town=q&&g.townAt(),here=shopAt(town,q,1.8)||lotShopAt(g.shore,q,1.8)
   if(!here)return homeOffer(q)
   const {l,s,x,z}=here
   const book=g.w.shops?.[s.id]
   if(book?.until>g.w.time){
    const a=book.alarm
    if(a?.by===g.p.id&&!a.done&&g.w.time-a.at<1.5)return {still:true,text:'<span class="holdup">Keep aiming for the till</span>',go:()=>{}}
    const left=Math.ceil((book.until-g.w.time)/100)
    const text=s.name+(book.fireUntil===book.until?'  ·  Under repair':'  ·  Closed after a hold-up')+'  ·  '+left+(left===1?' hour':' hours')+' left'
    return {soft:true,text,go:()=>note(text)}
   }
   if(!openShop(g.w,s)&&s.lot&&!s.stall&&counterAt(s,x,z)&&Math.abs(q.y-l.y)<=.8){
    if(s.inn)return {text:'Sign the night book',go:()=>g.counter.open({
     title:s.name,keeper:'Night book',line:'Leave the money for your bed in the box.',purse:g.p.gold,
     sections:[{name:'Rooms',items:beds(prices.bed)}],on:{buy:i=>lodging(s.lot,i)}
    })}
    const empty=book?.raided===shopDay(g.w.time)||book?.gold===0
    if(empty)return {soft:true,text:'Empty drawer  ·  '+hours,go:()=>note('Open '+hours)}
    return {text:'Inspect the change drawer',go:()=>g.counter.open({
     title:s.name,keeper:'Closed',line:'A loose latch. Anyone who sees you can call the watch.',
     sections:[{name:'Change drawer',items:[{id:'pilfer',art:'gold',name:'Loose silver',limit:1,
      text:'Stealing from the till is burglary. Close this page to leave the money.',actions:{buy:'Steal change'}}]}],
     on:{buy(){g.counter.close();send('shop',{op:'pilfer',id:s.id})}}
    })}
   }
   if(!openShop(g.w,s))return {soft:true,text:s.name+'  ·  Closed  ·  '+hours,go:()=>note('Open '+hours)}
   if(z>=l.d/2)return
   if(s.bank)return counterAt(s,x,z)?{text:'Weigh a bar · '+s.name,go:()=>enter(s,s.counters[0])}:undefined
   if(g.aim&&isGun(g.p.tool)){
    const target=threatened(here,town,q)
    if(target&&rounds(g.p))return {text:'<span class="holdup">Hold up '+target.keeper.name+'</span>',go:()=>send('shop',{op:'rob',id:s.id})}
    return
   }
   const c=counterAt(s,x,z),yaw=q.yaw-(s.lot?0:town.yaw)+l.a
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
     const have=o.tackle?ownedTackle(g.p,o.k):stowable(o.k)&&hasGear(g.p,o.k)&&!upgrade(g.p,o),left=remaining(g.w,s,o),name=(o.tier?tierLabels[o.tier]+' ':'')+(o.name||title(o.k))+(o.qty>1?' × '+o.qty:'')
     const price=crowns(dealPrice(g.p,s,o))
     if(have||!left)return {text:name+'  ·  '+price+'  ·  '+(have?'Owned':'Sold out'),go:()=>c&&enter(s,c)}
     return {text:'Buy '+name+'  ·  '+price,go:()=>send('shop',{op:'buy',k:o.k,id:s.id})}
    }
   }
   if(c&&s.list.length)return {text:'Trade with '+c.keeper.name,go:()=>enter(s,c)}
  }
 }
}
