import {forgetHerds,herds,roam,creatures} from './wildlife.js'
import {nearbyGrove,reserved} from './grove.js'
import {yardAt} from './farms.js'
import {siteCleared} from './sites.js'
import {reserveAt} from './reserves.js'

// Field signs left by real local wildlife: rubbed bark, beaver-cut stumps,
// droppings, plucked feathers and warm grass beds. Each ties back to the herd
// that made it so reading the sign tells you where the animal actually is.
const {sin,cos,PI,hypot,floor,atan2,round}=Math,tau=2*PI
const cell=560,caches=new WeakMap()
const roll=(i,j,k)=>{let h=Math.imul(i*73856093^j*19349663^k*83492791,2654435761);h^=h>>>15;h=Math.imul(h,2246822519);return ((h^h>>>13)>>>0)/4294967296}

const dirs=['north','north-east','east','south-east','south','south-west','west','north-west']
export function compass(dx,dz){
 // World -Z is north, +X is east.
 const a=atan2(dx,-dz),idx=((round(a/(PI/4))%8)+8)%8
 return dirs[idx]
}

const okGround=(chart,x,z)=>{
 const y=chart.height(x,z)
 if(y<.7||chart.country?.still(x,z)!==null)return null
 if(reserveAt(x,z)||siteCleared(x,z,14)||reserved(chart,x,z,2.5)||yardAt(chart,x,z,4))return null
 return y
}

function buildCell(chart,i,j,defer){
 const out=[]
 const cx=(i+.5)*cell,cz=(j+.5)*cell
 let missing=false
 const list=herds(chart,cx,cz,cell*.72,defer&&((...args)=>{missing=true;defer(...args)}))
 if(missing)return null
 for(const h of list){
  if(floor(h.x/cell)!==i||floor(h.z/cell)!==j)continue
  if(h.local||h.fishing||h.kind==='sheep')continue
  const seed=h.seed,idBase='s.'+h.id
  // 1. Rubbed bark at antler height on a real nearby tree for deer and moose.
  if((h.kind==='deer'||h.kind==='elk'||h.kind==='moose')&&h.open){
   let tree=null,bestD=16
   for(const tr of nearbyGrove(chart,h.x,h.z,16)){
    if(tr.type!=='tree'||tr.radius<.13||tr.height<6||reserveAt(tr.x,tr.z)||reserved(chart,tr.x,tr.z,1.5))continue
    const d=hypot(tr.x-h.x,tr.z-h.z)
    if(d>2&&d<bestD){bestD=d;tree=tr}
   }
   if(tree){
    const ang=atan2(h.x-tree.x,h.z-tree.z)
    out.push({id:idBase+'.rub',type:'rub',kind:h.kind,herdId:h.id,
     x:tree.x+sin(ang)*(tree.radius+.02),y:tree.y,z:tree.z+cos(ang)*(tree.radius+.02),
     yaw:ang,r:tree.radius,trunkId:tree.id})
   }
  }
  // 2. Warm pressed bed in the grass for glade deer and hares.
  if((h.kind==='deer'||h.kind==='hare')&&h.open){
   const a=seed*tau,d=h.kind==='deer'?5.5:3.8
   const bx=h.x+sin(a)*d,bz=h.z-cos(a)*d,by=okGround(chart,bx,bz)
   if(by!==null)out.push({id:idBase+'.bed',type:'bed',kind:h.kind,herdId:h.id,x:bx,y:by,z:bz,yaw:a,scale:h.kind==='deer'?1:.58})
  }
  // 3. Fresh droppings placed along the herd's actual roaming path.
  if(['deer','moose','mink','marten','fisher','elk','coyote','wolverine','lynx','bear','fox','wolf','hare'].includes(h.kind)&&(h.open||h.woods)){
   const p=roam(chart,h,0,600+seed*400)
   const dy=okGround(chart,p.x,p.z)
   if(dy!==null)out.push({id:idBase+'.drop',type:'droppings',kind:h.kind,herdId:h.id,x:p.x,y:dy,z:p.z,yaw:p.yaw,scale:h.kind==='moose'||h.kind==='bear'?1.35:h.kind==='hare'?.62:1})
  }
  // 4. Plucked or shed feathers near grouse and fox sites.
  if(h.sky||(h.kind==='grouse'||h.kind==='fox')&&(h.open||h.woods)){
   const a=seed*13,d=2.8+2.4*(seed%1)
   const fx=h.x+sin(a)*d,fz=h.z-cos(a)*d,fy=okGround(chart,fx,fz)
   if(fy!==null)out.push({id:idBase+'.fth',type:'feathers',kind:h.kind,herdId:h.id,x:fx,y:fy,z:fz,yaw:a})
  }
  // 5. Beaver-cut tapered stump and bright wood chips on the dry bank near beavers or ponds.
  if(h.kind==='beaver'||h.site==='water'&&h.open){
   for(let t=0;t<10;t++){
    const a=seed*tau+t*tau/10,d=h.kind==='beaver'?11+t*2.4:6+t*1.6
    const sx=h.x+sin(a)*d,sz=h.z-cos(a)*d,sy=okGround(chart,sx,sz)
    if(sy===null)continue
    if(chart.country&&chart.country.nearWater(sx,sz)>24)continue
    out.push({id:idBase+'.bv',type:'beaver_stump',kind:'beaver',herdId:h.id,x:sx,y:sy,z:sz,yaw:a})
    break
   }
  }
 }
 // Add a few extra natural water-edge beaver stumps along inland ponds and brooks.
 if(chart.country){
  for(let k=0;k<18;k++){
   const sx=(i+.08+.84*roll(i,j,24011+k*7))*cell,sz=(j+.08+.84*roll(i,j,24012+k*7))*cell
   const sy=okGround(chart,sx,sz)
   if(sy===null||chart.country.nearWater(sx,sz)>20)continue
   out.push({id:'s.'+i+'.'+j+'.bv'+k,type:'beaver_stump',kind:'beaver',herdId:null,x:sx,y:sy,z:sz,yaw:roll(i,j,24013+k*7)*tau})
  }
 }
 return out
}

