// What the people of your own town say. Everything here is spoken aloud too, so
// no line has a name in it. Who has which voice is settled by what they wish for.
import {wants,traits} from './holds.js'
export const work={
 herder:['The goat has eaten the list. So I do not know what else it was going to eat.','That one knows her name. She also knows when to pretend that she does not.','The pig looks at me as if I had said something clever. Nobody else does that.','You count them out and you count them in. If there is one over, say nothing.','The hens have had a falling out. I have put the two of them at either end.','Warm milk, and a cow breathing on the back of your neck. There are worse mornings.'],
 woodcutter:['Mind the stump. I am going to pull it up. I say that about all of them.','You can tell a good tree by the noise. This one said nothing, which is worse.','Two more and I will have earned my supper. I counted yesterday as well.','I say sorry to the big ones. It costs nothing, and I have been hit by fewer branches since.','Birch for kindling, maple for the night, pine for people who like sparks.','I have sharpened this axe so often that it is mostly a handle with opinions.','A woodpecker and I are working on the same tree. He started at the top.','Count the rings if you like. I did it once. I went home early and was nice to people.'],
 mason:['It splits where it wants to. You just have to want the same thing.','Pink one day, grey the next. This whole shore is one stone, you know. One.','I found a mark in it this morning. Old. I put that piece aside.','Everybody asks for flat ones. Nobody ever asks the rock.','I hit it ninety times and nothing. Then once more, and it was as if it had thought of it by itself.','Put your hand on it. It has been in the sun all day. That is the only reason I do this.','The ice dragged these here from somewhere. Somebody up north is missing a hill.','I built a wall once that leaned. I told them it was listening.'],
 fisher:['They are out there. They are laughing, but they are out there.','The wind goes round tonight. My knee says so, and my knee has never been wrong.','I let the small ones go. They tell the others I am an honest sort.','If you want them to bite, stop wanting it. I have been trying to stop for thirty years.','Something took the whole line. I did not see it. I would rather not have.','Pickerel at dusk, perch at noon, and at midnight whatever is awake.','My lunch was the bait. Or the bait was my lunch. One of us has made a mistake.','It is called fishing. If it were called catching, I would have been sent home.'],
 grower:['Do not stand there. No, not there either.','A deer looked at me over the edge this morning. We understood each other. It will be back.','You hoe it once for the weeds and once for your temper.','The carrots are in a straight line. I want that remembered when the beans come up.','Rain at night and sun by day. I ask for it every evening. I have had it twice.','The big one is called Margaret. Do not pick Margaret.','There is a toad under the leaves. He works here.','I put ash on it and fish heads under it, and then I stand well back.'],
 cook:['If it is burnt on one side it is called crust.','I had a pan like this in Sylhaven. This pan is better. Do not tell anybody.','Whoever took the end off that loaf, I know who you are.','The secret is butter. The other secret is that there is no other secret.','Nobody is thin on my watch. It is a matter of pride, and of dumplings.','It wants salt. Everything wants salt. I want salt.','I was told it would serve six. They had not met these six.','Taste that. No, do not say anything. I saw your face.'],
 trader:['A fellow gave me twice what it was worth. I told him so. He gave it anyway.','They come for the timber and they stay for the argument.','I have a book for what is owed. It is a short book. Keep it that way.','He wanted a crown off because it was raining. I said that it was raining on me as well.','Everything here is fresh, apart from the jokes.','I sold a left boot this morning. I expect that he will be back.','You can have it cheap, or you can have it today.','Two people wanted the same kettle. I have never felt so alive.'],
 bargeman:['She leaks a little. They all leak a little. It keeps the mice honest.','Out with timber, home with money. I still think the timber was nicer to look at.','You learn a town by its jetty. That lot over there throw the rope at you.','She does not turn. You make a suggestion, and then you wait.','I know every rock between here and the river. I have met most of them.','Nothing overtakes you as slowly as a barge. You have time to say hello, and how is your mother.','Grain forward, iron low, and me at the back, where I can blame the both of them.','I could sail her asleep. I have been asked not to.'],
 harbourmaster:['Four crowns to tie up. They grumble, and then they pay, and then they come back.','I write down every ship. This page is mostly yours.','Wind gets up from the west after noon. Mind your fenders.','There is a right way to coil a rope, and there is the way that they do it.','He said that he had paid yesterday. I have yesterday written down.','I can tell you who is coming by how badly they are doing it.','That gull has been on that post since we built it. He has never paid either.','If it floats, it is my business. If it sinks, it is also my business, and a longer form.'],
 keeper:['Somebody asked for the good stuff. I said, that is the good stuff.','You hear everything in here. I forget most of it by morning. That is the job.','Sit down. You look like the outside of a boat.','Everyone has one story. I try to be in the cellar for it.','That chair is only loose if you lean back. So they all lean back.','I water the flowers and nothing else. You may write that down.','Two of them made friends last night. By morning they had both forgotten what it was about.','I was going to close early. That was a week ago.'],
 smith:['Hold that. No. The other end.','It sings when it is right. That one is only clearing its throat.','Everything on this shore is held together by something I hit.','Nails. Nobody ever writes a song about nails. See how far your boat gets without.','Do not touch that. That is the trouble with this job, I always have to say it after.','Red is too cold and white is too late. You want the one in between, and it lasts as long as a sneeze.','I made a hook yesterday that I was sorry to sell.','I can mend anything that is iron and nothing that is not. Do not bring me your roof.'],
 guard:['Quiet. I like it quiet. I do not trust it, but I like it.','Two sails before noon, one after. Nobody we need to worry about.','From up here you can see where everybody has been walking.','I heard a twig. It was a squirrel. He heard me as well. We are both on edge now.','Nobody came. People say that as if it were nothing. That was me. I did that.','If I blow the horn once, look up. If I blow it twice, run. If I blow it three times, I have sat on it.','They wave from the boats. I wave back. I do count the oars, though.','It is cold up here, but you do get the stars first.'],
 helper:['Point me at something. I am good at anything that is not clever.','I carried that. And that. The heavy one was also me.','I was just about to start. You came at the wrong moment, that is all.','I have been told to look after this end. Nobody said of what.','I finished early. I did not know what to do, so I did it again.','If anybody asks about a hammer with a blue handle, I was never asked about it.','Is there anything heavy? I have had my breakfast, and I would not like to waste it.','I know where everything is. It is putting it back that I have not been shown.']
}
export const times={
 evening:['There is still some in the pot. Sit, you make the place look unfinished.','You came. Good. Somebody was about to sing, and now they will have to do it properly.','Look at them all. There was nothing here. Do you remember? There was nothing here.','Put your feet nearer. Nobody has ever lost a boot to that fire. Well. One.','Listen. That is a loon. No, that is somebody laughing. No. That is the loon.','I was tired an hour ago. Now I am too comfortable to go and do it properly.','The sparks go up and you lose them among the stars. I always try to follow one.'],
 morning:['You are up. I thought it was only me and the loons.','Give me a moment. I am still mostly asleep and I would like to enjoy it.','There was mist right up to the logs. It has gone out again.','I put the kettle on before I had decided to get up. That is the trick of it.','Everything is wet and everything is gold. Give it an hour and it will only be wet.','I dreamt that it was all done, and we had nothing left to build. I was quite relieved to wake up.'],
 night:['You should be asleep. So should I. Neither of us is very good at it.','Go to bed. Whatever it is, it will still be wrong in the morning, and you will have breakfast in you.','I like it at this hour. It is the only time that nobody asks me where anything is.','There is an owl in the big pine. It has asked me who I am four times. I have begun to wonder.']
}
// Said before anything else, when it is true.
export const news={
 hungry:'There is nothing in the pot. I would not say anything, but my stomach has been saying it for me.',
 bedless:'I slept under the boat again. It is a good boat. It is not a bed.',
 leaving:'I will be honest with you. I have been looking at the boats.',
 grown:'Did you hear? We are on somebody’s map now. They spelled it wrong.',
 rain:'It is only water. It is a great deal of it, but it is only water.',
 fresh:'New faces. I have told them all your best stories. You will have to think of some more.'
}
export const replies={
 which:['I am not particular. What is it to be?'],
 none:['There is nothing to do it in yet. Build me a yard and I will be in it before you have put the hammer down.'],
 job:['Right. I will finish what I am holding.','Good. I was running out of ways to look busy.','That suits me. Do not tell the others I said so.','I have never done it. That has not stopped anyone else here.','About time that somebody asked.','I will need a hat for that.'],
 tree:['Show me which one. I will be right behind you.'],
 done:['That one? Consider it firewood.','I had my eye on that one as well.','Down it comes. Stand where you are not standing.','A fine tree. I shall be brief.']
}
// Shouted across the yard. The words in brackets are for whoever says them.
export const calls={
 timber:['[shouting] Timber!','[shouting] Stand clear!'],
 built:['[pleased] There. That will stand.','[proudly] Look at that. We made that.'],
 ashore:['[delighted] So this is it!','[softly] Smell that. Pine.'],
 hello:['[friendly] Hello! Is this your fire? Is there room?','[warm] Good day! We saw your smoke.','[relieved] Oh, good. People.','[cheerful] Hello there! I’ve brought a pan.','[out of breath] Room for one more? I don’t eat much. That’s a lie.','[friendly] Don’t get up. I’ll find a log.'],
 moored:['[calling, delighted] You’re back! Throw us the rope!'],
 supper:['[calling] Supper! It’s hot and there’s enough!'],
 goodnight:['[yawning] Goodnight, all.'],
 bear:['[shouting, alarmed] Bear! It’s at the food again!','[shouting] There’s a bear! Bring a pan! Bring two!'],
 raid:['[shouting, alarmed] Grey boat! Grey boat, coming in!','[shouting] A boat! Everybody up!'],
 robbed:['[shouting] Thieves! At the store!','[shouting] Hoy! You put that down!'],
 gone:['[calling out, triumphant] And don’t come back!','[laughing] Did you see it go?']
}
const keys=Object.keys(wants)
export const holdVoice=q=>{const lady=['goodwife','maid','crone','deckhand'].includes(q.k),n=Math.max(0,keys.indexOf(q.w))%2;return lady?['folk-5','folk-6'][n]:['folk-1','folk-3'][n]}
export const voiceNumber=q=>+holdVoice(q).at(-1)-1
// Everything that has to be recorded: id, text and the voices it is needed in.
export function holdScript(){
 const all=['folk-1','folk-3','folk-5','folk-6'],out=[],put=(id,text,who=all)=>out.push([id,text,who])
 for(const set of [work,times,replies])for(const [k,l] of Object.entries(set))l.forEach((t,i)=>put(k+'-'+(i+1),t))
 for(const [k,t] of Object.entries(news))put('news-'+k,t)
 for(const [k,t] of Object.entries(traits))put('trait-'+k,t.line)
 keys.forEach((k,i)=>{const who=i%2?['folk-3','folk-6']:['folk-1','folk-5'];put('ask-'+k,wants[k].ask,who);put('thanks-'+k,wants[k].thanks,who)})
 return out
}
