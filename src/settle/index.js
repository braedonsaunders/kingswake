// Settlement renderer entry point: near builder (generator) and far stand-in.
// Region helpers may register one-off building/prop models via registerBuilding/registerProp.
import * as T from 'three'
import {Mason} from '../portsMason.js'
import {atmosphere} from '../portsAir.js'
import {inDays} from '../../shared/wonders.js'
import {distantWonders,wonderLife} from '../wonders/index.js'
import {customBuildings,customProps,registerBuilding,registerProp} from './registry.js'
import './farWest.js'
import './west.js'
import './middle.js'
import './east.js'
import {distantOpenLake} from './openLake.js'
import {distantMistHook} from './mistHookArt.js'
import {distantChainStrider} from './chainStriderArt.js'
import {distantIceHutHamlet} from './iceHutHamletArt.js'
import {distantGlassWellScow} from './glassWellScowArt.js'
import {distantMonarchDrydock} from './monarchDrydockArt.js'
import {distantListingRangeLight} from './listingRangeLightArt.js'
import {distantHouseBarge} from './houseBargeArt.js'
import {distantNoelvilleFair} from './noelvilleFair.js'
import {distantStCharlesCreamery} from './stCharlesCreamery.js'
import {distantWestArmFerry} from './westArmFerryArt.js'
import {distantLavigneLimeWorks} from './lavigneLimeWorksArt.js'
import {distantWolseleyTimberSlide} from './wolseleyTimberSlideArt.js'
import {distantCasimirSawCamp} from './casimirSawCampArt.js'
import {distantScollardTollSmithy} from './scollardTollSmithyArt.js'
import {distantVeuveGanderCreamery} from './veuveGanderCreameryArt.js'
import {distantWolseleyBushLookout} from './wolseleyBushLookoutArt.js'
import {register as farEast} from './farEast.js'
import {straw} from '../farmYard.js'
import {drawBuilding,distantBuilding} from './buildings.js'
import {drawYard} from './yards.js'
import {startYardFoliage,finishYardFoliage} from './yardFoliage.js'
import {drawProp} from './props.js'
import {seatsOutdoors,buildingSpec} from '../../shared/settle/kit.js'
import {placesIn} from '../../shared/settle/interiors.js'
import {log} from '../backwoods.js'
import {makeSettleLife} from './life.js'

export {registerBuilding,registerProp}
farEast(registerProp)

// Cheap distant stand-in for a whole settlement (drawn into one Mason -> <= 3 draws).
export function distantSettle(b,s){
 distantWonders(b,s)
 distantOpenLake(b,s)
 distantMistHook(b,s)
 distantChainStrider(b,s)
 distantIceHutHamlet(b,s)
 distantGlassWellScow(b,s)
 distantMonarchDrydock(b,s)
 distantListingRangeLight(b,s)
 distantHouseBarge(b,s)
 distantNoelvilleFair(b,s)
 distantStCharlesCreamery(b,s)
 distantWestArmFerry(b,s)
 distantLavigneLimeWorks(b,s)
 distantWolseleyTimberSlide(b,s)
 distantCasimirSawCamp(b,s)
 distantScollardTollSmithy(b,s)
 distantVeuveGanderCreamery(b,s)
 distantWolseleyBushLookout(b,s)
 const place=s.settle
 for(const bldg of place.buildings||[]){
  distantBuilding(b,bldg,bldg._y??bldg.y??0,place)
 }
}

