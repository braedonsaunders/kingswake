import {learn,perk} from '../shared/growth.js'
import {valuables,cargoNames} from '../shared/goods.js'
import {quayGuard} from '../shared/citizens.js'
import {stallsOpen} from '../shared/attend.js'
import {newItem} from '../shared/kit.js'
import {whereabouts} from '../shared/crewmates.js'
import {crowns,silver} from '../shared/purse.js'
import {castDrift} from './encounters.js'
import {refuge} from '../shared/encounters.js'
import {give as credit,reward as award} from './goods.js'
import {charts,chartWing,readable,reachChest,slipsFound,missingPins,finds,fares,bottleAt,adrift,hoards,hoardIds,letters,wishes,strays} from '../shared/treasure.js'
import {siteById,sites} from '../shared/sites.js'
import {isNight} from '../shared/talk.js'
import {townAt} from '../shared/lakeside.js'

const {hypot,sin,cos,random,floor}=Math
const any=a=>a[floor(random()*a.length)]

// A drawing of somewhere. Each hoard is in the ground once for the whole crew,
// so nobody is ever given the way to a hole.
export function grantMap(world,p,id){
 const found=world.w.province.sites.found,open=hoardIds.filter(k=>k!=='fare'&&!found['hoard.'+k]&&!p.maps.includes(k))
 if(!open.length)return false
 const k=open.includes(id)?id:any(open)
 p.maps.push(k)
 world.emit({type:'map',only:p.id,id:k})
 return k
}

// One roll per victory. Never issue a second copy of a sheet already
// carried by that sailor or a chart for a chest that has been opened.
export function pirateMap(world,p,odds){
 if(p&&world.w.province&&random()<odds&&grantMap(world,p))world.tell(p)
}
export function treasureAction(world,p,a){
 if(a.op==='receipt'){
  const q=p.travel,w=world.w
  if(!q||p.hp<=0||!stallsOpen(w.time)||slipsFound(w).length!==4||!quayGuard(townAt(world.atlas,q.x,q.z),w,q))return
  if(!p.maps.includes('fare'))p.maps.push('fare')
  if(p.tales.includes('joined.crown.fare'))return
  p.tales.push('joined.crown.fare')
  world.tell(p)
  return world.emit({type:'map',only:p.id,id:'fare',joined:true})
 }
 if(typeof a.id!=='string'||!p.maps.includes(a.id)||!Object.hasOwn(hoards,a.id))return
 if(a.op==='unfold'){
  const h=hoards[a.id],seam='joined.'+h.half,wing=h.half&&chartWing(p,a.id)
  if(wing&&!p.tales.includes(seam)){
   // Both owners must actually unfold their paper. Clan copies alone
   // cannot supply the missing piece.
   const spread='spread.'+a.id
   if(!p.tales.includes(spread))p.tales.push(spread)
   const mate=(p.kin||[]).map(id=>world.active.get(id)).find(q=>q?.maps.includes(a.id)&&q.tales.includes(spread)&&chartWing(q,a.id)===(wing==='left'?'right':'left'))
   if(mate){
    p.tales.push(seam)
    world.emit({type:'map',only:p.id,id:a.id,joined:true})
   }
   world.tell(p)
  }
  for(const id of p.kin||[]){
   const friend=world.active.get(id)
   if(!friend)continue
   let changed=false
   if(!friend.maps.includes(a.id)){
    friend.maps.push(a.id);changed=true
    world.emit({type:'map',only:id,id:a.id,shared:true})
   }
   if(h.half&&p.tales.includes(seam)&&!friend.tales.includes(seam)){
    friend.tales.push(seam);changed=true
    world.emit({type:'map',only:id,id:a.id,joined:true})
   }
   if(changed)world.tell(friend)
  }
  return
 }
 const id=a.id,h=charts[id]
 if(!h||reachChest(world.w,p,p.travel,world.atlas)?.id!==id)return
 if(h.grave){
  if(a.op==='leave'){
   world.w.province.sites.found['hoard.'+id]=p.name
   world.w.province.sites.state['rest.'+id]=true
   world.msg('The board stands straight again. The seal is unbroken.','page',p.id)
   grantMap(world,p)
   return world.tell(p)
  }
  if(a.op==='dig'&&!p.tales.includes('read.'+id)){
   p.tales.push('read.'+id);world.tell(p)
   world.msg('The seal is at your feet. Use a spade to break it.','page',p.id)
  }
  return
 }
 if(a.op!=='open')return
 const pins=missingPins(world.w,h)
 if(pins.length){
  const next=pins.find(k=>!p.maps.includes(k))
  if(next){grantMap(world,p,next);world.tell(p)}
  return world.msg('Three pins fit the lid. Find the other crew at Doster’s Narrow, Northwest Bay and Iron Island. Still missing: '+pins.length+'.','page',p.id)
 }
 if(h.frost&&!p.tales.includes('frozen.'+id)){
  p.tales.push('frozen.'+id)
  world.tell(p)
  return world.msg('The lock is frozen. Carry the box to a lit fire and thaw it there.','page',p.id)
 }
 return uncover(world,p,id,h.frost?p.travel:h)
}

