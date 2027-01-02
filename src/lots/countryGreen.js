// The parish green is the open side of the chapel walk. Keep the lane
// from the nave to the road, and never move a footprint to fit a green.
import {lotWorld,lotLocal,lotBase} from '../../shared/lotPlan.js'
import {freeBank,inCroft} from '../../shared/countryFields.js'
import {lotsNear,lotExcluded,wardAt} from '../../shared/lots.js'
import {track} from '../../shared/roads.js'
import {nearbyGrove} from '../../shared/grove.js'
import {profile} from './kits/profile.js'
import {oak,honey,iron,brass,sides} from '../portsMason.js'
import {roof} from '../portsStreet.js'
import {plant} from '../portsGreens.js'
import {anvil} from '../settle/remains.js'
import {turns,hang} from '../cordage.js'
const {hypot,abs,cos,sin,PI,min,atan2}=Math
const gap=(p,q)=>hypot(p.x-q.x,p.z-q.z)
const foot=(chart,l,u,v)=>{
 const {x,z}=lotWorld(l,u,v)
 return {x,z,y:chart.height(x,z),yaw:l.yaw}
}

function clear(land,p,r){
 const {x,z,y}=p
 if(y<.44||track(x,z,r+.55)||!freeBank(land,x,z,r,lotExcluded)||inCroft(land,x,z,r))return false
 if(wardAt(x,z)?.tier>=2||land.country.nearWater(x,z)<r+1)return false
 for(const f of sides)if(abs(land.height(x+r*f,z)-y)>.13*r+.08||abs(land.height(x,z+r*f)-y)>.13*r+.08)return false
 return !nearbyGrove(land,x,z,r+2).some(n=>gap(n,p)<r+n.radius)
}

export function* green(chart,l,put,worn){
 const land=chart.source||chart
 const sp=profile(l)
 const ridge=sp.pair?l.w/4:sp.peak
 const at=lotWorld(l,sp.front?ridge:0,sp.front?0:-ridge)
 put('belfry',{...at,yaw:l.yaw,y:lotBase(land,l)+sp.ridge},min(1,l.w/6))
 const smith=lotsNear(l.x,l.z,150).filter(q=>q.tier<2&&q.kind==='smithy').sort((a,b)=>gap(a,l)-gap(b,l))[0]
 const side=smith&&lotLocal(l,smith.x,smith.z).x<0?-1:1
 const front=l.d/2,door=lotWorld(l,0,front+.85)
 let p
 // A deep common has a seat in the shade and room for shoeing. In a
 // tight block reduce the planting to the apron of the pump itself.
 search:for(const r of [5.6,3.75,1.6]){
  for(const v of [min(l.set*.48,15),l.set-11,5,0,-5,l.set+11]){
   for(const u of [r+2.3,r+l.w/2+2.3,r+l.w/2+9])for(const f of [side,-side]){
    const q=foot(chart,l,u*f,front+v)
    if(gap(q,l)>68||!clear(land,q,r))continue
    if(abs(land.height(q.x+1,q.z)-q.y)>.16||abs(land.height(q.x-1,q.z)-q.y)>.16)continue
    p=q;break search
   }
   yield
  }
 }
 if(!p)return
 put('pump',p)
 worn.spots.push({...p,r:1.24})
 const line=(a,b,width=.48)=>worn.lines.push({a,b,width,wear:.88})
 line(p,door);line(p,l.road,.68)
 if(smith&&gap(smith,p)<63)line(p,smith.road)
 const seats=[]
 for(const f of sides){
  for(const d of [5,7,4]){
   const q=foot(chart,p,d*f,-1.8)
   if(!clear(land,q,1.67))continue
   q.yaw=atan2(p.x-q.x,p.z-q.z)
   const tree=foot(chart,q,0,-1.34)
   if(!clear(land,tree,1.42))continue
   put('settle',q);put('posies',q)
   put('shade',tree,1.42)
   seats.push(q)
   break
  }
  yield
 }
 // The staffed smithy keeps its own sign and counter. Small hamlets
 // between smiths have an open shoeing hearth for the travelling smith.
 const avoid=[p,...seats]
 if(smith&&gap(smith,p)<65){
  if(yield* forge(chart,smith,put,worn,avoid,p))return
 }
 yield* forge(chart,p,put,worn,avoid,p)
}

function* forge(chart,l,put,worn,avoid,centre){
 const land=chart.source||chart
 const side=lotLocal(l,centre.x,centre.z).x<0?-1:1
 for(const d of [0,5,11,18]){
  for(const v of [3,7,0,-4,-9,12,18,-15]){
   for(const f of [side,-side]){
    const p=foot(chart,l,f*((l.w||9)/2+3.5+d),v+(l.d||0)/2)
    if(avoid.some(a=>gap(a,p)<4.7)||!clear(land,p,2.6))continue
    if(!l.kind)p.yaw=atan2(centre.x-p.x,centre.z-p.z)
    put('hearth',p)
    worn.spots.push({...p,r:2.5})
    worn.lines.push({a:p,b:l.road||centre,width:.53,wear:.79})
    return true
   }
   yield
  }
 }
}

