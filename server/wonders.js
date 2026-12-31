import {signAction} from './company.js'
import {pairAction} from './pair.js'
import {pay,give} from './goods.js'
import {isNight} from '../shared/talk.js'
import {weatherAt} from '../shared/skies.js'
import {calendar,dayOfYear} from '../shared/season.js'
import {markAt,reachMark,siteById,siteAt} from '../shared/sites.js'
import {from} from '../shared/plan.js'
import {reserveAt} from '../shared/reserves.js'
import {wonders,spin,wonderHeight,oddThings,inDays,yearOf,SEASONAL_BOOKS,pickWinner,smeltCatch,iceCatch,berryPick,boxAuction,iceSing,LANTERN_STATIONS} from '../shared/wonders.js'
import {ringTossThrow,ringTossPrize,strikerHit,strikerPrize,wrongFortune} from '../shared/fairGames.js'
import {scollardTollDecision,scollardForgeOutcome,scollardCounterweightSabotage} from '../shared/settle/scollardTollSmithy.js'
import {wolseleyHeliographReply} from '../shared/settle/wolseleyBushLookout.js'
import {veuveHoistSabotage,veuveWeighOutcome,veuveBrandOutcome} from '../shared/settle/veuveScalingYard.js'
import {wolseleyTarSabotage,wolseleySluiceOutcome,wolseleyTarOutcome} from '../shared/settle/wolseleyTimberSlide.js'

const floats=wonders.filter(s=>s.drift)
const crawlers=wonders.filter(s=>s.crawler)
const beaten=new WeakMap()
export function waterStop(q,w){
 return floats.find(s=>{
  const p=s.drift(w.time,w)
  return !s.gone&&Math.hypot(q.x-p.x,q.z-p.z)<12
 })||crawlers.find(s=>{
  const p=s.crawler(w.time,w)
  return !s.gone&&Math.hypot(q.x-p.x,q.z-p.z)<(s.r||30)+(q.hull?70:12)
 })
}

// Make fast alongside while somebody is on the raft. A broken connection
// costs at most a minute of drift, and a lost tow cannot follow a new crew.
export function untie(world,p){
 const track=p.doing?.track
 if(!track?.skiff)return
 const hold=world.w.province.sites.state[track.site+'.drift']
 if(hold?.pause===track.start)hold.until=Math.min(world.w.time,hold.until)
}
function tie(world,p,s,m){
 const {w}=world,key=s.id+'.drift',state=w.province.sites.state,last=state[key]
 const here=s.drift(w.time,w),until=w.time+60,skiff=p.travel.row
 const delay=(last?.delay||0)+(last?last.until-last.pause:0)
 state[key]={delay,pause:w.time,until}
 const berth={...from({...here,a:here.yaw},m.doing.x,m.doing.z),y:.44,yaw:p.travel.yaw}
 p.doing={k:'sit',x:p.travel.x,y:p.travel.y+.45,z:p.travel.z,yaw:p.travel.yaw,track:{site:s.id,mark:m.id,start:w.time,until,berth,skiff}}
}

// Only mark IDs and lake times go into the book. A visitor cannot put
// their own text in another traveller's ear, even through an old save.
function calls(s,w){
 const history=w.province.sites.state[s.id+'.echo']
 return Array.isArray(history)?history.filter(c=>w.time-c.at<4800):[]
}
function words(s,c){
 const d=s.marks.find(o=>o.id===c?.id)?.doing
 return d?.do==='shout'&&typeof d.words==='string'?d.words:null
}
export function listenForEcho(world,p,s){
 const {w}=world,key='listen.'+s.id+'.'+p.id
 if(world.cool.get(key)>w.time)return
 const heard=p.wonders?.[s.id+'.heard']??-1
 const call=calls(s,w).find(c=>c.at>heard&&w.time-c.at>=2400&&words(s,c))
 if(!call||!s.calls.some(m=>reachMark(p.travel,s,m,14,w.time,w)))return
 ;(p.wonders??={})[s.id+'.heard']=call.at
 world.cool.set(key,w.time+5)
 world.emit({type:'site',only:p.id,id:p.id,site:s.id,mark:call.id,line:words(s,call),sound:'gust'})
}

const timed=new Set(['pump','spin-vane','ring-reef','trim-wick','clang-firebox','pull-mudhen','pipe-low','pipe-mid','pipe-high','pipe-top',
  'crank-reels','pump-churn','dip-wick','dip-smelt','turn-press','haul-ice','weigh-pail',
  'take-trim','sing-louder','call-sauna','check-notch','whistle-reel','read-snow-mark','trim-beacon','ring-rail','split-shake','pace-runners','pull-chain',
  'ring-triangle','pump-forge','ring-buoy','cast-lead','mend-organ','rehearse','nudge-gaspard','winch-snag','copper-drop-lantern','monarch-bilge-pump'])
const sounds={ring:'bell-ship',bribe:'coin',donate:'chest',ride:'creak',listen:'page',dance:'step-wood',row:'plunge',tow:'rope',feed:'food','sign-on':'page',light:'sizzle',play:'note'}
export function knockFirst(world,p,s){
 const key='knock.'+s.id
 if(world.cool.get(key)>world.w.time||!reachMark(p.travel,s,s.knocker,5,world.w.time,world.w))return
 world.cool.set(key,world.w.time+45)
 world.emit({type:'site',site:s.id,mark:s.knocker.id,sound:'wood',line:'Somebody knocks first.',answer:1})
}

// Choose one of the horses passing the mounting step. Two hands on E in
// the same instant should not put two people in the same saddle.
function seat(world,s,m){
 const used=new Set()
 for(const p of world.active.values()){
  const r=p.doing?.track
  if(r?.site===s.id&&r.mark===m.id)used.add(r.slot)
 }
 if(used.size&&m.doing.do==='slide')return
 const first=m.doing.do==='ride'?-Math.round(spin(world.w.time)*4/Math.PI):0
 for(const i of [0,1,-1,2,-2,3,-3,4]){
  const k=((first+i)%8+8)%8
  if(!used.has(k))return k
 }
}

