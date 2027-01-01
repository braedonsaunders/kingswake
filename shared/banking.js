import {fromSilver} from './purse.js'
import {valuables} from './goods.js'

// Existing doors on the survey. All the earlier shop and witness numbers
// stay where they were. The strongroom has its own walls behind the rail.
export const banks={
 crown:{seed:2268268492,people:'human',name:'Anchor Bank',clerk:'Mara Tern',sex:'w',temper:'kind',
  hello:['Put it on the left pan. The right one sticks if I lean on the desk.','Back already? Let me get my elbow off the desk.','Count it here. That lamp outside turns copper white.','I’ve left the good pan out for you.'],
  replies:['The watch can wait outside.','Dead level. Take a look before I break the seal.','Your silver. I’ve put the odd coins on top.','Go on, count it again. I would.','I can’t weigh a bar that’s still aboard.','Try the other pocket.','Leave that where it is.','We’re shut.','Watch!'],
  work:['Why the notch in the desk?','My father cut it for his belly. I keep my ink there.','Did he mind?','He cut the second one for my ink.']},
 elm:{seed:2530441674,people:'elf',name:'Bank of the Narrows',clerk:'Oriel Reed',sex:'m',temper:'particular',
  hello:['Set the bar down flat, please. There’s a dent here from the last enthusiast.','The dent is still here. You remembered.','The sun is down. I can finally read the stamp.','You put it down just so. I appreciate that.'],
  replies:['The watch has your description. The nose is wrong.','Exactly level. Shall we finish?','All there, right down to the last penny.','Keep the receipt dry. I can read it in another hundred years if you do.','I need the bar here on the counter.','One of us has miscounted.','Kindly step back.','The bank is shut.','Guard, please.'],
  work:['How old is that scale?','One hundred and six in May. The left pan is eleven days younger.','You remember the day?','It took eleven days to persuade my sister to give up her sled.']},
 saint:{seed:1725058539,people:'gral',name:'Gate Bank',clerk:'Underbeam',sex:'m',temper:'quiet',
  hello:['Rest the bar here. Let the table be still. I can feel the weight now.','I know that step. Come a little closer.','The lamps hum. Put your hand here. You can feel it too.','I have kept the floor clear for your feet.'],
  replies:['I feel boots at the door. They are waiting for you.','The wood is quiet. The weight is true.','There. I slide the silver towards you.','Cup both hands. That is a great many little edges.','Please bring the bar in your pack.','I feel nothing in the pan.','Stand still, please.','The door stays shut.','Guard. Come here.'],
  work:['Why do you touch the counter?','When the weight is even, the wood stops singing.','Has it stopped?','Almost. Someone in the next room is eating an apple.']}
}
export const barKeys=['goldBar','silverBar']
export const looseMetals=['goldOre','silverOre','goldPiece','silverPiece']
const oreSilver={goldOre:150,silverOre:25}
export const metalCounter=s=>s.bank?'Bank':s.kind!=='general'?null:s.id==='ash.general'?'Fence':'Merchant'
// All quotes are for one unit in copper, including half a silver penny.
export function metalPrices(k){
 if(!barKeys.includes(k)&&!looseMetals.includes(k))return null
 const Bank=fromSilver(oreSilver[k]??valuables[k].silver)
 return {Bank,Merchant:Bank*3/4,Fence:Bank/2}
}
