import {field,seedAt} from './field.js'
import {veins,outcrops,stands} from './resources.js'
import {ports} from './harbors.js'

// Nine northern Ontario bush characters that follow the ground: wet hollows,
// dry rock, upland hills, old burns, windthrow, beaver meadows, sugar maples,
// glacial boulders and deep hemlock shade. Each shifts every few hundred metres.
export const STANDS=['cedar_swamp','pine_rock','birch_hill','burn','blowdown','beaver_meadow','sugar_bush','boulder_field','hemlock_dark']
export const STAND_NAMES={
 mixed:'Mixed bush',
 cedar_swamp:'Cedar swamp',
 pine_rock:'Open pine on rock',
 birch_hill:'Birch hill',
 burn:'Old burn',
 blowdown:'Blowdown',
 beaver_meadow:'Beaver meadow',
 sugar_bush:'Maple sugar bush',
 boulder_field:'Mossy boulder field',
 hemlock_dark:'Hemlock dark'
}
// Canopy light, shadow tint, ground bounce albedo and damp mist per stand.
export const STAND_LIGHT={
 mixed:{sun:1,sky:1,tint:[1,1,1],albedo:0x6b6a4e,mist:0},
 cedar_swamp:{sun:.74,sky:.82,tint:[.86,1.03,.93],albedo:0x364d30,mist:.0026},
 pine_rock:{sun:1.1,sky:1.06,tint:[1.05,1.01,.95],albedo:0x807a64,mist:0},
 birch_hill:{sun:1.08,sky:1.12,tint:[1.03,1.04,.97],albedo:0x7d8254,mist:0},
 burn:{sun:1.14,sky:1.12,tint:[1.06,.99,.94],albedo:0x473f3b,mist:0},
 blowdown:{sun:1.08,sky:1.05,tint:[1.03,1.01,.96],albedo:0x6c5f47,mist:0},
 beaver_meadow:{sun:1.12,sky:1.1,tint:[1.04,1.04,.93],albedo:0x6d7d44,mist:.0007},
 sugar_bush:{sun:.95,sky:1.03,tint:[1.07,1.02,.88],albedo:0x7d6535,mist:0},
 boulder_field:{sun:.86,sky:.93,tint:[.93,1.03,.94],albedo:0x4b6142,mist:.0005},
 hemlock_dark:{sun:.62,sky:.7,tint:[.84,.96,1.05],albedo:0x2b3929,mist:.0012}
}

const {floor,min,max}=Math
const CELL=275,N=STANDS.length
const wave=new Float64Array(N),fit=new Float64Array(N)
const ease=(v,a,b)=>{const t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
const out={kind:'mixed',index:-1,strength:0,name:'Mixed bush'}

// Smooth warped Voronoi waves give each ~275 m patch a distinct local stand
// preference without hard borders, then real land suitability decides what fits.
function sampleWave(x,z){
 const wx=x+(field(x*.0024+11.3,z*.0024-7.1)-.5)*150
 const wz=z+(field(x*.0024-19.7,z*.0024+5.4)-.5)*150
 const gx=floor(wx/CELL),gz=floor(wz/CELL)
 wave.fill(0)
 let total=0
 for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){
  const ci=gx+di,cj=gz+dj,h=seedAt(ci*3+71,cj*5-43)
  const sx=(ci+.15+.7*((h&65535)/65536))*CELL
  const sz=(cj+.15+.7*(((h>>>16)&65535)/65536))*CELL
  const dx=(wx-sx)/CELL,dz=(wz-sz)/CELL,d2=dx*dx+dz*dz
  const w=1/((d2+.085)*(d2+.085))
  const pick=seedAt(ci+409,cj-211)%N
  wave[pick]+=w
  total+=w
 }
 if(total>0)for(let i=0;i<N;i++)wave[i]/=total
}

