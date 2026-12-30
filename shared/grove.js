import {outcrops} from './resources.js'
import {ports} from './harbors.js'
import {shoreKind} from './shore.js'
import {at,field,seedAt} from './field.js'
export {field,seedAt}
import {caveClear} from './caves/index.js'
import {track,posts} from './roads.js'
// One jittered trial per survey cell. This is also the renderer's source
// of stems, so an axe finds the same trunk at every graphics setting.
import {district} from './streets.js'
import {coves} from './anchorages.js'
import {clearings} from './clearings.js'
import {siteCleared,sitesNear,roadStops} from './sites.js'
import {hoards} from './treasure.js'
import {yardAt,planted} from './farms.js'
import {roadGap} from './farmland.js'
import {standAt} from './forestStand.js'

export const spacing=4.5
const heightScale=[1.53,.97,1.1,1.2]
const labels=['Eastern white pine','Paper birch','Sugar maple','Black spruce']
// Sixteen forms, four to a family: pines, birches, broad crowns and spires.
export const treeNames=['Eastern white pine','Paper birch','Sugar maple','Black spruce','Old white pine','Yellow birch','Red maple','Balsam fir',
 'Jack pine','Trembling aspen','Red oak','White cedar','Red pine','Drowned snag','American elm','Tamarack']
