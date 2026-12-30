import {rationsLeft} from './townSteps.js'
import {batch,localError,resourcesAt,specialists,locked} from '../shared/industry.js'
// The trading pages of the town book: where each barge goes and what it
// carries, what the market stall asks and pays, what a yard makes, and the
// counter a visitor finds at the stall.
import './routeBook.css'
import {wares,wareKeys,pays,costs,about,role,news} from '../shared/market.js'
import {roomFor,storesOf,manages} from '../shared/stores.js'
import {keepOf} from '../shared/townLife.js'
import {reach,layOfLand,holdAt,isKind} from '../shared/holds.js'
import {load,parcel,packed,berths,townId,isTown,townOf,sendable,fetchable,purseLeft,spare,routeError,loadOf,reckon,bounds,priceOf,asksFor,givesFor,forSale,wantedNow,makes,makeError,madeAt} from '../shared/routes.js'
import {bySleigh} from '../shared/layUp.js'
import {runs,whereBarge,farthest,pace,stay} from '../shared/barges.js'
import {holdHere,cargoNames} from '../shared/goods.js'
import {icon} from './icons.js'
import {purseLine,dealButton,spaceFor} from './marketBook.js'
const {max,min,round,floor,hypot,atan2,PI}=Math
const safe=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const word=k=>wares[k]?.name.toLowerCase()??cargoNames[k]
const crowns=n=>`${n} ${n===1?'crown':'crowns'}`
const mins=s=>{const n=max(1,round(s/60));return n===1?'1 minute':n+' minutes'}
const b_=(k,text,cls='',extra='')=>`<button class="hb-b ${cls}" data-hb="${k}" ${extra}>${text}</button>`
const winds=['north','north-east','east','south-east','south','south-west','west','north-west']
const bearing=(a,b)=>winds[(round(atan2(b.x-a.x,a.z-b.z)/(PI/4))+8)%8]
// One press moves to the next of these, so nobody has to press forty times.
const shares=[.3,.4,.5,.6,.7,.8,.9,1,1.1,1.25,1.5,1.75,2,2.5,3,4]
export const rungs=k=>{const [low,high]=bounds(k);return [...new Set(shares.map(f=>max(low,min(high,round(wares[k].base*f)))))]}
const amounts=[0,10,20,40,60,100,150,200,300,400,600,800,1000,1500,2000,3000,5000]
const above=(l,n)=>l.find(r=>r>n),below=(l,n)=>l.findLast(r=>r<n)

