// Settlement renderer entry point: near builder (generator) and far stand-in.
// Region helpers may register one-off building/prop models via registerBuilding/registerProp.
import {straw} from '../farmYard.js'
import {drawBuilding,distantBuilding} from './buildings.js'
import {drawProp} from './props.js'
import {makeSettleLife} from './life.js'

const customBuildings=new Map()
const customProps=new Map()
export const registerBuilding=(name,fn)=>customBuildings.set(name,fn)
export const registerProp=(name,fn)=>customProps.set(name,fn)

// Cheap distant stand-in for a whole settlement (drawn into one Mason -> <= 3 draws).
export function distantSettle(b,s){
 const place=s.settle
 for(const bldg of place.buildings||[]){
  distantBuilding(b,bldg,bldg._y??bldg.y??0)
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
 let n=0
 for(const pr of place.props||[]){
  const custom=pr.custom&&customProps.get(pr.custom)
  if(custom)custom(kit,pr,boats)
  else drawProp(kit,pr,boats)
  if(++n%3===0)yield
 }
 return yield* makeSettleLife(kit,boats)
}
