import {quayside} from './portsLanding.js'
import {slingSound} from './quaySound.js'
import {waterGlass,stairDrain} from './powderStreet.js'
import {quarter} from '../shared/peoples.js'
import {roadbed,bond,laidBy,cartway} from './portsPaving.js'
import {lanes,berth} from './portsLanes.js'
import {market} from './portsMarket.js'
import {Mason,sides,soot,oak,honey,iron,lime,granite,tau} from './portsMason.js'
import {streetRandom,moorings} from '../shared/streets.js'
import {emblem} from './portsIronwork.js'
import {flag} from './portsStreet.js'
import {turns,hang} from './cordage.js'
import {size,called} from './props.js'
import {band,moulding,lathe,slab,ringed,rail,scale,add,cross,dot,norm} from './timbers.js'
import {planter,verge} from './portsGreens.js'
const {abs,ceil,floor,sin,cos,PI,max,min}=Math
const post=0x5f4532,X=[1,0,0]

// Cut the stain into the taper, at a different height on each post.
export function wetPile(b,x,z,foot,top,r,head=r,colour=oak,lake=-b.y){
 if(top<=foot)return
 const seed=sin((b.x+x)*3.17+(b.z+z)*1.33)
 // Give the three rings matching vertices even where the pile narrows.
 const n=max(9,min(24,7+Math.round(max(r,head)*24)))
 const low=min(top,lake+.13+.065*seed),high=min(top,lake+.37+.12*seed)
 const width=y=>r+(head-r)*(y-foot)/(top-foot)
 if(foot<low)b.round('oak',0x594b36,x,foot,z,r,low-foot,width(low),n,top===low,.52)
 if(high>max(foot,low)){
  const start=max(foot,low)
  b.round('oak',seed>.12?0x786238:0x746044,x,start,z,width(start),high-start,width(high),n,top===high,.53)
 }
 const start=max(foot,high)
 if(top>start)b.round('oak',colour,x,start,z,width(start),top-start,head,n,true,.71)
}

// Broken stone lodges between fenders. Stay inside their half metre
// projection and bed the back of each block in the face of the wall.
export function scour(b,width,seed,piers=[]){
 const rand=streetRandom(seed),end=width*.5
 for(let x=-end+.09;x<end-.24;){
  const w=min(.48+rand()*1.47,end-x-.05),u=x+w*.5
  x+=w+.035+rand()**3*1.21
  if(piers.some(p=>abs(p.x-u)<(w+p.w)/2+.44))continue
  const depth=.17+.34*rand(),height=.07+.51*rand()**2,tilt=(rand()-.5)*.16
  const shade=[0xb9aca1,0xaaa395,0xc2afa4,0xa2998a][floor(rand()*4)]
  const l=u-w*.5,r=u+w*.5
  const rim=[[l,-.16],[l+.06,depth*.67],[l+w*.26,depth],[r-.04,depth*(.65+.3*rand())],[r,-.16]]
  const cap=rim.map(([a,z])=>[a+(u-a)*.12,height+tilt*(a-u)-z*.22,z-.042])
  for(let i=0;i<4;i++){
   const [a,z]=rim[i],[c,v]=rim[i+1]
   b.face('dressed',shade,[a,-.64,z],[c,-.64,v],cap[i+1],cap[i],.65)
  }
  b.face('dressed',shade,cap[0],cap[1],cap[2],cap[3])
  b.face('dressed',shade,cap[0],cap[3],cap[4])
  // Ribbon weed caught under one corner, its tips in the wash.
  if(height<.18||rand()<.52)continue
  const at=cap[2]
  for(let i=0;i<4;i++){
   const a=at[0]+rand()*.12,y=at[1]-.025,z=at[2]+.012
   b.face('dressed',i%2?0x737332:0x727b44,[a+.06,-.08,z+.07],[a+.12,-.08,z+.07],[a+.05,y,z],[a,y,z],.53)
  }
 }
}

// Local stone and the boards that wear down between the bollards.
const paving={west:0xa68c6a,thorn:0xc39e88,cairn:0xedbc91,elm:0xbcbca7,lamp:0xaabeba,
 saint:0xd7c7b2,salt:0xd1ba9f,kiln:0xc88c6a,rook:0x9493a1,white:0xccc7bc,
 crown:0xe0d6be,bell:0xb4c5ba,ash:0xa5988e}
function pier(b,p,stage,l){
 const {w,d,end,y}=p
 const slope=(end-y)/d,z=d/2
 if(!stage){
  for(const f of sides){
   b.beam('oak',soot,[f*(w/2-.2),-.52,z],[f*(w/2-.2),end-y-.52,-z],.52,.5)
   for(const t of moorings(p)){
    const x=f*(w/2-.23),u=z-t,v=slope*(z-u),h=v+.79
    // Worn round at the head, strapped with iron.
    wetPile(b,x,u,p.bottom-y,h-.05,.215,.198)
    b.round('oak',honey,x,h-.05,u,.198,.034,.176,13,false,1)
    b.round('oak',honey,x,h-.016,u,.176,.016,.13,13,true,1)
    b.round('plain',iron,x,h-.2,u,.212,.062,.212,14)
    b.beam('oak',oak,[x,v-1.83,u],[x-f*1.22,v-.31,u],.22)
   }
  }
  b.face('boardwood',oak,[-w/2,-.065,z],[w/2,-.065,z],[w/2,end-y-.065,-z],[-w/2,end-y-.065,-z])
 }else if(stage===1){
  const n=ceil(d/.328),rng=streetRandom(floor(p.d*747)+5029)
  const stock=l.port.id==='veil'||l.port.id==='tarn'?[0x836b54,0x7b6e5d,0x8f7862,0x96856e,0x9d8466]:
   l.port.kind==='fort'||l.port.kind==='forge'?[0x76604d,0x82624c,0x735a4c,0x8e7053,0x96765a]:
   [0x9d7e5b,0x8e7155,0x977758,0xaa8d6b,0x9e8266]
  for(let i=0;i<n;i++){
   const u=z-(i+.5)*d/n,v=(z-u)*slope
   const a=rng()*2,t=rng()*2,j=w/(2.7+rng()*.8),k=.071+rng()*.036
   // Follow the gangway. Level boards exposed a dark riser across
   // every joint between the water and the top of the quay.
   const wood=stock[floor(rng()*5)],depth=d/n-.009-.004*sin(i*2.73+t)
   b.box('boardwood',wood,(rng()-.5)*.05,v-.209,u,w+.04*cos(i*23),.21,depth,.8,[a,t,a+j,t,a+j,t+k,a,t+k],null,depth*slope)
   for(const f of sides){
    const x=f*(w*.5-.53)
    b.box('plain',iron,x,v+.004,u,.047,.006,.045)
   }
  }
 }else{
  const bath=p.x?null:l.decks.find(q=>q.type==='slip')
  for(const f of sides){
   const n=ceil(d/3.4),x=f*(w/2-.23),stand=moorings(p)
   for(let j=0;j<stand.length;j++){
    const u=z-stand[j],v=slope*(z-u)
    // Three or four round turns, made off, with the bight hanging to the next.
    b.cord(turns(x,v+.24,u,.21,.026,3.5+(j*7+f)%3*.5,j*1.7),.026)
    if(!j||w>5&&j%4===0)continue
    // Nothing hangs across the top of the bathing steps.
    if(bath&&(bath.x-p.x)*f>0&&abs(p.z+u+d/n/2-bath.z)<bath.d/2)continue
    b.cord(hang([x,v+.4,u],[x,v+.4-slope*d/n,u+d/n],.24+.09*sin(j*2.3+f)),.026)
   }
  }
 }
}

