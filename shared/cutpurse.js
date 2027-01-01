// Four people who live out of other people's pockets. They are not very good
// at it, or they would not be here. What is done with them is remembered.
export const rogues={
 fitch:{name:'Fitch',title:'Leaves a receipt',towns:['cairn','lamp','elm','white','ash'],looks:'clerk',dye:0x4d5b3c,pace:1,keep:'receipt'},
 magpie:{name:'Magpie',title:'Only the shiny ones',towns:['west','saint','bell','kiln','drift'],looks:'maid',dye:0x2f3f5c,pace:1.05,keep:'cuff'},
 dunnock:{name:'Mrs Dunnock',title:'Seventy-four, and out of breath',towns:['oak','salt','pine','veil','powder'],looks:'crone',dye:0x6d4a5e,pace:.5,keep:'spoon'},
 corby:{name:'Corby',title:'The fastest thing on the lake',towns:['crown','rook','tarn','thorn'],looks:'rover',dye:0x7a2f26,pace:1.13,trips:true,keep:'lace'}
}
export const rogueOf=port=>Object.keys(rogues).find(k=>rogues[k].towns.includes(port))
export const locked=2400,seen=7.6,grab=2.7
// The boards stand in the square of every town. They are usually empty.
export const held=(book,port,now)=>Object.keys(rogues).find(k=>book?.[k]?.port===port&&book[k].until>now)
// How fast, so long after setting off. Nobody can keep it up.
export const pace=(k,t,again=0)=>rogues[k].pace*(t<2.2?9.4:7.7-Math.min(2.5,(t-2.2)*.105))+again*.35

