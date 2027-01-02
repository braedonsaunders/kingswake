// The square belongs to the same cast as the harbour. Each buyer has two
// errands and a route between them. Leave the middle of every till free.
import {anchorCivic,marketOrigin} from './anchorWards.js'
import {lotExcluded} from './lots.js'
import {lotLocal,lotWorld} from './lotPlan.js'
import {lotKin} from './lotKeeper.js'
import {lotShop} from './lotShops.js'
import {otherMarkets} from './otherWards.js'
import {openShop,shopHours} from './shops.js'
import {route} from './populationMoves.js'

const {sin,cos,PI,hypot,atan2,imul}=Math
const stalls=anchorCivic.filter(o=>o.kind==='stall')
const customers=['human','orc','human','elf','human','krell','dwarf','human','vesk','human','gral']
function shopper(i,role,kid=false,booth){
 const seed=imul(i+15+(booth?Math.round(booth.x*23+booth.z):0),0x85ebca6b)>>>0
 const people=booth?.people||customers[i%customers.length]
 const sex=seed&64?'f':'m'
 const as=kid?sex==='f'?'lass':'lad':sex==='f'?i%3?'goodwife':'maid':['sailor','clerk','docker','rover'][i%4]
 const age=kid?11:20+seed%37
 return {id:'buyer'+i,name:lotKin({seed,people},0,sex),people,as,role,seed,sex,age,
  generated:true,kid,armed:false,size:kid?.74:.92+(seed%12)*.011}
}

function errand(p,a,b,stay,gait,goods,task){
 const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz),stride=p.kid?2:1.13+(p.seed%23)*.01
 const travel=d/stride,cycle=stay*2+travel*2
 p.pose=(t,o)=>{
  const lap=(t+p.seed%117)%cycle,back=lap>=cycle/2,s=lap%(cycle/2)
  if(s<stay){
   const at=back?b:a
   o.x=at.x;o.z=at.z;o.a=at.a;o.run=s
   o.clip=s<stay*.34?'hear':s<stay*.76?task:'gaze'
   return
  }
  const f=(s-stay)/travel,u=back?1-f:f
  o.x=a.x+u*dx;o.z=a.z+u*dz;o.a=atan2(dx,dz)+(back?PI:0)
  o.clip=back?'walk':gait;o.prop=back?null:goods;o.run=f*d
 }
 return p
}
function atStall(stall,x,z,origin){
 const p=lotWorld(stall,x,z)
 return {...lotLocal(origin,p.x,p.z),a:stall.yaw-origin.yaw+PI}
}

export function anchorMarket(cast){
 market(cast,'anchor-market',marketOrigin,stalls,true)
 for(const s of otherMarkets)market(cast,s.id,s,s.stalls,false)
}

function market(cast,id,origin,stalls,large){
 const {x,z,yaw}=origin,people=[]
 for(const booth of stalls){
  const i=booth.trader,shop=lotShop(booth),keeper=shop.counters[0].keeper
  const mark=atStall(booth,0,-.45,origin)
  people.push({...keeper,id:'booth'+i,role:'vendor',walk:false,booth,shop:{id:shop.id},
   pose(t,o,chart){
    o.x=mark.x;o.z=mark.z;o.a=mark.a-PI
    if(chart)o.y=(chart.source||chart).height(booth.x,booth.z)
    const u=(t+i*11)%31
    if(u<6){o.clip='tally';o.prop='books'}
    else o.clip=u<11?'wave':u<18?'hear':u<25?'chat':'idle'
   }})
  // Across the row for bread, back with a basket. The corners of the
  // square and the gap through each row stay open for passing carts.
  if(large&&i%2===0){
   const next=stalls.find(s=>s.trader===i+1)
   const p=shopper(i,'shopper')
   p.booth=booth
   people.push(errand(p,atStall(booth,.78,2.14,origin),atStall(next,-.72,2.11,origin),6+i%9,'pail','handbasket','browse'))
  }
 }
 if(large)procession(people)
 else{
  // Move along one side of the spring, never through the well. Keep
  // the middle of the counter free for a traveller arriving to trade.
  for(let i=0;i+1<stalls.length;i++){
   const a=stalls[i],b=stalls[i+1]
   if(b.trader!==a.trader+1)continue
   const p=shopper(i,'shopper',false,a)
   p.booth=a;p.next=b
   people.push(errand(p,atStall(a,-.9,2.18,origin),atStall(b,.9,2.18,origin),8+i,'pail','handbasket','browse'))
   i++
  }
 }
 cast({id,x,z,yaw,r:large?24:11,people,pose(p,t,o,w,chart){
  if(p.shop?!openShop(w||{time:t},p.shop):!shopHours(t))return false
  if(p.booth&&lotExcluded(p.booth.x,p.booth.z,p.booth.w/2))return false
  if(p.next&&lotExcluded(p.next.x,p.next.z,p.next.w/2))return false
  p.pose(t,o,chart)
  return true
 }})
}

function procession(people){
 // Two circuits inside the awnings. The long side passes outside both
 // carts. The children race each other to the well.
 const ring=route([[-10,-10],[-10,10],[10,10],[10,-10]],1.23)
 const against=route([[-11,-11],[-11,11],[11,11],[11,-11]],1.07,-1)
 for(let i=0;i<12;i++){
  const p=shopper(30+i,i%3?'shopper':'porter')
  const round=i%2?ring:against
  p.phase=(i+.17)*round.distance/12
  if(i%3===0){p.walkClip='crate';p.prop='crate'}
  else if(i%3===1){p.walkClip='pail';p.prop='handbasket'}
  p.pose=(t,o)=>round(p,t,o)
  people.push(p)
 }
 for(const f of [-1,1]){
  const at=(x,z,a)=>({x:f*x,z:f*z,a:a+(f<0?PI:0)})
  const water=shopper(51+f,'water carrier')
  people.push(errand(water,at(.74,2.07,PI),at(.74,8.4,0),9,'pail','bucket','chat'))
  const load=shopper(54+f,'porter')
  people.push(errand(load,at(5,-5.7,PI/2),at(1.7,-2.4,-.6),7,'sling','sack','lift'))
  const kid=shopper(57+f,'child',true)
  people.push(errand(kid,at(2.2,1,-PI/2),at(7,1.4,PI/2),3,'run',null,'wave'))
 }
}
