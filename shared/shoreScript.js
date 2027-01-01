import {readings,streetStories} from './strangers.js'
import {crewCalls,crewKey,muster} from './crewCalls.js'

const adult=['m1','m2','m3','m4','f1','f2','f3','f4','old','m5','m6','x1','x2']
const young=['young','young2','young3']
const direction={bump:'[startled] ',wake:'[sleepy] ',mourning:'[softly] ',bear:'[low, reassuring] ',fear:'[trying to stay calm] ',surrender:'[out of breath] ',victory:'[relieved] ',blessing:'[warm] ',ice:'[hushed] ',forge:'[over the hammering] ',song:'[in a work rhythm] ',die:'[fading] ',hurt:'[in pain] '}
const rows=part=>part.trim().split('\n').map(line=>{
 const i=line.indexOf(' ')
 if(i<=0)throw Error('Missing cue in '+line)
 return [line.slice(0,i),line.slice(i+1).split('|')]
})
// A line belongs to the same reader and occasion on screen and in the
// recording book. Rotate the starting point so neighbours have different
// first choices. Repeated questions warrant a second or third reading.
export function install(people,{shore,children,deck,lookout,orders,cast,streets,law=[]}){
 const watch=muster(people),parts=adult.map(k=>people+'-'+k)
 function put(voice,key,text,direct=direction[key]){
  if(!text||text.trim()!==text)throw Error('Bad subtitle '+voice+' '+key+' '+text)
  const book=readings[voice]??=Object.create(null)
  ;(book[key]??=[]).push({text,direct})
 }
 function assign(key,words,roles,count){
  for(let i=0;i<Math.max(words.length,roles.length*Math.min(count,words.length));i++){
   const role=roles[(i+key.length)%roles.length]
   put(role,key,words[(i%roles.length+Math.floor(i/roles.length))%words.length])
  }
 }
 for(const [key,words] of rows(shore)){
  const local=people==='gral'&&/^(ice|lake|deepWinter|white|mourning|song|guest|family)$/.test(key)
  const terms=people==='vesk'&&/^(guest|net|reeds|dock|fog|tarn|veil|lake|canoe)$/.test(key)
  const count=terms||local||/^(common|again|tired|rest|market|guard|bump|stare|crowd|wake)$/.test(key)?2:1
  assign(key,words,/^(idle|spot|attack|fear|surrender|victory|die|board|patrol)$/.test(key)?parts.slice(0,9):parts,count)
 }
 for(const [key,words] of rows(children))assign(key,words,young.map(k=>people+'-'+k),2)
 const duty={watch:'238',row:'01',rescue:'0',moor:'01',helm:'0',deck:'0458',chart:'26',cook:'12345678',stove:'12345678',
  supper:'234567',sound:'3',fish:'38',sewing:'3',sleep:'12345678'}
 for(const [key,words] of rows(deck))assign(key,words,[...(duty[key]||'012345678')].map(i=>watch[i]),1)
 // A lookout speaks alone, including on a boat too small for a topman.
 lookout.split('|').forEach((t,i)=>{
  for(const k of [0,3])put(watch[k],crewKey(i===2?'lights':'fog',i%2),t,'[calling from above] ')
 })
 for(const [event,words] of rows(orders)){
  const slots=crewCalls[event][0][0]
  if(words.length!==slots.length)throw Error(people+' order '+event)
  words.forEach((t,j)=>put(watch[slots[j]],crewKey(event,0),t,event==='murmur'?'[quietly] ':event==='chat'?'[conversational] ':'[calling] '))
 }
 for(const {voice,text} of law)put(voice,'law',text,'[on duty] ')
 const seats=cast.split('|').map(s=>s.split(' ').map(k=>people+'-'+k))
 streetStories[people]=rows(streets).map(([id,lines],n)=>{
  const parts=seats[Number(id)]
  lines.forEach((t,i)=>put(parts[i%parts.length],'street'+n,t,people==='gral'?'[slowly, with space between thoughts] ':people==='krell'&&i&&lines[i-1].endsWith('—')?'[cuts in] ':'[to a neighbour] '))
  return {parts,lines}
 })
}
