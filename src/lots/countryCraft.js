import {pump,belfry,settle,posies,hearth} from './countryGreen.js'
// The clay plain's split rails and sheaves, the dairy's apple standard,
// a carter's mile stone and two sorts of waterside machinery.
import {fruitTree} from './countryTrees.js'
import {Mason,oak,brass,iron,honey,tau,sides} from '../portsMason.js'
import {apple} from '../wonders/woodland.js'
import {shapes,singles,wagon} from '../farmYard.js'
import {sailFrame} from '../portsCivic.js'
import {ferryStage,ferryRoof,millRace,froth,flour,runningWheel,ferryMark,aleStake} from './countryBanks.js'
import {hash} from '../timbers.js'

const {sin,cos,PI}=Math
const parts=m=>Object.entries(m.batches).map(([name,b])=>[name,b.geometry()])

// Crown and fruit are separate instances. Change the season without
// re-cutting the tree, or building fruit for each tree in the row.
// A walker can move on before the tree is cut, and the work starts again.
// Nothing is handed over until every part is there.
function* standard(models){
 const trunk=new Mason(),layers=[],ready=new Map()
 apple(trunk,false,{part(draw){const m=new Mason();draw(m);layers.push(parts(m));return m}})
 ready.set('trunk',[['appleBark',fruitTree(false)]])
 for(const [i,k] of ['leaves','flowers','fruit'].entries())ready.set(k,layers[i])
 yield
 ready.set('trunkFar',[['appleBark',fruitTree(true)]])
 for(const k of ['leaves','flowers']){
  const m=new Mason()
  for(let i=0;i<16;i++){
   const a=2.4*i,r=2.5-i*.105,y=2.45+i*.125+.3*sin(i)
   const q=m.at(.57+r*cos(a),y,r*sin(a),a)
   for(let j=0;j<5;j++){
    const u=sin(1.257*j),v=cos(1.257*j)
    q.spray(k==='leaves'?12:13,[-.7*u,-.35,-.7*v],[1.36*u,.82,1.36*v],[v*1.94,.22,-u*1.94],[u,.78,v],{steps:1,shade:k==='leaves'?.94:1.2})
   }
  }
  ready.set(k+'Far',parts(m))
  yield
 }
 for(const [k,v] of ready)models.set(k,v)
}

function oats(m,far){
 // Three metres square. A few loose ears lean over the standing crop.
 const n=far?7:16
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const a=i*2.4+j,h=.76+.24*hash(i,j+3),u=sin(a),v=cos(a)
  const x=3*((i+.5)/n-.5)+.05*u,z=3*((j+.5)/n-.5)+.045*v
  const w=far?.27:.108,t=far?.06:.03,col=[0xd3ad52,0xbba145,0xe2bc60,0xd0af48][(i+3*j)%4]
  const p=(X,Y,Z,s)=>m.vertex('straw',col,[X,Y,Z],[u*.4,.85,v*.4],X,Y,s)
  const left=p(x-w*v,-.22,z+w*u,.33),right=p(x+w*v,-.22,z-w*u,.38)
  const l=p(x+.12-t*v,h-.09,z+t*u,.91),r=p(x+.12+t*v,h-.09,z-t*u,1.14)
  const tip=p(x+.16+.06*u,h+.09,z+.05*v,1.24)
  m.link('straw',left,right,r,left,r,l,l,r,tip)
 }
}

function gate(m){
 for(const f of sides){
  m.round('oak',oak,f*1.39,-.42,0,.13,2.01,.113,8)
  m.round('oak',honey,f*1.39,1.59,0,.115,.078,.035,8)
  for(const y of [.34,1.13])m.round('plain',iron,f*1.39,y,0,.14,.068,.14,8)
 }
 // Both leaves stand open towards the cart coming up the lane.
 for(const f of sides){
  const a=m.at(f*1.39,0,-.1,-f*1.23)
  for(const y of [.28,.62,.94,1.18])a.box('oak',y<.8?honey:oak,-f*.68,y,0,1.34,.096,.055)
  for(const x of [.08,1.24])a.box('oak',oak,-f*x,.78,.06,.103,1.22,.07)
  a.beam('oak',honey,[-f*.12,.26,-.06],[-f*1.23,1.24,-.06],.082)
 }
}
function keeper(m){
 // A rack for the spare pike poles, a sounding line and the gate bell.
 for(const f of sides)m.round('oak',oak,f*.62,-.46,0,.098,2.57,.074,7)
 m.box('oak',honey,0,1.91,0,1.67,.14,.18)
 m.box('oak',oak,0,.83,0,1.55,.12,.16)
 for(let i=0;i<3;i++){
  const x=.13+i*.16,h=2.63+.18*sin(i*4)
  m.beam('oak',honey,[x-.15,0,.14],[x,h,.14],.054)
  m.round('plain',iron,x,h-.07,.14,.043,.24,.004,7)
  m.tube('plain',iron,[[x,h-.03,.14],[x,h-.08,.26],[x,h-.17,.27]],.018,5)
 }
 bell(m.at(-.31,1.82,.02))
 for(let j=0;j<4;j++)m.cord(Array.from({length:19},(_,i)=>[.66+.2*sin(tau*i/18),1.43+.34*cos(tau*i/18),.11+j*.03]),.017)
}

