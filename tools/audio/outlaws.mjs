// What is shouted in a camp of outlaws once somebody has been seen. The key is
// the one server/outlaws.js sends. Every voice has its own words for it.
const four=['bandit-1','bandit-2','bandit-3','bandit-4']
const camp={
 seen:['[shouting] There! By the trees!','[shouting] Oi! There’s one! There, look!','[shouting] I see you! I see you, traveller!','[shouting] Contact! Edge of the camp!'],
 challenge:['[shouting] Hold right there! One more step and we fire!','[shouting] That’s close enough, love! We’ve got guns and no patience!','[shouting] Not another step, or you’ll be carried home!','[coldly, loud] Stop. Turn round. I shan’t say it twice.'],
 run:['[shouting] Get to the bell!','[panicked, shouting] The bell! Somebody ring the bell!','[shouting] Bell! Run, man, run!','[shouting] Ring it! Go! I’ll cover you!'],
 quiet:['[shouting] The rope! Who’s left to pull it?','[panicked] He’s down! Who’s got the bell?','[shouting] Why’s there no bell? Where’s my bell?','[shouting] Nobody’s ringing! We’re on our own!'],
 bell:['[shouting] To arms! Bring the reserve!','[shouting] Everybody up! Everybody! Boots on!','[shouting] Out of your blankets! They’re in the camp!','[shouting] Second watch! To me!'],
 fetch:['[shouting] Fetch the captain! Trouble at the gate!','[out of breath] I’ll get the captain! Hold them off!','[shouting] Wake himself! Tell him it’s bad!','[shouting] Get the captain out here! Now!'],
 yield:['[shouting, frightened] Hands up! Don’t shoot, I’m done!','[panicked] I surrender! I surrender! Is that how you say it?','[breathless] Enough! Enough! There’s my gun, on the ground!','[tired] All right. You’ve won. I’m not dying for Grubb.'],
 flee:['[shouting] Leave the chest! Back to the bush!','[panicked] Forget the money! Leg it!','[shouting] Scatter! Meet at the old place!','[shouting] We’ve lost it! Into the trees!'],
 dog:['[hushed, sharp] Quiet, hound! Somebody’s in the yard!','[whispering] What is it, girl? What’ve you heard?','[hushed] The dog never barks at nothing. Up, all of you.','[sharply] Listen to the dog! Someone’s out there!'],
 trail:['[shouting] I’ll take the book to the others!','[shouting] I’ve got the pay book! Don’t wait for me!','[breathless] The book’s safe with me! Go, go!','[shouting] The book goes with me! Slow them down!'],
 spike:['[shouting] They’ve spiked the gun! Rush the pit!','[outraged] That’s our gun! They’ve gone and spiked our gun!','[shouting] The gun’s dead! Blades, lads!','[shouting] We’ve lost the gun! Get in there!'],
 chute:['[shouting] Timber! Clear the gate, the chute’s gone!','[panicked, shouting] Logs! Logs! Get out of the way!','[shouting] The chute’s loose! Jump for it!','[shouting] Move! It’s all coming down!'],
 boiler:['[shouting] Get back! The boiler’s going up!','[panicked, shouting] She’s going to blow! Run!','[shouting] The boiler! Off the ship, all of you!','[shouting] Overboard! Now! She’s bursting!']
}
const captains={
 gate:['[commanding, shouting] Shields up! Hold the pay chest!','[bellowing] Close the gate! That chest does not move!','[coldly, loud] Hold the toll. Nobody passes for free.'],
 keep:['[commanding, shouting] Give them a volley! I’ll take the door!','[bellowing] Fire! Fire, and shut that vault!','[coldly, loud] One volley. Then leave them to me.'],
 mouth:['[commanding, shouting] Hold the jetty! Signal the sloop!','[bellowing] Get that sloop off! The rest of you, with me!','[coldly, loud] The jetty first. Then their boat.'],
 depot:['[commanding, shouting] Keep that brass gun singing! Hold the hill!','[bellowing] Load her again! They’ve got to climb to us!','[coldly, loud] Let them climb. Then let them have it.'],
 wreck:['[commanding, shouting] Boarders on the sand! Clear the main deck!','[bellowing] They’re coming up the side! Kick the ladders down!','[coldly, loud] This wreck is mine. Throw them off it.']
}
const parts=(set,who)=>Object.entries(set).flatMap(([event,texts])=>texts.map((text,i)=>({who:who[i],event:'camp-'+event,file:'bark/'+who[i]+'/camp-'+event,text:text.replace(/\[[^\]]*\]\s*/g,'').trim(),direct:text})))
export const campShouts=()=>[...parts(camp,four),...parts(captains,['captain-1','captain-2','captain-3'])]
// Whoever was tied up speaks once, when the rope is off.
const grateful={
 'Watchman’s clerk':'folk-2',Pedlar:'folk-1','Salt carter':'folk-3','Dispatch rider':'folk-4','Pay clerk':'folk-6','Ferry hand':'folk-1',
 Trapper:'folk-3','Miller’s lad':'young-1','Survey clerk':'folk-4',Assayer:'folk-2','Timber scaler':'folk-3','Factor’s runner':'folk-5','Mail carrier':'folk-4',
 'Pay courier':'folk-1','Mine clerk':'folk-2','Fur runner':'folk-5','Pack drover':'folk-6','Timber cruiser':'folk-3',Deckhand:'folk-1','Rail surveyor':'folk-6',
 'Post courier':'folk-5','River pilot':'folk-2','Mill foreman':'folk-3','Steamer stoker':'folk-1','Schooner mate':'folk-2','Canal pilot':'folk-6',Lightkeeper:'folk-5'
}
export function freed(camps,add){
 for(const c of camps){
  if(!c.prisoner)continue
  const [,,name,line]=c.prisoner,who=grateful[name]
  if(!who)throw Error('No voice for the '+name+' tied up at '+c.id)
  add('freed.'+c.id,line,who,'',line,'[relieved, out of breath] ')
 }
}