export function pump(m){
 const green=0x2a514a
 for(let i=0;i<10;i++){
  const a=i*PI/5
  m.facets('dressed',i%2?0x948575:0x867a6e,.93*sin(a),-.29,.93*cos(a),.38,.35,.339,6)
 }
 m.facets('dressed',0xafa08d,0,-.32,0,1,.47,.98,10)
 m.facets('plain',green,0,.14,-.36,.246,.32,.169,10)
 m.round('plain',green,0,.44,-.36,.153,1.16,.126,12)
 for(const y of [.22,.47,1.15,1.5])m.round('brass',brass,0,y,-.36,.181,.051,.18,12)
 m.facets('plain',green,0,1.57,-.36,.213,.26,.056,10)
 m.tube('brass',brass,[[0,1.11,-.32],[0,1.14,.16],[0,1.05,.33],[0,.97,.33]],.066,9)
 m.tube('plain',iron,[[.11,1.45,-.36],[.42,1.55,-.36],[.78,1.25,-.36],[1.06,1.24,-.36]],.045,8)
 m.beam('oak',honey,[.86,1.24,-.36],[1.17,1.24,-.36],.116)
 m.round('oak',oak,0,.15,.37,.265,.42,.314,12)
 for(const y of [.2,.49])m.round('plain',iron,0,y,.37,.27+.12*(y-.15),.047,.28+.12*(y-.15),12)
 m.round('spring',0x6a9790,0,.573,.37,.291,.008,.29,12)
 m.tube('spring',0xadd3c7,[[0,.98,.33],[0,.58,.37]],.015,6)
 m.cord(hang([-.31,.53,.37],[.31,.53,.37],.29),.017)
}

export function belfry(m){
 m.box('oak',oak,0,-2.38,0,1.76,2.65,1.76)
 for(const f of sides){
  const q=m.at(0,0,0,f<0?PI/2:0)
  for(const t of sides){
   q.box('oak',honey,0,.12,t*.89,2.05,.24,.21)
   q.box('oak',oak,0,1.92,t*.89,2.14,.18,.19)
   q.box('oak',oak,.89*t,.14,.89,.18,1.91,.18)
   q.beam('oak',honey,[t*.86,1.33,.89],[t*.3,1.95,.89],.12)
  }
 }
 m.beam('oak',oak,[-.96,1.75,0],[.96,1.75,0],.21)
 for(const [y,r,h,t] of [[.56,.53,.14,.39],[.7,.39,.69,.25],[1.39,.25,.22,.077]])m.round('brass',brass,0,y,0,r,h,t,12)
 m.round('plain',iron,0,.38,0,.089,.19,.074,8)
 m.facets('slate',0x485553,0,2.06,0,1.62,.78,.95,8)
 m.facets('slate',0x43504d,0,2.84,0,.95,2.06,.05,8)
 m.round('brass',brass,0,4.82,0,.048,.98,.042,8)
 m.facets('brass',brass,0,5,0,.19,.26,.06,8)
 m.beam('brass',brass,[-.52,5.47,0],[.56,5.47,0],.045)
 m.box('brass',brass,-.42,5.34,0,.33,.28,.035)
}

export function settle(m){
 for(const f of sides){
  m.box('oak',oak,f*.96,-.34,0,.184,.81,.54)
  m.box('oak',oak,f*.96,.36,-.22,.096,.65,.1)
 }
 for(const z of [-.145,.145])m.box('oak',honey,0,.44,z,2.52,.084,.27)
 for(const y of [.66,.86])m.box('oak',honey,0,y,-.22,2.42,.175,.08)
}
export function posies(m){
 for(let i=0;i<24;i++)plant(m,[0,1,4,10][i%4],1.36*cos(i*2.4),-.1,.3*sin(i*4)-.58,.47+.14*sin(i),.54,i)
}
export function hearth(m){
 roof(m,2.44,3.03,2.52,.96,0x67514a)
 for(const f of sides){
  for(const s of sides)m.box('oak',oak,1.46*f,-.5,1.2*s,.17,3.01,.17)
  m.box('oak',honey,0,2.27,1.2*f,3.23,.18,.17)
  m.box('oak',oak,1.46*f,2.31,0,.15,.13,3.29)
 }
 m.box('stone',0x775e4e,0,-.36,-.77,2.14,1.23,1.02)
 m.box('stone',0x69554c,0,.86,-1.13,.94,3.45,.61)
 m.box('stone',0x503c36,0,4.22,-1.13,1.14,.19,.84)
 m.box('plain',0x251f1b,0,.87,-.72,1.62,.05,.64)
 for(let j=0;j<14;j++)m.facets('plain',j%3?0x362921:0xb64e23,.44*sin(j*2.4),.9,-.57+.135*cos(j),.14,.076,.054,6)
 anvil(m.at(-.58,0,.67,.3))
 m.round('oak',oak,.99,-.22,.29,.34,.93,.45,9)
 m.round('spring',0x556959,.99,.71,.29,.414,.02,.41,9)
 for(const y of [.2,.6])m.round('plain',iron,.99,y,.29,.394+y*.1,.051,.4+y*.1,9)
 for(let i=0;i<6;i++)m.beam('plain',iron,[.9,.05,-.87+i*.09],[1.48,1.51+i*.07,-.87+i*.09],.027)
 m.cord(turns(.88,.96,-.67,.15,.02,4),.02)
}
