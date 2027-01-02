import {longSlip,workInProgress} from './longSlip.js'
import {drapedHull,funeralDeck} from './driftingHouse.js'
import {balance} from './lowWater.js'
import {pool,crossed} from '../../shared/stillPool.js'
import {kettle,lastRib,landingCuts} from './lessonThings.js'
import {farHand} from './palm.js'
import {ironTower} from './ironTower.js'
import {washhouse} from './stillPool.js'
import {landings} from './corkwater.js'
import {secondBell,watchKit} from './secondBell.js'
import {buildingSpec} from '../../shared/settle/kit.js'
import {furnishSeats} from './rooms.js'
import {FERRY_ID} from '../../shared/westArmFerry.js'
// Settlement renderer entry point: near builder (generator) and far stand-in.
import {distantWestArmFerry,slipways,launch} from './westArmFerryArt.js'
import {straw} from '../farmYard.js'
import {spoil} from './drilled.js'
import {croft} from './buildings.js'
import {dragMarks,morningWork} from './remains.js'
import {drawYard} from './yards.js'
import {startYardFoliage,finishYardFoliage,addYardGardenProp,addYardShrubInstance} from './yardFoliage.js'
import {drawProp,drawFind} from './props.js'
import {seatsOutdoors} from '../../shared/settle/kit.js'
import {log} from '../backwoods.js'
import {makeSettleLife} from './life.js'

// A whole settlement in one distant batch per material.
export function distantSettle(b,s,art,w){
 if(s.id===pool)ironTower(b,true)
 if(s.id==='long-slip')longSlip(b,true,w)
 art?.distant(b,s)
 if(s.id==='drifting-house')drapedHull(b,true)
 if(s.id==='second-bell'||s.id==='watch-store')secondBell(b,s,true)
 distantWestArmFerry(b,s)
 const place=s.settle
 for(const bldg of place.buildings||[]){
  if(!bldg.custom||!art?.buildings.has(bldg.custom))croft(b,bldg,bldg._y??bldg.y??0,place)
 }
}

