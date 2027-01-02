import {yardClearance} from './backlots.js'
import {leaveOpen,districtAt} from './lotDistricts.js'
import {lotCleared,lotAt,lotsAround,groveRevision,lotCuts} from './lots.js'
import {inCroft} from './countryFields.js'
import {archway,lowHouse} from './watchPlaces.js'
import {mill} from './millwright.js'
import {dens as greatDens,galeTrack} from './greatBeasts.js'
import {measured as surfaceHeight} from './lidar.js'
import {cliffGap,perch} from './cliffs.js'
import {crownIndex} from './crowns.js'
import {mineralAt,outcrops} from './resources.js'
import {ports} from './harbors.js'
import {bareBank,shoreKind,outcrop,shelfSoil} from './shore.js'
import {at,field,seedAt} from './field.js'
export {field,seedAt}
import {caveClear} from './caves/index.js'
import {track,posts} from './roads.js'
// One jittered trial per survey cell. This is also the renderer's source
// of stems, so an axe finds the same trunk at every graphics setting.
import {district} from './streets.js'
import {coves} from './anchorages.js'
import {clearings,dens} from './clearings.js'
import {siteCleared,sitesNear,roadStops} from './sites.js'
import {hoards} from './treasure.js'
import {yardAt,planted} from './farms.js'
import {cover as grounds,coverAt,stems,wood} from './realWoods.js'
import {standAt,timberAt} from './forestStand.js'

export const spacing=4.5
const heightScale=[1.53,.97,1.1,1.2]
const labels=['Eastern white pine','Paper birch','Sugar maple','Black spruce']
// Sixteen forms, four to a family: pines, birches, broad crowns and spires.
export const treeNames=['Eastern white pine','Paper birch','Sugar maple','Black spruce','Old white pine','Yellow birch','Red maple','Balsam fir',
 'Jack pine','Trembling aspen','Red oak','White cedar','Red pine','Drowned snag','Black ash','Tamarack']
// Height against a full-grown stem, and thickness against its height.
const tall=[1.5,.97,1.1,1.05,1.55,1.05,.95,1.08,.95,1.12,1.0,.8,1.35,.8,1.2,1.0]
const stout=[.14,.192,.336,.25,.18,.24,.3,.25,.26,.2,.36,.27,.15,.24,.4,.24]
const {floor,min,max,hypot}=Math
// How thick each kind is drawn at the chest, against its height, and for those that
// are green to the ground: how high the lowest boughs hang and how far they reach.
const bole=[.14,.192,.336,.25,.18,.192,.336,.25,.26,.2,.36,.27,.15,.24,.4,.22]
export const skirts={3:[2.5,2.3,.5],7:[1.6,3.1,.5],8:[4,2.2,.4],11:[.7,2,.55],15:[1.8,2,.4]}
// How near to the middle of it anybody gets. A trunk stops you at the bark, with
// room for a face. Young fir and cedar stop you half way in, where the boughs are.
function clearRock(chart,n){
 return lotCleared(n.x,n.z,bulk(n))||yardClearance(n.x,n.z,bulk(n))||inCroft(chart,n.x,n.z,bulk(n)+2.2,true)?null:n
}
export function bulk(n){
 if(n.type==='rock')return n.radius+.11
 if(n.bulk)return n.bulk
 const s=n.s,k=skirts[n.form],trunk=max(n.radius,bole[n.form]*s)+.3
 // On a short old white pine the leaning upper trunk is at eye level.
 if(n.form===4)return n.bulk=max(.39,trunk)
 return n.bulk=k?max(trunk,k[1]*k[2]*s*min(1,max(0,(1.5-k[0]*s)/.8))+.1):trunk
}
// How deep in the boughs of a tree somebody is, from 0 to 1.
export function inBoughs(chart,q,felled={}){
 let most=0
 for(const n of nearbyGrove(chart,q.x,q.z,3)){
  const k=skirts[n.form];if(n.type==='rock'||!k||felled[n.id]||Math.abs(n.y-q.y)>1.5)continue
  const deep=min(1,max(0,(1.6-k[0]*n.s)/.8)),reach=k[1]*n.s,d=hypot(n.x-q.x,n.z-q.z);if(deep&&d<reach)most=max(most,deep*min(1,(reach-d)/(reach*.4)))
 }
 return most
}
// Keep the original mineable stones around iron workings. On an island
// the nearest supply for a forge can be across the channel.
const iron=[...outcrops.map(q=>[q.x,q.z,80]),...ports.filter(p=>p.kind==='forge').map(p=>[p.landX,p.landZ,500])]
function workings(x,z){
 for(const [u,v,r] of iron)if((x-u)**2+(z-v)**2<r*r)return true
 return false
}
const reservations=new WeakMap()
const [sx,sz,yaw]=dens.mouth,ac=Math.cos(yaw),as=Math.sin(yaw)
const [gx,gz,heading]=dens.depot,gc=Math.cos(heading),gs=Math.sin(heading)
export function reserved(chart,x,z,pad=0,low=false){
 return lotCleared(x,z,pad)||leaveOpen(x,z,pad)||reservedGround(chart,x,z,pad,low)
}
export function reservedGround(chart,x,z,pad=0,low=false,walk=false){
 // Keep the walk between the two jambs clear down to the landing.
 if(Math.abs(x-archway.x)<6+pad&&Math.abs(z-archway.z+3)<12+pad)return true
 if(Math.abs(x-lowHouse.x)<4.2+pad&&Math.abs(z-lowHouse.z)<4.2+pad)return true
 // The Millwright takes the young birches and brush along her run to the
 // water. Leave the surveyed bank alone and keep both ends of the boom clear.
 if(Math.abs(x-mill.x-7)<14&&Math.abs(z-mill.z+10)<13)return true
 // The hands at Red Sluice scythe three metres beyond the jetty on
 // either side and keep the walk from the gate to the water clear.
 if(low&&Math.abs(x-sx)<41&&Math.abs(z-sz)<41){
  const u=ac*(x-sx)-as*(z-sz),v=as*(x-sx)+ac*(z-sz)
  if(u>9&&u<39.3&&Math.abs(v)<4.65)return true
 }
 // High Skidway's gunners keep a narrow line through the two pines
 // below the muzzle. The timber either side still covers a flanking party.
 if(!low&&Math.abs(x-gx)<42&&Math.abs(z-gz)<42){
  const u=gc*(x-gx)-gs*(z-gz),v=gs*(x-gx)+gc*(z-gz)
  if(v>20&&v<40&&Math.abs(u+1.3)<2.2)return true
 }
 if(caveClear(x,z,pad,low)||!walk&&track(x,z,low?.1:Math.min(4,pad+1))||siteCleared(x,z,pad,low))return true
 let index=reservations.get(chart)
 if(!index){
  index=new Map()
  reservations.set(chart,index)
  const mark=(cx,cz,edge,port=null,r=7.8)=>{
   const place={cx,cz,edge,port,r}
   for(let i=floor((cx-edge)/512);i<=floor((cx+edge)/512);i++){
    for(let j=floor((cz-edge)/512);j<=floor((cz+edge)/512);j++){
     const key=i+j*512
     if(!index.has(key))index.set(key,[])
     index.get(key).push(place)
    }
   }
  }
  for(const p of chart.ports)mark(p.landX,p.landZ,p.kind==='capital'?500:250,p)
  // Camps are independent of district boundaries. Index a halo for
  // distant stands, whose painted silhouettes cover several cells.
  for(const [cx,cz,,r] of Object.values(chart.clearings||clearings))mark(cx,cz,64,null,r)
  for(const c of coves)mark(c.x,c.z,64,null,c.fort?20:11)
  // Room to swing a spade. The grass has long since grown back.
  for(const h of Object.values(hoards))mark(h.x,h.z,64,null,2.7)
   for(const p of posts)mark(p[0],p[1],64,null,4.5)
   for(const rs of roadStops)mark(rs.x,rs.z,64,null,4.0)
 }
 const near=index.get(floor(x/512)+floor(z/512)*512)
 if(!near)return false
 for(const {cx,cz,edge,port,r} of near){
  if(Math.abs(cx-x)>edge||Math.abs(cz-z)>edge)continue
  if(!port){
   if(!(low&&r<4)&&(cx-x)**2+(cz-z)**2<=(r+pad)**2)return true
   continue
  }
  const area=district(chart,port)
  if(area.reserved(x,z)||!low&&area.yard(x,z))return true
  if(pad&&(area.reserved(x+pad,z)||area.reserved(x-pad,z)||
   area.reserved(x,z+pad)||area.reserved(x,z-pad)))return true
 }
 return false
}