export function doWonder(world,p,s,m,{say,fail,tell,a={}}){
 const d=m.doing,{w}=world,q=p.travel,key=s.id+'.'+m.id
 if(p.flight||p.soar||p.doing||q.cart||q.deck||q.aboard)return
 if(d.pair)return q.ride?fail('Dismount first.'):pairAction(world,p,s,m,{say,fail,tell})
 const course=d.to&&['tow','row','race'].includes(d.do)
 const secs={ride:13.6,slide:4.65,dance:9.3}[d.do]
 if((secs||d.do==='sit'||d.do==='climb'||d.to&&!course)&&(q.swim||q.row))return fail('Set foot on shore first.')
 if((secs||d.do==='sit'||d.do==='climb'||d.do==='board'||d.to)&&q.ride)return fail('Dismount first.')
 const float=s.drift&&(d.do==='board'||course)
 if(float){
  if(!q.row||q.seat)return fail('Take the oars first.')
  const last=w.province.sites.state[s.id+'.drift']
  if(last?.until>w.time)return fail(last.boat?'She is already in tow.':'Somebody is aboard.')
  if(p.course)return fail('Finish the crossing first.')
 }
 if(course&&!q.row)return fail('Bring a rowboat.')
 const slot=secs?seat(world,s,m):undefined
 if(secs&&slot==null)return fail('There is no room just now.')
 if(d.needs&&!p.tales.includes(d.needs))return fail(d.shut||'Something is missing.')
 const gate=d.do==='bribe'&&s.settle.props?.some(o=>o.custom==='goose')
 if((gate||m===s.bar)&&w.time-w.province.sites.state[s.id+'.bar']<16)return fail('The road is open.')
 if(d.cost&&!pay(p,d.cost))return fail(d.short||'You have not brought enough.')
 const own=p.wonders??={},state=w.province.sites.state
 if(d.do==='ledger'&&SEASONAL_BOOKS[d.book]){
  const spec=SEASONAL_BOOKS[d.book]
  if(!inDays(spec.days,w))return fail('The ledger is closed until next season.')
  const yr=yearOf(w),day=Math.floor(dayOfYear(w)),who=String(p.name||'Traveller').slice(0,32)
  let rec=state[spec.key]
  if(!rec||rec.year!==yr){
   const prev=rec?.entries?.length?pickWinner(d.book,rec.entries,rec.year):rec?.lastWinner||null
   rec={year:yr,entries:[],lastWinner:prev}
  }
  const list=rec.entries.filter(e=>e.id!==p.id)
  if(d.book==='boil'){
   if(!Number.isInteger(a.pick)||a.pick<0||a.pick>=spec.boasts.length)return fail('Choose a yield boast from the list.')
   const b=spec.boasts[a.pick]
   list.push({id:p.id,name:who,pick:a.pick,score:b.score,day})
   rec.entries=list.slice(-24)
   state[spec.key]=rec
   return say({sound:'page',book:'boil',pick:a.pick,line:who+' entered “'+b.text+'” in the boil-book.'})
  }
  if(d.book==='smelt'||d.book==='cider'||d.book==='ice'||d.book==='berry'||d.book==='social'||d.book==='lantern')return fail('Earn your mark by doing the work, not by chalking the board.')
  if(d.book==='goose'){
   if(!Number.isInteger(a.count)||a.count<spec.min||a.count>spec.max)return fail('Pick a count between '+spec.min+' and '+spec.max+'.')
   list.push({id:p.id,name:who,count:a.count,day,at:w.time})
   rec.entries=list.slice(-24)
   state[spec.key]=rec
   return say({sound:'goose',book:'goose',count:a.count,line:who+' chalked '+a.count+' geese on the Goose Island tally.'})
  }
 }
 if(d.do==='dip'){
  const spec=SEASONAL_BOOKS.smelt
  if(!inDays(spec.days,w))return fail('The smelt run is over until next April.')
  const ck='dip.'+s.id+'.'+p.id
  if(world.cool.get(ck)>w.time)return fail('Let the net drain before dipping again.')
  world.cool.set(ck,w.time+2.8)
  const hit=smeltCatch(w.time)
  const yr=yearOf(w),day=Math.floor(dayOfYear(w)),who=String(p.name||'Traveller').slice(0,32)
  let rec=state[spec.key]
  if(!rec||rec.year!==yr){
   const prev=rec?.entries?.length?pickWinner('smelt',rec.entries,rec.year):rec?.lastWinner||null
   rec={year:yr,entries:[],lastWinner:prev}
  }
  const existing=rec.entries.find(e=>e.id===p.id)
  const isBest=!existing||hit.count>existing.count
  if(existing){
   existing.name=who
   existing.dips=(existing.dips||1)+1
   if(isBest){existing.count=hit.count;existing.day=day;existing.at=w.time}
  }else{
   rec.entries=[...rec.entries,{id:p.id,name:who,count:hit.count,dips:1,day,at:w.time}].slice(-24)
  }
  state[spec.key]=rec
  state[s.id+'.'+d.id+'.at']=w.time
  const line=hit.tier==='run'
   ?'The willow hoop comes up heavy, silver spilling over the rim: '+hit.count+' smelt!'+(isBest?' Best haul on the mill board.':'')
   :hit.tier==='edge'
    ?'You catch the tail of the silver run: '+hit.count+' smelt flipping in the mesh.'+(isBest?' Chalked on the mill board.':'')
    :'Mostly dark river foam and '+hit.count+' darting fingerlings. Watch the lantern pool for the silver flash.'
  return say({sound:'plunge',dip:hit.count,tier:hit.tier,best:isBest,line})
 }
 if(d.do==='press'){
  const spec=SEASONAL_BOOKS.cider
  if(!inDays(spec.days,w))return fail('The cider press is washed and stacked until September.')
  const ck='press.'+s.id+'.'+p.id
  if(world.cool.get(ck)>w.time)return fail('Catch your breath before the next turn.')
  world.cool.set(ck,w.time+1.5)
  const yr=yearOf(w),day=Math.floor(dayOfYear(w)),who=String(p.name||'Traveller').slice(0,32)
  let rec=state[spec.key]
  if(!rec||rec.year!==yr){
   const prev=rec?.entries?.length?pickWinner('cider',rec.entries,rec.year):rec?.lastWinner||null
   rec={year:yr,entries:[],lastWinner:prev}
  }
  const rig=state[s.id+'.press']&&state[s.id+'.press'].year===yr?state[s.id+'.press']:{year:yr,turns:0,step:0,jugs:0,at:0}
  rig.step=(rig.step||0)+1
  rig.turns=((rig.turns||0)+1)%4
  rig.at=w.time
  let filled=false,myJugs=0,totalJugs=rig.jugs||0
  if(rig.turns===0){
   filled=true
   rig.jugs=(rig.jugs||0)+1
   const existing=rec.entries.find(e=>e.id===p.id)
   if(existing){existing.name=who;existing.jugs=(existing.jugs||0)+1;existing.day=day;existing.at=w.time;myJugs=existing.jugs}
   else{myJugs=1;rec.entries=[...rec.entries,{id:p.id,name:who,jugs:1,day,at:w.time}].slice(-24)}
   state[spec.key]=rec
   totalJugs=rec.entries.reduce((sum,e)=>sum+(e.jugs||0),0)
  }
  state[s.id+'.press']=rig
  state[s.id+'.'+d.id+'.at']=w.time
  const line=filled
   ?'The barrel rings full: one fresh jug of McLennan cider pressed! ('+myJugs+(myJugs===1?' jug':' jugs')+' by you; '+totalJugs+' for the clearing.)'
   :rig.turns===1
    ?'You lean into the oak bar. The iron screw bites and the apple-crib groans.'
    :rig.turns===2
     ?'Amber juice beads along the grooved oak trough. Half a turn more.'
     :'A bright gold ribbon pours into the tub, and two harvest wasps dive for the spout.'
  return say({sound:filled?'plunge':'creak',turns:rig.turns,step:rig.step,filled,jugs:totalJugs,line})
 }
 if(d.do==='ice'){
  const spec=SEASONAL_BOOKS.ice
  if(!inDays(spec.days,w))return fail('The ice canal is closed until next winter.')
  const ck='ice.'+s.id+'.'+p.id
  if(world.cool.get(ck)>w.time)return fail('Let the tongs swing clear before the next heave.')
  world.cool.set(ck,w.time+2.4)
  const hit=iceCatch(w.time)
  const yr=yearOf(w),day=Math.floor(dayOfYear(w)),who=String(p.name||'Traveller').slice(0,32)
  state[s.id+'.icePull']={at:w.time,grade:hit.grade,kind:hit.kind,lb:hit.lb,who}
  state[s.id+'.'+d.id+'.at']=w.time
  if(hit.lb<=0){
   return say({sound:'plunge',lb:0,grade:'miss',line:'The iron tongs splash into dark open water between blocks. Wait until a clear blue cake glides squarely beneath the hook.'})
  }
  let rec=state[spec.key]
  if(!rec||rec.year!==yr){
   const prev=rec?.entries?.length?pickWinner('ice',rec.entries,rec.year):rec?.lastWinner||null
   rec={year:yr,entries:[],lastWinner:prev}
  }
  const existing=rec.entries.find(e=>e.id===p.id)
  const isBest=!existing||hit.lb>(existing.bestLb||0)
  if(existing){
   existing.name=who
   existing.totalLb=(existing.totalLb||0)+hit.lb
   existing.cakes=(existing.cakes||0)+1
   if(isBest){existing.bestLb=hit.lb;existing.day=day;existing.at=w.time}
  }else{
   rec.entries=[...rec.entries,{id:p.id,name:who,bestLb:hit.lb,totalLb:hit.lb,cakes:1,day,at:w.time}].slice(-24)
  }
  state[spec.key]=rec
  const line=hit.grade==='prime'
   ?'The tongs bite clean into deep blue heart-ice: '+hit.lb+' lb swung onto the skid!'+(isBest?' Heaviest cake on the Portage board.':'')
   :hit.grade==='clear'
    ?'Clear pond-ice rings up the timber skid: '+hit.lb+' lb hauled.'+(isBest?' Chalked on the Portage board.':'')
    :hit.grade==='edge'
     ?'The jaws catch only the corner of the block and shear off a '+hit.lb+' lb chunk. Time the heave closer to dead centre.'
     :'Cloudy shore-slush crumbles in the jaws for '+hit.lb+' lb. Let the thin white pans drift past and wait for thick blue heart-ice.'
  return say({sound:hit.grade==='prime'?'tools':hit.grade==='slush'?'plunge':'wood',lb:hit.lb,grade:hit.grade,best:isBest,line})
 }
 if(d.do==='berry'){
  const spec=SEASONAL_BOOKS.berry
  if(!inDays(spec.days,w))return fail('The summit blueberry bushes are picked bare until next August.')
  const ck='berry.'+s.id+'.'+p.id
  if(world.cool.get(ck)>w.time)return fail('Give your fingers a moment before stripping the next bush.')
  const yr=yearOf(w),patch=Number.isInteger(d.patch)?d.patch:0
  let pails=state[s.id+'.pails']
  if(!pails||pails.year!==yr)pails={year:yr,by:{}}
  const cur=pails.by[p.id]||{picks:0,qt:0,lastPatch:-1,lastAt:-99}
  if(cur.picks>=4){
   return fail('Your tin lard pail is brim-full ('+cur.qt.toFixed(1)+' qt from 4 ledges). Hang it on the brass steelyard by the picnic blanket to weigh in!')
  }
  if(cur.lastPatch===patch&&w.time-cur.lastAt<10){
   return fail('You just stripped this bush. Walk across the granite knob to a ledge heavy with dusty-blue berries.')
  }
  world.cool.set(ck,w.time+1.5)
  const hit=berryPick(w.time,patch)
  cur.picks+=1
  cur.qt=Math.round((cur.qt+hit.qt)*10)/10
  cur.lastPatch=patch
  cur.lastAt=w.time
  pails.by[p.id]=cur
  state[s.id+'.pails']=pails
  state[s.id+'.lastPick']={patch,at:w.time}
  const rem=4-cur.picks
  const tail=rem>0?' Pail: '+cur.qt.toFixed(1)+' qt ('+cur.picks+'/4 picks).':' Pail brim-full at '+cur.qt.toFixed(1)+' qt! Take it to the brass steelyard to weigh in.'
  const line=hit.tier==='heavy'
   ?hit.name+' is bent low with dusty-blue sun-warmed clusters: +'+hit.qt.toFixed(1)+' qt!'+tail
   :hit.tier==='fair'
    ?hit.name+' yields a steady handful of ripe lowbush berries: +'+hit.qt.toFixed(1)+' qt.'+tail
    :hit.name+' is mostly pale green buds right now: only +'+hit.qt.toFixed(1)+' qt. Scout another ledge for heavier blue clusters.'+tail
  return say({sound:'page',patch,qt:hit.qt,tier:hit.tier,picks:cur.picks,pailQt:cur.qt,line})
 }
 if(d.do==='weigh'){
  const spec=SEASONAL_BOOKS.berry
  if(!inDays(spec.days,w))return fail('The brass steelyard is packed down to the ranger cabin until August.')
  const yr=yearOf(w),day=Math.floor(dayOfYear(w)),who=String(p.name||'Traveller').slice(0,32)
  const pails=state[s.id+'.pails']
  const cur=pails&&pails.year===yr?pails.by[p.id]:null
  if(!cur||!cur.picks||cur.qt<=0){
   return fail('Your tin lard pail is empty. Walk the four granite ledges and pick where the blue clusters hang heaviest.')
  }
  const qt=Math.round(cur.qt*10)/10,picks=cur.picks
  delete pails.by[p.id]
  state[s.id+'.pails']=pails
  let rec=state[spec.key]
  if(!rec||rec.year!==yr){
   const prev=rec?.entries?.length?pickWinner('berry',rec.entries,rec.year):rec?.lastWinner||null
   rec={year:yr,entries:[],lastWinner:prev}
  }
  const existing=rec.entries.find(e=>e.id===p.id)
  const isBest=!existing||qt>(existing.bestQt||0)
  if(existing){
   existing.name=who
   existing.totalQt=Math.round(((existing.totalQt||0)+qt)*10)/10
   existing.pails=(existing.pails||0)+1
   if(isBest){existing.bestQt=qt;existing.day=day;existing.at=w.time}
  }else{
   rec.entries=[...rec.entries,{id:p.id,name:who,bestQt:qt,totalQt:qt,pails:1,day,at:w.time}].slice(-24)
  }
  state[spec.key]=rec
  const totalQt=Math.round(rec.entries.reduce((sum,e)=>sum+(e.totalQt||0),0)*10)/10
  state[s.id+'.kettle']={at:w.time,totalQt,lastQt:qt,who}
  state[s.id+'.'+d.id+'.at']=w.time
  const line='The brass steelyard dips to '+qt.toFixed(1)+' qt ('+picks+(picks===1?' pick':' picks')+'), and you tip the berries into the steaming picnic kettle! ('+totalQt.toFixed(1)+' qt for the summit.)'+(isBest?' Heaviest pail on the board.':'')
  return say({sound:'bell-ship',qt,picks,totalQt,best:isBest,line})
 }
 if(d.do==='heft'){
  const spec=SEASONAL_BOOKS.social
  if(!inDays(spec.days,w))return fail('The parish supper hampers are packed away until next June.')
  const ck='heft.'+s.id+'.'+p.id
  if(world.cool.get(ck)>w.time)return fail('Give the brass spring a moment to settle.')
  world.cool.set(ck,w.time+1.2)
  const auct=boxAuction(w.time)
  const call=auct.stage==='once'?'Going once...':auct.stage==='twice'?'Going twice!':auct.stage==='last'?'Last call before the gavel!':'Next hamper coming onto the hook.'
  const line='You heft the '+auct.ribbon.name+' basket on the brass spring. '+auct.clue+' ('+call+')'
  return say({sound:'creak',lot:auct.lot,ribbon:auct.ribbon.id,tier:auct.tier,stage:auct.stage,line})
 }
 if(d.do==='bid'){
  const spec=SEASONAL_BOOKS.social
  if(!inDays(spec.days,w))return fail('The parish box social is over until next June.')
  const ck='bid.'+s.id+'.'+p.id
  if(world.cool.get(ck)>w.time)return fail('Let the parish auctioneer clear the last call.')
  const auct=boxAuction(w.time)
  if(auct.stage==='sold')return fail('Gavel just fell on that hamper. Watch the next ribbon go onto the brass hook.')
  const yr=yearOf(w),day=Math.floor(dayOfYear(w)),who=String(p.name||'Traveller').slice(0,32)
  let wonLots=state[s.id+'.wonLots']
  if(!wonLots||wonLots.year!==yr)wonLots={year:yr,by:{}}
  if(wonLots.by[p.id]===auct.lot)return fail('You already took this '+auct.ribbon.name+' hamper. Wait a few seconds for the next basket on the hook.')
  world.cool.set(ck,w.time+3.5)
  wonLots.by[p.id]=auct.lot
  state[s.id+'.wonLots']=wonLots
  let rec=state[spec.key]
  if(!rec||rec.year!==yr){
   const prev=rec?.entries?.length?pickWinner('social',rec.entries,rec.year):rec?.lastWinner||null
   rec={year:yr,entries:[],lastWinner:prev}
  }
  const existing=rec.entries.find(e=>e.id===p.id)
  const isBest=!existing||auct.lb>(existing.bestLb||0)
  if(existing){
   existing.name=who
   existing.won=(existing.won||0)+1
   existing.totalLb=Math.round(((existing.totalLb||0)+auct.lb)*10)/10
   if(isBest){existing.bestLb=auct.lb;existing.day=day;existing.at=w.time}
  }else{
   rec.entries=[...rec.entries,{id:p.id,name:who,bestLb:auct.lb,totalLb:auct.lb,won:1,day,at:w.time}].slice(-24)
  }
  state[spec.key]=rec
  state[s.id+'.socialLast']={at:w.time,lot:auct.lot,lb:auct.lb,tier:auct.tier,ribbon:auct.ribbon.id,who}
  state[s.id+'.'+d.id+'.at']=w.time
  const line=auct.tier==='heavy'
   ?'Sold! The '+auct.ribbon.name+' hamper tips '+auct.lb.toFixed(1)+' lb: '+auct.contents+'! Eugenie strikes a chord on the harmonium.'+(isBest?' Heaviest basket on the St. Roch’s board!':'')
   :auct.tier==='fair'
    ?'Sold! The '+auct.ribbon.name+' hamper weighs '+auct.lb.toFixed(1)+' lb: '+auct.contents+'.'+(isBest?' Chalked on the parish board.':'')
    :'Sold, and the whole yard bursts out laughing! Only '+auct.lb.toFixed(1)+' lb: '+auct.contents+'. Watch the brass spring sag lower next lot!'
  return say({sound:auct.tier==='heavy'?'bell-ship':'wood',lot:auct.lot,lb:auct.lb,tier:auct.tier,ribbon:auct.ribbon.id,best:isBest,line})
 }
 if(d.do==='lantern'){
  const spec=SEASONAL_BOOKS.lantern
  if(!inDays(spec.days,w))return fail('The cove ice-lanterns are stored away until first freeze-up in December.')
  const ck='lantern.'+s.id+'.'+p.id
  if(world.cool.get(ck)>w.time)return fail('Cup the flame a breath before stepping to the next bough.')
  world.cool.set(ck,w.time+1.5)
  const yr=yearOf(w),day=Math.floor(dayOfYear(w)),who=String(p.name||'Traveller').slice(0,32)
  const station=Number.isInteger(d.station)?d.station:0
  const stName=LANTERN_STATIONS[station]||'Ice Lantern'
  const sing=iceSing(w.time)
  if(sing.state==='booming'){
   return say({sound:'wood',snuffed:true,station,state:'booming',line:'The black ice booms underfoot at '+stName+' and gusts out your match. Stand still on the spruce boughs till the golden hum returns.'})
  }
  let prog=state[s.id+'.lanternRounds']
  if(!prog||prog.year!==yr)prog={year:yr,by:{}}
  const cur=prog.by[p.id]||{lit:[],score:0}
  if(cur.lit.includes(station)){
   return fail(stName+' is already glowing warm gold on your round ('+cur.lit.length+'/5 stations lit). Walk the spruce boughs to an unlit lantern.')
  }
  cur.lit=[...cur.lit,station]
  cur.score=(cur.score||0)+sing.pts
  const done=cur.lit.length>=5
  let isBest=false,totalRounds=0,roundScore=cur.score
  if(done){
   delete prog.by[p.id]
   let rec=state[spec.key]
   if(!rec||rec.year!==yr){
    const prev=rec?.entries?.length?pickWinner('lantern',rec.entries,rec.year):rec?.lastWinner||null
    rec={year:yr,entries:[],lastWinner:prev}
   }
   const existing=rec.entries.find(e=>e.id===p.id)
   isBest=!existing||roundScore>(existing.bestScore||0)
   if(existing){
    existing.name=who
    existing.rounds=(existing.rounds||0)+1
    if(isBest){existing.bestScore=roundScore;existing.day=day;existing.at=w.time}
   }else{
    rec.entries=[...rec.entries,{id:p.id,name:who,rounds:1,bestScore:roundScore,day,at:w.time}].slice(-24)
   }
   state[spec.key]=rec
   totalRounds=rec.entries.reduce((sum,e)=>sum+(e.rounds||0),0)
  }else{
   prog.by[p.id]=cur
  }
  state[s.id+'.lanternRounds']=prog
  state[s.id+'.lanternGlow']={at:w.time,station,litCount:done?5:cur.lit.length,who}
  state[s.id+'.'+d.id+'.at']=w.time
  const tone=sing.state==='singing'?'The ice shell rings clear gold as the wick catches (+3 resonance)':'The candle takes steady in clear frost (+2 resonance)'
  const line=done
   ?stName+' completes the cove ring! '+tone+'. Full 5-lantern promenade logged at '+roundScore+'/15 resonance ('+totalRounds+' cove '+(totalRounds===1?'round':'rounds')+').'+(isBest?' Brightest walk on the Lantern Roll!':'')
   :stName+' glows bright through the frozen shell! '+tone+'. ('+cur.lit.length+'/5 stations lit on this walk.)'
  return say({sound:done?'bell-ship':'fire',station,state:sing.state,pts:sing.pts,lit:done?5:cur.lit.length,done,score:roundScore,best:isBest,line})
 }
 if(d.do==='ringtoss'){
  const ck='ringtoss.'+s.id+'.'+p.id
  if(world.cool.get(ck)>w.time)return fail('Steady your wrist before the next ring.')
  world.cool.set(ck,w.time+1.1)
  const who=String(p.name||'Traveller').slice(0,32)
  const shot=ringTossThrow(w.time)
  let prog=state[s.id+'.ringRounds']
  if(!prog)prog={by:{}}
  const cur=prog.by[p.id]&&w.time-(prog.by[p.id].at||0)<45?prog.by[p.id]:{throws:0,hits:0,pts:0,at:w.time}
  cur.throws+=1
  if(shot.hit)cur.hits+=1
  cur.pts+=shot.pts
  cur.at=w.time
  const done=cur.throws>=3
  const hits=cur.hits,throws=cur.throws
  let prize=null,newKeep=false,rivalNote=''
  if(done){
   delete prog.by[p.id]
   const prevMatch=state[s.id+'.ringMatch']
   let beatRival=false
   if(prevMatch&&prevMatch.id!==p.id&&w.time-prevMatch.at<45){
    beatRival=hits>prevMatch.hits||(hits===prevMatch.hits&&cur.pts>prevMatch.pts)
    const tied=hits===prevMatch.hits&&cur.pts===prevMatch.pts
    rivalNote=beatRival
     ?' You beat '+prevMatch.name+' ('+hits+'/3 to '+prevMatch.hits+'/3)!'
     :tied
      ?' Dead tie with '+prevMatch.name+' at '+hits+'/3!'
      :' '+prevMatch.name+' still holds the match at '+prevMatch.hits+'/3 to your '+hits+'/3.'
    const other=world.active.get(prevMatch.id)
    if(other)world.msg(who+' finished Noelville Ring Toss with '+hits+'/3 against your '+prevMatch.hits+'/3.',beatRival?'aww':'applause',other.id)
    state[s.id+'.ringMatch']={id:p.id,name:who,hits,pts:cur.pts,at:w.time}
   }else{
    state[s.id+'.ringMatch']={id:p.id,name:who,hits,pts:cur.pts,at:w.time}
    rivalNote=hits>=2?' Beats the barker\u2019s 2-of-3 par!':' Barker\u2019s par is 2/3.'
   }
   prize=ringTossPrize(hits,beatRival)
   if(prize){
    p.keeps??=[]
    if(!p.keeps.includes(prize.keep)){p.keeps.push(prize.keep);newKeep=true;tell(world,p)}
   }
   if(d.flag&&!p.tales.includes(d.flag)){p.tales.push(d.flag);tell(world,p)}
  }else{
   prog.by[p.id]=cur
  }
  state[s.id+'.ringRounds']=prog
  state[s.id+'.ringtoss']={at:w.time,who,hit:shot.hit,tier:shot.tier,x:shot.x,throws,hits,done}
  state[s.id+'.'+d.id+'.at']=w.time
  const tossDesc=shot.tier==='bullseye'?'Clean ringer straight over the centre milk bottle!':shot.tier==='rim'?'The hemp ring bounces once and drops over a bottle neck!':'Clatter! The hemp ring skitters off the painted counter.'
  const prizeNote=done&&prize?(newKeep?' You win and keep '+prize.name+' (added to your Keepsakes)!':' Prize earned: '+prize.name+'.'):''
  const line=done
   ?tossDesc+' Round finished: '+hits+'/3 ringers.'+rivalNote+prizeNote
   :tossDesc+' ('+throws+'/3 thrown, '+hits+' landed. Watch the gliding ring for the next toss.)'
  return say({sound:done?(hits>=2?'cheer':hits>=1?'applause':'aww'):(shot.hit?'coin':'clatter'),hit:shot.hit,tier:shot.tier,throws,hits,done,keep:prize?.keep||null,line})
 }
 if(d.do==='striker'){
  const ck='striker.'+s.id+'.'+p.id
  if(world.cool.get(ck)>w.time)return fail('Let the iron puck slide back down the wire.')
  world.cool.set(ck,w.time+1.8)
  const who=String(p.name||'Traveller').slice(0,32)
  const res=strikerHit(w.time)
  const prevMatch=state[s.id+'.strikerMatch']
  let beatRival=false,rivalNote=''
  if(prevMatch&&prevMatch.id!==p.id&&w.time-prevMatch.at<45){
   beatRival=res.feet>prevMatch.feet
   const tied=res.feet===prevMatch.feet
   rivalNote=beatRival
    ?' You beat '+prevMatch.name+' ('+res.feet.toFixed(1)+' ft to '+prevMatch.feet.toFixed(1)+' ft)!'
    :tied
     ?' Dead tie with '+prevMatch.name+' at '+res.feet.toFixed(1)+' ft!'
     :' '+prevMatch.name+' still tops the board at '+prevMatch.feet.toFixed(1)+' ft.'
   const other=world.active.get(prevMatch.id)
   if(other)world.msg(who+' drove the High-Striker puck to '+res.feet.toFixed(1)+' ft against your '+prevMatch.feet.toFixed(1)+' ft.',beatRival?'aww':'applause',other.id)
  }else{
   beatRival=res.feet>=17.5
   rivalNote=res.feet>=17.5?' Tops Hector Gagnon\u2019s 17.5 ft logger mark!':' Hector\u2019s standing mark is 17.5 ft.'
  }
  state[s.id+'.strikerMatch']={id:p.id,name:who,feet:res.feet,at:w.time}
  const prize=strikerPrize(res.feet,res.bell,beatRival)
  let newKeep=false
  if(prize){
   p.keeps??=[]
   if(!p.keeps.includes(prize.keep)){p.keeps.push(prize.keep);newKeep=true;tell(world,p)}
  }
  if(d.flag&&!p.tales.includes(d.flag)){p.tales.push(d.flag);tell(world,p)}
  state[s.id+'.striker']={at:w.time,who,feet:res.feet,score:res.power,bell:res.bell,tier:res.tier}
  state[s.id+'.'+d.id+'.at']=w.time
  const swingDesc=res.bell
   ?'CLANG! The iron puck rockets all the way up the wire and rings Hector\u2019s brass crown bell at '+res.feet.toFixed(1)+' ft!'
   :res.tier==='high'
    ?'THWACK! The puck climbs high to '+res.feet.toFixed(1)+' ft, rattling the top bolts!'
    :res.tier==='mid'
     ?'Solid whack! The iron puck shoots halfway up the board to '+res.feet.toFixed(1)+' ft.'
     :'A polite thud. The puck hops to '+res.feet.toFixed(1)+' ft and slides meekly back down.'
  const prizeNote=prize?(newKeep?' You win and keep '+prize.name+' (added to your Keepsakes)!':' Prize earned: '+prize.name+'.'):''
  return say({sound:res.bell?'bell-town':res.tier==='high'?'applause':res.tier==='low'?'aww':'thump',feet:res.feet,score:res.power,bell:res.bell,keep:prize?.keep||null,line:swingDesc+rivalNote+prizeNote})
 }
 if(d.do==='fortune'){
  const n=own[key]=(own[key]||0)+1
  if(d.flag&&!p.tales.includes(d.flag)){p.tales.push(d.flag);tell(world,p)}
  const line=wrongFortune(w.time,weatherAt(w.time,s.x,s.z),n)
  return say({sound:'page',line})
 }
 if(d.do==='toll'){
  const v=q.ride&&(w.province.vehicles?.[q.ride]||world.traffic?.get(q.ride)?.v)
  const friend=[...world.active.values()].find(o=>o.id!==p.id&&o.travel&&Math.hypot(o.travel.x-q.x,o.travel.z-q.z)<16)
  const hasMailShoe=!!(p.keeps?.includes('scollard-mail-horseshoe')||p.tales?.includes('scollard-took-shoe'))
  const hasCopperPass=!!p.keeps?.includes('scollard-copper-pass')
  const isKnown=!!p.tales?.includes('scollard-pumped-forge')
  const isRegular=!!p.tales?.includes('scollard-regular-pass')
  const alreadyCaughtInDitch=!!p.tales?.includes('scollard-ditch-caught')
  const crossKey=s.id+'.tollCrossings'
  const crossings=(own[crossKey]||0)+(d.mode==='pay'||!d.mode?1:0)
  const res=scollardTollDecision(d.mode||'pay',{
   vehicleKind:v?.kind||null,
   speed:v?.v||0,
   crossings,
   hasFriend:!!friend,
   friendName:friend?.name||'',
   gold:p.gold||0,
   hasMailShoe,
   hasCopperPass,
   isKnown,
   isRegular,
   alreadyCaughtInDitch,
   isEvening:isNight(w.time),
   isRain:weatherAt(w.time,s.x,s.z).rain>.1
  })
  if(res.paid>0)pay(p,{gold:res.paid})
  if(res.rewardKeep){
   p.keeps??=[]
   if(!p.keeps.includes(res.rewardKeep)){p.keeps.push(res.rewardKeep);tell(world,p)}
  }
  if(res.rewardGoods){give(p,res.rewardGoods);tell(world,p)}
  if(res.barOpens){
   own[crossKey]=crossings
   state[s.id+'.tollOpen']=w.time+22
   state[s.id+'.'+d.id+'.at']=w.time
  }
  if(res.flag&&!p.tales.includes(res.flag)){p.tales.push(res.flag);tell(world,p)}
  return say({sound:res.sound,toll:res.kind,paid:res.paid,keep:res.rewardKeep||null,barOpens:res.barOpens,muddyBoots:res.muddyBoots,line:res.line})
 }
 if(d.do==='scollard-forge'){
  const n=own[key]=(own[key]||0)+1
  const res=scollardForgeOutcome(n,{
   isEvening:isNight(w.time),
   isRain:weatherAt(w.time,s.x,s.z).rain>.1,
   hasCorkscrewNail:!!p.keeps?.includes('scollard-corkscrew-nail'),
   gotSmokePot:!!own[s.id+'.gotSmokePot']
  })
  if(res.rewardKeep){
   p.keeps??=[]
   if(!p.keeps.includes(res.rewardKeep)){p.keeps.push(res.rewardKeep);tell(world,p)}
  }
  if(res.rewardGoods){
   if(res.rewardGoods.smokepot)own[s.id+'.gotSmokePot']=1
   give(p,res.rewardGoods);tell(world,p)
  }
  state[s.id+'.forgeBurstAt']=w.time
  state[s.id+'.forgeOutcome']=res.kind
  state[s.id+'.'+d.id+'.at']=w.time
  if(res.flag&&!p.tales.includes(res.flag)){p.tales.push(res.flag);tell(world,p)}
  return say({sound:res.sound,outcome:res.kind,n,keep:res.rewardKeep||null,line:res.line})
 }
 if(d.do==='scollard-gag'){
  const active=(state[s.id+'.gagChaosAt']??-999)+28>w.time
  const level=active?Math.min(3,(state[s.id+'.gagLevel']||0)+1):1
  const res=scollardCounterweightSabotage(level)
  state[s.id+'.gagChaosAt']=w.time
  state[s.id+'.gagLevel']=level
  state[s.id+'.'+d.id+'.at']=w.time
  if(res.flag&&!p.tales.includes(res.flag)){p.tales.push(res.flag);tell(world,p)}
  return say({sound:res.sound,level,line:res.line})
 }
 if(d.do==='veuve-gag'){
  const active=(state[s.id+'.gagChaosAt']??-999)+28>w.time
  const level=active?Math.min(3,(state[s.id+'.gagLevel']||0)+1):1
  const res=veuveHoistSabotage(level)
  state[s.id+'.gagChaosAt']=w.time
  state[s.id+'.gagLevel']=level
  state[s.id+'.'+d.id+'.at']=w.time
  if(res.flag&&!p.tales.includes(res.flag)){p.tales.push(res.flag);tell(world,p)}
  return say({sound:res.sound,level,line:res.line})
 }
 if(d.do==='veuve-weigh'){
  const n=own[key]=(own[key]||0)+1
  const v=q.ride&&(w.province.vehicles?.[q.ride]||world.traffic?.get(q.ride)?.v)
  const res=veuveWeighOutcome(n,{
   isVehicle:!!v,
   hasBrassPoise:!!p.keeps?.includes('veuve-brass-poise')
  })
  if(res.rewardKeep){
   p.keeps??=[]
   if(!p.keeps.includes(res.rewardKeep)){p.keeps.push(res.rewardKeep);tell(world,p)}
  }
  if(res.rewardGoods){give(p,res.rewardGoods);tell(world,p)}
  state[s.id+'.weighKickAt']=w.time
  state[s.id+'.weighOutcome']=res.kind
  state[s.id+'.'+d.id+'.at']=w.time
  if(res.flag&&!p.tales.includes(res.flag)){p.tales.push(res.flag);tell(world,p)}
  return say({sound:res.sound,outcome:res.kind,n,keep:res.rewardKeep||null,line:res.line})
 }
 if(d.do==='veuve-brand'){
  const n=own[key]=(own[key]||0)+1
  const res=veuveBrandOutcome(n,{
   hasCrookedBrand:!!p.keeps?.includes('veuve-crooked-brand'),
   gotSmokePot:!!own[s.id+'.gotSmokePot']
  })
  if(res.rewardKeep){
   p.keeps??=[]
   if(!p.keeps.includes(res.rewardKeep)){p.keeps.push(res.rewardKeep);tell(world,p)}
  }
  if(res.rewardGoods){
   if(res.rewardGoods.smokepot)own[s.id+'.gotSmokePot']=1
   give(p,res.rewardGoods);tell(world,p)
  }
  state[s.id+'.brandBurstAt']=w.time
  state[s.id+'.brandOutcome']=res.kind
  state[s.id+'.'+d.id+'.at']=w.time
  if(res.flag&&!p.tales.includes(res.flag)){p.tales.push(res.flag);tell(world,p)}
  return say({sound:res.sound,outcome:res.kind,n,keep:res.rewardKeep||null,line:res.line})
 }
 if(d.do==='wolseley-gag'){
  const active=(state[s.id+'.gagChaosAt']??-999)+28>w.time
  const level=active?Math.min(3,(state[s.id+'.gagLevel']||0)+1):1
  const res=wolseleyTarSabotage(level)
  state[s.id+'.gagChaosAt']=w.time
  state[s.id+'.gagLevel']=level
  state[s.id+'.'+d.id+'.at']=w.time
  if(res.flag&&!p.tales.includes(res.flag)){p.tales.push(res.flag);tell(world,p)}
  return say({sound:res.sound,level,line:res.line})
 }
 if(d.do==='wolseley-sluice'){
  const n=own[key]=(own[key]||0)+1
  const res=wolseleySluiceOutcome(n,{
   hasCaulkedBoot:!!p.keeps?.includes('wolseley-caulked-boot')
  })
  if(res.rewardKeep){
   p.keeps??=[]
   if(!p.keeps.includes(res.rewardKeep)){p.keeps.push(res.rewardKeep);tell(world,p)}
  }
  if(res.rewardGoods){give(p,res.rewardGoods);tell(world,p)}
  state[s.id+'.sluiceRushAt']=w.time
  state[s.id+'.sluiceOutcome']=res.kind
  state[s.id+'.'+d.id+'.at']=w.time
  if(res.flag&&!p.tales.includes(res.flag)){p.tales.push(res.flag);tell(world,p)}
  return say({sound:res.sound,outcome:res.kind,n,keep:res.rewardKeep||null,line:res.line})
 }
 if(d.do==='wolseley-tar'){
  const n=own[key]=(own[key]||0)+1
  const res=wolseleyTarOutcome(n,{
   hasTarLadle:!!p.keeps?.includes('wolseley-tar-ladle'),
   gotSmokePot:!!own[s.id+'.gotSmokePot']
  })
  if(res.rewardKeep){
   p.keeps??=[]
   if(!p.keeps.includes(res.rewardKeep)){p.keeps.push(res.rewardKeep);tell(world,p)}
  }
  if(res.rewardGoods){
   if(res.rewardGoods.smokepot)own[s.id+'.gotSmokePot']=1
   give(p,res.rewardGoods);tell(world,p)
  }
  state[s.id+'.tarBurstAt']=w.time
  state[s.id+'.tarOutcome']=res.kind
  state[s.id+'.'+d.id+'.at']=w.time
  if(res.flag&&!p.tales.includes(res.flag)){p.tales.push(res.flag);tell(world,p)}
  return say({sound:res.sound,outcome:res.kind,n,keep:res.rewardKeep||null,line:res.line})
 }
 if(d.do==='heliograph'){
  const n=own[key]=(own[key]||0)+1
  const res=wolseleyHeliographReply(n,{
   isRain:weatherAt(w.time,s.x,s.z).rain>.1,
   isEvening:isNight(w.time),
   alreadyWonBet:!!p.tales?.includes('wolseley-octave-bet')
  })
  if(res.rewardGold>0){give(p,{gold:res.rewardGold});tell(world,p)}
  state[s.id+'.helioReplyAt']=w.time
  state[s.id+'.'+d.id+'.at']=w.time
  if(d.flag&&!p.tales.includes(d.flag)){p.tales.push(d.flag);tell(world,p)}
  if(res.flag&&!p.tales.includes(res.flag)){p.tales.push(res.flag);tell(world,p)}
  return say({sound:res.sound,n,rewardGold:res.rewardGold||0,line:res.line})
 }
 if(m===s.bar){
  const book=w.province.sites,k=s.id+'.'+d.id
  book.open[k]=true
  ;(book.motion??={})[k]={from:0,at:Date.now(),ms:950}
 }
 if(gate||m===s.bar)state[s.id+'.bar']=w.time
 const n=own[key]=(own[key]||0)+1,all=state[key]=(state[key]||0)+1
 const lines=(d.winter&&calendar(w).season==='Winter'&&d.winter)||(d.rain&&weatherAt(w.time,s.x,s.z).rain>.1&&d.rain)||(d.night&&isNight(w.time)&&d.night)||(n>1&&d.again)||d.lines
 let line=Array.isArray(lines)?lines[((d.shared?all:n)-1)%lines.length]:lines
 if(timed.has(d.id))state[s.id+'.'+d.id+'.at']=w.time
 if(d.id==='ring-six'||d.id==='hear-tail')state[s.id+'.stir']=w.time
 if(d.id==='light-lily')state[s.id+'.lit']=w.time
 if(s.id==='half-bridge'&&d.id==='fund-half'){const b=state['half-bridge.planks']??={by:[]};if(!b.by.includes(p.id))b.by.push(p.id)}
 if(d.do==='shout'&&typeof d.words==='string'){
  const history=calls(s,w),last=history.findLast(c=>w.time-c.at>=2400&&words(s,c))
  if(last)line=words(s,last)
  state[s.id+'.echo']=[...history.slice(-31),{at:w.time,id:m.id}]
  say({call:d.words})
 }
 let inOrder=true
 if(d.order){
  const k=s.id+'.tune'
  own[k]=(own[k]||0)+1===d.order?d.order:+(d.order===1)
  inOrder=own[k]===d.order
  if(inOrder&&d.finish){line=d.finish;own[k]=0}
 }
 if(inOrder&&!course&&d.flag&&!p.tales.includes(d.flag)){p.tales.push(d.flag);tell(world,p)}
 if(inOrder&&d.heard&&!p.heard.includes(d.heard)){p.heard.push(d.heard);tell(world,p)}
 if(d.do==='drink')p.stamina=100
 if(d.do==='wave')signAction(world,p,{k:d.do})
 if(secs){
  const k=d.do==='dance'?'dance':'sit'
  p.doing={k,x:q.x,y:q.y+.45,z:q.z,yaw:q.yaw,track:{site:s.id,mark:m.id,slot,start:w.time,until:w.time+secs}}
 }
 if(s.drift&&d.do==='board')tie(world,p,s,m)
 if(course){
  if(s.drift)state[s.id+'.drift']={boat:q.row,pause:w.time,until:w.time+4,delay:0}
  const {x,z}=markAt(s,d.to)
  p.course={site:s.id,mark:m.id,start:w.time,x,z,boat:q.row}
 }else if(d.to){
  const o=d.to,at=markAt(s,{...o,y:wonderHeight(s,o)})
  Object.assign(q,at,{depth:0,swim:false})
  if(o.a!=null)q.yaw=Math.PI-o.a-s.yaw
  p.walkAt=w.time;p.walkCredit=1
  world.emit({type:'expedition',only:p.id,travel:q,district:p.district,atYard:false})
 }
 const feet=(d.feet??12)+(d.shared?all:n)-1
 const local=d.do==='play'&&d.note!=null||d.id==='clang-firebox'||d.id==='pull-mudhen'
 say({sound:local?'':d.sound||sounds[d.do]||'wood',answer:d.answer,chord:!!(d.order&&d.finish&&inOrder),n:d.note??0,line:line?.replaceAll('{n}',n).replaceAll('{all}',all).replaceAll('{feet}',feet)})
}

