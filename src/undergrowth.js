import {rockPlanes,toJoint} from '../shared/rockPlanes.js'
import {measured} from '../shared/lidar.js'
import {bareBank,shoreKind,shelfSoil} from '../shared/shore.js'
import {course} from './webgpu/lakeCurrent.js'
import {seaAt} from '../shared/seaState.js'
import {field} from '../shared/grove.js'
import {lotAt,lotEdge,roadGap,mown} from '../shared/farmland.js'
import {siteLawn} from '../shared/sites.js'
import {track} from '../shared/roads.js'
import {standAt} from '../shared/forestStand.js'
import {landingSoil} from './ground.js'
import {cover as grounds,coverAt} from '../shared/realWoods.js'

// Which plant grows on which ground, by what really grows there: cattail and
// wild rice in the river mouths, leatherleaf and cottongrass on the bogs,
// blueberry and juniper on bare gneiss, wheat and buckwheat on the clay.
const {min,max,abs}=Math
const [,strike,cross]=rockPlanes()
export const herbNames=['grass','bent','bluejoint','fescue','bracken','brown bracken','goldenrod','aster','winterberry','honeysuckle','huckleberry','chokeberry',
 'reed grass','reeds','spruce','pine','cattail','bulrush','wild rice','sedge','pickerelweed','leatherleaf','blueberry','juniper','sweet gale','timothy','wheat','buckwheat','joe-pye weed','dogwood','cottongrass','ferns']
