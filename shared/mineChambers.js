// Imaginary pockets in a fixed fold beneath the lake. Nothing is cut
// until a tool breaks through an intact wall. Keep the whole room in
// one streaming column so an old page receives it in one piece too.
import {square,strokeLow,strokeHigh} from './lakeside.js'
import {checkStroke,BEDROCK} from './digging.js'

const stories={
 dry:['A hollow knock','A boarded opening. Four strokes and a slash. Somebody counted the days.'],
 pool:['Water dripping behind the wall','A flooded hollow. A hand pump will drain it.'],
 crystal:['A thin, ringing note','A room lined with quartz. Move your lamp.'],
 book:['A draught through the cracks','An old pay book. “Charged for one lost shovel. Found it in the accounts.”'],
 river:['Water running behind the rock','An underground river runs through here.'],
 fossil:['A hollow knock','A straight shell in the stone. Half the chambers are still there.']
}
const kinds=Object.keys(stories)
export function chamberAt(i,j,k){
 let seed=Math.imul(i,73856093)^Math.imul(j,19349663)^Math.imul(k,83492791)^91471
 const roll=()=>{seed=Math.imul(seed^(seed>>>16),0x45d9f3b);return (seed>>>0)/4294967296}
 if(roll()<.42)return
 const kind=kinds[Math.floor(roll()*kinds.length)]
 // Quartz and old workings run in districts. Travellers can tell
 // friends which way to dig without giving every hill a crystal room.
 const district=Math.imul(Math.floor(i/16),73856093)^Math.imul(Math.floor(k/16),83492791)^91471
 const stone=(Math.imul(district^(district>>>16),0x45d9f3b)>>>0)/4294967296
 if(kind==='book'&&(stone<.5||stone>=.6)||kind==='crystal'&&(stone<.6||stone>=.7)||kind==='fossil'&&stone>=.25)return
 const x=16*i+7+2*roll(),y=10*j+3+4*roll(),z=16*k+7+2*roll()
 if(y> -26||y<BEDROCK+4)return
 const cuts=[],wet=kind==='pool'||kind==='river'
 function hollow(a,b,r,h,d=0){
  cuts.push({x:x+a,y:y+1-Math.min(0,d),z:z+b,r,lo:y-d,hi:y+h,chamber:true})
 }
 const high=kind==='crystal'||kind==='dry'||kind==='river'
 hollow(0,0,2.08,high?6.4+roll()*2.3:3.68)
 if(kind==='river'){
  for(let n=-2;n<=2;n++)hollow(Math.sin(n)*.63,n*1.74,1.48+roll()*.58,3.3+roll(),.68)
 }else{
  for(let n=0;n<5;n++){
   const a=n*Math.PI*.4+.14*roll(),r=1.66+.5*roll()
   hollow(Math.sin(a)*r,Math.cos(a)*r,1.54+.42*roll(),2.55+roll()*1.09)
  }
  // A high shelf on the back wall and a narrow recess beside it.
  if(high){
   hollow(-1.82,-1.85,1.72,5.2,-1.25)
   hollow(2.36,-2.37,1.4,3.1,-.28)
  }
  if(wet)hollow(0,0,1.98,3,2.1)
 }
 cuts[0].discovery=kind
 return {kind,x,y,z,cuts,water:wet?y-.13:null}
}

function separation(a,b){
 return Math.max(Math.hypot(a.x-b.x,a.z-b.z)-a.r-b.r,strokeLow(a)-strokeHigh(b),strokeLow(b)-strokeHigh(a))
}
export function probe(atlas,v,hit){
 if(hit.fill||hit.box||strokeLow(hit)> -21)return
 const {x,z}=hit,y=(strokeLow(hit)+strokeHigh(hit))*.5
 const room=chamberAt(Math.floor(x/16),Math.floor((y-1.5)/10),Math.floor(z/16))
 if(!room)return
 const {kind,cuts}=room
 const gap=Math.min(...cuts.map(e=>separation(e,hit)))
 if(gap>3.8)return
 // Check every lobe before opening any of them. Include filled strokes,
 // and consult adjacent squares even at the corner of a bank.
 for(const e of cuts){
  if(atlas.source.height(e.x,e.z)<e.hi+7)return
  for(const dx of [-e.r,e.r])for(const dz of [-e.r,e.r]){
   const old=atlas.map.get(square(e.x+dx,e.z+dz))
   if(old?.some(o=>separation(o,e)<0))return
  }
  if(!checkStroke({atlas,v,hit:e}).ok)return
 }
 if(gap>=0)return {hint:stories[kind][0]}
 if(kind==='book'){
  const district=atlas.nearest?.(room.x,room.z)?.id
  if(v.mine?.books?.[district]){
   cuts[0].discovery='working'
   return {...room,notice:'Old pit props. Somebody took the rails and left the sleepers.'}
  }
  room.district=district
 }
 return {...room,notice:stories[kind][1]}
}
