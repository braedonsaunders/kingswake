// Little sights on particular crossings. They never enter the random draw.
export const oddities={
 breakfast:{x:10700,z:-4080,span:1150,ask:'Tug the kettle line',call:'knock',sound:'splash',cue:'A kettle lid rattles behind the timber raft',reply:'“That’s breakfast. Lunch is another mile back.”'},
 laundry:{x:12370,z:-6276,ask:'Salute the long johns',call:'sail',sound:'sail',cue:'Red long johns under full sail',reply:'The long johns dip their colours.'},
 privy:{x:21453,z:-6965,ask:'Knock on the door',call:'creak',sound:'knock',cue:'A lamp burns outside a floating privy',reply:'“Try the one on shore!”'},
 regatta:{x:24025,z:5038,ask:'Ring the finish bell',call:'splash',sound:'bell',cue:'Three lamps bob on racing barrels',reply:'A pickle barrel wins! The other two are tied.'},
 scarecrow:{x:13638,z:-4158,span:700,ask:'Shoo the gull',call:'gull',sound:'gull',cue:'A gull sits on a scarecrow',reply:'It moves to the other arm.'},
 windsock:{x:28005,z:-5953,ask:'Pull the test cord',call:'sail',sound:'creak',cue:'A striped windsock rattles',reply:'The gauge reads WINDY.'}
}
for(const [id,q] of Object.entries(oddities))Object.assign(q,{id,ttl:150,reach:10,shipReach:42,speed:0})

// The starboard post is thirteen metres aft of the raft's centre.
export function kettleAt(raft,tow=20){
 const {x,z,yaw}=raft,c=Math.cos(yaw),s=Math.sin(yaw)
 return {x:x+2.4*c-(13+tow)*s,z:z+2.4*s+(13+tow)*c}
}