// The boarded corner between a pier and the quay it grows out of.
function knee(b,p,stage){
 const {w,d,end,y}=p,slope=(end-y)/d,z=d/2
 if(!stage){
  for(const f of sides){b.beam('oak',soot,[f*(w/2-.16),-.4,z-.1],[f*(w/2-.16),end-y-.4,-z],.3,.36);b.round('oak',oak,f*(w/2-.2),p.bottom-y,z-.22,.17,y-p.bottom-.06,.16,11,false)}
  b.beam('oak',soot,[-w/2,-.4,z-.2],[w/2,-.4,z-.2],.3,.34)
  b.face('boardwood',oak,[-w/2,-.065,z],[w/2,-.065,z],[w/2,end-y-.065,-z],[-w/2,end-y-.065,-z])
 }else if(stage===1){
  const n=ceil(d/.31),rng=streetRandom(floor(p.x*91)+771),depth=d/n-.01
  for(let i=0;i<n;i++){
   const u=z-(i+.5)*d/n,a=rng()*2,t=rng()*2
   const wood=[0x9d7e5b,0x8e7155,0x977758,0xaa8d6b][floor(rng()*4)]
   b.box('boardwood',wood,0,(z-u)*slope-.2,u,w+.03*cos(i*19),.21,depth,.8,[a,t,a+.9,t,a+.9,t+.09,a,t+.09],null,depth*slope)
  }
  // A kerb, so that a foot finds the edge before the water does.
  b.beam('oak',honey,[-w/2,.075,z-.08],[w/2,.075,z-.08],.15,.15)
 }
}
export function deck(b,p,stage,town){
 if(stage===1&&!p.x)quayside(b,p,town)
 if(p.type==='knee')return knee(b,p,stage)
 if(p.breakwater)for(const wall of p.breakwater)breakwater(b,p,wall,stage)
 if(p.cross)return deck(b.at(0,0,0,-p.cross*PI/2),{...p,w:p.d,d:p.w,cross:0,footX:p.x+p.cross*p.w/2},stage,town)
 if(p.type==='slip'){
  // The bathing steps and two handrails rise clear of the waves.
  if(stage===0){
   const n=9,run=p.d/n,h=p.end-p.y,Z=p.d/2
   for(let i=0;i<n;i++){
    const y=h*(i+.5)/n,z=p.d/2-(i+.5)*run
    b.box('boardwood',i%2?oak:honey,0,y-.193,z,p.w,.193,run)
   }
   for(const f of sides){
    const x=f*(p.w/2-.12)
    b.beam('oak',soot,[x,-.17,Z],[x,h-.17,-Z],.25,.31)
    for(let j=-1;j<=1;j++){
     const y=h*(1-j)/2
     b.round('oak',oak,x,p.bottom,(Z-.08)*j,.084,y+.92-p.bottom,.079,7)
    }
    b.beam('oak',honey,[x,.84,Z-.02],[x,h+.84,.02-Z],.119)
   }
  }
  return
 }
 if(p.type==='pier')return pier(b,p,stage,town)
 const {w,d,y,end,type}=p,x=w/2,z=d/2,h=end-y,base=p.bottom-y
 const timber=type==='boards',bridge=type==='bridge',stairs=!p.road&&(type==='stairs'||type==='trail')
 const paved=p.road||type==='quay'||type==='court'||type==='dais'
 if((paved||timber)&&stage<2)roadbed(b,p,town,stage)
 if(timber&&town.port.id==='powder'){
  // Let the water through beneath the mills. Keep a continuous soffit
  // below the joints, with the oak carried on open trestles.
  if(!stage){
   b.box('oak',soot,0,h/2-.31,0,w,.28,d,.7,null,null,h)
   const rows=ceil((d-.6)/4.25),cols=ceil((w-.6)/5.4)
   for(let j=0;j<=rows;j++){
    const t=.3+(d-.6)*j/rows,v=h*t/d,u=z-t
    b.box('oak',oak,0,v-.61,u,w,.31,.28)
    for(let i=0;i<=cols;i++){
     const a=.3-x+(w-.6)*i/cols
     wetPile(b,a,u,base,v-.56,.214,.183)
     if(i<cols){
      const r=(w-.6)/cols
      for(const f of sides){
       const X=a+(f===1?r:0)
       b.beam('oak',soot,[X,v-1.52,u],[X-f*.91,v-.58,u],.154)
      }
     }
    }
   }
  }
  return
 }
 if(type==='trail'&&stage===2){
  const rng=streetRandom(town.seed^Math.round(p.x*97))
  for(const f of sides){
   for(let v=-z+.07;v<z;v+=.56+rng()*1.45){
    verge(b,town,rng,f*(x+.32+rng()*.22),v,.28,true)
    if(rng()<.6)verge(b,town,rng,f*(x+.78+rng()*1.57),v,.35,false)
   }
  }
 }
 if(stage===0){
  const depth=bridge?-.61:base,rear=bridge?h-.61:base
  for(const f of sides){
   const u=x*f
   b.face('granite',0xb9aca1,[u,f>0?depth:rear,z*f],[u,f>0?rear:depth,-z*f],[u,f>0?h:0,-z*f],[u,f>0?0:h,z*f],.62)
   if(f>0)b.panel('granite',0xb9aca1,0,depth,z,w,-depth,.62)
   else b.at(0,0,0,PI).panel('granite',0xb9aca1,0,rear,z,w,h-rear,.62)
  }
  const top=stairs?-.12:timber?-.034:0
  // The road meets the last horizontal tread. Registering the buried
  // inclined backing here as well cuts a trench beyond the last riser.
  const bed=timber?'oak':type==='trail'?'stone':'pave'
  if(bridge&&town.port.id==='cairn'){
   // The granite spine of Hammer Point ends on two narrow bridges.
   // Leave the last few metres in the rougher country bond.
   const course=(u,v,pattern)=>b.face('street',0xc1b8ab,[-x,h*u/d,z-u],[x,h*u/d,z-u],
    [x,h*v/d,z-v],[-x,h*v/d,z-v],1,pattern)
   course(0,d-3,laidBy('dwarf'))
   course(d-3,d,bond([0,p.x]))
  }else if(!paved)b.face(bed,timber?soot:paving[town.port.id]??0xd2c1a9,[-x,top,z],[x,top,z],[x,h+top,-z],[-x,h+top,-z])
  if(bridge){
   const n=ceil(d/13),len=d/n
   for(let i=0;i<n;i++){
    const a=i*len,u=z-a,v=h*a/d
    b.box('granite',granite,0,base,u-.5,w+1,v-base-.16,1.88)
    // The openings rise with the road and clear the water at high span.
    const m=b.at(0,0,u-len/2,PI/2)
    const r=len/2-1.12
    m.arch(0,v-r-1.31,0,r,.71,w,0xc5af93,v-.18,12)
   }
  }
 }else if(stage===1){
  if(type==='trail'&&!p.cross){
   // Bed a splayed sill in the road, just proud of the ground at
   // the survey line. Carry it under the ends of both side kerbs.
   const level=(p.footX==null?town.height(p.x,p.back):town.height(p.footX,p.z))-y+.026
   b.box('stone',0xd6bba5,0,level-.64,-z-.21,w+.39,.64,.38,.74,bond([0,p.x]),null,0,'street')
  }
  if(stairs){
   const n=max(1,ceil(Math.abs(h)/.165)),step=d/n,rand=streetRandom(town.seed+p.front*709)
   const drain=town.port.id==='powder'&&p.x===0&&p.front===-5&&cartway(p,town)
   // The stair climbs square to the terrace. Two runs of granite take
   // the cart wheels on the diagonal of the street through Stone Keel.
   if(p.footX!=null&&town.port.id==='lamp'){
    const pieces=16
    for(const f of sides)for(let i=0;i<pieces;i++){
     const t=(i+.5)/pieces,a=f*.89+(t-.5)*4.38
     b.at(a,h*t,z-t*d,-.267).box('granite',0xb1a08b,0,-.15,0,.68,.255,Math.hypot(d,4.38)/pieces-.006,.82,laidBy('dwarf'),null,h/pieces,'street')
    }
   }
   const worn=type==='trail'&&town.port.id==='west'
   for(let j=0;j<n;j++){
    const v=h*(j+.5)/n,u=z-(j+.5)*step
    // Start each course on a different stone, including the narrow
    // nosing. Carry the cut over the corner onto the vertical face.
    const a=rand(),t=rand(),r=w/4.3*(.93+.14*rand()),s=step/4.3
    const cut=(h,r)=>{const l=t+min(0,h),u=t+max(0,h);return [a,l,a+r,l,a+r,u,a,u]}
    // On the landward stair, loose stone from the road continues
    // over the first treads. Higher up, the local masons take over.
    const country=type==='trail'&&!worn&&j>=n-6
    const id=quarter(town.port,p.x,p.z+u)
    const powder=!!drain
    const wood=!country&&!powder&&(id==='elf'||id==='vesk'||id==='krell')
    const course=country?bond([0,p.x]):wood?cut(s,r):powder?bond([2,-3]):laidBy(id)
    b.box(wood?'oak':'pave',country?0xffffff:wood?0x9b734f:powder?0x998b7b:paving[town.port.id]??0xd3c1ac,0,v-.28,u,w,.28,step-.002,.8+.09*rand(),
     course,cut(-.28/4.3,r),0,worn?null:wood?'boardwood':'street')
    if(powder)stairDrain(b,v,u,step,j,drain)
    if(worn){
     // At Still Water the road stops at the sill. The two halves of
     // each tread fade from the sheltered kerbs to the same worn crown.
     const mid=.09*sin(u*.77),front=u+step/2-.001,back=u-step/2+.001
     for(const f of sides){
      const [a,c]=f<0?[back,front]:[front,back]
      b.face('street',0xc5ad8b,[f*x,v,a],[f*x,v,c],[mid,v,c],[mid,v,a],.62,course)
     }
    }
    const length=w/4.7*(.89+.22*rand())
    b.box('stone',rand()<.23?0xbcae9f:0xcec1ad,0,v-.082,u+step/2,w,.094,.086,.82,cut(.086/4.7,length),cut(-.094/4.7,length))
   }
  }
  for(const f of sides){
   const u=x*f
   if(bridge){
    b.beam('stone',granite,[u-f*.35,-.16,z],[u-f*.35,h-.16,-z],.71,1.86)
    b.beam('stone',lime,[u-f*.35,.85,z],[u-f*.35,h+.85,-z],.88,.23)
   }else{
    // Kerbs stand a finger proud of what they hold in. Two that share an edge
    // are never quite level, or the pair of them shimmers.
    const lip=f>0?.017:.03
    b.beam('stone',granite,[u,-.17+lip-.02,z],[u,h-.17+lip-.02,-z],.44,.39)
    b.box('stone',granite,0,(f>0?0:h)-.43,f*z,w,.43+lip-.006,.32)
   }
  }
  if(type==='quay'&&!p.innerQuay||timber&&p.front===8){
   // The wet line follows the masonry itself between the broken stones.
   // Keep the actual gangway clear on every pier, including side berths.
   const wet=.42-y
   scour(b.at(0,-y,z),w,town.seed,town.piers)
   for(let j=-x+1;j<x;j+=2.8){
    b.box('stone',lime,j,-.44,z+.08,2.72,.38,.33)
    if(town.piers.some(t=>Math.abs(t.x-j)<t.w/2+.37))continue
    if(!timber){
     for(const f of sides){
      const q=j+f*.31
      b.beam('granite',0xaba092,[q,-.36,z-.14],[q,wet-.61,z+.19],.51,.39)
     }
    }
    wetPile(b,j,z+.39,base,.37,.21,.21,0x71513a)
    b.round('plain',iron,j,.21,z+.39,.24,.14,.24,8)
   }
  }
 }
}