export const forgetSigns=(chart,under)=>forgetHerds(chart,under,caches.get(chart.source||chart))
export function signsAround(chart,x,z,radius=140,defer){
 chart=chart.source||chart
 let cache=caches.get(chart)
 if(!cache)caches.set(chart,cache=new Map())
 const out=[]
 for(let i=floor((x-radius)/cell);i<=floor((x+radius)/cell);i++)for(let j=floor((z-radius)/cell);j<=floor((z+radius)/cell);j++){
  const key=i+','+j
  let a=cache.get(key)
  if(!a){
   a=buildCell(chart,i,j,defer)
   if(!a)continue
   if(cache.size>=600)cache.delete(cache.keys().next().value)
   cache.set(key,a)
  }
  for(const s of a)if(hypot(s.x-x,s.z-z)<radius)out.push(s)
 }
 return out
}

export const signLabel=s=>({
 rub:'Examine rubbed bark',
 bed:'Examine grass bed',
 droppings:'Examine droppings',
 feathers:'Examine feathers',
 beaver_stump:'Examine chewed stump',
 tracks:'Examine '+(s.young?'small ':'')+(creatures[s.kind]?.name||s.kind).toLowerCase()+' tracks'
}[s.type]||'Examine sign')

export function describeSign(sign,liveAt,snow=0){
 const name=(creatures[sign.kind]?.name||sign.kind).toLowerCase()
 const lead=liveAt?(()=>{
  const dx=liveAt.x-sign.x,dz=liveAt.z-sign.z,d=hypot(dx,dz)
  const dir=compass(dx,dz)
  if(liveAt.ended)return d<2?'the trail ends here':'the trail ends '+Math.ceil(d)+' m '+dir
  if(d<1)return 'right here'
  if(d<18)return 'still right nearby to the '+dir
  if(d<55)return 'headed '+dir+', not far ahead'
  return 'worked off '+dir
 })():''
 const trail=lead?' · '+lead:''
 if(sign.type==='tracks'){
  const surface=snow>.25?'snow':sign.mud?'mud':'loam'
  const head=sign.yaw!=null?compass(sin(sign.yaw),-cos(sign.yaw)):''
  const move=lead||(head?'last headed '+head:'the trail goes cold')
  return (liveAt?'Fresh ':'Older ')+(sign.young?'young ':'')+name+' tracks in the '+surface+(move?' · '+move:'')
 }
 if(sign.type==='rub')return 'Scraped bark at antler height · '+name+' works these trees'+(trail||'')
 if(sign.type==='bed')return (liveAt&&hypot(liveAt.x-sign.x,liveAt.z-sign.z)<65?'Pressed grass bed, still warm · ':'Flattened bed in the grass · ')+name+(trail||' rested here')
 if(sign.type==='droppings'){
  const what=sign.kind==='bear'?'Bear scat full of berry seeds':sign.kind==='fox'?'Fox scat with fur in it':sign.kind==='wolf'?'Wolf scat along the run':'Fresh '+name+' droppings'
  return what+trail
 }
 if(sign.type==='feathers'&&sign.kind==='fox')return 'Barred feathers beside red fox prints'+trail
 if(sign.type==='feathers')return ({owl:'Soft bars on a downy fringe',raven:'Blue sheen on a black quill',peregrine:'A narrow slate pinion',canadaGoose:'A long, brown flight feather'}[sign.kind]||'Barred grouse feathers scattered on the moss')+(trail||(sign.kind==='grouse'?' · flushed from cover':' · '+name+' passed overhead'))
 if(sign.type==='beaver_stump')return 'Hourglass-chewed stump and fresh pale chips · beaver works this bank'+(trail||'')
 return 'Animal sign · '+name+trail
}
