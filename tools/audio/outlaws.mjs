import {companyVoice,vaultOrders} from '../../shared/factions.js'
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
export const campShouts=()=>[...parts(camp,four),...parts(captains,['captain-1','captain-2','captain-3']),...companyShouts(),
 ...Object.values(vaultOrders).map(({who,event,text})=>{
  return {who,event,file:'bark/'+who+'/'+event,text,direct:'[shouting orders over a fight] '+text}
 })]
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

// Each column follows one hand through a whole encounter. Even a deserter
// ought to sound like the fellow who offered you terms at the gate.
const companies={
 grubb:{
  challenge:['May I see your appointment?', 'Halt, please. That was the polite one.', 'Weapons in the basket. You’ll get a number.'],
  seen:['An arrival! Open a file!', 'There! The one without a receipt!', 'Visitor coming in the tradesmen’s way!'],
  run:['Ring for assistance!', 'Bell, please! With some feeling!', 'I’ll ring. You mind the till!'],
  bell:['Second shift! Report for duty!', 'All hands! Yes, even on your half day!', 'That ends the dinner hour!'],
  attack:['With our compliments!', 'Mind the ink!', 'One at a time, please!'],
  flee:['Forward my letters!', 'I resign! Effective immediately!', 'Somebody clock me out!'],
  yield:['I submit. Where do I sign?', 'I give up. May I sit down?', 'Take the till. Leave me the photograph.'],
  bargain:['Shall we agree on a figure before anybody limps?', 'A word about your account, if you’ve a moment.', 'We take crowns. We’ll also hear a good excuse.'],
  idle:['I charged a man for the stamp on his own ransom. He asked for two.', 'I robbed the tax collector. He took a third of it straight back.', 'Grubb gave me a raise. I’m to stand on the box now.'],
  boast:['I once got a widow to pay us for being early.', 'See this waistcoat? I stole it off a man who was wearing it.', 'I keep two sets of books. Grubb thinks it’s three.']
 },
 pines:{
  challenge:['Easy there. Back out in your own tracks.', 'Hear that dog? She’s asking nicely.', 'Stop at the stump. Nan can see you from there.'],
  seen:['Brush moving. Against the wind.', 'Fresh tracks! Still got feet in ’em!', 'There! See where the jays got up?'],
  run:['Get the bell. I’ll mind the trail.', 'I’ll ring. Hold the dog!', 'One good pull! Wake the whole cut!'],
  bell:['Axes out! Come in from the bush!', 'Up, all of you! Nan needs hands!', 'Drop the saw! Trouble in the yard!'],
  attack:['Timber!', 'Take the low side!', 'Watch me split this one!'],
  flee:['Into the cedars! Spread out!', 'Come on, girl! We’re going home!', 'Save your necks! Leave the tools!'],
  yield:['I’m finished. Let me keep my fingers.', 'I quit. Don’t hurt the dog.', 'There’s my axe. I’ll sit on my hands.'],
  bargain:['We can talk here. Don’t like a roof over a bargain.', 'Pay us to go and you’ll never hear us leave.', 'Nan said to hear you out. Make it short.'],
  idle:['I dropped a pine clean between two tents. Both men slept through it.', 'That dog tracked a ham six miles. Last half mile it was inside a bear.', 'I can tell you what a man weighs from the snow in his tracks.'],
  boast:['I built my first cabin with one arm in a sling. Door’s a little high.', 'Nan taught me to walk quiet. I’ve stepped on three owls.', 'I beat a beaver in a cutting race. He got me on the hauling.']
 },
 chain:{
  challenge:['Halte là! Pas un sou, pas de passage. Toll first.', 'Hé, toé! On passe pas gratis chez Bell.', 'Reste là, mon ami. I can count your pockets from here.'],
  seen:['À gauche du poteau! I see you!', 'Ostie, y en a un dans la cour!', 'Hé! Notre argent s’en va à pied!'],
  run:['La cloche! Garde la corde! Don’t let them cut it!', 'Couvre-moé, j’m’en vais sonner!', 'La corde, câlisse! Vite!'],
  bell:['Debout, les gars! Both watches to the gate!', 'Tout le monde dehors, tabarnak!', 'Venez donc gagner votre part!'],
  attack:['Serrez les rangs!', 'Tiens, mon tabarnak!', 'Celle-là, c’est pour Bell!'],
  flee:['Décrochez! Back to the boats!', 'Crisse, j’sacre mon camp!', 'Lâche le sac! Sauve-toé!'],
  yield:['J’dépose mon arme. Easy now.', 'C’est beau, c’est beau! J’me rends!', 'Doucement! C’est mon bon bras.'],
  bargain:['On vient jaser. Pay the toll and we’ll turn back.', 'Combien pour avoir la paix? Bell says you can afford it.', 'Ça reste entre nous. Pay up and I’ll say we got lost.'],
  idle:['J’y ai chargé le retour aussi. He’d only come back for his hat.', 'Le curé m’a payé avec une bénédiction. Câlisse, ça marche!', 'Il manque une piastre. Don’t look in the bag. I heard it.'],
  boast:['Six pieds de chaîne, pis j’ai arrêté un vapeur. The fog helped.', 'Bell disait que j’oserais pas faire payer ma mère. A m’a payé en claques.', 'J’y ai vendu sa propre ancre. Pis y m’a donné un pourboire!']
 },
 cinder:{
  challenge:['Far enough. Show me both hands. Slowly.', 'Stop there! You carrying a light?', 'Stay outside till I know what’s in that bag.'],
  seen:['Movement in the yard! Get clear of the kegs!', 'Eyes up! We’ve got company!', 'Somebody’s in! Who left that open?'],
  run:['Straight to the bell. No sparks!', 'I’ll take the rope! You take the lid!', 'Bell! Quick, while we’ve got one!'],
  bell:['Tools down! Rally on the bell!', 'Wake up! There’s a fight on!', 'Out of bed! Kiln wants everybody!'],
  attack:['Stand clear!', 'Hot enough yet?', 'Duck, lads!'],
  flee:['Clear the yard! Go!', 'Forget the wages! Run!', 'I know that smell! Out!'],
  yield:['I’m through. Hands up. See?', 'I give in! Don’t strike a light!', 'All yours. I’ll just back away.'],
  bargain:['The longer we talk, the shorter that fuse looks.', 'I’d sooner carry coins home than carry him. What’ll you offer?', 'Make me an offer while the boss is in a good mood.'],
  idle:['I fired a batch of brick so hard the mason wore out two houses on it.', 'I once lit a stove from the next hill. They had to move the stove.', 'I can judge heat with the back of my hand. This hand.'],
  boast:['Old Kiln trusted me with the only dry match in camp.', 'See these eyebrows? Grew the pair of ’em in a week.', 'I blew a door clean off its hinges. Didn’t wake the baby upstairs.']
 },
 gull:{
  challenge:['Hold there, lovely. Let’s see what you’ve brought us.', 'Wrong turn, duck! Unless you’re here to be robbed.', 'Password! No, it changed when I saw your coat.'],
  seen:['Look alive! Here comes supper!', 'There! Dibs on the boots!', 'Visitors! Hide the good spoons!'],
  run:['Ring the bell! Let Kit in on the joke!', 'Off to the bell! Save me a share!', 'Give it a pull! They’ll think it’s dinner!'],
  bell:['Up you get! Rich pickings!', 'Come on out! I found us a purse!', 'All hands! Last one up gets the socks!'],
  attack:['Catch, darling!', 'Keep smiling!', 'Bet you felt that one!'],
  flee:['Every gull for itself!', 'I’m off! Tell Kit I was magnificent!', 'Leg it! We’ll lie about it later!'],
  yield:['You win. Can I buy my boots back?', 'Mercy, duck! I was only here for the singing.', 'I give up! Always did like your side.'],
  bargain:['What’s a quiet afternoon worth to you, lovely?', 'Make us an offer. Kit’s got a wedding to pay for. Possibly two.', 'A few crowns and we’ll swear we never found you.'],
  idle:['I won a boat at cards. Had to wait till spring to see which end was up.', 'I sold Kit a map of the bottom. Just a blue bit of paper.', 'I kissed the harbourmaster while the lads stole his dock.'],
  boast:['I taught a gull to fetch rings. Mind you, there’s a finger now and then.', 'I got married twice on the same ticket. Both captains cried.', 'Who pinched the bell off the fog boat? Go on. Ask me how.']
 }
}
const direction={
 challenge:'calling a halt',seen:'shouting a warning',run:'urgent, running',bell:'bellowing over a bell',
 attack:'short battle cry',flee:'panicked, breathless',yield:'winded, hands raised',
 bargain:'calling across a landing',idle:'by the fire, dry',boast:'quietly showing off'
}
function companyShouts(){
 return Object.entries(companies).flatMap(([id,parts])=>Object.entries(parts).flatMap(([key,lines])=>lines.map((text,i)=>{
  const {who,event}=companyVoice(id,key,i)
  const accent=id==='chain'?', Québécois accent':''
  return {who,event,file:'bark/'+who+'/'+event,text,direct:'['+direction[key]+accent+'] '+text}
 })))
}
