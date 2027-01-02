// The centre belongs to one surveyed frontage. Fences, furrows and
// outbuildings share its axes even on a curved street. +t is inland.
import {lotWorld} from './lotPlan.js'
import {districtAt} from './lotDistricts.js'

const {round,floor,imul}=Math
// Each house has a 65 by 65 grid around it in units of two metres.
// The next two bits give footprint size and the rest select a walk.
export const courtStride=65*65*4
export function courtKey(q,x,z,size){
 const i=x/2-round(q.x/2)+32,j=z/2-round(q.z/2)+32
 if(i<0||j<0||i>=65||j>=65)throw Error(q.id)
 return i+65*(j+65*size)
}
const trades=['cart','linen','stable','dye','game','hens','orchard','hay']
export function parcel(q,key){
 const x=2*(round(q.x/2)+key%65-32),z=2*(round(q.z/2)+floor(key/65)%65-32)
 const size=floor(key/4225)%4,walk=floor(key/courtStride)
 const mix=(q.seed^imul(x,13331)^imul(z,321953))>>>0
 const seed=(mix^(mix>>>12))>>>0
 const ward=districtAt(q.x,q.z)?.name
 const orchard=q.people==='elf'||q.tier===2
 let kind=trades[(seed>>>5)%8]
 if(!size)kind='path'
 else if(size===1)kind=(orchard?['apple','hay','apple','run']:['vat','rack','logs','run','apple','rack'])[seed%(orchard?4:6)]
 else if(seed%4){
  if(ward==='The Dye Vats'||ward==='Tanners’ Bank')kind='dye'
  else if(ward==='The Wool Green')kind='linen'
  else if(q.kind==='stable')kind=seed%2?'stable':'hay'
  else if(q.kind==='shed'||q.kind==='workshop'||q.kind==='warehouse'||ward==='The Carters')kind=seed%3?'cart':'dye'
  else if(orchard)kind=seed%3?'orchard':'hens'
 }
 const u=(x-q.x)*q.cosYaw-(z-q.z)*q.sinYaw,t=-(x-q.x)*q.sinYaw-(z-q.z)*q.cosYaw-q.d/2
 // Beyond the last fence keep the middle of a great block productive
 // with the orchard, stooks and bleaching lines of the same household.
 if(size&&(x-q.x)**2+(z-q.z)**2>37**2)kind=size===1?seed%2?'apple':'hay':
  ['orchard','hay','orchard','linen','hens'][(seed>>>3)%5]
 const paved=q.tier===3&&!['apple','orchard','linen','hens'].includes(kind)
 return {x,z,u,t,size,walk,kind,seed,paved}
}

export function fillCourt(q,c,items){
 const {size,seed,kind}=c
 if(!size)return
 const f=seed&1?1:-1
 function put(type,u,t,w,d,h){
  const a=c.u+u,b=c.t+t
  items.push({type,u:a,t:b,w,d,h,common:true,court:c,...lotWorld(q,a,-q.d/2-b)})
 }
 // The centre at the near end is the work station. Both ends of
 // each partition stop short of the next parcel's cross path.
 if(size>1){
  const wall=c.paved&&seed%3!==0||q.people==='dwarf'
  for(const t of [-1,1])put(wall?'wall':'rail',f*size,t*size*.46,wall?.32:.15,size*.92,wall?1.04:1.14)
 }
 switch(kind){
  case 'cart':case 'stable':
   put(kind,0,size===3?1.21:.86,size===3?4.57:3.04,size===3?3.17:2.3,3.56)
   if(size===3)put('logs',f*2.22,-1.72,.85,1.94,1.07)
   break
  case 'dye':case 'linen':
   put('frame',0,size-.43,2*size-.78,.32,2.54)
   for(const s of [-1,1])put(kind==='dye'?'vat':'basket',s*(size-1),-.18,1.24,1.24,kind==='dye'?1.13:.68)
   break
  case 'orchard':
   for(const t of [-1,1])put('rail',-f*size,t*size*.46,.15,size*.92,1.14)
   if(size===3)put('fruit',f*1.65,0,1.09,1.12,.76)
   for(const a of [-1,1])for(const b of [-1,1])put('apple',a*(size-.86),b*(size-.78),.34,.34,2.62)
   break
  case 'hens':
   put('run',f*(size-1.38),size-1.42,2,2.2,2.05)
   for(let t=-size+1;t<size-.5;t+=1.4)put('bed',-f*(size-.87),t,1.41,.89,0)
   break
  case 'game':put('pins',0,size*.54,1.38,1.12,0);break
  case 'hay':
   put('hay',0,(size-1)*.65,size===1?1.83:2.51,1.88,1.79)
   if(size===3)put('hay',-1.62,-1.31,1.83,1.88,1.79)
   break
  case 'apple':put('apple',0,0,.34,.34,2.62);break
  case 'run':put('run',0,0,2,2.2,2.05);break
  case 'logs':
   put('logs',-.74,0,.86,2.18,1.07)
   put('logs',.5,0,.86,2.18,1.07)
   break
  case 'rack':
   put('frame',0,1.2,2.9,.32,2.54)
   put('basket',-.69,0,1.24,1.24,.68)
   put('basket',.68,0,1.24,1.24,.68)
   break
  case 'vat':
   put('frame',0,1.2,2.94,.32,2.54)
   put('vat',0,-.25,1.24,1.24,1.13)
   break
 }
}

// A line through the threshold, across the frontage and, when needed,
// around the near corner of the house. The bake walks each bend in both
// directions. These same points wear the path in the ground material.
export function courtPath(q,c,walk=c.walk){
 const v=q.d/2+(q.court?7.94:3.86),f=walk%2?1:-1,side=f*(q.w/2+1.25)
 const path=[lotWorld(q,0,v)]
 if(walk>1)path.push(lotWorld(q,side,v))
 if(walk>3)path.push(lotWorld(q,side,-q.d/2-1.68))
 path.push(lotWorld(q,c.u,-q.d/2-c.t+c.size*.65))
 return path
}
