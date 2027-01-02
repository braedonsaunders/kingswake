import {perk} from '../shared/growth.js'
import {legendUse} from '../shared/legendParts.js'
import {berths as officerPosts} from '../shared/officers.js'
import {parole} from '../shared/officerTalk.js'
import {powderLesson} from '../shared/arms.js'
import {shipParts,ownsPart,rigged} from '../shared/seaPrizes.js'
import {banned,fences,gigNear,illicit,forbidden,parcelSize} from '../shared/tradeGoods.js'
import {rankOf} from '../shared/orders.js'
import {runs,runFor,offerFor} from '../shared/running.js'
import {colours,flagFinds,flying,hasFlag} from '../shared/colours.js'
import {winterLine,breakerFare} from '../shared/iceLock.js'
import {bySettlement} from './chartSettlements.js'
import {patterns,measured} from '../shared/longSlip.js'
import {balance} from '../shared/slipPatterns.js'
import {hullRunes,reading,visitingBenches,yardCity,buildLock,rebuild,timbers,alloyNote,liftAlloy} from '../shared/shipTrades.js'
import {rail} from './chartCard.js'
import {icon as sign} from './icons.js'
import {duties,dutyOf} from '../shared/stations.js'
import {crowns,copper,pileOf} from '../shared/purse.js'
import {distanceKm} from '../shared/harbors.js'
import {pad,cap,words} from './pad.js'
import {spoils,hulls,fitKey,liveries,prows,sails,emblems,ammo,special,lockerRoom,missing,priceOf,refillCost,orders,orderInfo,clashTime,commands,tells,fittings,estimate,specs,bearing,draught,range,travelCredit,gearNames,steamNames,loadTime,clamp,watchRate,watchLine} from '../shared/navy.js'
import {degrees,depthAt,distanceLabel,heading} from './navyChart.js'
import {end as pilotEnd} from '../shared/pilotage.js'
const icons={
 hp:'M16 27L5 16C-3 6 10 0 16 10 22 0 35 6 27 16Z',
 anchor:'M16 4a3 3 0 1 0 .1 0M16 10v18M10 13h12M4 18c2 6 6 9 12 10 6-1 10-4 12-10M4 23v-5l5 2M23 20l5-2v5',
 hull:'M2 20h28l-6 7H8zM13 19V4L5 17h8M17 4v12h11zM6 30h18',
 rig:'M5 27L17 4l10 22M5 27c6-3 15-3 22-1M17 4v25M8 9l18-2M8 9C5 15 6 17 3 22l24-2-1-13',
 paint:'M16 2c-5 8-10 13-10 18a10 10 0 0 0 20 0C26 15 21 10 16 2M10 20q0 6 6 6',
 gun:'M3 16l21-9 2 6-19 7zM25 6l3 7M13 19h12v4h-6M9 23a5 5 0 1 0 10 0a5 5 0 1 0-10 0M23 27h6',
 contract:'M5 4h19q5 0 4 6h-6M9 8v18H3q0-5 4-5h2M5 26h15q3 0 3-4V5M13 11h6M13 15h6M13 19h4',
 wheel:'M6 16a10 10 0 1 0 20 0a10 10 0 1 0-20 0M16 2v28M2 16h28M6 6l20 20M26 6L6 26M13 16a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
 deck:'M5 8l5-3 12 1 5 4v16l-6 2-11-2-5-4zM10 5v21M22 6v22M5 10l22 3M5 19l22 3',
 crew:'M6 9a5 5 0 1 0 10 0a5 5 0 1 0-10 0M2 28v-4c2-9 16-9 18 0v4M20 5q7 4 0 9M22 18q7 2 8 10',
 chart:'M3 7l9-3 9 3 8-3v21l-8 3-9-3-9 3zM12 4v21M21 7v21',
 round:'M5 16a11 11 0 1 0 22 0a11 11 0 1 0-22 0M9 15q1-5 6-6',
 chain:'M4 22a6 6 0 1 0 12 0a6 6 0 1 0-12 0M16 10a6 6 0 1 0 12 0a6 6 0 1 0-12 0M11 21l10-10',
 grape:'M4 22a6 6 0 1 0 12 0a6 6 0 1 0-12 0M16 22a6 6 0 1 0 12 0a6 6 0 1 0-12 0M10 10a6 6 0 1 0 12 0a6 6 0 1 0-12 0',
 hot:'M17 2C15 13 3 13 7 23q9 12 18 0c3-6-1-10-3-13v6q-3-3-5-14M16 17c-7 10-2 11 0 11s6-3 0-11'
}
const icon=k=>'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const button=(key,label,cls='',disabled=false)=>'<button class="'+cls+'" data-nav="'+esc(key)+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const coin=n=>'<span class="nv-coin">'+sign(pileOf(copper(n)))+crowns(n,true)+'</span>'
const tabs={hull:'Hull',rig:'Sails',gun:'Arms',deck:'Build',paint:'Builder',contract:'Freight'}
const labels={rig:'Rigging',cloth:'Sailcloth',battery:'Broadside',deck:'Foredeck',frame:'Hull works',hold:'Below deck',stern:'Stern defence'}
const onboard=(s,key,part)=>s.owned.includes(key)||!part.cost
const key=k=>'<kbd>'+k+'</kbd>'
const pct=(n,d)=>clamp(n/d*100,0,100)
const gauge=(n,d)=>'<span class="nv-track"><i style="width:'+pct(n,d)+'%"></i></span>'
// A hull or fitting changes the yard model. It is still a draft until the
// player signs the one bill for the whole ship, including any changes of rig.
const byTab={hull:['hull'],rig:['rig','cloth'],gun:['battery','deck','stern'],deck:['frame','hold']}
// Fixed engines still have a pin and a description, but never take
// a second payment for a carriage which cannot go aboard.
const builtIn=(h,slot)=>slot==='deck'&&(h.twins||h.plant==='tug'&&h.deck==='falcon')||slot==='battery'&&h.plant==='tug'
export function yardStock(s,d,tab,slot,purse,ws,book,choose){
 const sections=[],ship=specs(d)
 for(const place of byTab[tab]){
  if(builtIn(ship,place))continue
  const hull=place==='hull',table=hull?hulls:fittings[place],before=hull?hulls[s.hull]:table[s.fit[place]]
  const groups=hull?Array.from(new Set(Object.values(table).map(h=>h.tier)),tier=>[tier,'Tier '+tier]):[[place,labels[place]]]
  for(const [group,name] of groups){
   const items=[]
   for(const id of Object.keys(table)){
    if(place==='deck'&&id==='falcon'&&(ship.tier<5||!d.powder))continue
    const v=hull?hulls[id]:table[id]
    if(hull&&v.tier!==group||spoils(id)&&!s.owned.includes(id))continue
    const lock=hull&&buildLock(ws,s,{hull:id},book)
    const owned=!lock&&onboard(s,id,v),on=id===(hull?d.hull:d.fit[place])
    const stat=(k,name,unit='',lower=false,read=x=>x)=>({name,value:read(v[k]),compare:before&&read(before[k]),unit,lower})
    const stats=hull?[stat('L','Length',' m'),stat('mph','Speed',' mph'),stat('guns','Mounts a side'),stat('cargo','Cargo')]:
     v.reach?[stat('dmg','Damage'),stat('reach','Range',' m'),stat('load','Reload',' s',true),stat('v','Velocity',' m/s')]:v.load?[stat('load','Reload',' s',true)]:[]
    items.push({id:place+'/'+id,name:v.name,art:'yard-'+id,price:owned?undefined:v.cost,badge:lock?yardCity(v.tier):on?'Selected':owned?'Owned':'',
     grade:s.prizePart?.id===id?'Prize from '+s.prizePart.from:name,text:hull?(lock?lock+' ':'')+yardNote(id,v):v.desc,stats,actions:{buy:'Preview'},preview:true})
   }
   if(hull)items.sort((a,b)=>(a.price||0)-(b.price||0))
   if(items.length)sections.push({name,items,place})
  }
 }
 if(tab==='gun'){
  const items=special.map(k=>{
   const n=Math.min(ammo[k].lot,missing(s,k))
   return {id:'shot/'+k,name:ammo[k].name,art:'yard-'+k,price:n?priceOf(k,n,s):undefined,disabled:n?'':'Full',
    have:s.mag[k]||0,grade:lockerRoom(s,k)+' spaces',text:ammo[k].sold,actions:{buy:'Buy '+n}}
  })
  const cost=refillCost(s)
  items.push({id:'shot/all',name:'Fill every locker',art:'yard-all',price:cost,disabled:cost?'':'Full'})
  sections.push({name:'Shot lockers',place:'shot',items})
 }
 return {title:'Shipyard',keeper:tabs[tab],purse,sections,section:slot==='hull'?0:sections.findIndex(o=>o.place===slot)+1,
  line:'Preview fittings on your ship. Pay when you commission her. Shot is bought at once.',on:{buy:choose}}
}
function yardNote(id,v){
 if(id==='frigate')return 'A trader’s ship. Eight crates earn more freight than the six aboard a Man-o’-War.'
 if(id==='crown')return 'A warship. Her guns take the space a Frigate gives to freight.'
 return v.type
}
function shelves(tab,d,h){
 return byTab[tab].map(slot=>{
  const v=slot==='hull'?h:slot==='battery'?h.shot:slot==='deck'?h.gun:fittings[slot][d.fit[slot]]
  if(builtIn(h,slot))return '<h4 id="nv-part-'+slot+'">'+labels[slot]+'</h4><p>'+(h.twins?'Twin catapults':v.name)+'</p>'
  return '<h4 id="nv-part-'+slot+'">'+(labels[slot]||'Hull')+'</h4>'+button('shelf/'+slot,'<span class="nv-row"><b>'+v.name+'</b> Browse ›</span><span class="nv-summary">'+(v.desc||v.type)+'</span>','nv-part')
 }).join('')
}
function lockers(autoRefill,refillBuy){
 return '<h4 id="nv-part-shot">Shot lockers</h4><p>Round shot never runs out. The rest is counted in broadsides.</p>'+
 button('shelf/shot','Buy shot ›','nv-out')+
 button('autoRefill',(autoRefill?'◆':'◇')+' Refill supplies from hold and stores on docking','nv-link')+
 button('refill',(refillBuy?'◆':'◇')+' Spend coin to buy missing supplies and shot on docking','nv-link')
}
function colors(d,s){
 const mine=([k])=>!spoils(k)||s?.owned.includes(k)
 const choices=(slot,title,list)=>'<h4>'+title+'</h4><div class="nv-dyes">'+Object.entries(list).filter(mine).map(([k,v])=>button('fit/'+slot+'/'+k,v,d.fit[slot]===k?'on':'')).join('')+'</div>'
 return '<h4>Ship name</h4><input id="nv-name" value="'+esc(d.name)+'" autocomplete="off" aria-label="Ship name" maxlength="22">'+
 '<h4>Shipwrights</h4><div class="nv-dyes">'+Object.entries(liveries).filter(mine).map(([k,[name,a,b,c]])=>button('fit/paint/'+k,
 '<i style="background:linear-gradient(117deg,'+a+' 45%,'+b+' 45% 54%,'+c+' 54%)"></i>'+name,d.fit.paint===k?'on':'')).join('')+
 '</div>'+choices('prow','Prow',prows)+choices('sail','Sailcloth',sails)+choices('crest','Sail device',emblems)
}
function freight(s,chart,ports){
 const port=ports.find(q=>q.id===s.port)||chart.ports[0],km=q=>port.own?range(port,q)/1000:distanceKm(port.id,q.id)
 if(s.bill)return '<h4>Freight sealed</h4><p>'+(hulls[s.hull].plant==='tug'?'Timber tow included. ':'')+s.bill.cargo+' crates for '+(ports.find(q=>q.id===s.bill.to)?.name||'a harbour that is gone')+' · '+crowns(s.bill.pay)+' on arrival. Your course is laid when you cast off. '+(pad.on?'Use the wheel for the pilot, or steer her yourself.':'Press P for the pilot, or steer her yourself.')+'</p>'+button('release','Release cargo','nv-out')
 const offers=chart.ports.filter(q=>q!==port).sort((a,b)=>km(a)-km(b))
 return '<h4>Harbour dispatches</h4><p>Your coin pays for ships and for building ashore. Freight fills your hold until delivery.</p>'+offers.map(q=>button('charter/'+q.id,
  '<span class="nv-row"><b>'+q.name+'</b>'+coin(travelCredit(specs(s),km(q)*1000))+'</span><small>'+km(q).toFixed(1)+(port.own?' km':' km by water')+(s.known.includes(q.id)?'':' &nbsp; · &nbsp; +18 first call')+'</small>','nv-part')).join('')
}
export function changed(s,d){return fitKey(s,false)!==fitKey(d,false)||s.name!==d.name}
export const pinTabs={rig:'rig',deck:'gun',stern:'gun',battery:'gun',hold:'deck',frame:'deck'}
export function invoice(s,d,stock,ws,at,book){
 const lock=buildLock(ws,s,d,book)||alloyNote(s,d,stock),alloy=liftAlloy(s,d)
 const order=estimate(s,d),cost=order?.cost,short=cost>stock.gold,bill=order&&rebuild(s,order,stock)
 const hint=lock||(!d.name?'Enter a ship name':cost==null?'Use letters, digits, spaces or dashes':short?stock.funded?'Add '+crowns(cost-stock.gold)+' to the fleet fund at a bank':'Earn '+crowns(cost-stock.gold)+' from freight or salvage':'')
 return (changed(s,d)?(bill?button('rebuild','Refit '+esc(s.name)+' &nbsp; '+coin(bill.gold)+'<small>'+(Object.keys(bill).length>1+(alloy?1:0)?'Use your materials':alloy?'Plus 1 '+alloy.name:'Includes yard materials')+' · Keep name and cargo</small>','nv-out',!!lock||stock.gold<bill.gold):'')+(hint?'<span class="nv-short">'+hint+'</span>':'')+
 button('apply',cost?'Commission &nbsp; '+coin(cost)+(alloy?'<small>Plus 1 '+alloy.name+'</small>':''):'Fit changes','nv-out',cost==null||short||!!lock)+button('reset','Discard changes','nv-link'):
 button('exchange','Supply 8 timber & 2 ore &nbsp; +'+coin(10),'nv-link',stock.wood<8||stock.ore<2))+
 '<div class="nv-row">'+button('ashore',(pad.on?'':key('N')+' ')+'Go ashore'+(at?.name?' at '+esc(at.name):''))+'</div>'
}
export function launch(s,d,port,ports,lock,gold,ws,book,stock){
 const edit=changed(s,d),bill=edit?estimate(s,d)?.cost:0
 return (edit?'<small>Preview</small>':(lock?'<small>'+lock+'</small>':'')+'<select id="nv-port" aria-label="Departure port" disabled>'+ports.filter(q=>q.id===s.port).map(q=>'<option value="'+q.id+'" '+(q.id===port?'selected':'')+'>'+q.name+'</option>').join('')+'</select>')+
 button('depart',(edit?bill?'Buy &amp; board &nbsp; '+coin(bill):'Fit &amp; board':'Go aboard')+' &nbsp; ›','nv-gold',edit&&(bill==null||bill>gold||!!buildLock(ws,s,d,book)||!!alloyNote(s,d,stock)))
}
const metrics=h=>[['Hull',h.hp,620],['Speed',h.mph+' mph',75],['Helm',h.turn.toFixed(0)+'°/s',52],['Broadside',h.broadside*h.shot.dmg,250],['Hands',h.hands,38],['Cargo',h.cargo,44],['Repair kits',h.kits,3]]
// The prints are working drawings, never fittings for sale.
function printPlan([id,[,title]]){
 const detail={
  night:['M33 18L60 7L87 18ZM32 20H88V58H32ZM37 20V58M45 20V58M53 20V58M69 20V58M77 20V58M85 20V58','Leave one bar out. The dark beat shows a twist in the sling.'],
  match:['M18 38L56 34L99 9L103 14L61 40L44 59H29ZM22 41H57L43 54H32ZM37 38L42 57','Turn the lip back. The wash clears the fire.'],
  tongs:['M15 8L102 58H79L18 20ZM105 8L18 58H41L102 20ZM53 33a7 7 0 1 0 14 0a7 7 0 1 0 -14 0','Either tail releases the same pivot. Lead one to the little boat.'],
  warden:['M16 9L60 52L104 9V24L60 63L16 24ZM20 13H100M60 52V10M52 44H68','A short side under load. Drop the long tow and the yoke turns clear.'],
  queen:['M36 14H84V55H36ZM40 20H80V49H40ZM24 32H36M84 32H96M50 20V49M57 20V49M64 20V49M71 20V49M80 17V53','The small gear pays out twice the rope in one turn.']
 }[id]
 return '<figure style="margin:10px 0"><svg aria-hidden="true" width="100%" height="75" viewBox="0 0 120 70" fill="none" stroke="#e8cd94"><path opacity=".4" d="M5 33H115M60 2V67M16 9V62H104V9M20 60V64M100 60V64"/><path stroke-width="1.6" d="'+detail[0]+'"/></svg><figcaption>'+title+'<small>'+detail[1]+'</small></figcaption></figure>'
}
function workbench(p,s){
 const rank=rankOf(p,'wakewrights'),bench=visitingBenches[s.port]
 if(!rank)return s.port==='drift'?'<p>The Long Slip in the Goose Islands wants hands. Ask Kee about the little red boat.</p>':''
 const plans=Object.entries(patterns).filter(([id])=>measured(p.jobs,id))
 return '<h4>Wakewrights · '+(bench||'Long Slip')+'</h4>'+
  (bench&&rank>=3?'<p>The visiting bench supplies a spare repair kit on arrival.</p>':'')+
  (rank>=3?'<p>East blocks · Use the capstan at Long Slip with your ship anchored.</p>':'')+
  (rank>=4?Object.entries(hullRunes).map(([id,[name,desc]])=>button('rune/'+id,'<b>'+(s.rune===id?'On this hull · ':'Cut ')+name+'</b><span class="nv-summary">'+(id==='even'&&s.rune===id?balance(s):desc)+'</span>','nv-part',s.rune===id)).join(''):'')+
  (rank>=5?'<p>Shipwright aboard · Order Carpenters to pump. With a rune cut, your second hand starts repairs even under fire.</p>':'')+
  (plans.length?'<h4>Measured drawings</h4>'+plans.map(printPlan).join(''):'')
}
export function yardUI({p,s,d,tab,port,chart,ports=chart.ports,stock,pins,lock,ws,friends=[],autoRefill=true,refillBuy=!!s.refill}){
 const h=specs(d)
 if(tab==='aboard')return '<div class="nv-yard nv-guest"><div class="nv-preview"><div class="nv-inspect"></div><div class="nv-bill">'+
  '<div><small>'+esc(ports.find(p=>p.id===port)?.name||'')+'</small><h2>'+esc(s.name)+'</h2><p>Take the plank from the pier or go aboard here. The wheel is up the steps.</p></div><div></div>'+
  '<div class="nv-launch">'+button('depart',(pad.on?'':key('Enter')+' ')+'Go aboard','nv-gold')+button('ashore','Walk to the plank')+button('tab/hull','Shipyard')+'</div></div></div></div>'
 const list=tab==='paint'?colors(d,s):tab==='contract'?freight(s,chart,ports):
  shelves(tab,d,h)+(tab==='hull'?'<h4>'+hulls[s.hull].name+' → '+h.name+'</h4>'+timbers(h,fittings.cloth[d.fit.cloth]).map(q=>'<p>T'+q.tier+' '+q.name+' · '+(stock[q.key]||0)+' / '+q.n+' · '+q.region+'</p>').join(''):'')+(tab==='gun'?'<p>'+h.shot.name+' · '+h.gun.name+(h.tier<5?' · Tier 5 cannon at Narrow Port':!d.powder?' · '+powderLesson:'')+'</p>'+lockers(autoRefill,refillBuy):'')
 const stats=metrics(h),old=metrics(specs(s))
 const at=ports.find(p=>p.id===port)||ports[0]
 return '<div class="nv-yard"><aside><header><div class="nv-row"><small>'+esc(at.name)+(stock.funded?' · Fleet fund':'')+'</small>'+coin(stock.gold)+'</div><h2>'+icon('anchor')+(at.own?'Your own pier':'Shipyard')+'</h2></header>'+
 '<nav>'+Object.entries(tabs).filter(([k])=>(k!=='rig'||!h.steam&&!h.oared)&&(k!=='gun'||!h.oared)).map(([k,label])=>button('tab/'+k,icon(k)+label,tab===k?'on':'')).join('')+'</nav>'+
 '<section>'+list+(tab==='hull'&&s.hull===d.hull?workbench(p,s):'')+'</section><footer id="nv-invoice">'+invoice(s,d,stock,ws,at,p.jobs)+'</footer></aside>'+
 '<div class="nv-preview"><div class="nv-inspect">'+button('camera/0','Profile')+button('camera/1','Deck')+button('camera/2','Stern')+button('pins',icon('wheel')+' Fittings',pins?'on':'')+'<span>'+(pad.on?cap('RS')+' Turn &nbsp; '+cap('LT')+cap('RT')+' Zoom':'Drag to turn &nbsp; · &nbsp; Scroll to zoom')+'</span></div>'+
 (pins?'<div id="nv-pins">'+Object.keys(pinTabs).filter(k=>!(h.oared&&pinTabs[k]==='gun'||(h.oared||h.steam)&&k==='rig')).map(k=>button('pin/'+k,'<i></i>'+labels[k],'nv-pin')).join('')+'</div>':'')+
 '<div class="nv-bill"><div><small>'+h.type+' &nbsp; / &nbsp; '+h.L+' m &nbsp; / &nbsp; '+(h.oared?'Oars':h.broadside+(h.broadside>1?' mounts':' mount')+' a side')+'</small><h2>'+h.name+'</h2><p>'+h.desc+'</p></div>'+
 '<div class="nv-metrics">'+stats.map(([name,q,max],i)=>'<span>'+name+'<b>'+(old[i][1]===q?'':'<del>'+old[i][1]+'</del> → ')+q+'</b>'+gauge(parseFloat(q),max)+'</span>').join('')+'</div>'+
 '<div class="nv-launch" id="nv-launch">'+launch(s,d,port,ports,lock,stock.gold,ws,p.jobs,stock)+'</div>'+(friends.length?'<div class="nv-friends">'+friends.map(q=>button('mate/'+q.id,icon('crew')+'<b>Sail with '+esc(q.name)+'</b><small>'+esc(q.ship)+' &nbsp; · &nbsp; one ship, two pairs of hands</small>')).join('')+'</div>':'')+'</div></div></div>'
}
// The same whole-screen map as ashore, with what a captain does about a course.
export function chartUI(s,point,goal,sites,tally){
 const tool=(op,sign,label)=>button(op,sign+'<em>'+label+'</em>')
 return '<div class="nv-overlay"><div class="nv-map lb-map"><canvas id="nv-map" aria-label="Lake chart. Click water or a port to mark a destination."></canvas>'+rail(tally,k=>'data-nav="book/'+k+'"')+
 '<div id="nv-route-error" role="status"></div>'+
 '<div class="lb-card away" id="nv-card"><div id="nv-selection"></div><div class="row">'+button('follow','Engage pilot','nv-gold',(!point||point.dry)&&!s.route.length)+button('plot','Plot course','nv-out',!point||point.dry)+button('fly','Fly there','nv-out',!point)+button('clear','Clear course','nv-out')+'</div></div>'+
 '<div class="lb-tools">'+(goal?tool('objective',icon('contract'),goal.name):'')+(sites?tool('outpost',sign('build'),'Outposts · '+sites):'')+tool('zoomin','+','Zoom in')+tool('zoomout','−','Zoom out')+tool('focus',sign('locate'),'My ship')+tool('resetmap',sign('whole'),'Full chart')+'</div>'+
 button('back','×','close')+'<div class="chart-keys" id="nv-keys"></div></div></div>'
}
// Called when selecting a pin or receiving its course, never in the map draw loop.
function readings(p,s,q,chart,path,length,town){
 if(!perk(p,'pinBearing'))return ''
 const notes=['Out '+degrees(bearing(s,q))]
 if(perk(p,'pinTime')&&Math.abs(s.speed)>.5){
  const secs=Math.ceil((length||range(s,q))/Math.abs(s.speed))
  notes.push(secs<60?secs+' s':Math.ceil(secs/60)+' min')
 }
 if(perk(p,'pinKeel')&&!q.dry)notes.push((depthAt(chart,q)-draught(specs(s))).toFixed(1)+' m clear')
 if(perk(p,'pinPort')&&town)notes.push(distanceLabel(range(q,town))+' to '+town.name)
 if(perk(p,'pinReturn'))notes.push('Back '+degrees(bearing(q,s)))
 if(perk(p,'pinTurn')){
  const turn=delta(bearing(s,path[0]||q),s.yaw)
  notes.push(turn===0?'Ahead':(turn>0?'Right ':'Left ')+Math.abs(turn)+'°')
 }
 if(length&&perk(p,'pinApproach'))notes.push('Approach '+degrees(bearing(path.at(-2)||s,path.at(-1))))
 if(length&&perk(p,'pinShoal')){
  // A lead line gives spot soundings, never a promise that a channel is clear.
  let depth=Infinity
  for(const [i,to] of path.entries()){
   const from=path[i-1]||s,n=Math.min(12,Math.ceil(range(from,to)/40))
   for(let j=1;j<=n;j++)depth=Math.min(depth,depthAt(chart,{x:from.x+(to.x-from.x)*j/n,z:from.z+(to.z-from.z)*j/n}))
  }
  notes.push('Least sampled '+depth.toFixed(1)+' m')
 }
 if(length&&perk(p,'pinLeg'))notes.push('Longest '+distanceLabel(Math.max(...path.map((to,i)=>range(path[i-1]||s,to)))))
 if(path.length>1&&perk(p,'pinBend')){
  let bend=0,at=0
  for(let i=1;i<path.length;i++){
   const turn=Math.abs(delta(bearing(path[i-1],path[i]),bearing(path[i-2]||s,path[i-1])))
   if(turn>bend){bend=turn;at=i}
  }
  notes.push(bend?'Turn '+bend+'° at mark '+at:'Straight course')
 }
 return '<small>'+notes.join(' · ')+'</small>'
}
const delta=(a,b)=>Math.round(Math.atan2(Math.sin(a-b),Math.cos(a-b))*180/Math.PI)
export function chartInfo(s,q,chart,route,p){
 if(!q)return ''
 const pos=chart.lonlat(q.site?.x??q.x,q.site?.z??q.z),town=chart.nearest(q.x,q.z)
 const path=route?.length?route:s.route.length&&range(s.route.at(-1),q)<1?s.route:[]
 const length=path.reduce((sum,p,i)=>sum+range(p,i?path[i-1]:s),0)
 const kind=q.kindName||(q.id&&bySettlement.get('h.'+q.id)?.kind)
 return '<b>'+(q.name||(range(q,town)<12?town.name:'Chart pin'))+'</b><small>'+(kind?kind+' · ':'')+(length?distanceLabel(length)+' by water':distanceLabel(range(q,s))+' direct')+
 (q.site?' &nbsp; · &nbsp; '+distanceLabel(range(q.site,q))+' from anchorage':'')+'</small><small>'+pos.lat.toFixed(4)+'° N &nbsp; '+Math.abs(pos.lon).toFixed(4)+'° W &nbsp; / &nbsp; '+(q.dry?Math.round(chart.height(q.x,q.z))+' m above the lake':'Depth '+depthAt(chart,q).toFixed(1)+' m')+'</small>'+readings(p,s,q,chart,path,length,town)
}
export function stationUI(s,id){
 const k=dutyOf(s,id),steam=specs(s).steam
 return '<div class="nv-overlay"><div class="nv-wheel"><small>'+esc(s.name)+'</small><h2>Choose a job</h2>Choose your current job again to leave it.<div class="nv-orders">'+Object.entries(duties).map(([job,[label,info]],i)=>{
  const taken=s.stations?.[job]&&job!==k,disabled=steam&&job==='trim'
  return button('station/'+job,'<b>'+(pad.on?'':key(i+1)+' ')+label+(job===k?' · Current':'')+'</b>'+(taken?'Already taken':disabled?'Steam power':info),job===k?'on':'',!!(taken||disabled))
 }).join('')+'</div>'+button('back','Back to ship','nv-link')+'</div></div>'
}
function flagUI(s,p){
 const ids=Object.keys(colours).filter(id=>hasFlag(p,id)),up=flying(s)
 if(!ids.length&&!up)return ''
 if(hulls[s.hull].oared)return '<p>Flags need a ship with a flagstaff.</p>'
 const hints=Object.values(flagFinds).filter(([id])=>!hasFlag(p,id))
 return '<h4>False colours · '+(up?colours[up].name:'Home colours')+' aloft</h4>'+
  '<div class="nv-flags">'+ids.map(id=>button('ensign/'+id,colours[id].name,up===id?'on':'')).join('')+
  (up?button('ensign/down','Strike flag','nv-gold'):'')+'</div>'+
  '<p>Hoist out of sight. Keep your stern away. Firing under a borrowed flag costs 8 standing.</p>'+
  (hints.length?'<details><summary>Where to find the other flags</summary>'+hints.map(([id,text])=>'<p>'+colours[id].name+' · '+text+'</p>').join('')+'</details>':'')
}
function yellowPurse(s,w){
 const gig=gigNear(s),lot=s.pocket,n=parcelSize,hidden=illicit(lot?.key)
 const held=banned.filter(k=>s.goods?.[k]>=n)
 const spot=o=>o.name+' · '+distanceLabel(range(o,s))+' · '+degrees(Math.atan2(o.x-s.x,s.z-o.z))
 const buttonFor=(op,label)=>button('runCargo/'+op,label)
 const lines=[],buttons=[]
 if(gig)lines.push('“'+gig.line+'”')
 if(hidden&&!gig){
  const buyer=fences.filter(f=>f.sell[lot.key]).sort((a,b)=>range(a,s)-range(b,s))[0]
  lines.push('Nearest buyer · '+spot(buyer)+' · '+crowns(buyer.sell[lot.key]))
 }
 if(s.search?.until>w.time)lines.push('Narrow Port customs · '+Math.ceil(s.search.until-w.time)+' seconds to inspection.')
 if(!lot)for(const k of held)buttons.push(buttonFor('hide:'+k,'Hide '+n+' · '+forbidden[k].name))
 if(hidden)buttons.push(buttonFor('lift','Lift board · '+lot.n+' × '+forbidden[lot.key].name))
 if(gig){
  if(gig.port!=='elm'||s.search?.passed)for(const [key,price] of Object.entries(gig.sell))if(held.includes(key)||lot?.key===key)buttons.push(buttonFor('sell:'+key,'Sell '+n+' · '+forbidden[key].name+' · '+crowns(price)))
  for(const [key,price] of Object.entries(gig.buy))buttons.push(buttonFor('buy:'+key,'Buy '+n+' · '+forbidden[key].name+' · '+crowns(price)))
 }
 if(buttons.length)lines.push('Below 5 mph, hide ten from the hold under one board. Narrow Port searches your pack and hold. Loose goods cost you the cargo and a fine.')
 const list=fences.map(o=>{
  const quote=(book,what)=>Object.entries(book).map(([k,price])=>what+' '+forbidden[k].name.toLowerCase()+' · '+crowns(price)).join(' ')
  return '<p><b>'+spot(o)+'</b><br>'+quote(o.buy,'Sells')+' '+quote(o.sell,'Buys')+'</p>'
 }).join('')
 return '<h4>Yellow purse · Forbidden freight</h4>'+lines.map(line=>'<p>'+line+'</p>').join('')+
  '<div class="nv-flags">'+buttons.join('')+'</div><details><summary>Five fences · prices per ten</summary>'+list+'</details>'
}
function pocketUI(s,p,w){
 const rank=rankOf(p,'shoalwalkers'),lot=s.pocket
 if(!lot&&!rank||illicit(lot?.key))return ''
 const act=(id,text)=>button('runCargo/'+id,text)
 const n=rank>=3?100:50
 if(!lot)return '<h4>Shoalwalkers · Seal '+n+' from the hold</h4><p>Ease below 5 mph. Carry at least 1,400 m. A search risks your cargo and a fine.</p><div class="nv-flags">'+
  runs.map(o=>act(o.key,o.name+' · '+o.buyer+' · '+crowns(offerFor(w,p,o,n)))).join('')+'</div>'
 const o=runFor(lot.key),d=range(o,s)
 const bearing=Math.round((360+Math.atan2(o.x-s.x,s.z-o.z)*180/Math.PI)%360)
 return '<h4>'+o.name+' · '+lot.n+' hidden</h4><p>'+o.buyer+' · '+distanceLabel(d)+' · '+bearing+'° · '+crowns(offerFor(w,p,o,lot.n))+'</p>'+
  '<p>Ease below 5 mph. Lose a search in fog, a darkened night or shallows under '+(rank>=4||p.jobs?.done?.['shoal.onion']?.e==='free'?'4.6':'2.25')+' m.</p><div class="nv-flags">'+
  act('dark',lot.dark?'Show light':'Douse light')+(lot.hail?act('coin','Bribe · '+crowns(9))+act('lie','Claim embassy freight · Needs convincing colours'):
  (d<=74?act('sell','Pass to the buyer'):'')+act('open','Break seal'))+'</div>'
}
export function prizeUI(e){
 if(!e)return helmUI()
 const ask=button('prize/ask','<b>Ask '+esc(e.captain)+' to join</b>For a share of the prize')
 const word='<b>'+esc(e.captain)+(e.post?' · Joined as '+officerPosts[e.post].toLowerCase():'')+'</b><p>“'+esc(parole[e.answer]||'')+'”</p>'
 return '<div class="nv-overlay"><div class="nv-wheel"><small>Colours struck · '+esc(hulls[e.hull].name)+'</small><h2>'+esc(e.name)+'</h2>'+
  (e.answer?word:ask)+'<h4>The chest is aboard</h4><div class="nv-orders">'+
  button('prize/cargo','<b>Take the cargo</b>6 timber, 2 iron and 4 rations. Let her go.')+
  (e.canKeep?button('prize/fleet','<b>Keep for the fleet</b>Send a prize crew aboard.')+
   button('prize/flag','<b>Make her flagship</b>Cross together. Leave your ship at anchor.'):'<p>'+(hulls[e.hull].enemy?'She cannot be refitted.':'You already own this hull.')+'</p>')+
  button('back','<b>Return to helm</b>Decide in Orders before sailing.')+'</div><p>Weigh anchor to '+(e.canKeep?'keep her for the fleet.':'take the cargo.')+'</p></div></div>'
}
export function wheelUI(s,mate,p,w){
 const keeps=mate||s.id!==p?.id?'':Object.keys(shipParts).filter(k=>ownsPart(p,k)).map(k=>{
  const part=shipParts[k]
  return button('fitting/'+k,'<b>'+(pad.on||s.relics?.[part.end]&&!rigged(s,k)?'':key(part.end==='bow'?5:6)+' ')+(rigged(s,k)?'Use ':'Fit ')+part.name+'</b>'+part.use+(p.seaPrizes?.[k]===true&&legendUse[k]?' '+legendUse[k]:''))
 }).join('')
 const c=s.winterCamp,f=s.freezeWatch
 const watch=c?(c.visitor?button('winter/tea','Share tea','nv-gold'):'')+button('winter/sleep','Sleep in the tent')+button('winter/land','Step onto the ice')+(c.tow?'':button('winter/cut',c.cutting?'Stop sawing':'Saw and burn · 4 min')+'<small>Fleet at any harbour · '+crowns(breakerFare(s))+' for a breaker</small>'):f&&!p?.mate?button('winter/stay',f.stay?'Bring us home':'Stay out all winter','nv-gold'):''
 return '<div class="nv-overlay"><div class="nv-wheel">'+(s.prizeChoice&&s.id===p?.id?button('decide','<b>Decide the fate of '+esc(s.prizeChoice.name)+'</b>','nv-gold'):'')+(watch?'<h4>'+esc(winterLine(s,w.time))+'</h4>'+watch:'')+(mate?button('jobs','Choose a job','nv-gold'):'')+'<small>Battery &nbsp; / &nbsp; '+specs(s).shot.name+'</small><h2>Ordnance</h2><div class="nv-rounds">'+Object.entries(ammo).map(([a,v],i)=>button('ammo/'+a,icon(a)+'<b>'+(pad.on?'':key(i+1)+' ')+v.name+'</b>'+v.desc+'<small>'+(s.mag[a]??'∞')+' volleys</small>',s.ammo===a?'on':'',s.mag[a]===0)).join('')+
 '</div><h4>Crew stations</h4>'+button('crewBook',watchLine(s)+' · Crew book')+'<div class="nv-orders">'+Object.entries(orders).map(([a,name])=>button('order/'+a,'<b>'+name+'</b>'+orderInfo[a],s.order===a?'on':'')).join('')+'</div>'+(keeps?'<h4>Prize fittings'+(pad.on?'':' · ↑ ↓ choose · Enter')+'</h4><div class="nv-orders">'+keeps+'</div>':'')+(mate?'':flagUI(s,p)+pocketUI(s,p,w)+yellowPurse(s,w))+button('back',(pad.on?'':key('Tab')+' ')+'Return to helm','nv-link')+'</div></div>'
}
export function guide(s,confirm){
 const lines=[
 ['Deck','E','Leave or take the wheel, open a door or use a station'],['Cabin','B','Furnish the cabin'],['Cargo','Shift E','Open outside combat'],['Helm','A D','Turn the rudder'],['Sail','W S','Raise or reef one stage'],['Reverse','S','Hold once the sails are in or the engine is stopped'],['Trim','[ ] U','U restores automatic trim'],['Anchor','Space','Stop and furl sails'],['Fish','K','At anchor, face the rail'],['Look','Mouse','Wheel zooms, Y resets'],['Burst','Shift','Hold for extra speed'],['View','V','Chase, helm or overhead'],['Chart','M','Mark a point and plot a route'],['Others','Enter','Write to everybody on the lake'],['Point','.','Share a place with others'],['Fly','F4','Over the whole lake, and back again'],['Pilot','P','Follow course, steer to cancel'],['Passage','N','Up to 32× in open water'],['Use','F','Dock, land, board or salvage'],['Hunt','I','Call a hostile challenger'],['Glass','T','Track enemy or hold for spyglass'],['Lake book','J','Names, wonders, maps and keepsakes'],['Quests','L','What you have promised, and to whom'],['Stern','Z','Use '+specs(s).stern.name.toLowerCase()],['Aim','RMB / G','Hold to aim the guns'],['Fire','Click','While aiming'],['Foredeck','X','Quick shot at nearest target'],['Broadside','Q / Shift E','Port or starboard volley'],['Shot','1 – 4','Round, chain, grape or fire'],['Orders','Tab','Station crew, load shot and fly colours'],['Brace','B','Reduce damage for 2 seconds'],['Repair','R','Put out fires and repair']]
 const held=[['Cargo','Wheel','Open cargo'],['Helm','LS','Steer. Hold back to slow, stop and then reverse'],['Look','RS','All the way round'],['Sail','Up Down','Raise or reef one stage'],['Anchor','A','Stop and furl sails'],['Deck','X','Leave or take the wheel, open a door or use a station'],['Cabin','B','Furnish the cabin'],['Use','X','Dock, land, board or salvage'],['Brace','B','Reduce damage for 2 seconds'],['Aim','LT','Hold and look with the right stick'],['Fire','RT','Quick shot at the nearest when not aiming'],['Broadside','LB RB','Port or starboard volley'],['Shot','Left Right','While aiming. Round, chain, grape or fire'],['Chart','Left','Mark a point and plot a route'],['Repair','Right','Quench fire, mend hull and rig'],['Burst','L3','Hold for extra speed'],['Glass','R3','Spyglass. X pins, bumpers zoom. With a hostile near it keeps her in view'],['Inventory','View','Gear and supplies'],['Wheel','Wheel','Pilot, passage, view, crew and fishing at anchor'],['Centre','Y','Tap to look ahead again']]
 lines.push(['Fleet','\\','Hold and move the mouse or press 1–6. Release to signal.'])
 held.push(['Fleet','R3','Hold and lean the stick. Release to signal.'])
 const groups={Sailing:[],Fighting:[],'Cargo and boats':[],Other:[]}
 for(const row of pad.on?held:lines){
  const [name]=row
  if(['Helm','Sail','Reverse','Trim','Anchor','Burst','Pilot','Passage','Chart'].includes(name))groups.Sailing.push(row)
  else if(['Aim','Fire','Broadside','Foredeck','Shot','Stern','Orders','Fleet','Brace','Repair','Hunt'].includes(name))groups.Fighting.push(row)
  else if(['Use','Cargo','Fish','Wheel'].includes(name))groups['Cargo and boats'].push(row)
  else groups.Other.push(row)
 }
 const sections=Object.entries(groups).map(([title,list])=>{
  return '<section><h3>'+title+'</h3>'+list.map(([k,b,t])=>'<div><b>'+k+'</b>'+(pad.on?'<i class="nv-pads">'+b.split(' ').map(cap).join('')+'</i>':key(b))+'<span>'+t+'</span></div>').join('')+'</section>'
 })
 const rows=sections[0]+sections[1]+'<div>'+sections[2]+sections[3]+'</div>'
 return '<div class="nv-overlay"><div class="nv-guide"><small>'+esc(s.name)+' &nbsp; / &nbsp; '+distanceLabel(s.total)+' sailed &nbsp; / &nbsp; '+s.victories+' victories</small><h2>Captain’s orders</h2><div>'+rows+'</div><p>Use chain or grape to disable a ship. When she strikes, come within 70 m and press '+(pad.on?'X':'F')+' to board or send the marines.</p>'+
 '<p>While aiming, gold means ready, orange means a hit and red means out of range. The teal arrow shows the wind.</p><footer>'+button(confirm?'tow':'rescue',confirm?'Confirm tow · lose freight & up to '+crowns(4):'Tow to last port',confirm?'nv-warn':'')+button('back','Return to helm','nv-gold')+'</footer></div></div>'
}
// The lines are across. Go yourself, or send somebody.
const storming=(s,e,tight,over)=>{
 const done=s.board.clear,who=over.length>1?'Your crew are':over[0]+' is'
 return '<div class="nv-clash nv-storm"><small>'+esc(e?.name||'')+' &nbsp; · &nbsp; '+(done?'nobody left to argue':'they have not given up')+'</small><h2>'+(!tight?'Haul her in!':done?'She is waiting for you':s.board.duel&&e?.skipper?esc(e.skipper)+' holds the deck':over.length?esc(who)+' over there':'The hooks hold')+'</h2>'+
 '<div>'+button('storm',(pad.on?cap('A'):key('E'))+(over.length?' After them':' Over the rail'),tight?'nv-gold':'nv-idle')+(done||over.length||s.board.duel?'':button('marines',(pad.on?cap('X'):key('Q'))+' Send the marines'))+'</div>'+(over.length?'':button('cut',(pad.on?cap('B'):key('Esc'))+' Cut loose','nv-link'))+'</div>'
}
export function boarding(s,e,now,tight,over=[]){
 const b=s.board
 if(b.how!=='marines'||b.clear)return storming(s,e,tight,over)
 // What the last order did, what they are up to now, and three things to shout.
 const going=b.until-now>clashTime+1.2&&!b.round,pips=(n,of,cls)=>'<span class="nv-pips '+cls+'">'+Array.from({length:Math.min(14,of)},(_,i)=>'<i class="'+(i<Math.ceil(n/of*Math.min(14,of))?'on':'')+'"></i>').join('')+'</span>',q=b.last
 const heads=n=>n===1?'one':['none','one','two','three','four','five','six'][n]||n
 const how=q&&(q.right?['The volley goes home','They break on the shields','They were not ready for that'][q.choice]:q.choice<0?'Nobody gave an order':['They were too spread out for a volley','There was nothing to shield against','They were ready for that'][q.choice])+'  ·  '+(q.took?heads(q.took)+' of them down':'nobody down')+(q.lost?', '+heads(q.lost)+' of yours':'')
 return '<div class="nv-clash nv-fray"><div class="nv-sides"><span><b>'+b.men+'</b> yours'+pips(b.men,b.sent,'ours')+'</span><small>'+esc(e?.name||'')+'</small><span>'+pips(e?.crew??0,b.foes,'theirs')+'theirs <b>'+(e?.crew??0)+'</b></span></div>'+
 '<h2>'+(going?'Over they go':tells[b.stance][(b.round+Math.abs(s.board.enemy))%3])+'</h2><p>'+(going?'Watch what the others are doing, and shout':how||'What is the order, captain?')+'</p>'+gauge(Math.min(clashTime,b.until-now),clashTime)+
 '<div>'+commands.map(([v,why],i)=>button('fight/'+i,(pad.on?cap(['X','Y','B'][i]):key(i+1))+' '+v+'<em>'+why+'</em>',going?'nv-idle':'')).join('')+button('storm',(pad.on?cap('A'):key('E'))+' Go over<em>yourself</em>')+button('cut',(pad.on?cap('Menu'):key('Esc'))+' Call them<em>back</em>')+'</div></div>'
}
// One line under the ship's name when there are two of you in her.
export const helmLine=({me,kin,at,free,ask,asked,hand,away,job,anchor})=>(ask?'<button data-nav="wheel" class="ask">'+(pad.on?'':key(anchor?'Shift K':'K')+' ')+esc(ask)+' asks for the helm'+(pad.on?' &nbsp; · &nbsp; Hand it over on the wheel':' &nbsp; · &nbsp; Hand it over')+'</button>':
 me?hand?'<button data-nav="wheel">'+(pad.on?'':key(anchor?'Shift K':'K')+' ')+'You have the helm &nbsp; · &nbsp; '+esc(hand)+' · '+(job||'Aboard')+'</button>':'':
 '<button data-nav="wheel">'+(pad.on?'':key(anchor?'Shift K':'K')+' ')+(free||kin?'Take the helm':esc(at)+' has the helm')+(kin&&!free?' from '+esc(at):'')+' &nbsp; · &nbsp; '+(asked&&!free?'You have asked':job||(pad.on?'Crew wheel · Choose a job':'C · Choose a job'))+'</button>')+away.map(t=>'<span>'+esc(t)+'</span>').join('')
