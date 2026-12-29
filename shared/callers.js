// Who comes to a town of one's own after dark without having been asked. One of
// them wants the food. The others want whatever is nearest to the boat.
const bears=['Buttons','The Landlord','Auntie','The Bishop','The Treasurer','Mr Plum','Marmalade']
export const bearOf=h=>bears[(h?.id||0)%bears.length]
// How near somebody has to be to shout, and how near is much too near.
export const earshot=15,arm=2.7,catchAt=1.25
// How long it stands up for, and how hard it is to impress.
export const upright=2.6,nerve=3
export const most=14
export const dusk=1500,dawn=2180
// What is said on the screen. {x} is the bear, {n} what is missing.
export const bearLines={
 first:['A bear at the store','It has found out where the food is kept. Go up to it and make a noise. When it stands up, make another.'],
 again:['{x} is back','Same time, same door. It has not wiped its feet.'],
 tame:['{x} has come for the plate','It looks at you, and then at the plate, and then at you.'],
 fled:['And do not come back','It went off through the trees like a sofa falling down a hill.'],
 named:['They have given it a name','It is called {x} now. That was a mistake. You cannot be properly afraid of something called {x}.'],
 fed:['{x} has gone home','It has taken {n}. It did not hurry.']
}
export const thiefLines={
 bell:['A boat with no light','The guard has seen it. Whoever they are, they have not been seen seeing it.'],
 landed:['Somebody at the store','Two of them, and a boat with no light. Run them down before they reach it.'],
 both:['Nothing is missing','They have gone home with their hands in their pockets. Not even their own pockets, one of them says.'],
 one:['Half a night’s work','One of them was too quick. {n} went with the boat.'],
 away:['They are in the boat with it','They have {n}. Stop the boat, or whoever is rowing it, before they are out of sight.'],
 none:['They have rowed away with it','{n}. If it is not at the bottom of the lake by morning, it is in the hold of the Magpie.']
}
export const thieves=[{id:'t1',k:'rover',s:4177,n:'Left Hand'},{id:'t2',k:'deckhand',s:9126,n:'Right Hand'}]
// The boat they come in is no bigger than it has to be.
export const stealth=3.6