function barrel(b,x,y,z,h,a=x*7+z*3){
 b.put(h>.9?'barrel':'cask',x,y,z,a,h/(h>.9?.87:.93))
}
// The scanned crates are oblong. Square stacks take two of them.
function crate(b,x,y,z,s,a=0){
 const k=s/1.17
 for(const f of sides)b.put('crate',x+f*s*.25*cos(a),y,z-f*s*.25*sin(a),a+(f>0?PI:0),[k*.93,s/.45*.5,k])
 for(const f of sides)b.put('crate',x-f*s*.25*sin(a),y+s*.5,z-f*s*.25*cos(a),a+PI/2+(f>0?PI:0),[k*.93,s/.45*.5,k])
}
// A slewing crane: a mast stepped in a stone drum, a strutted jib, and the
// winch its crew walks round.
function crane(b,f,l){
 const m=b.at(0,0,0,f*.67),h=.4,sq=(w,d=w,c=.045)=>[[-w,-d+c],[-w+c,-d],[w-c,-d],[w,-d+c],[w,d-c],[w-c,d],[-w+c,d],[-w,d-c]]
 lathe(m,'stone',granite,0,-.02,0,[[1.62,0],[1.66,.03],[1.62,.2],[1.5,.24],[1.4,.74],[1.42,.8],[1.36,.92],[.62,.98],[0,1]],26)
 moulding(m,'oak',oak,[[0,.9,0],[0,4.5,0],[0,9,0]],X,sq(h,h,.07),{up:[0,0,1]})
 moulding(m,'oak',post,[[0,1.7,.2],[0,4.45,2.2],[0,7.2,4.2]],X,sq(.21,.26),{up:[0,1,0]})
 moulding(m,'oak',oak,[[0,4.3,-1.75],[0,6.35,2.5],[0,8.38,6.72]],X,sq(.2,.24),{up:[0,1,0]})
 for(const y of [1.5,4.2,5.4,8.6])lathe(m,'plain',iron,0,y,0,[[.575,0],[.59,.008],[.59,.13],[.575,.138]],4)
 for(const t of [.3,.55,.8,.985]){const p=[0,4.3+4.08*t,-1.75+8.47*t];moulding(m,'plain',iron,[[-.215,p[1]+.03,p[2]],[.215,p[1]+.03,p[2]]],[0,-.434,.9],[[-.05,-.26],[.05,-.26],[.05,.255],[-.05,.255]],{up:[0,.9,.434]})}
 for(const k of sides){
  m.tube('plain',iron,[[k*.3,8.86,0],[k*.24,8.62,3.3],[k*.2,8.42,6.5]],.032,8)
  moulding(m,'oak',post,[[k*1.34,.8,0],[k*.86,1.9,0],[k*.36,3.0,0]],[0,0,1],sq(.14),{up:[k,1,0]})
  // Cheeks of the winch, and the long bars to turn it.
  moulding(m,'oak',post,[[k*.62,.94,-1.0],[k*.6,2.3,-.36]],X,sq(.09,.15),{up:[0,0,1]})
  for(let i=0;i<4;i++){const a=i*PI/2+.4,c=[cos(a),sin(a)];m.tube('oak',honey,[[k*.84,1.62+c[0]*.06,-.86+c[1]*.06],[k*.84,1.62+c[0]*.72,-.86+c[1]*.72]],t=>.034-.01*t,8)}
 }
 m.tube('oak',oak,[[-.94,1.62,-.86],[-.5,1.62,-.86],[.5,1.62,-.86],[.94,1.62,-.86]],t=>.15+.02*sin(t*PI),14)
 m.cord(turns(0,0,0,.16,.026,13).map(([x,y,z])=>[y-.33,1.62+x,-.86+z]),.026)
 m.cord([[0,1.66,-.68],[0,4.6,-1.62]],.026);m.cord([[0,4.7,-1.72],[.02,6.5,2.2],[0,8.62,6.44]],.026)
 m.put('block',0,8.02,6.34,0,1.5);m.put('block',0,4.4,-1.66,PI/2,1.2)
 m.cord([[0,8.6,6.42],[0,8.5,6.36]],.03)
 m.put('coil',.95,.98,.55,1,.9)
 flag(m,0,8.97,0,2.84,2.81,l.dye)
}

