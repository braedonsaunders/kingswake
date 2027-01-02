// Inserts in the first crossing. Work in the same frame as the builder, so
// the ash, threads, chain and their shadows stay part of the living shore.
import {siteById,toWorld} from '../shared/sites.js'
import {buildingSpec} from '../shared/settle/kit.js'
import {float,snag} from '../shared/corkLine.js'

export function firstLook(entry,chart){
 const {id,index:i}=entry
 if(id!=='shanty.morning'&&id!=='shanty.cut'&&id!=='corkwater.line')return
 if(!chart?.height)return
 const site=siteById.get(entry.step.at)
 if(!site)return
 function shot(name,x,z,h,dx,dy,dz,fov,sound,base){
  const p=toWorld(site,x,z),y=h+(base??chart.height(p.x,p.z))
  const eye=toWorld(site,x+dx,z+dz)
  return {name,at:{...p,y},eye:{...eye,y:y+dy},fov,sound}
 }
 if(id==='shanty.morning'){
  if(i===0){
   const b=site.settle.buildings.find(o=>o.id==='home'),{door,d}=buildingSpec(b)
   return shot('The chalk ring',b.x+door*.5+.12,b.z+d*.5+.19,1.56,-.79,.01,2.29,40,'creak',b._y+site.y)
  }
  if(i===2)return shot('The woodpile',11.69,-3,.78,-.8,.42,2.62,46,'split')
 }
 if(id==='shanty.cut'){
  if(i===1){
   const rock=toWorld(site,26,15.6)
   return shot('Drill holes',26,16.28,1.11,-.73,.21,2.18,42,'hiss',chart.height(rock.x,rock.z))
  }
  if(i===3)return shot('Red wool',-4.7,15.5,.71,.39,.2,1.94,44,'cloth')
 }
 if(id==='corkwater.line'){
  if(i===1)return shot('The white float',float.x,float.z,.58,2.3,.61,-3.5,46,'rope',0)
  if(i===2)return shot('The snag',snag.x-.85,snag.z,.68,.56,.38,-1.31,39,'anchor-raise',0)
 }
}
