import {keeps} from './keeps.js'
// Five islands in the middle of the lake, and the bad luck on them. Nothing in
// here will kill anybody. It trips you up, it has the change out of your pocket,
// and it knows what you are called.
export const isles=[
 {id:'great',name:'Great Manitou',box:[25100,26700,-4660,-2780],board:[25981,-3930,1.31,0],pencil:'Under it somebody has written, in pencil: <i>They mean it.</i> And somebody else: <i>Who does?</i>'},
 {id:'little',name:'Little Manitou',box:[24580,25230,-2390,-1430],board:[25140,-1580,1.19,2.36],pencil:'Under it, in pencil: <i>Built a lime kiln. Nothing happened. Then it did.</i>'},
 {id:'newman',name:'Newman Island',box:[25310,25630,-1430,-1170],board:[25584,-1284,1.73,1.57],pencil:'Under it, in pencil: <i>Landed 9.05. Left 9.10. Left boot still there.</i>'},
 {id:'calder',name:'Calder Island',box:[26770,27050,-3510,-2790],board:[26852,-2892,1.25,5.11],pencil:'Under it, on a smaller board, very neatly painted: <i>29 lots for sale. Apply within.</i>'},
 {id:'rankin',name:'Rankin Island',box:[26230,26590,-1170,-790],board:[26552,-992,1.54,1.96],pencil:'Under it, in pencil, in a hurry: <i>Nothing has ever happened on this one!!</i> The last word goes right off the edge of the board.'}
]
export const isleAt=(x,z)=>isles.find(({box:[a,b,c,d]})=>x>a&&x<b&&z>c&&z<d)
export const hexes=p=>(p.keeps||[]).filter(k=>keeps[k]?.hex)
// Printed, it is only an island. And whoever has the stone is left in peace.
export const spared=(p,book)=>!!book?.open?.['grand.told']||!!p.keeps?.includes('holed')
// Whether the rock has stopped talking. If the voices were put back, it has not.
export const hushed=book=>!!book?.open?.['voices.quiet']&&!book.open['grand.kept']
export const silenced=(book,gate)=>!!gate&&!!book?.open?.[gate]&&!book.open['grand.kept']
export const sources=['grand.organ','crater.pump','lots.hinge']

// Seconds ashore before the first of it, and between one thing and the next.
export const pace={first:[38,60],next:[75,130],night:.62,carried:[190,320]}
export const most={gold:12,food:4}
// What it does, and what it says. $ is a number, or your name.
export const mishaps={
 trip:{sound:'thump',moving:true,lines:['You go over a root that was not there.','You trip on nothing at all, and it hurts exactly as much as something would.','The ground comes up a little sooner than you were expecting.','You tread on a rake. There is no reason for there to be a rake.']},
 pocket:{sound:'coin',lines:['There is a hole in your pocket. $ gone.','You had more than this a minute ago. $ gone.','Something rolls away between the rocks. It was $.']},
 raven:{sound:'raven',lines:['A raven has your lunch. It looks you in the eye the whole time.','A raven comes down, takes a ration, and says something about you to a friend.']},
 lamp:{sound:'hiss',lines:['The lantern goes out. There was no wind.','The lantern goes out, as if it had been pinched.']},
 branch:{sound:'creak',moving:true,lines:['A branch comes down, just where you were about to be.','A branch comes down behind you. It has been up there for a hundred years.']},
 boot:{sound:'isle-squelch',moving:true,lines:['Your foot goes into a hole up to the knee. The hole is full of water.','One boot is now full of lake.']},
 fog:{sound:'isle-breath',lines:['Some fog comes up out of the ground and has a look at you.']},
 compass:{sound:'glass-open',lines:['The compass goes round once, slowly, and then round again.','North has moved.']},
 name:{sound:'isle-name',lines:['“$,” somebody says, right behind you.','Somebody is calling you. “$!” It is nobody that you know.']},
 knock:{sound:'isle-miner',lines:['Something knocks, underneath your feet. Once. Then twice.']}
}
// What Room 12 has to say, one knock after another.
export const room12=['“Occupied.”','“<i>Occupied.</i>”','There is a long pause. “Is it breakfast?”','“Then I am not in.”','“Do you know what time it is?” You do not. “Neither do I. That is what I am trying to <i>find out</i>.”','“If it is about the noise, I have complained about it too.”','You hear somebody get up, and come to the door, and stand there. Then you hear them go back.','“…You are not real, are you?” says the voice. “It is all right. A lot of them are not.”','Nobody answers. You go round behind the door. There is nothing behind the door.']