// The west arm survey averages a narrow tongue of forest with the
// river, exposed stone and a broad cut through the woods. The actual
// track and the bridge approaches already have their own clearance.
export function pineCover(c,x,z,kind,w){
 if(x>=8000||kind!==0&&kind!==8&&kind!==10)return 0
 const p=w.pine+w.jack
 const wood=min(1,max(0,(p-.48)*4))*min(1,w.shut*2.3)
 // Aerial observation at the narrows. Feather into the survey on all
 // sides, keeping wetlands and bare slabs between the groups of pine.
 const arm=max(0,min(1,1.65-((x+30980)**2+(z-2610)**2)/190000))
 return (arm||wood)&&c.soil(x,z)==='rock'?max(arm,wood):0
}
function pineSize(form,size,v,wood){
 if(!wood||form===13)return size
 const pine=form===0||form===4||form===12
 return size+wood*max(0,(pine?.98+.57*v:.57+.42*v)-size)
}
// The satellite gives the share of each family. The ground tilts
// those odds and slow noise gathers each species into stands.
function choose(c,x,z,kind,near,hill,roll,stand,str,edge,wood){
 const w=c.forest(x,z),soil=c.soil(x,z),wet=kind===2||near<9
 const nearLake=c.nearLake?.(x,z),rim=nearLake&&x<8000,thin=rim&&(kind===8||kind===0&&soil==='rock'&&edge<6)
 if(!stand){
  const trees=timberAt(x,z)
  if(trees){
   if(roll<.18)return trees==='maple'?2:trees==='gum'?(roll<.09?3:7):0
   roll=(roll-.18)/.82
  }
 }
 const snag=thin?.035:stand==='burn'?.68*str:stand==='beaver_meadow'?.62*str:stand==='blowdown'?.22*str:0
 if(roll<snag)return 13
 roll=(roll-snag)/(1-snag)
 // The survey averages over water as well as crowns. Restore a mixed
 // margin where shares fall short, then gather western pines onto rock.
 const p=w.pine+w.jack,d=w.spruce+w.cedar+w.fir+w.larch,gap=max(0,1-p-d-w.leaf)
 let pine=p+.04*gap,dark=d*(nearLake?.9:1)+.02*gap
 if(thin){pine=.77;dark=.07}
 else{
  if(rim)pine*=.37
  else if(!nearLake)pine+=.025*w.leaf
  if(stand==='pine_rock')pine+=.16*str*max(0,1-pine-dark)
  if(stand==='hemlock_dark'||stand==='cedar_swamp')dark+=(stand==='hemlock_dark'?.79*str:.19*str)*max(0,1-pine-dark)
  if(stand==='sugar_bush'||stand==='birch_hill'){pine*=1-.35*str;dark*=1-.35*str}
 }
 if(wood){
  pine+=(.81-pine)*wood
  dark+=(.09-dark)*wood
 }
 // Clumps vary the species within each canopy family without changing
 // the family's share across the lake.
 if(roll<pine){
  const r=roll/pine,jack=(1-.85*wood)*(thin?.09:min(.75,w.jack/max(.05,p)))
  if(r<jack)return 8
  const q=(r-jack)/(1-jack),red=(soil==='sand'||soil==='rock'?.37:.22)*field(x*.013,z*.013)
  return q<red?12:q<red+.24?4:0
 }
 if(roll<pine+dark){
  if(stand==='cedar_swamp'&&roll<pine+dark*str*.7)return 11
  const r=(roll-pine)/dark*d
  return r<w.spruce?3:r<w.spruce+w.fir?7:r<w.spruce+w.fir+w.cedar?11:15
 }
 const r=(roll-pine-dark)/(1-pine-dark)
 if(thin)return 1
 if(stand==='sugar_bush'&&r<.85*str)return 2
 if(stand==='birch_hill'&&r<.78*str)return r<.56?1:5
 if(kind===5||kind===6)return r<.52?14:9
 const maple=hill?.32+.28*w.leaf:.16,clump=field(x*.011,z*.011)
 if(r<maple)return 2
 if(r<maple+(wet?.31:.14))return 6
 if(r>.91&&!wet)return 10
 if(r>.8&&hill)return 5
 return r<.4+.42*clump?1:9
}
// Nothing stands on a wall, and a boulder lies only where it would not roll.
const lean=(chart,x,z)=>hypot(chart.height(x+1.2,z)-chart.height(x-1.2,z),chart.height(x,z+1.2)-chart.height(x,z-1.2))/2.4
// Keep the low 30 bits of the original stump id. The upper bits distinguish
// separate leaders in a single cell, even if one is hidden by a building.
const cells=32768*32768
function measured(chart,i,j,tile,within){
 const index=crownIndex(tile,spacing)
 let b=index.head[i-index.i+(j-index.j)*index.stride],first=null
 for(let k=0;b;b=index.next[b],k++){
  const pos=index.pixel[b],code=index.shape[b]
  const x=tile.x+pos%tile.width+.5,z=tile.z+floor(pos/tile.width)+.5
  if(within&&!within(x,z)||reserved(chart,x,z)||yardAt(chart,x,z,3))continue
  const y=chart.height(x,z)
  if(y<.1||lean(chart,x,z)>1.65)continue
  const c=chart.country,kind=c.kind(x,z)
  if(kind===5||c.still(x,z)>y)continue
  const height=3+(code&31),diameter=3+1.5*(code>>5),s=height/15
  const roll=at(i+78,j-98+k*713),angle=6.2831853*at(i+4+k*389,j-327)
  // The returns give the crown, not its species. White and red pines
  // dominate this reach. Keep the odd birch and maple among them.
  const w=c.forest(x,z),west=x<8000&&c.soil(x,z)==='rock'
  // Group the hardwoods in pockets between pine stands. Keep the
  // measured leaders and use the stand survey wherever available.
  const pocket=west&&!tile.cells?max(0,field(x*.027,z*.027)-.66):0
  const pine=west?min(.956,.88+.2*(w.pine+w.jack))-pocket*1.02:w.pine+w.jack
  const near=c.nearWater(x,z),st=tile.cells&&standAt(c,x,z,y,{kind,w,near})
  const form=st?choose(c,x,z,kind,near,w.tall>15,roll,st.strength>.12?st.kind:'',st.strength,c.lakeEdge(x,z),pineCover(c,x,z,kind,w)):
   west&&roll<.035?13:roll<pine?(roll<pine*.19?12:height>12&&roll<pine*.6?4:0):
   west?(roll<pine+(1-pine)*.68?1:2):choose(c,x,z,kind,c.nearWater(x,z),w.tall>15,roll,'',0,36,0)
  const id=(i+16384+(j+16384)*32768+k*cells).toString(36)
  first={id,type:'tree',name:treeNames[form],x,y,z,s,angle,height,diameter,radius:stout[form]*s,form,stand:'',next:first}
 }
 return first
}
// Measured stems and the stands transplanted into modern clearings use
// the same cells. Where a stem has only a family, choose its species here.
const leafy=kind=>kind<2||[1,2,5,6,9,10,14].includes(kind-wood.named)
function standing(chart,i,j,tile,within){
 let first=null,k=0
 const c=chart.country
 for(const t of stems(tile,i,j)){
  let {x,z,height,kind}=t
  const n=k++
  if(within&&!within(x,z)||reserved(chart,x,z)||yardAt(chart,x,z,3))continue
  // The laser finds the leader. On a wall the roots are at the brow or the
  // foot of it, whichever is nearer.
  if(lean(chart,x,z)>1.1){
   let best=null
   for(const r of [.9,1.7,2.6]){
    for(let a=0;a<8;a++){
     const u=x+r*Math.cos(a*.7854),v=z+r*Math.sin(a*.7854),l=lean(chart,u,v)
     if(l<.8&&(!best||l<best[2]))best=[u,v,l]
    }
    if(best)break
   }
   if(!best||reserved(chart,best[0],best[1])||chart.treeFree?.(best[0],best[1]))continue
   [x,z]=best
  }
  const y=chart.height(x,z),pool=c.still(x,z)
  if(y<-.3||pool!==null&&pool-y>.35&&kind!==wood.dead)continue
  const v=at(i+78,j-98+n*713),angle=6.2831853*at(i+4+n*389,j-327),patch=field(x*.011,z*.011),clump=field(x*.031+7,z*.031)
  const ground=coverAt(tile,x,z),wet=y<1.1||c.kind(x,z)===2,vein=timberAt(x,z)
  let form
  if(vein&&v<(leafy(kind)?.85:.6))form=vein==='maple'?2:vein==='gum'?3:0
  else if(vein==='gum'&&v<.5)form=3
  else if(kind>=wood.named)form=kind===wood.named&&height>14&&v<.45?4:kind-wood.named
  else if(kind===wood.dead)form=13
  else if(kind===wood.pine){
   // Old white pines overtop the rest. Jack and red pine keep to the driest rock.
   const dry=ground===grounds.rock||ground===grounds.juniper||c.soil(x,z)==='sand'
   form=height>14&&v<.45?4:dry&&v>.86?8:v>.8-.35*clump*(dry?1:.4)?12:0
  }else if(kind===wood.spruce)form=wet?3:v<.45+.3*(patch-.5)?7:3
  else if(kind===wood.cedar)form=11
  else if(kind===wood.tamarack)form=15
  else if(kind===wood.light)form=wet&&v<.3?6:v<.25+.85*patch?1:9
  else form=wet?v<.72?6:v<.8?14:5:v<.18+.7*patch?2:v<.62+.3*clump?6:v<.86?10:5
  // One that is green to the ground needs its boughs clear of the road too.
  if(skirts[form]&&track(x,z,1.5))continue
  const s=height/15,id=(i+16384+(j+16384)*32768+n*cells).toString(36)
  first={id,type:'tree',name:treeNames[form],x,y,z,s,angle,height,diameter:t.wide,radius:stout[form]*s,form,stand:'',next:first}
 }
 if(first)return first
 // An orchard is planted by the player's own chart.
 const seed=seedAt(i,j),x=(i+.115+.77*(seed&65535)/65536)*spacing,z=(j+.115+.77*(seed>>>16)/65536)*spacing
 if(within&&!within(x,z)||chart.fast(x,z)<.1||reserved(chart,x,z)||chart.treeFree?.(x,z))return null
 const y=chart.height(x,z),v=at(j+375,i),angle=6.2831853*at(i+4,j-327),id=(i+16384+(j+16384)*32768).toString(36)
 if(y<.1)return null
 const pool=c.still(x,z)
 if(pool!==null&&pool-y>.02)return null
 const grows=c.kind(x,z)===5&&!track(x,z,1.5)&&planted(chart,x,z)
 if(grows){
  if(at(i,j-94)>(grows===3?.8:.2))return null
  const s=grows===3?.62+.3*v:.98+.34*v
  return {id,type:'tree',name:treeNames[grows],x,y,z,s,angle,height:15*s,radius:stout[grows]*s,form:grows}
 }
 // Loose stone lies in the woods and at the foot of a ledge. The bare
 // backs were swept clean by the ice, and what juts from them is surveyed.
 if(yardAt(chart,x,z,3))return null
 const ore=workings(x,z)||!!mineralAt(x,z,0),ground=coverAt(tile,x,z),shelf=field(x*.041,z*.046+83)
 const much=(ore?1.5:ground===grounds.woods?.66:ground===grounds.rock||ground===grounds.juniper?.34:ground===grounds.heath?.45:0)*(y<1.2&&!ore?.4:1)
 if(at(i-19,j)<(.18+shelf*.44)*much&&lean(chart,x,z)<1){
  // A vein was worth staking because it lies in blocks one can swing at.
  const s=max(ore&&v>.2?.72:0,(.3+1.1*v*v)*(.6+.8*shelf))
  if(track(x,z,s*.78+.15))return null
  return clearRock(chart,{id,type:'rock',name:'Shield granite',x,y,z,s,angle,height:s*(.42+.5*at(j,i+5)),radius:s*.78,form:seed%3,stand:''})
 }
 return null
}
// An elf house is fitted in between the trunks. None is felled for a view.
const elfWards=new Set(['bell','oak','pine']),amongTrees=new Set(['white','ash','rook','tarn',...elfWards])
// A ward may extend into wild country. Thin only occupied blocks, so the
// forest returns between settlements and when a street is excluded.
export function inBlock(x,z){
 const ward=districtAt(x,z)
 if(!ward)return 0
 // The elves build among standing trees, and on the roadless heads the
 // courts are separate clearings. Only the ground by the walls is open.
 const near=lotAt(x,z,9)
 if(near)return ward.tier
 if(amongTrees.has(ward.city))return 0
 // Elsewhere a yard has houses on three sides of it. Past the last row
 // the real wood begins, even when that row is close by.
 return lotAt(x,z,64)&&lotsAround(x,z,64)>2?ward.tier:0
}
function keepTree(n){
 const tier=elfWards.has(districtAt(n.x,n.z)?.city)?0:inBlock(n.x,n.z)
 if(tier&&at(floor(n.x*10),floor(n.z*10))>(tier===3?.035:.11))return false
 // Both the measured crowns and procedural boughs need to miss the roof.
 const crown=max(bulk(n),n.diameter/2||3.35*n.s)
 return !lotCleared(n.x,n.z,crown+.8)&&!yardClearance(n.x,n.z,crown+.8)
}
export function groveCell(chart,i,j,within){
 let first=uncutCell(chart,i,j,within),prev=null
 for(let n=first;n;n=n.next){
  if(n.type!=='tree'||keepTree(n))prev=n
  else if(prev)prev.next=n.next
  else first=n.next||null
 }
 return first
}
function uncutCell(chart,i,j,within){
 const real=chart.country?.woodsAt?.((i+.5)*spacing,(j+.5)*spacing)
 if(real)return standing(chart,i,j,real,within)
 const tile=chart.country?.crowns?.((i+.5)*spacing,(j+.5)*spacing)
 if(tile?.trees){
  const tree=measured(chart,i,j,tile,within)
  if(tree)return tree
  // A lone pine on the tip of the island east of the West Arm bridge
  // stands in a seam two metres west of the trial point on bare stone.
  if(i===-6847&&j===590){
   const x=-30811.5,z=2658.5,s=.5
   if(within&&!within(x,z)||reserved(chart,x,z))return null
   const id=(i+16384+(j+16384)*32768).toString(36)
   return {id,type:'tree',name:treeNames[0],x,y:chart.height(x,z),z,s,angle:2.36,height:15*s,radius:stout[0]*s,form:0,stand:'',young:true}
  }
 }
 const seed=seedAt(i,j)
 const x=(i+.115+.77*(seed&65535)/65536)*spacing
 const z=(j+.115+.77*(seed>>>16)/65536)*spacing
 // Reject deep raster cells before the expensive shoreline winding test.
 // Use exact elevations even for the very smallest outcrop on the chart.
 if(within&&!within(x,z)||chart.fast(x,z)<-4)return null
 const y=chart.height(x,z)
 if(y<-.29||reserved(chart,x,z)||chart.treeFree?.(x,z))return null
 const key=i+16384+(j+16384)*32768
 const id=key.toString(36)
 const v=at(j+375,i),chance=at(i,j-94),angle=6.2831853*at(i+4,j-327)
 const local=field(x*.049,z*.049)
 const cover=.52*field(x*.012,z*.012)+.48*local
 let bank=min(1,max(0,(y-.41)*1.21))
 const c=chart.country
 if(c){
  const pool=c.still(x,z)
  if(pool!==null&&pool-y>.02){
   // Beaver water kills what it floods, and leaves it standing for years.
   const w=c.waterAt(x,z)
   if((w?.kind==='Beaver pond'||w?.kind==='Bog pool'||w?.kind==='Pond')&&pool-y<1.2&&chance<.2*max(0,field(x*.03+5,z*.03)-.32)){
    const s=.4+.5*v
    return {id,type:'tree',name:treeNames[13],x,y,z,s,angle,height:15*s*.62,radius:.16*s,form:13}
   }
   return null
  }
  // White and red pines close the gaps behind the exposed brow. A
  // stem on the face itself needs a perch, clear of the rock above.
  if(tile&&y>1.1&&pool===null&&c.lakeEdge(x,z)<14&&shoreKind(c,x,z)===0&&c.wild(x,z)>.8){
   const edge=c.lakeEdge(x,z)
   const foot=y<=6&&y<edge*3&&edge<6&&c.kind(x,z)===0&&max(surfaceHeight(tile,x+8,z),surfaceHeight(tile,x-8,z),
    surfaceHeight(tile,x,z+8),surfaceHeight(tile,x,z-8))>13&&cliffGap(chart,x,y+.4,z,3)>.15
   if(y>6&&edge<3.8&&y<17){
    const root=v<.79&&perch(chart,i,j,spacing,x,z)
    if(!root||within&&!within(root.x,root.z)||reserved(chart,root.x,root.z))return null
    const form=v<.24?0:4,height=6.5+4*chance,s=height/15
    return {id,type:'tree',name:treeNames[form],...root,s,form,height,angle,stand:'',radius:stout[form]*s,crag:true}
   }
   if(foot||y>6&&y>edge*1.45&&chance<.91&&chart.height(x+1,z)>y-3&&chart.height(x-1,z)>y-3&&
    chart.height(x,z+1)>y-3&&chart.height(x,z-1)>y-3){
    const form=v<.28?12:v<.65?4:0,height=8+8*at(i-47,j+19),s=height/15
    return {id,type:'tree',name:treeNames[form],x,y,z,s,form,height,angle,stand:'',radius:stout[form]*s,crag:true}
   }
  }
  const m=c.mix(x,z),kind=c.kind(x,z),w=c.forest(x,z),shut=w.shut
  const grows=planted(chart,x,z)
  if(grows){
   if(chance>(grows===3?.8:.2)||kind!==5)return null
   const s=(grows===3?.62+.3*v:.98+.34*v)
   return {id,type:'tree',name:treeNames[grows],x,y,z,s,angle,height:15*s,radius:stout[grows]*s,form:grows}
  }
  if(yardAt(chart,x,z,3))return null
  // A first return only sees the tallest leader. Let young trees
  // colonise the spaces between crowns, leaving open rock clear.
  const nursery=tile?.cells?.09:.76
  if(tile?.trees&&pool===null&&y>.25&&chance<nursery&&(kind===0||kind===8||kind===7)){
   const b=crownIndex(tile,spacing),k=i-b.i+(j-b.j)*b.stride
   if(!b.head[k]&&(!tile.cells||y<19)){
    const edge=y<19?c.lakeEdge(x,z):36
    const granite=edge<26&&shoreKind(c,x,z)===0&&c.nearWater(x,z)>2
    const rock=granite?bareBank(tile,x,z,y,edge):0
    // Only a deep pocket can support an isolated pine. Between
    // sheltered crowns, young cedar can reach the water itself.
    const light=granite?(1-rock)*min(1,.29+.43*b.near[k]):min(1,.48*b.near[k])
    const rate=granite?nursery:tile.cells?0:edge<24&&y<12?.62:.16
    if(chance<light*rate&&rock<.57&&!workings(x,z)&&lean(chart,x,z)<.85&&!mineralAt(x,z,0)){
     const dry=kind===8&&x<8000
     const pine=!tile.cells||dry?(rock>.22?.93:.77):w.pine+w.jack
     const conifer=tile.cells?pine+w.cedar+w.spruce+w.fir+w.larch:1
     const roll=at(i+18,j-27)
     // Spring ice leaves a few broken stems at the foot of the bank.
     const snag=granite&&edge<8&&v>.37&&angle>5.38
     const form=snag?13:roll<pine*(tile.cells&&!dry&&rock<.22?.62:1)?0:roll<conifer?11:1
     const height=1.4+6.1*v*(1-rock),s=height/15
     return {id,type:'tree',name:treeNames[form],x,y,z,s,angle,height,radius:stout[form]*s,form,stand:'',young:true}
    }
   }
  }
  // Cedar and black ash stand with their feet in the water.
  bank=max(bank,m[2]*min(1,max(0,(y-.04)*6)))
  const woods=.34+.5*shut+(cover-.5)*.9,edge=4*m[0]*(m[5]+m[6])
  let p=m[0]*woods+m[2]*(.42+.42*shut)*(.5+1.1*cover)+m[3]*.1*max(0,cover-.3)*4+m[4]*.16+m[1]*.01+
   m[7]*.42*cover+m[8]*(.07+.95*max(0,cover-.4)*(.5+shut))+m[10]*.12*cover+m[6]*(cover>.63?.22:.012)+m[5]*.0016+edge*.2
  const near=c.nearWater(x,z)
  if(near<7)p=p*.72+.1*(1-m[5])
  if(m[1]>.5&&bank<1)p*=.3
  const nearSite=sitesNear(x,z).some(s=>!s.settle?.wild)
  const st=nearSite?null:standAt(c,x,z,y,{kind,w,near})
  const stand=st?.strength>.12?st.kind:'',str=st?.strength||0
  if(stand){
   if(stand==='cedar_swamp')p=p*(1+.3*str)+.12*str
   else if(stand==='pine_rock')p*=1-.42*str
   else if(stand==='birch_hill')p*=1-.08*str
   else if(stand==='burn')p*=1-.66*str
   else if(stand==='blowdown')p*=1-.58*str
   else if(stand==='beaver_meadow')p*=1-.76*str
   else if(stand==='sugar_bush')p*=1-.14*str
   else if(stand==='boulder_field')p*=1-.28*str
   else if(stand==='hemlock_dark')p=p*(1+.32*str)+.1*str
  }
  // Roots find a footing in cracks almost at the water. Bare points
  // have a few old pines, while the bays close over with cedar.
  const edgeM=pool===null&&y<20&&near>5&&(kind===0||kind===7||kind===8)?c.lakeEdge?.(x,z)??36:36
  const shore=edgeM<19?shoreKind(c,x,z):null
  const ledge=shore!==null&&shore<2
  // Small cedars use the breaks in a wall below the measured canopy.
  if(tile?.cells&&ledge&&y>3&&edgeM<16&&chance<.33&&!mineralAt(x,z,0)){
   const pitch=lean(chart,x,z)
   if(pitch>.74&&pitch<1.4){
    const s=.13+.28*v
    return {id,type:'tree',name:treeNames[11],x,y,z,s,angle,height:15*s,radius:stout[11]*s,form:11,stand:'',young:true}
   }
  }
  // Leave the supply of stone around a working forge open to miners.
  const bare=ledge&&!workings(x,z)
  const coverAtEdge=bare?shelfSoil(x,z,y,edgeM,outcrop(x,z,local)):0
  const brow=bare&&y>=4&&y>.43*edgeM
  const pineWood=pineCover(c,x,z,kind,w)
  if(pineWood&&!nearSite&&!mineralAt(x,z,0)){
   // Keep the tallest trees between the outcrops. A few older pines
   // close the canopy over rock without a carpet of extra saplings.
   p=max(p,pineWood*(.41+.22*(cover-.5)+.22*(v-.5)))
   bank=max(bank,min(1,(y-.17)*1.9)*pineWood)
  }
  if(bare){
   bank=max(bank,min(1,(y-.17)*2.1))
   // The first rank follows folds in the stone. Fewer saplings
   // survive the spray on the lower ledges.
   const wood=max(coverAtEdge,min(1,max(0,(edgeM+17*local-9)*.14)))
   const crowns=(kind===8?.13+.55*wood:.24+.64*wood)+.39*(v-.5)+.31*(cover-.4)
   p=max(p,crowns*min(1,.4+.3*y+.44*coverAtEdge))
   p*=1-.53*(1-coverAtEdge)*min(1,(19-edgeM)/8)
   if(brow)p=max(p,.7+.34*local)
  }
  if(chance<bank*min(.94,max(0,p))+m[1]*.006){
   // First returns miss the young wood that supplies a town. Fill the
   // gaps behind the shore with the local mix, including sugar maple.
   if(tile?.trees){
    if(!tile.cells||kind!==0||edgeM<9)return null
    const port=chart.nearest?.(x,z)
    if(!port||(x-port.landX)**2+(z-port.landZ)**2>480**2)return null
   }
   if((nearSite||edgeM<9||brow)&&lean(chart,x,z)>(nearSite?1.9:1))return null
   const hill=w.tall>15.5&&shut>.6&&m[0]>.6
   const drowned=m[1]>.6&&chance>bank*p
   const roll=at(i+78,j-98)
   const edgeTree=ledge&&at(i+33,j-7)<min(.94,(19-edgeM)*.095)*(stand==='pine_rock'?1:1-str*.85)
   let form=drowned?13:choose(c,x,z,kind,near,hill,roll,stand,str,edgeM,pineWood)
   // In a damp seam it is often cedar that fills the dark conifer
   // share of the survey, with spruce and fir on the higher ground.
   if((form===3||form===7)&&edgeM<9&&coverAtEdge>.55&&local>.5&&stand!=='burn')form=11
   if(brow&&form!==13&&roll<.47)form=v<.28?4:0
   const growth=brow?.68+.38*v:.35+.65*min(1,v*1.16)
   // On a narrow island the height survey averages crowns with open
   // water. A pine that found soil above the wash can still grow tall.
   const canopy=.62+.5*min(1,w.tall/22)
   const site=ledge?max(.74+.19*min(1,edgeM/9),canopy*(kind===8?.88:1)):
    (kind===8?.5:kind===3||kind===4?.38:kind===7?.36:kind===10?.42:kind===2?.7:1)*canopy
   const standScale=stand==='sugar_bush'?1+.14*str:stand==='hemlock_dark'?1+.15*str:stand==='cedar_swamp'?1-.12*str:stand==='burn'?(form===13?.82+.22*v:.58+.25*v):1
   const size=tall[form]*growth*(.77+.44*cover)*(.78+.22*bank)*(form===14?1.05:min(1.12,site))*standScale
   const s=tile?.trees?min(.71,size*.71):pineSize(form,size,v,pineWood)
   // The photographs and the live tree share a bend along local X.
   // Turn it downhill. Paper birch and young pine bend the other way.
   let yaw=angle
   if(edgeTree){
    const dx=y-chart.height(x+.8,z),dz=y-chart.height(x,z+.8)
    yaw=(Math.atan2(-dz,dx)+(form===1||form===0?Math.PI:0)+(angle-3.14)*.27+2*Math.PI)%(2*Math.PI)
   }
   return {id,type:'tree',name:treeNames[form],x,y,z,s,angle:yaw,height:15*s,radius:max(.05,stout[form]*s),form,stand:str>.35?stand:''}
  }
  const shelf=field(x*.041,z*.046+83)
  let stony=m[0]*.7+m[8]*.6+m[9]*.03+m[2]*.25+m[7]*.6+m[10]*.3+edge*.9+m[6]*.12
  if(stand==='boulder_field')stony+=2.2*str
  else if(stand==='pine_rock')stony+=.75*str
  else if(stand==='sugar_bush'||stand==='beaver_meadow'||stand==='cedar_swamp')stony*=1-.45*str
  if(at(i-19,j)<(.18+shelf*.44)*min(stand==='boulder_field'?2.2:1.2,stony)+(1-bank)*.32*(1-min(1,m[1]+m[2]+m[3]+m[4]+m[9]*.96))){
   if((bare&&v<(shore===0?.62:.36))||lean(chart,x,z)>1)return null
   // Keep the large blocks in the cliff mesh. A loose stone should
   // fit between trunks and leave the approaches to camps open.
   if(bare&&reserved(chart,x,z,3.5))return null
   const s=bare?1.06+.48*v*v+.08*shelf:(.37+1.76*v*v)*(.6+.93*shelf)*(stand==='boulder_field'?1+.36*str:1)
   // A boulder's centre can be in the ditch while its face blocks the lane.
   if(track(x,z,s*.78+.15))return null
   return clearRock(chart,{id,type:'rock',name:'Shield granite',x,y,z,s,angle,height:s*(.42+.5*at(j,i+5)),radius:s*.78,form:seed%3,stand:str>.35?stand:''})
  }
  // Restore the wood below the Escarpment signal tower in patches
  // across today's clearings. Keep surveyed stems and loose stone first.
  if(x>32250&&x<33300&&z>-9230&&z<-8590&&(kind===6||kind===8)&&y>3&&y<26&&pool===null){
   const rim=1-((x-32775)/525)**2-((z+8910)/320)**2
   const wood=min(1,rim*4)*min(.84,max(0,(cover-.26)*2.7))
   if(rim>0&&chance<wood&&!mineralAt(x,z,0)&&lean(chart,x,z)<.85){
    if(tile?.trees){
     const b=crownIndex(tile,spacing)
     if(b.head[i-b.i+(j-b.j)*b.stride])return null
    }
    const roll=at(i+78,j-98)+.54*(local-.5)
    const form=roll<.18?0:roll<.38?1:roll<.61?9:roll<.82?6:2
    // Leave the line of sight clear from the semaphore deck.
    const s=min((38+3*v-y)/15,(.53+.43*v+.29*cover)*tall[form])
    return {id,type:'tree',name:treeNames[form],x,y,z,s,angle,height:15*s,radius:stout[form]*s,form,stand:''}
   }
  }
  return null
 }
 if(chance<bank*min(.95,max(.09,.72+(cover-.5)*1.68))){
  const stand=field(x*.0083+31,z*.0092)+.55*(field(x*.024,z*.038)-.5)
  const roll=stand*.65+at(i+78,j-98)*.55
  const kind=roll>.883?2:roll>.743?1:roll<.341?3:0
  const form=kind+4*(seed&1)
  const growth=.35+.65*min(1,v*1.16)
  const s=heightScale[kind]*growth*(.77+.44*cover)*(.78+.22*bank)
  const height=15*s
  const radius=(kind===0?.383:kind===1?.192:kind===2?.336:.25)*s
  return {id,type:'tree',name:form===7?'Balsam fir':labels[kind],x,y,z,s,angle,height,radius,form}
 }
 const shelf=field(x*.041,z*.046+83)
 if(at(i-19,j)<.18+shelf*.44+(1-bank)*.32){
  const s=(.37+1.76*v*v)*(.6+.93*shelf)
  const height=s*(.42+.5*at(j,i+5))
  return clearRock(chart,{id,type:'rock',name:'Shield granite',x,y,z,s,angle,height,radius:s*.78,form:seed%3})
 }
 return null
}

