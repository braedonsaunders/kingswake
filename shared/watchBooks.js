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