// A crossing is finished in the same skiff. Nobody gets a free trip overland.
export function crossLine(world,p,tell){
 const c=p.course,q=p.travel
 if(!q||q.row!==c.boat||p.hp<=0){delete p.course;delete p._pairHp;return}
 const s=siteById.get(c.site),d=s?.marks.find(m=>m.id===c.mark)?.doing
 if(!d){delete p.course;delete p._pairHp;return}
 if(s.drift){
  const tow=world.w.province.sites.state[s.id+'.drift']
  if(tow?.boat!==c.boat||tow.pause!==c.start){delete p.course;return}
  tow.until=world.w.time+4
 }
 const radius=d.do==='race'?6.5:5
 if(Math.hypot(q.x-c.x,q.z-c.z)>radius)return
 delete p.course
 delete p._pairHp
 if(s.drift){
  // Leave the tow where it came to rest. Snapping to the waypoint
  // here would drive her straight through the boat that brought her.
  const t=world.w.time,{x,z,yaw}=s.drift(t,world.w)
  world.w.province.sites.state[s.id+'.drift']={pause:t,until:t+180,delay:t,moored:{x,z,yaw}}
 }
 if(d.flag&&!p.tales.includes(d.flag)){p.tales.push(d.flag);tell(world,p)}
 const elapsed=(world.w.time-c.start).toFixed(1)
 if(c.pair!=null){
  const winner=beaten.get(c)
  const other=world.active.get(c.pair)
  if(!winner){
   const rival=other?.name||'your rival'
   world.msg('Winnie rings the dishpan! You beat '+rival+' to the spar buoy in '+elapsed+' seconds.','bell-ship',p.id)
   if(other?.course?.pair===p.id&&other.course.start===c.start){
    beaten.set(other.course,p.name)
    world.msg('Winnie rings the dishpan! '+p.name+' reached the spar buoy first in '+elapsed+' seconds. Pull through to finish!','bell-ship',other.id)
   }
  }else{
   world.msg('You clear the spar buoy in '+elapsed+' seconds, just behind '+winner+'.','bell-ship',p.id)
  }
  return
 }
 if(c.solo){
  const beat=c.beat||18,dt=world.w.time-c.start
  const rival=d.pair?.residentName||'your rival'
  const line=dt<=beat
   ?'Winnie rings the dishpan! You beat '+rival+' to the spar buoy in '+elapsed+' seconds.'
   :'Winnie rings the dishpan! You cleared the spar buoy in '+elapsed+' seconds, behind '+rival+' ('+beat+' s).'
  world.msg(line,'bell-ship',p.id)
  return
 }
 const stamp=d.do==='race'?' '+elapsed+' seconds.':''
 world.msg((d.finish||'You are across.')+stamp,'bell-ship',p.id)
}