// The reversible key lets the renderer invalidate one affected patch on
// a state change without searching the live tree population for the id.
export function groveOrigin(id){
 const key=parseInt(id,36)%cells
 return {x:(key%32768-16384)*spacing,z:(floor(key/32768)-16384)*spacing}
}

// Bounded cache for the local simulation and reticle. Rendering streams
// much larger strips directly through groveCell and never evicts this set.
const caches=new WeakMap()
// Remember insertion order in a ring. Starting a fresh map iterator
// for every eviction walked all the earlier deleted keys on every miss.
const capacity=4096
function groveCache(chart){
 let lakes=caches.get(chart)
 if(!lakes)caches.set(chart,lakes=new WeakMap())
 const cuts=lotCuts()||chart
 let cache=lakes.get(cuts)
 if(!cache||cache.stamp!==chart.country?.stamp||cache.lots!==groveRevision){
  cache={stamp:chart.country?.stamp,lots:groveRevision,ring:new Int32Array(capacity),next:0,trees:new Map()}
  lakes.set(cuts,cache)
 }
 return cache
}
function cached(chart,cache,i,j){
 const key=i+j*32768,{trees,ring,next}=cache
 let n=trees.get(key)
 if(n===undefined){
  n=groveCell(chart,i,j)
  if(trees.size>=capacity)trees.delete(ring[next])
  ring[next]=key
  cache.next=(next+1)%capacity
  trees.set(key,n)
 }
 return n
}
// The front crosses the whole summit. Loose needles and grass turn
// first. A step below the granite lip or behind a boulder is still.
export function summitWind(v,t,q,now,sign=false){
 const e=v?.tracks?.[galeTrack]
 if(!q||!e||e.hp<=0||!(e.untilWind>now)||e.fromWind>now+(sign?.8:0))return
 const h=greatDens.galebreaker
 if(Math.hypot(q.x-h.x,q.z-h.z)>h.r)return
 const x=Math.sin(e.windYaw),z=-Math.cos(e.windYaw),height=t.height(q.x,q.z)+(q.posture?.39:.78)
 for(let d=1;d<=6;d++)if(t.height(q.x-x*d,q.z-z*d)>height)return
 for(const o of nearbyGrove(t.source||t,q.x,q.z,6)){
  if(o.type!=='rock'||v.felled?.[o.id]||o.y+o.height<height)continue
  const u=q.x-o.x,w=q.z-o.z
  if(u*x+w*z>0&&Math.abs(u*z-w*x)<o.radius+.19)return
 }
 return {x,z,warning:e.fromWind>now}
}

