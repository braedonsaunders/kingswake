import * as T from 'three'
import {Mason} from '../portsMason.js'
import {atmosphere} from '../portsAir.js'
import {inDays} from '../../shared/wonders.js'
import {distantWonders,wonderLife} from '../wonders/index.js'
import {customBuildings,customProps,registerProp} from './registry.js'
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
import {distantLavigneLimeWorks} from './lavigneLimeWorksArt.js'
import {distantWolseleyTimberSlide} from './wolseleyTimberSlideArt.js'
import {distantCasimirSawCamp} from './casimirSawCampArt.js'
import {distantScollardTollSmithy} from './scollardTollSmithyArt.js'
import {distantVeuveGanderCreamery} from './veuveGanderCreameryArt.js'
import {distantWolseleyBushLookout} from './wolseleyBushLookoutArt.js'
import {register as farEast} from './farEast.js'
import {settle as village,distantSettle as far,stillThings as still} from './index.js'
import {drawProp} from './props.js'
farEast(registerProp)

function distant(b,s){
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
 distantLavigneLimeWorks(b,s)
 distantWolseleyTimberSlide(b,s)
 distantCasimirSawCamp(b,s)
 distantScollardTollSmithy(b,s)
 distantVeuveGanderCreamery(b,s)
 distantWolseleyBushLookout(b,s)
}
function* props(kit,boats){
 const {site:{settle:place},palette}=kit
 kit.seasonal=[]
 kit.seasonalEvents??=[]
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

const art={buildings:customBuildings,props,distant,life:wonderLife}
export const distantSettle=(b,s)=>far(b,s,art)
export function roadside(kit){
 kit.seasonalEvents=[]
 kit.onEvent=fn=>kit.seasonalEvents.push(fn)
 return village(kit,art)
}
export const stillThings=(kit,boats)=>still(kit,boats,art)