export function sling(palette){
 const b=new Mason(),line=new Mason()
 crate(b,0,0,0,1.53)
 for(const k of sides){
  // The sling goes right round the crate and up to one hook.
  b.cord([[k*.54,-.01,-.8],[k*.54,-.02,0],[k*.54,-.01,.8]],.022)
  for(const f of sides)b.cord([[k*.54,-.01,f*.8],[k*.54,.8,f*.82],[k*.54,1.5,f*.72],[k*.2,2.02,f*.26],[0,2.24,0]],.022)
 }
 b.put('block',0,2.2,0,PI/2,1.5)
 b.tube('plain',iron,[[0,2.24,0],[.07,2.17,0],[.06,2.08,0],[-.03,2.06,0],[-.07,2.12,0]],t=>.024-.012*t,8)
 line.cord([[0,-1,0],[0,0,0]],.03)
 const load=b.finish(palette),rope=line.finish(palette)
 load.name='Wharf hoist'
 rope.position.y=8.21
 load.add(rope)
 return {load,rope}
}

export function hoist(site,palette){
 const p=site.d.lots.find(p=>p.type==='crane')
 if(!p)return null
 const {load,rope}=sling(palette)
 const a=p.side*.67
 load.position.set(p.x+sin(a)*6.3,p.y,p.z+cos(a)*6.3)
 load.rotation.y=a
 site.root.add(load)
 const strike=slingSound(4*Math.PI,[[.45,'rope',.6],[6.7,'rope',.48],[12.35,'set',.56]])
 const place=()=>({...site.d.world(load.position.x,load.position.z),y:load.position.y})
 return {load,update(t,sound){
  // Pause at the ends of the lift. The upper block stays at the jib.
  const u=.5+.5*sin(.5*t+p.seed%13)
  const y=.43+4.17*u*u*(3-2*u)
  load.position.y=p.y+y
  strike(sound,t+2*(p.seed%13)+Math.PI,place)
  rope.position.y=8.21-y
  rope.scale.y=rope.position.y-2.43
 }}
}
export function prop(b,p,l,stage){
 const rng=streetRandom(p.seed)
 if(p.type==='nets'&&stage===1)nets(b)
 if(p.type==='cart'&&stage===1)cart(b)
 if(p.type==='rack'&&stage===1)merchandise(b,p.goods,l)
 if(p.type==='planter'&&stage===1)planter(b,p.seed,l)
 if(p.type==='crane'&&stage===0)crane(b,p.side,l)
 if(p.type==='lamp'&&stage===1){
  if(p.z>8&&!p.standard)berth(b,p,l,stage)
  const f=p.x>0?-1:1,h=p.standard?3.81:2.89
  if(p.standard)b.box('stone',granite,0,-.06,0,.66,.5,.66)
  b.facets('oak',post,0,0,0,.145,h+.33,.088,7)
  b.box('oak',oak,f*.29,h,0,.97,.14,.16)
  b.beam('oak',post,[0,h-.48,0],[f*.43,h+.06,0],.113)
  if(p.standard&&p.flag)flag(b.at(0,0,-.24,f>0?PI:0),0,2.4,0,4.2,2.3,p.shade?l.dye:l.trim)
  if(p.waterGlass)waterGlass(b,f*.54,h,0)
  else if(l?.candle)l.candle(b,f*.54,h,0,2)
  else b.lamp(f*.54,h,0,1,{glow:2})
 }
 if(p.type==='fire'&&stage===1){
  // A harbour beacon: pine knots in an iron basket, burning day and night.
  lathe(b,'stone',granite,0,-.02,0,[[.4,0],[.42,.02],[.42,.2],[.38,.25],[.27,.31],[.25,.36],[0,.37]],20)
  lathe(b,'oak',post,0,.34,0,[[.14,0],[.13,.1],[.112,1.02],[.12,1.12],[0,1.13]],14)
  for(const y of [.42,.98])lathe(b,'plain',iron,0,y,0,[[.128-.012*y,0],[.142-.012*y,.006],[.142-.012*y,.066],[.128-.012*y,.07]],14)
  for(let i=0;i<4;i++){const a=i*tau/4+.4,c=cos(a),q=sin(a);b.tube('plain',iron,[[c*.12,1.05,q*.12],[c*.2,1.2,q*.2],[c*.2,1.38,q*.2]],.014,6)}
  b.put('cresset',0,1.52,0,p.seed%6,1.3)
  b.put('embers',0,1.78,0,p.seed%3,[.62,.8,1.3])
  b.fire(0,1.86,0,.78,1.1,{n:6,smoke:.32,halo:3.6,street:true})
 }
 if(p.type==='finger'&&stage===1){
  // The way to the inn: a post, one long pointed board and a light to read it by.
  const f=p.to,y=2.16,h=.3,z=.032,A=f*.06,B=f*1.62,C=f*1.86,m=y+h/2
  lathe(b,'stone',granite,0,-.02,0,[[.2,0],[.215,.02],[.2,.13],[.15,.17],[0,.18]],12)
  lathe(b,'oak',post,0,.1,0,[[.088,0],[.08,1.5],[.074,2.62],[.1,2.65],[.1,2.7],[.05,2.78],[0,2.84]],12)
  for(const q of [.24,2.5])lathe(b,'plain',iron,0,q,0,[[.085,0],[.098,.005],[.098,.045],[.085,.05]],12)
  b.box('oak',0x4d3323,(A+B)/2,y,0,abs(B-A),h,z*2)
  for(const s of [1,-1]){const v=[[B,y,s*z],[C,m,s*z],[B,y+h,s*z]];b.face('oak',0x4d3323,...(s*f>0?v:[v[0],v[2],v[1]]))}
  for(const e of [[[B,y],[C,m]],[[C,m],[B,y+h]]]){const [p0,p1]=f>0?e:[e[1],e[0]];b.face('oak',0x5a3d2a,[...p0,z],[...p0,-z],[...p1,-z],[...p1,z])}
  b.tube('plain',iron,[[0,2.42,0],[-f*.2,2.52,0],[-f*.38,2.5,0],[-f*.44,2.42,0]],.013,7)
  if(l.candle){
   b.box('oak',soot,f*.76,m-.31,0,.67,.62,.087)
   for(const s of sides)emblem(b.at(f*.76,m,s*.045,s>0?0:PI),'inn')
   l.candle(b,-f*.42,2.42,0,1.9)
  }
  else b.lamp(-f*.42,2.42,0,.95,{glow:1.9})
 }
 if(p.type==='cargo')cargo(b,p,l,stage)
 if(p.type==='well'&&stage===1)spring(b,p.fountain,l)
 if(p.type==='stall')market(b,p,l,stage)
 if(p.type==='garland')lanes(b,p,l,stage)
}

