// Little sights on particular crossings. They never enter the random draw.
export const oddities={
 laundry:{x:12370,z:-6276,ask:'Salute the long johns',call:'sail',sound:'sail',cue:'Red long johns under full sail',reply:'The long johns dip their colours.'},
 privy:{x:21453,z:-6965,ask:'Knock on the door',call:'creak',sound:'knock',cue:'A lamp burns outside a floating privy',reply:'“Try the one on shore!”'}
}
for(const [id,q] of Object.entries(oddities))Object.assign(q,{id,ttl:150,reach:10,shipReach:42,speed:0})
