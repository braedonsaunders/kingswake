import {crewCalls,crewCast,crewKey} from '../../shared/crewCalls.js'

export function crewShouts(){
 return Object.entries(crewCalls).flatMap(([cue,pairs])=>pairs.flatMap(([slots,...lines],i)=>lines.map((line,j)=>{
  const who=crewCast[slots[j]],event=crewKey(cue,i)
  const direct=who.startsWith('qc-')?line.replace(']',', thick Québécois accent]'):line
  return {who,event,file:'bark/'+who+'/'+event,text:line.replace(/^\[[^\]]*\] /,''),direct}
 })))
}
