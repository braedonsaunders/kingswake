import {hulls} from './navy.js'
// What a captain keeps in the chest under the stern lantern. Some of it is money.
export const logs=[
 '“Day 9. Told the crew we are feared from Callander Bay to the French. Cook asked by whom. Cook is on short rations.”',
 'A letter from the captain’s mother. She has heard about the piracy. She wants to know if they are eating.',
 '“Rules of this ship. 1: No quarter. 2: No whistling. 3: Whoever has been feeding the gull, stop.” Under it, in another hand: “No.”',
 'A chart of the lake with one island marked TREASURE. Then crossed out. Then marked PICNIC.',
 '“Fired nineteen shots today. Hit a rock, the water, and the water. Morale excellent.”',
 'Eleven eye patches, and a note: “Do NOT wear two again.”',
 'The bill for this ship, unpaid, with a drawing of the shipwright looking cross.',
 'A song about the crew, in nine verses. In all nine of them the cook dies.',
 '“Asked the parrot for a second opinion.” There is no parrot aboard.',
 'A very good drawing of your ship, with a heart round it, and the word TARGET added later.',
 '“The boom of the ice woke everybody again. Told them it was cannon. Nobody slept, but they were proud.”',
 'A prize ribbon from a town fair. Second place, preserves.']
export const inChest=e=>4+hulls[e.hull].guns*3
export const sureOf=e=>Math.abs((e.id*7+(e.company||0)*3)|0)%logs.length
