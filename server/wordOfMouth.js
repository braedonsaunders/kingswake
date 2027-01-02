import {questions} from '../shared/bargains.js'
import {learn,perk} from '../shared/growth.js'
import {practice} from '../shared/life.js'
import {sites,toWorld} from '../shared/sites.js'
import {hideouts} from '../shared/marches.js'
import {herbsNear,standing} from '../shared/herbs.js'
import {distance} from '../shared/rules.js'
import {tell} from './places.js'

function directions(q,s){
 const wind=['north','northeast','east','southeast','south','southwest','west','northwest']
 const i=Math.round(Math.atan2(s.x-q.x,q.z-s.z)*4/Math.PI)&7
 const d=distance(q,s)
 return s.name+' · '+(d<1000?Math.round(d)+' m':(d/1000).toFixed(1)+' km')+' '+wind[i]
}
export function leads(world,p,k){
 const q=p.travel,w=world.w
 const nearest=a=>a.sort((a,b)=>distance(q,a)-distance(q,b))
 if(k==='askCamp')return nearest(hideouts.filter(c=>!w.province.encounters?.[c.id]?.cleared)).slice(0,1)
 if(k==='askFire'){
  const fires=sites.filter(s=>!s.secret&&s.settle?.hearth).map(s=>({...toWorld(s,...s.settle.hearth),name:s.name}))
  for(const b of w.province.builds)if(b.done&&b.kind==='camp'&&!(b.doused>w.time))fires.push({x:b.x,z:b.z,name:'Campfire'})
  return nearest(fires).slice(0,1)
 }
 if(k==='askRemedy'){
  const patch=nearest(herbsNear(world.atlas.source||world.atlas,q.x,q.z,350)
   .filter(h=>h.k!=='hemlock'&&standing(w,h)))[0]
  return patch?[{...patch,name:({willow:'Willow bark',juniper:'Juniper',yarrow:'Yarrow'})[patch.k]}]:[]
 }
 const unknown=s=>!p.sights.includes(s.id)&&!p.heard.includes(s.id)
 const found=Object.keys(w.province.sites.found)
 const options=sites.filter(s=>{
  if(s.secret)return false
  if(k==='oldRoutes')return s.marks?.some(m=>m.maps?.some(id=>!p.maps.includes(id))&&!found.some(key=>key.startsWith(s.id+'/'+m.id+'/')))
  if(!unknown(s))return false
  if(k==='askVillage')return s.settle?.size==='village'
  if(k==='askRuin')return /ruin|burned inn|drowned mine/i.test(s.kind)
  return k==='askRoad'&&s.rumour
 })
 return nearest(options).slice(0,k==='askRoad'&&perk(p,'twoReports')?2:1)
}
export function askKeeper(world,p,s,k){
 if(!Object.hasOwn(questions,k)||!perk(p,k))return
 const cooldown='directions:'+p.id
 if(world.cool.get(cooldown)>world.w.time)return
 world.cool.set(cooldown,world.w.time+1)
 const list=leads(world,p,k)
 let marked=false
 for(const place of list)if(!['askFire','askCamp','askRemedy'].includes(k)&&!p.heard.includes(place.id)&&!p.sights.includes(place.id)){
  p.heard.push(place.id)
  marked=true
 }
 if(marked){
  tell(world,p)
  learn(world,p,'speech',practice.news,'news:'+s.id)
 }
 const text=list.length?list.map(o=>directions(p.travel,o)).join('   ·   '):'No more leads here.'
 world.emit({type:'shop',only:p.id,id:s.id,directions:text})
}
