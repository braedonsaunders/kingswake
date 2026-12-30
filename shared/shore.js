import {field} from './field.js'
import {measured} from './lidar.js'
import {rockPlanes,toJoint} from './rockPlanes.js'

// The shore is narrower than the soil polygons. Sand in the subsoil does
// not make a beach. Keep these windows on the surveyed water's edge.
// Ring 0 is the mainland. A circle alone catches neighbouring rocky islets.
export const beaches=[
 // North Bay waterfront south to the La Vase
 {x:34050,z:-7300,r:900},{x:35000,z:-5900,r:1200},{x:35900,z:-4000,r:1300},{x:36700,z:-2100,r:1100},
 // Callander Narrows and Centennial Park
 {x:37665,z:5006,r:480},{x:41823,z:1522,r:180},
 // Short pocket in Frank’s Bay between two rocky points
 {x:7715,z:5120,r:65},
 // The south-facing beach below the narrow neck of Great Manitou
 {x:25950,z:-3850,r:186,ring:128},
 // Sandy and Little Sandy. Leave the reed beds at the western end alone.
 {x:1371,z:801,r:1700,ring:295},{x:5342,z:2004,r:223,ring:285}
]

export const shoreNames=['granite','boulders','sand','marsh','clay']

// Short reed fringes seen from the water but missed by the wetland survey.
// Do not let these turn the hillside behind them into a swamp.
const fringes=[[-33703,678,55],[-33291,-1454,51],[-2089,434,43],[-788,1516,70],[-602,1742,57],[1559,2158,45]]
export function shoreKind(country,x,z){
 if(!country)return 0
 const c=country.kind(x,z)
 if(c>0&&c<=4)return 3
 if(x<-33000||x>=-2200&&x<1700){
  for(const [u,v,r] of fringes)if((x-u)**2+(z-v)**2<r*r)return 3
 }
 if(c===9)return 2
 if(c===8)return 0
 const soil=country.soil(x,z)
 if(soil==='peat')return 3
 if(soil==='clay')return 4
 if(soil==='gravel'||soil==='till'||soil==='sand')return 1
 return 0
}

const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
// Keep the former shoulder only for foundations and shafts dug
// before the laser survey. New ground uses the measured rise.
function northBluff(x,z){
 const east=x+30828
 if(Math.abs(east)>35||Math.abs(z-2554)>46)return 0
 const along=z-2554+east*.42
 const back=smooth((1-(east/35)**2-(along/31)**2)/.67)
 const split=Math.min(Math.abs(east+10-along*.32),Math.abs(east-6+along*.21))
 return back*(.49+.51*smooth(split/4.8))
}

// Where a long back of rock crosses a break in the trees, ice has
// polished it bare. Use the same rise for the ground and its cover.
export function outcrop(x,z,cover=field(x*.049,z*.049),swell=field((.9*x+.44*z)*.027,(.9*z-.44*x)*.077)){
 return smooth((.46*swell+.54*(1-cover)-.375)/.32)
}
export function shelfSoil(x,z,h,edge,rock=outcrop(x,z)){
 // Brush comes right to the water between the domes. Even a low
 // island can hold soil on the inland side of a shoulder.
 const inland=smooth((edge-6.4*rock+1)/5)
 return Math.max(inland,1-rock)*smooth((h+.35)/.53)
}

// The laser records both slope and overhead cover. Carry an exposed
// shoulder to the water, but let soil reach it too in a sheltered bay.
// Trees, low plants and the terrain all use this same fraction of rock.
const [bed,first,second]=rockPlanes()
export function bareBank(tile,x,z,h,edge){
 const seen=measured(tile,x,z,true)
 const inland=Math.min(1,seen*1.55)
 if(edge>=26)return inland
 const rise=smooth((h/(2+edge)-.09)/.45)
 const back=field(.032*x+.018*z,.06*z-.034*x)
 const width=25*smooth((.72*seen+.34*rise+.40*back-.17)/.7)
 const bare=Math.max(smooth((width-edge+.4)/3.6),smooth((seen-.14)/.52))
 const blend=smooth((26-edge)/4)
 if(h<.32||bare<.15)return inland+(bare-inland)*blend
 // Soil settles on the low side of a bed where it meets a split.
 // Break up the seams so a whole row of trees never grows on one line.
 const crack=Math.min(Math.abs(toJoint(first,x,h,z)),Math.abs(toJoint(second,x,h,z)))
 const step=Math.abs(toJoint(bed,x,h,z)-.21)
 const trap=Math.max(1-crack*.69,1-step*1.35)
 const soil=smooth((trap+.93*field(x*.16,z*.14)-1.02)/.58)*smooth((h-.32)/.81)
 return inland+(bare*(1-.9*soil)-inland)*blend
}