// Called out in the street. [words, how they are said]
export const cries={
 fitch:{
  look:[['I was admiring your buttons. Good day.','[prim, caught out] ']],
  bump:[['I do beg your pardon.','[smoothly] ']],
  run:[['You have a receipt!','[calling back, out of breath] '],['I have a very weak chest, you know!','[running, wheezing] '],['Could we discuss this in writing?','[running, pleading] ']],
  away:[['A pleasure doing business!','[calling from far away] ']],
  caught:[['Oh, bother.','[winded] ']],
  gift:[['Do not turn round. It has your name on it.','[whispers] ']]
 },
 magpie:{
  look:[['What? I was only looking. It’s ever so shiny.','[innocent] ']],
  bump:[['Ooh! Sorry, love!','[bright] ']],
  run:[['It goes jingle, jingle, jingle!','[laughing, running] '],['You’re quick! For somebody in those boots!','[laughing, running] '],['Nobody ever catches me! Well. Nearly nobody!','[laughing, running] ']],
  away:[['Ta-ra!','[calling happily from far away] ']],
  caught:[['Get off, get off! That’s my ticklish side!','[laughing] ']],
  gift:[['Ssh. I’ve put something nice in your pocket.','[giggling whisper] ']]
 },
 dunnock:{
  look:[['Eyes front, dear.','[sweetly] ']],
  bump:[['Steady me, would you, dear? Bless you.','[frail, sweet] ']],
  run:[['Help! I’m being chased!','[outraged old lady] '],['At my age!','[puffing] '],['Shame on you! Shame!','[outraged, puffing] ']],
  away:[['Mind how you go, dear!','[calling sweetly] ']],
  caught:[['Ooh. Ooh, my hip.','[theatrical groan] ']],
  gift:[['Buy yourself something warm, dear.','[whispers, kindly] ']]
 },
 corby:{
  look:[['Nice night. Day. Whichever.','[failing to be casual] ']],
  bump:[['Watch it!','[brusque] ']],
  run:[['Fastest on the lake! Ask anybody!','[boasting, running] '],['Is that you running? I thought you’d stopped!','[mocking, running] '],['I’m not even trying! This is me, not trying!','[gasping, running] ']],
  trip:[['That was on purpose!','[shouting, embarrassed] ']],
  away:[['Told you!','[shouting from far away] ']],
  caught:[['I slowed down. I felt sorry for you.','[panting hard] ']],
  gift:[['You didn’t see me. Nobody ever does. I’m that quick.','[whispers, smug] ']]
 }
}
// What is said once somebody is sitting on them.
export const pages={
 fitch:{
  down:'“Well. That was very thorough.” Fitch finds his hat, and inside it a small square of paper. “Your receipt. I always leave one. <i>One purse, brown, with thanks.</i> I think it is the not knowing that upsets people.”',
  grudge:'“You.” Fitch holds up his wrists as if they were still in the boards. “I had pears thrown at me. They were not even ripe. I have written to somebody about it.”',
  free:'“Really?” Fitch looks for the trick in it, and there is not one. “I shall have to write that down.” He does, there and then, and makes you sign it.',
  watch:'“Quite right. I would have done the same. More quietly, perhaps.” Fitch puts his spectacles in his pocket, where nobody can throw anything at them.',
  again:'“Twice the money, if you can do it twice.” Fitch folds his spectacles and puts them away. “I should warn you. I rowed for my school.”',
  twice:'“It was a very small school,” says Fitch, from the ground, and counts out what he owes you. It balances. It is the only thing about him that does.',
  boards:'“The view is excellent,” says Fitch, through the boards. “It is always the same view. But it is excellent.”',
  pear:'“Thank you. A little under-ripe. But thank you.”',
  out:'Fitch stands up in several stages. “I owe you a letter,” he says. “It will be a long one.”'
 },
 magpie:{
  down:'“All right! All right! Mind my foot!” Magpie is laughing so hard that she has the hiccups. “I do not even spend it. I only like to look at it. Do you never just look at it?” She turns one of your crowns over, so that it catches the light.',
  grudge:'“A whole day,” says Magpie. “In the rain. And a goose sat on me. I thought, next time I see that one, I am having the buttons as well.” She has, in fact, got one of your buttons.',
  free:'“What, just like that?” Magpie gives you back your purse, and then your handkerchief, and then your other handkerchief. “I like you. I shall only take from <i>other</i> people.”',
  watch:'“Boo,” says Magpie. “Spoilsport.” She winks at the officer, and the officer goes quite pink.',
  again:'“Double?” Magpie is already on her feet, and hopping. “Give me to the count of five. Count slowly. Count like a cow.”',
  twice:'“Again! You got me <i>again!</i>” She empties both her boots. A surprising amount comes out, and most of it is yours.',
  boards:'“I can see up everybody’s nose from here,” says Magpie. “Yours is not bad.”',
  pear:'“Ha! Right in the ear! Do it again!”',
  out:'Magpie shakes out her arms, does one cartwheel, and gives you a kiss on the cheek. You check your pockets. For once there is nothing gone.'
 },
 dunnock:{
  down:'“I hope that you are proud of yourself,” says Mrs Dunnock, who has got almost as far as the corner. “Seventy-four. I have a <i>hip</i>.” She hands you your purse. Then somebody else’s purse. Then, after some thought, a spoon.',
  grudge:'“In the <i>stocks</i>,” says Mrs Dunnock. “A woman of my years. They gave me a cushion, and I took the cushion.”',
  free:'“You are a good child.” She pats your cheek. Her hand is very soft, and very quick, and you count your rings. “I shall remember you to my friends. I have a great many friends.”',
  watch:'“Oh, very well.” Mrs Dunnock holds out one arm for the officer to take. “I was going that way anyway. Do they still do the cushion?”',
  again:'“A <i>race</i>, dear?” Mrs Dunnock looks at you for some time. Then she hitches up her skirts, and there is something in her eye you do not altogether like. “Give me ten.”',
  twice:'“You did not even let me get to the corner,” says Mrs Dunnock, and pays you out of her stocking.',
  boards:'“It is very good for the back,” says Mrs Dunnock. “I said so to the officer. He is thinking of having a go.”',
  pear:'“Is that how your mother taught you to pass the fruit?”',
  out:'She is out before the officer has found the key. “I have <i>been</i> able to do that since noon, dear,” says Mrs Dunnock. “But thank you for asking.”'
 },
 corby:{
  down:'“I let you,” says Corby. There is a good deal of mud on him. “You looked as though you needed it. Fastest on the lake, me. You can tell people you caught me. They will not believe you.”',
  grudge:'“Do you know what they call me now?” says Corby. “<i>Second</i>-fastest. A whole day in those boards, and children came to look at my legs.”',
  free:'“You what?” Corby waits for the rest of it, and it does not come. “Nobody has ever...” He looks at his boots. “Right. Well. If you ever want something fetched. Quickly.”',
  watch:'“They will never hold me,” says Corby, being held.',
  again:'“Double? <i>Double?</i>” Corby is tying his bootlaces, properly this time. “I shall be in High-Anchor before you have finished blinking.”',
  twice:'“It is the boots,” says Corby. “It is this street. Who builds a street like this?” He pays up without looking at you.',
  boards:'“Do not say anything,” says Corby. “I can hear you thinking it.”',
  pear:'“I could have dodged that. If I had wanted.”',
  out:'Corby is gone before the lock has hit the ground. A moment later he comes back, says thank you very quickly to a point beside your head, and is gone again.'
 }
}
export const empty='Two boards and a hinge, worn smooth by a great many necks. Somebody has carved a small face on the inside, where only one person at a time would ever see it.'
