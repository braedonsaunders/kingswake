// Behind every front door in every town there is somebody, and it is always the
// same somebody. They do not want anything. Knock, and find out who.
export const homes={
 grump:{voice:'Old Kitto',lines:['“No.”','“<i>Still</i> no.”','“I can do this all day. I am <i>retired.</i>”'],night:'“Do you know what time it is? I do. I have a clock. It is in here, with me, in the <i>warm.</i>”'},
 gran:{voice:'Annis',lines:['“It’s open! No. It isn’t. Wait. No.”','“Is that you, Peter? Well, whoever you are, stand up straight.”','“There’s a loaf on the sill. That is for going away.”'],night:'“Everybody’s asleep, dear. I only get up to tell people.”',gift:2},
 child:{voice:'young-3',lines:['“My mum says we’re not in.”','“She says to say she’s <i>really</i> not in.”','“She’s under the table.”'],night:'“I’m not allowed to talk to people at night. Are you a bear?”'},
 pair:{voice:['folk-6','folk-2'],lines:['“It’s your turn.” “I went last time.” “That was the <i>cat.</i>”','“I’m not getting up.” “Well, <i>I’m</i> not getting up.”','“We could just stop having a door.” “I <i>said</i> that.”'],night:'“Did you hear that?” “No.” “Good. Neither did I.”'},
 cook:{voice:'Tansy Boot',lines:['“If that’s the flour, it goes round the back. If it’s not the flour, are you any good with onions?”','“I’ve got one hand in a goose!”','“It is now <i>both</i> hands.”'],night:'“The dough’s resting. I’m resting. Go and rest.”'},
 wary:{voice:'Corin Thatch',lines:['“What’s the word?”','“That isn’t it.”','“It was <i>please.</i> It was never going to be anything difficult.”'],night:'“It’s a different word at night.”'},
 loud:{voice:'Gaunt Perrick',lines:['“WHO IS IT?”','“NO! THIS ONE IS THE <i>RED</i> DOOR!”','“I CAN’T HEAR YOU! THERE’S SOMEBODY KNOCKING!”'],night:'“SHH!”'},
 dog:{lines:['Something large breathes in, all along the bottom of the door.','It breathes out.','A paw comes under the door, and stays there. It would like to be friends.'],night:'Something large turns over, and sighs, and is asleep again.'},
 nobody:{voice:'folk-1',lines:['Nobody in.','Nobody in. A curtain moves, though.','“There’s nobody <i>in!</i>” shouts somebody.'],night:'No light, and no sound. There is a very slight smell of toast.'},
 fiddler:{voice:'Tolliver',lines:['A fiddle stops. “Too loud?”','“Too <i>quiet?</i>”','It starts again, much slower. It is now about you.'],night:'“I’m only tuning. I have been only tuning since nine.”'},
 cards:{voice:'Sallow',lines:['“Come in, if you’re Edwin.”','“Then have you <i>seen</i> Edwin?”','“If you see Edwin, tell him it’s his go. It has been his go since March.”'],night:'“Edwin?”'},
 poet:{voice:'Moth',lines:['“What rhymes with <i>herring?</i>”','“Not <i>erring.</i> I’ve used erring.”','“I’m going to have to change the fish.”'],night:'“I do my best work in the dark. You can tell, when you read it.”'}
}
export const kinds=Object.keys(homes)
// And behind the doors that are not anybody’s home.
export const places={
 shop:{voice:'Barnaby Rusk',lines:['“We’re shut. It’s all outside, on the stall. I just <i>live</i> here.”','“Still shut. Lovely to be asked, though.”','“I have <i>nothing</i> in here. I am sitting on a box, in the dark, eating an apple.”'],night:'“Come back when there’s a stall. There has to be a stall.”'},
 warehouse:{lines:['Your knock goes a long way in, and has a look round, and comes back.','It comes back quicker this time. It has been there before.','Something small runs along a beam, stops, and waits for you to do it again.'],night:'You knock. After a while, from right at the back, something knocks too.'},
 hall:{voice:'Lord Alder',lines:['“Petitions are heard on Tuesdays.”','“It was Tuesday <i>yesterday.</i>”','“You may put it in writing. You may put it under the door. I shall be honest with you, that is where it will stay.”'],night:'“The council is asleep. It is also asleep during the day, but at night we allow it.”'}
}
export const about=l=>l.use==='shop'||l.use==='warehouse'||l.use==='hall'?places[l.use]:homes[kinds[Math.abs(l.seed*7+13)%kinds.length]]
// A house with a door that somebody could knock at. An inn is open.
export const knockable=l=>l.type==='house'&&(!l.inside||l.dwelling===true)
export const step=l=>{const a=l.a||0;return {x:l.x+Math.sin(a)*(l.d/2+.15),z:l.z+Math.cos(a)*(l.d/2+.15)}}
