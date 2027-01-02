// One family's recollection per teller, human unless a people is named. The offer keys on the ordinary
// question pages are the resident's name or the inn's existing voice key.
export const shoreTalk=[
 ['west','inn-west','Who gets the chair by the stove?',
  'My grandfather used to haul that chair out to the town on the ice. Come spring he’d bring it in dripping. See the little feet on the feet? Every year he sawed a bit off to get it loose.'],
 ['salt','inn-salt','How big was the biggest fish?',
  'A hundred and ninety-six pounds, off Umbrella Island. Gran had a brother that weight. At weddings she’d make him lie down on the table. It was the only way to shut him up about his trout.'],
 ['ash','inn-ash','Why is there a key over the fire?',
  'The mill burnt. Thirty roofs went with it. My gran took in a family that night and gave them a key. Years after, the youngest came back to return it. He’d been born upstairs.'],
 ['west','Nell Crow','Can you move a house?',
  'Across the bay on the ice, yes. My grandmother saw them do it. She always said she’d have liked to sit upstairs with her sewing and watch the other houses go by.'],
 ['salt','Annie North','What do you give a tired dog?',
  'You take his harness off. The nurse came here by sledge in my grandfather’s day. He used to rub the dogs down while she was in the house. He remembered all their names when he’d forgotten ours.'],
 ['ash','Tob Crackle','Why the hoods on the lamps?',
  'For the first night of the shadflies. They’ve a day to dance and no mouth to eat with. Grandfather used to go down the whole street putting out the lamps to give them a little longer.'],
 ['crown','Paul Shaw','Do you sell nails by the keg?',
  'By the keg or by the handful. Gran said the bay took its name from the writing on a keg of nails. What I’d like to know is who wrote it. We could use a hand like that in here.'],
 ['rook','Victor Grey','Do you keep a long sounding line?',
  'My father paid out thirty fathoms between Blueberry and Burnt. No bottom. I’d never seen him afraid before. We were so close to shore I could hear a man calling his dog.'],
 ['ash','Ren Ash','What was the loudest sound you ever heard?',
  'A chimney going through a roof. That was my grandfather’s answer. Mine’s the bell we cast last winter. On a still day you can hear the crack in it from the other shore.'],
 ['rook','Hollis Row','What grows beside the old canoe carry?',
  'Hawthorns. Gran reckoned the paddlers spat the stones as they went. She’d sit under the first tree to eat her dinner and walk a little farther on to spit. She wanted one in the shade of her own door.'],
 ['salt','Vanna Tin','What do you save first when the ice breaks?',
  'There was a woman threw her baby clear in a basket. Then she went back for the horses. My mother always finished with the horses. I used to beg her to go back and pick up the basket.'],
 ['saint','Rufus Clay','Where did they all sleep after the fire?',
  'Everywhere. Two hundred people. Gran slept three nights on a table. When she married she had one made just as long, though there were only the two of them.'],
 // Twice, somebody of another people was there to see it.
 ['ash','Old Kitto','Did your people see the mill burn?',
  'My grandmother sold your lot every nail she had that week. Thirty roofs. She said it was the only time a human paid without arguing, and she didn’t care for it at all.','dwarf'],
 ['west','Nell Hake','Have you ever seen a house walk?',
  'My grandfather was one of the backs that hauled it over the ice. The old woman upstairs passed tea down to them the whole way across. He said he would have pulled it twice as far.','orc']
]
export function familyStory(town,voice,people='human'){
 return shoreTalk.find(([home,who,,,kin='human'])=>home===town&&who===voice&&kin===people)
}
