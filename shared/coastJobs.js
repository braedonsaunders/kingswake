import {find,ask,decide,at,go,end,tale,repair,carry} from './jobPages.js'
import {dens} from './greatBeasts.js'

const quarry=(beast,label,text)=>{
 const {x,z,r}=dens[beast]
 return {do:'slay',beast,x,z,r,label,text,log:text}
}
const verdict=decide('salt.court','“One family could live on that pan. The patients up the coast could live on it too.”',
 end('Let the family lease it.','An open pan','The picklers take turns at the fire. The smallest child has a chair as high as the pan.',{gold:15,metal11:1},'pan'),
 end('Stamp the hospice mark on it.','At cost','The last winter barrel goes to the hospice at cost. For once Adel can lick a spoon without counting.',{gold:12,surgeon:1},'spoon'))
const lid=at('kiln.market','Try the oven door','The first loaf comes out as long as a man. It takes four orcs to turn it round.',
 end('Put it on a plank.','A travelling supper','The plank goes round the tables. By the last one a man can lift it with one hand.',{gold:12,bannock:4},'loaf'),
 end('Build a second door at the back.','Two ends','A child at either end gets the heel. They meet halfway in a tunnel of crumbs.',{gold:13,metal10:2},'door',{cost:{wood:2}}))

export const coast=[
 // Stone Keel
 tale('lamp-wink','lamp.market','mystery','A Married Man','The light above the lower channel has taken to winking at the chimney blower.',
  'Would you tell that lighthouse to quit winking at me? I’m a married man.','Check the lens.',
  at('lamp.jeweller','Look through the spare glass','One green bubble. Through it, a single flame becomes two.',
   go('You winked first.','Tom closes one eye.',ask('lamp.market','I was closing one eye to see which of the two was doing it.')),
   go('That’s a steady light.','Tom grips the bench.',ask('lamp.market','Well, one of us is moving. Would you mind holding the square still?'))),
  decide('lamp.court','“The stonecutters want a perfect lens. The pilots know that green wink a mile off.”',
   end('Cut out the bubble.','Two clear lights','Tom has the little green eye set in a ring. He takes it home and introduces it to his wife.',{gold:18,metal13:1},'goblet',{need:'mining'}),
   end('Keep the flaw.','The low light','Boats can pick out the lower channel by the green bubble in the glass. Every dwarf on watch signs the pane.',{gold:15,oil:3},'shiplamp'))),

 // Crown Shore
 tale('salt-fog','salt.market','smuggling','Fresh Fog','Sim has lost a whole boatload of creditors. Their hats are still in his stall.',
  'Fresh fog! One jar will hide you from your creditors. Two will hide your creditors from you.','Buy a jar.',
  at('salt.market','Open the jar at the fish market','Now you’ve let the fog out. Still, there’s a pickled egg in the bottom.',
   {...go('Crack it.','An address under the shell.',find('salt.inn','Look for the creditors','At a table under the stairs three hatless men are counting jars. Each has a little slip of paper inside.')),cost:{gold:1}}),
  decide('salt.local','“They’re selling debts by the dozen. That egg had your name on it.”',
   end('Eat the paper.','A clean plate','Adel serves her next dozen on paper. Half the street comes in for seconds.',{gold:9,food:3},'dish'),
   end('Buy the lot for a crown.','The cost of fog','Sim hangs three hats on his fence. The owners come round weekly to pay you rent.',{gold:14,ink:2},'hat_felt',{cost:{gold:1}}))),
 tale('salt-pan','salt.local','build','The Brine Lease','A fire burns under a dry pan. Three children sit round it with spoons.',
  'We boil down old pickle now. I lent the last good pan to a family on the quay. The steward wants it back by supper.','Look at the broken one.',
  find('salt.general','Scrape the pan','A deep cut through the bottom, exactly the width of a tax stamp.'),
  repair('salt.pier','Rivet a patch over the stamp',{bar:1,wood:2},'The first crystals form round a little crown.'),verdict),
 tale('salt-mile','salt.court','trial','A Horse of Salt','A rider pays his toll in salt. His horse is white going out and brown coming home.',
  'He swears it’s the same load each time. Go past the stables and tell me what the horse weighs.','Follow the white prints.',
  find('salt.stable','Brush the saddle pad','Salt packed into the lining. A small tongue has worn a hole through the cloth.'),
  at('salt.pier','Look under the loading ramp','Six deer calves lick the horse’s knees. The rider leaves the reins in your hands.',
   end('Cut the lining out.','A public lick','The calves wait at the ramp each morning. The rider brings a brush.',{gold:11,cloth11:1},'horse',{need:'hands'}),
   end('Charge him for six passengers.','A difficult crossing','Vanna keeps the ticket. Six little prints and one large one stand in place of a signature.',{gold:15},'ledger'))),
 tale('salt-fin','salt.local','battle','The Split Paddle','A paddle blade comes ashore with twelve inches of tooth in it.',
  'Old Iron-Jaw has the other half. My boy was in that boat. I need to know how far he got.','Follow the wake against the wind.',
  quarry('ironjaw','Lead Old Iron-Jaw onto the shoal','The second blade floats up. The boy has scratched a map to a shelter into the wood.'),
  decide('salt.market','“He came home in a Vesk boat. He won’t go near a paddle now.” Sim holds the two halves together.',
   end('Hang them over the stall.','The way home','A dozen children learn to read the map. The boy shows them where to put in.',{gold:28,wood11:3},'board'),
   end('Carve them down to spoons.','Supper ashore','At the first meal he asks for the big spoon. His mother eats with her hands.',{gold:26,stew:4,ribs:1},'spoon'))),

 // Ash Isle
 tale('kiln-loaf','kiln.court','build','Two Heels','The communal oven has eaten its third shovel.',
  'The floor pitches down to the fire. The last cook went halfway in after his bread. Have a look while it’s cold.','Inspect the oven.',
  find('kiln.inn','Pull the shovels free','The bottom course is laid on end. Under it, three warm little beds for the yard dogs.'),
  repair('kiln.inn','Lay a level course above the beds',{stone:4,wood:2},'The dogs move in again before the mortar sets.'),lid),
 tale('kiln-hide','kiln.market','feud','A Vote in Leather','An orc may vote once for each burn earned at the ovens. Dura has none.',
  'I carry the hot trays. The cutter made me gloves. Now the men at the moot want to count my hands for nothing.','Ask to see the first pair.',
  find('kiln.tanner','Unpick the lining','Under the leather are seventeen layers of other hands. Each bears the mark of a different kiln.'),
  decide('kiln.court','“Seventeen hands on one woman. How many votes do you make that?”',
   end('One for the pair.','Hands up','The next vote is a show of gloves. Dura gets a seat by the door so the carriers can pass her their trays.',{gold:13,leather:3},'glove'),
   end('Call all seventeen to the moot.','A crowded bench','The oldest is carried in on a door. She votes to move the moot downstairs.',{gold:10,cloth10:2},'bench'))),
 tale('kiln-letter','kiln.local','delivery','The Last Firing','A brick turns up addressed to the nail seller at Ashen Spit.',
  'It’s my sister’s hand. She wrote on wet clay because I kept burning her letters. It’ll weigh less if you take it.','Carry the brick.',
  carry('ash.market','A fired letter','Kitto brings a matching brick from under his bed. Side by side the two make a mould for a hinge.'),
  decide('kiln.local','“A hinge. We’ve been writing about which of us owns the door.”',
   end('Hang it to open both ways.','A double hinge','The door swings into both rooms. Twice a day it knocks down exactly the same chair.',{gold:20,metal10:2},'door',{need:'hammer'}),
   end('Give each a mould.','A pair of hinges','The first doors go up for sale on the quay. One has a handle on each side. The other has two on the left.',{gold:18,tools:3},'hammer'))),

 // Valnairia
 tale('pine-mast','pine.court','trial','Which End Goes Up','A Krell pilot refuses a mast that three elven surveyors have passed.',
  'She says it has a head for heights. She says it like a curse. Show me which end she means.','Inspect the top.',
  find('pine.fletcher','Sight down a shaving','The grain winds to the left. A shaft cut from the tip screws itself out of your hand.'),
  at('pine.pier','Test the timber under load','On the dock the mast rolls straight. Under sail it would wind the rigging tight.',
   end('Split it along the twist.','A pair of spars','Two matching spars lie cheek to cheek. The pilot orders the pair for a ship with wings.',{gold:18,wood12:2},'woodpile',{need:'logging'}),
   end('Turn it into a windlass.','A natural turn','The pilot takes the handle off. Now the yard hands have to stop it winding up the quay.',{gold:16,ribs:2},'windlass'))),
 tale('pine-pitch','pine.market','rescue','The Amber Sleeve','Somebody is tapping inside a sealed barrel of rosin.',
  'Three taps when it warms up. Nothing when it cools. My apprentice has been missing since we put the lid on.','Warm the lid.',
  at('pine.healer','Soften the pitch','One sleeve floats to the top, stiff with pitch. Three taps come up through the floor.',
   {...go('Tap three times back.','A voice answers under the house.',ask('pine.local','“I sent him under for a wedge. He’s grown since last spring.”')),need:'hands'}),
  decide('pine.market','“Lift my floor or dig under my best pine. Quick.”',
   end('Pry the boards up.','A short measure','Myrtle marks his height on the wall. The new hatch is an inch wider than his shoulders.',{gold:14,cloth12:2},'sleeve',{need:'hammer'}),
   end('Follow the roots.','The long way out','The boy comes out holding a pine cone. Myrtle finds it planted in the hole next morning.',{gold:16,salve:2},'planter',{need:'shovel'}))),
]
