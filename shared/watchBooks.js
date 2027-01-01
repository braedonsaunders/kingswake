import {watchBook} from './orcLaw.js'

export const dwarfLaw=watchBook('dwarf',['cairn','lamp','crown'],`
weapon Stow it. Six people in reach of that.|Edge away, bren. Count your neighbours.
warn I've asked once already. Put it up!|Last warning. Mind the cost.
start Stop there! Watch, close up!|Runner! Take both ends!
chase Two abreast! Shut the lane!|Cut the corner and gain a length!
lost Lost sight! Check the turn!|Out of my reach. Who's got them?
search Try every gap a shoulder wide.|Quiet a moment. Count the steps.
found There, same stride!|Got them again. Come round!
shoot Clear a straight line! Firing!|Down below my elbow!
hit That's dented me!|Ow! Through two layers!
fallen Guard down, bring four hands!|One short! Help them up!
help Need a second pair here!|Watch! Double the numbers!
abandon Break off and count back in.|No more time for this one. Turn.
post Back on the mark.|Here for the balance of my shift.
arrest In custody now. Walk with me.|Taken. Keep an even pace.`)

export const elfLaw=watchBook('elf',['oak','bell','pine'],`
weapon Sheathe it while there is peace.|Please lower your weapon.
warn I can allow you no more time.|That was your last warning.
start By the watch, halt!|Stand still, please!
chase Keep the runner in sight!|Circle ahead of them!
lost Gone from view!|I have lost the trail.
search Listen for a change of step.|Look beyond the nearest shelter.
found There, moving again!|I have them in sight!
shoot Clear my aim!|Keep low, I am firing!
hit Ah, they've struck me!|I'm hurt. Stay close.
fallen One of ours has fallen!|Help our friend here!
help Watch, come to my side!|I need help here!
abandon The trail ends here. Return.|Let them go. Back to the post.
post On watch once more.|Back where I belong.
arrest You are under arrest. Come quietly.|Walk beside me. You're in custody now.`)

export const gralLaw=watchBook('gral',['white'],`
weapon Lower the weapon. There is time.|Put the sharp thing away.
warn I will ask no more.|This is the last warning.
start Stop. The watch is here.|Stand where you are!
chase Follow the heavy steps.|Keep close behind.
lost The sound is gone.|I have lost them.
search Omm. Let me hear.|Feel for movement.
found I know those feet!|There. Close again.
shoot Get low. I will fire.|Stay out of my way. Firing!
hit I have taken a blow.|That has cut me.
fallen One of us is down.|Lift our friend gently.
help I need you here!|Come to my voice!
abandon Let the trail go.|Come back to the post.
post I am in my place again.|I stand watch here.
arrest I take you into custody.|You are under arrest. Come with me.`)

export const veskLaw=watchBook('vesk',['veil','tarn'],`
weapon Stow it, please. We value peace.|I advise an empty hand.
warn Last chance to settle this quietly.|My patience ends here.
start Stand still for the watch!|Stop. All ways close.
chase Press them to the side.|Keep the exits in sight.
lost They slip away.|I lose the trail here.
search A quiet search, please.|Test the hiding places.
found There. The same step.|In sight again.
shoot Clear my shot, please!|Stay low. I fire.
hit Ah! A costly blow.|They cut me.
fallen Watch down. Make space!|Help our fallen one.
help I need hands here.|Watch, to my side!
abandon Leave it. The cost is high.|End the search. Come back.
post In my place again.|I resume the watch.
arrest You are in custody. This way, please.|Under arrest. Keep your hands open.`)

export const krellLaw=watchBook('krell',[],`
weapon Down with it! People coming through!|Stow it. I saw you draw!
warn Last warning! Quick!|I'm done asking. Put it up!
start Watch! Stop right there!|Runner! Right here!
chase I'll get ahead!|Faster! Take the turn!
lost Gone! Who saw where?|Lost them! Look high!
search Quiet now. Ra.|Check above you first.
found Kir! Found them!|Here! Same one!
shoot Down! Shot coming!|Clear my aim! Quick!
hit Ah! Caught me!|Ow! Through the coat!
fallen One down! Get over here!|Watch hurt! Help!
help Tek! I need a hand!|Watch! Quick, over here!
abandon Break off. Back we go.|Lost the race. Come in.
post Back on my feet. On watch.|Here again. Who beat me?
arrest Caught you! Under arrest.|You're in custody. Stay close.`)
