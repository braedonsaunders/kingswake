import {lawParts} from './orcLaw.js'
import {orcWords,orcWork,orcLife,orcGifts,orcCalls,orcDeck,orcChildren} from './orcSpeech.js'
import {orcStreets} from './orcStreets.js'
import {readings,streetStories} from './strangers.js'
import {orcOrders} from './orcOrders.js'
import {orcWatch,crewCalls,crewKey} from './crewCalls.js'

// Each recording number is local to one performer and one occasion. The
// order also lets the same short reply suit two different working voices.
const quay=['m1','m2','m3','m4','f1','f2','f3','f4','old']
const hands=[...quay,'m5','m6','x1','x2']
const young=['young','young2','young3']
const direction={stare:'[dryly] ',bump:'[startled] ',wake:'[sleepy] ',mourning:'[softly] ',bear:'[low, reassuring] ',fear:'[trying to stay calm] ',surrender:'[out of breath] ',victory:'[relieved] ',blessing:'[warm] ',ice:'[hushed] ',forge:'[over the hammering] ',song:'[in a work rhythm] '}
function put(voice,key,text,direct){
 const book=readings[voice]??=Object.create(null)
 ;(book[key]??=[]).push({text,direct:direct||direction[key]})
}
function share(rows,parts,copies){
 for(const [key,words] of Object.entries(rows)){
  const lines=words.split('|')
  const n=Math.max(copies,Math.ceil(parts.length/lines.length))
  for(const [i,t] of lines.entries())for(let j=0;j<n;j++){
   const k=parts[(i+j*Math.ceil(parts.length/n)+key.length)%parts.length]
   put('orc-'+k,key,t)
  }
 }
}
share(orcWords,hands,1)
for(const [key,words] of Object.entries(orcWork)){
 const busy=['bump','crowd','stare','wake','rest','dock','net','forge','oven','loaded','guard','wanted','steel']
 share({[key]:words},hands,busy.includes(key)?2:1)
}
share(orcLife,hands,1)
share(orcGifts,hands,1)
share(orcChildren,young,1)
for(const [key,words] of Object.entries(orcCalls))share({[key]:words},['alarm','uneasy','memory','bear','relief','hurt'].includes(key)?hands:quay,1)
// The first two hands row a canoe. Only the first can reach a swimmer.
// Put specialist readings on the hands that can actually draw the duty.
const duty={row:'01',rescue:'0',moor:'01',helm:'0',deck:'0458',chart:'26',cook:'12345678',stove:'12345678',
 supper:'234567',sound:'3',fish:'38',sewing:'3',sleep:'12345678'}
for(const [key,words] of Object.entries(orcDeck)){
 const parts=[...(duty[key]||'012345678')].map(i=>orcWatch[i].slice(4))
 share({[key]:words},parts,1)
}
streetStories.orc=orcStreets
for(const [n,s] of orcStreets.entries())s.lines.forEach((t,i)=>put(s.parts[i%s.parts.length],'street'+n,t,'[to a neighbour] '))

for(const [event,pairs] of Object.entries(crewCalls)){
 if(!orcOrders[event])continue
 const lines=orcOrders[event].split('|')
 if(lines.length!==pairs.length*2)throw Error('Missing watch response to '+event)
 pairs.forEach(([slots],i)=>[...slots].forEach((k,j)=>{
  put(orcWatch[k],crewKey(event,i),lines[i*2+j],event==='murmur'?'[quietly] ':event==='chat'?'[conversational] ':'[calling] ')
 }))
}

for(const {voice,text} of lawParts.values())put(voice,'law',text,'[on duty] ')
