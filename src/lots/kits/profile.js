// Use the harbour's own livery, timber lots and roof cuts. The distance
// renderer needs the extents without having to call house for every roof.
import {builders} from '../../peoples/index.js'
import {fittings} from '../../peoples/fittings.js'
import {peoples} from '../../../shared/peoples.js'
import {streetRandom} from '../../../shared/streets.js'
import {shores,ports} from '../../../shared/harbors.js'
import {lotTrade} from '../../../shared/lotShops.js'
import {lotPlan} from '../../../shared/lotPlan.js'
const {min,max,imul}=Math
export function dice(seed,n){
 let k=seed+imul(n,0x9e3779b9)|0
 k=imul(k^(k>>>16),0x7feb352d)
 k=imul(k^(k>>>15),0x846ca68b)
 return (k^(k>>>16))>>>0
}
const colours=new Map()
function livery(lot,race){
 let port=shores[lot.city]
 if(!port){
  let best=Infinity
  for(const town of ports){
   const r=(lot.x-town.landX)**2+(lot.z-town.landZ)**2
   if(r<best){port=town;best=r}
  }
 }
 port??=shores.crown
 const key=race+port.id
 if(!colours.has(key)){
  const style=fittings(race)
  colours.set(key,{...builders(race).livery({port,level:0}),style,candle:style.candle})
 }
 return colours.get(key)
}
const trades={stable:'stable',mill:'baker',boathouse:'boats',school:'book',hall:'scales',chapel:'book'}
const profiles=new WeakMap()
export function profile(lot){
 let got=profiles.get(lot)
 if(got)return got
 const {w,d,kind,floors,tier}=lot
 const race=lot.people==='shoal'?'vesk':Object.hasOwn(peoples,lot.people)?lot.people:'human'
 const palette=livery(lot,race),plan=lotPlan(lot),form=dice(lot.seed,2)%6
 const cover=dice(lot.seed,4)%4
 const inn=kind==='inn',barn=kind==='warehouse'||kind==='barn'
 const trade=inn?null:lotTrade(lot)||trades[kind]
 const use=inn?'inn':barn?'warehouse':trade?'shop':tier<2?'outskirts':'home'
 // Pick the taller brackets of the existing house kit for occupied
 // upper floors. Leave the stair landings clear of the collar ties.
 let seed=dice(lot.seed,1)&0x7fffffff
 for(;;seed=(seed+457)>>>0){
  if(plan.stairs&&streetRandom(seed)()<.85)continue
  if(race==='human'&&tier>=2&&seed%6!==0&&seed%6!==3&&dice(lot.seed,6)%4)continue
  if(race==='dwarf'&&seed%5===2)continue // no open drying terrace
  if(race==='gral'&&!barn&&![1,4,5].includes((seed>>>10)%6))continue
  break
 }
 // Washed plaster takes its lime, ash and slate from the waterfront.
 const tint=dice(lot.seed,5)
 const l=race==='human'?{...palette,wash:[palette.wash,0xaaa899,0xbcb2a0,0x9d9b92,0xb4afa2][tint%5],
  tile:[palette.tile,0x625951,0x524945,0x52585d][(tint>>>5)%4],roof:[palette.roof,0x434a46,0x514948,0x565b5d][(tint>>>3)%4]}:palette
 const rng=streetRandom(seed),fh=2.83+.44*rng()
 let eave=plan.h+(floors-1)*fh,rise,front=true,pair=false,peak=0,roof='gable'
 let wallColor=l.wash,roofColor=l.roof,chimney=null,jet=0
 if(race==='human'){
  const cut=(seed>>>7)%8,rich=l.rich&&use!=='outskirts'
  const daub=rich||!barn&&([3,5,7].includes(cut)||!!trade)
  jet=daub&&floors>1?.31+.17*rng():0
  front=!barn&&cut!==2&&cut!==5
  pair=front&&w>8.5&&(cut===4||cut===7||w>11.5)
  const W=((front?w:d)+2*jet)/(pair?2:1),D=(front?d:w)+2*jet
  rise=min(8.2,W*[.49,.62,.58,.56,.76,.51,.58,.69][cut])
  peak=cut===1||cut===6?W*.097:0
  const thatch=!rich&&!barn&&cut%3!==0
  roofColor=thatch?[0x92815e,0x827454,0x9e805a,0x72694f][seed%4]:[l.roof,l.tile,0x64564a,0x67493a,0x55534c][seed%5]
  wallColor=daub?[l.wash,0xccac7d,0xdda876,0xc3b8a0,0xe2cba9,0xb77e58][seed%6]:0x785642
  if(!barn&&(inn||rng()<.52)){
   const vent=thatch&&seed%3!==0
   const off=streetRandom(seed),tilt=(off()-.5)*.21
   const u=D*(off()-.5)*.63,v=u/(D/2+.67),r=vent?1:.72
   const x=peak+(vent?0:(seed%2?1:-1)*(W/2+.59)*.29)
   chimney={x:(front?x:u)-(pair?W/2:0),z:front?u:-x,y:eave+rise*r-min(.32,D*.031)*(1-v*v)*(.35+.65*r)+tilt*v+(vent?.57:1.39)}
  }
 }else if(race==='elf'){
  eave+=.61
  const cut=Math.floor(rng()*6)
  roofColor=rng()<.46?l.tile:l.roof
  wallColor=[0x956742,0xb28a60,0x84634b,0xb7a083,0x9f784f][seed%5]
  const side=rng()<.5?1:-1
  peak=cut===1?side*w*.16:0
  rise=min(8,w*(barn?.44:cut===3?.56:.68+.19*rng()))
  pair=w>9&&inn||w>6.4&&cut===5&&!barn
  if(!barn&&(inn||rng()<.52))chimney={x:(pair?w*.25:peak)+.46,z:-d*.19,y:eave+rise*(pair?.84:1)+1.17}
 }else if(race==='dwarf'){
  eave+=.48
  const cut=seed%5
  wallColor=[l.rock,0x9e9997,0xb59f95,0x969698,0xaba6a1][Math.floor(rng()*5)]
  roofColor=rng()<.43?0x746a68:0x65676c
  roof='hip'
  rise=[2.65,3.45,0,2.47,3.25][cut]
  const smoke=rng()<.52,x=(rng()<.5?-1:1)*(w+.84)*(cut===0?.29:.24)
  if(smoke)chimney={x,z:(rng()-.5)*(d+.84)*.47,y:eave+[2.42,3.67,0,2.74,3.86][cut]+.51}
 }else if(race==='orc'){
  eave=.82+fh*floors
  const cut=(seed>>>8)%5
  front=!barn&&(cut!==1||inn)
  pair=front&&(w>11||cut===4&&w>8.5)
  const W=(front?w:d)/(pair?2:1)
  rise=W*[.51,.5,.59,.39,.57][cut]
  peak=cut===2?W*.12:0
  wallColor=0x674538
  if(!barn&&(inn||rng()<.52))chimney={x:(front?peak:0)-(pair?W/2:0),z:front?0:-peak,y:eave+rise+.22}
  roofColor=cut===3?0x853728:rng()<.52?l.tile:l.roof
 }else if(race==='vesk'){
  eave+=.84
  const cut=inn?3:seed%6,top=cut===5&&use!=='outskirts',stone=cut===0||cut===3
  const draw=streetRandom(seed+673)
  roofColor=stone?l.tile:draw()<.45?l.roof:0x9b854e
  wallColor=[0xc5a879,0xb68b56,0xd1b888,0xaa875e,0xb39d6f,0xd7b378][cut]
  rise=min(w,d)*[.38,.83,.51,.47,.62,.41][cut]+(top?1.23+min(.54*w,.56*d)*.72:0)
  roof='hip'
  peak=cut===1?w*.17:cut===4?-w*.16:0
  if(cut&&(inn||draw()<.62))chimney={x:top?-w*.13:peak,y:eave+rise+.99,z:top?-.24:0}
 }else if(race==='gral'){
  eave+=.39
  const cut=barn?5:(seed>>>10)%6
  front=cut!==1
  pair=cut===5
  rise=pair?w*.26:front?w*.37:d*.48
  wallColor=l.rock
 }else{
  eave=plan.h+(floors-1)*3+.55
  rise=min(w,d)*.73
  roof='hip'
  wallColor=l.dye
 }
 got={race,form,cover,seed,l,use,trade,eave,ridge:eave+rise,roof,front,pair,peak,jet,wallColor,roofColor,chimney}
 profiles.set(lot,got)
 return got
}