// Called wherever the lakeside has been dug. The spade does not need to know why.
export function digHoard(world,p,hit){
 const book=world.w.province.sites
 for(const id of hoardIds){
  const h=hoards[id]
  if(h.bed!=null||h.cache||book.found['hoard.'+id]||hypot(h.x-hit.x,h.z-hit.z)>3.4)continue
  if(h.grave&&!p.tales.includes('read.'+id))continue
  if(charts[id]&&(!p.maps.includes(id)||!readable(h,p,world.w)))continue
  return uncover(world,p,id,hit)
 }
 return false
}
// Divide sealed cargo, never fractional bars. A winning crew takes the
// ingot first. Divide the remaining seals as evenly as their sizes permit.
const seals=['captainPouch','pursePouch','coinPouch'].map(k=>[k,valuables[k].silver/valuables.coinPouch.silver])
export function divideChest(value,count){
 const shares=Array.from({length:count},()=>({}))
 const total=silver(value),ingot=valuables.goldBar.silver,small=valuables.coinPouch.silver
 const bar=total-ingot>=small*(count-1)
 if(bar)shares[0].goldBar=1
 const units=(total-(bar?ingot:0))/small
 const start=bar&&count>1?1:0,crew=count-start
 for(let i=start;i<count;i++){
  let left=floor(units/crew)+(i-start<units%crew?1:0)
  for(const [key,size] of seals){
   if(left>=size)shares[i][key]=floor(left/size)
   left%=size
  }
 }
 return shares
}
function uncover(world,p,id,hit){
  const h=hoards[id],book=world.w.province.sites
  const late=h.rival&&world.w.time>=book.state['race.'+id]
  const gold=late?floor(h.gold/2):h.gold
  book.found['hoard.'+id]=p.name
  learn(world,p,'salvaging',120,'dig:'+id)
  const origin=h.frost?hit:h,near=[p]
  for(const q of world.active.values()){
   const at=charts[id]?whereabouts(q):q.travel
   if(q!==p&&at&&hypot(at.x-origin.x,at.z-origin.z)<80)near.push(q)
  }
  if(h.frost)p.tales=p.tales.filter(t=>t!=='frozen.'+id)
  if(h.slip!=null){
   const full=slipsFound(world.w).length===4
   for(const q of near){
    if(!q.maps.includes(id))q.maps.push(id)
    if(full&&!q.maps.includes('fare'))q.maps.push('fare')
    world.tell(q)
    world.emit({type:'fished',only:q.id,k:'letter',title:'Fare received · '+slipsFound(world.w).length+' of 4',text:fares[h.slip],note:full?charts.fare.text:'Filed in the Lake Book'})
   }
   return true
  }
  const shares=charts[id]?divideChest(gold,near.length):null
  if(!shares)credit(p,{gold})
  for(const [i,q] of near.entries()){
   if(shares){
    award(world,q,shares[i])
    const items=Object.entries(shares[i]),worth=items.reduce((sum,[k,n])=>sum+n*valuables[k].silver,0)
    world.msg('Your share · '+worth+' silver in '+items.map(([k,n])=>n+' × '+cargoNames[k]).join(' · '),'success',q.id)
    world.tell(q)
   }else credit(q,{gold:14})
   if(h.find){
    const k=h.find,[name,tier,history]=finds[k]
    if(!(q.gear[k]>=tier)){
     q.gear[k]=tier;(q.condition??={})[k]=100;newItem(q,k)
    }
    if(!q.tales.includes('relic.'+k))q.tales.push('relic.'+k)
    if(!q.maps.includes(id))q.maps.push(id)
    world.tell(q)
    world.msg(name+' · '+history,'treasure',q.id)
   }
  }
  if(late)world.msg('The other crew took half. You kept the brass pin.','success',p.id)
  else if(!shares)world.msg(p.name+' recovered '+crowns(gold),'success')
  world.emit({type:'hoard',id,by:p.id,x:hit.x,y:hit.y??world.atlas.height(hit.x,hit.z),z:hit.z,gold,cargo:!!shares})
  const dug=hoardIds.filter(k=>book.found['hoard.'+k]).length
  if(dug===5||dug===16||dug===hoardIds.length)for(const q of near)if(!q.keeps.includes('spade'))q.keeps.push('spade')
  // One drawing very often has another one folded inside it.
  if(random()<.6)grantMap(world,p)
  world.tell(p)
  return true
}

