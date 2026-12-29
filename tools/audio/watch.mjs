// Pending takes. node tools/audio/watch.mjs > watch.json
// Keep out of the installed voice index until the owner records them.
import {pathToFileURL} from 'node:url'
import {watchCalls,streetCalls} from '../../shared/justice.js'
import {lineKey,watchVoice} from '../../src/soundbank.js'
import {cast} from './script.mjs'

export function pending(){
 const lines=[]
 function add(who,event,text,i,direct){
  const id='town.'+who+'.'+event+'-'+(i+1)
  lines.push({id,key:lineKey(text,who),clips:[{file:id.replaceAll('.','/'),who,text,direct}]})
 }
 for(const who of new Set(Object.values(watchVoice)))for(const [event,list] of Object.entries(watchCalls)){
  const how={weapon:'[wary]',warn:'[stern]',search:'[low]',hit:'[in pain]',post:'[weary]',abandon:'[out of breath]',arrest:'[firm]'}
  list.forEach((text,i)=>add(who,event,text,i,how[event]||'[shouting]'))
 }
 for(const [event,list] of Object.entries(streetCalls))list.forEach((text,i)=>{
  const whisper=event.startsWith('whispers'),base=event==='memory'?i%2*3:/women/i.test(event)?3:0
  add('folk-'+(base+1+i%3),event,text,i,whisper?'[whispers]':event==='memory'?'[afraid]':'[alarmed, shouting]')
 })
 return lines
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href)console.log(JSON.stringify({cast,lines:pending(),barks:[]}))