// Everything in a village that stays where it is put, one thing at a time, each
// named as it is finished. The collision bake (tools/solidBake.mjs) runs this
// same list and nothing else.
export function* stillThings(kit,boats=[]){
 const {site:s,palette,ground}=kit,place=s.settle
 kit.doors=[]
 kit.chimneys=[]
 straw(palette)
 for(const bldg of place.buildings||[]){
  const y=bldg._y??bldg.y??ground(bldg.x,bldg.z)
  const custom=bldg.custom&&customBuildings.get(bldg.custom)
  if(custom){
   const r=custom(kit,bldg,y)
   if(r&&typeof r.next==='function')yield* r
   const sp=buildingSpec(bldg),m=kit.b.at(bldg.x,y,bldg.z,bldg.a||0)
   if(sp.open&&!sp.tower)for(const q of placesIn(bldg,sp).seats)m.put('stool',q.x,sp.pavilion?.45:.08,q.z,q.a,1.1)
  }else{
   yield* drawBuilding(kit,bldg,y)
  }
  yield bldg.id
 }
 startYardFoliage(kit)
 for(const bldg of place.buildings||[]){
  if(!bldg._yard)continue
  drawYard(kit,bldg,bldg._y??bldg.y??ground(bldg.x,bldg.z))
  yield bldg.id+' yard'
 }
 finishYardFoliage(kit)
 yield 'hedges and bushes'
 kit.seasonal=[]
 kit.seasonalEvents=[]
 for(const pr of place.props||[]){
  const custom=pr.custom&&customProps.get(pr.custom)
  if(pr.days){
   const host=new T.Group()
   host.name='Seasonal '+(pr.id||pr.custom||pr.type)
   kit.root.add(host)
   const subB=new Mason({},{}),subLights=[],ticks=[]
   const part=(draw,x=0,y=0,z=0,a=0)=>{
    const m=new Mason();draw(m)
    const o=m.finish(palette);o.position.set(x,y,z);o.rotation.y=a;host.add(o);return o
   }
   // Pass moving parts through kit.moving when present (WebGPU stage), keeping them
   // parented under the seasonal group so host.visible gates them cleanly.
   const moving=kit.moving?(...args)=>{const o=kit.moving(...args);host.add(o);return o}:part
   const subKit={
    ...kit,b:subB,root:host,lights:subLights,turn:null,close:null,onHide:null,
    onTick(fn){ticks.push(fn)},
    onEvent(fn){kit.seasonalEvents.push(fn)},
    part,moving
   }
   if(custom)custom(subKit,pr,boats)
   else drawProp(subKit,pr,boats)
   if(subKit.turn)ticks.push(subKit.turn)
   if(subKit.close){const prev=kit.close,c=subKit.close;kit.close=()=>{prev?.();c()}}
   const built=subB.finish(palette)
   if(built.children.length)host.add(built)
   if(Object.keys(subB.fx).length)for(const air of atmosphere(subB.fx))host.add(air)
   for(const l of subLights){
    const prev=l.on
    kit.lights.push({...l,on:g=>inDays(pr.days,g.w)?(prev?+prev(g):1):0})
   }
   host.visible=inDays(pr.days,kit.g?.w)
   kit.seasonal.push({group:host,days:pr.days,ticks,hide:subKit.onHide})
  }else{
   if(custom)custom(kit,pr,boats)
   else drawProp(kit,pr,boats)
  }
  yield pr.id||pr.custom||pr.type
 }
}
// Detailed builder called lazily by src/sites.js when the player approaches.
export function* settle(kit){
 const boats=[],{site:s,ground}=kit
 yield* stillThings(kit,boats)
 // By a fire one sits on a round off the woodpile, elsewhere on a stool.
 for(const [i,q] of seatsOutdoors(s).entries()){
  const y=q.y??ground(q.x,q.z),m=kit.b.at(q.x,y,q.z,q.a)
  if(q.fire){log(m,[0,-.12,0],[0,.47,0],.2+.015*(i%3),{tint:[0x6a5440,0x7a6148,0x5c4a3a][i%3],end:0xd9ba8a,sides:9});m.seat(0,.47,0,0,.4,'stool')}
  else m.put('stool',0,0,0,0,1.1)
 }
 yield
 return wonderLife(kit,yield* makeSettleLife(kit,boats))
}