const [grass,bent,bluejoint,fescue,bracken,brown,goldenrod,aster,winterberry,honeysuckle,huckle,choke,reedgrass,reeds,spruce,pine,cattail,bulrush,rice,sedge,pickerel,leather,blueberry,juniper,gale,timothy,wheat,buckwheat,joepye,dogwood,cotton,ferns]=herbNames.keys()
export const wayside=[goldenrod,aster,pickerel,joepye,cotton]
export const plant={kind:0,high:0,wide:0,light:1,pad:0,fire:0,shield:false}
const say=(kind,high,wide,light,fire=0)=>{plant.kind=kind;plant.high=high;plant.wide=wide;plant.light=light;plant.fire=fire;return true}
const ease=(v,a,b)=>{const t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
// Water depth sets the extent of a bed. Clumps within it run across
// the contours, leaving green stems and glimpses of water between them.
const heads=(x,z,patch)=>ease(.68*field(.21*x-.14*z+8,.27*z+.17*x)+.32*patch,.33,.67)

// The near blades root up to .62 m from the centre, then bow another
// half metre. Test the ground under the tuft on the side facing the cut.
// A gallery with an intact roof leaves the grass above it alone.
export function cutTuft(chart,edits,x,y,z,kind,width){
 if(abs(chart.height(x,z)-y)>.036)return true
 const blades=kind<4||kind===6||kind===7||kind===12||kind===13
 // Each stroke is indexed up to two metres outside its bounds.
 const reach=min(2,max(blades?1.1:0,.58*width))
 for(let i=edits.length-1;i>=0;i--){
  const e=edits[i]
  let dx=e.x-x,dz=e.z-z
  if(dx*dx+dz*dz>(e.r+reach)**2)continue
  if(e.box){
   const side=e.box-.04
   dx-=min(side,max(-side,dx))
   dz-=min(side,max(-side,dz))
  }
  const d=Math.hypot(dx,dz)
  if(!d)continue
  const t=min(1,reach/d),u=x+dx*t,v=z+dz*t
  if(abs(chart.height(u,v)-chart.source.height(u,v))>.036)return true
 }
 return false
}

// Where a season of wind can leave lilies undisturbed. Test the
// prevailing wind and a northerly at the same strength, independent of
// today's weather. A single sounding serves a whole stretch of reeds.
const bays=new Map()
function shelter(x,z){
 const i=Math.floor(x/24),j=Math.floor(z/24),id=i+j*8192
 if(bays.has(id))return bays.get(id)
 const height=yaw=>seaAt(i*24+12,j*24+12,0,{speed:9,yaw}).height
 const lee=1-ease(.7*height(1.06)+.3*height(Math.PI),.046,.16)||0
 if(bays.size>=4096)bays.clear()
 const bay={lee,flow:Math.hypot(...course(i*24+12,j*24+12))}
 bays.set(id,bay)
 return bay
}

// Where the ground has been flown over, what grows is what was seen to grow.
// The mats, the bog and the reeds each keep their own few plants, touching,
// and bare rock stays bare but for its cracks. Null leaves it to the woods.
function seen(tile,x,z,y,bush,pick,scale,roll,patch,damp,tint){
 // Edges wander within a square, so that none of them shows its corners.
 const kind=coverAt(tile,x+2.4*(patch-.5)+.8*(roll-.5),z+2.4*(field(x*.51+40,z*.53)-.5)+.8*(tint-.5))
 const l=.72+.3*patch
 if(kind===grounds.rock){
  if(bush)return false
  const joint=min(abs(toJoint(strike,x,y,z)),abs(toJoint(cross,x,y,z)))
  if(joint>.09+.1*damp||pick>.05+.5*ease(patch,.35,.7))return false
  return say(roll<.62?bent:roll<.8?fescue:blueberry,.09+.2*scale,.3+.4*scale,.86+.2*tint)
 }
 if(kind===grounds.juniper){
  if(bush)return pick<.86&&say(juniper,.34+.42*scale,1.6+1.3*scale,.8+.3*patch)
  if(pick>.9)return false
  return roll<.16?say(blueberry,.24+.22*scale,.6+.5*scale,l):say(juniper,.26+.3*scale,1+.8*scale,.82+.3*patch)
 }
 if(kind===grounds.heath){
  if(bush)return pick<.42&&(roll<.2?say(juniper,.3+.4*scale,1.4+1.2*scale,.7):roll<.8?say(blueberry,.32+.26*scale,.9+.7*scale,l):say(huckle,.5+.3*scale,.9+.6*scale,l))
  if(pick>.74)return false
  return roll<.55?say(blueberry,.2+.22*scale,.55+.45*scale,l):roll<.76?say(bent,.2+.26*scale,.6+.4*scale,.9):roll<.9?say(fescue,.18+.2*scale,.6+.3*scale,.9):say(brown,.35+.3*scale,.6+.4*scale,l)
 }
 if(kind===grounds.leatherleaf){
  if(bush)return pick<.9&&(roll<.78?say(leather,.68+.5*scale,2.3+1.2*scale,1+.4*patch):roll<.85?say(gale,.8+.5*scale,1.2+.6*scale,.78):roll<.95?say(dogwood,1.1+1.3*scale,1.3+.9*scale,.8):say(spruce,.7+1.5*scale,.6+.9*scale,.66))
  if(pick>.93)return false
  return roll<.88?say(leather,.46+.4*scale,1.25+.7*scale,1+.4*patch):roll<.97?say(sedge,.4+.32*scale,.7+.4*scale,l):say(cotton,.5+.25*scale,.5+.2*scale,1.02)
 }
 if(kind===grounds.sedge||kind===grounds.pads||kind===grounds.water){
  // The outer belt of a marsh stands taller, with its feet in the water.
  const tall=heads(x,z,patch)*(y<.32?1:.45)
  if(bush)return pick<.6&&say(y<.3&&tint>.45?cattail:reeds,.8+.7*scale+.6*tall,.9+.5*scale,.8+.25*patch)
  if(pick>.94)return false
  return roll<.5?say(reedgrass,.62+.5*scale+.5*tall,.85+.4*scale,l+.08):roll<.86?say(sedge,.5+.38*scale+.2*tall,.85+.45*scale,l):say(y<.3?reeds:bluejoint,.8+.5*scale+.4*tall,.7+.4*scale,l)
 }
 if(kind===grounds.thicket){
  if(bush)return pick<.94&&(roll<.42?say(dogwood,1.5+1.5*scale,1.6+1.1*scale,.66+.26*patch):roll<.72?say(winterberry,1.4+1.5*scale,1.5+1*scale,.62+.26*patch):say(gale,.9+.6*scale,1.3+.7*scale,.68))
  if(pick>.8)return false
  return roll<.6?say(sedge,.45+.4*scale,.8+.4*scale,.72):say(ferns,.45+.35*scale,.8+.4*scale,.7)
 }
 if(kind===grounds.grass){
  if(bush)return pick<.05&&say(goldenrod,.6+.4*scale,.7+.4*scale,.95)
  return pick<.9&&say(roll<.5?grass:roll<.8?timothy:fescue,.16+.24*scale,.7+.4*scale,.95)
 }
 return null
}

// One draw of the lot. bush asks for what is seen from far off instead of
// what grows between your feet. pick, scale and roll are fresh random numbers.
export function undergrowth(c,x,z,y,bush,pick,scale,roll){
 plant.pad=0;plant.fire=0
 const pool=c.still(x,z),lake=pool===null,depth=(lake?0:pool)-y
 const m=c.mix(x,z)
 let kind=0,sum=0
 for(;kind<10;kind++)if((sum+=m[kind])>=roll)break
 const patch=field(x*.49,z*.47),damp=field(x*.129-z*.084,z*.119+x*.058),tint=field(x*.089+23,z*.14-16)
 const edgeM=lake&&y<19&&y>=-1.35?c.lakeEdge?.(x,z)??36:36
 const margin=edgeM<26?shoreKind(c,x,z):null
 plant.shield=edgeM<22&&margin!==null&&margin<2
 const wet=margin===3?1:m[1]+m[3]+m[4]+m[2]*.5
 if(depth>-.05){
  // In the water. Colonies follow the depth: pickerelweed at the edge, then
  // cattail, bulrush and rice, and pads over the last of the bottom.
  if(depth>1.35)return false
  const colony=field(x*.034+9,z*.034)
  const water=lake?null:c.waterAt(x,z),river=water?.kind==='River'
  // The survey cuts a shallow trough down each brook. Leave its
  // centre open and let reeds take root on the slower inside margin.
  if(water?.half){
   const run=ease(c.brookNear(x,z).steep,0,.06),middle=ease((depth-.08)/(.1+.34*min(1,water.half)),0,.46)
   if(roll>(.34-.27*run)*(1-middle))return false
  }else if(river&&roll>.6*(1-ease(depth,.08,.54)))return false
  if(lake){
   // Reeds take the shallower side of a colony. Leave channels
   // through them and a fringe of floating leaves on the outside.
   if(plant.shield)return false
   const {lee,flow}=shelter(x,z),bank=lee*lee*(1-.94*m[9]-.55*m[8])
   if(roll<.96*ease(flow,.07,.78))return false
   // Open runs between stands of bulrush. Along the same contour
   // the cover varies with the bed, even over a level mud flat.
   if(margin===3&&pick>.22+.78*ease(.58*patch+.42*damp,.21,.68))return false
   const bed=ease(.48*damp+.34*patch+.18*colony,.33,.64)*bank
   if(!bush&&flow<.13&&depth>.32&&depth<1.16&&pick<.28*bed*bed*ease(patch,.18,.65)){
    plant.pad=.5+.74*scale
    return false
   }
   // Wild rice needs the margins, but leave quieter openings
   // between its tall stands, especially at the deep edge.
   if(wet>.06&&pick>.08+.82*ease(.68*damp+.32*patch,.33,.72))return false
   if(depth<.49&&pick<bed*(bush?.31:.52)*(1-ease(wet,.07,.32))){
    const h=(.42+.76*scale+.27*damp)*(.56+.44*bank)+depth
    if(depth<.13&&tint<.45)return say(sedge,h*.49,.76+.42*scale,.87+.33*patch)
    return say(damp>.63?cattail:tint>.46?bulrush:reeds,h,.61+.57*scale,.79+.26*patch)
   }
  }
  const near=lake?ease(wet,.02,.5):river?.3+.3*wet:.48
  if(!bush&&!lake&&!water?.half&&!river&&depth>.3&&patch*.5+colony*.5>.46&&pick<.5&&near>.4)plant.pad=.5+scale
  const grows=near*.62+damp*.3+patch*.2-(lake&&wet<.05?.12:0)
  if(grows<.5||pick>.25+near*.75||!bush&&scale>.45+near)return false
  const light=.74+.36*patch
  if(depth<.34){
   if(pick<.2&&!bush)return say(pickerel,.62+.35*scale,.8+.3*scale,light)
   if(colony>.44||near<.4){
    // Last year's reed stems rise in islands above this year's green shoots.
    const stand=heads(x,z,patch)
    if(roll>.19+.81*stand)return pick<.61&&say(sedge,depth+.31+.52*scale,.63+.55*scale,light)
    const h=depth+.47+.72*scale+.78*stand
    return say(colony>.66?reeds:bush||pick<.7?cattail:reedgrass,h,.64+.66*scale+.32*stand,light)
   }
   return say(sedge,.7+.35*scale,1+.4*scale,light)
  }
  if(depth<.8&&colony<.55){
   // A flush of young stems along the edge of each bed. Let water
   // reach back into it, even where the bottom lies at one depth.
   const stand=heads(x,z,patch),edge=1-ease(depth,.51,.86)
   const strength=(.21+.79*stand)*edge
   if(lake&&roll>(bush?.53:.78)*strength+.12)return false
   const h=.41+.5*scale+strength*(.36+.56*scale)
   const w=.41+.32*patch+.34*strength
   return say(bulrush,depth+h,w,light*(.9+.27*tint))
  }
  if(depth<1.15&&near>.4&&colony>.5){
   // Older stalks stand above the younger green fringe of the bed.
   const ripe=heads(x,z,patch)
   if(ripe<.28||roll>.12+.88*ripe)return pick<.54&&say(bulrush,depth+.34+.46*scale,.53+.51*scale,light)
   const crown=.18+.67*scale+.51*ripe+.36*patch
   return say(rice,depth+crown,.38+.45*patch+.29*ripe,light*(.71+.35*ripe))
  }
  return false
 }
 // The cut ends in uneven bites where a rake or wheel turns.
 // Keep the sightline, collision and planting exclusions unchanged.
 const cut=1.85*damp+1.28*patch+.74*roll
 if(siteLawn(x,z,undefined,cut-1.64)||track(x,z,.61*cut)){
  return !bush&&pick<.28+.44*patch&&say(pick<.35?grass:fescue,.06+(.075+.16*damp)*scale,.42+.36*scale,.79+.26*patch)
 }
 const flown=kind!==5&&c.woodsAt?.(x,z)
 if(flown&&(!c.wild||c.wild(x,z)>.6)){
  const found=seen(flown,x,z,y,bush,pick,scale,roll,patch,damp,tint)
  if(found!==null)return found
  // Under the trees. A wet floor has its own ferns and sedge.
  kind=y<.9?2:0
 }
 // Keep the smooth backs clear. Low juniper and blueberry follow the
 // edge of the exposed rock, with sweet gale at the water.
 const tile=c.crowns?.(x,z)
 const granite=tile&&margin===0&&kind!==5&&kind!==10&&c.nearWater(x,z)>2
 const back=granite?bareBank(tile,x,z,y,edgeM):0
 if(margin===0&&kind!==5&&edgeM<10&&y<1.54&&c.wild){
  const bank=(1-c.wild(x,z))*ease(y,.05,.19)*(1-ease(y,1,1.54))*(1-ease(edgeM,7,10))
  if(bank>0){
   const pocket=landingSoil(x,z)
   if(bush&&pick>1-.88*(1-pocket)*bank)return false
   if(!bush&&pick<bank*pocket*.79){
    if(y<.42||roll<.51)return say(sedge,.17+.37*scale,.42+.52*patch,.68+.31*tint)
    if(roll<.83)return say(bent,.12+.21*scale,.57+.36*scale,.76+.23*damp)
    return say(tint<.46?juniper:blueberry,.19+.26*scale,.66+.61*pocket,.67+.21*patch)
   }
  }
 }
 // A cell of rocky soil can end halfway up a grassy bank. Carry the
 // sedge and sweet gale across that boundary wherever soil remains.
 if(granite&&y>.1&&m[6]>.04){
  // A steep pitch alone can look like bare stone in the marsh.
  // Follow the measured cover where the grass continues up the bank.
  const exposed=min(back,measured(tile,x,z,true)*1.55)
  const fringe=ease(m[6],.04,.16)*ease(y,.1,.42)*(1-ease(exposed,.24,.56))
  if(pick<fringe*(bush?.72:.91)){
   if(bush){
    if(y>1.25&&roll>.55)return say(goldenrod,.7+.56*scale,.69+.58*patch,.94)
    return say(y<.84?gale:blueberry,.34+.59*scale,.83+patch,.74+.24*patch)
   }
   if(y>.75&&pick>.41)return say(roll<.74?reedgrass:goldenrod,.56+.61*scale,.83+.59*patch,.78+.26*patch)
   return say(y<.62?sedge:tint<.44||roll>.54?bent:bluejoint,.31+.48*scale,.75+.53*patch,.82+.23*patch)
  }
 }
 if(tile&&lake&&kind!==5&&kind!==10&&!(margin===3&&kind===6)){
  const stone=granite?back:measured(tile,x,z,true)
  // Roots follow the same two sets of splits as the exposed granite.
  // Only narrow mats can cling to a crack on a polished back.
  if(granite&&y>.29&&stone>.19&&pick<(bush?.42:.19)){
   const joint=min(abs(toJoint(strike,x,y,z)),abs(toJoint(cross,x,y,z)))
   if(joint<.11+.24*damp&&patch>.32){
    return say(roll<.6?juniper:blueberry,.18+.36*scale,.56+1.3*patch,.68+.25*patch)
   }
  }
  if(stone<=.58&&granite&&bush&&edgeM<9&&y<5){
   // Low thickets lean out over the lake. Leave the high backs of
   // rock open and put young pines in deeper pockets among the shrubs.
   const soil=1-ease(stone,.31,.81)
   if(pick<soil*(.76+.54*damp)*ease(y,.07,.34)){
    plant.shield=true
    if(stone<.55&&y>.47&&roll<.24*soil){
     const h=1.38+scale*3.23
     return say(pine,h,h*(.96+.35*damp),.87+.28*patch)
    }
    // A low mat can trail a metre or two along the bank. Taller
    // thickets need a pocket of deeper soil, with open runs between.
    const pocket=ease(.69*patch+.31*damp,.26,.68)
    if(pick>.19+.67*pocket)return false
    const h=.23+(.34+.69*pocket)*scale,w=.72+1.13*scale+.88*pocket
    if(y<.75&&roll>.7)return pocket<.19?say(sedge,h*.81,w*.57,.82):say(gale,h,w*.72,.74+.29*patch)
    if(roll<.48||tint>.57)return say(blueberry,h*.9,w*.78,.71+.23*patch)
    return say(juniper,h*.69,w*1.23,.62+.29*patch)
   }
  }
  if(stone>.58)return false
  if(stone>.19){
   plant.shield=true
   if(pick>(.58-stone)*(granite?(bush?1.48:.54):(bush?.81:.29)))return false
   if(y<.56)return say(gale,.38+.58*scale,.72+1.2*damp,.7+.22*patch)
   // Low mats in damp breaks and upright fern tips higher up.
   if(!bush&&roll<.34&&y>.62)return say(ferns,.34+.32*scale,.5+.47*damp,.96)
   return say(tint<.46?juniper:blueberry,.31+.37*scale,.65+.98*damp,.84+.19*patch)
  }
 }
 if(margin===3&&y<.57){
  const bed=ease(.54*damp+.46*patch,.22,.7)
  if(y<.25&&bush&&pick<bed)return say(reeds,.35+.71*scale+.78*heads(x,z,patch),.63+.74*scale,.73+.35*patch)
  return pick<.31+.6*bed&&say(tint<.29?reedgrass:sedge,.23+.27*bed+.38*scale,.54+.6*scale,.7+.34*patch)
 }
 // The bare shelf is scoured clean every spring. The first plants
 // trail along seams above the stain, in low mats sheltered from wind.
 if(plant.shield&&kind!==5&&kind!==10){
  const split=abs(Math.sin(.6744*z-.2628*x+field(x*.12,z*.12)))
  const seam=1-ease(split,.075,.26),earth=granite?1-back:shelfSoil(x,z,y,edgeM)
  const cover=max(seam*ease(y,.52,1.38),earth*ease(y,.07,.4))
  // A lower tier of young trees and sprawling juniper closes the
  // spaces below the old pines. Let the bare points interrupt it.
  if(bush){
   if(pick>cover*(.26+.63*ease(damp,.29,.72)))return false
   // The lowest cracks carry trailing juniper. A spruce needs
   // shelter above the reach of the spring wash.
   if(y<1.65&&edgeM<8){
    if(tint>.57)return say(y<.55?gale:blueberry,.35+.66*scale,1.3+1.15*patch,.66+.27*patch)
    return say(juniper,.2+.42*scale,1.34+1.97*damp,.65+.3*patch)
   }
   if(earth>.35&&pick<.36&&y>.23){
    const h=1.2+3.6*scale
    return say(tint<.37?spruce:pine,h,h*(.81+.56*damp),.58+.27*patch)
   }
   if(tint<.62)return say(juniper,.55+.86*scale,2.4+1.86*scale,.55+.29*tint)
   return say(blueberry,.43+.66*scale,1.48+1.05*scale,.62+.31*patch)
  }
  // Bind the duff under the pines with bent grass. Small heaths
  // sprawl in groups around a damp crack, leaving bare rock between.
  if(earth>.68&&damp>.31&&pick<.28*cover)
   return say(pick<.09?fescue:bent,.1+.25*scale,.54+.43*scale,.77+.26*patch)
  if(pick>cover*.18*ease(.58*damp+.42*patch,.31,.64))return false
  if(tint>.61)return say(blueberry,.28+.42*scale,.85+.55*scale,.75+.34*patch)
  return say(tint<.33?fescue:bent,.14+.25*scale,.51+.34*scale,.83+.21*patch)
 }
 const nearWater=kind===5||depth>-1.2||m[0]>.5&&damp<.35?c.nearWater(x,z):99
 // The sickle turns well short of a soft bank. Thin stalks among
 // low, spreading grass mark the irregular edge of the crop.
 let verge=1
 if(kind===5&&min(nearWater,edgeM)<5){
  const brook=nearWater<5&&c.brookNear(x,z)
  if(!brook||nearWater+.1<brook.d){
   // The binder turns inland before the wheels sink in soft clay.
   const d=min(nearWater,edgeM),edge=1.6+1.64*damp+1.17*patch+.51*roll
   verge=.42+.58*ease(d,edge-.1,edge+.87)
   if(d<edge){
    if(bush)return d>.75&&tint>.57&&pick<.21&&say(dogwood,.71+.64*scale,1.13+.65*damp,.74+.18*tint)
    if(pick>.88)return false
    const low=d<.63+.84*damp
    return say(low?sedge:pick<.14?joepye:pick<.47?bent:grass,(low?.28:.14)+(.24+.28*damp)*scale,.63+.61*patch,.76+.27*patch)
   }
  }else{
   const edge=.93+1.11*patch+.51*damp+.52*roll
   const rise=ease(brook.d,edge-.96,edge)
   verge=.36+.64*ease(brook.d,edge-.1,edge+.74)
   if(brook.d<edge){
    if(bush||pick>.84+.12*rise)return false
    const high=.093+(.105+.25*rise+.15*patch)*scale
    return say(pick<.31?fescue:pick<.62?grass:bent,high,.71+.49*scale,.72+.36*patch+.17*rise)
   }
  }
 }else if(nearWater<3&&c.brookNear(x,z)?.d<1.15&&roll<(bush?.84:.52)){
  return false
 }
 // Along a brook, whatever the country is.
 if(nearWater<4.5&&pick<.5&&kind!==5){
  if(bush)return pick<.2?say(dogwood,1.3+scale,1.5+scale,.85+.3*patch):pick<.34?say(honeysuckle,1.5+1.2*scale,1.8+scale,.72+.3*patch):say(ferns,.8+.4*scale,1.2+.5*scale,.8+.3*patch)
  return pick<.17?say(joepye,1+.6*scale,1+.5*scale,.9):pick<.32?say(sedge,.5+.3*scale,.8+.4*scale,.85+.3*patch):say(ferns,.5+.35*scale,.8+.4*scale,.8+.35*patch)
 }
 if(kind===5){
  const lot=lotAt(x,z),edge=lotEdge(x,z),k=lot.crop,road=roadGap(z)
  // Two ruts with a strip of grass between them, and a verge nobody mows.
  if(road<3)return !bush&&(road<.42||road>1.35)&&pick<(road<.42?.6:.5+.14*road)&&say(pick<.2?fescue:grass,(.09+.1*scale)*(road>1.9?1.7:1),.5+.3*scale,.9+.2*patch)
  if(c.yard?.(x,z))return !bush&&pick<.5&&say(pick<.3?grass:fescue,.08+.11*scale,.5+.3*scale,.9+.25*patch)
  // Hedges of weeds and wild plums along the lot lines.
  if(edge<2.6)return bush?pick<.42&&(pick<.2?say(choke,1.2+scale,1.4+scale,.8):say(goldenrod,1+.3*scale,1.1+.3*scale,.95)):pick<.72&&(pick<.12?say(goldenrod,.8+.4*scale,.7,1):pick<.22?say(aster,.6+.3*scale,.6,.95):say(pick<.45?bluejoint:grass,.5+.5*scale,1,.95))
  if(edge<4||k===4)return false
  if(mown(lot))return !bush&&pick<.8&&say(pick<.5?grass:timothy,.09+.08*scale,.5+.3*scale,1.06+.25*patch)
  if(k===1)return pick<.96&&say(wheat,verge*(.84+.16*scale)*(.92+.16*patch),(bush?1.9:.92+.2*scale)*(.35+.65*verge),(.92+.24*patch)*.95)
  if(k===2)return pick<.8&&say(buckwheat,.5+.2*scale,bush?1.7:.78+.2*scale,.82+.24*patch)
  if(k===3)return bush?pick<.6&&say(bluejoint,.6+.2*scale,1.8,.8+.25*tint):pick<.86&&say(pick<.32?timothy:pick<.4?bluejoint:grass,(pick<.4?.66:.42)+.24*scale,1+.3*scale,.88+.3*patch)
  // Cut short, and gone over by the gleaners.
  return !bush&&pick<.8&&say(wheat,.13+.08*scale,.34+.2*scale,1.02+.25*patch)
 }
 let w
 // Distinct bush stand undergrowth so you read where you are at a glance.
 if(kind===0||kind===2||kind===6||kind===7||kind===8){
  w=c.forest(x,z)
  const st=standAt(c,x,z,y,{kind,w,near:nearWater})
  if(st.strength>.38){
   const k=st.kind,s=st.strength,l=.64+.36*patch
   if(k==='burn'){
    // Shoulder-high rose-magenta fireweed colonies over charred dry ground.
    const colony=.55*field(x*.06+7,z*.06-3)+.45*patch
    if(bush){
     if(pick>.56*s+.18)return false
     if(colony>.44&&pick<.4)return say(joepye,1.05+.6*scale,1.15+.5*scale,.95+.25*patch,1)
     return pick<.56?say(bracken,.75+.35*scale,1.05+.4*scale,.82):say(pine,.65+.7*scale,.7+.6*scale,.78)
    }
    if(pick>.78)return false
    if(colony>.43&&pick<.46)return say(joepye,.78+.64*scale,.74+.36*scale,.94+.24*patch,1)
    if(pick<.68)return say(bracken,.48+.36*scale,.72+.38*scale,.76+.25*patch)
    return say(bent,.26+.28*scale,.75+.35*scale,.72+.25*patch)
   }
   if(k==='sugar_bush'||k==='hemlock_dark'){
    // A gap in the roof gives a whole bank of fronds a start. Between
    // those banks leave room to see last year's leaves and the roots.
    const dark=k==='hemlock_dark',sun=ease(.62*patch+.38*tint-.24*w.shut,.2,.59)
    // Young trees come up together in a clearing. Fill the edges
    // with berry canes, leaving the floor between openings quiet.
    const gap=ease(.67*tint+.33*damp-.12*w.shut,.32,.61)
    const young=gap*(dark?.13:.32)
    if(bush&&pick<young){
     const v=pick/young,h=.62+2.45*scale*scale
     if(v<.48)return say(dark||v<.23?spruce:pine,h,h*.92,.61+.25*gap)
     return say(damp>.51?winterberry:honeysuckle,.74+scale,1.04+.83*scale,.71+.22*gap)
    }
    const colony=ease(.54*patch+.46*damp,.34,.7)
    const cover=(.025+.17*colony+.28*sun*colony+.15*gap*gap)*(1.18-.32*s)*(dark?.55:1)
    const chance=bush?cover*.32:cover
    if(pick>=chance)return false
    // Pick within the surviving fraction, so a sparse stand still has
    // several species. Fronds spread further on damp ground.
    const v=pick/chance,h=(bush?1.47:1)*(.16+.39*scale*scale+.14*colony)
    const wide=(bush?1.28:1)*(.36+.52*scale+.24*damp)
    const light=(dark?.56:.7)+.24*sun+.16*scale
    if(!bush&&gap>.73&&v<.054)return say(tint>.51?pine:spruce,.39+.76*scale,.46+.69*scale,light)
    if(v<.12+.14*sun)return say(fescue,h*.71,wide,light)
    if(v<.39)return say(damp<.52?brown:bracken,h*1.12,wide*1.08,light*.94)
    if(v>.9&&sun>.5)return say(tint>.58?aster:honeysuckle,h*1.25,wide*.82,light)
    return say(damp>.64&&v>.76?sedge:ferns,h,wide,light)
   }
   if(k==='cedar_swamp'){
    // Lush cool swamp ferns, sedge tussocks and dogwood under cedar boughs.
    if(bush){
     if(pick>.52)return false
     return pick<.18?say(dogwood,1.25+.9*scale,1.45+.8*scale,.68+.24*patch):pick<.28?say(spruce,.95+1.4*scale,.9+1.2*scale,.6):say(ferns,.85+.42*scale,1.25+.5*scale,.66+.26*patch)
    }
    if(pick>.78)return false
    return pick<.46?say(ferns,.52+.42*scale,.86+.44*scale,.62+.3*patch):pick<.76?say(sedge,.44+.36*scale,.82+.42*scale,.64+.28*patch):say(bracken,.48+.3*scale,.72+.36*scale,.58+.25*patch)
   }
   if(k==='beaver_meadow'){
    // Bright open sunlit meadow of tall bluejoint, sedge, goldenrod & cattail.
    if(bush){
     if(pick>.64)return false
     if(damp>.62&&pick<.26)return say(cattail,1.35+.5*scale,1.35+.45*scale,.95)
     return pick<.34?say(joepye,1.25+.5*scale,1.25+.4*scale,.95):pick<.5?say(goldenrod,.95+.35*scale,1.05+.35*scale,1.02):say(bluejoint,.85+.35*scale,1.4+.5*scale,.92+.2*patch)
    }
    if(pick>.88)return false
    if(pick<.14&&tint>.46)return say(goldenrod,.72+.38*scale,.62+.24*scale,1.04)
    if(pick<.24&&damp>.58)return say(sedge,.55+.36*scale,.9+.4*scale,.88+.25*patch)
    return say(pick<.48?bluejoint:pick<.72?reedgrass:timothy,.48+.46*scale+.18*patch,.98+.5*scale,.88+.28*patch)
   }
   if(k==='blowdown'){
    // Tangled sunlight gap: thick bracken, honeysuckle, winterberry & saplings.
    if(bush){
     if(pick>.62)return false
     return pick<.16?say(spruce,1.05+1.7*scale,.95+1.4*scale,.74):pick<.32?say(honeysuckle,1.45+1.1*scale,1.65+1.0*scale,.78+.24*patch):pick<.46?say(winterberry,1.05+.9*scale,1.25+.8*scale,.82):say(bracken,.82+.35*scale,1.15+.45*scale,.84+.24*patch)
    }
    if(pick>.82)return false
    return pick<.34?say(bracken,.54+.38*scale,.78+.42*scale,.8+.28*patch):pick<.52?say(honeysuckle,.52+.4*scale,.76+.44*scale,.78):pick<.68?say(ferns,.48+.32*scale,.72+.38*scale,.82):say(bent,.32+.32*scale,.85+.42*scale,.82+.26*patch)
   }
   if(k==='pine_rock'){
    // Sunlit pine needle & granite floor with blueberry cushions and juniper.
    if(bush){
     if(pick>.38)return false
     return pick<.14?say(juniper,.5+.45*scale,1.5+1.1*scale,.9):pick<.3?say(blueberry,.48+.28*scale,1.05+.55*scale,.96):say(pine,.75+.9*scale,.75+.85*scale,.86)
    }
    if(pick>.52)return false
    return pick<.44?say(blueberry,.28+.24*scale,.58+.36*scale,.98):pick<.62?say(juniper,.36+.24*scale,.88+.46*scale,.9):say(tint>.45?bent:fescue,.22+.26*scale,.68+.38*scale,.96)
   }
   if(k==='birch_hill'){
    // Airy dappled hillside of bracken, ferns, goldenrod, aster & light fescue.
    if(bush){
     if(pick>.4)return false
     return pick<.2?say(bracken,.76+.35*scale,1.1+.45*scale,l*1.12):pick<.32?say(goldenrod,.9+.32*scale,1.0+.3*scale,1.04):say(ferns,.72+.34*scale,1.05+.4*scale,l*1.08)
    }
    if(pick>.72)return false
    return pick<.24?say(bracken,.48+.34*scale,.72+.4*scale,l*1.1):pick<.42?say(ferns,.44+.3*scale,.68+.36*scale,l*1.08):pick<.54&&tint>.42?say(tint>.7?goldenrod:aster,.52+.32*scale,.44+.2*scale,1.04):say(fescue,.26+.28*scale,.82+.42*scale,l*1.06)
   }
   if(k==='boulder_field'){
    // Woodland ferns & bracken tucked among mossy glacial boulders.
    if(bush){
     if(pick>.38)return false
     return pick<.22?say(ferns,.78+.38*scale,1.15+.45*scale,.72+.28*patch):say(bracken,.7+.32*scale,1.02+.4*scale,.72+.26*patch)
    }
    const cover=.16+.61*ease(.62*patch+.38*damp,.25,.73)
    if(pick>=cover)return false
    const v=pick/cover
    return v<.56?say(ferns,.26+.55*scale,.58+.56*scale,.68+.3*patch):v<.83?say(bracken,.28+.46*scale,.61+.42*scale,.68+.26*patch):say(blueberry,.21+.24*scale,.5+.36*scale,.76)
   }
  }
 }
 if(kind===6||kind===10){
  const thin=kind===10?.35:1
  if(pick>(.62+.36*patch)*thin)return false
  if(bush)return pick<.1&&(damp>.6?say(dogwood,1.1+scale,1.3+scale,.9):say(tint<.5?winterberry:honeysuckle,.9+scale,1.1+scale,.7+.3*patch))||pick<.3&&(damp>.64?say(joepye,1.4+.5*scale,1.5,.95):say(tint>.5?goldenrod:aster,.95+.35*scale,1.1+.4*scale,1))
  if(pick<.13&&tint>.5)return say(goldenrod,.7+.4*scale,.62+.25*scale,.98)
  if(pick<.2&&tint<.52)return say(aster,.5+.3*scale,.5+.25*scale,.95)
  return say(pick<.3?timothy:tint>.62?bluejoint:tint>.42?bent:pick<.6?grass:fescue,.34+.42*scale+.2*patch,.95+.5*scale,.78+.4*patch)
 }
 if(kind===1||kind===3){
  // Sedge meadow above the reach of the water.
  if(bush)return pick<.75&&(kind===3?pick<.2?say(gale,.8+.5*scale,1.2+.5*scale,.85):pick<.34?say(leather,.7+.4*scale,1.1+.5*scale,.9):say(sedge,.8+.4*scale,1.5+.5*scale,.8+.35*patch):pick<.4?say(reeds,1.3+.6*scale,1.4+.6*scale,.85):say(cattail,1.45+.5*scale,1.5+.5*scale,.95))
  if(pick>.86)return false
  return kind===3&&pick<.12?say(cotton,.55+.25*scale,.6+.2*scale,1.05):pick<.2&&kind===3?say(leather,.5+.3*scale,.7+.3*scale,.9):kind===1&&pick<.3?say(reeds,1+.6*scale,.9+.5*scale,.88):say(pick<.7?sedge:reedgrass,.5+.4*scale,.9+.4*scale,.76+.4*patch)
 }
 if(kind===4){
  if(bush)return pick<.6&&(pick<.1?say(spruce,1+1.8*scale,.9+1.5*scale,.8):pick<.3?say(gale,.7+.4*scale,1.1+.5*scale,.8):say(leather,.6+.35*scale,1.2+.5*scale,.8+.3*patch))
  if(pick>.9)return false
  return tint>.56&&pick<.34?say(cotton,.5+.25*scale,.55+.2*scale,1.08):pick<.56?say(leather,.36+.3*scale,.66+.35*scale,.75+.4*patch):pick<.68?say(huckle,.3+.2*scale,.55+.3*scale,.75):say(sedge,.34+.24*scale,.7+.3*scale,.8+.3*patch)
 }
 if(kind===2){
  if(bush)return pick<.42&&(pick<.12?say(dogwood,1.2+scale,1.4+scale,.75):pick<.2?say(spruce,1+1.5*scale,.9+1.3*scale,.7):say(ferns,.9+.4*scale,1.3+.5*scale,.65+.35*patch))
  if(pick>.7)return false
  return pick<.34?say(ferns,.55+.4*scale,.85+.4*scale,.6+.4*patch):pick<.58?say(sedge,.4+.35*scale,.8+.4*scale,.6+.35*patch):say(bracken,.5+.3*scale,.7+.4*scale,.55+.3*patch)
 }
 if(kind===8){
  // Bare rock. Plants keep to the cracks and the hollows that hold soil.
  const crack=max(ease(patch,.55,.74),ease(damp,.6,.8)*.8)
  if(pick>crack*.86)return false
  if(bush)return pick<.12&&tint<.5?say(juniper,.55+.5*scale,1.6+1.2*scale,.85):pick<.36?say(blueberry,.5+.3*scale,1.1+.6*scale,.9):pick<.42?say(pine,.7+.8*scale,.7+.8*scale,.8):pick<.5&&say(huckle,.5+.3*scale,1+.5*scale,.9)
  return pick<.36?say(blueberry,.3+.24*scale,.56+.36*scale,.95):pick<.42?say(juniper,.4+.25*scale,.9+.5*scale,.85):say(tint>.4?bent:bluejoint,.24+.3*scale,.7+.4*scale,.95)
 }
 if(kind===9){
  // Clean sand by the water, then marram in tufts, thicker up the bank.
  const up=y-(lake?0:pool),bank=ease(up,.75,2.1)
  if(up<.55)return false
  if(bush)return pick<.05*bank&&say(pick<.03?gale:juniper,.7+.4*scale,1.3+.6*scale,.9)
  return patch*.7+damp*.3>.66-.3*bank&&pick<.3+.4*bank&&say(pick<.4?bluejoint:fescue,.5+.4*scale,.7+.3*scale,.92)
 }
 if(kind===7){
  if(bush)return pick<.62&&(pick<.16?say(dogwood,1.2+1.1*scale,1.4+scale,.8+.3*patch):pick<.38?say(honeysuckle,1.6+1.5*scale,1.8+1.2*scale,.7+.35*patch):pick<.46?say(choke,1.2+scale,1.3+scale,.85):pick<.54?say(winterberry,1.1+scale,1.3+.9*scale,.8):say(brown,.9+.3*scale,1.2+.4*scale,.85))
  if(pick>.72+.2*patch)return false
  return pick<.2?say(bracken,.5+.35*scale,.7+.4*scale,.75+.3*patch):pick<.3?say(ferns,.45+.3*scale,.7+.4*scale,.8):pick<.36?say(goldenrod,.7+.4*scale,.6+.2*scale,.95):say(tint>.5?bent:fescue,.3+.36*scale,.9+.4*scale,.7+.35*patch)
 }
 // The woods. Grass gives way to ferns and seedlings under a closed roof;
 // pines have blueberries at their feet, and maples keep a bare brown floor.
 w??=c.forest(x,z)
 const leaf=w.leaf/(w.leaf+w.pine+w.jack+w.spruce+w.fir+w.cedar+w.larch+.05),shut=w.shut,open=1-ease(shut,.45,.95),pines=w.pine+w.jack
 const shade=(w.spruce+w.fir+w.cedar)*shut
 const density=.68*patch+.32*damp+.1*(open-.5)-.26*shade
 if(bush){
  const growth=field(x*.063-11,z*.071)
  if(pick>.07+ease(growth,.3,.9)*(.34+.34*open-.18*shade))return false
  const light=.5+.38*growth
  if(pick<.03+.09*(1-leaf))return w.spruce+w.fir+w.cedar>pines*(.4+tint)?say(spruce,1.1+2*scale,(1.1+2*scale)*.92,light):say(pine,.8+.9*scale,(.8+.9*scale)*.95,light)
  if(damp>.62)return pick<.3?say(ferns,.8+.4*scale,1.2+.6*scale,light*1.15):say(bracken,.7+.35*scale,1.1+.5*scale,light*1.1)
  if(pines>.4&&tint>.4)return say(tint>.7?huckle:blueberry,.5+.35*scale,1.1+.6*scale,light*1.1)
  return say(growth>.72?honeysuckle:growth>.6?winterberry:tint>.72&&open>.3?choke:brown,.7+1.05*scale,1+1.1*scale,light)
 }
 if(density<.24+.1*leaf*shut||pick>(.9+min(0,(density-.49)*1.6))*(1-.38*shut*leaf))return false
 const light=(.52+.39*tint+.33*patch)*(.8+.27*open)
 if(pick<.05+.13*ease(density,.61,.87)){
  if(scale<.2)return tint<.5?say(spruce,.5+.9*scale*5,(.5+.9*scale*5)*.92,light):say(pine,.5+.9*scale*5,(.5+.9*scale*5)*.92,light)
  return pines>.35?say(tint>.66?huckle:blueberry,.3+.24*scale,.6+.4*scale,light):say(tint<.5?honeysuckle:winterberry,.45+.4*scale,.7+.5*scale,light*.9)
 }
 if(pick<.26+.12*shut&&damp>.38)return damp>.6?say(ferns,.42+.34*scale,.7+.42*scale,light):say(tint>.74?brown:bracken,.42+.36*scale,.6+.46*scale,light)
 if(pick<.36&&tint>.64&&open>.35)return say(tint>.82?goldenrod:aster,.42+.31*scale,.36+.18*scale,light)
 return pick<.3+.7*(open*.6+.25)&&say(tint>.66?bent:tint<.41?fescue:grass,(.17+.34*scale+.17*patch)*(.64+density*.59)*(.75+.35*open),.9+.57*scale,light)
}
