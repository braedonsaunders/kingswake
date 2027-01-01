// What two people say to one another when they stop in the street and think
// nobody is listening. The first line belongs to whoever spoke first.
const gossip=[
 ['I saw a snapping turtle the other day.','Horrible creatures.','I steer clear of them whenever I can.','Good day to you.'],
 ['Have you heard about the bear?','Which bear?','The one in your pantry.','Oh. That bear.'],
 ['He put her in the water without the plug again.','No! Twice in one summer?','Three times. He counts differently.'],
 ['That’s the black flies done with, then.','It’ll be dragonflies now.','I like a dragonfly.','Everybody likes a dragonfly.'],
 ['Any news from the other shores?','Nothing I’d care to repeat.','Go on.','They’ve run out of cheese.'],
 ['That fog came in like a wall last week.','I walked into it. I thought it was the bakery.'],
 ['Three skunks crossed the road this morning. Single file.','What did you do?','I stood very still, and I apologised.'],
 ['The ice was talking all night last winter.','What did it say?','“Boom”, mostly.'],
 ['They say there’s gold on that little island.','Who says?','The fellow selling shovels.','Ah.'],
 ['There’s a rock in the bow of his boat. He calls it Wilson.','Does it do any rowing?','More than he does.'],
 ['Be honest with me. Is it the hat?','It’s mostly the hat.'],
 ['Is that clock right?','Twice a day.','Which twice?','Ah. Nobody’s ever stayed to see.'],
 ['You owe me two crowns.','I owe you one crown and a pie.','And where’s the pie?','That’s the trouble with pies.'],
 ['Catch anything?','A boot. The same boot.','Put it back, then.','I always do.'],
 ['Good morning!','It’s evening.','Is it?','It was morning when you started.'],
 ['Do you ever feel we just walk up and down all day?','I used to. I’ve felt better lately.'],
 ['I’m told a stranger can carry sixty logs and a house.','In their coat?','In their coat.','I’d like a coat like that.'],
 ['There was music on the water again last night.','From the boats?','There weren’t any boats.','Then I didn’t hear it either.'],
 ['The shadflies will be back in June.','How many?','All of them.'],
 ['I shovelled shadflies off the step for an hour.','And?','And then the wind changed.'],
 ['He says the pickerel was this long.','What did it weigh?','He says it had just left.'],
 ['My grandmother saw a sturgeon as long as a canoe.','Was it a long canoe?','She was in it at the time.'],
 ['What’s that smell?','New goats.','What was it before?','Old goats.'],
 ['The goose is standing in the road again.','Go round.','I went round. It came with me.'],
 ['I’m teaching the pig to sit.','How is it going?','He’s got me fetching.'],
 ['The galley was on time today.','No.','I set my watch by it. Now everything else is wrong.'],
 ['Did you mend the roof?','I moved the bucket.','That’s not mending it.','You haven’t seen how well I moved it.'],
 ['I had a letter from my brother.','What does he say?','That he’ll tell me when he sees me.','And when is that?','It didn’t say.'],
 ['Somebody’s building over on the point.','Building what?','A wall, so far. It might be a very thin house.'],
 ['They’ve hired another guard.','What for?','To watch the first one.'],
 ['Is it going to blow tonight?','My knee says yes.','And the other knee?','The other knee’s an optimist.'],
 ['I put my name down for the choir.','Can you sing?','They haven’t asked yet.'],
 ['Why is there a ladder against your house?','There’s a cat up there.','You haven’t got a cat.','No. It’s very awkward.'],
 ['I found a button on the beach.','Is it yours?','It is now. I’m looking for the coat.'],
 ['You’re up early.','I’m up late.','Then goodnight.','Good morning.'],
 ['She beat me at cards again.','How much?','I’m not to say. She’s standing behind you.'],
 ['There’s a hole in my net.','There’s meant to be holes in it.','Not one I can climb through.'],
 ['I’ve a cousin in Sylhaven.','What’s she like?','Like me, but in Sylhaven.'],
 ['They’ve put a clock up.','What for?','So we know how late we are.','I knew that already.'],
 ['I lent him my ladder.','When was that?','He’s still up there.'],
 ['How’s your back?','Behind me.','And your front?','Getting there first, lately.'],
 ['You’ve a bit of straw in your hair.','It’s a hat.','It was a hat.'],
 ['I saw the northern lights last night.','What were they like?','Green. Then I had to go in, the soup was boiling.'],
 ['Somebody’s been reading my letters.','How do you know?','They’ve corrected the spelling.'],
 ['My hen’s laying again.','That’s good news.','In my boot. Every morning.'],
 ['I’m going to build my own boat.','Do you know how?','I know how it should look.'],
 ['We had words, me and the heron.','Who won?','He’s still standing there. I went home.'],
 ['That pie of yours was wonderful.','It was a hat box.','Well. The lid was very good.'],
 ['What do you call a calm day on this lake?','What?','Tuesday. There was one.'],
 ['I heard a wolf last night.','Far off?','It had stopped by the time I’d got under the bed.'],
 ['They’re saying it’ll be a hard winter.','Who’s saying?','Everybody with firewood to sell.'],
 ['My boy wants to be a pirate.','What did you tell him?','Wash your hands first.'],
 ['I haven’t slept.','The baby?','No, the baby sleeps. That’s what keeps me up.'],
 ['He proposed to her on the ferry.','What did she say?','She said this was her stop.'],
 ['You’re limping.','New boots.','They look old.','They’re new to me.'],
 ['Did the doctor help?','He said rest, and fresh air.','And?','So I’m resting. This is the air.'],
 ['There’s a beaver in the mill race again.','Did you chase him off?','I tried. He’s better at it than the miller was.'],
 ['I’ve counted the stairs in the tower.','How many?','All of them. Twice. I’d forgotten my hat.'],
 ['What’s in the barrel?','Herring.','And in that one?','The rest of the herring.'],
 ['I’ve given up shouting at the gulls.','Does it work?','They’ve started shouting at me.'],
 ['That’s a fine coat.','It was my father’s.','And the buttons?','They were everybody’s.'],
 ['I thought I saw a light out on the marsh.','Did you follow it?','Do I look wet to you?'],
 ['My wife says I never listen.','What did you say to her?','I said “Herring, please.”'],
 ['The bread’s gone up again.','It’s the flour.','The flour’s the same price.','Then it’s the baker.'],
 ['How was the wedding?','Short.','And the fight?','That was longer. And better attended.'],
 ['I’ve bought a map of the lake.','Is it any good?','It’s lovely. We’re not on it.'],
 ['My uncle swam across once.','All the way?','He got halfway, felt tired, and swam back.'],
 ['Somebody left a lute on the wall.','Can you play it?','No. But I’ve been standing next to it all day.'],
 ['They’ve caught the silver thief.','Who was it?','A crow. He’s asked for a lawyer.'],
 ['I can smell snow.','In this sun?','I didn’t say when.'],
 ['You shut the gate?','I shut the gate.','Then whose goat is that?','That’s a very good question.'],
 ['I had a dream I was a fish.','Was it nice?','Until the hook.'],
 ['They say you can hear singing under the ice.','Have you?','I’ve heard my brother. He fell in.','What was he singing?'],
 ['I’ve a stone in my shoe.','Take it out, then.','It’s company.'],
 ['That new family, up the lane.','What are they like?','They wave. With the whole arm.'],
]
// And what they only say at home, where everybody knows who is meant.
const local={
 west:[
  ['Osric sold me a boat yesterday.','Where is it?','That’s what I’m on my way to ask him.'],
  ['What’s Nell got in the pot today?','She said soup.','What sort of soup?','She said not to ask twice.'],
  ['Who sits in the empty chair at the Ninth Oar?','Nobody knows. He’s paid until spring.']
 ],
 oak:[
  ['Moss is out talking to the oaks again.','Do they answer?','You mustn’t interrupt them, that’s all I know.'],
  ['How long is that raft?','Tansy measured it twice.','And?','It’s grown.'],
  ['I shook hands with Sorrel Dellane this morning.','Oh dear. The glue.','We had to have lunch together.']
 ],
 veil:[
  ['Rissek gave me six leeches.','Did they help?','I am fond of two of them.'],
  ['There is a dry one on the boards again.','Does it bite?','It has very flat teeth. I felt sorry for it.'],
  ['Tessik has turned half this street.','Which half?','The half that hatched.']
 ],
 thorn:[
  ['Why is he still drumming?','Nobody’s told him to stop.','Who’s meant to tell him?','He can’t hear us. He’s drumming.'],
  ['Two crowns to go through that gate.','And to come back?','Two crowns. I live here now.'],
  ['The turnips are as big as your head this year.','Don’t say it.','I wasn’t going to say it.','You looked at my head.']
 ],
 cairn:[
  ['I bought a pound of nails.','On whose scales?','Bram’s.','Then it’s a pound.'],
  ['Lark Hobnail’s put you in a ballad.','Is it flattering?','You die in the second verse.'],
  ['They weighed the baker.','Whatever for?','There was a space between the sheep.']
 ],
 elm:[
  ['The road’s shut again.','By whose order?','Lord Alder’s.','Does he know it only goes to his house?'],
  ['Giles Fir made me a coat.','Lovely work, usually.','It’s covered in arrows. That’s habit, he says.'],
  ['Nan Plumb sold me army boots.','Are they any good?','They keep wanting to go left.']
 ],
 lamp:[
  ['It’s very bright for midnight.','It’s the lamps.','I know it’s the lamps. I’m trying to sleep.','Nobody sleeps here. It’s only called that.'],
  ['Tom’s blown a green chimney.','Is it meant to be green?','It is now.'],
  ['Sola’s been up all night again.','That’s the job.','I know. I was up all night watching.']
 ],
 saint:[
  ['Rufus waved at me this morning.','He’s a friendly man.','He was holding a tape measure.'],
  ['I only came in for a cough.','When was that?','March. They gave me a garden.'],
  ['What’s for supper up at the abbey?','Soup, and then quiet.','What’s the quiet like?','Better than the soup.']
 ],
 salt:[
  ['Everything tastes of salt here.','You get used to it.','I had a plum. It tasted of salt.','That was an egg.'],
  ['What’s Adel put in the jar this time?','Eggs.','Then what’s the one that’s looking at me?'],
  ['I leaned on the salt.','Did Vanna see?','There’s a form for it.']
 ],
 kiln:[
  ['Good morning, Ulgan.','Don’t! That was nine hundred and twelve.','Sorry. Good morning. Nine hundred and twelve.'],
  ['Dura’s been treading clay again.','How can you tell?','Look at the doorstep.'],
  ['Is it always this warm?','That’s the kilns.','And in winter?','In winter we’ve a great many friends.']
 ],
 rook:[
  ['A raven’s taken my hat.','Which one?','The brown one, with the feather.','Which raven.'],
  ['What am I worth, do you think? In ransom.','Ames has a list.','And?','Don’t look at the list.'],
  ['Lady Vey smiled at the guard today.','What did he do?','He’s asked to be moved.']
 ],
 white:[
  ['You have been up long. Your skin is cracking.','A trader was talking.','Was it interesting?','No. He would not stop.'],
  ['Hroom has found another spoon.','How many is that?','He has asked us not to count out loud.'],
  ['Glaum has carved my face.','Is it like you?','I put my hand on it in the dark and said excuse me.']
 ],
 crown:[
  ['Odo sold me a spoon from the palace.','Is it silver?','It has been near silver, I’m told.'],
 ],
 bell:[
  ['What time is it?','Wait for the bell.','Which bell?','All of them. Cover your ears.'],
  ['Joy says I walk in B flat.','Is that bad?','I’ve been asked to change my shoes.'],
  ['Somebody dropped a spoon in the square.','I know. We’re all very upset.','It was a lovely note, though.']
 ],
 pine:[
  ['Where’s Will?','Up.','When’s he coming down?','When he’s out of sandwiches.'],
  ['I sat on Myrtle’s bench.','The one with the rosin?','I’m still on it. I brought it with me.'],
  ['Hart says that tree is four hundred years old.','How would anybody know?','You ask it how its knees are.']
 ],
 tarn:[
  ['The street has moved.','Where to?','About four feet. Mind the gap.'],
  ['I caught a duck this morning.','One of Lissk’s?','It was very quiet about it, for a duck.'],
  ['There is a teal asleep by your foot.','That is one of Lissk’s. It is wood.','Then who has been eating my bread?']
 ],
 drift:[
  ['Whose chimney is that?','It came in on Tuesday.','And the house?','We’re hoping for Friday.'],
  ['I’ve bought half a ship.','Which half?','The half that was left.'],
  ['They’re dancing on the pier again.','Who’s minding the pier?','The pier’s dancing.']
 ],
 ash:[
  ['Old Kitto sold me a straight nail.','Only the one?','I’m told I’ll have to earn the others.'],
  ['Ren’s burnt off the other eyebrow.','That’s good.','Good?','It was the odd one that people stared at.'],
  ['Is that thunder?','That’s Edra.','What’s on the anvil?','Thunder, by the sound of it.']
 ]
}
// Street exchanges have no written fallback. Use a complete conversation
// from the common pool while a town waits for new voices.
const waiting=new Set('25 37 veil0 veil1 veil2 white0 white1 white2 tarn0 tarn1 tarn2 oak1 kiln0 kiln1 pine1'.split(' '))
export function exchanges(all=false){
 const byTown={}
 for(const [town,talks] of Object.entries({'':gossip,...local})){
  const topics=byTown[town]=[]
  talks.forEach((lines,i)=>{
   const list=town+i
   if(all||!waiting.has(list))topics.push({list,lines})
  })
 }
 return byTown
}
// Who has recorded each part: a man or a woman.
export const parts=[['folk-1','folk-5'],['folk-3','folk-6']]
