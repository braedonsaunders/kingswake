// Digits are permanent muster numbers, in the same order as the figures on deck.
// Each pair shares an event, but each hand records only their own words.
export const crewCast=['bosun','gunner','qc-pierre','topman','qc-don','qc-kasandra','qc-louis','qc-old']
export const crewKey=(event,i)=>'aboard-'+event+'-'+i
export const watchWords={
 quiet:'Leave the last bowl here. I’ll sit with you a while.',
 cards:'Four kings. Count them yourself. What do you mean, you’ve got one too?',
 lively:'To the cook! Only one of us who can bring the whole watch running.',
 mutter:'We’re going short again. I’ve started sleeping with my boots on.',
 ashore:'I’ve packed my bag. Next port, meet me at the bar before I go.',
 stay:'All right. Stow my bag. Tomorrow you and I take the first watch together.',
 goodbye:'Keep my cup on the hook. If I hear your bell I’ll come down to the pier.',
 bellBye:'Listen for three knocks when you sail by. I’ll be listening too.',
 kiteBye:'Look for a red tail above the roofs. I promised her I’d learn.',
 seamBye:'I’m taking my hammer ashore. There’s a plank there I want to see again.',
 low:'We used to pass the bucket. Now I run the length of the ship with it.',
 weary:'Every empty hammock means a shorter night for somebody.',
 fair:'I’ve put my share by. One more voyage and I can buy my sister a boat.',
 steady:'I’ll mind the sheets. Go and see who’s winning at cards.',
 high:'Hear that? One pull and the whole sail’s up.',
 eager:'I took the dog watch. Three of them offered to take it with me.',
 hungry:'All we had for dinner was the bell. Bring rations.',
 cold:'I can’t feel the rope. Put timber in the hold.',
 fed:'Pass the pot. I’ll take the next watch.'
}
export const crewCalls={
 land:[
  ['30','[long hail] Land ahead!','[calling back] How much of it?'],
  ['20','[pleased] Terre en vue!','[dry] Good. I could use a walk.'],
  ['31','[calling down] Roofs through the trees!','[bright] Find me one with a chimney going.'],
  ['65','[excited] On arrive! Je vois le quai!','[teasing] Descends donc, tu vas le voir de plus près.']
 ],
 course:[
  ['03','[firm] Steady on this heading.','[even] Steady she goes.'],
  ['24','[projecting] On garde le cap!','[brisk] Compris!']
 ],
 weigh:[
  ['02','[sharp] Heave short!','[with effort] She\'s breaking out!'],
  ['30','[calling down] Anchor\'s clear!','[booming] Get it snug against her!'],
  ['54','[loud] Encore un coup!','[straining] Envoye! Elle lève!']
 ],
 anchor:[
  ['02','[booming] Let go the anchor!','[shouting back] Letting go!'],
  ['30','[calling] Chain\'s running free!','[firm] Mind your feet!'],
  ['41','[satisfied] She\'s holding.','[relieved] So am I. Pass me a hand.']
 ],
 sail0:[
  ['03','[loud] Take it all in!','[calling] Down she comes!'],
  ['25','[urgent] Amène la voile!','[loud] Lâche pas ton bout!']
 ],
 sail1:[
  ['02','[sharp] Shorten sail!','[with effort] Haul away!'],
  ['31','[loud] Take a reef in her!','[answering] A reef it is!']
 ],
 sail2:[
  ['03','[projecting] Half sail!','[calling back] Half sail, aye!'],
  ['20','[shouting] La moitié!','[firm] Make fast there!']
 ],
 sail3:[
  ['03','[booming] Give her every stitch!','[delighted] Look at her go!'],
  ['21','[calling] All plain sail!','[teasing] Mind my washing!'],
  ['64','[exuberant] Toutes voiles dehors!','[chuckling] Tiens ta tuque!']
 ],
 make:[
  ['03','[bright] Hoist away!','[with effort] Up she goes!'],
  ['52','[calling] Hisse la grand-voile!','[loud] Tire de ton bord!']
 ],
 burst:[
  ['02','[rhythmic] All together now!','[straining] Heave!'],
  ['31','[urgent] Give us a hand on this fall!','[with effort] I\'ve got it. Pull!']
 ],
 blown:[
  ['20','[breathless] Give us a minute.','[dry] You\'ve got half of one.']
 ],
 oars:[
  ['02','[measured] Out oars!','[calling back] Give us the stroke!'],
  ['31','[rhythmic] Reach out!','[with effort] And pull!']
 ],
 back:[
  ['01','[urgent] Back water!','[loud] Backing!']
 ],
 steam:[
  ['02','[calling down] Ahead on the engines!','[muffled shout] Ahead, aye!'],
  ['64','[pleased] Ça roule en bas!','[wry] On l\'entend, merci.']
 ],
 stop:[
  ['02','[sharp] Stop her!','[calling back] Engines stopped!']
 ],
 storm:[
  ['30','[urgent hail] Black line on the water!','[shouting] Squall coming! Hang on!'],
  ['21','[alarmed] Ça vient vite, tabarnac!','[urgent] Get those hatches shut!'],
  ['32','[loud over wind] White water coming at us!','[shouting back] I see it! Get down!'],
  ['54','[urgent] Ça va brasser!','[sharp] Attache le monde avant les barils!']
 ],
 clear:[
  ['21','[quiet relief] Worst is past.','[dry] Don\'t tell it where we are.']
 ],
 night:[
  ['03','[low call] Set the night watch.','[soft reply] I\'ll take the first.'],
  ['27','[gentle] Allume les fanaux.','[warm] C\'est fait.']
 ],
 brace:[
  ['01','[shouting] Brace for it!','[urgent] Get down!']
 ],
 aground:[
  ['30','[alarmed] Bottom!','[sharp] Take the way off her!'],
  ['21','[incredulous] On est pris, câlice!','[dry] Well, she won\'t drift.']
 ],
 enemy:[
  ['30','[long hail] Sail in sight!','[intent] Watch her colours!'],
  ['31','[alarmed] Hostile sail!','[commanding] Hands to quarters!'],
  ['20','[quickly] Y en a qui nous cherchent!','[grim] Let them find us ready.'],
  ['54','[urgent] Du monde armé!','[sharp] À vos postes!']
 ],
 fled:[
  ['30','[calling] Lost sight of them!','[firm] Keep looking.']
 ],
 crew:[
  ['10','[commanding] Man the guns!','[booming] Lively there!'],
  ['15','[sharp] Clear the tackles!','[loud] Tout est prêt!']
 ],
 round:[
  ['12','[commanding] Round shot!','[calling] Ball coming up!']
 ],
 chain:[
  ['13','[sharp] Chain shot!','[calling back] Take the sticks out of her!']
 ],
 grape:[
  ['12','[commanding] Load grape!','[shouting] Grape, aye!']
 ],
 hot:[
  ['10','[urgent] Hot shot!','[warning] Wet the wad first!']
 ],
 readyleft:[
  ['10','[shouting] Port guns ready!','[projecting] Stand clear of the recoil!'],
  ['21','[loud] Paré à bâbord!','[sharp] Wait for it!']
 ],
 readyright:[
  ['10','[shouting] Starboard guns ready!','[warning] Mind the breech!'],
  ['51','[loud] Paré à tribord!','[firm] Hold your fire!']
 ],
 left:[
  ['12','[sharp] Port battery away!','[with effort] Haul her in!'],
  ['01','[booming] Port side!','[commanding] Sponge out!']
 ],
 right:[
  ['12','[sharp] Starboard away!','[calling] Bring up powder!'],
  ['01','[booming] Starboard side!','[commanding] Stop the vent!']
 ],
 deck:[
  ['12','[sharp] Deck gun away!','[calling] Pass the rammer!'],
  ['01','[warning] Clear behind!','[commanding] Swab her out!']
 ],
 good:[
  ['31','[excited] Struck her fair!','[pleased] Same elevation!'],
  ['21','[laughing] En plein dedans!','[brisk] Load again!']
 ],
 miss:[
  ['31','[calling down] Over her!','[sharp] Lower a touch!'],
  ['21','[dry] Fish for dinner.','[annoyed] Watch the fall of shot.']
 ],
 hit:[
  ['01','[urgent] We\'ve been hit!','[sharp] Check below!'],
  ['20','[alarmed] Un boulet dans la coque!','[booming] See to the damage!'],
  ['31','[startled] Splinters!','[urgent] Cover your eyes!']
 ],
 below:[
  ['20','[shouting up] Hit below the waterline!','[urgent] Man the pump!'],
  ['50','[alarmed] L\'eau rentre en bas!','[commanding] Get a plug in it!']
 ],
 pump:[
  ['02','[rhythmic] Both hands to the pump!','[strained] Keep her going!'],
  ['41','[urgent] On pompe, tabarnac!','[with effort] Give me the handle!']
 ],
 dry:[
  ['20','[deadpan] Shall I fetch some water first?','[stern] Mind your tongue.']
 ],
 fire:[
  ['30','[alarmed] Fire on deck!','[booming] Buckets up!'],
  ['21','[shouting] Au feu! Au feu!','[urgent] Keep it off the powder!'],
  ['05','[urgent] Smother it!','[strained] La couverture! Vite!']
 ],
 fireout:[
  ['20','[breathless] Fire\'s out!','[firm] Soak it again.']
 ],
 mast:[
  ['30','[alarmed] Mast going over!','[shouting] Clear the rigging!'],
  ['21','[urgent] Le mât tombe!','[sharp] Loose the stays!']
 ],
 wound:[
  ['02','[urgent] Someone\'s hurt!','[breathless] I\'ll get a bandage.'],
  ['51','[worried] Y a du sang partout!','[steady] Press here. Hard.']
 ],
 repair:[
  ['02','[commanding] Get the tools out!','[calling] Hammer and wedges!'],
  ['41','[calling] Du goudron pis de l\'étoupe!','[projecting] Coming down!']
 ],
 mended:[
  ['20','[pleased] That\'ll hold.','[wry] Write your name on it.']
 ],
 bad:[
  ['21','[strained] Encore un coup pis on coule!','[urgent] Keep pumping!']
 ],
 lost:[
  ['02','[desperate] She\'s going down!','[shouting] Over the side!'],
  ['31','[alarmed] We\'re sinking!','[urgent] Grab something that floats!']
 ],
 board:[
  ['01','[booming] Stand by to board!','[warning] Watch the gap!']
 ],
 smoke:[
  ['03','[calling] Smoke away!','[warning] Keep clear astern!']
 ],
 claw:[
  ['02','[sharp] Claw away!','[warning] Mind the line!']
 ],
 keg:[
  ['03','[urgent] Keg over!','[shouting] Keep her moving!']
 ],
 won:[
  ['01','[exultant] She\'s ours!','[laughing] Then they can scrub her!'],
  ['23','[delighted] On les a eus!','[excited] Three cheers for the captain!']
 ],
 sunk:[
  ['30','[loud] She\'s gone under!','[serious] Look for heads in the water.'],
  ['21','[relieved] That did it.','[quiet] There goes a captain.'],
  ['54','[awed] Le capitaine aussi?','[somber] J\'ai pas vu de chaloupe.']
 ],
 pier:[
  ['23','[incredulous] Tabarnac, c\'est un quai!','[wry] We could\'ve tied up to it.'],
  ['65','[mischievous] On garde le quai?','[dry] Juste le bout qu\'on a ramassé.']
 ],
 behind:[
  ['30','[urgent] You\'ve left someone back there!','[calling] Wave so they see us!'],
  ['21','[calling] On en oublie un!','[exasperated] Count again, starting at one.']
 ],
 overboard:[
  ['01','[alarmed] Captain overboard!','[shouting] Throw a line!'],
  ['23','[urgent] À l\'eau!','[calling] Grab the rope, Captain!'],
  ['54','[calling] Une bouée!','[dry] On vient de laver le pont.']
 ],
 rich:[
  ['10','[amused] Did you see that purse?','[conspiratorial] Ask for your wages now.'],
  ['23','[pleased] On est riches!','[dry] The captain is.'],
  ['67','[hopeful] On mange du bœuf ce soir?','[amused] On peut regarder du bœuf.']
 ],
 spoon:[
  ['01','[puzzled] Lost my spoon again.','[dry] Try your boot.'],
  ['01','[surprised] Found it in my boot.','[suspicious] Which boot?'],
  ['01','[bewildered] Both boots had spoons.','[annoyed] One of those is mine.'],
  ['01','[apologetic] Here’s your spoon.','[deadpan] That’s my boot.']
 ],
 chat:[
  ['12','[curious] Were you born on the lake?','[dry] Ma mère a préféré l\'hôpital.'],
  ['30','[hopeful] Ever think of settling down?','[thoughtful] Every time we drop anchor.'],
  ['20','[casual] What did you do before this?','[quietly] Slept through the night.'],
  ['13','[suspicious] Is that my good knife?','[hesitant] How good was it?'],
  ['02','[sniffing] Is that fresh paint?','[amused] On your trousers, yes.'],
  ['31','[curious] You get a letter at the last stop?','[warm] A little hand traced on a page.'],
  ['45','[curious] T\'as pris quoi hier?','[deadpan] Un coup de soleil.'],
  ['56','[teasing] T\'as écrit à ta blonde?','[sheepish] J\'attends qu\'elle m\'écrive son adresse.'],
  ['67','[hopeful] Ça mord?','[dry] Les mouches, oui.'],
  ['74','[mild] Qui a pris le dernier beigne?','[mouth full] Aucune idée.'],
  ['10','[softly amused] You trust him with a needle?','[wry] That\'s his sleeve sewn to the sail.']
 ],
 murmur:[
  ['03','[hushed] Anything moving?','[whispering] Just the stars.'],
  ['12','[quietly] Did you hear that?','[reassuring] A loon. Other side of the bay.'],
  ['20','[hushed] Coffee still warm?','[sleepily] Cup is.'],
  ['31','[quietly] Light way out there.','[gentle] Somebody else up late.'],
  ['45','[murmured] Tu dors?','[sleepily] Je surveille en dedans.'],
  ['76','[hushed] Va te coucher.','[softly] Encore une étoile filante.']
 ]
}

// Same permanent muster numbers as watchKinds. The hand at the lead
// does not become a different speaker when sent to the pump.
export const orcWatch=['orc-m1','orc-f1','orc-m2','orc-m3','orc-m4','orc-f2','orc-m5','orc-m6','orc-x1']
const watches={orc:orcWatch}
for(const people of ['dwarf','elf','gral','vesk','krell'])watches[people]=orcWatch.map(v=>people+v.slice(3))
export const muster=people=>watches[people]
