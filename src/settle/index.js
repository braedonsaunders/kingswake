// Settlement renderer entry point: near builder (generator) and far stand-in.
import {customBuildings,customProps,registerBuilding,registerProp} from './registry.js'
import {distantWestArmFerry} from './westArmFerryArt.js'
import {straw} from '../farmYard.js'
import {drawBuilding,distantBuilding} from './buildings.js'
import {cut,spoil} from './cut.js'
import {croft} from './croft.js'
import {dragMarks} from './remains.js'
import {drawYard} from './yards.js'
import {startYardFoliage,finishYardFoliage} from './yardFoliage.js'
import {drawProp} from './props.js'
import {seatsOutdoors,buildingSpec} from '../../shared/settle/kit.js'
import {placesIn} from '../../shared/settle/interiors.js'
import {log} from '../backwoods.js'
import {makeSettleLife} from './life.js'

registerProp('drill-face',spoil)
export {registerBuilding,registerProp}

// Cheap distant stand-in for a whole settlement (drawn into one Mason -> <= 3 draws).
export function distantSettle(b,s){
 distantWestArmFerry(b,s)
 const place=s.settle
 for(const bldg of place.buildings||[]){
  if(bldg.ruin||place.id==='big-cut')croft(b,bldg,bldg._y??0,place)
  else distantBuilding(b,bldg,bldg._y??bldg.y??0,place)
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
  }else if(bldg.ruin||place.id==='big-cut')croft(kit.b,bldg,y,place,kit)
  else{
   yield* drawBuilding(kit,bldg,y)
  }
  yield bldg.id
 }
 if(place.id==='shanty-bay')dragMarks(kit)
 if(place.id==='big-cut')yield* cut(kit)
 startYardFoliage(kit)
 for(const bldg of place.buildings||[]){
  if(!bldg._yard)continue
  drawYard(kit,bldg,bldg._y??bldg.y??ground(bldg.x,bldg.z))
  yield bldg.id+' yard'
 }
 finishYardFoliage(kit)
 yield 'hedges and bushes'
 for(const pr of place.props||[]){
  const custom=pr.custom&&customProps.get(pr.custom)
  if(custom)custom(kit,pr,boats)
  else drawProp(kit,pr,boats)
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
 const life=yield* makeSettleLife(kit,boats)
 if(!kit.turn&&!kit.close)return life
 return {...life,update(env){life.update(env);kit.turn?.(env)},dispose(){kit.close?.();life.dispose?.()}}
}
