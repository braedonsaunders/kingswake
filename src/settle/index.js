// Settlement renderer entry point: near builder (generator) and far stand-in.
// Region helpers may register one-off building/prop models via registerBuilding/registerProp.
import {customBuildings,customProps,registerBuilding,registerProp} from './registry.js'
import './farWest.js'
import './west.js'
import './middle.js'
import './east.js'
import {register as farEast} from './farEast.js'
import {straw} from '../farmYard.js'
import {drawBuilding,distantBuilding} from './buildings.js'
import {drawYard} from './yards.js'
import {drawProp} from './props.js'
import {makeSettleLife} from './life.js'

export {registerBuilding,registerProp}
farEast(registerProp)

// Cheap distant stand-in for a whole settlement (drawn into one Mason -> <= 3 draws).
export function distantSettle(b,s){
 const place=s.settle
 for(const bldg of place.buildings||[]){
  distantBuilding(b,bldg,bldg._y??bldg.y??0,place)
 }
}

// Detailed builder called lazily by src/sites.js when the player approaches.
export function* settle(kit){
 const {site:s,palette,ground}=kit,place=s.settle,boats=[]
 kit.doors=[]
 kit.chimneys=[]
 straw(palette)
 for(const bldg of place.buildings||[]){
  const y=bldg._y??bldg.y??ground(bldg.x,bldg.z)
  const custom=bldg.custom&&customBuildings.get(bldg.custom)
  if(custom){
   const r=custom(kit,bldg,y)
   if(r&&typeof r.next==='function')yield* r
  }else{
   yield* drawBuilding(kit,bldg,y)
  }
 }
 let yn=0
 for(const bldg of place.buildings||[]){
  if(!bldg._yard)continue
  drawYard(kit,bldg,bldg._y??bldg.y??ground(bldg.x,bldg.z))
  if(++yn%2===0)yield
 }
 let n=0
 for(const pr of place.props||[]){
  const custom=pr.custom&&customProps.get(pr.custom)
  if(custom)custom(kit,pr,boats)
  else drawProp(kit,pr,boats)
  if(++n%3===0)yield
 }
 return yield* makeSettleLife(kit,boats)
}