// Everything in a village that stays where it is put, one thing at a time, each
// named as it is finished. The collision bake (tools/solidBake.mjs) runs this
// same list and nothing else.
export function* stillThings(kit,boats=[],art){
 const {site:s,palette,ground}=kit,place=s.settle
 kit.doors=[]
 kit.chimneys=[]
 if(place.props?.some(q=>q.type==='scarecrow'||q.type==='beehives'))straw(palette)
 for(const bldg of place.buildings||[]){
  const y=bldg._y??bldg.y??ground(bldg.x,bldg.z)
  const custom=bldg.custom&&art?.buildings.get(bldg.custom)
  if(custom){
   const r=custom(kit,bldg,y)
   if(r&&typeof r.next==='function')yield* r
   const sp=buildingSpec(bldg),m=kit.b.at(bldg.x,y,bldg.z,bldg.a||0)
   if(sp.open&&!sp.tower)furnishSeats(m,bldg,sp,place.race)
  }else{
   croft(kit.b,bldg,y,place,kit)
  }
  yield bldg.id
 }
 if(place.id==='second-bell'||place.id==='watch-store'){secondBell(kit.b,s,false,kit.ground);yield 'stockade'}
 if(place.id==='long-slip'){longSlip(kit.b);yield 'dry dock'}
 if(place.id==='drifting-house'){kit.turn=funeralDeck(kit);yield 'funeral canopy'}
 if(place.id==='shanty-bay'){
  if(place.ruin)kit.turn=dragMarks(kit)
  else morningWork(kit)
 }
 if(place.id==='corkwater'){landings(kit);yield 'cork line'}
 if(place.id===FERRY_ID){slipways(kit);yield 'slipways'}
 startYardFoliage(kit)
 for(const bldg of place.buildings||[]){
  if(!bldg._yard)continue
  drawYard(kit,bldg,bldg._y??bldg.y??ground(bldg.x,bldg.z))
  yield bldg.id+' yard'
 }
 // The clearing at the new apiary lacks the old banks of blossom. Keep a
 // strip of forage beside each end of the hives, leaving the flight path open.
 if(place.id==='the-tuned-hives'){
  for(const side of [-1,1])for(let i=0;i<21;i++){
   const z=-2+i*.98,x=side*(10.8+Math.sin(i*.56)*.82)
   addYardShrubInstance(kit,{x,y:ground(x,z),z,ang:i,species:i%4?'rose':'lilac',r:.72,seed:i+79*side})
   const u=x-side*(1.1+.2*Math.cos(i*4))
   addYardGardenProp(kit,'gardenBorder',{x:u,y:ground(u,z),z,ang:i,sy:1.5})
  }
 }
 finishYardFoliage(kit)
 yield 'hedges and bushes'
 if(art)yield* art.props(kit,boats)
 else for(const pr of place.props||[]){
  if(pr.custom==='drill-face')spoil(kit,pr)
  else drawProp(kit,pr,boats)
  yield pr.id||pr.custom||pr.type
 }
}
// Detailed builder called lazily by src/sites.js when the player approaches.
export function* settle(kit,art){
 const boats=[],{site:s,ground}=kit
 yield* stillThings(kit,boats,art)
 if(s.id==='long-slip')workInProgress(kit)
 if(s.id==='second-bell')watchKit(kit)
 if(s.id==='low-water')balance(kit)
 if(s.id===pool)yield* washhouse(kit)
 if(s.id==='reef-salvagers'){
  const fingers=kettle(kit)
  kit.turn=({g})=>fingers(g.p)
 }
 if(s.id==='stop-barge-keel')lastRib(kit)
 if(s.id==='listening-stone'){
  const y=ground(2,3)
  kit.b.round('granite',0x77736d,2,y+.05,3,.51,.42,.51,11)
  kit.b.put('bowl',2,y+.42,3,0,1.6)
 }
 if(s.id==='black-pool')farHand(kit)
 if(s.id==='inland-light'){
  const q=kit.b.at(1.32,20,-1.55)
  q.beam('brass',0x8d7134,[.08,0,-.31],[.08,1.51,-.31],.039)
  q.beam('brass',0xb98a4b,[.08,1.46,-.31],[.08,1.46,.33],.037)
  for(let i=0;i<4;i++){
   const z=-.24+.14*i
   q.box('oak',0x4b321c,.16,.98,z,.056,.72,.128)
   q.beam('brass',0xbd9658,[.128,.61,z],[.128,1.35,z],.017)
  }
  for(let i=0;i<16;i++){
   const a=i/15,z=(a-.5)*.45,fold=.027*Math.sin(17*a)
   q.tube('homespun',0x455685,[[.08,1.49,z],[fold,1.39,z],[fold-.08,1.1,z-.016],[-.12+fold,.77,z*.58+.083]],.019)
  }
  q.box('homespun',0x313c58,-.121,.77,.083,.089,.084,.3)
  for(let i=0;i<3;i++)q.round('brass',0xc9a360,-.17,.774,.16-i*.068,.017,.02,.017,8)
 }
 if(s.id==='the-warm-rock'){
  const y=ground(3,-38)
  kit.b.tube('brass',0xb37949,Array.from({length:16},(_,i)=>[3+.31*Math.cos(i),ground(3,-23-i)+.065,-23-i]),.042)
  kit.b.round('brass',0xb78953,3,y+.12,-38,.28,.14,.51,12)
 }
 if(s.id==='stop-lighthouse-lens')landingCuts(kit)
 if(s.id===FERRY_ID)launch(kit)
 for(const mark of s.marks)if(mark.find?.model)drawFind(kit,mark)
 // By a fire one sits on a round off the woodpile, elsewhere on a stool.
 for(const [i,q] of seatsOutdoors(s).entries()){
  const y=q.y??ground(q.x,q.z),m=kit.b.at(q.x,y,q.z,q.a)
  if(q.fire){log(m,[0,-.12,0],[0,.47,0],.2+.015*(i%3),{tint:[0x6a5440,0x7a6148,0x5c4a3a][i%3],end:0xd9ba8a,sides:9});m.seat(0,.47,0,0,.4,'stool')}
  else m.put('stool',0,0,0,0,1.1)
 }
 yield
 const life=yield* makeSettleLife(kit,boats)
 if(art)return art.life(kit,life)
 if(!kit.turn&&!kit.close)return life
 return {...life,update(env){if(s.id!==pool||crossed(env.g.p))life.update(env);kit.turn?.(env)},dispose(){kit.close?.();life.dispose?.()}}
}