export function makeRouteBook({g,send,chart}){
 let picked=0,draft=null
 const lays=new Map()
 const holds=()=>g.w.province.holds||[]
 const detail=h=>({folk:[],lines:{},...g.hearths?.[h.id],stock:h.stock})
 // The rules read a town's store and people in one place, as the server keeps them.
 const lake=()=>({...g.w,province:{...g.w.province,hearths:Object.fromEntries(holds().map(h=>[h.id,detail(h)]))}})
 const shared=(h,t)=>h.owner===t.owner||manages(t,[g.p,...g.players].find(p=>p.id===h.owner))

 // ---- Routes ----------------------------------------------------------------
 const planOf=l=>{const q=l?.next||l;return q?.to?{to:q.to,send:q.send,bring:q.bring}:{to:'',send:'best',bring:'gold'}}
 const placeName=(w,to)=>isTown(to)?townOf(w.province,to)?.name||'a town that is gone':chart().ports.find(p=>p.id===to)?.name||''
 // What one trip would come to, at today's prices and with what is in the store now.
 function trip(w,h,d,plan){
  const folk=d.folk.length
  if(!isTown(plan.to)){const r=reckon(w,d,plan,folk);return {...r,k:r.n?r.k:null}}
  const t=townOf(w.province,plan.to),o=w.province.hearths[t.id],free=shared(h,t),room=k=>roomFor(k,storesOf(w.province,t))-o.stock[k]
  const k=loadOf(w,d,{...plan,free},folk),have=k?packed(k,spare(d,k,folk)):0
  const n=max(0,floor(min(have,free?room(k):have&&wantedNow(o,k,room(k))))),got=free||!n?0:givesFor(o,k,n)||0
  if(!wares[plan.bring])return {k:n?k:null,n,got,back:0,cost:0,gold:got,free}
  const {sell}=priceOf(o,plan.bring),most=min(load-(have-n),free?spare(o,plan.bring,o.folk.length):forSale(o,plan.bring,o.folk.length))
  const back=max(0,floor(free?most:min(most,sell?(got+max(0,d.stock.gold-purseLeft))*100/sell:0))),cost=free||!back?0:asksFor(o,plan.bring,back)
  return {k:n?k:null,n,got,back,cost,gold:got-cost,free}
 }
 function status(d,b,l){
  const crew=d.folk.filter(q=>q.j===b.id)
  if(!crew.length)return ['warn','Nobody to sail it']
  if(!l?.to)return ['warn','No route yet']
  const w=lake(),to=placeName(w,l.to),q=whereBarge(l,g.w.time,{}),with_=s=>s?' with '+(s.k==='folk'?s.n+(s.n===1?' new neighbour':' new neighbours'):s.n+' '+word(s.k)):''
  if(q.leg==='home')return ['',l.load?`Loading for ${to}: ${l.load.n} of ${load} ${word(l.load.k)}`:l.send==='none'||spareFor(w,d,l)?'Getting ready for '+to:'Waiting for something to load for '+to]
  const how=bySleigh(g.shore,l,g.w.time)?' by sleigh':''
  return ['',(q.leg==='out'?'On the way to '+to+how+with_(l.load):q.leg==='there'?'Unloading at '+to:'Coming home from '+to+how+with_(l.got||l.load))+'. Home in '+mins(q.left)]
 }
 const spareFor=(w,d,l)=>{const k=loadOf(w,d,l,d.folk.length);return !!k&&spare(d,k,d.folk.length)>=parcel(k)}
 function routes(h,_,t){
  const w=lake(),d=w.province.hearths[h.id],lands=t.done.filter(b=>b.kind==='wharf');if(!lands.length)return ''
  const b=lands.find(b=>b.id===picked)||lands[0],line=d.lines[b.id];picked=b.id
  if(draft?.b!==b.id)draft=null
  const now=planOf(line),plan=draft||now,far=p=>hypot(p.x-b.x,p.z-b.z),most=berths(h.grade)
  const card=o=>{const l=d.lines[o.id],[tone,text]=status(d,o,l);return `<button class="rt-boat ${o===b?'on':''}" data-hb="route/pick/${o.id}" aria-pressed="${o===b}"><strong>${safe(l?.name||'Barge')}</strong><small class="${tone}">${safe(text)}</small>${lands.length>1?`<small>Landing ${round(hypot(o.x-h.x,o.z-h.z))} m ${bearing(h,o)} of the fire</small>`:''}</button>`}
  // Where to. The crowns are for this very load, so the harbours can be compared.
  const ports=chart().ports.filter(p=>far(p)<farthest).sort((a,z)=>far(a)-far(z)).map(p=>({to:p.id,p,name:p.name}))
  const towns=holds().filter(o=>o!==h&&far(o)<farthest).map(o=>{const to=townId(o);return {to,p:o,name:o.name,town:o,free:shared(h,o),why:routeError(w.province,h,{to,send:'best',bring:'gold'},t=>shared(h,t))}}).filter(o=>!o.why||o.free).sort((a,z)=>far(a.p)-far(z.p))
  const kitchens=new Set()
  for(const b of w.province.builds)if(b.done&&isKind(b,'kitchen'))kitchens.add(holdAt(w.province,b.x,b.z)?.id)
  const today=news(w.time)
  const row=o=>{
   const bring=plan.bring==='folk'&&o.town||wares[plan.bring]&&!fetchable(o.to).includes(plan.bring)?'gold':plan.bring,r=o.why?null:trip(w,h,d,{...plan,to:o.to,bring})
   const item=wares[plan.send]?plan.send:r?.k,short=item===today.short.k&&o.to===today.short.id
   const s=o.town||!item?about_(o):`${short?'Shortage':role(o.to,item)==='wants'?'In demand':'Buying'} · ${word(item)}<br>${crowns(pays(w,o.to,item,100))} for 100`
   const home=o.town&&manages(o.town,g.p)&&g.hearths?.[o.town.id]
   const food=home?rationsLeft(o.town,home,w.time,kitchens.has(o.town.id)).line:''
   const time=2*far(o.p)*1.2/pace+stay+34
   return `<button class="rt-port ${plan.to===o.to?'on':''}" data-hb="route/to/${o.to}" aria-pressed="${plan.to===o.to}" ${o.why?'disabled':''}><b>${safe(o.name)}</b><small>${o.why?safe(o.why):s}${food?'<br>'+food:''}</small><small class="rt-way">${(far(o.p)/1000).toFixed(1)} km<br>${mins(time)}</small><i>${!r?'':r.free?r.n?'Moves '+r.n:'':r.gold>0?'+'+r.gold+icon('gold'):r.n||r.back?'−'+max(0,-r.gold)+icon('gold'):''}</i></button>`
  }
  const chip=(op,k,label,on,note='',off='')=>`<button class="hb-b chip ${on?'on':''}" data-hb="route/${op}/${k}" aria-pressed="${on}" ${off?`disabled title="${off}"`:''}>${wares[k]?icon(k):''}${label}${note!==''?`<em>${note}</em>`:''}</button>`
  const to=plan.to&&(ports.find(o=>o.to===plan.to)||towns.find(o=>o.to===plan.to)),free=to?.free,other=to?.town&&w.province.hearths[to.town.id]
  const receipt=line?.receipt
  const offer=!draft&&ports.map(o=>({...reckon(w,d,{to:o.to,send:'best',bring:'gold'},d.folk.length),o})).sort((a,b)=>b.gold-a.gold)[0]
  const sends=[...sendable].sort((a,b)=>Number(!!wares[a])-Number(!!wares[b])||spare(d,b,d.folk.length)-spare(d,a,d.folk.length)).map(k=>chip('send',k,k==='best'?free?'Whatever they need':'Whatever pays best':k==='none'?'Nothing':wares[k].name,plan.send===k,wares[k]?spare(d,k,d.folk.length):'')).join('')
  const brings=!to?'':[chip('bring','gold',free?'Nothing':'Crowns',plan.bring==='gold'),...to.town?[]:[chip('bring','folk','New people',plan.bring==='folk')],
   ...fetchable(to.to).filter(k=>!to.town||free||forSale(other,k,other.folk.length)>0||plan.bring===k).map(k=>chip('bring',k,wares[k].name,plan.bring===k,to.town?free?spare(other,k,other.folk.length):priceOf(other,k).sell+' for 100':costs(w,to.to,k,100)+' for 100'))].join('')
  const same=plan.to===now.to&&plan.send===now.send&&plan.bring===now.bring,empty=plan.send==='none'&&plan.bring==='gold'
  const crew=d.folk.filter(q=>q.j===b.id).length
  return `<div class="rt"><section class="rt-boats"><h3>${lands.length>1?'Barges':'Barge'}</h3>${lands.map(card).join('')}
   <p class="hb-note">${lands.length<most?`This town can have ${most} landings. Build another from the plans.`:h.grade<5?'More landings can be built as the town grows.':''}</p></section>
  <section class="rt-plan"><header><h3>${safe(line?.name||'Barge')}</h3><p class="hb-note">${line?.n?line.n+(line.n===1?' trip':' trips')+(line.made?' · '+(line.made>0?'+':'−')+crowns(Math.abs(floor(line.made)))+' in all':''):'No trips yet'}</p>
   <div class="hb-row"><span class="hb-note">Crew</span>${b_('less/'+b.id,'−','round',crew?'aria-label="One fewer"':'disabled aria-label="One fewer"')}<b>${crew} / 2</b>${b_('more/'+b.id,'+','round',crew<2&&d.folk.length>crew?'aria-label="One more"':'disabled aria-label="One more"')}</div></header>
   ${line?.next?`<p class="rt-next">New orders from the next trip: ${line.next.to?safe(placeName(w,line.next.to)):'stay at the landing'}.</p>`:''}
   <div class="rt-body">${offer?.gold>0&&(plan.to!==offer.o.to||plan.send!==offer.k)?b_('route/suggest/'+offer.o.to+'/'+offer.k,'Preview best sale · '+offer.n+' '+word(offer.k)+' to '+safe(offer.o.name)+' · '+crowns(offer.gold),'rt-suggest'):''}${receipt?`<p class="rt-next">Last delivery · ${receipt.n} ${word(receipt.k)} to ${safe(receipt.port)}${receipt.gross?' · '+crowns(receipt.gross):''}${receipt.net!==receipt.gross?' · net '+receipt.net+' crowns':''}</p>`:''}<h4>Where to <small>there and back, and crowns for one trip at today’s prices</small></h4><div class="rt-ports">${[...towns,...ports].map(row).join('')||'<p>No harbour is close enough for a barge.</p>'}</div>
   ${to?`<h4>What to send <small>and how much the town can spare</small></h4><div class="hb-chips">${sends}</div>
   <h4>What to bring back</h4><div class="hb-chips">${brings}</div></div>
   <div class="rt-sum"><p>${empty?'Choose something to send or to bring back.':reckoned(w,h,d,plan,to)}</p><div>${now.to?b_('route/stop','Stop this route','quiet'):''}${b_('route/go',same?'Route set':now.to?line?.at?'Change it from the next trip':'Change the route':'Start this route','go',same||empty||to.why?'disabled':'')}</div></div>`:'</div><div class="rt-sum"><p>Choose where this barge should go.</p></div>'}</section></div>`
 }
 function about_(o){
  if(o.town){const d=detail(o.town);if(o.free)return (o.town.owner===g.p.id?'Your town':'Shared with you')+'<br>Goods go from store to store, nothing to pay';const s=wareKeys.filter(k=>forSale(d,k,d.folk.length)>0).map(word),q=wareKeys.filter(k=>wantedNow(d,k)>0).map(word);return [s.length&&'Sells '+s.join(', '),q.length&&'Buys '+q.join(', ')].filter(Boolean).join('<br>')||'Nothing on its market now'}
  const a=about(o.to);return `Makes ${a.makes}<br>Wants ${a.wants}`
 }
 function reckoned(w,h,d,plan,to){
  const r=trip(w,h,d,plan),out=[],keep=k=>keepOf(d,k)
  if(plan.send==='none')out.push('Leaves empty.')
  else if(r.n)out.push(r.free?`Takes ${r.n} ${word(r.k)} to the store in ${safe(to.name)}.`:`Sells ${r.n} ${word(r.k)} for ${crowns(r.got)}.`)
  else out.push(plan.send==='best'?`Nothing to spare yet. Load 5 specialist goods or 20 ordinary goods.`:to.town&&spare(d,plan.send,d.folk.length)>=parcel(plan.send)?`${safe(to.name)} ${to.free?'has no room for':'is not buying'} ${word(plan.send)} now.`:`Waits until ${parcel(plan.send)} ${word(plan.send)} can be spared. The town keeps ${keep(plan.send)}.`)
  if(plan.bring==='folk')out.push('Brings up to three people, if there are beds and food for them.')
  else if(wares[plan.bring])out.push(r.back?r.free?`Brings back ${r.back} ${word(plan.bring)}.`:`Brings back ${r.back} ${word(plan.bring)} for ${crowns(r.cost)}.`:r.free||to.town&&!forSale(w.province.hearths[to.town.id],plan.bring)?`There is no ${word(plan.bring)} to bring back now.`:`The town cannot pay for ${word(plan.bring)} yet. It keeps ${purseLeft} crowns.`)
  if(!r.free&&(r.n||r.back))out.push(`<b>${r.gold<0?'−'+crowns(-r.gold):'+'+crowns(r.gold)} a trip</b>`)
  return out.join(' ')
 }

 // ---- The market of the town ------------------------------------------------
 function market(h,_,t){
  const d=detail(h),stall=t.done.find(b=>b.kind==='market'),crew=stall?d.folk.filter(q=>q.j===stall.id):[],folk=d.folk.length
  if(!stall)return ''
  const step=(down,value,up,what)=>`<span class="rt-step">${b_(down||'','−','round',(down?'':'disabled ')+`aria-label="${what}: less"`)}<b>${value}</b>${b_(up||'','+','round',(up?'':'disabled ')+`aria-label="${what}: more"`)}</span>`
  const line=k=>{
   const {sell,buy,to}=priceOf(d,k),keep=keepOf(d,k),l=rungs(k),name=wares[k].name,at=(op,n)=>n===undefined?'':`price/${k}/${op}/${n}`,kept=n=>n===undefined?'':`keepat/${k}/${n}`
   const lower=sell?l.findLast(r=>r<sell&&r>buy)??0:undefined,higher=above(l,sell),dearer=above(l,buy),room=!sell||dearer<sell
   const out=forSale(d,k,folk),wish=wantedNow(d,k,roomFor(k,storesOf(g.w.province,h))-d.stock[k])
   return `<div class="rt-ware"><span class="rt-good">${icon(k)}<span><b>${name}</b><small>usual price ${wares[k].base}</small></span></span><span class="rt-have"><b>${floor(d.stock[k]||0)}</b></span>
    ${step(kept(below(amounts,keep)),keep,kept(above(amounts,keep)),'Keep '+name)}
    <span>${wares[k].depth?'':step(at('sell',lower),sell||'<u>Off</u>',at('sell',sell?higher:max(wares[k].base,above(l,buy)||0)),'Selling price of '+name)}<small>${sell?out?out+' for sale':'none to spare':'not for sale'}</small></span>
    <span>${step(buy?at('buy',below(l,buy)??0):'',buy||'<u>Off</u>',buy?room?at('buy',dearer):'':at('buy',start(l,k,sell)),'Buying price of '+name)}<small>${buy?wish?'wants '+wish:d.stock.gold<=purseLeft?'no crowns to spend':'has enough':'not buying'}</small></span>
    ${buy?`<span>${step(at('to',below(amounts,to)),to,at('to',above(amounts,to)),'Buy '+name+' until')}</span>`:'<span></span>'}</div>`
  }
  return `<div class="rt-stall"><p>${crew.length?`<b>${safe(crew.map(q=>q.n.split(' ')[0]).join(' and '))}</b> minds the stall. Anybody who stops here can trade at these prices, and so can barges from other towns. Passing boats buy what is at its usual price or below.`:'<b class="warn">Nobody minds the stall, so nobody can trade here.</b>'}</p>${crew.length?'':b_('more/'+stall.id,'Send somebody to the stall','','' )}</div>
  <div class="rt-wares"><div class="rt-ware rt-head"><span>Prices are for 100</span><span>In store</span><span>Keep at least</span><span>Sell for</span><span>Buy for</span><span>Buy until it has</span></div>${wareKeys.map(line).join('')}</div>`
 }
 // The first price somebody offers is under the usual one, and under their own.
 const start=(l,k,sell)=>l.findLast(r=>r<=wares[k].base*.8&&(!sell||r<sell))

 // ---- What a yard makes -----------------------------------------------------
 const names={'':'Sharpens the town’s tools',food:'Rations',rich:'Best seam',cart:'Cart run'}
 function made(b,h,d){
  const all=b.done&&makes[b.kind];if(!all)return ''
  if(!lays.has(b.id))lays.set(b.id,layOfLand(chart(),b.x,b.z))
  const sites=specialists[b.kind]&&resourcesAt(chart(),b,h,g.w.province,g.w.time,d.tapped)
  const current=madeAt(b),item=batch(b.kind,current),store={...d,stock:h.stock}
  const choices=all.map(k=>{
   const r=batch(b.kind,k),why=makeError(b.kind,k,lays.get(b.id))||localError(b.kind,k,sites)||locked(g.w.workshop,r),on=current===k
   const label=r?r[1]:names[k]??wares[k].name
   const cost=r?Object.entries(r[3]).map(([key,n])=>n+' '+word(key)).join(' + ')+' → '+r[5]+' '+word(r[4]):k==='tools'?'1 iron + 1 timber':sites?.all[k]?sites.ready[k]||0:''
   return `<button class="hb-b chip ${on?'on':''}" data-hb="makes/${b.id}/${k}" aria-pressed="${on}" ${why?'disabled':''}>${wares[k]||r?icon(r?.[4]||k):''}${label}${why||cost?`<em>${why||cost}</em>`:''}</button>`
  }).join('')
  let status=''
  if(item){
   const missing=Object.entries(item[3]).flatMap(([k,n])=>{
    const left=n-spare(store,k,d.folk.length),keep=keepOf(store,k)
    return left>0?[left+' '+word(k)+(keep?' ('+keep+' reserved)':'')]:[]
   })
   status=missing.length?'Waiting for '+missing.join(' and '):roomFor(item[4],storesOf(g.w.province,h))-(h.stock[item[4]]||0)<item[5]?'Store full':'Materials ready'
  }else if(current==='cart'){
   status=b.cartStatus?safe(b.cartStatus):'Use a lift below 60 m. Lay track from its foot along a seam. The miner carries each load to the store.'
  }else if(sites){
   const keys=b.kind==='mine'?[...specialists.mine,'ore']:specialists.woodyard
   status='In reach · '+(keys.filter(k=>sites.all[k]).map(k=>(sites.ready[k]||0)+' '+word(k)).join(' · ')||'No special resources')
  }
  if(b.kind==='mine'&&b.lastLoad){
   const {at,goods}=b.lastLoad,age=g.w.time-at
   status+=(status?' · ':'')+'Last delivery · '+Object.entries(goods).map(([k,n])=>n+' '+safe(word(k))).join(' and ')+' · '+(age<60?'just now':mins(age)+' ago')
  }
  return `<div class="hb-chips rt-makes">${choices}${status?`<small>${status}</small>`:''}</div>`
 }

 // ---- The counter somebody finds there --------------------------------------
 // A stall with somebody to mind it, near enough for the server to agree.
 function stall(){
  const q=g.walker;if(!q||q.swim||q.row||q.deck)return null
  for(const b of g.w.province.builds)if(b.kind==='market'&&b.done&&hypot(b.x-q.x,(b.y??q.y)-(q.y??b.y),b.z-q.z)<4.6){
   const h=holds().find(h=>hypot(h.x-b.x,h.z-b.z)<reach);if(h&&detail(h).folk.some(o=>o.j===b.id))return {x:b.x,z:b.z,hold:h.id,name:h.name}
  }
  return null
 }
 function counter(id){
  const h=holds().find(h=>h.id===id);if(!h)return ''
  const d=detail(h),p=g.p,ship=holdHere(g.w,p),folk=d.folk.length,room=k=>roomFor(k,storesOf(g.w.province,h))-d.stock[k]
  const have=k=>(p.goods?.[k]||0)+(ship?.goods?.[k]||0),deal=(op,k,n,label,gold,why)=>dealButton('data-hold',`deal/${op}/${k}/${n}`,op,k,n,label,gold,why)
  const row=(k,price,small,deals)=>`<div class="mk-row"><span class="mk-ware">${icon(k)}<span><b>${wares[k].name}</b><small>${small}</small></span></span><span class="mk-price"><b>${price}</b>${icon('gold')}<small>for 100</small></span><span class="mk-deals">${deals}</span></div>`
  const out=wareKeys.filter(k=>forSale(d,k,folk)>0).map(k=>{
   const left=forSale(d,k,folk),{sell}=priceOf(d,k),fit=min(left,spaceFor(g.w,p,k)),most=min(fit,floor(p.gold*100/sell)),offers=[...new Set([10,100].filter(n=>n<=left).concat(most>0?most:[]))]
   return row(k,sell,left+' for sale'+(have(k)?' · you have '+have(k):''),offers.map(n=>deal('buy',k,n,'Buy '+n,asksFor(d,k,n),n>fit?'No room':asksFor(d,k,n)>p.gold?'Not enough crowns':'')).join('')||'<small class="mk-few">Not enough crowns</small>')
  })
  const into=wareKeys.filter(k=>priceOf(d,k).buy&&have(k)).map(k=>{
   const wish=wantedNow(d,k,room(k)),n=min(wish,have(k)),offers=[...new Set([10,100].filter(q=>q<n).concat(n>0?n:[]))]
   return row(k,priceOf(d,k).buy,wish?'Wants '+wish+' · you have '+have(k):'Has enough for now',offers.map(q=>deal('sell',k,q,q===have(k)&&q>1?'Sell all '+q:'Sell '+q,givesFor(d,k,q),givesFor(d,k,q)?'':'Too few to be worth a crown')).join(''))
  })
  const also=wareKeys.filter(k=>!have(k)&&wantedNow(d,k,room(k))>0).map(k=>word(k)+' at '+priceOf(d,k).buy)
  return `<div class="mk">${purseLine(g.w,p)}${out.length?'<h4>For sale</h4>'+out.join(''):''}${into.length?'<h4>They buy</h4>'+into.join(''):''}${also.length?`<p class="mk-word">Also buying ${also.join(', ')}.</p>`:''}${out.length||into.length||also.length?'':'<p class="mk-word">Nothing is for sale here today, and nothing is wanted.</p>'}</div>`
 }

 function click(k,h){
  const [op,a,b,c]=k.split('/'),say=(op,o)=>send('hold',{hold:h.id,op,...o})
  if(op==='price'){
   const o={k:a,[b]:+c};if(b==='buy'&&+c&&!priceOf(detail(h),a).to)o.to=above(amounts,floor(h.stock[a]||0)+99)
   say('price',o);return false
  }
  if(op==='keepat'){say('keep',{k:a,n:+b});return false}
  if(op==='makes'){say('makes',{b:+a,k:b});return false}
  if(op!=='route')return
  if(a==='suggest'){draft={b:picked,to:b,send:c,bring:'gold'};return true}
  if(a==='pick'){picked=+b;draft=null;return true}
  const line=detail(h).lines[picked],plan=draft?.b===picked?draft:{b:picked,...planOf(line)}
  if(a==='to'){draft={...plan,to:b};if(draft.bring==='folk'&&isTown(b)||wares[draft.bring]&&!fetchable(b).includes(draft.bring))draft.bring='gold';return true}
  if(a==='send'||a==='bring'){draft={...plan,[a]:b};return true}
  if(a==='go'){say('route',{b:picked,to:plan.to,send:plan.send,bring:plan.bring});return false}
  if(a==='stop'){draft=null;say('route',{b:picked,to:'',send:'none',bring:'gold'});return false}
  return false
 }
 const idle=(h,t)=>{const d=detail(h);return t.done.some(b=>b.kind==='wharf'&&d.folk.some(q=>q.j===b.id)&&!d.lines[b.id]?.to)}
 return {routes,market,made,stall,counter,click,idle,reset(){draft=null}}
}