// A felloe is bent in six pieces and shod with an iron tyre.
function wheel(b,x,y,z,r,spokes=12){
 const ring=q=>Array.from({length:37},(_,i)=>{const a=i*tau/36;return [x,y+q*sin(a),z+q*cos(a)]}),e=x<0?-1:1
 const about=i=>{const a=min(i,36)*tau/36;return [0,sin(a),cos(a)]}
 moulding(b,'oak',oak,ring(r-.05),about,[[-.045,-.036],[.035,-.036],[.045,-.026],[.045,.026],[.035,.036],[-.045,.036]],{up:[1,0,0],ends:false})
 moulding(b,'plain',iron,ring(r-.004),about,[[-.004,-.034],[.008,-.034],[.008,.034],[-.004,.034]],{up:[1,0,0],ends:false})
 for(let i=0;i<spokes;i++){const a=(i+.5)*tau/spokes,c=[sin(a),cos(a)];b.tube('oak',honey,[[x-e*.02,y+c[0]*.07,z+c[1]*.07],[x,y+c[0]*r*.5,z+c[1]*r*.5],[x,y+c[0]*(r-.08),z+c[1]*(r-.08)]],t=>.021-.006*sin(t*PI),6)}
 const hub=[[.05,-.13],[.078,-.12],[.084,-.05],[.1,-.03],[.1,.03],[.084,.05],[.066,.12],[.05,.14],[.025,.145],[0,.146]]
 for(let i=1;i<hub.length;i++){
  const [r0,h0]=hub[i-1],[r1,h1]=hub[i],l=Math.hypot(r1-r0,h1-h0)||1
  band(b,'oak',12,(j,q)=>{const a=j*tau/12,R=q?r1:r0,H=q?h1:h0,k=(h1-h0)/l;return [[x+e*H,y+R*sin(a),z+R*cos(a)],[-e*(r1-r0)/l,k*sin(a),k*cos(a)],H,j/12,oak]})
 }
 b.tube('plain',iron,[[x+e*.1,y,z],[x+e*.17,y,z]],.032,8)
}
function cart(b){
 const beam=[[-.045,-.06],[.045,-.06],[.055,-.05],[.055,.05],[.045,.06],[-.045,.06],[-.055,.05],[-.055,-.05]]
 for(const f of sides){
  moulding(b,'oak',post,[[f*.62,.62,-1.36],[f*.62,.62,1.2],[f*.6,.5,1.9],[f*.56,.2,2.85]],[1,0,0],beam)
  for(const z of [-1.18,-.1,1.02])moulding(b,'oak',post,[[f*.76,.56,z],[f*.79,.95,z],[f*.84,1.32,z]],[1,0,0],scale(beam,.62))
  for(let j=0;j<3;j++)moulding(b,'oak',j===1?oak:honey,[[f*(.79+.018*j),.8+.2*j,-1.3],[f*(.79+.018*j),.8+.2*j,1.14]],[f,0,0],[[-.016,-.086],[.012,-.09],[.016,.086],[-.012,.09]])
  moulding(b,'oak',oak,[[f*.85,1.34,-1.36],[f*.85,1.35,0],[f*.85,1.34,1.2]],[1,0,0],scale(rail,.36,.7))
  wheel(b,f*.99,.61,.02,.61)
 }
 for(const z of [-1.2,-.4,.4,1.05])moulding(b,'oak',post,[[-.8,.68,z],[.8,.68,z]],[0,0,1],scale(beam,.8,.6))
 for(let i=0;i<8;i++)b.box('oak',i%3?oak:honey,(i-3.5)*.19,.7+.004*(i%2),-.09,.183,.03,2.46)
 for(let j=0;j<3;j++)moulding(b,'oak',j===1?honey:oak,[[-.76,.8+.2*j,-1.26],[.76,.8+.2*j,-1.26]],[0,0,-1],[[-.016,-.086],[.012,-.09],[.016,.086],[-.012,.09]])
 b.tube('plain',iron,[[-1.12,.61,.02],[1.12,.61,.02]],.034,9)
 b.put('case',.3,.735,-.78,.2,.95)
 b.put('sack',-.4,.735,-.72,1,.9)
 b.put('barrel',-.28,.735,.23,1,.86)
 b.put('grain',.42,.735,.32,2,.9)
 b.put('sack',.1,.735,.86,2.4,.8)
}
function merchandise(b,goods,l){
 const timber=goods==='wood',glass=goods==='glass'
 if(timber){
  // Barked logs in a cradle, the sawn ends pale with rings.
  for(let i=0;i<3;i++)for(let j=0;j<5-i;j++){
   const z=(j-(4-i)*.5)*.4,y=.2+i*.345,r=.185+.015*sin(i*5+j*3),x0=-2.2-.1*cos(i+j*2),x1=2.24+.2*sin(i+j)
   b.tube('bark',0xffffff,[[x0,y,z],[x0*.4,y+.008,z+.01],[x1*.4,y-.006,z-.01],[x1,y,z]],r,13)
   for(const [x,e] of [[x0,-1],[x1,1]])for(const [q,o,c] of [[1,0,0x9d7a55],[.72,.002,0xb8946a],[.3,.004,0xa57d52]])
    for(let k=0;k<13;k++){const a=k*tau/13,A=(k+1)*tau/13,p=a=>[x+e*o,y+r*q*.985*sin(a),z+r*q*.985*cos(a)];b.face('oak',c,...(e>0?[[x+e*o,y,z],p(A),p(a)]:[[x+e*o,y,z],p(a),p(A)]))}
  }
  for(const f of sides){for(const e of sides)b.tube('oak',post,[[f*1.51,0,e*.96],[f*1.51,.72,e*1.05],[f*1.51,1.22,e*1.09]],.055,9);b.box('oak',post,f*1.51,-.02,0,.14,.07,2.2);b.cord(hang([f*1.51,1.1,-1.07],[f*1.51,1.1,1.07],-.09,12),.018)}
 }else if(glass){
  for(const y of [.04,.7])b.box('oak',y>.5?honey:oak,0,y,0,4.5,.05,1.16)
  moulding(b,'oak',post,[[-2.27,.7,.6],[2.27,.7,.6]],[0,0,1],scale(rail,.3,.8))
  for(const f of sides)for(const e of sides)lathe(b,'oak',post,f*2.05,0,e*.46,[[.05,0],[.05,.14],[.03,.18],[.045,.3],[.05,.42],[.03,.54],[.05,.58],[.05,.7]],10)
  for(let j=0;j<22;j++){
   const x=j%11*.38-1.9,z=floor(j/11)*.46-.24
   b.put(['flask','vase','phial','jar','bottle','pitcher'][(j*5+floor(j/11))%6],x,.75,z,j*2,1.25+.2*sin(j))
  }
  for(let j=0;j<5;j++)b.put(['jar','case','vase','basket','jar'][j],j*.88-1.76,.09,.08*(j%2),j*2,.95)
 }else{
  for(const f of sides){
   b.put('barrel',f*1.13,0,.18,f*2.2+1,1.26)
   b.put('barrel',f*2.11,0,-.18,f*4.1,1.23)
  }
  crate(b,.03,0,-.16,1.13)
  crate(b.at(0,1.13,-.21,.14),0,0,0,.94)
 }
}
function nets(b){
 for(const f of sides){
  b.round('oak',oak,1.61*f,0,0,.075,2.55,.06,9)
  b.beam('oak',oak,[1.61*f,.02,-.55],[1.61*f,1.5,0],.07)
 }
 b.beam('oak',honey,[-1.87,2.33,0],[1.87,2.33,0],.085)
 // The morning's catch hangs by the jaw, big fish and small.
 const rand=streetRandom(floor((b.x*31+b.z*17)*7)+5)
 for(let i=0;i<13;i++){
  const x=(i-6)*.245+(rand()-.5)*.05
  const kind=['trout','perch','herring','trout','pike','herring'][floor(rand()*6)]
  const s=.86+.3*rand(),l={trout:.52,perch:.3,pike:.78,herring:.32}[kind]*s
  const drop=.16+rand()*.12
  b.cord([[x,2.36,0],[x,2.33-drop,0]],.0055,0xd8c8a8,5)
  b.put(kind,x,2.33-drop-l*.49,0,rand()*.9-.45+(rand()<.5?PI:0),s,null,0,-PI/2+(rand()-.5)*.08)
 }
 b.put('coil',.95,0,.35,1,.95)
 b.put('fishbasket',-.75,0,.33,.6,1)
 b.put('trap',-1.35,0,-.3,2,.95)
 b.put('bucket',.2,0,.42,1,1)
}
function spring(b,fountain,l){
 b.round('stone',granite,0,0,0,1.63,.17,1.58,16)
 b.round('stone',0xc5b390,0,.16,0,1.42,.42,1.43,16,false)
 const brim=fountain?.6:.2
 b.round('spring',fountain?0x2a5a58:0x0d1c1d,0,brim,0,1.24,.05,1.24,28)
 lathe(b,'stone',0x8f8672,0,0,0,[[1.21,.8],[1.2,.5],[1.2,brim-.1]],24,.62)
 // Cut limestone voussoirs with an inner lip and dark water between.
 for(let j=0;j<16;j++){
  const m=b.at(0,0,0,j*PI/8)
  m.box('stone',j%2?lime:0xd6c4a0,0,.58,1.346,.511,.23,.29)
  m.box('stone',granite,0,.19,1.325,.135,.43,.21)
 }
 if(!fountain){
  // Two posts with a crosstree, the drum between them and its rope.
  const post4=[[-.09,-.09],[.09,-.09],[.105,-.075],[.105,.075],[.09,.09],[-.09,.09],[-.105,.075],[-.105,-.075]]
  for(const f of sides){
   moulding(b,'oak',oak,[[f*1.27,.74,0],[f*1.27,1.8,0],[f*1.27,2.86,0]],[1,0,0],post4,{up:[0,0,1]})
   moulding(b,'oak',post,[[f*1.27,2.12,0],[f*1,2.5,0],[f*.62,2.86,0]],[1,0,0],scale(post4,.6),{up:[0,0,1]})
   lathe(b,'plain',iron,f*1.27,.84,0,[[.15,0],[.158,.006],[.158,.1],[.15,.106]],4)
   // A little pitched roof keeps the leaves out.
   for(let i=0;i<9;i++)for(let j=0;j<5;j++){
    const x=(i-4)*.36+(j%2)*.09,y0=3.62-j*.15,z0=.06+j*.19
    slab(b,'oak',(i*3+j)%4?0x6b5344:0x7f6450,f>0?[[x-.17,y0-.19,z0+.23],[x+.17,y0-.19,z0+.23],[x+.17,y0,z0],[x-.17,y0,z0]]:[[x+.17,y0-.19,-z0-.23],[x-.17,y0-.19,-z0-.23],[x-.17,y0,-z0],[x+.17,y0,-z0]],.024)
   }
   for(const x of [-1.5,1.5])moulding(b,'oak',oak,[[x,3.66,0],[x,2.86,f*1.02]],[1,0,0],scale(post4,.45),{up:[0,0,1]})
  }
  moulding(b,'oak',honey,[[-1.62,2.92,0],[1.62,2.92,0]],[0,0,1],scale(post4,1.1))
  moulding(b,'oak',oak,[[-1.7,3.66,0],[1.7,3.66,0]],[0,0,1],scale(post4,.6))
  b.tube('oak',oak,[[-1.4,2.21,0],[-.9,2.21,0],[.9,2.21,0],[1.4,2.21,0]],.085,13)
  b.tube('plain',iron,[[-1.44,2.21,0],[1.66,2.21,0],[1.72,2.2,0],[1.73,2.12,0],[1.73,1.92,0],[1.74,1.86,0],[1.8,1.85,0]],.017,8)
  b.tube('oak',honey,[[1.79,1.85,0],[1.9,1.85,0],[2.02,1.85,0]],t=>.024+.006*sin(t*PI),9)
  b.cord(turns(0,0,0,.085,.016,11).map(([x,y,z])=>[y-.17,2.21+x,z]),.016)
  b.cord([[.16,2.21,.1],[.16,1.9,.108],[.16,1.5,.108]],.014)
  b.put('bucket',.16,1.02,.108,.4,1.1)
  return
 }
 lathe(b,'stone',lime,0,.5,0,[[.8,0],[.8,.09],[.68,.16],[.62,.3],[.66,.36],[.62,.44],[.4,.52],[.34,.66],[.4,.72],[.4,.78],[.3,.86],[.26,1.2],[.3,1.5],[.4,1.66],[.44,1.7],[.38,1.76],[.34,1.84]],28)
 lathe(b,'brass',0x86a898,0,2.24,0,[[.3,0],[.36,.04],[.62,.14],[.88,.34],[.96,.47],[1,.5],[1,.54],[.94,.53],[.85,.42],[0,.4]],36)
 b.round('spring',0x64b1c6,0,2.7,0,.9,.03,.9,28)
 lathe(b,'stone',lime,0,2.68,0,[[.24,0],[.26,.06],[.17,.14],[.13,.3],[.18,.5],[.24,.6],[.2,.64]],22)
 lathe(b,'brass',0x8fb0a4,0,3.3,0,[[.14,0],[.3,.06],[.44,.2],[.47,.26],[.43,.26],[.1,.2],[.09,.3],[.13,.4],[.17,.56],[.12,.72],[.05,.84],[.075,.92],[.05,1.0],[0,1.05]],26)
 for(let j=0;j<8;j++){
  const m=b.at(0,0,0,j*PI/4)
  moulding(m,'brass',0x7a998c,[[0,1.36,.3],[0,1.62,.34],[0,1.98,.44],[0,2.3,.52],[0,2.46,.68]],[1,0,0],[[-.03,-.03],[.03,-.03],[.02,.035],[-.02,.035]],{up:[0,0,1]})
  // A lion's mask over each spout, and the water it lets fall.
  m.put('lion',0,2.5,.94,0,[.5,.42,.42])
  const jet=t=>[.004*sin(t*9),2.62-2.0*t*t,1.06+.2*t]
  m.tube('spring',0x9fd3da,Array.from({length:9},(_,k)=>jet(k/8)),t=>.036-.012*t+.004*sin(t*21),7)
  for(let k=0;k<5;k++)
   m.round('spring',k%2?0xb4dae5:0xfbf9e0,.08*sin(k*2),.637,1.26+.066*cos(k*2),.075,.05+.02*cos(k),.02,7)
 }
}