function bell(m){
 m.round('brass',iron,0,-.12,0,.034,.15)
 m.round('brass',brass,0,-.36,0,.154,.25,.079)
 m.round('brass',brass,0,-.44,0,.208,.09,.151)
 m.round('brass',0x513317,0,-.48,0,.046,.09)
 m.cord([[0,-.48,0],[-.05,-.73,.07],[-.03,-1.09,.085]],.013)
}

// A haul-out of logs bedded on the bank, not a pier across the channel.
function landing(m){
 for(const f of sides){
  const x=f*1.11
  m.round('oak',oak,x,-1.35,0,.132,f>0?3.97:2.28,.112,8)
  m.round('oak',honey,x,f>0?2.62:.93,0,.112,.025,.11,8)
  for(let j=0;j<4;j++)m.round('plain',0xbda67c,x,.52+.037*j,0,.142,.033,.142,9)
 }
 m.beam('oak',honey,[.13,2.43,0],[1.38,2.43,0],.13)
 m.beam('oak',oak,[.66,2.38,0],[1.11,1.93,0],.09)
 bell(m.at(.4,2.37,0))
 m.cord([[-1.1,.62,0],[-1.32,.38,.35],[-1.42,.18,1.22],[-1.49,-.24,2.53]],.03)
 for(let i=0;i<5;i++){
  const z=i*.33
  m.beam('oak',i%2?0x765236:0x8e7157,[-.86,.055-.18*z,z],[.83+.06*sin(i),.055-.18*z,z],.19,.21)
 }
}
function axle(m){
 for(const f of sides){
  const x=f*.84
  for(const g of sides){
   m.round('oak',oak,x,-3.6,g*.56,.12,3.63,.11,7)
   m.beam('oak',honey,[x,-1.58,g*.58],[x,-.22,-g*.58],.12)
  }
  m.box('oak',oak,x,-.14,0,.34,.22,1.8)
  m.box('plain',iron,x,.04,0,.25,.23,.36)
 }
}

export function* model(name,models){
 if(models.has(name))return
 if(['snake','cock','stook'].includes(name.replace('Far',''))){
  const k=name.replace('Far',''),levels=shapes(k)
  models.set(k,levels[0]);models.set(k+'Far',levels[1])
  for(const [,geometry] of levels[2])geometry.dispose()
  return
 }
 const m=new Mason()
 switch(name){
  case 'trunk':case 'trunkFar':yield* standard(models);return
  case 'oats':case 'oatsFar':oats(m,name==='oatsFar');break
  case 'gate':gate(m);break
  case 'keeper':keeper(m);break
  case 'pump':pump(m);break
  case 'belfry':belfry(m);break
  case 'settle':settle(m);break
  case 'posies':posies(m);break
  case 'hearth':hearth(m);break
  case 'stage':ferryStage(m);bell(m.at(.43,2.4,1.45));break
  case 'shelter':ferryRoof(m);break
  case 'landing':landing(m);ferryMark(m);break
  case 'inn':aleStake(m);break
  case 'axle':axle(m);break
  case 'race':millRace(m);break
  case 'froth':froth(m);break
  case 'windshaft':
   m.tube('oak',oak,[[0,0,-1.66],[0,0,-.06]],.148,9)
   for(const f of sides){
    m.beam('oak',oak,[f*.85,-1.76,-1.96],[f*.23,.07,-.68],.17)
    m.beam('oak',honey,[f*.85,-1.76,-1.96],[f*.85,-1.76,-.84],.19)
    m.beam('oak',oak,[f*.85,-1.76,-.84],[f*.23,.07,-.68],.16)
   }
   m.box('oak',honey,0,-.26,-.74,.94,.19,.38)
   m.box('plain',iron,0,-.1,-.74,.48,.31,.28)
   break
  case 'sails':sailFrame(m,0xa0371d);break
  case 'sacks':flour(m);break
  case 'grainCart':wagon(m,0);flour(m.at(0,.89,-1));flour(m.at(0,.89,.36));break
  case 'wheel':runningWheel(m);break
  case 'shaft':m.tube('oak',oak,[[0,0,0],[-1,0,0]],.134,9);break
  case 'skep':case 'plough':case 'stones':singles[name](m);break
  default:if(name.startsWith('stone'))mileStone(m,Number(name.slice(5)))
  else throw Error('Unknown field detail '+name)
 }
 models.set(name,parts(m))
}

// A weathered granite marker and a cut on each face for each mile.
// Bundle fives together so one can read them at a trot.
function mileStone(m,n){
 m.facets('dressed',0x897f6c,0,-.45,0,.54,.66,.44,7)
 m.box('dressed',0xaaa28c,0,.73,0,.59,1.24,.4)
 m.box('dressed',0xb9af94,0,1.33,0,.66,.13,.46)
 m.facets('dressed',0x999078,0,1.39,0,.307,.21,.09,6)
 for(const f of sides){
  const q=m.at(0,0,0,f<0?PI:0)
  q.box('plain',0x81341e,0,1.17,.202,.56,.091,.009)
  for(let i=0;i<n;i++){
   const x=-.15+i%5*.09,y=1.05-.19*Math.floor(i/5)
   if(i%5===4)q.beam('plain',0x43372d,[-.21,y-.11,.207],[.17,y,.207],.027)
   else q.box('plain',0x43372d,x,y-.066,.206,.023,.146,.01)
  }
 }
}