// A brace keeps your feet. Leave the rock and you take the full wind.
export const windDrift=(air,guard)=>guard?0:air?7.5:1.83

export function groveAt(chart,i,j){
 return cached(chart,groveCache(chart),i,j)
}
export function nearbyGrove(chart,x,z,radius=6){
 const cache=groveCache(chart)
 const nodes=[]
 if(!Number.isFinite(x+z+radius))return nodes
 for(let i=floor((x-radius)/spacing);i<=floor((x+radius)/spacing);i++){
  for(let j=floor((z-radius)/spacing);j<=floor((z+radius)/spacing);j++){
   let n=cached(chart,cache,i,j)
   for(;n;n=n.next)if((n.x-x)**2+(n.z-z)**2<=radius*radius)nodes.push(n)
  }
 }
 return nodes
}

// As far as an axe or a pick comes with a lean behind it. more: how much further to look.
export function aimGrove(chart,p,felled={},more=0){
 const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
 let best=null,score=Infinity
 for(const n of nearbyGrove(chart,p.x,p.z,6)){
  if(felled[n.id]||Math.abs(n.y-p.y)>3)continue
  const dx=n.x-p.x,dz=n.z-p.z,forward=dx*s-dz*c,side=Math.abs(dx*c+dz*s)
  if(forward<-.12||forward>(n.type==='rock'?2.1:2.4)+n.radius+more||side>n.radius+.37+forward*.136)continue
  const value=max(0,side-n.radius)*2.3+max(0,forward-n.radius)*.52
  if(value>=score)continue
  score=value;best=n
 }
 return best
}
