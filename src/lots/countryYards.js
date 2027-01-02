// Fit the furnishings of the older farms into the space left by the
// surveyed doors and fields. The middle must take a loaded wagon.
import {lotExcluded,lotsNear,lotAt} from '../../shared/lots.js'
import {lotLocal,lotWorld} from '../../shared/lotPlan.js'
import {freeBank,inCroft} from '../../shared/countryFields.js'
import {nearbyGrove} from '../../shared/grove.js'
import {track} from '../../shared/roads.js'
import {Mason,sides,oak} from '../portsMason.js'
import {plant} from '../portsGreens.js'
import {well,singles,fork} from '../farmYard.js'
import {makeHens} from '../farmHens.js'
import {wearCroft} from '../trodden.js'
import {hash} from '../timbers.js'
const {hypot,abs,cos,sin,min,max,PI}=Math
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)

export function* arrange(chart,l){
 const land=chart.source||chart
 const at=(u,v)=>{
  const p=lotWorld(l,u,v)
  return {...p,u,v,y:chart.height(p.x,p.z),yaw:l.yaw}
 }
 const e=l.d/2,deep=l.set,places=[],door=at(0,e+.48),lines=[],spots=[]
 const close=lotsNear(l.x,l.z,70)
 const barns=close.filter(q=>q.kind==='barn'&&!q.tier).sort((a,b)=>gap(l,a)-gap(l,b))
 const clear=(p,r)=>{
  const {x,z,y}=p
  if(!freeBank(land,x,z,r,lotExcluded)||inCroft(land,x,z,r+.55)||track(x,z,r+1.2))return false
  if(y<.55||land.country.nearWater(x,z)<r+1||nearbyGrove(land,x,z,r+2).some(q=>gap(q,p)<r+q.radius))return false
  if(places.some(q=>gap(q,p)<r+q.r+.45))return false
  for(const f of sides)if(abs(chart.height(x+r*f,z)-y)>.26||abs(chart.height(x,z+r*f)-y)>.26)return false
  return true
 }
 function seat(kind,r,choices){
  for(const [u,v] of choices)for(const f of sides){
   if(v+r>deep-.85)continue
   const p=at(u*f,e+v)
   if(!clear(p,r))continue
   Object.assign(p,{kind,r})
   places.push(p)
   return p
  }
 }
 const well=seat('well',1.56,[[4.7,6.7],[5,9],[6,4],[8,8],[4,12]])
 yield
 seat('woodpile',1.26,[[-l.w/2-1.86,-1],[-l.w/2-2.1,1.7],[4.8,4.7],[6,13]])
 seat('cart',2.45,[[-7,10],[-7,13],[8,17],[-5,16],[-10,12]])
 yield
 seat('garden',3.36,[[-13.5,10.5],[-13,15.3],[10,17],[14,20],[8,22]])
 seat('midden',1.68,[[7,19.5],[6.5,15],[13,19],[10,13]])
 yield
 for(const f of sides)seat('shade',2.28,[[f*14,18],[f*10,22],[f*13,24],[f*7,25]])
 for(const k of [1,-1,1])seat('hen',.49,[[k*3.1,6.3],[k*3.5,8],[k*4,10],[k*5,11]])
 yield
 // Wear the paired ruts into the actual terrain. A cross-track turns
 // onto the barn's own lane beyond the steps, never through its walls.
 const path=(a,b,width,wear)=>{
  const n=Math.ceil(gap(a,b))
  for(let i=0;i<=n;i+=2){
   const t=i/(n||1),x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
   if(lotExcluded(x,z,1)||land.country.nearWater(x,z)<1||inCroft(land,x,z,.5))return
   if(i>1&&i<n-1&&lotAt(x,z,.4))return
  }
  lines.push({a,b,width,wear})
 }
 function lane(q){
  const point=(u,v)=>lotWorld(q,u,q.d/2+v)
  for(const f of sides)path(point(f*.81,1),point(f*.81,q.set),.25,.96)
  const end=point(0,min(q.set,2.6))
  spots.push({...end,r:2.17})
  return end
 }
 lane(l)
 spots.push({...door,r:1.52})
 if(well){
  path(at(0,well.v-1.4),well,.32,.9)
  spots.push({...well,r:1.48})
 }
 for(const p of places)if(p.kind==='cart'||p.kind==='garden')path(at(0,p.v),p,.39,.82)
 for(const b of barns.slice(0,2)){
  const to=lane(b),{z}=lotLocal(l,to.x,to.z)
  const join=at(0,min(e+deep,max(e+2,z)))
  path(join,to,.61,.86)
  yield
 }
 return {id:l.id,lot:l,places,lines,spots,at}
}

