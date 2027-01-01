// The road is different on foot, on the wing and from a boat. Replies follow
// the speaker's people. The listener's look selects the question they answer.
import {calendar,seasonAt} from '../season.js'
import {weatherAt} from '../skies.js'

const callers=['human','elf','dwarf','orc']
const advice={
 human:[
  'There’s a thing our people do at a strange door. We ask what a bed costs before we ask how the household is. You’ve time enough to ask both.',
  'An elf once showed me how to find north by the shape of a pine. I’ve been trusting the smoke from my own chimney. It works beautifully till I get round the bend.',
  'Will you settle something for me? A dwarf paid for his supper with a little brass weight. Every trader I’ve shown it to has tried to buy it. So I’m keeping it.',
  'When the last orc company came through they left us their marching song. The children have added seven verses. I’d give a fair bit to hear the end of the original.'
 ],
 elf:[
  'You measure this stretch in hours, I think. My mother spoke of it as the distance between the last white pine and the first sweet apple. I miss the apple tree.',
  'Listen, cousin. Hear the little space after the thrush finishes? There used to be another one answering from across the water. I leave him room.',
  'A dwarf taught me to put my ear to a beam before I cut it. You can hear a split the length of a finger. I’ve saved half a roof by that kindness.',
  'Your road crews sing the downbeat so the hammers fall together. From the far wood it sounds like one enormous heart. I sometimes walk out there to hear it.'
 ],
 dwarf:[
  'Human measures are a puzzle. A foot, a hand, a thumb. I dealt with two brothers once. The younger could make a profit just by getting the elder to take delivery.',
  'I’ve a question about elf work. How do you bend a green bough and know where the knot will sit in ten years? I need a drawing for anything beyond Thursday.',
  'You know the old rule. Two people check the span, the lighter crosses first. My sister has been bringing a sack of nails to every inspection since we were small.',
  'I like an orc on the far end of a crosscut saw. A good pull and a proper pause. Three cuts in a whole morning with the last one. He thought it was a contest.'
 ],
 orc:[
  'You folk shake hands to close a bargain. Good custom. Gives me one last chance to see if the hands that promised me a day’s work have ever held a shovel.',
  'I made fun of an elf’s little axe once. Once. By supper she’d cleared her bank and was sitting on mine, waiting for me to finish the joke.',
  'You count the nails. I’ll count the blows. Between us we can tell the foreman what that bridge really cost.',
  'Come close, kin. You see a crew eating in a circle, look for the gap. That’s where the last one in gets fed. Anyone closes it on you, send them to me.'
 ],
 gral:[
  'Float your hand below the surface. A little deeper. Feel the weed bend before a boat comes round the point. There is time to lift a line out of harm’s way.',
  'An elf gave me a leaf pressed flat between two boards. I gave her the shape of it back in shell. She said I’d counted every vein. I’d missed one.',
  'I’ve brought up dwarf work from the mud after a hundred winters. The oak was gone. The joints still held the shape of the boat.',
  'Tell me, do your rowers still stamp before the first pull? We feel it through the hull long before we hear the oars. A good warning for anyone working underneath.'
 ],
 krell:[
  'Your maps are very brave. One little stroke for the whole climb. From above I can see exactly where people stop to reconsider. There’s a bare patch in the grass.',
  'I know an elf who can name a tree from its shadow. We tried it at noon. Very short game.',
  'You build a stair that turns inside the wall. Clever. I landed on top of one and had to ask a child where the rest of it was.',
  'Seven ranks. No, eight. Who waves me down? The rear guard. Thought I’d dropped a feather. They’d carried it three miles. Here. I kept it.'
 ],
 vesk:[
  'You call that still water. Watch the seeds along the edge. One goes left. One goes right. Step between and the mud will take your boot.',
  'Your folk read the canopy. I read the roots. If we both say a tree is sick, sleep on the other bank.',
  'A dwarf lays a path. A hundred years of dry feet, he says. Fine work. This is the second summer. The creek slips round behind it.',
  'An orc bets a pair of boots he can cross my marsh in a straight line. He wins. Now he owes me a boat. It sits halfway up a spruce.'
 ]
}
// Some of the neighbours have a story of their own about a particular visitor.
// A shared piece of road lore is offered only until the traveller has heard it.
const personal={
 'boomhead.aino':[
  'You fold the bread round the meat. Smart. Keeps one hand free. Take a second slice. I won’t tell the drivers where it went.',
  'One of yours brought me a sprig of summer savoury. Said to use six leaves. Six. I laughed. Tried seven. Come here and taste why she was right.',
  'Dwarf crew came through. Twelve bowls. Twelve spoons. Thirteen men. Your cook ate from the pot. I keep a bowl for him now.',
  'Sit down, mok. You’ve got that look. Last one to eat. First one up to wash the pot. Sit. I’ve got the pot.'
 ],
 'casimir-saw-camp.odette':[
  'You bring a spoon in your boot. I know. I see the handle. Wash it before you put it in my soup.',
  'An elf showed me how to peel birch bark in one long strip. Made a fine cup. Held soup all the way to the stump. Then I learnt about seams.',
  'Your sawyers sharpen both ends of the spoon. One end for soup. One for the last bit of marrow. I keep one handy.',
  'Vak. Hold still. Pitch on your sleeve. There. Now go and sit by the dru. I’ve lent your good coat to a fool who came in wet.'
 ],
 'wasi-shingle-mill.callum':[
  'I remember the first human roof on this bend. Four rows of cedar, a row of birch where the cedar ran out, and an extremely confident chimney. The birch is still there.',
  'You hear it too, I think. The third tooth catches a little on the return. I set it in the spring, the morning the last ice went out. It has been correcting me ever since.',
  'The last dwarf to work here left me a gauge. Three marks on one side, and on the other, in a very small hand, a fourth. That is the one I use.',
  'One of your teamsters asked me to leave a branch on a post. Precisely at the height of a child’s shoulder. It took me until the first day of snow to understand. A mitten hook.'
 ],
 'scollard-toll-smithy.gaston':[
  'A human runner brings me a shoe. Just the one. Says the horse is in a hurry. Aye, I tell him. Send the other three feet along when they catch up.',
  'An elf asks for a pin to last a hundred years. I give her two. One for the job and one for the day she comes to tell me how it held.',
  'Count the nail holes. Six. Count the nails. Five. Aye, I know. Number six is keeping the handle on the kettle till we finish tea.',
  'Orc brought me a bent mail hook. Said, fix it by noon. Back at eleven with a hot pie. That, friend, is how you put a rush on good work.'
 ],
 'cedar-hider.edgar':[
  'Your folk make two copies of a debt. Wise. Now tell me. If one sinks, who keeps the other?',
  'You can hear the sap rise. So they say. Stay by the cedar a while. Tell me if you hear a footstep under it.',
  'A dwarf sets a seal so deep in wax I feel it through the page. Good. A thief can smooth the wax. The page remembers.',
  'Your scouts walk in each other’s tracks. Please. When you go, use mine. Let the men who count them think I leave alone.'
 ],
 'chain-strider.phineas':[
  'A human child asked me where the end of the chain goes at night. I put her hand here. Feel it tug. Both shores hold on while we sleep.',
  'An elf once gave me the note our chain makes in a crosswind. I had felt that note for eleven years. It is a kindness, to give a thing its name.',
  'Two dwarf smiths made the links. I can tell their work apart, here, through the deck. One of them strikes twice to finish. The other is certain the first time.',
  'When your folk board, the first one stamps. The rest come softly. I asked why. So that no one under the hull need be startled. I thank you for that.'
 ],
 'daoust-ridge-waystation.duncan':[
  'You wave both arms when you want a lift. Or help. Or when you like the view. Which is it today? One arm for the view, please. I can see you perfectly.',
  'How many shades of green can you name? I counted nineteen from the ridge. Wait. Twenty. One of them just moved. Yours?',
  'Three flights up here for one little brass mirror. Worth it! Your smith put a hole in the middle. I can aim the flash with one eye shut. Both, nearly.',
  'Who taught your scouts to whistle like that? I came down two hundred feet in one turn. Beautiful landing. Nobody saw it. They were all looking up.'
 ]
}