function sacks(b){
 b.put('sack',-.33,0,-.17,.3,1)
 b.put('sack',.34,0,-.15,2.2,.94)
 b.put('grain',.02,0,.3,1.1,1)
}
function amphora(b,l,j){
 // Until the potter delivers, a plain vase is glazed to pass for one.
 const plain=called('urn')==='vase'
 b.put('urn',0,0,0,j,plain?2.1:1,plain?[0xa9643f,0x8f5a3c,0xb98a62][j%3]:null)
}
// Cloth goods, corded tight enough to bulge between the ropes.
function bale(b,l,seed){
 const dyed=seed%3===0,colour=dyed?l.dye:0xd9c9a4,w=.5,h=.4,d=.46,cx=.26,n=26,m=14
 const at=(i,j)=>{
  const a=i*tau/n,e=-PI/2+PI*j/m,q=(v,p)=>Math.sign(v)*Math.abs(v)**p
  let x=q(cos(e),.3)*q(cos(a),.34),y=q(sin(e),.42),z=q(cos(e),.3)*q(sin(a),.34)
  const pinch=max(Math.exp(-((x*w-cx)**2)/.0032),Math.exp(-((x*w+cx)**2)/.0032),Math.exp(-((z*d)**2)/.0032)),k=1-.075*pinch+.02*sin(a*5+j)*sin(e*4)
  return [x*w*(1-.03*pinch),.45+y*h*k,z*d*k]
 }
 const N=(i,j)=>{const p=at(i,j),u=add(at(i+.4,j),at(i-.4,j),-1),v=add(at(i,min(m,j+.4)),at(i,max(0,j-.4)),-1),r=norm(cross(v,u));return dot(r,[p[0],p[1]-.45,p[2]])<0?r.map(v=>-v):r}
 for(let j=0;j<m;j++)band(b,'canvas',n,(i,e)=>[at(i,j+e),N(i,j+e),i/n*1.5,(j+e)/m*.9,colour,.62+.4*(j+e)/m])
 for(const x of [-cx,cx])b.cord(Array.from({length:25},(_,i)=>{const a=i*tau/24,q=v=>Math.sign(v)*Math.abs(v)**.42;return [x,.45+q(sin(a))*h*.955,q(cos(a))*d*.95]}),.014,0xffffff,6)
 b.cord(Array.from({length:25},(_,i)=>{const a=i*tau/24,q=v=>Math.sign(v)*Math.abs(v)**.42;return [q(cos(a))*w*.985,.45+q(sin(a))*h*.96,0]}),.014,0xffffff,6)
 b.cord(ringed([cx,.45+h*.97,0],[1,0,1],.03,.014,2),.013,0xffffff,5)
 for(const x of [-.34,.34])b.box('oak',oak,x,0,0,.09,.055,.98)
}
function coil(b,h){b.put('coil',0,h,0,h*9,.94)}
function cargo(b,p,l,stage){
 const k=l.port.kind,j=p.seed%5
 const large=p.z<8
 const cloth=k==='capital'||k==='abbey'||k==='market'
 const left=b.at(-.913,0,-.03,.059),right=b.at(.977,0,-.061,-.149)
 if(stage===1){
  if(cloth||j===3)bale(left,l,p.seed)
  else crate(left,0,0,0,.927)
  if(k==='glass'||k==='marsh'||j===2)amphora(right,l,j)
  else barrel(right,0,0,0,.977)
  if(k==='forge'||k==='fort')b.put('basket',.076,0,.13,.27,1.31)
  else if(cloth||j===1||j===2)sacks(b.at(.041,0,.056,-.17))
  else barrel(b,.052,0,.13,1.11)
  if(large||j===2)crate(left.at(0,cloth||j===3?.888:.927,0,.21),0,0,0,.714)
 }else if(stage===2){
  if(!large&&j!==2){
   // What is waiting to go aboard says what sort of a town it is.
   const h=cloth||j===3?.896:.927,[name,s,x=0]={haven:['coil',.94],wood:['woodpile',.62],marsh:['trap',.8],fort:['bolts',.8],market:['apples',1.1],glass:['handbasket',1.15],abbey:['scrolls',1.3],forge:['coil',.8],capital:['flowers',.95]}[k]||['coil',.94]
   if(j===4||!called(name))coil(left,h);else left.put(name,x,h,0,h*9+j,s)
  }
  if(large){
   const q=left.at(0,(cloth||j===3?.888:.927)+.714,0,.21)
   q.put(j%2?'scrolls':'ledger',-.08,0,.05,j,.9)
   q.put('inkwell',.2,0,-.09,j,.85)
  }
 }
}

