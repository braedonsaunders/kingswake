import {bareBank,shoreKind,shelfSoil} from '../shared/shore.js'
import {coverage,measured} from '../shared/lidar.js'
import {standAt} from '../shared/forestStand.js'
import {crownIndex} from '../shared/crowns.js'
import {spacing} from '../shared/grove.js'
import {field} from '../shared/field.js'
import {company,cover as grounds,coverShares} from '../shared/realWoods.js'

// Grading a landing takes out the small hollows in the survey. Keep
// the pockets of dark soil, roots and loose stone together on the slope.
export function landingSoil(x,z){
 const hollow=field(.19*x+.11*z,.21*z-.1*x)
 const seam=field(.41*x-.19*z,.33*z+.23*x)
 const t=Math.min(1,Math.max(0,(.68*hollow+.32*seam-.31)*2.75))
 return t*t*(3-2*t)
}

// What kind of ground each corner of a terrain tile is, for the shader:
// marsh, meadow, field and bare rock, then sand or clay, leaf fall, depth of water and damp or exposed ledge.
export function dressPoint(a,b,i,X,Z,h,country,far=false,edge=country.lakeEdge?.(X,Z)??36,up=1){
 const k=4*i,m=country.mix(X,Z)
 let marsh=Math.min(1,m[1]+m[3]+m[4]),mead=Math.min(1,m[6]+m[7]*.5),rock=m[8]
 const f=country.forest(X,Z),leaf=f.leaf,needle=f.pine+f.jack+f.spruce+f.fir+f.cedar+f.larch,near=country.nearWater(X,Z)
 let litter=Math.min(1,leaf/(leaf+needle+.06)),shade=Math.min(1,f.shut*1.85)
 // The crop map spans the whole river bend. Stop the furrows at
 // the wet bank where the standing grain gives way to sedge.
 const margin=Math.min(near,edge)
 const crop=m[5]*Math.min(1,Math.max(0,(margin-1.35)/3))
 mead=Math.min(1,mead+(m[5]-crop)*.77)
 const verge=m[10]*shade
 let damp=Math.min(1,m[2]*.8+(near<5?1-near/5:0))
 const st=standAt(country,X,Z,h,{w:f,near})
 if(st.strength>.2){
  const s=st.strength,kind=st.kind
  if(kind==='cedar_swamp'){damp=Math.min(1,damp+.55*s);litter*=(1-.65*s)}
  else if(kind==='pine_rock'){rock=Math.min(1,rock+.52*s);litter*=(1-.75*s);damp*=(1-.5*s)}
  else if(kind==='birch_hill'){litter=Math.min(1,litter+.55*s);mead=Math.min(1,mead+.22*s)}
  else if(kind==='burn'){rock=Math.min(1,rock+.28*s);litter*=(1-.6*s);damp*=(1-.5*s)}
  else if(kind==='beaver_meadow'){mead=Math.min(1,mead+.68*s);damp=Math.min(1,damp+.3*s)}
  else if(kind==='sugar_bush'){litter=Math.min(1,litter+.78*s);mead*=(1-.5*s)}
  else if(kind==='boulder_field'){rock=Math.min(1,rock+.42*s);damp=Math.min(1,damp+.25*s)}
  else if(kind==='hemlock_dark'){litter*=(1-.82*s);damp=Math.min(1,damp+.24*s);mead*=(1-.6*s)}
 }
 // Clay and sand never occupy the same bank. Keep them either side
 // of neutral in one byte, so the packed terrain needs no new stream.
 const pool=country.still(X,Z)
 let beach=m[9],ledge=0
 const bank=pool===null&&edge<26&&near>2?shoreKind(country,X,Z):null
 if(bank!==null&&h<7){
  const rim=Math.min(1,(26-edge)/13,(7-h)/2)
  if(bank===3)marsh=Math.max(marsh,rim*Math.min(1,Math.max(0,(1.38-h)*1.4)))
  else if(bank===4)beach=-rim
  else if(bank<2){
   const earth=shelfSoil(X,Z,h,edge)
   ledge=rim*(1-Math.max(marsh,m[5],beach,damp))*(1-earth)
   rock*=1-earth*rim
  }
 }
 const tile=country.crowns?.(X,Z),wash=bank===0&&h<1.7&&edge<12
 const wild=pool===null&&(tile||wash)?country.wild(X,Z):0
 if(tile&&pool===null){
  const w=coverage(tile,X,Z)*wild
  const granite=bank===0
  const bare=granite?bareBank(tile,X,Z,h,edge):Math.min(1,measured(tile,X,Z,true)*1.55)
  // The 80 m canopy survey averages small islands with open water.
  // Use the same nearby leaders that shelter the young trees.
  if(tile.trees.length){
   const b=crownIndex(tile,spacing)
   const k=Math.floor(X/spacing)-b.i+(Math.floor(Z/spacing)-b.j)*b.stride
   shade+=(Math.min(1,b.near[k]*.44+(b.head[k]?.39:0))-shade)*w
  }
  // Keep the surveyed sand, clay and reed beds clear of the ledge.
  rock+=(bare-rock)*w
  ledge+=(bare*(1-Math.max(marsh,Math.abs(beach)))-ledge)*w
 }
 // What the pictures from the air show lies over what the old charts say.
 const flown=pool===null&&!far&&country.woodsAt?.(X,Z)
 if(flown){
  const w=country.wild(X,Z)*(1-m[5]),q=coverShares(flown,X,Z),to=(v,x)=>v+(x-v)*w
  const bog=q[grounds.leatherleaf]+q[grounds.thicket],reed=q[grounds.sedge]+q[grounds.pads]+q[grounds.water],mat=q[grounds.juniper],trees=q[grounds.woods]
  // A wall is rock, whatever leans out over it.
  const wall=Math.min(1,Math.max(0,(.86-up)/.16))
  const stone=Math.max(wall,q[grounds.rock]+.12*mat+.3*q[grounds.heath])
  rock=to(rock,stone);ledge=to(ledge,Math.max(wall,q[grounds.rock]+.2*mat+.25*q[grounds.heath]))
  marsh=to(marsh,Math.min(1,reed+.92*bog)*(1-wall));damp=to(damp,(1-wall)*Math.min(1,.5*bog+.4*reed+(h<.9?.4*trees:0)))
  mead=to(mead,q[grounds.grass]+.35*q[grounds.heath]);beach=to(beach,0)
  shade=to(shade,(1-wall)*(trees*(.45+.55*company(flown,X,Z))+.85*mat));litter=to(litter,trees*litter)
 }
 // At a landing the survey height blends out before the buildings.
 // Keep the material across that join and follow the actual water.
 if(wash){
  const reach=1.8+5.6*field(X*.12,Z*.12)-shade*1.9-wild*1.75
  const distance=edge-(1-wild)*Math.max(0,edge-Math.abs(h)*5)
  const lip=Math.min(1,Math.max(0,(reach-distance)/1.85))
  ledge=Math.max(ledge,lip*(1-marsh)*(1-m[5])*Math.min(1,(1.7-h)*1.45,(12-edge)*.25))
  if(wild<1&&h>.06){
   const pocket=landingSoil(X,Z)*(1-wild)*Math.min(1,(h-.06)*3.5,(1.7-h)*2,(12-edge)*.25)
   ledge*=1-.89*pocket
   shade=Math.max(shade,pocket*.87)
  }
 }
 // A road cell spans twenty metres. Keep the forest floor at the
 // sides of the track, which the shader draws at its actual width.
 shade=Math.max(shade,verge)
 mead=Math.min(1,mead+m[10]*.85*(1-shade))
 // Grass gives way to fallen needles in the shade. Store the two
 // on opposite sides of neutral so the transition follows the trees.
 shade*=1-Math.max(mead,m[5],marsh,beach)
 a[k]=255*marsh;a[k+1]=128+Math.round(127*(mead-shade));a[k+2]=255*crop;a[k+3]=255*rock
 b[k]=128+Math.round(127*beach);b[k+1]=255*litter
 // How deep it lies under a pond or a brook, in quarters of ten metres.
 b[k+2]=pool===null?0:far?255:255*Math.min(1,Math.max(0,pool-h)/2.5)
 b[k+3]=128+Math.round(127*(ledge>0?-ledge:damp))
}
