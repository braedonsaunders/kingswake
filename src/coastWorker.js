import {receive} from './workerInbox.js'
import {surveyCountry} from '../shared/country.js'
import {shoreGrid} from './shoreGrid.js'

let land,n,edge
receive(({data})=>{
 if(data.survey){
  land=surveyCountry(data.survey)
  n=data.n;edge=data.edge
  self.postMessage({ready:true})
 }else if(data.sheet){
  land.addSheet(data.sheet)
 }else if(data.woods){
  land.addWoods(data.woods)
 }else if(data.noWoods!==undefined){
  land.dropWoods(data.noWoods)
 }else if(data.drop!==undefined){
  land.dropSheet(data.drop)
 }else if(data.tile){
  land.stampTile(...data.tile)
 }else{
  land.coarse=data.size/n>2
  const mesh=shoreGrid(land,n,edge,data)()
  self.postMessage({id:data.id,mesh},[mesh.packed.buffer])
 }
})