import {roadThreat} from '../shared/marches.js'
import {companies,companyAt,canHelpCompany} from '../shared/wayfarers.js'
export function helpCompany(world,p,id){
 if(!companies.includes(id)||p.doing||p.travel?.ride)return
 const {w}=world,o=companyAt(id,w)
 if(!canHelpCompany(p.travel,o)||roadThreat(w,p.travel))return
 const state=w.province.sites.state,key='road.'+id,entry={at:w.time}
 if(id==='house')entry.gain=(state[key]?.gain||0)+6
 if(id==='postman')Object.assign(entry,{dir:-o.dir,phase:o.phase})
 state[key]=entry
 for(const q of world.active.values()){
  const v=q.travel
  if(v&&Math.hypot(v.x-o.x,v.z-o.z)<32)world.msg(o.answer,o.sound,q.id)
 }
}

// A day in the book belongs to the person who was there. It is neither
// announced nor given to the rest of their party.
const passing=new WeakMap()
export function meetOddities(p,w,q,site){
 if(p.flight||p.soar||q.cave||reserveAt(q.x,q.z))return false
 const days=p.oddDays??=[],before=days.length
 function remember(id){
  if(!days.some(d=>d[0]===id))days.push([id,w.time])
 }
 // The ordinary ship lookout skips small sites. A sailor can still
 // pass through the church window without tying up.
 if(!p.travel&&!site?.drift)site=siteAt(q.x,q.z)||site
 const animal=site?.settle?.wildlife
 if(animal?.reach){
  const at=markAt(site,animal),state=w.province.sites.state,key=site.id+'.stir'
  if(Math.hypot(at.x-q.x,at.z-q.z)<animal.reach&&w.time-(state[key]??-100)>60)state[key]=w.time
 }
 if(site?.bar){
  const book=w.province.sites,k=site.id+'.'+site.bar.doing.id
  if(book.open[k]&&w.time-book.state[site.id+'.bar']>16){
   delete book.open[k]
   delete book.motion?.[k]
  }
 }
 if(site&&!site.gone&&oddThings.has(site.id)&&(site.drift||Math.hypot(site.x-q.x,site.z-q.z)<site.r+4))remember(site.id)
 let road=passing.get(w)
 if(road?.time!==w.time){
  road={time:w.time,all:companies.map(id=>companyAt(id,w))}
  passing.set(w,road)
 }
 for(const o of road.all){
  if(o.packet||Math.abs(q.y-o.y)>14||Math.hypot(o.x-q.x,o.z-q.z)>(o.id==='house'||o.id==='circus'?36:24))continue
  if(!reserveAt(o.x,o.z))remember('road.'+o.id)
 }
 return days.length>before
}