function garden(m,floor){
 for(const f of sides)for(const z of [-1.75,0,1.75]){
  m.round('oak',oak,f*2.4,floor(f*2.4,z)-.24,z,.049,.98,.037,6)
 }
 for(const f of sides)for(const y of [.19,.51]){
  m.beam('oak',oak,[-2.4,y+floor(-2.4,f*1.75),f*1.75],[2.4,y+floor(2.4,f*1.75),f*1.75],.067)
  m.beam('oak',oak,[f*2.4,y+floor(f*2.4,-1.75),-1.75],[f*2.4,y+floor(f*2.4,1.75),1.75],.067)
 }
 for(let j=0;j<4;j++)for(let i=0;i<8;i++){
  const x=(i-3.5)*.56,z=(j-1.5)*.77,y=floor(x,z)
  m.box('plain',0x533420,x,y-.06,z,.59,.23,.58)
  m.put(['cabbage','carrots','potato','pumpkin'][j],x,y+.07,z,hash(i,j)*6.28,.78+.26*hash(j,i))
 }
 for(let i=0;i<12;i++){
  const x=2.12-i*.39
  plant(m,[0,9,2][i%3],x,floor(x,1.86),1.86,.53+.3*hash(i,8),.45,i)
 }
}
function midden(m){
 for(let i=0;i<3;i++){
  const q=m.at(0,0,0,i*PI/2)
  for(let k=0;k<4;k++)q.box('oak',0x755137,0,k*.17,.88,1.82,.15,.085)
  q.box('oak',oak,.83,.26,.8,.12,1.01,.12)
 }
 for(let i=0;i<30;i++){
  const x=hash(i,2)*1.3-.65,z=hash(i,1)*1.3-.65
  m.facets('plain',i%2?0x5d4028:0x483425,x,-.17,z,.33,.72-.24*hypot(x,z)+hash(i,3)*.22,.1,6)
 }
 fork(m,.81,.03,-.25)
}
function* drawYard(yard,chart,palette,month){
 const b=new Mason()
 for(const p of yard.places){
  const m=b.at(p.x,p.y,p.z,p.yaw)
  switch(p.kind){
   case 'well':well(m);m.put('bucket',.97,0,.7,.47);break
   case 'woodpile':m.put('woodpile',0,0,0,PI/2,1.16);m.put('stump',.22,0,1);break
   case 'cart':singles.wagon(m);break
   case 'midden':midden(m);break
   case 'garden':if(month>=4&&month<=10)garden(m,(x,z)=>{
    const [X,,Z]=m.point(x,0,z)
    return chart.height(X,Z)-p.y
   })
  }
  yield
 }
 return b.finish(palette)
}

// Keep the nearest yard alive while the traveller is walking about it.
export function farmScene(root,chart){
 let focus,task,body,hens,season
 function release(){
  hens?.dispose();hens=null
  if(body){
   for(const o of body.children)if(o.release)o.release();else o.geometry?.dispose()
   body.removeFromParent();body=null
  }
  task=null;focus=null
 }
 function visit(yards,eye,g,dt,palette,month){
  let best,d=96
  let bank
  for(const y of yards){
   if(y.id==='bank'){bank=y;continue}
   const r=gap(y.lot,eye)
   if(r<d){best=y;d=r}
  }
  wearCroft(best||bank)
  const stage=month>=4&&month<=10
  if(best!==focus||stage!==season){
   release();focus=best;season=stage
   if(best)task=drawYard(best,chart,palette,month)
  }
  if(task){
   const to=performance.now()+.48
   do{
    const q=task.next()
    if(q.done){
     body=q.value;root.add(body);task=null
     break
    }
   }while(performance.now()<to)
  }
  if(best&&d<54&&g.players&&!hens&&typeof document!=='undefined'){
   const l=best.lot
   hens=makeHens(root,chart.source||chart,g,{...l,c:cos(l.yaw),s:sin(l.yaw),m:1,at:best.at,parts:{house:l,...best.places.filter(p=>p.kind!=='hen').map(p=>({...p,w:p.r*2,d:p.r*2}))}})
   for(const p of best.places)if(p.kind==='hen')hens.add(p.u,p.v)
  }
  if(hens)hens.update(dt,g.w.time,d)
 }
 return {visit,dispose(){release();wearCroft(null)}}
}