const turns={
 human:['In spring we put a plank across each rut for the hens. Then the first cart comes through and we start again.','Long light brings late callers. I keep one plate warm till I can’t see the gate.','I save the bruised apples for the last cart home. By then they’re halfway to cider.'],
 elf:['Wait till the young leaves open. The far bank will go green in a single afternoon, from the water up.','Take the shaded side. On a hot day you can tell which trees are in flower with your eyes shut.','The first red leaf always falls while I’m busy. It’s the second one that gets my attention.'],
 dwarf:['Thaw lifts the stones. I carry a small hammer and a larger list of things to set straight.','Best time for repairs. Long days, dry joints, and no decent excuse to stop before supper.','I put a chalk mark on every loose stone before the frost. If the marks meet, I close the road.'],
 orc:['First cart through the thaw takes a team. Second cart takes two. Guess which one the foreman sends me with.','Drink before the climb. Carry a cup for the one behind you. If they beat you to the top, ask for it back.','Stack the dry wood inside first. Anyone who says winter’s a long way off can sleep on the outside.'],
 gral:['When the ice lifts, the lake gives us back our lost things. I’ve had the same spoon back twice.','Warm at the surface, cold below the knees. Tie your line before you go in. Fingers forget the knot.','The water cools as the nights draw in. Tap the stones here. A little way below us, the old shore answers.'],
 krell:['Warm earth lifts the air. A good spring afternoon will carry me to the next ridge for the price of one jump.','The road shimmers at noon. From up there it looks like a stream. I’ve seen a very disappointed heron.','Low geese. High cloud. Keep a hand on your hat when you come out of the trees.'],
 vesk:['First frogs. Then black flies. Then people asking when the frogs will get round to eating the flies.','Walk where the sedge grows in clumps. Step on the clump, mind. The gaps belong to the water.','The reeds turn pale. A dry one rattles, a wet one folds. Listen before you put weight on it.']
}