// Build against the measured bed. Broken facets darken towards the wash,
// with pale upper planes catching low light from the open lake.
function breakwater(b,p,wall,stage){
 if(stage>1)return
 const {x,z,a,w,d,seed,timber}=wall,rng=streetRandom(stage?seed^0x650a:seed)
 const m=b.at(x,-p.y,z,a)
 const h=p.y
 if(!stage){
  if(timber){
   for(const f of sides)m.round('oak',oak,f*(w*.5-.145),p.bottom,.15,.196,h+.95-p.bottom,.187,7)
   m.box('oak',honey,0,h+.68,.14,w,.156,.152)
   m.box('oak',soot,0,h-.19,.14,w,.257,.269)
  }else{
   m.box('stone',granite,0,h-.35,0,w+.05,.94,.46)
   m.box('stone',lime,0,h+.58,0,w-.012,.129,.57)
   m.box('stone',granite,-w*.42,h-.14,0,.48,1.13,.6)
   m.box('stone',lime,-w*.42,h+.94,0,.59,.14,.73)
  }
 }else if(stage===1){
  if(timber){
   for(let i=0;i<5;i++)m.box('oak',i%2?honey:oak,0,h*(.17+i*.15),.118,w-.37,h*.135,.194)
   m.beam('oak',soot,[-.38*w,h-.18,.26],[.38*w,.41,.26],.23)
  }else{
   m.beam('stone',granite,[-w*.42,h+.12,.04],[-w*.42,.22,.82],.96,.92)
   m.box('stone',lime,-w*.42,h-.25,.26,1.02,.214,.83)
  }
 }

 for(let j=stage?1:0;j<(stage?4:1);j++){
  const r=j===0?1:.31+rng()*.31
  const u=j===0?0:w*(j-2)/3,v=j===0?.23*d:.41*d+rng()*.43*d
  const top=min(h-.48,(j===0?.92:.27)+rng()*(j===0?1.01:.42)),k=1+floor(rng()*4)
  // Quarried blocks tipped along the foot of the wall, sunk to their shoulders.
  const [x0,y0,z0]=size('boulder'+k),W=w*r*1.24,D=d*r*1.34,H=(top+.95)*1.06
  m.put('boulder'+k,u,top-H,v,rng()*.9-.45+(rng()<.5?PI:0),[W/x0,H/y0,D/z0],[0xb8ada0,0xc6bcac,0xa9a698,0x9ba294,0xd2c6b4][floor(rng()*5)])
 }
}
