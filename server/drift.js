import {whereabouts} from '../shared/crewmates.js'
import {castDrift} from './encounters.js'
import {refuge} from '../shared/encounters.js'
import {give as credit,reward as award} from './goods.js'
import {charts,readable,reachChest,bottleAt,adrift,hoards,hoardIds,letters,wishes,strays} from '../shared/treasure.js'
import {siteById,sites} from '../shared/sites.js'
import {isNight} from '../shared/talk.js'
import {townAt} from '../shared/lakeside.js'

const {hypot,sin,cos,random,floor}=Math
const any=a=>a[floor(random()*a.length)]

// A drawing of somewhere. Each hoard is in the ground once for the whole crew,
// so nobody is ever given the way to a hole.
export function grantMap(world,p,id){
 const found=world.w.province.sites.found,open=hoardIds.filter(k=>!found['hoard.'+k]&&!p.maps.includes(k))
 if(!open.length)return false
 const k=open.includes(id)?id:any(open)
 p.maps.push(k)
 world.emit({type:'map',only:p.id,id:k})
 return k
}

// One roll per victory. Never issue a second copy of a sheet already
// carried by that sailor or a chart for a chest that has been opened.
export function pirateMap(world,p,odds){
 if(p&&random()<odds&&grantMap(world,p))world.tell(p)
}
export function treasureAction(world,p,a){
 if(typeof a.id!=='string'||!p.maps.includes(a.id)||!Object.hasOwn(hoards,a.id))return
 if(a.op==='unfold'){
  const h=hoards[a.id]
  for(const id of p.kin||[]){
   const friend=world.active.get(id)
   if(!friend)continue
   let changed=false
   if(!friend.maps.includes(a.id)){
    friend.maps.push(a.id);changed=true
    world.emit({type:'map',only:id,id:a.id,shared:true})
   }
   const seam='joined.'+h.half
   if(h.half&&p.tales.includes(seam)&&!friend.tales.includes(seam)){friend.tales.push(seam);changed=true}
   if(changed)world.tell(friend)
  }
  return
 }
 if(a.op==='open'&&reachChest(world.w,p,p.travel,world.atlas)?.id===a.id)return uncover(world,p,a.id,hoards[a.id])
}

// Called wherever the lakeside has been dug. The spade does not need to know why.
export function digHoard(world,p,hit){
 const book=world.w.province.sites
 for(const id of hoardIds){
  const h=hoards[id]
  if(h.bed!=null||h.cache||book.found['hoard.'+id]||hypot(h.x-hit.x,h.z-hit.z)>3.4)continue
  if(charts[id]&&(!p.maps.includes(id)||!readable(h,p,world.w)))continue
  return uncover(world,p,id,hit)
 }
 return false
}
function uncover(world,p,id,hit){
  const h=hoards[id],book=world.w.province.sites
  book.found['hoard.'+id]=p.name
  const near=[...world.active.values()].filter(q=>{
   const at=charts[id]?whereabouts(q):q.travel
   return q===p||at&&hypot(at.x-h.x,at.z-h.z)<80
  })
  credit(p,{gold:h.gold})
  for(const q of near)credit(q,{gold:14})
  world.msg(p.name+' dug up '+h.gold+' crowns','success')
  world.emit({type:'hoard',id,by:p.id,x:hit.x,y:hit.y??world.atlas.height(hit.x,hit.z),z:hit.z,gold:h.gold})
  const dug=hoardIds.filter(k=>book.found['hoard.'+k]).length
  if(dug===5||dug===16||dug===hoardIds.length)for(const q of near)if(!q.keeps.includes('spade'))q.keeps.push('spade')
  // One drawing very often has another one folded inside it.
  if(random()<.6)grantMap(world,p)
  world.tell(p)
  return true
}

// Things met on open water, a few hundred metres ahead of whoever is sailing.
export function tickDrift(world){
 const {w,atlas}=world,v=w.province,t=w.time
 const list=v.drift??=[],whole=floor(t)!==floor(t-.1)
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
  say('Safe aboard',any(strays)[0]+(s?'<br><br>“'+siteById.get(s.id).rumour+'”':''),{note:'+'+(gold+6)+' crowns'})
 }
 world.tell(p)
}
// The next one that this player has not read yet, before any of them comes round again.
function fresh(p,key,list){
 const left=list.map((_,i)=>i).filter(i=>!p.tales.includes(key+i)),i=left.length?any(left):floor(random()*list.length)
 if(left.length)p.tales.push(key+i)
 return list[i]
}
