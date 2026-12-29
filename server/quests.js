import {keyOf} from '../shared/questPeople.js'
import {absent,townKey} from '../shared/citizens.js'
import {townAt} from '../shared/lakeside.js'
import {mendName} from './reputation.js'
import {give as credit,pay as debit,reward as award} from './goods.js'
import {quests,emptyJournal,readQuest,unlocked,counts,locate,impediment,requirement,hospitality} from '../shared/quests.js'
import {newItem,supplies} from '../shared/kit.js'

// Only finished paths pay. No communal reservation or quest object to lose
// when the player carrying it signs off. Two sailors can take opposite sides.
export function questAction(game,p,a){
 if(!p||game.active.get(p.id)!==p||a?.type!=='quest'||p.hp<=0)return
 const {id,op}=a,{w}=game
 const book=p.quests||emptyJournal()
 const fail=text=>game.msg(text,'',p.id)
 if(a.rev!==book.rev)return fail('Your journal has changed. Read the latest entry.')
 if(typeof id!=='string'||!Object.hasOwn(quests,id)||p.justice?.until>w.time)return
 if(op==='stay'&&book.done[id]){
  const port=quests[id].pages.start.at.split('.')[0]
  if(hospitality(book,port)!==id)return
  const reason=impediment(w,p,locate(port+'.inn',p,game.atlas))
  if(reason)return fail(reason)
  if(p.hp>=100&&p.food>=100)return fail('You are already rested.')
  p.food=100;p.hp=100
  book.stays??=[]
  book.stays.push(port)
  book.rev++
  return game.msg('Rested at the inn  ·  Health and hunger restored','food',p.id)
 }
 if(book.done[id])return
 const entry=readQuest(id,book)
 if(!entry.record&&!unlocked(entry.story,book,p,w))return
 if(op==='share'){
  if(book.track!==id||a.with===p.id)return
  const other=game.active.get(a.with)
  if(!other)return fail('That player has left.')
  const journal=other.quests||emptyJournal(),theirs=readQuest(id,journal)
  if(journal.done[id]||journal.track===id)return fail(other.name+' already has this rumour.')
  if(!theirs.record&&(theirs.page.at==='field'||!unlocked(theirs.story,journal,other,w)))return fail(other.name+' cannot start this quest yet.')
  // Offer a lead, never a copy of a path, reward or quest counter.
  if(other.rumour?.from===p.id&&other.rumour.id===id)return
  other.rumour={id,from:p.id,name:p.name}
  game.msg(p.name+' shared '+entry.story.title+'. Open the pause menu to track it.','',other.id)
  return game.msg('Shared with '+other.name+'.','',p.id)
 }
 if(op==='track'){
  if(!entry.record&&entry.page.at==='field')return
  book.track=book.track===id?'':id
  if(book.track&&p.jobs?.track){p.jobs.track='';p.jobs.rev=(p.jobs.rev||0)+1}
 }else if(op==='abandon'&&entry.record){
  delete book.open[id]
  if(book.track===id)book.track=''
 }else if(op==='choose'&&Number.isInteger(a.choice)){
  const choice=entry.page.choices[a.choice]
  if(!choice)return
  const spot=locate(entry.page.at,p,game.atlas)
  const town=p.travel&&townAt(game.atlas,p.travel.x,p.travel.z)
  if(absent(w,'quest.'+id+'/'+keyOf(entry.story,entry.page))||town&&absent(w,townKey(town.port.id,town.npc.findIndex(n=>n.role===spot.role))))return fail('They are recovering. Come back tomorrow.')
  const reason=impediment(w,p,spot)||requirement(w,p,entry,choice)
  if(reason)return fail(reason)
  const record=book.open[id]??={path:[],base:counts(p)}
  record.path.push(a.choice)
  if(choice.to){book.track=id;if(p.jobs?.track){p.jobs.track='';p.jobs.rev=(p.jobs.rev||0)+1}}
  else{
   debit(p,choice.cost||{})
   for(const [k,v] of Object.entries(choice.give)){
    if(k==='marks')credit(p,{gold:v})
    else if(Object.hasOwn(supplies,k)){
     award(game,p,{[k]:v})
     newItem(p,k)
    }else award(game,p,{[k]:v})
   }
   mendName(p,p.district,9)
   book.done[id]=record.path
   delete book.open[id]
   if(book.track===id)book.track=''
   game.msg(choice.ending,'success',p.id)
  }
 }else return
 if(p.rumour?.id===id)delete p.rumour
 book.rev++
 p.quests=book
}