// Height against a full-grown stem, and thickness against its height.
const tall=[1.5,.97,1.1,1.05,1.55,1.05,.95,1.08,.95,1.12,1.0,.8,1.35,.8,1.2,1.0]
const stout=[.383,.192,.336,.25,.42,.24,.3,.25,.26,.2,.36,.27,.34,.24,.4,.24]
const {floor,min,max,hypot}=Math
// How thick each kind is drawn at the chest, against its height, and for those that
// are green to the ground: how high the lowest boughs hang and how far they reach.
const bole=[.383,.192,.336,.25,.383,.192,.336,.25,.26,.2,.36,.27,.34,.24,.4,.22]
export const skirts={3:[2.5,2.3,.5],7:[1.6,3.1,.5],8:[4,2.2,.4],11:[.7,2,.55],15:[1.8,2,.4]}
// How near to the middle of it anybody gets. A trunk stops you at the bark, with
// room for a face. Young fir and cedar stop you half way in, where the boughs are.
export function bulk(n){
 if(n.type==='rock')return n.radius+.11
 if(n.bulk)return n.bulk
 const s=n.s,k=skirts[n.form],trunk=max(n.radius,bole[n.form]*s)+.3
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
export function reserved(chart,x,z,pad=0,low=false){
 if(caveClear(x,z,pad,low)||track(x,z,low?.1:Math.min(4,pad+1))||siteCleared(x,z,pad,low))return true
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

// What stands here. The satellite's shares of the canopy are the odds, the
// ground tilts them, and slow noise gathers each kind into its own stands.
const odds=new Float64Array(16)
function choose(c,x,z,kind,near,hill,roll,stand,str){
 const w=c.forest(x,z),soil=c.soil(x,z),rocky=kind===8||soil==='rock',sandy=soil==='sand'||soil==='gravel',o=odds
 const wet=kind===2||near<9
 const clump=(k,f=.011)=>.12+2.4*max(0,field(x*f+k*17.3,z*f-k*9.1)-.28)
 const pine=w.pine+.03,leaf=w.leaf+.04
 o.fill(0)
 o[0]=pine*.62*clump(0);o[4]=pine*(hill?.2:.32)*clump(0);o[12]=pine*(sandy||rocky?.75:.22)*clump(12)
 o[8]=w.jack*(rocky?2.2:sandy?1.8:.6)*clump(8)
 o[3]=(w.spruce*1.1+(wet?.05:0))*clump(3);o[7]=w.fir*2.1*clump(7)
 o[11]=(w.cedar*.75+(wet?.16:0))*clump(11);o[15]=(w.larch*1.8+(kind===3||kind===4?.3:0))*clump(15)
 if(hill){o[2]=leaf*.62*clump(2);o[6]=leaf*.12*clump(6);o[5]=leaf*.14*clump(5);o[10]=leaf*(rocky?.14:.05)*clump(10);o[1]=leaf*.1*clump(1);o[9]=leaf*.08*clump(9)}
 else{o[9]=leaf*.36*clump(9);o[1]=leaf*.3*clump(1);o[6]=leaf*(wet?.5:.2)*clump(6);o[2]=leaf*.1*clump(2);o[10]=leaf*(rocky?.16:.03)*clump(10)}
 if(kind===2)o[0]=o[4]=o[12]=o[8]=0
 if(kind===3||kind===4){o[0]=o[4]=o[12]=o[2]=o[10]=o[9]=0;o[1]*=.2}
 if(kind===8){o[3]*=.5;o[7]*=.3;o[2]*=.2}
 if(kind===7||kind===10){o[9]*=3;o[1]*=2;o[0]*=.4;o[4]=o[12]=0}
 if(kind===5||kind===6){for(let i=0;i<16;i++)o[i]*=.25;o[14]=.3;o[9]*=3}
 // Tilt species strongly into the local stand so the bush reads at a glance.
 if(stand&&str>.12){
  const k=str,q=1-.85*k
  if(stand==='cedar_swamp'){
   for(let i=0;i<16;i++)o[i]*=q
   o[11]+=(.75+w.cedar)*3.6*k;o[15]+=(.3+w.larch)*2.1*k;o[3]+=(.22+w.spruce)*1.1*k
  }else if(stand==='pine_rock'){
   for(let i=0;i<16;i++)o[i]*=q
   o[0]+=(.55+pine)*2.4*k;o[4]+=(.35+pine)*1.9*k;o[12]+=(.45+pine)*2.5*k;o[8]+=(.35+w.jack)*2.1*k
  }else if(stand==='birch_hill'){
   for(let i=0;i<16;i++)o[i]*=q
   o[1]+=(.7+leaf)*3.6*k;o[5]+=(.35+leaf)*1.8*k;o[9]+=(.3+leaf)*1.6*k
  }else if(stand==='burn'){
   if(roll<.68*k)return 13
   for(let i=0;i<16;i++)o[i]*=q*.5
   o[13]+=.9*k;o[9]+=.65*k;o[8]+=.55*k;o[1]+=.25*k
  }else if(stand==='blowdown'){
   if(roll<.22*k)return 13
   o[3]+=k*.4;o[7]+=k*.35;o[0]+=k*.3;o[1]+=k*.25
  }else if(stand==='beaver_meadow'){
   if(roll<.62*k)return 13
   for(let i=0;i<16;i++)o[i]*=q
   o[13]+=.8*k;o[11]+=.5*k;o[15]+=.4*k;o[6]+=.3*k
  }else if(stand==='sugar_bush'){
   for(let i=0;i<16;i++)o[i]*=q
   o[2]+=(.85+leaf)*4.4*k;o[6]+=(.2+leaf)*.9*k;o[5]+=(.18+leaf)*.7*k
  }else if(stand==='boulder_field'){
   o[3]+=.6*k;o[1]+=.55*k;o[11]+=.45*k;o[0]+=.4*k;o[5]+=.3*k
  }else if(stand==='hemlock_dark'){
   for(let i=0;i<16;i++)o[i]*=q
   o[7]+=(.75+w.fir)*3.8*k;o[3]+=(.5+w.spruce)*2.6*k;o[11]+=(.35+w.cedar)*1.8*k;o[4]+=.35*k
  }
 }
 let sum=0
 for(let i=0;i<16;i++)sum+=o[i]
 let r=roll*sum
 for(let i=0;i<16;i++)if((r-=o[i])<=0&&o[i])return i
 return 0
}
// Nothing stands on a wall, and a boulder lies only where it would not roll.
const lean=(chart,x,z)=>hypot(chart.height(x+1.2,z)-chart.height(x-1.2,z),chart.height(x,z+1.2)-chart.height(x,z-1.2))/2.4
export function groveCell(chart,i,j,within){
 const seed=seedAt(i,j)
 const x=(i+.115+.77*(seed&65535)/65536)*spacing
 const z=(j+.115+.77*(seed>>>16)/65536)*spacing
 // Reject deep raster cells before the expensive shoreline winding test.
 // Use exact elevations even for the very smallest outcrop on the chart.
 if(within&&!within(x,z)||chart.fast(x,z)<-4)return null
 const y=chart.height(x,z)
 if(y<-.29||reserved(chart,x,z))return null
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
  const m=c.mix(x,z),kind=c.kind(x,z),w=c.forest(x,z),shut=w.shut
  if(kind===5&&roadGap(z)<4.4)return null
  const grows=planted(chart,x,z)
  if(grows){
   if(chance>(grows===3?.8:.2)||kind!==5)return null
   const s=(grows===3?.62+.3*v:.98+.34*v)
   return {id,type:'tree',name:treeNames[grows],x,y,z,s,angle,height:15*s,radius:stout[grows]*s,form:grows}
  }
  if(yardAt(chart,x,z,3))return null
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
  const edgeM=pool===null&&y<6&&near>5&&(kind===0||kind===7||kind===8)?c.lakeEdge?.(x,z)??36:36
  const shore=edgeM<19?shoreKind(c,x,z):null
  const ledge=shore!==null&&shore<2
  if(ledge){
   bank=max(bank,min(1,(y-.17)*2.1))
   // The first rank follows folds in the stone. Fewer saplings
   // survive the spray on the lower ledges.
   const wood=min(1,max(0,(edgeM+17*local-9)*.14))
   const crowns=(kind===8?.13:.24)+.57*wood+.39*(v-.5)+.31*(cover-.4)
   p=max(p,crowns*min(1,.4+.3*y))
  }
  if(chance<bank*min(.94,max(0,p))+m[1]*.006){
   if(nearSite&&lean(chart,x,z)>1.9)return null
   const hill=w.tall>15.5&&shut>.6&&m[0]>.6
   const drowned=m[1]>.6&&chance>bank*p
   const roll=at(i+78,j-98)
   const edgeTree=ledge&&at(i+33,j-7)<min(.94,(19-edgeM)*.095)*(stand==='pine_rock'?1:1-str*.85)
   const form=drowned?13:edgeTree?(roll<.18?1:roll<(y<.9?.63:.36)?11:roll<.83?4:0):choose(c,x,z,kind,near,hill,roll,stand,str)
   const growth=.35+.65*min(1,v*1.16)
   // On a narrow island the height survey averages crowns with open
   // water. A pine that found soil above the wash can still grow tall.
   const canopy=.62+.5*min(1,w.tall/22)
   const site=ledge?max(.74+.19*min(1,edgeM/9),canopy*(kind===8?.88:1)):
    (kind===8?.5:kind===3||kind===4?.38:kind===7?.36:kind===10?.42:kind===2?.7:1)*canopy
   const standScale=stand==='sugar_bush'?1+.14*str:stand==='hemlock_dark'?1+.15*str:stand==='cedar_swamp'?1-.12*str:stand==='burn'?(form===13?.82+.22*v:.58+.25*v):1
   const s=tall[form]*growth*(.77+.44*cover)*(.78+.22*bank)*(form===14?1.05:min(1.12,site))*standScale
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
   const bare=ledge&&!workings(x,z)
   if((bare&&v<(shore===0?.62:.36))||lean(chart,x,z)>1)return null
   // Keep the large blocks in the cliff mesh. A loose stone should
   // fit between trunks and leave the approaches to camps open.
   if(bare&&reserved(chart,x,z,3.5))return null
   const s=bare?1.06+.48*v*v+.08*shelf:(.37+1.76*v*v)*(.6+.93*shelf)*(stand==='boulder_field'?1+.36*str:1)
   return {id,type:'rock',name:'Shield granite',x,y,z,s,angle,height:s*(bare?.32+.33*at(j,i+5):.42+.5*at(j,i+5)),radius:s*.78,form:seed%3,stand:str>.35?stand:''}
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
  return {id,type:'rock',name:'Shield granite',x,y,z,s,angle,height,radius:s*.78,form:seed%3}
 }
 return null
}

// The reversible key lets the renderer invalidate one affected patch on
// a state change without searching the live tree population for the id.
export function groveOrigin(id){
 const key=parseInt(id,36)
 return {x:(key%32768-16384)*spacing,z:(floor(key/32768)-16384)*spacing}
}

// Bounded cache for the local simulation and reticle. Rendering streams
// much larger strips directly through groveCell and never evicts this set.
const caches=new WeakMap()
export function groveAt(chart,i,j){
 let cache=caches.get(chart)
 if(!cache)caches.set(chart,cache=new Map())
 const key=i+j*32768
 let n=cache.get(key)
 if(n===undefined){
  n=groveCell(chart,i,j)
  if(cache.size>=4096)cache.delete(cache.keys().next().value)
  cache.set(key,n)
 }
 return n
}
export function nearbyGrove(chart,x,z,radius=6){
 let cache=caches.get(chart)
 if(!cache)caches.set(chart,cache=new Map())
 const nodes=[]
 if(!Number.isFinite(x+z+radius))return nodes
 for(let i=floor((x-radius)/spacing);i<=floor((x+radius)/spacing);i++){
  for(let j=floor((z-radius)/spacing);j<=floor((z+radius)/spacing);j++){
   const key=i+j*32768
   let n=cache.get(key)
   if(n===undefined){
    n=groveCell(chart,i,j)
    if(cache.size>=4096)cache.delete(cache.keys().next().value)
    cache.set(key,n)
   }
   if(n&&(n.x-x)**2+(n.z-z)**2<=radius*radius)nodes.push(n)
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