// The survey went through before the bush was told what to be: round a mark on
// the chart the rock, the maples and the pine it promises are left as they were.
const TILE=512;let marks=null
function survey(){
 marks=new Map()
 // So is the ground at the edge of every town, where the roads and the patrols
 // know their way, and all of West Reach's shore, where a newcomer lands first.
 const towns=ports.map(p=>({x:p.x,z:p.z,near:p.id==='west'?950:260}))
 for(const q of [...veins,...outcrops,...stands,...towns]){
  const half=(q.length||0)/2,r=(q.near??(q.length?q.width||0:62))+48,X=half*Math.abs(q.dx||0)+r,Z=half*Math.abs(q.dz||0)+r
  for(let i=floor((q.x-X)/TILE);i<=floor((q.x+X)/TILE);i++)for(let j=floor((q.z-Z)/TILE);j<=floor((q.z+Z)/TILE);j++){
   const k=i+j*4096;let l=marks.get(k);if(!l)marks.set(k,l=[]);l.push({x:q.x,z:q.z,dx:q.dx||0,dz:q.dz||0,half,r,trees:stands.includes(q)?q.k:null})
  }
 }
}
// Inside a charted stand the surveyor identified the actual timber,
// even where a whole canopy pixel groups it with other species.
export function timberAt(x,z){
 if(!marks)survey()
 const l=marks.get(floor(x/TILE)+floor(z/TILE)*4096)
 if(l)for(const q of l)if(q.trees&&(x-q.x)**2+(z-q.z)**2<62*62)return q.trees
 return null
}
export function surveyed(x,z){
 if(!marks)survey()
 const l=marks.get(floor(x/TILE)+floor(z/TILE)*4096);if(!l)return 1
 let free=1
 for(const q of l){const u=x-q.x,v=z-q.z,t=min(q.half,max(-q.half,u*q.dx+v*q.dz)),d=Math.hypot(u-t*q.dx,v-t*q.dz);free=min(free,ease(d,q.r-30,q.r))}
 return free
}
// Evaluate the bush stand at (x, z). Pass hint ({kind, soil, w, near}) when the
// caller already sampled country data to avoid repeating raster lookups.
export function standAt(c,x,z,y=4,hint=null){
 out.kind='mixed';out.index=-1;out.strength=0;out.name='Mixed bush'
 if(!c)return out
 const kind=hint?.kind!==undefined?hint.kind:c.kind(x,z)
 // Never alter farm fields, beaches or road corridors.
 if(kind===5||kind===9||kind===10)return out
 const soil=hint?.soil!==undefined?hint.soil:c.soil(x,z)
 const w=hint?.w||c.forest(x,z)
 const near=hint?.near!==undefined?hint.near:(kind===1||kind===2||kind===3||kind===4||kind===6||y<10?c.nearWater(x,z):40)
 const wet=kind===1||kind===2||kind===3||kind===4
 const rocky=kind===8||soil==='rock',sandy=soil==='sand'||soil==='gravel'
 const conifer=w.spruce+w.fir+w.cedar,pines=w.pine+w.jack

 // 0: cedar_swamp — low wet hollows, swamps, peat & cedar/tamarack flats.
 fit[0]=kind===2?1.32:kind===3||kind===4?.86:
  (soil==='peat'?.58:0)+(near<28?(1-near/28)*.72:0)+(y<6.5?(6.5-y)*.075:0)+(w.cedar+w.larch)*.68+(conifer*.22)+(kind===0&&y<12?.18:0)
 // 1: pine_rock — open white/red/jack pine on bare granite, sand or dry knolls.
 fit[1]=wet?0:((kind===8?1.15:.18)+(rocky?.52:sandy?.44:0)+pines*.64+(y>7?.18:0)+(near>22?.1:0))*(kind===8?1:1-min(.7,max(0,w.leaf-.3)*1.25))
 // 2: birch_hill — pale paper/yellow birch & aspen on bright upland hills.
 fit[2]=wet?0:.22+(y>4.5?min(.3,(y-4.5)*.024):0)+w.leaf*.56+(kind===7?.24:0)
 // 3: burn — dry upland old burn with charred snags and magenta fireweed.
 fit[3]=wet||near<12?0:.25+(near>22?.15:0)+(rocky||sandy?.22:0)+(y>3.5?.14:0)+(kind===7||kind===8?.16:0)
 // 4: blowdown — windthrown ridges and exposed forest shoulders.
 fit[4]=wet||near<10?0:.24+(y>4.5?min(.26,(y-4.5)*.02):0)+(w.spruce+w.fir+w.pine)*.32+(kind===0||kind===7?.14:0)
 // 5: beaver_meadow — open sedge/grass basin ringed by drowned snags.
 fit[5]=kind===1||kind===6?1.12:kind===3?.74:kind===8?0:
  (near<30&&y>.6?(1-near/30)*.9:0)+(soil==='peat'||soil==='clay'?.2:0)+(y<9&&kind===0?.15:0)
 // 6: sugar_bush — tall cathedral sugar maples with a clean leaf-carpeted floor.
 fit[6]=kind!==0?.04:.22+w.leaf*.86+(soil==='till'||soil==='clay'||soil==='none'?.2:0)+(y>7&&w.leaf>.35?.34:0)+(w.tall>12?.16:0)
 // 7: boulder_field — glacially strewn mossy granite boulders & ferns.
 fit[7]=kind===1||kind===3||kind===4?0:(kind===8?.72:.2)+(soil==='rock'?.52:soil==='till'||soil==='gravel'?.38:0)+(y>3?.16:0)
 // 8: hemlock_dark — deep cool dark fir/spruce/cedar roof with bare duff.
 fit[8]=kind===1||kind===6||kind===8?0:.24+conifer*.72+(w.shut>.45?.22:0)+(kind===2?.12:0)

 // A patch of noise can collect trees already here into a stand. It
 // cannot put a sugar bush over pine or a dark fir wood over hardwoods.
 fit[3]*=ease(y,2,6)
 fit[0]*=ease(w.cedar+w.larch+conifer*.3,.04,.17)
 fit[1]*=ease(pines,.09,.27)
 fit[2]*=ease(w.leaf,.29,.54)
 fit[6]*=ease(w.leaf,.48,.72)
 fit[8]*=ease(conifer,.14,.28)
 sampleWave(x,z)
 let best=-1,bestScore=0,secondScore=0
 for(let i=0;i<N;i++){
  if(fit[i]<=0)continue
  const s=fit[i]*(.38+1.55*wave[i])
  if(s>bestScore){secondScore=bestScore;bestScore=s;best=i}
  else if(s>secondScore)secondScore=s
 }
 if(best<0||bestScore<.18)return out
 const gap=bestScore-secondScore
 const strength=min(1,max(ease(gap,.02,.24),bestScore>.95?.85:0))*surveyed(x,z)
 if(strength<.05)return out
 out.kind=STANDS[best]
 out.index=best
 out.strength=strength
 out.name=STAND_NAMES[out.kind]
 return out
}

// Non-aliasing copy for callers that store the result.
export function standCopy(c,x,z,y=4,hint=null){
 const s=standAt(c,x,z,y,hint)
 return {kind:s.kind,index:s.index,strength:s.strength,name:s.name}
}