// Blend neighbouring survey cells so neither the lip nor a cliff ends at
// a square edge. Reuse this weight for the four corners of every query.
export function shield(country,fast){
 function stone(x,z){
  const kind=shoreKind(country,x,z)
  return kind===0?1:kind===1?.4:0
 }
 let i,j,a,b,c,d,stamp
 function weight(x,z){
  const u=Math.floor(x/20)*20,v=Math.floor(z/20)*20
  if(i!==u||j!==v||stamp!==country.stamp){
   stamp=country.stamp
   i=u;j=v
   a=stone(i,j);b=stone(i+20,j);c=stone(i,j+20);d=stone(i+20,j+20)
  }
  const s=smooth((x-i)/20),t=smooth((z-j)/20)
  return (a+(b-a)*s)*(1-t)+(c+(d-c)*s)*t
 }
 return (x,z,edge,h)=>{
  const w=weight(x,z)*country.wild(x,z)
  if(!w)return h
  // The elevation grid straddles open water. Read a cell back into the
  // hill to find high banks. Never lift a flat island into a cliff.
  const reach=Math.max(4,22-edge)
  const rise=Math.max(fast(x+reach,z),fast(x-reach,z),fast(x,z+reach),fast(x,z-reach))
  const tall=smooth((rise-4.5)/5)
  const u=.9*x+.44*z,v=.9*z-.44*x
  const swell=field(u*.027,v*.077)
  const lip=(.9+2.7*swell)*(1-1/(1+edge*(.17+.08*swell)))
  // On the lower shelves plants follow seams across the grain. Don't
  // carry that spacing up the high faces as a row of vertical flutes.
  let crack=0,wall=0
  if(tall<1&&edge>2){
   const seam=Math.abs(Math.sin(v*.72+.06*u+field(x*.12,z*.12)))
   crack=(1-smooth(seam/.31))*.15*(1-tall)*smooth((edge-2)/3)
  }
  if(tall){
   // The high water mark stays put. The brow wanders inland in long
   // bays, leaving a low polished shoulder in front of the next face.
   const head=field(u*.043+11,v*.051-7)
   const joint=field(u*.074+31,v*.106)
   const bay=smooth((.77-.68*head-.32*joint)/.46)
   const cleft=1-smooth(Math.abs(joint-.49)/.086)
   const foot=edge-.12-1.25*bay-.83*cleft
   const split=(.23+.37*smooth((joint-.25)/.51))*(1-.71*bay)
   const lower=smooth(foot/(1.8+3.2*swell))
   const upper=smooth((foot-1.3-5*bay-2.1*cleft)/(2.5+2.1*swell))
   const crown=Math.min(16,rise*.93)*(.96-.39*bay-.11*cleft+.13*(swell-.5))
   wall=crown*(lower*split+upper*(1-split))
  }
  // On low shores keep the old landing grade at the water. A pier must
  // still meet the bank, and a shelf there should be no higher than a step.
  const low=h+Math.min(.16*(1-smooth((h-.9)/.4)),Math.max(-.16,lip-h))*smooth((edge-2)/6)
  const back=low+(lip-low)*smooth((rise-3.5)/2.5)
  // Keep the landing grade at the toe. Round over the inland side
  // before meeting the surveyed hills, leaving the tall faces alone.
  const dome=tall<1&&edge>4&&edge<23?outcrop(x,z,undefined,swell)*
   smooth((edge-4)/5)*(1-smooth((edge-10)/13))*(.95+1.05*swell):0
  const shelf=back+(wall-.8*back)*tall+dome*(1-tall)-crack
  const bluff=northBluff(x,z)
  const shoulder=bluff?bluff*(12+5*swell+2*field(u*.16,v*.062))*smooth(edge/(12+6*swell)):0
  return h+(Math.max(.04*edge,shelf,shoulder)-h)*w*(1-smooth((edge-6)/30))
 }
}
