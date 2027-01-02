import {lotReserved} from './lotClaims.js'
import {trackDistance} from './mineWorks.js'
import {brushAt,digTarget,fillTarget,levelTarget,distance,inside,laneTargets,heading} from './rules.js'
import {hung} from './torches.js'
import {siteAt,bigCutBank,cutWarning} from './sites.js'
import {caves} from './caves/index.js'
import {rockName} from './resources.js'
import {reserveAt} from './reserves.js'
import {townAt,square,strokeLow,strokeHigh} from './lakeside.js'

export const BEDROCK=-300
export const PATCH_LIMIT=470
export const ARCHIVE_LIMIT=32768

// Count blows at a rising bank, including a pick chipping into it. Use
// the original hillside so the first two cuts cannot erase the lesson.
export function slopeLesson(atlas,p,hit){
 const q=p?.travel
 if(!q||q.deck||q.row||q.swim||p.bankBlows>=3)return
 const at=hit||atlas.ray({x:q.x,y:q.y+1.4,z:q.z},heading(q.yaw,q.pitch),5.7)
 if(!at)return
 const ground=atlas.source||atlas
 if(ground.height(at.x+Math.sin(q.yaw),at.z-Math.cos(q.yaw))<q.y+.55)return
 p.bankBlows=(p.bankBlows||0)+1
 if(p.bankBlows===3)return 'Take the spade. Press R for Tunnel. Face the slope and hold to dig.'
}

// Check whether a spade or crank borer stroke can cut or fill here.
// Gives a pre-stroke depth forecast with its reason, or what to do instead when blocked.
export function digCheck({atlas,v,q,tool,stroke=2,width,level,grade,fill=false,earthCount=0,people=[],me}){
 // Levelling is one stroke whichever hand gives it: what is missing goes in, what stands proud comes off.
 const flat=tool==='shovel'&&brushAt(stroke,width)
 if(flat?.tunnel){
  const hit=digTarget(atlas,q,tool,stroke,width)
  if(!hit){
   const prompt='Step closer and face a slope or wall'
   return {ok:false,reason:'aim',hit:null,depth:0,prompt,notice:prompt}
  }
  return checkStroke({atlas,v,q,tool,hit,earthCount,people,me})
 }
 if(flat?.level){
  const to=level??q.y,all=[true,false].map(f=>levelTarget(atlas,q,f?flat.fill:flat.r,to,f)).filter(h=>h.hi!==undefined)
  if(!all.length)return checkStroke({atlas,v,q,tool,hit:levelTarget(atlas,q,flat.r,to,fill),level,fill,earthCount,people,me})
  const said=all.map(hit=>checkStroke({atlas,v,q,tool,hit,level,fill:!!hit.fill,earthCount,people,me})),done=said.filter(d=>d.ok)
  if(!done.length)return said[0]
  return {...done[0],hits:done.map(d=>d.hit),prompt:done.length>1?'Fill '+done[0].depth.toFixed(1)+' m and cut '+done[1].depth.toFixed(1)+' m to '+(Number.isFinite(level)?'the height you set':'feet'):done[0].prompt}
 }
 if(flat&&(flat.ramp||flat.steps)){
  let stop,lane,done=[]
  // Rails underfoot, or a prop: then the slope starts a step or two farther on.
  for(const lead of [0,.8,1.6,2.4]){
   const plan=laneTargets(atlas,q,flat,level,lead),made=[]
   let no
   // As far as the first thing in the way, and no farther.
   for(const hit of plan.hits){
    const d=checkStroke({atlas,v,q,tool,hit,fill:!!hit.fill,earthCount:earthCount+made.length,people,me})
    if(!d.ok){no=d;break}
    made.push(d)
   }
   if(!lane||made.length>done.length||!no){lane=plan.lane;done=made;stop=no}
   if(no?.reason!=='fittings')break
  }
  if(!done.length){
   const at={x:q.x+lane.ux,y:q.y,z:q.z+lane.uz,r:lane.r,lane}
   if(!stop)at.lane={...lane,done:true}
   return stop?{...stop,hit:at}:{ok:false,reason:'grade',hit:at,depth:0,prompt:'Nothing left to do here',notice:'The ground already runs this way. Look farther, higher or lower.'}
  }
  return {...done.at(-1),hit:{...done.at(-1).hit,lane},hits:done.map(d=>d.hit),lane}
 }
 const hit=fill?fillTarget(atlas,q,stroke,width,level):digTarget(atlas,q,tool,stroke,width,level,grade)
 if(!hit)return {ok:false,reason:'aim',hit:null,depth:0,prompt:'',notice:'Aim at earth within reach'}
 if(hit.box&&q.y>BEDROCK)hit.lo=Math.max(BEDROCK,hit.lo)
 // At the last landing a level blow can still extend the gallery.
 if(!fill&&hit.hi===undefined&&hit.y-hit.r<BEDROCK&&hit.y>BEDROCK+.2&&Math.abs(q.pitch)<.28)hit.level=BEDROCK
 return checkStroke({atlas,v,q,tool,hit,level,fill,earthCount,people,me})
}

