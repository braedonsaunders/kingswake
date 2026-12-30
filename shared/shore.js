import {field} from './field.js'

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

// Where a long back of rock crosses a break in the trees, ice has
// polished it bare. Use the same rise for the ground and its cover.
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export function outcrop(x,z,cover=field(x*.049,z*.049),swell=field((.9*x+.44*z)*.027,(.9*z-.44*x)*.077)){
 return smooth((.46*swell+.54*(1-cover)-.375)/.32)
}
export function shelfSoil(x,z,h,edge,rock=outcrop(x,z)){
 // Brush comes right to the water between the domes. Even a low
 // island can hold soil on the inland side of a shoulder.
 const inland=smooth((edge-11*rock+1)/6)
 return Math.max(inland,1-rock)*smooth((h+.24)/.51)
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
  // Long joints cross the grain at a shallow angle. Keep a common plane
  // on either side and cut a dark cleft between them.
  const seam=Math.abs(Math.sin(v*.72+.06*u+field(x*.12,z*.12)))
  const crack=(1-smooth(seam/.31))*smooth(edge)*(.15+.38*tall)
  let wall=0
  if(tall){
   // Long faces break into slabs. Some run to the top, others end on
   // a shelf with the next course set back above them.
   const joint=field(u*.084+31,v*.123)
   const cleft=1-smooth(Math.abs(Math.sin(u*.39-v*.17+joint))/.46)
   const foot=edge-.25-1.6*swell-joint-cleft
   const split=.26+.38*joint,bench=smooth((swell-.22)/.58)*1.8
   const lower=smooth(foot/(1.2+joint))
   const upper=smooth((foot-1-bench)/(1.3+1.35*swell))
   wall=(lower*split+upper*(1-split))*Math.min(15,rise*(.73+.24*joint)-.8*cleft)
  }
  // On low shores keep the old landing grade at the water. A pier must
  // still meet the bank, and a shelf there should be no higher than a step.
  const low=h+Math.min(.16*(1-smooth((h-.9)/.4)),Math.max(-.16,lip-h))*smooth((edge-2)/6)
  const back=low+(lip-low)*smooth((rise-3.5)/2.5)
  // Keep the landing grade at the toe. Round over the inland side
  // before meeting the surveyed hills, leaving the tall faces alone.
  const dome=tall<1&&edge>4&&edge<23?outcrop(x,z,undefined,swell)*
   smooth((edge-4)/5)*(1-smooth((edge-10)/13))*(.95+1.05*swell):0
  const shelf=back+(wall-.8*back)*tall+dome*(1-tall)-crack*smooth((edge-2)/3)
  return h+(Math.max(.04*edge,shelf)-h)*w*(1-smooth((edge-6)/30))
 }
}
