import {voices as yards} from '../../shared/yardTalk.js'
import {innReply,counterReply} from '../../shared/orcCounter.js'
// Preserve the original cue, its old take and any narration. Cast the person
// in this scene, never all the characters who borrowed the same actor.
import {partOf,officerPart} from '../../shared/voiceParts.js'
import {tales} from '../../shared/officers.js'
import {bowmen} from '../../shared/campCasts.js'
import {racers} from '../../shared/youngsters.js'
import {keeperOf} from '../../shared/keepers.js'
import {cast as towns} from '../../shared/cast.js'
import {plain,partKey} from '../../src/soundbank.js'

const officer=new Map()
for(const [people,list] of Object.entries(tales))list.forEach(([name],i)=>{
 const part=officerPart({people,name})
 if(part){
  officer.set('fleet.'+people+(i+1),part)
  officer.set('ask.'+people+'-'+i,part)
  if(!i)for(const prefix of ['fleet','answer'])officer.set(prefix+'.'+people,part)
 }
})

export function recastLines(list,texts,barks){
 const takes=new Map()
 function record(slot,id,text,clips){
  if(!slot||!clips.length)return
  // Pending old readings have no reason to be ordered as well. Keep
  // archived takes in the index for clients that still ask by old name.
  for(const c of clips)c.replaced=true
  if(slot.startsWith('orc-')){
   const [group,unit,action,when]=id.split('.')
   const next=group==='inn'?innReply(unit,action):
    group==='near'&&unit==='yard'?yards.get(action.replace('-','.'))?.lines[when]:
    group==='counter'||group==='near'&&unit==='shop'?counterReply(clips[0].who,Number(when??action)):null
   if(next){
    text=next
    clips=[{...clips[0],text:plain(text)}]
   }
  }
  const key=partKey(text,slot)
  if(takes.has(key))return
  const cue='recast.'+slot+'.'+id
  takes.set(key,{id:cue,key,clips:clips.map((c,i)=>({...c,replaced:false,direct:c.direct?.replace('thick Québécois accent','keep the speaker’s local French accent'),who:slot,file:'recast/'+slot+'/'+id.replaceAll('.','/')+(clips.length>1?'-'+(i+1):'')}))})
 }
 for(const {id,key,clips} of list){
  const text=texts.get(key)
  if(!text)continue
  const [group,unit,action]=id.split('.')
  let slot=officer.get(group+'.'+unit)
  if(group==='kid')slot=partOf(racers[unit]?.name)
  else if(group==='hunt'&&unit==='bows')slot=partOf(bowmen.find(p=>action.startsWith(p.id+'-'))?.name)
  else if(group==='inn')slot=partOf(keeperOf(unit)?.name)
  else if(group==='counter')slot=partOf(clips[0]?.who)
  else if(group==='ask'&&!slot&&/^(?:human-\d|fen)$/.test(unit))continue
  else if(!slot&&!towns[group]&&!['ask','errand','quest','hunt','pie','near','cards'].includes(group)&&!id.startsWith('place.livery.'))continue
  const spoken=clips.filter(c=>c.who!=='narrator')
  if(slot)record(slot,id,text,spoken)
  else for(const who of new Set(spoken.map(c=>c.who)))record(partOf(who),id,text,spoken.filter(c=>c.who===who))
 }
 for(const b of barks)record(partOf(b.who),b.file.replaceAll('/','.'),b.text,[{text:b.text,direct:b.direct?.match(/^\[[^\]]+\]\s*/)?.[0]||''}])
 return [...takes.values()]
}