// Recheck a delayed stroke against today's buildings and crew.
export function checkStroke({atlas,v,q,tool,hit,level,fill,earthCount=0,people=[],me}){
 const low=strokeLow(hit),column=hit.hi!==undefined
 const stop=(reason,prompt)=>({ok:false,reason,hit,depth:0,prompt,notice:prompt})
 for(const c of caves){
  const [a,,b,d,,e]=c.bounds,x=hit.x-c.x,z=hit.z-c.z
  if(x>=a-hit.r&&x<=d+hit.r&&z>=b-hit.r&&z<=e+hit.r)return stop('cave','Protected cave · Dig farther away')
 }
 const site=siteAt(hit.x,hit.z,hit.r)
 if(site?.id==='big-cut'||bigCutBank(hit.x,hit.z,hit.r))return stop('cut',cutWarning)
 if(lotReserved(hit.x,hit.z,hit.r))return stop('town','Leave the house and its approach intact.')
 if(site)return stop('site','Protected ground · Dig clear of this site')
 const own=reserveAt(hit.x,hit.z)
 if(own)return {ok:false,reason:'reserve',hit,depth:0,
  prompt:'Cannot dig here · '+own+' is reserve land · Dig outside the reserve',
  notice:own+' is reserve land. Dig outside the reserve boundary instead.'}
 if(atlas.camps?.some(c=>distance(c,hit)<hit.r+4&&!v?.encounters?.[c.id]?.looted)){
  return {ok:false,reason:'camp',hit,depth:0,
   prompt:'Cannot dig here · Camp chest nearby · Recover the chest or step clear',
   notice:'Recover the camp chest first, or dig clear of the camp.'}
 }
 const town=atlas.nearest?townAt(atlas,hit.x,hit.z):null
 if(town&&[-1,0,1].some(i=>[-1,0,1].some(j=>town.reserved(hit.x+i*hit.r,hit.z+j*hit.r)))){
  return {ok:false,reason:'town',hit,depth:0,
   prompt:'Cannot dig here · Town ground is protected · Dig outside town',
   notice:'Town ground is protected. Dig outside the town boundary instead.'}
 }
 // Rock cut away above the sleepers does a track no harm.
 const spoils=y=>(fill||low<y-.05)&&low<y+2&&strokeHigh(hit)>y-.35
 if(v?.mineRails?.some(t=>t.pts?t.pts.some(p=>spoils(p[1])&&Math.hypot(p[0]-hit.x,p[2]-hit.z)<hit.r+.65):spoils(t.y)&&trackDistance(t,hit.x,hit.z)<hit.r+.65)
  ||v?.mineProps?.some(t=>low<t.y+t.h&&strokeHigh(hit)>t.y-.35&&distance(hit,t)<hit.r+.2)
  ||fill&&v?.shafts?.some(t=>low<t.y1+1.9&&strokeHigh(hit)>t.y0&&distance(hit,t)<hit.r+.48))
  return stop('fittings','Leave room for the mine fittings')
 // A torch is no building. It comes off with the rock it hangs on.
 if(v?.builds?.some(b=>!hung(b)&&inside(b,hit,hit.r)&&strokeHigh(hit)>b.y-3&&(!Number.isFinite(b.mine)||low<b.y+4))){
  return {ok:false,reason:'foundation',hit,depth:0,
   prompt:'Cannot dig here · Protected building foundation · Step clear or tunnel 3 m below',
   notice:'Protected foundation. Step clear of the building, or tunnel more than 3 m below its floor.'}
 }
 // Whoever stands in the hole they are filling goes up with the ground, a step at a time.
 if(fill&&column&&distance(q,hit)<hit.r+.05&&hit.hi>q.y+.02&&low<q.y+1.8){
  const to=Math.min(hit.hi,Math.round((q.y+.45)*100)/100)
  if(atlas.solid?.(q.x,to+1.7,q.z))return {ok:false,reason:'roof',hit,depth:0,prompt:'No room above you · Step back to fill here',notice:'There is no room above you. Step back to fill here.'}
  hit.hi=to
 }
 // Earth that comes no higher than their boots buries nobody.
 const top=column?hit.hi:Math.min(hit.y+hit.r,hit.level??Infinity)
 if(fill&&(column||!Number.isFinite(hit.level))&&people.some(u=>u.travel&&!(column&&me!==undefined&&u.id===me)&&distance(u.travel,hit)<hit.r+.33&&top>u.travel.y+.02&&low<u.travel.y+1.8)){
  return {ok:false,reason:'crew',hit,depth:0,prompt:'Someone is standing here · Step back or aim further away',notice:'Someone is standing here. Step back or aim further away.'}
 }
 if(people.some(u=>
  u.ship&&distance(u.ship,hit)<11&&low<2&&strokeHigh(hit)>-3)){
  return {ok:false,reason:'hull',hit,depth:0,
   prompt:'Cannot dig here · Ship hull or crew within 11 m · Move ship or step clear',
   notice:'Keep the crew and hull clear. Move the ship or dig more than 11 m from the hull.'}
 }
 if(earthCount>=ARCHIVE_LIMIT){
  return {ok:false,reason:'archive',hit,depth:0,
   prompt:'Lake earthwork limit reached · Build with timber or stone instead',
   notice:'Earthwork archive full (32,768 cuts). Build with timber or stone instead.'}
 }
 const changes=atlas.map?.get(square(hit.x,hit.z))
 const count=changes?.reduce((n,e)=>n+(!e.chamber&&!(strokeHigh(e)<low-8||strokeLow(e)>strokeHigh(hit)+8)?1:0),0)||0
 if(!hit.chamber&&count>=PATCH_LIMIT){
  return {ok:false,reason:'patch',hit,depth:0,
   prompt:'Patch limit reached (470 cuts here) · Step into fresh ground nearby',
   notice:'This 16 m patch is at its 470-cut limit. Step into fresh ground nearby, or use a wider blade (R or ]) elsewhere.'}
 }
 if(Number.isFinite(hit.level)&&(fill?hit.y>=hit.level-.02:hit.y<=hit.level+.02)){
  if(Number.isFinite(level))return {ok:false,reason:'grade',hit,depth:0,prompt:'Level here',notice:''}
  return {ok:false,reason:'grade',hit,depth:0,
   prompt:fill?'At grade · Step higher or press R to switch off Grade':'At grade (0 m down here) · Press R to switch off Grade or step lower',
   notice:fill?'Already at grade. Step higher or press R to switch off Grade to build higher.':'Already at grade. Press R to switch off Grade or step lower to dig deeper.'}
 }
 if(column?!fill&&low<BEDROCK:hit.y-hit.r<BEDROCK&&hit.level!==BEDROCK){
  const narrower=!fill&&tool==='shovel'&&hit.r>.5&&hit.y-.46>=BEDROCK
  return {ok:false,reason:'bedrock',hit,depth:0,
   prompt:narrower?'Bedrock limit (−'+Math.abs(BEDROCK)+' m) for this blade · Press R for Detail or [ to narrow':'Bedrock reached (−'+Math.abs(BEDROCK)+' m below lake) · Dig sideways, move to higher ground, or fill',
   notice:narrower?'Too close to bedrock (−'+Math.abs(BEDROCK)+' m) for a '+(hit.r*2).toFixed(2)+' m blade. Press R for Detail or [ to narrow, or dig higher ground.':'Bedrock reached (−'+Math.abs(BEDROCK)+' m below lake). Dig sideways, move to higher ground, or right-click to fill.'}
 }
 if(Number.isFinite(hit.level)&&hit.level!==BEDROCK){
  const depth=Math.abs(hit.y-hit.level),far=depth.toFixed(depth<.1?2:1)+' m '
  return {ok:true,reason:'',hit,depth,
   prompt:(fill?'Fill ':'Cut ')+far+(fill?'up':'down')+(Number.isFinite(level)?' to the height you set':' to feet (Grade)'),notice:''}
 }
 const depth=Math.max(0,hit.y-BEDROCK),cutsLeft=PATCH_LIMIT-count
 const cover=(atlas.source||atlas).height(hit.x,hit.z)-low
 if(cover>3||hit.box||hit.dx!==undefined||column){
  const rock=rockName(cover,low)
  return {ok:true,reason:'',hit,depth,rock,
   prompt:rock+' · '+Math.abs(low).toFixed(1)+' m '+(low<0?'below':'above')+' lake',notice:''}
 }
 const parts=['bedrock −'+Math.abs(BEDROCK)+' m below lake']
 if(hit.y>.15)parts.push('floods below '+hit.y.toFixed(1)+' m')
 if(cutsLeft<=90)parts.push(cutsLeft+' cuts left in patch')
 return {ok:true,reason:'',hit,depth,
  prompt:'Up to '+depth.toFixed(1)+' m down ('+parts.join(', ')+')',notice:''}
}