// Alongside in a friend's ship: hers to look over, theirs to change.
export function guestUI(s,lead,at){
 const h=specs(s),who=esc(lead?.name||'Your friend')
 const stats=metrics(h)
 return '<div class="nv-yard nv-guest"><div class="nv-preview"><div class="nv-inspect"></div><div class="nv-bill"><div><small>'+esc(at?.name||'')+' &nbsp; / &nbsp; '+h.type+' &nbsp; / &nbsp; '+(h.oared?'Oars':h.broadside+(h.broadside>1?' mounts':' mount')+' a side')+'</small><h2>'+esc(s.name)+'</h2><p>You sail with '+who+'. When '+who+' casts off you are aboard, wherever in town you have got to. You may take her out yourself, too.</p></div>'+
 '<div class="nv-metrics">'+stats.map(([name,q,max])=>'<span>'+name+'<b>'+q+'</b>'+gauge(parseFloat(q),max)+'</span>').join('')+'</div>'+
 '<div class="nv-launch">'+button('depart',(pad.on?'':key('Enter')+' ')+'Go aboard with '+who,'nv-gold')+button('ashore','Go ashore'+(at?.name?' at '+esc(at.name):''))+button('leave','Take your own ship')+'</div></div></div></div>'
}
export const helmUI=()=>'<div id="nv-crew"></div><canvas id="nv-bearings"></canvas><div class="nv-nav"><button data-nav="pause">'+key('Esc')+' Menu</button><button data-nav="guide">'+key('H')+' Controls</button><button data-nav="book">'+key('J')+' Lake book</button><button data-nav="hunt">'+key('I')+' Hunt</button><button data-nav="fly">'+key('F4')+' Fly</button></div><div id="nv-log"></div><div id="nv-vitals"></div><div id="nv-weapons"></div><div id="nv-mapbox"><button data-nav="map"><canvas id="nv-dial"></canvas><span>'+key('M')+' Chart</span></button></div><div id="nv-sail"></div><div id="nv-use"></div><div id="nv-tips"></div>'
export function hudUI(set,s,depth,t,flow,port,interact,alert,aim,tip,combat,bound,you=100,walking=false,job,freight,berth,outing,health=100){
 const h=specs(s),route=(s.pilot||!bound)&&s.route.at(-1)
 set('log','<small>'+esc(s.name)+' &nbsp; / &nbsp; '+h.name+(flying(s)?' · '+colours[s.ensign].name:'')+'</small><div>'+(route?(s.pilot?'Pilot':'Course')+' &nbsp; · &nbsp; '+distanceLabel(range(s,route)):bound?bound.name+' &nbsp; · &nbsp; '+distanceLabel(range(s,bound)):port.name+' &nbsp; · &nbsp; '+distanceLabel(range(s,port)))+'</div>'+
 (s.rune&&reading(s,t)?'<strong>'+reading(s,t)+'</strong>':'')+
 (freight?'<div class="nv-freight">Freight · '+esc(freight.name)+(berth?' pier':'')+' · '+distanceLabel(range(s,berth||freight))+' · '+crowns(s.bill.pay)+'</div>':'')+
 (s.fire?'<strong>Fire aboard &nbsp; · &nbsp; '+(pad.on?cap('Right'):'R')+' to repair</strong>':alert?'<strong>'+words(alert)+'</strong>':bound?.tip?'<em>'+words(bound.tip)+'</em>':'')+
 (!s.fire&&outing?'<span class="nv-outing">'+esc(outing)+'</span>':''))
 set('vitals',(you<health?'<div class="nv-you">'+icon('hp')+gauge(you,health)+'<b>'+Math.ceil(you)+'</b></div>':'')+'<div class="nv-hull">'+icon('hull')+gauge(s.hp,h.hp)+'<b>'+Math.ceil(s.hp)+'</b></div><div>'+icon('rig')+gauge(s.rig,100)+'<b>'+Math.ceil(s.rig)+'%</b></div><div>'+button('orders',(pad.on?'':key('Tab')+' ')+s.crew+(s.crew<h.hands?'/'+h.hands:'')+' '+(s.crew===1?orders[s.order].slice(0,-1):orders[s.order]))+button('repair',key('R')+' '+(s.repair?'Mending '+Math.ceil(s.repair/watchRate(s,h)/(s.stations?.mend?2:1))+'s':(s.hp<h.hp||s.rig<100||s.fire?'Repair':'Sound')+' · '+(!s.kits&&s.goods?.ribs?s.goods.ribs+' ribs':s.kits+(s.kits===1?' kit':' kits'))),s.repair?'on':!s.fire&&s.hp>=h.hp&&s.rig>=100||!s.kits&&!s.goods?.ribs?'nv-idle':'')+'</div>')
 const turn=Math.round(s.turn*180/Math.PI)
 if(walking&&aim&&job===aim){
  const cool=Math.max(0,s.ready[aim]-t),duration=loadTime(s,aim,h)*.75
  set('weapons','<div>'+button('orders',icon(s.ammo)+' '+ammo[s.ammo].name+' · '+(s.mag[s.ammo]??'∞'))+button('fire/'+aim,(cool?'Reloading · '+cool.toFixed(1)+' s':'Ready')+gauge(Math.max(0,duration-cool),duration),'on')+'</div>')
 }else if(walking&&!aim)set('weapons','')
 else set('weapons',!combat||h.oared?'<div class="nv-rudder"><span>Port</span><i style="--helm:'+Math.round(s.rudder*48)+'%"></i><span>Stbd</span></div><small>'+(s.anchor?Math.abs(s.speed)>.5?'Anchor biting':'At anchor':s.pilot?'Pilot steering':Math.abs(turn)>0?(turn<0?'Port ':'Starboard ')+Math.abs(turn)+'°/s':'Steady')+'</small>':'<div>'+button('orders',icon(s.ammo)+' '+ammo[s.ammo].name+' &nbsp; '+(s.mag[s.ammo]??'∞'))+' · '+button('stern',(pad.on?'':key('Z')+' ')+(s.shroud?'Smoke '+Math.ceil(s.shroud)+'s':s.ready.stern>t?Math.ceil(s.ready.stern-t)+'s':h.stern.name))+' · '+button('brace',key('B')+' '+(s.brace>7?'Braced':s.brace>0?Math.ceil(s.brace)+'s':'Brace'))+'</div><div>'+
 ['left','deck','right'].map((bank,i)=>{
  const label=pad.on?[cap('LB')+' Port',cap('RT')+' '+h.gun.name,cap('RB')+' Starboard'][i]:[key('Q')+' Port',key('X')+' '+h.gun.name,key('Shift E')+' Starboard'][i],cool=Math.max(0,s.ready[bank]-t)
  return button('fire/'+bank,label+gauge(loadTime(s,bank,h)-cool,loadTime(s,bank,h)),(cool?'nv-loading ':'')+(aim===bank?'on':''))
 }).join('')+'</div>')
 const gust=!s.racing&&s.fairWind>t,turned=!s.racing&&s.turnWind>t
 const wind=gust&&s.calm?'Calm':gust&&turned?'Strong tailwind':turned?'Tailwind':gust?'Strong wind':'Wind'
 set('sail','<div>'+((s.lift||s.ballast)?'<span>Ballast</span>':button('passage',(pad.on?'':key('N')+' ')+(s.passage?'Passage ×'+s.warp.toFixed(0):'Passage'),s.passage?'on':''))+'<b>'+(Math.hypot(s.speed,s.sway)/.44704).toFixed(1)+' <small>mph</small></b></div>'+
 '<div><span class="nv-depth'+(depth<2?' shoal':'')+'">Heading '+degrees(s.yaw)+(s.lift?' · Height '+Math.round(s.lift):' · Depth '+depth.toFixed(1))+' m</span>'+(s.pilotage?(s.pilotage.kind==='in'?'Docking':'Casting off → '+heading(pilotEnd(s.pilotage).yaw)):[1,2,3].map(i=>'<i class="'+(s.sail>=i?'on':'')+'"></i>').join('')+' '+(s.anchor?Math.abs(s.speed)>.5?'Anchor down':'Anchored':s.oars?s.oars>0?flow.steam?'Slow ahead':'Rowing':flow.steam?'Astern':'Backing':(h.oared?['Rest','Easy','Steady','Pull hard']:flow.steam?steamNames:gearNames)[s.sail]))+'</div>'+
 '<small>'+(h.airship?(pad.on?'Wheel':'U')+' · '+(s.ballast?s.ballast.b.y>s.lift?'Rising':'Lowering':s.mast?'At mast':s.lift?'Land':'Lift'):h.oared?'Oars':flow.steam?'Steam':'Trim '+(s.trim==null?'auto':Math.round(flow.trim)+'° / '+Math.round(flow.wanted)+'°'))+' &nbsp; · &nbsp; '+wind+' '+Math.round(flow.wind.speed*1.944)+' kn</small><div class="nv-breath'+(s.burst?' on':(s.breath??1)<.3?' spent':'')+'"><span>'+'All hands</span><u style="--k:'+Math.round((s.breath??1)*100)+'%"></u></div>')
 set('use',interact?button('use',(pad.on?cap('X'):key('F'))+' '+interact):'')
 set('tips',words(tip))
}