const races=Object.entries(charts).filter(([,h])=>h.rival)
// Things met on open water, a few hundred metres ahead of whoever is sailing.
export function tickDrift(world){
 const {w,atlas}=world,v=w.province,t=w.time
 const list=v.drift??=[],whole=floor(t)!==floor(t-.1)
 if(whole)for(const [id,h] of races){
  const book=v.sites,key='race.'+id
  if(book.found['hoard.'+id]){delete book.state[key];continue}
  const close=[...world.active.values()].filter(p=>{
   const at=whereabouts(p)
   return at&&hypot(at.x-h.x,at.z-h.z)<95&&p.maps.includes(id)&&!missingPins(w,h).length
  })
  if(!close.length)continue
  if(!book.state[key]){
   book.state[key]=t+42
   for(const p of close)world.msg('Another crew has your chart. Reach the box in 42 seconds or split the take.','bell',p.id)
  }
 }
 if(!whole&&!list.length)return
 if(whole)for(let i=list.length;i--;){
  const o=list[i]
  if(o.t>=t)continue
  if(o.k==='bottle'&&[...world.active.values()].some(p=>p.travel&&Math.hypot(o.x-p.travel.x,o.z-p.travel.z)<18))continue
  list.splice(i,1)
 }
 for(const p of world.active.values()){
  // A ship left at anchor cannot collect a swimmer's bottle.
  const s=p.ship,q=p.travel,boat=!q&&s?.active&&!s.yard?s:null
  if(q&&(q.swim||q.row)&&p.hp>0)for(const o of list.slice())if(o.k!=='stray'&&o.k!=='bottle'&&hypot(o.x-q.x,o.z-q.z)<(q.row?9:4.5))meet(world,p,o)
  if(!boat||p.hp<=0)continue
  for(const o of list.slice())if(hypot(o.x-boat.x,o.z-boat.z)<adrift[o.k].near+(boat.length||16)*.3)meet(world,p,o)
  if(!whole)continue
  const night=isNight(t),kinds=Object.entries(adrift).filter(([,o])=>!o.night||night)
  castDrift(world,p,kinds,kind=>{
  for(let i=0;i<14;i++){
   const a=(boat.yaw||0)+(random()-.5)*1.1,d=170+random()*150,x=boat.x+sin(a)*d,z=boat.z-cos(a)*d
   if(refuge(world,{x,z},true)||atlas.fast(x,z)>-1.6||townAt(atlas,x,z)||sites.some(q=>hypot(q.x-x,q.z-z)<q.r+20))continue
   list.push({id:floor(t*10)+'.'+floor(random()*1e4),k:kind,x:+x.toFixed(1),z:+z.toFixed(1),a:+(random()*6.28).toFixed(2),t:t+260})
   world.emit({type:'adrift',only:p.id,k:kind,x,z})
   return true
  }
  })
 }
}
export function takeBottle(world,p,id){
 if(p.hp<=0)return
 const o=bottleAt(world.w.province.drift,p.travel)
 if(!o||o.id!==id)return world.msg('That bottle is out of reach.','',p.id)
 meet(world,p,o)
}
function meet(world,p,o){
 const {w}=world,list=w.province.drift
 list.splice(list.indexOf(o),1)
 learn(world,p,'salvaging',o.k==='crate'?55:25,'drift:'+o.k)
 if(o.k==='crate'&&perk(p,'cratePegs'))award(world,p,{peg:2})
 const say=(title,text,extra)=>world.emit({type:'fished',only:p.id,k:o.k,title,text,x:o.x,z:o.z,...extra})
 if(o.k==='bottle'){
  if(random()>=.42||!grantMap(world,p))say('A letter in a bottle',fresh(p,'letter.',letters))
 }
 if(o.k==='lantern'){credit(p,{gold:2});say('A wish',"“"+fresh(p,'wish.',wishes)+"”")}
 if(o.k==='crate'){
  const k=any(['wood','stone','food','ore']),n={wood:9,stone:7,food:7,ore:4}[k]
  award(world,p,{[k]:n});say('Cargo, adrift','Nobody’s, now. +'+n+' '+({wood:'timber',ore:'iron',food:'provisions'}[k]||k)+' for the stores.')
 }
 if(o.k==='stray'){
  const gold=6+floor(random()*9),news=sites.filter(s=>!s.secret&&s.rumour&&!p.sights.includes(s.id)&&!p.heard.includes(s.id)),s=news.length&&any(news)
  credit(p,{gold});credit(p,{gold:6})
  if(s)p.heard.push(s.id)
  say('Safe aboard',any(strays)[0]+(s?'<br><br>“'+siteById.get(s.id).rumour+'”':''),{note:'+'+crowns(gold+6)})
 }
 world.tell(p)
}
// The next one that this player has not read yet, before any of them comes round again.
function fresh(p,key,list){
 const left=list.map((_,i)=>i).filter(i=>!p.tales.includes(key+i)),i=left.length?any(left):floor(random()*list.length)
 if(left.length)p.tales.push(key+i)
 return list[i]
}