// These four can actually make the walk with you. They tell the story
// differently from the relative who put you up to it.
const walkers={
 'granite-bench.aristide':[
  'granite-bench.winter-freight',
  'Why take the fiddle all that way?',
  'One loose board in the Bouchards’ kitchen. Play a low note. Up it comes, a third above. Eleven years I’ve tried to buy that board. I’ve offered to lay them a whole new floor.',
  'Mind the case when we cross the ditch. You can leave me in the water a moment. Maple takes a poor soaking.',
  'Do you remember that horse we passed? I tried the same tune on her yesterday. Two bars in and she came right up to the fence. Never let Delphine tell you I insulted that horse.'
 ],
 'harrow-cove.mrs-macrae':[
  'harrow-cove.grandmother-to-chapel',
  'Can’t someone else dust the chapel?',
  'Any fool can dust a pew. You have to know which names are cut into the underside before you go at it with a wet rag. I was married to one of them.',
  'Take the long side of the bend, dear. A slower slope and a better view. I’ll thank you to mention the view if anyone asks why.',
  'I found his initials on Thursday. Right where I told you. And below them, no bigger than a pea, the F he cut for me. I left a little dust in the grooves.'
 ],
 'beaudoin-homestead.zephirin':[
  'beaudoin-homestead.grandpere-walk',
  'What’s in the almanac?',
  'Ice out, first swallow, last frost. Seventy years of my father’s writing and mine on the same page. Onésime claims I’ve put a swallow down a month too soon.',
  'We’ll let Onésime do the talking when we get there. Then you open the book at the little blue thread. I want to see his face.',
  'He had a blue thread in his book too! Same day, same swallow. I’d forgotten I went round to his house that morning to show him.'
 ],
 'drovers-rest-camp.callum':[
  'mcivor-homestead.runaway-boy',
  'Where were you headed?',
  'I thought if I came back with a silver piece in my boot, Gran would let me sit with the hired men. Mind you, I’d have had to get the boot off first.',
  'Slow down a bit at the gate. I want to go in first. She’ll be watching from the window before we get there.',
  'Gran had two bowls laid when we got back. Did you see? She’d set a place for whoever brought me. I’m going to earn that silver here.'
 ]
}

export function roadsideReplies(place,o){
 if(!place.roadside||!o.lines)return
 const jobs=place.jobs?.filter(j=>j.giver===o.id)||[]
 const work=o.craft||o.role||(typeof o.trade==='string'?o.trade:'')
 const key=place.id+'.'+o.id,walk=walkers[key],own=personal[key]
 const companion=walk||place.jobs?.some(j=>j.steps?.some(q=>[q.to,q.who].includes(place.id+'.'+o.id)))
 if(!own&&!jobs.length&&!companion&&!o.deals?.length&&!o.trade?.sells&&!o.trade?.buys&&!/keeper|companion|guide|escort|tender|host|master|pilot|ferryman|carrier|driver|drover/i.test(work))return
 const people=o.people||o.race||place.race||'human',l=o.lines
 const pages={}
 const add=(key,line,say,when,shared=false)=>{
  const tale=shared?'road.'+people+'.'+key:null
  if(line)pages[key]={line,say,tale,when:tale?(p,w)=>!p.tales?.includes(tale)&&when(p,w):when}
 }
 for(const [i,visitor] of callers.entries()){
  add('guest'+visitor,(own||advice[people])[i],'What do you make of my people?',p=>(p?.look?.people||'human')===visitor,!own)
 }
 if(walk){
  const [id,ask,before,during,after]=walk
  add('walk',before,ask,p=>!p.jobs?.open?.[id]&&!p.jobs?.done?.[id])
  add('along',during,'Ready to walk?',p=>!!p.jobs?.open?.[id])
  add('back',after,'Remember our walk?',p=>!!p.jobs?.done?.[id])
 }
 const question='How are things on the road?'
 const conditions=w=>{
  if(l.winter?.length&&(seasonAt(w).snow>.35||calendar(w).season==='Winter'))return 'winter'
  if(l.rain?.length&&weatherAt(w.time,place.x,place.z).rain>.45)return 'rain'
  const h=((w.time+620)%2400+2400)%2400
  if(l.evening?.length&&(h>=1850||h<500))return 'evening'
  return calendar(w).season.toLowerCase()
 }
 for(const [i,k] of ['spring','summer','autumn'].entries())add(k,turns[people][i],question,(_,w)=>conditions(w)===k,true)
 for(const k of ['rain','evening','winter'])add('road'+k,l[k]?.[0],question,(_,w)=>conditions(w)===k)
 add('workday',l.hello?.[2]||l.again?.[1],'What keeps you busy?',p=>p.tales?.includes('met.'+place.id+'.'+o.id))
 for(const [i,j] of jobs.entries())add('since'+i,j.after,'How did things turn out with “'+j.title+'”?',p=>!!p.jobs?.done?.[j.id])
 return pages
}
