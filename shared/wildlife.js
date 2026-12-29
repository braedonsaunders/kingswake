import {southForWinter} from './season.js'
import {siteCleared} from './sites.js'
import banks from './pastures.js'
import {deep,wide,lotEdge,roadGap} from './farmland.js'
import {homeAt,yardAt} from './farms.js'
import {reserved} from './grove.js'
import {inside} from './rules.js'
import {overBoards} from './works.js'
import {marches} from './marches.js'

// Where the animals are. Everything here is worked out from the ground and the
// clock, so two crews watching the same bay see the same moose, and the server
// can check that somebody really did see one.
const {sin,cos,PI,hypot,floor,atan2,abs,min,max}=Math,tau=2*PI
export const creatures={
 moose:{name:'Moose',n:[1,2],shy:13,note:'Taller than the door of the inn, and he knows it. Do not get between him and the water lilies.'},
 bear:{name:'Black bear',n:[1,1],shy:11,note:'Eats berries, fish, boots and, on one well remembered morning, the seat of a perfectly good wagon.'},
 deer:{name:'White-tailed deer',n:[2,4],shy:30,note:'You will see the tail first and the deer not at all.'},
 fox:{name:'Red fox',n:[1,1],shy:17,note:'Has been watching you for some time.'},
 wolf:{name:'Timber wolf',n:[2,3],shy:26,night:true,note:'They sing across the ice in winter. In summer you only get the eyes.'},
 skunk:{name:'Striped skunk',n:[3,3],shy:0,note:'Always three of them, always in single file, always at the worst time. Give way.'},
 beaver:{name:'Beaver',n:[1,2],shy:15,wet:true,note:'The only builder on the lake who never asks for more timber.'},
 loon:{name:'Common loon',n:[2,2],shy:20,wet:true,note:'The voice of the whole lake at dusk. Nobody who has heard it needs it described, and nobody who has not would believe you.'},
 heron:{name:'Great blue heron',n:[1,1],shy:19,wet:true,note:'Has been standing there since breakfast, pretending to be a post. The fish believe it every time.'},
 eagle:{name:'Bald eagle',n:[1,1],shy:0,note:'Watches you fish all morning, takes one the size of your leg on her first try, and does not look back.'},
 otter:{name:'River otter',n:[2,3],shy:14,wet:true,note:'The only creature on the lake that is plainly having a better day than you are.'},
 turtle:{name:'Painted turtle',n:[2,4],shy:5,wet:true,note:'Will sit in the sun until you are close enough to say hello. Then there is only the ring on the water.'},
 hare:{name:'Snowshoe hare',n:[1,2],shy:9,note:'Holds perfectly still and trusts that you are stupid. It works more often than it should.'},
 raccoon:{name:'Raccoon',n:[1,2],shy:7,night:true,note:'Washes everything it steals. Has been seen to wash soap.'},
 porcupine:{name:'Porcupine',n:[1,1],shy:0,note:'Walks as if it had never once needed to hurry. It never once has.'},
 sheep:{name:'Sheep',n:[5,8],shy:4,note:'They were on that hill yesterday too. They are of the opinion that you are the one who keeps turning up.'}
}
const cell=560,caches=new WeakMap()
const roll=(i,j,k)=>{let h=Math.imul(i*73856093^j*19349663^k*83492791,2654435761);h^=h>>>15;h=Math.imul(h,2246822519);return ((h^h>>>13)>>>0)/4294967296}
// Ground each of them will stand on.
const fits={
 moose:h=>h>-.95&&h<3.2,bear:h=>h>.7,deer:h=>h>1.2,fox:h=>h>.8,wolf:h=>h>1.6,skunk:h=>h>.55&&h<9,beaver:h=>h<-.55,loon:h=>h<-1.6,
 heron:h=>h>-.4&&h<-.08,eagle:h=>h>1,otter:h=>h<-.5,turtle:h=>h>.02&&h<.6,hare:h=>h>.9,raccoon:h=>h>.12&&h<6,porcupine:h=>h>.9,sheep:h=>h>.52
}
const starts={
 moose:(h,near)=>h>-.5&&h<1.4&&near.wet&&near.dry,bear:(h,near)=>h>1.2&&near.wet,deer:(h,near)=>h>1.2&&near.wet,fox:(h,near)=>h>1&&near.wet,wolf:h=>h>4,skunk:(h,near)=>h>.8&&h<5&&near.wet,
 beaver:(h,near)=>h<-.7&&h>-3.4&&near.dry,loon:h=>h<-2.6,
 heron:(h,near)=>h>-.32&&h<-.14&&near.dry,eagle:(h,near)=>h>1.2&&h<9&&near.wet,otter:(h,near)=>h<-.7&&h>-3&&near.dry,turtle:(h,near)=>h>.06&&h<.4&&near.wet,hare:h=>h>1.4,raccoon:(h,near)=>h>.2&&h<2.5&&near.wet,porcupine:h=>h>1.6
}
const share=[['loon',.17],['moose',.2],['bear',.08],['deer',.13],['fox',.15],['beaver',.14],['skunk',.08],['wolf',.05]]
// The smaller company, and the birds. Two more to every stretch of the shore.
const small=[['heron',.24],['turtle',.18],['hare',.14],['otter',.13],['eagle',.1],['raccoon',.11],['porcupine',.1]]
const reach={moose:16,bear:60,deer:60,heron:14,turtle:7,eagle:48,otter:34,raccoon:26},anywhere=new Set(['loon','wolf','hare','porcupine'])
// The four original draws in a square are never re-rolled. Settled
// country has a separate set of addresses and its own shorter walks.
const local=new Map()
export const pools={}
for(const [port,list] of Object.entries(banks)){
 for(const [kind,x,z] of list){
  if(kind==='ducks'){pools[port]={x,z};continue}
  const key=floor(x/cell)+','+floor(z/cell)
  if(!local.has(key))local.set(key,[])
  local.get(key).push({kind,x,z,label:port+'.'+kind+'.'+(x*100|0)})
 }
}
function neighbours(chart,i,j,out){
 const key=i+','+j
 function add(kind,x,z,label){
  const seed=roll(Math.round(x*100),Math.round(z*100),91)
  const [lo,hi]=creatures[kind].n
  out.push({id:i+'.'+j+'.'+label,kind,x,z,n:lo+floor((hi-lo+1)*seed),seed,local:true})
 }
 for(const h of local.get(key)||[])add(h.kind,h.x,h.z,h.label)
 // Farm yards are 33 m from a concession road. Keep the flock by the
 // rail on the barn side, clear of the road and the farmer's yard.
 if(!chart.country)return
 for(let u=floor(i*cell/wide)-1;u<=floor((i+1)*cell/wide)+1;u++)for(let v=floor(j*cell/deep);v<=floor((j+1)*cell/deep);v++){
  if(roll(u,v,229)>.34)continue
  const home=homeAt(chart,u,v)
  if(!home)continue
  const {x,z}=home.at(43*home.m,-8)
  if(floor(x/cell)!==i||floor(z/cell)!==j||lotEdge(x,z)<12||siteCleared(x,z,18))continue
  if([[0,0],[-12,0],[12,0],[0,-12],[0,12]].every(([a,b])=>chart.height(x+a,z+b)>1))add('sheep',x,z,'farm.'+u+'.'+v)
 }
}
export const roomForAnimal=(builds,x,z)=>!builds?.some(b=>{
 if(abs(x-b.x)>14+(b.jetty||0)+(b.stage?40:0)||abs(z-b.z)>14+(b.jetty||0)+(b.stage?40:0))return false
 return inside(b,{x,z},.98)||overBoards(b,x,z)
})
export function habitat(chart,h,x,z){
 if(!fits[h.kind](chart.height(x,z)))return false
 const c=chart.source||chart
 if(reserved(c,x,z,.65)||yardAt(c,x,z,1))return false
 if(h.kind==='sheep'&&h.id.includes('.farm.')&&(roadGap(z)<8||lotEdge(x,z)<3))return false
 return true
}
function settle(chart,i,j){
 const out=[]
 for(let slot=0;slot<4;slot++){
  let u=roll(i,j,slot*31+1),kind
  for(const [k,p] of slot<2?share:small){if(u<p){kind=k;break}u-=p}
  if(!kind||!creatures[kind])continue
  for(let t=0;t<(anywhere.has(kind)?8:slot<2?34:90);t++){
   const x=(i+roll(i,j,slot*31+t*7+3))*cell,z=(j+roll(i,j,slot*31+t*7+4))*cell,h=chart.height(x,z)
   const near={wet:false,dry:false}
   const R=reach[kind]||40
   if(!anywhere.has(kind))for(let a=0;a<8;a++){const q=chart.height(x+R*sin(a*tau/8),z+R*cos(a*tau/8));if(q<-.2)near.wet=true;if(q>.2)near.dry=true}
   if(!starts[kind](h,near)||siteCleared(x,z,24)||chart.ports.some(p=>hypot(p.x-x,p.z-z)<(kind==='turtle'||kind==='heron'?230:330))||marches.some(c=>hypot(c.x-x,c.z-z)<70))continue
   const [lo,hi]=creatures[kind].n,n=lo+floor(roll(i,j,slot*31+5)*(hi-lo+1))
   out.push({id:i+'.'+j+'.'+slot,kind,n,x,z,seed:roll(i,j,slot*31+6)});break
  }
 }
 neighbours(chart,i,j,out)
 return out
}
export function herds(chart,x,z,radius){
 chart=chart.source||chart
 let cache=caches.get(chart)
 if(!cache)caches.set(chart,cache=new Map())
 const list=[]
 for(let i=floor((x-radius)/cell);i<=floor((x+radius)/cell);i++)for(let j=floor((z-radius)/cell);j<=floor((z+radius)/cell);j++){
  const key=i+','+j
  let a=cache.get(key)
  if(!a){if(cache.size>900)cache.clear();cache.set(key,a=settle(chart,i,j))}
  for(const h of a)if(hypot(h.x-x,h.z-z)<radius)list.push(h)
 }
 return list
}
export function herdById(chart,id){
 const [i,j]=String(id).split('.').map(Number)
 if(!Number.isInteger(i)||!Number.isInteger(j)||abs(i)>200||abs(j)>200)return
 return herds(chart,(i+.5)*cell,(j+.5)*cell,cell*.71).find(h=>h.id===id)
}
// Some of them like to stay where they are.
const patient={heron:3.4,turtle:9,sheep:1.8,otter:.5,hare:1.3}
// A round of a few stops, walked over and over with a rest at each.
const pace={moose:1.2,bear:.95,deer:1.1,fox:1.1,wolf:1.5,skunk:.46,beaver:.8,loon:.55,heron:.28,eagle:1,otter:1.1,turtle:.09,hare:1.3,raccoon:.7,porcupine:.36,sheep:.5},range={moose:34,bear:46,deer:42,fox:40,wolf:70,skunk:22,beaver:40,loon:60,heron:13,eagle:20,otter:34,turtle:3,hare:26,raccoon:24,porcupine:22,sheep:20}
const short={otter:8,beaver:5,sheep:6,hare:8,deer:10,fox:14,heron:5,turtle:2,loon:8,raccoon:9}
function round(chart,h){
 if(h.route)return h.route
 const stops=[[h.x,h.z]],r=h.local?short[h.kind]:range[h.kind],gap=min(5,r*.3)
 const clear=(a,b)=>{for(let k=1;k<=8;k++){const x=a[0]+(b[0]-a[0])*k/8,z=a[1]+(b[1]-a[1])*k/8;if(!habitat(chart,h,x,z))return false}return true}
 for(let k=1,t=0;k<7&&t<40;t++){
  const a=(h.seed*7+t*.618+k*.21)*tau,d=r*(.35+.65*((h.seed*97+t*.317)%1)),p=[h.x+d*sin(a),h.z+d*cos(a)]
  if(clear(stops.at(-1),p)&&hypot(p[0]-stops.at(-1)[0],p[1]-stops.at(-1)[1])>gap){stops.push(p);k++}
 }
 // Home again only if the way is clear; otherwise back along the same trail.
 const loop=stops.length>2&&clear(stops.at(-1),stops[0])?stops:[...stops,...stops.slice(1,-1).reverse()]
 const legs=[];let t=0
 for(let k=0;k<loop.length;k++){
  const a=loop[k],b=loop[(k+1)%loop.length],d=hypot(b[0]-a[0],b[1]-a[1]),rest=(6+16*((h.seed*31+k*.37)%1))*(patient[h.kind]||1),go=d/pace[h.kind]
  legs.push({a,b,t,rest,go,yaw:atan2(b[0]-a[0],a[1]-b[1]),k});t+=rest+go
 }
 // Keep the formation on the bank, even on a narrow spit. Calculate
 // an offset once per animal, not again each time somebody sees it.
 const offsets=[[0,0]]
 for(let k=1;k<h.n;k++){
  const radius=(apart[h.kind]||2.6)*(1+.4*k)
  let offset=[0,0],space=0
  for(let t=0;t<18;t++){
   const a=k*2.4+h.seed*6+t*2.39996,d=radius*(1-.048*t),dx=d*sin(a),dz=d*cos(a)
   const gap=min(...offsets.map(([x,z])=>hypot(x-dx,z-dz)))
   if(gap<=space||!legs.every(({a,b})=>clear([a[0]+dx,a[1]+dz],[b[0]+dx,b[1]+dz])))continue
   offset=[dx,dz];space=gap
   if(space>=min(radius,1.6))break
  }
  offsets.push(offset)
 }
 return h.route={legs,total:t||1,offsets}
}
const apart={deer:3.6,turtle:.62,otter:1.5,hare:2,raccoon:1.1,sheep:1.9}
// Member k of a herd at a time: where it is, which way it faces, how fast it goes.
export function roam(chart,h,k,time){
 const {legs,total,offsets}=round(chart.source||chart,h),file=h.kind==='skunk'
 const t=((time+h.seed*900-k*(file?1.25:2.6))%total+total)%total
 let leg=legs[0];for(const l of legs)if(l.t<=t)leg=l
 const u=t-leg.t-leg.rest,going=u>0&&leg.go>0,f=going?min(1,u/leg.go):0,s=f*f*(3-2*f)*.35+f*.65
 let x=leg.a[0]+(leg.b[0]-leg.a[0])*s,z=leg.a[1]+(leg.b[1]-leg.a[1])*s
 const prev=legs[(leg.k+legs.length-1)%legs.length],turn=going?1:min(1,max(0,(t-leg.t-leg.rest*.7)/(leg.rest*.3||1)))
 let yaw=prev.yaw+atan2(sin(leg.yaw-prev.yaw),cos(leg.yaw-prev.yaw))*turn*turn*(3-2*turn)
 if(k&&file){
  // Leave room nose to tail during a stop as well as on the move.
  const back=.83*k
  x-=sin(yaw)*back;z+=cos(yaw)*back
 }else if(k){x+=offsets[k][0];z+=offsets[k][1];yaw+=.5*sin(k*5+h.seed*9)*(going?.2:1)}
 return {x,z,yaw,speed:going?pace[h.kind]*(.65+2.1*f*(1-f)):0,rest:going?0:min(1,(t-leg.t)/3)*min(1,(leg.rest-(t-leg.t))/2)}
}
const late=new Set(['wolf','raccoon']),always=new Set(['loon','beaver','skunk','moose','fox','otter','heron','eagle'])
const away=new Set(['loon','heron','turtle'])
export const awake=(kind,night,w)=>!(away.has(kind)&&southForWinter(w))&&(late.has(kind)?night:always.has(kind)||!night)
