// What the people of your own town say. Everything here is spoken aloud too, so
// no line has a name in it. Who has which voice is settled by what they wish for.
import {wants,traits} from './holds.js'
export const work={
 woodcutter:['Mind the stump. I am going to pull it up. I say that about all of them.','You can tell a good tree by the noise. This one said nothing, which is worse.','Two more and I will have earned my supper. I counted yesterday as well.'],
 mason:['It splits where it wants to. You just have to want the same thing.','Pink one day, grey the next. This whole shore is one stone, you know. One.','I found a mark in it this morning. Old. I put that piece aside.'],
 fisher:['They are out there. They are laughing, but they are out there.','The wind goes round tonight. My knee says so, and my knee has never been wrong.','I let the small ones go. They tell the others I am an honest sort.'],
 grower:['Do not stand there. No, not there either.','A deer looked at me over the edge this morning. We understood each other. It will be back.','You hoe it once for the weeds and once for your temper.'],
 cook:['If it is burnt on one side it is called crust.','I had a pan like this in Oakmere. This pan is better. Do not tell anybody.','Whoever took the end off that loaf, I know who you are.'],
 trader:['A fellow gave me twice what it was worth. I told him so. He gave it anyway.','They come for the timber and they stay for the argument.','I have a book for what is owed. It is a short book. Keep it that way.'],
 bargeman:['She leaks a little. They all leak a little. It keeps the mice honest.','Out with timber, home with money. I still think the timber was nicer to look at.','You learn a town by its jetty. That lot over there throw the rope at you.'],
 harbourmaster:['Four crowns to tie up. They grumble, and then they pay, and then they come back.','I write down every ship. This page is mostly yours.','Wind gets up from the west after noon. Mind your fenders.'],
 keeper:['Somebody asked for the good stuff. I said, that is the good stuff.','You hear everything in here. I forget most of it by morning. That is the job.','Sit down. You look like the outside of a boat.'],
 smith:['Hold that. No. The other end.','It sings when it is right. That one is only clearing its throat.','Everything on this shore is held together by something I hit.'],
 guard:['Quiet. I like it quiet. I do not trust it, but I like it.','Two sails before noon, one after. Nobody we need to worry about.','From up here you can see where everybody has been walking.'],
 helper:['Point me at something. I am good at anything that is not clever.','I carried that. And that. The heavy one was also me.','I was just about to start. You came at the wrong moment, that is all.']
}
export const times={
 evening:['There is still some in the pot. Sit, you make the place look unfinished.','You came. Good. Somebody was about to sing, and now they will have to do it properly.','Look at them all. There was nothing here. Do you remember? There was nothing here.'],
 morning:['You are up. I thought it was only me and the loons.','Give me a moment. I am still mostly asleep and I would like to enjoy it.','There was mist right up to the logs. It has gone out again.'],
 night:['You should be asleep. So should I. Neither of us is very good at it.']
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
 job:['Right. I will finish what I am holding.','Good. I was running out of ways to look busy.','That suits me. Do not tell the others I said so.'],
 tree:['Show me which one. I will be right behind you.'],
 done:['That one? Consider it firewood.','I had my eye on that one as well.']
}
// Shouted across the yard. The words in brackets are for whoever says them.
export const calls={
 timber:['[shouting] Timber!','[shouting] Stand clear!'],
 built:['[pleased] There. That will stand.','[proudly] Look at that. We made that.'],
 ashore:['[delighted] So this is it!','[softly] Smell that. Pine.'],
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
