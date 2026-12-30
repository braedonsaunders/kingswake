// The first quarter of an hour. Somebody sells you a boat for a button, and asks
// one thing for it: light a fire on a shore with nobody on it, and see who comes.
// p.first.s: 0 not spoken to him yet, 1 owns the boat, 2 the fire is lit, 3 done.
import {outpostError,walkable} from './lakeside.js'
const {sin,cos,ceil,hypot,PI}=Math
// Lighting a fire on one's own settles the errand, not the sale.
export const waiting=p=>p?.first?.s===0||!!p?.first?.owed
export const unsold=p=>!p?.mate&&waiting(p)
export const osricLine='Daybreak belongs to Osric Grey. Talk to him on the West Reach pier.'
export const shore={x:-19704,z:-751,name:'A shore with nobody on it'}
export const gift={wood:10,food:4},thanks=12
export const lotTalk={name:'Osric Grey, beach auctioneer',nodes:{
 first:{leave:'Keep walking',text:'“Lot forty-one. One boat, and ten lengths of timber. Left on my beach by somebody who went to look for the king. No bids. I have been standing here since breakfast.”',choices:[
  {say:'What is wrong with the boat?',to:'wrong'},{say:'I will give you a button for it.',to:'button'}]},
 wrong:{leave:'Think about it',text:'“Nothing at all. That is what worries people.”',choices:[{say:'I will give you a button for it.',to:'button'}]},
 button:{leave:'Think about it',text:'“A button! I am bid one button. Going once.” He looks up and down the pier. “Going twice. Sold, to the one with the wet boots.”',choices:[{say:'What do I do with a boat?',to:'errand'}]},
 errand:{leave:'Think about it',text:'“The last owner had a notion. There is a shore across Keith’s Bay with good black earth, and nobody on it. Go there, light a fire, and see who comes. That was the notion. Never went. Bought a second hat instead.”',choices:[
  {say:'Who would come?',to:'who'},{say:'I will light it.',to:'go',lot:1}]},
 who:{leave:'Think about it',text:'“I have no idea. That is what the fire is for. Half the lake is sitting in other people’s kitchens, waiting to see some smoke.”',choices:[{say:'I will light it.',to:'go',lot:1}]},
 go:{text:'“Then she is yours, and so is the timber. She lies off the end of this pier. If she pulls to the left, so do I. You will like her.”',choices:[{say:'Goodbye, Osric.',leave:1}]}
}}
export const hail='You. With the wet boots. Over here!'
export const done='Somebody saw the smoke. Whoever had that boat before you never found out that they would.'
export const firstFor=p=>!!p.first&&p.first.s<3
const wetCover=new Set(['marsh','swamp','fen','bog'])
export function wetland(chart,x,z){
 const c=(chart.source||chart).country
 return !!c&&(wetCover.has(c.cover(x,z))||c.still(x,z)!==null)
}
// Whether a founding fire can be lit here right now.
export const free=(chart,land,x,z)=>!outpostError(land,chart,{kind:'camp',x,z,r:0})
// Why a fire cannot be lit here, or empty string if it can.
export function whyNot(chart,land,x,z){
 const err=outpostError(land,chart,{kind:'camp',x,z,r:0})
 if(err)return err
 if(chart.height(x,z)<.35)return 'Too wet here — step back onto higher ground'
 if(wetland(chart,x,z))return 'Marsh ground — head for a dry clearing'
 return ''
}
// A genuinely dry, non-marsh clearing that accepts a founding fire across its footing.
export function dryClearing(chart,land,x,z){
 if(whyNot(chart,land,x,z))return false
 if(chart.height(x,z)<.55)return false
 for(const [dx,dz] of [[6,0],[-6,0],[0,6],[0,-6]]){
  if(chart.height(x+dx,z+dz)<.35||wetland(chart,x+dx,z+dz))return false
 }
 return true
}
// Verify a walkable route between two points on foot (no deep water, cliff, or wall).
export function walkableRoute(chart,land,ax,az,bx,bz,step=1){
 const dx=bx-ax,dz=bz-az,d=hypot(dx,dz),n=Math.max(1,Math.ceil(d/step))
 const c=chart.floor?chart:{...chart,source:chart,map:new Map(),floor:(x,_y,z)=>chart.height(x,z),water:(x,z)=>chart.height(x,z)<0,solid:()=>false}
 const q={x:ax,z:az,y:Math.max(0,c.height(ax,az)),swim:false,depth:0}
 const px=-dz/(d||1),pz=dx/(d||1)
 for(let i=1;i<=n;i++){
  const tx=ax+dx*i/n,tz=az+dz*i/n
  if(walkable(c,q,tx,tz,land)&&!q.swim)continue
  // A lone trunk on the line can be stepped past on either side.
  let ok=false
  for(const side of [1,-1]){
   const t={...q}
   if(walkable(c,t,tx+px*side*1.2,tz+pz*side*1.2,land)&&!t.swim){Object.assign(q,t);ok=true;break}
  }
  if(!ok)return false
 }
 return true
}
// Verify a shore point has a walkable route from its landing waterline up to the clearing.
export function landable(chart,land,x,z,ux,uz){
 const dirs=ux!==undefined?[[ux,uz]]:Array.from({length:8},(_,i)=>[sin(i*PI/4),-cos(i*PI/4)])
 for(const [dx,dz] of dirs){
  let edge=null
  for(let s=2;s<=46;s+=2){
   const wx=x-dx*s,wz=z-dz*s,h=chart.height(wx,wz)
   if(h<=.12){
    // Step back onto dry bank right above the waterline.
    for(let b=s-1;b>=1;b--){const ex=x-dx*b,ez=z-dz*b;if(chart.height(ex,ez)>=.12){edge={x:ex,z:ez};break}}
    break
   }
  }
  if(!edge)continue
  if(walkableRoute(chart,land,edge.x,edge.z,x,z,1))return true
 }
 return false
}
// A camp snaps to half metres. A slope can change enough in that last
// quarter metre to turn an apparent clearing into a refused plan.
const grid=x=>Math.round(x*2)/2
// Nearest verified dry, walkable shore from out on the water.
export function emptyShore(chart,land,q){
 let second=null
 for(let r=30;r<2800;r+=r<700?28:60)for(let i=0,n=r<700?36:56*ceil(r/900);i<n;i++){
  const a=i*2*PI/n,u=sin(a),v=-cos(a),x=q.x+u*r,z=q.z+v*r,h=chart.height(x,z);if(h<.55||h>6)continue
  // Open water comes to within a few steps on this side.
  if(chart.height(x-u*24,z-v*24)>-.5)continue
  let open=true;for(let d=12;d<r-24&&open;d+=14)open=chart.height(q.x+u*d,q.z+v*d)<-.5
  if(!open&&second)continue
  if(!dryClearing(chart,land,x,z)||!landable(chart,land,x,z,u,v))continue
  for(const dx of [0,.5,-.5])for(const dz of [0,.5,-.5]){
   const sx=grid(x)+dx,sz=grid(z)+dz
   if(!dryClearing(chart,land,sx,sz)||!landable(chart,land,sx,sz,u,v))continue
   const spot={x:sx,z:sz,y:chart.height(sx,sz)}
   if(open)return spot
   second??=spot
  }
 }
 return second
}
// Nearest verified dry clearing reachable on foot from an unsuitable spot ashore.
export function nearClearing(chart,land,q,maxR=520){
 let fallback=null
 for(let r=18;r<=maxR;r+=r<120?14:32)for(let i=0,n=r<120?24:36;i<n;i++){
  const a=i*2*PI/n,x=grid(q.x+sin(a)*r),z=grid(q.z-cos(a)*r)
  if(!dryClearing(chart,land,x,z))continue
  const hit={x,z,y:chart.height(x,z),d:r}
  if(walkableRoute(chart,land,q.x,q.z,x,z,2.5))return hit
  fallback??=hit
 }
 return fallback
}
// One agreed-upon landing for both skiff and ship: Osric's shore across Keith's Bay
// when it is free, dry and walkable, otherwise the nearest verified dry shore.
export function recommendedShore(chart,land,from){
 if(dryClearing(chart,land,shore.x,shore.z)&&landable(chart,land,shore.x,shore.z))return {...shore,y:chart.height(shore.x,shore.z)}
 // The search goes out in rays: from a few steps along, they fall on other shores.
 const q=from||shore;let other=null
 for(const [x,z] of [[0,0],[0,14],[14,0],[0,-14],[-14,0]])if(other=emptyShore(chart,land,{x:q.x+x,z:q.z+z}))break
 return other&&{...other,name:shore.name}
}
