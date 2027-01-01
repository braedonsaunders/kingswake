// The quickest child in every harbour, and what they keep in their pocket.
const k=(name,as,marble,colour,line)=>({name,as,marble,colour,line})
export const racers={
 west:k('Jot','lad','Little Sun','#e9b448','“I’m the fastest person in Still Water, and that’s counting the dogs. End of the pier. You and me.”'),
 oak:k('Fern','lass','Fire in It','#d8542f','“See this marble? There’s a whole fire inside. Beat me to the end of the pier and it’s yours. You won’t, though.”'),
 veil:k('Fitz','cub','Slow Blue','#4b86c9','“I’ve got two speeds, and that was the slow one. The pier’s that way. I’m already winning.”'),
 thorn:k('Clover','lass','Goose Eye','#d9d2b6','“They won’t let me run on the walls, so I run on everything else. Last one to the end of the pier is a goose!”'),
 cairn:k('Tilly','lass','One Breath','#8fd0c8','“I can get to the end of the pier in one breath. I went blue once. Want to see?”'),
 elm:k('Col','lad','Watchman’s Button','#b98a3c','“My brother’s in the watch, and he can’t catch me either. Come on. End of the pier.”'),
 lamp:k('Smudge','cub','Late Candle','#f1d98a','“The brothers say running is for people who started late. I always start late.”'),
 saint:k('Bean','lad','Bean’s Apology','#7fa85a','“I’m meant to be holding this door for somebody. Quick, race me before they come back!”'),
 salt:k('Midge','lass','Salt Star','#e6eef2','“Salt gets in your legs and makes them faster. That’s how salt works. Ask anybody slow.”'),
 kiln:k('Cricket','cub','Good Mud','#a5583a','“Everything here’s made of mud except me. I’m made of springs.”'),
 rook:k('Flick','lad','Capital Fellow','#7a4fae','“In the capital we don’t race for nothing. My best marble against your pride.”'),
 white:k('Twig','lass','Goat’s Eye','#c9a83a','“It’s all stairs here. I’ve got legs like a goat. End of the pier, and no holding the rail!”'),
 crown:k('Hazel','lass','A Lord’s Tear','#a8c4e8','“I beat a lord once. He said he let me win. He was crying, so I don’t think he did.”'),
 bell:k('Birdie','lass','Spring Bell','#6fc27a','“When the bell goes, I go. Nobody’s touched me since the ice went out.”'),
 pine:k('Kes','lad','Knot','#5a3b22','“I ran here from the sawpit with a plank on my head. Think what I can do without one.”'),
 tarn:k('Posy','lass','Otter’s Secret','#3f8f8a','“The otters taught me. You go low, and you don’t tell anybody where you’re going.”'),
 drift:k('Tam','cub','The One from the Fish','#ef9a8e','“I found this marble inside a fish. I’ll race you for it. The fish lost.”'),
 powder:k('Pip','lass','Bell Metal','#c39237','“My dad says I run like a spark up a sleeve. Race you to the pier?”'),
 ash:k('Nub','cub','Gone','#2c2c33','“Don’t look at my feet. Everybody looks at my feet, and then I’m gone.”')
}
export const marbleRanks=[{n:6,title:'Quick on the Boards',gold:20},{n:12,title:'Terror of the Piers',gold:45},{n:18,title:'The Fastest Legs on the Lake',gold:140}]
export const tips={stone:'“There’s a rock with a light in it. I’m not lying. That way! Go and look, and then tell my mum I’m not lying.”',water:'“There’s a lamp out on the water, and nobody in the boat. There isn’t even a boat. Out that way.”',none:'“I’ve shown you everything. You’ll have to find your own secrets now.”'}
export const rematch='“You again! I’ve been practising. I don’t need the marble. I need to win.”'
// A child who has lost a few marbles has heard about you, and tries harder.
export const pace=n=>6.25+Math.min(1.25,n*.085)
export const topSpeed=9.6
