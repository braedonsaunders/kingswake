// The smallest people in a town of one's own. They have no work, no wishes that
// can be written down, and an opinion about everything.
const {floor}=Math
export const kidNames={lad:['Tam','Ned','Kip','Alfie','Jory','Perrin','Colin','Tobin'],cub:['Pip','Ike','Benno','Rufus','Wick'],lass:['Nell','Posy','Bess','Tilly','Maisie','Fern','Lottie','Juno','Dilly','Hattie']}
export const voiceOf={lad:0,cub:1,lass:2}
// How many a town of so many people has room for underfoot.
export const roomForKids=(folk,grade)=>grade<1||folk<4?0:Math.max(1,floor(folk/4))
export const small=k=>k==='cub'?.6:.7
const she=k=>k==='lass'
export const words=(t,k,o)=>t.replace(/\{(\w+)\}/g,(m,w)=>w==='child'?(she(k)?'girl':'boy'):w==='they'?(she(k)?'she':'he'):w==='They'?(she(k)?'She':'He'):w==='their'?(she(k)?'her':'his'):o[w]??m)
export const comings=['{A}’s {child} {n} came on the early packet, with a frog in {their} hat.','{A}’s {child} {n} has come to live here. {They} asked where the bear was, and was sorry to have missed it.','{n} has arrived. {A} says {they} is no trouble. {n} was up a tree at the time.','{A}’s {child} {n} came ashore, looked at everything, and said it would do.']
export const fostered=['{A} and {B} have taken in a {child} called {n}, who came off the packet with one shoe and a great deal to say.','A {child} called {n} was found asleep among the sacks on the packet. {A} and {B} said they had a corner. That was that.']
// Tag. How long it lasts, how near a hand has to come, and how fast they are.
export const tag={secs:34,start:1.3,hand:1.35,pace:t=>t<9?5.7:t<20?5.1:4.5}
export const finds=['a crown, from under the jetty','a crown with a hole in it','a crown. It was in the fish','a crown that is only a bit bent']
