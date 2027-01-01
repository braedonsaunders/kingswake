import {watchCalls,watches,waterSearchLines} from './justice.js'

// The server still chooses the event and enforces silence for everyone.
// Translate that exact choice for both the watch subtitle and its take.
const calls={
 weapon:`Turn the point down.|Belt it. Now.|I can see the edge. Hide it.|Put it away before some fool jumps.|Stow it, friend.|Easy. You’re among houses.|I want that hand empty.|Weapons away. Even pretty ones.|You can carry it closed.|Off the street with that.|Don’t point it. Put it away.|You’ve shown us. Stow it.`,
 warn:`Asked once. Next time costs.|You’re chewing through my patience.|Last chance to do this nicely.|Put it up. Don’t make me come over.|Enough. Stand down.|You heard me, mok.|That was an order.|Don’t push me. I push back.|I’m done asking nicely.|Mind your hands. Last warning.|Look around. You want trouble here?|Stop. While it’s still cheap.`,
 start:`Stop! Watch!|After that one!|Clear the way! Watch coming!|You there! Halt!|Stop! You know why!|On your feet, watch!|Runner! Close up!|Stand fast! You’re wanted!|Go! Get round them!|Hands high! Stand still!|After them! Make a lane!|Vak! That means hold still!`,
 chase:`Keep up. Still in sight!|Round the left!|Push them my way!|I’m close. Keep running!|Take the short way!|Spread out. Don’t bunch!|Keep eyes on them!|You’re quicker. Go!|Don’t lose that back!|Make them turn!|Keep going, you big sod!|I’ll take this side!|Give up while you’ve got breath!|Cut across!|Keep them in the open!|Hear those heels go!`,
 lost:`Lost them!|Where’d they go?|Eyes off them. Damn!|They ducked out of sight!|Who’s got them?|I had them a breath ago!|Gone. Shut up and listen.|Nothing. Check your side.|Slipped me!|Anybody see a coat move?|Lost the trail here.|Hold. I can’t see them.`,
 search:`Come out. We can talk.|Soft feet. Listen.|Look low. Then high.|Check the far side.|A body needs room. Look for gaps.|Hear any breathing?|Try that way. I’ll wait.|Stay sharp. They’re close.|Don’t walk past a good hiding place.|Show me your hands first.|Somebody move over there?|Wait. Let them get tired of hiding.`,
 found:`There! Moving!|I’ve got eyes on them!|Runner! By me!|Found you!|Back in sight!|That one! Quick!|I see you, fool!|There! Same one!|Up! Trail’s hot again!|Look where I’m pointing!|That’s our prize!|There’s that lovely face!`,
 shoot:`Clear my shot!|Heads down! Firing!|Stand off! I shoot!|Duck, mok!|Get out of my sights!|Keep low! Shot coming!|Mind the shot!|Down! Watch firing!|Give me a clear lane!|Firing! Get back!|Stay out of the way!|Off the line! Now!`,
 hit:`Ah! Through the coat!|I’m hit! Still up!|Hah. That stung.|Mok! I’m bleeding!|Gah! Caught me!|Took one here!|Ah, you beast!|I felt that one!|Ow! Bit deep!|Hnh. Got me good.|My turn for a bandage!|Damn! That hurt!`,
 fallen:`Watch down!|One of ours! Get cloth!|Down here! Help me lift!|Guard down! Make room!|Get under that shoulder!|Cover me. We’ve got one down.|Stay with me, mok!|Litter! Quick!|One down! Where’s the healer?|Give them air!|Help our mate! I’ll hold here!|That’s our own! Get them clear!`,
 help:`Watch! Over here!|I need hands!|More of us! Now!|Get to me!|Watch! Double up!|Where’s my relief?|Get your boots over here!|Call the next post!|I’m short a pair of arms!|Watch! Back me up!|Run, you lumps! We need you!|Send help! This way!`,
 abandon:`Enough. Back we go.|Trail’s cold. Turn in.|Lost this one. Go home.|Leave it. Back to post.|We’ve run far enough.|Pull back. We’re done.|Save your legs. It’s over.|Call them in. No luck.|Nothing here. Back to town.|Break off. I’ll answer for it.|We’ve lost them. Keep together going back.|That’s it. Turn round.`,
 post:`Back on my corner.|Same post. Better boots.|Here again. What’d I miss?|Back to it. Watch the lane.|I’ll take my old spot.|There. Under my own roof of sky.|Back on watch. Behave.|Miss me, you lumps?|That was a long way round.|On post again. Feet first.|Nobody moved my corner. Good.|Back. Give me the dull end.`,
 arrest:`You’re in my hands now. Walk.|Taken. Keep it quiet.|Under arrest. Come on.|Easy. We’ll walk together.|You’re coming with me.|I’ve got you. No more running.|Watch has you now. This way.|You’re under arrest. Mind your step.|Come along. We’re done shouting.|Hands clear. You’re in custody.|It’s settled. Walk with me.|Under arrest. Slow feet.`
}
const post={thorn:'orc-m1',kiln:'orc-f1',drift:'orc-m4'}
export const lawParts=new Map()
for(const [event,words] of Object.entries(calls)){
 const lines=words.split('|')
 if(lines.length!==watchCalls[event].length)throw Error('Watch call count for '+event)
 lines.forEach((text,i)=>lawParts.set(watchCalls[event][i],{text,voice:'orc-'+['m1','m2','f1','m3','f2','m4'][i%6]}))
}
for(const [id,voice] of Object.entries(post))for(const text of [watches[id].warning,watches[id].alarm])lawParts.set(text,{voice,text})
for(const text of [...waterSearchLines,'They swam clear. Back to the piers.','That was your last warning. Stand down and answer the charge!','That’s better. Go in peace.','I know that face. There’s a warrant out for you.','Keep your hands clear. Pay the fine or come quietly.','I said stow it. I won’t ask again.','Loose another arrow and I’ll have you in irons!','One more swing and you’ll answer to the watch!','Get that arrow off them! Lower the bow!','Ease the string. There’s no hunting here.','Watchman down! Bring a litter!'])lawParts.set(text,{text,voice:'orc-f4'})
const localBooks=new Map([['orc',lawParts]])
export function lawPart(port,line){
 if(post[port])return lawParts.get(line)
 const watch=watches[port],book=districtCalls.get(port)||localBooks.get(watch?.people)
 if(!book)return
 // Village posts reuse the watch event, with a local warning and alarm.
 return book.get(line)||book.get(line===watch?.warning?watchCalls.weapon[0]:line===watch?.alarm?watchCalls.start[0]:null)
}

// For ports with a single local watch, preserve the server's event and
// variant. Several variants can share a shorter local call.
const districtCalls=new Map()
export function watchBook(people,ports,words){
 const parts=new Map(),takes=[]
 const roles=['m1','f1','m2','f2','m3','m4','f3','f4','old']
 let n=0
 function add(text){
  const part={text,voice:people+'-'+roles[n++%roles.length]}
  takes.push(part)
  return part
 }
 const rows=words.trim().split('\n')
 if(rows.length!==Object.keys(watchCalls).length)throw Error('Watch events for '+people)
 for(const [event,choices] of Object.entries(watchCalls)){
  const row=rows.find(r=>r.startsWith(event+' '))
  const list=row.slice(event.length+1).split('|').map(add)
  choices.forEach((original,i)=>parts.set(original,list[i%list.length]))
 }
 for(const id of ports){
  for(const t of [watches[id].warning,watches[id].alarm])parts.set(t,add(t))
  districtCalls.set(id,parts)
 }
 // Specific instructions (payment, swimming, bow) retain their wording.
 for(const [text,c] of lawParts)if(c.voice==='orc-f4')parts.set(text,add(text))
 localBooks.set(people,parts)
 return takes
}
